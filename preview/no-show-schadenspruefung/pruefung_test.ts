import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { grundlageAusKontext, noShowSpeichern, noShowVorschau, type NoShowDb, type NoShowKontext } from './pruefung.ts';
import type { NoShowEingabe } from './no-show-schadenspruefung.ts';

const lines: [string, string][] = [
  ['Vergütete Einheiten', '18 vereinbarte vergütete Einsatztage: 3 × 5 abrechenbare Einsatztage zum Wochenpreis + 3 zusätzliche Einsatztage zum Tagespreis (aus ausdrücklich gespeicherten vergüteten Einheiten)'],
  ['Fahrerhonorar netto vor Provision (gesamter Auftrag)', '3 × 2.121,06 € je 5 abrechenbare Einsatztage + 3 × 450,00 € je Einsatztag = 7.713,18 €'],
  ['Vermittlungsprovision', '25 % = 1.928,30 € netto'],
  ['Verbleibende Nettovergütung (gesamter Auftrag, zzgl. provisionsfreier An-/Abfahrt)', '5.784,88 €'],
];
const kontext = (extra: Partial<NoShowKontext> = {}): NoShowKontext => ({
  assignment: { id: 'a1', job_id: 'j1', driver_id: 'd1', status: 'confirmed', no_show_fee_cents: null },
  fahrer: { id: 'd1', name: 'TEST Fahrer', no_show_count: 0, is_inactive: false, is_blocked: false },
  annahme: { accepted_at: '2026-12-09T10:00:00Z', contract_version: '2026-12-02', job_snapshot: { job_lines: lines } },
  vertrag: { contract_version: '2026-10-25', decided_at: '2026-11-01T10:00:00Z' },
  vermerke: [], ...extra,
});
const eingabe = (extra: Partial<NoShowEingabe> = {}): NoShowEingabe => ({
  verschulden: 'ja', ersatz: 'keiner', geretteterUmsatzCents: 0, kosten: [], ersparteAufwendungenCents: 0, pauschaleVoraussetzungen: false,
  forderungCents: 0, begruendung: 'TEST Sachverhalt dokumentiert', stellungnahmeFahrer: '', besondereGruende: '', ...extra,
});
function fake(k: NoShowKontext | null, opts: { markOk?: boolean } = {}) {
  const calls: any[] = [];
  const db: NoShowDb = {
    laden: async () => k,
    markieren: async (id, patch, at) => { calls.push(['markieren', id, patch, at]); return opts.markOk !== false; },
    fortschreiben: async (id, patch) => { calls.push(['fortschreiben', id, patch]); return true; },
    vermerk: async (row) => { calls.push(['vermerk', row]); return true; },
    zaehlerErhoehen: async (id, bisher) => { calls.push(['zaehler', id, bisher]); return true; },
  };
  return { db, calls };
}

Deno.test('Grundlage stammt aus dem angenommenen Angebot: Gesamtauftrag und tatsächliche Provision', () => {
  assertEquals(grundlageAusKontext(kontext()), { verbindlicheAnnahme: true, vertragBestaetigt: true, auftragswertCents: 771318, provisionCents: 192830, fahrerNettoCents: 578488 });
});

Deno.test('Ohne verbindliche Annahme oder ohne Zahlen: nicht berechenbar, keine Ersatzwerte', async () => {
  assertEquals(grundlageAusKontext(kontext({ annahme: null })), { verbindlicheAnnahme: false, vertragBestaetigt: true, auftragswertCents: null, provisionCents: null, fahrerNettoCents: null });
  const { db, calls } = fake(kontext({ annahme: null }));
  assertEquals((await noShowSpeichern(db, 'a1', eingabe({ forderungCents: 15000 }), 'admin@example.invalid', 'T')).status, 400);
  assertEquals(calls, []);
});

Deno.test('Vorschau liest nur und schreibt nichts', async () => {
  const { db, calls } = fake(kontext());
  const r = await noShowVorschau(db, 'a1');
  assertEquals([r.status, (r.body.grundlage as any).auftragswertCents, r.body.letztePruefung, calls.length], [200, 771318, null, 0]);
});

