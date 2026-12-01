import { assertEquals, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { handleUploadDocument } from './handler.ts';
import { checkDocument, cleanDisplayName, detectContentMime } from './upload-rules.ts';

const DRIVER = '11111111-2222-4333-8444-555555555555';
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2]);
const PDF = new TextEncoder().encode('%PDF-1.7\n%test');

// deno-lint-ignore no-explicit-any
function setup(opts: { auth?: 'ok' | 'none' | 'noadmin'; driver?: boolean; uploadError?: any; insertError?: any } = {}) {
  // deno-lint-ignore no-explicit-any
  const calls: { target: string; op: string; value?: any; options?: any }[] = [];
  const client = {
    from(table: string) {
      // deno-lint-ignore no-explicit-any
      const q: any = {
        select() { return q; },
        eq(_c: string, v: string) { calls.push({ target: table, op: 'eq', value: v }); return q; },
        maybeSingle() { return Promise.resolve({ data: opts.driver === false ? null : { id: DRIVER }, error: null }); },
        // deno-lint-ignore no-explicit-any
        insert(value: any) {
          calls.push({ target: table, op: 'insert', value });
          if (table === 'admin_actions') return Promise.resolve({ error: null });
          return { select() { return { single() {
            return Promise.resolve(opts.insertError ? { data: null, error: opts.insertError } : { data: { id: 'DOC-ID' }, error: null });
          } }; } };
        },
        update() { calls.push({ target: table, op: 'update' }); return q; },
        upsert() { calls.push({ target: table, op: 'upsert' }); return q; },
        delete() { calls.push({ target: table, op: 'delete' }); return q; },
      };
      return q;
    },
    storage: { from(bucket: string) { return {
      // deno-lint-ignore no-explicit-any
      upload(path: string, _body: Uint8Array, options: any) {
        calls.push({ target: `storage:${bucket}`, op: 'upload', value: path, options });
        return Promise.resolve({ error: opts.uploadError ?? null });
      },
      remove(paths: string[]) { calls.push({ target: `storage:${bucket}`, op: 'remove', value: paths }); return Promise.resolve({ error: null }); },
    }; } },
  };
  const deps = {
    corsHeaders: {}, bucket: 'fahrer-dokumente', newId: () => 'FIXED-ID',
    verifyAdminAuth: () => Promise.resolve(
      opts.auth === 'none' ? { success: false, response: new Response('', { status: 401 }) }
      : opts.auth === 'noadmin' ? { success: false, response: new Response('', { status: 403 }) }
      : { success: true, user: { email: 'admin@example.invalid' }, supabase: client }),
  };
  const call = (fields: { fahrer_id?: string; dokument_typ?: string; file?: File | null } = {}, method = 'POST') => {
    const fd = new FormData();
    fd.append('fahrer_id', fields.fahrer_id ?? DRIVER);
    fd.append('dokument_typ', fields.dokument_typ ?? 'gewerbeanmeldung');
    const file = fields.file === undefined ? new File([PDF], 'Gewerbe Anmeldung.pdf', { type: 'application/pdf' }) : fields.file;
    if (file) fd.append('file', file, file.name);
    return handleUploadDocument(new Request('http://localhost/x', { method, body: method === 'POST' ? fd : undefined }), deps);
  };
  return { calls, call };
}

Deno.test('ohne Anmeldung: 401, kein Zugriff auf Daten oder Speicher', async () => {
  const t = setup({ auth: 'none' });
  assertEquals((await t.call()).status, 401);
  assertEquals(t.calls.length, 0);
});

Deno.test('angemeldet ohne Adminrolle: 403, kein Zugriff auf Daten oder Speicher', async () => {
  const t = setup({ auth: 'noadmin' });
  assertEquals((await t.call()).status, 403);
  assertEquals(t.calls.length, 0);
});

Deno.test('gültiges PDF: Datei im Fahrerordner, Eintrag in fahrer_dokumente, Protokoll, keine Profiländerung', async () => {
  const t = setup();
  const res = await t.call();
  assertEquals(res.status, 201);
  assertEquals(await res.json(), { success: true, documentId: 'DOC-ID', type: 'gewerbeanmeldung', filename: 'Gewerbe Anmeldung.pdf' });
  const path = `${DRIVER}/gewerbeanmeldung/FIXED-ID.pdf`;
  const up = t.calls.find((c) => c.op === 'upload');
  assertEquals(up?.target, 'storage:fahrer-dokumente');
  assertEquals(up?.value, path);
  assertEquals(up?.options, { contentType: 'application/pdf', upsert: false });
  const ins = t.calls.find((c) => c.target === 'fahrer_dokumente' && c.op === 'insert');
  assertEquals(ins?.value, [{ fahrer_id: DRIVER, filepath: path, filename: 'Gewerbe Anmeldung.pdf', type: 'gewerbeanmeldung', url: path }]);
  assert(!t.calls.some((c) => c.target === 'fahrer_profile' && c.op !== 'eq'));
  assert(!t.calls.some((c) => ['update', 'upsert', 'delete', 'remove'].includes(c.op)));
  const log = t.calls.find((c) => c.target === 'admin_actions');
  assertEquals(log?.value.action, 'admin_upload_driver_document');
  assert(!JSON.stringify(log?.value).includes('Gewerbe Anmeldung'));
});

