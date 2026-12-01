import { assertEquals, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { handleCreateDriver } from './handler.ts';
import { MANUAL_DRIVER_DUPLICATE_MESSAGE } from './manual-driver.ts';

const valid = {
  vorname: 'TEST', nachname: 'Fahrer', email: 'Neu@Example.invalid', telefon: '+49 170 1234567',
  strasse: 'Testweg', hausnummer: '1a', plz: '12345', ort: 'Teststadt', land: 'Deutschland',
  fuehrerscheinklassen: ['CE', 'C'], erfahrung_jahre: '10',
  spezialisierungen: ['Fernverkehr'], spezialanforderungen: ['Nachtschicht möglich'], bf2_erlaubnis: true,
  verfuegbare_regionen: ['Hessen'], verfuegbarkeit: 'absprache', beschreibung: 'Telefonisch aufgenommen',
};

// deno-lint-ignore no-explicit-any
function setup(opts: { auth?: 'ok' | 'none' | 'noadmin'; existing?: any[]; insertError?: any } = {}) {
  // deno-lint-ignore no-explicit-any
  const calls: { table: string; op: string; value?: any }[] = [];
  const client = { from(table: string) {
    // deno-lint-ignore no-explicit-any
    const q: any = {
      select() { return q; },
      ilike(_c: string, v: string) { calls.push({ table, op: 'ilike', value: v }); return q; },
      limit() { return Promise.resolve({ data: opts.existing ?? [], error: null }); },
      // deno-lint-ignore no-explicit-any
      insert(value: any) {
        calls.push({ table, op: 'insert', value });
        if (table === 'admin_actions') return Promise.resolve({ error: null });
        return { select() { return { single() {
          return Promise.resolve(opts.insertError
            ? { data: null, error: opts.insertError }
            : { data: { id: 'NEW-ID', status: value[0].status }, error: null });
        } }; } };
      },
      update() { calls.push({ table, op: 'update' }); return q; },
      upsert() { calls.push({ table, op: 'upsert' }); return q; },
      delete() { calls.push({ table, op: 'delete' }); return q; },
    };
    return q;
  } };
  const deps = {
    corsHeaders: {},
    verifyAdminAuth: () => Promise.resolve(
      opts.auth === 'none' ? { success: false, response: new Response('', { status: 401 }) }
      : opts.auth === 'noadmin' ? { success: false, response: new Response('', { status: 403 }) }
      : { success: true, user: { email: 'admin@example.invalid' }, supabase: client }),
  };
  // deno-lint-ignore no-explicit-any
  const call = (body: any, method = 'POST') => handleCreateDriver(
    new Request('http://localhost/admin-create-driver', { method, body: method === 'POST' ? JSON.stringify(body) : undefined }), deps);
  return { calls, call };
}

Deno.test('ohne Anmeldung: 401, kein Datenbankzugriff', async () => {
  const t = setup({ auth: 'none' });
  const res = await t.call(valid);
  assertEquals(res.status, 401);
  assertEquals(t.calls.length, 0);
});

Deno.test('angemeldet ohne Adminrolle: 403, kein Datenbankzugriff', async () => {
  const t = setup({ auth: 'noadmin' });
  const res = await t.call(valid);
  assertEquals(res.status, 403);
  assertEquals(t.calls.length, 0);
});

Deno.test('Pflichtfelder fehlen: 400 mit Feldfehlern, nichts gespeichert', async () => {
  const t = setup();
  const res = await t.call({ vorname: '', nachname: 'X', email: 'kein-email', telefon: '', fuehrerscheinklassen: [] });
  assertEquals(res.status, 400);
  const body = await res.json();
  assertEquals(Object.keys(body.fieldErrors).sort(), ['email', 'erfahrung_jahre', 'fuehrerscheinklassen', 'hausnummer', 'land', 'ort', 'plz', 'strasse', 'telefon', 'vorname']);
  assertEquals(t.calls.length, 0);
});

Deno.test('doppelte E-Mail: 409 mit klarer Meldung, kein Insert/Update', async () => {
  const t = setup({ existing: [{ id: 'OLD' }] });
  const res = await t.call(valid);
  assertEquals(res.status, 409);
  assertEquals((await res.json()).error, MANUAL_DRIVER_DUPLICATE_MESSAGE);
  assertEquals(t.calls.map((c) => c.op), ['ilike']);
  assertEquals(t.calls[0].value, 'neu@example.invalid');
});

Deno.test('Dublette erst beim Speichern erkannt (eindeutiger Index): 409', async () => {
  const t = setup({ insertError: { code: '23505' } });
  const res = await t.call(valid);
  assertEquals(res.status, 409);
  assert(!t.calls.some((c) => ['update', 'upsert', 'delete'].includes(c.op)));
});

Deno.test('gültig: genau ein Insert mit Status pending, ohne Zustimmung und ohne fremde Felder', async () => {
  const t = setup();
  const res = await t.call({ ...valid, status: 'approved', agb_accepted_at: '2026-01-01', agb_version: 'x', is_blocked: true, id: 'FREMD', is_test: true });
  assertEquals(res.status, 201);
  assertEquals(await res.json(), { success: true, driverId: 'NEW-ID', status: 'pending' });
  const inserts = t.calls.filter((c) => c.table === 'fahrer_profile' && c.op === 'insert');
  assertEquals(inserts.length, 1);
  assertEquals(inserts[0].value, [{
    vorname: 'TEST', nachname: 'Fahrer', email: 'neu@example.invalid', telefon: '+49 170 1234567',
    strasse: 'Testweg', hausnummer: '1a', plz: '12345', ort: 'Teststadt', land: 'Deutschland',
    adresse: 'Testweg 1a', fuehrerscheinklassen: ['C', 'CE'], erfahrung_jahre: 10,
    spezialisierungen: ['Fernverkehr'], spezialanforderungen: ['Nachtschicht möglich'], bf2_erlaubnis: true, bf3_erlaubnis: false,
    verfuegbare_regionen: ['Hessen'], verfuegbarkeit: 'absprache', beschreibung: 'Telefonisch aufgenommen', status: 'pending',
  }]);
  assert(!t.calls.some((c) => ['update', 'upsert', 'delete'].includes(c.op)));
  const log = t.calls.find((c) => c.table === 'admin_actions');
  assertEquals(log?.value.action, 'admin_create_driver');
  assert(!JSON.stringify(log?.value.note).includes('example.invalid'));
});

Deno.test('nur Klasse B oder unbekannte Listenwerte: 400, nichts gespeichert', async () => {
  for (const [patch, feld] of [
    [{ fuehrerscheinklassen: ['B'] }, 'fuehrerscheinklassen'],
    [{ spezialisierungen: ['Erfunden'] }, 'spezialisierungen'],
    [{ verfuegbare_regionen: ['Atlantis'] }, 'verfuegbare_regionen'],
    [{ erfahrung_jahre: '3' }, 'erfahrung_jahre'],
    [{ verfuegbarkeit: 'ab_datum', verfuegbarkeit_datum: '2000-01-01' }, 'verfuegbarkeit'],
  ] as const) {
    const t = setup();
    const res = await t.call({ ...valid, ...patch });
    assertEquals(res.status, 400, feld);
    assertEquals(Object.keys((await res.json()).fieldErrors), [feld]);
    assertEquals(t.calls.length, 0);
  }
});

Deno.test('Funktion enthält keinen Mailversand', async () => {
  for (const f of ['handler.ts', 'index.ts', 'manual-driver.ts']) {
    const src = await Deno.readTextFile(new URL(`./${f}`, import.meta.url));
    assert(!/resend|sendEmail|emails\.send|functions\.invoke/i.test(src), f);
  }
});

Deno.test('andere Methode als POST: 405', async () => {
  const t = setup();
  assertEquals((await t.call(null, 'GET')).status, 405);
});