Deno.test('Totalausfall mit Verschulden: Status, Aktenvermerk, Zähler einmal – Forderung höchstens entgangene Provision', async () => {
  const { db, calls } = fake(kontext());
  assertEquals((await noShowSpeichern(db, 'a1', eingabe({ forderungCents: 192831 }), 'admin@example.invalid', 'T')).status, 400);
  assertEquals(calls, []);
  const r = await noShowSpeichern(db, 'a1', eingabe({ forderungCents: 192830 }), 'admin@example.invalid', '2026-12-15T08:00:00Z');
  assertEquals([r.status, r.body.gezaehlt, r.body.erstmalig], [200, true, true]);
  assertEquals(calls.map((c) => c[0]), ['markieren', 'vermerk', 'zaehler']);
  assertEquals(calls[0][2], { no_show_reason: 'TEST Sachverhalt dokumentiert', no_show_fee_cents: 192830, no_show_fee_currency: 'EUR', no_show_tier: 'schadenspruefung' });
  const note = JSON.parse(calls[1][1].note);
  assertEquals([calls[1][1].action, note.schema, note.ergebnis.entgangeneProvisionCents, note.grundlage.auftragswertCents], ['no_show_schadenspruefung', 'no-show-schadenspruefung-1', 192830, 771318]);
});

Deno.test('Ungeklärtes oder fehlendes Verschulden: Vermerk mit 0 €, kein Zähler', async () => {
  for (const verschulden of ['ungeklaert', 'nein'] as const) {
    const { db, calls } = fake(kontext());
    const r = await noShowSpeichern(db, 'a1', eingabe({ verschulden }), 'admin@example.invalid', 'T');
    assertEquals([r.status, r.body.gezaehlt, calls.map((c) => c[0])], [200, false, ['markieren', 'vermerk']]);
    assertEquals(calls[0][2].no_show_fee_cents, 0);
  }
});

Deno.test('Fortschreiben: kein zweiter Statuswechsel, Zähler je Zuweisung höchstens einmal', async () => {
  const frueher = (verschulden: string) => [{ created_at: 'T0', note: JSON.stringify({ schema: 'no-show-schadenspruefung-1', eingabe: eingabe({ verschulden: verschulden as any }), ergebnis: {} }) }];
  const basis = { assignment: { id: 'a1', job_id: 'j1', driver_id: 'd1', status: 'no_show', no_show_fee_cents: 0 } };
  const a = fake(kontext({ ...basis, vermerke: frueher('ungeklaert') }));
  assertEquals((await noShowSpeichern(a.db, 'a1', eingabe({ forderungCents: 50000 }), 'x', 'T')).body.gezaehlt, true);
  assertEquals(a.calls.map((c) => c[0]), ['fortschreiben', 'vermerk', 'zaehler']);
  const b = fake(kontext({ ...basis, vermerke: frueher('ja') }));
  assertEquals((await noShowSpeichern(b.db, 'a1', eingabe(), 'x', 'T')).body.gezaehlt, false);
  assertEquals(((await noShowVorschau(b.db, 'a1')).body.letztePruefung as any).eingabe.verschulden, 'ja');
});

Deno.test('Doppelklick und beendete Zuweisungen: kein Vermerk', async () => {
  const doppelt = fake(kontext(), { markOk: false });
  assertEquals((await noShowSpeichern(doppelt.db, 'a1', eingabe(), 'x', 'T')).status, 409);
  assertEquals(doppelt.calls.map((c) => c[0]), ['markieren']);
  for (const status of ['cancelled', 'completed']) {
    const f = fake(kontext({ assignment: { id: 'a1', job_id: 'j1', driver_id: 'd1', status, no_show_fee_cents: null } }));
    assertEquals((await noShowSpeichern(f.db, 'a1', eingabe(), 'x', 'T')).status, 409);
    assertEquals(f.calls, []);
  }
  assertEquals((await noShowSpeichern(fake(null).db, 'a1', eingabe(), 'x', 'T')).status, 404);
});
