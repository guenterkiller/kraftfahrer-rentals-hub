import {
  ADMIN_DOC_HINT, ADMIN_DOC_MAX_BYTES, ADMIN_DOC_TYPES, checkDocument, cleanDisplayName, isUuid,
} from './upload-rules.ts';

/**
 * Dokumentenupload für einen Fahrer durch den Administrator.
 * Prüft die tatsächliche Adminberechtigung, Dateigröße, Dateityp und
 * Dateiinhalt, legt die Datei unter einem vom Server vergebenen Pfad ab und
 * trägt sie in `fahrer_dokumente` ein. Versendet keine E-Mail und ändert weder
 * das Fahrerprofil noch Status, Zustimmungen oder Verträge.
 */
export interface UploadDocumentDeps {
  corsHeaders: Record<string, string>;
  bucket: string;
  // deno-lint-ignore no-explicit-any
  verifyAdminAuth: (req: Request) => Promise<any>;
  newId?: () => string;
}

export async function handleUploadDocument(req: Request, deps: UploadDocumentDeps): Promise<Response> {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...deps.corsHeaders, 'Content-Type': 'application/json' },
  });
  const fail = (error: string, status: number) => json({ success: false, error }, status);

  if (req.method === 'OPTIONS') return new Response('ok', { headers: deps.corsHeaders });
  if (req.method !== 'POST') return fail('Nur POST erlaubt', 405);

  try {
    // 1) Tatsächliche Adminberechtigung (gültige Anmeldung + Rolle in user_roles)
    const auth = await deps.verifyAdminAuth(req);
    if (!auth.success) return fail('Keine Administratorberechtigung.', auth.response.status === 401 ? 401 : 403);
    const { supabase, user } = auth;

    // 2) Eingaben prüfen
    const declared = Number(req.headers.get('content-length') ?? '0');
    if (declared > ADMIN_DOC_MAX_BYTES + 64 * 1024) return fail(`Die Datei ist größer als 5 MB. ${ADMIN_DOC_HINT}`, 400);

    let form: FormData;
    try { form = await req.formData(); } catch { return fail('Ungültige Anfrage: Es wurde keine Datei übermittelt.', 400); }

    const fahrerId = form.get('fahrer_id');
    const typ = form.get('dokument_typ');
    const file = form.get('file');
    if (!isUuid(fahrerId)) return fail('Ungültige Fahrerkennung.', 400);
    if (typeof typ !== 'string' || !ADMIN_DOC_TYPES.includes(typ)) return fail('Unbekannte Dokumentart.', 400);
    if (!(file instanceof File)) return fail('Es wurde keine Datei übermittelt.', 400);
    if (file.size > ADMIN_DOC_MAX_BYTES) return fail(`Die Datei ist größer als 5 MB. ${ADMIN_DOC_HINT}`, 400);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const check = checkDocument(file.type, file.size, bytes);
    if (check.ok === false) return fail(check.reason, 400);

    // 3) Fahrer muss vorhanden sein (es wird nichts am Profil geändert)
    const { data: driver, error: driverError } = await supabase
      .from('fahrer_profile').select('id').eq('id', fahrerId).maybeSingle();
    if (driverError) throw driverError;
    if (!driver) return fail('Fahrer nicht gefunden. Das Dokument wurde nicht gespeichert.', 404);

    // 4) Datei unter serverseitig vergebenem Pfad ablegen (nie überschreiben)
    const path = `${fahrerId}/${typ}/${(deps.newId ?? (() => crypto.randomUUID()))()}.${check.ext}`;
    const { error: uploadError } = await supabase.storage.from(deps.bucket)
      .upload(path, bytes, { contentType: check.mime, upsert: false });
    if (uploadError) {
      console.error('admin-upload-driver-document: Speicherfehler', uploadError.message ?? uploadError);
      return fail('Die Datei konnte nicht gespeichert werden. Bitte erneut versuchen.', 500);
    }

    // 5) Eintrag für die Dokumentansicht; schlägt er fehl, wird die Datei wieder entfernt
    const filename = cleanDisplayName(file.name, `${typ}.${check.ext}`);
    const { data: created, error: insertError } = await supabase.from('fahrer_dokumente')
      .insert([{ fahrer_id: fahrerId, filepath: path, filename, type: typ, url: path }])
      .select('id').single();
    if (insertError || !created) {
      console.error('admin-upload-driver-document: Eintrag fehlgeschlagen', insertError?.message ?? insertError);
      try { await supabase.storage.from(deps.bucket).remove([path]); } catch (cleanupError) {
        console.error('admin-upload-driver-document: Aufräumen fehlgeschlagen', cleanupError);
      }
      return fail('Das Dokument konnte nicht eingetragen werden und wurde nicht gespeichert. Bitte erneut versuchen.', 500);
    }

    // 6) Nachvollziehbarkeit (ohne personenbezogene Angaben im Vermerk)
    try {
      await supabase.from('admin_actions').insert({
        action: 'admin_upload_driver_document',
        admin_email: user?.email ?? null,
        note: `Dokument (${typ}) durch Administrator hochgeladen für Fahrer ${fahrerId}: ${created.id}`,
      });
    } catch (logError) {
      console.error('admin-upload-driver-document: Protokolleintrag fehlgeschlagen', logError);
    }

    return json({ success: true, documentId: created.id, type: typ, filename }, 201);
  } catch (error) {
    console.error('admin-upload-driver-document error:', error instanceof Error ? error.message : error);
    return fail('Das Dokument konnte nicht gespeichert werden. Bitte später erneut versuchen.', 500);
  }
}
