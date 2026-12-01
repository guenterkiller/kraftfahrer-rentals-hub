import {
  MANUAL_DRIVER_DUPLICATE_MESSAGE, validateManualDriver,
} from './manual-driver.ts';

/**
 * Manuelle Fahreranlage (nur Administrator). Legt genau einen neuen Datensatz
 * mit Status „pending“ an. Versendet keine E-Mail, setzt keine Zustimmung,
 * ändert oder überschreibt keinen vorhandenen Fahrer.
 */
export interface CreateDriverDeps {
  corsHeaders: Record<string, string>;
  // deno-lint-ignore no-explicit-any
  verifyAdminAuth: (req: Request) => Promise<any>;
}

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function handleCreateDriver(req: Request, deps: CreateDriverDeps): Promise<Response> {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...deps.corsHeaders, 'Content-Type': 'application/json' },
  });

  if (req.method === 'OPTIONS') return new Response('ok', { headers: deps.corsHeaders });
  if (req.method !== 'POST') return json({ success: false, error: 'Nur POST erlaubt' }, 405);

  try {
    // 1) Tatsächliche Adminberechtigung (gültige Anmeldung + Rolle in user_roles)
    const auth = await deps.verifyAdminAuth(req);
    if (!auth.success) {
      return json({ success: false, error: 'Keine Administratorberechtigung.' }, auth.response.status === 401 ? 401 : 403);
    }
    const { supabase, user } = auth;

    // 2) Eingaben prüfen – nur die freigegebenen Felder werden übernommen
    const result = validateManualDriver(await req.json().catch(() => null));
    if (!result.ok) {
      return json({ success: false, error: 'Bitte die markierten Felder prüfen.', fieldErrors: result.errors }, 400);
    }
    const row = result.row;

    // 3) Dublette anhand der E-Mail (unabhängig von Groß-/Kleinschreibung)
    const { data: existing, error: lookupError } = await supabase
      .from('fahrer_profile').select('id').ilike('email', escapeLike(row.email)).limit(1);
    if (lookupError) throw lookupError;
    if (existing && existing.length > 0) {
      return json({ success: false, error: MANUAL_DRIVER_DUPLICATE_MESSAGE, fieldErrors: { email: MANUAL_DRIVER_DUPLICATE_MESSAGE } }, 409);
    }

    // 4) Nur anlegen (kein Upsert): vorhandene Fahrer werden nie überschrieben
    const { data: created, error: insertError } = await supabase
      .from('fahrer_profile').insert([row]).select('id, status').single();
    if (insertError) {
      if (insertError.code === '23505') {
        return json({ success: false, error: MANUAL_DRIVER_DUPLICATE_MESSAGE, fieldErrors: { email: MANUAL_DRIVER_DUPLICATE_MESSAGE } }, 409);
      }
      throw insertError;
    }

    // 5) Nachvollziehbarkeit (ohne personenbezogene Angaben im Vermerk)
    try {
      await supabase.from('admin_actions').insert({
        action: 'admin_create_driver',
        admin_email: user?.email ?? null,
        note: `Fahrer manuell angelegt (Status pending, keine Zustimmung erfasst, keine E-Mail): ${created.id}`,
      });
    } catch (logError) {
      console.error('admin_create_driver: Protokolleintrag fehlgeschlagen', logError);
    }

    return json({ success: true, driverId: created.id, status: created.status }, 201);
  } catch (error) {
    console.error('admin-create-driver error:', error instanceof Error ? error.message : error);
    return json({ success: false, error: 'Der Fahrer konnte nicht angelegt werden. Bitte später erneut versuchen.' }, 500);
  }
}
