import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { grundlageAusKontext, noShowSpeichern, noShowVorschau, type NoShowDb, type NoShowKontext } from './pruefung.ts';
import type { NoShowEingabe } from '../_shared/no-show-schadenspruefung.ts';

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
function fake(k: NoShowKontext | null, opts: { speichern?: 'ok' | 'konflikt' | 'nicht_bereit' | 'fehler'; bereit?: boolean; gezaehlt?: boolean } = {}) {
  const calls: any[] = [];
  const db: NoShowDb = {
    laden: async () => k,
    bereit: async () => opts.bereit !== false,
    speichern: async (p) => {
      calls.push(p);
      const status = opts.speichern ?? 'ok';
      return status === 'ok' ? { status, erstmalig: p.erwarteterStatus !== 'no_show', gezaehlt: opts.gezaehlt ?? p.schuldhaft } : { status };
    },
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

Deno.test('Totalausfall mit Verschulden: genau ein atomarer Speicheraufruf – Forderung höchstens entgangene Provision', async () => {
  const { db, calls } = fake(kontext());
  assertEquals((await noShowSpeichern(db, 'a1', eingabe({ forderungCents: 192831 }), 'admin@example.invalid', 'T')).status, 400);
  assertEquals(calls, []);
  const r = await noShowSpeichern(db, 'a1', eingabe({ forderungCents: 192830 }), 'admin@example.invalid', '2026-12-15T08:00:00Z');
  assertEquals([r.status, r.body.gezaehlt, r.body.erstmalig, calls.length], [200, true, true, 1]);
  const { note, ...rest } = calls[0];
  assertEquals(rest, { assignmentId: 'a1', erwarteterStatus: 'confirmed', forderungCents: 192830, begruendung: 'TEST Sachverhalt dokumentiert', schuldhaft: true, adminEmail: 'admin@example.invalid' });
  const n = JSON.parse(note);
  assertEquals([n.schema, n.am, n.ergebnis.entgangeneProvisionCents, n.grundlage.auftragswertCents], ['no-show-schadenspruefung-1', '2026-12-15T08:00:00Z', 192830, 771318]);
});

Deno.test('Teilersatz und vollständige Rettung: nur der weggefallene Anteil, bei voller Rettung keine Provision als Schaden', async () => {
  const teil = fake(kontext());
  // 7.713,18 € − 5.000,00 € gerettet = 2.713,18 € weggefallen; 1.928,30 € · 2.713,18 / 7.713,18 = 678,30 €
  assertEquals((await noShowSpeichern(teil.db, 'a1', eingabe({ ersatz: 'teilweise', geretteterUmsatzCents: 500000, forderungCents: 67831 }), 'x', 'T')).status, 400);
  const r = await noShowSpeichern(teil.db, 'a1', eingabe({ ersatz: 'teilweise', geretteterUmsatzCents: 500000, forderungCents: 67830 }), 'x', 'T');
  assertEquals([r.status, (r.body.ergebnis as any).entgangeneProvisionCents, teil.calls.length], [200, 67830, 1]);
  const voll = fake(kontext());
  assertEquals((await noShowSpeichern(voll.db, 'a1', eingabe({ ersatz: 'vollstaendig', forderungCents: 1 }), 'x', 'T')).status, 400);
  assertEquals(voll.calls, []);
  assertEquals((await noShowSpeichern(voll.db, 'a1', eingabe({ ersatz: 'vollstaendig' }), 'x', 'T')).status, 200);
});

Deno.test('Belegte Kosten zählen nur mit Fundstelle des Belegs', async () => {
  const f = fake(kontext());
  const ohne = await noShowSpeichern(f.db, 'a1', eingabe({ ersatz: 'vollstaendig', kosten: [{ bezeichnung: 'TEST Mehrkosten', betragCents: 12000, belegt: true }], forderungCents: 0 }), 'x', 'T');
  assertEquals([ohne.status, f.calls.length], [400, 0]);
  const mit = await noShowSpeichern(f.db, 'a1', eingabe({ ersatz: 'vollstaendig', kosten: [{ bezeichnung: 'TEST Mehrkosten', betragCents: 12000, belegt: true, belegQuelle: 'TEST Rechnung 4711 vom 15.12.2026' }], forderungCents: 12000 }), 'x', 'T');
  assertEquals([mit.status, f.calls.length], [200, 1]);
});

Deno.test('Annahme, die nicht zu Auftrag und Fahrer der Zuweisung gehört, gilt nicht: kein Betrag', async () => {
  const k = kontext();
  k.annahme = { ...k.annahme!, job_id: 'j1', driver_id: 'ANDERER' };
  assertEquals(grundlageAusKontext(k), { verbindlicheAnnahme: false, vertragBestaetigt: true, auftragswertCents: null, provisionCents: null, fahrerNettoCents: null });
  const f = fake(k);
  assertEquals((await noShowSpeichern(f.db, 'a1', eingabe({ forderungCents: 1 }), 'x', 'T')).status, 400);
  assertEquals(f.calls, []);
  k.annahme = { ...k.annahme!, driver_id: 'd1' };
  assertEquals(grundlageAusKontext(k).auftragswertCents, 771318);
});

Deno.test('Ungeklärtes oder fehlendes Verschulden: Vermerk mit 0 €, kein Zähler', async () => {
  for (const verschulden of ['ungeklaert', 'nein'] as const) {
    const { db, calls } = fake(kontext());
    const r = await noShowSpeichern(db, 'a1', eingabe({ verschulden }), 'admin@example.invalid', 'T');
    assertEquals([r.status, r.body.gezaehlt, calls.length, calls[0].schuldhaft, calls[0].forderungCents], [200, false, 1, false, 0]);
    assertEquals((await noShowSpeichern(db, 'a1', eingabe({ verschulden, forderungCents: 1 }), 'x', 'T')).status, 400);
  }
});

Deno.test('Fortschreiben: erwarteter Status no_show; ob gezählt wird, entscheidet allein die Datenbank', async () => {
  const frueher = [{ created_at: 'T0', note: JSON.stringify({ schema: 'no-show-schadenspruefung-1', eingabe: eingabe({ verschulden: 'ja' }), ergebnis: {} }) }];
  const b = fake(kontext({ assignment: { id: 'a1', job_id: 'j1', driver_id: 'd1', status: 'no_show', no_show_fee_cents: 0 }, vermerke: frueher }), { gezaehlt: false });
  const r = await noShowSpeichern(b.db, 'a1', eingabe(), 'x', 'T');
  assertEquals([r.status, r.body.erstmalig, r.body.gezaehlt, b.calls[0].erwarteterStatus], [200, false, false, 'no_show']);
  assertEquals(((await noShowVorschau(b.db, 'a1')).body.letztePruefung as any).eingabe.verschulden, 'ja');
});

Deno.test('Doppelklick, Datenbankfehler, fehlende Freischaltung, beendete Zuweisung: nie eine Erfolgsmeldung', async () => {
  for (const [speichern, status] of [['konflikt', 409], ['fehler', 500], ['nicht_bereit', 503]] as const) {
    const f = fake(kontext(), { speichern });
    const r = await noShowSpeichern(f.db, 'a1', eingabe(), 'x', 'T');
    assertEquals([r.status, r.body.success, f.calls.length], [status, undefined, 1]);
  }
  for (const status of ['cancelled', 'completed']) {
    const f = fake(kontext({ assignment: { id: 'a1', job_id: 'j1', driver_id: 'd1', status, no_show_fee_cents: null } }));
    assertEquals((await noShowSpeichern(f.db, 'a1', eingabe(), 'x', 'T')).status, 409);
    assertEquals((await noShowVorschau(f.db, 'a1')).status, 409);
    assertEquals(f.calls, []);
  }
  assertEquals((await noShowSpeichern(fake(null).db, 'a1', eingabe(), 'x', 'T')).status, 404);
  const zu = await noShowVorschau(fake(kontext(), { bereit: false }).db, 'a1');
  assertEquals([zu.status, zu.body.code, zu.body.grundlage], [503, 'nicht_bereit', undefined]);
});

Deno.test('Mehrere Zuweisungen: nur der Anteil dieser Zuweisung, andere werden nur als Hinweis gemeldet', async () => {
  const r = await noShowVorschau(fake(kontext({ weitereAktive: 2 })).db, 'a1');
  assertEquals([r.body.weitereAktiveZuweisungen, (r.body.grundlage as any).auftragswertCents], [2, 771318]);
});

Deno.test('Die Serverfunktion sendet nichts, sperrt niemanden und schreibt nur über den atomaren Datenbankaufruf', async () => {
  const quellen = await Promise.all(['index.ts', 'pruefung.ts', 'datenzugriff.ts'].map((f) => Deno.readTextFile(new URL(f, import.meta.url))));
  const alles = quellen.join('\n');
  for (const verboten of ['resend', 'functions.invoke', 'fetch(', '.insert(', '.update(', '.delete(', '.upsert(', 'set-driver-inactive', 'toggle-driver-block', 'send-no-show-notice']) {
    assertEquals(alles.toLowerCase().includes(verboten), false, verboten);
  }
  assertEquals((alles.match(/supabase\.rpc\(/g) ?? []).length, 2);
  const sql = await Deno.readTextFile(new URL('aktivierung.sql', import.meta.url));
  assertEquals(/REVOKE ALL ON FUNCTION public\.admin_no_show_speichern\([^)]*\) FROM PUBLIC, anon, authenticated;/.test(sql), true);
  assertEquals(/job_requests\s+SET/i.test(sql), false);
});