Deno.test('JPG und PNG werden mit passender Endung abgelegt', async () => {
  for (const [bytes, type, ext] of [[JPEG, 'image/jpeg', 'jpg'], [PNG, 'image/png', 'png']] as const) {
    const t = setup();
    const res = await t.call({ dokument_typ: 'fuehrerschein', file: new File([bytes], 'foto', { type }) });
    assertEquals(res.status, 201);
    assertEquals(t.calls.find((c) => c.op === 'upload')?.value, `${DRIVER}/fuehrerschein/FIXED-ID.${ext}`);
  }
});

Deno.test('abgelehnt ohne Speicherung: falsche Kennung, unbekannte Art, fehlende/leere/zu große Datei, falscher Typ, getarnter Inhalt', async () => {
  const big = new Uint8Array(5 * 1024 * 1024 + 1); big.set(JPEG);
  const cases: [string, Parameters<ReturnType<typeof setup>['call']>[0]][] = [
    ['Kennung', { fahrer_id: '../../etc' }],
    ['Art', { dokument_typ: 'vertrag' }],
    ['Art mit Pfad', { dokument_typ: '../fuehrerschein' }],
    ['keine Datei', { file: null }],
    ['leer', { file: new File([], 'leer.pdf', { type: 'application/pdf' }) }],
    ['zu groß', { file: new File([big], 'gross.jpg', { type: 'image/jpeg' }) }],
    ['HEIC', { file: new File([JPEG], 'foto.heic', { type: 'image/heic' }) }],
    ['HTML als PDF', { file: new File([new TextEncoder().encode('<html><script>x</script>')], 'a.pdf', { type: 'application/pdf' }) }],
    ['PDF als JPG', { file: new File([PDF], 'a.jpg', { type: 'image/jpeg' }) }],
    ['ausführbar als PNG', { file: new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'a.png', { type: 'image/png' }) }],
  ];
  for (const [name, fields] of cases) {
    const t = setup();
    const res = await t.call(fields);
    assertEquals(res.status, 400, name);
    const body = await res.json();
    assertEquals(body.success, false, name);
    assert(typeof body.error === 'string' && body.error.length > 0, name);
    assertEquals(t.calls.length, 0, name);
  }
});

Deno.test('unbekannter Fahrer: 404, nichts gespeichert', async () => {
  const t = setup({ driver: false });
  assertEquals((await t.call()).status, 404);
  assert(!t.calls.some((c) => c.op === 'upload' || c.op === 'insert'));
});

Deno.test('Speicherfehler: 500 mit klarer Meldung, kein Eintrag, keine Erfolgsmeldung', async () => {
  const t = setup({ uploadError: { message: 'boom' } });
  const res = await t.call();
  assertEquals(res.status, 500);
  assertEquals((await res.json()).success, false);
  assert(!t.calls.some((c) => c.op === 'insert'));
});

Deno.test('Eintrag schlägt fehl: Datei wird wieder entfernt, 500, kein Protokoll', async () => {
  const t = setup({ insertError: { message: 'db' } });
  const res = await t.call();
  assertEquals(res.status, 500);
  assertEquals((await res.json()).success, false);
  assertEquals(t.calls.find((c) => c.op === 'remove')?.value, [`${DRIVER}/gewerbeanmeldung/FIXED-ID.pdf`]);
  assert(!t.calls.some((c) => c.target === 'admin_actions'));
});

Deno.test('andere Methode als POST: 405', async () => {
  assertEquals((await setup().call({}, 'GET')).status, 405);
});

Deno.test('Regeln: Inhaltserkennung, Typabgleich, Anzeigename', () => {
  assertEquals(detectContentMime(JPEG), 'image/jpeg');
  assertEquals(detectContentMime(PNG), 'image/png');
  assertEquals(detectContentMime(PDF), 'application/pdf');
  assertEquals(detectContentMime(new Uint8Array([1, 2, 3])), null);
  assertEquals(checkDocument('IMAGE/JPEG', JPEG.length, JPEG), { ok: true, mime: 'image/jpeg', ext: 'jpg' });
  assertEquals(checkDocument('image/webp', 4, JPEG).ok, false);
  assertEquals(cleanDisplayName('../../<b>x</b>/Führer schein.pdf', 'f.pdf'), 'Führer schein.pdf');
  assertEquals(cleanDisplayName('', 'f.pdf'), 'f.pdf');
});

Deno.test('Funktion enthält keinen Mailversand und ändert kein Fahrerprofil', async () => {
  for (const f of ['handler.ts', 'index.ts', 'upload-rules.ts']) {
    const src = await Deno.readTextFile(new URL(`./${f}`, import.meta.url));
    assert(!/resend|sendEmail|emails\.send|functions\.invoke/i.test(src), f);
    assert(!/\.update\(|\.upsert\(|\.delete\(|agb_/.test(src), f);
  }
});
