// Nur künstliche Daten; kein Versand, keine Datenbank.
import { assertEquals, assert } from 'jsr:@std/assert@1';
import { buildDriverOfferView, commissionPctForTarif, splitCommission } from './driver-offer-remuneration.ts';
import { createOfferSnapshot, renderOfferLines, escapeOffer } from './binding-offer.ts';

// Bestandsauftrag (vor dem Stichtag 02.12.2026 11:00 UTC eingegangen): bisherige Sätze bleiben unverändert.
const job = { created_at: '2026-11-01T00:00:00Z', tarif_type: 'lkw_ce', tarif_netto: 349, tarif_label: 'LKW CE', fahrzeugtyp: 'Sattelzug', einsatzort: 'Testort', zeitraum: '02.11.2026 - 04.11.2026',
  tarif_needs_review: false, kosten_uebersicht: { netto: 1047, positionen: [{ label: '3 Tage', betrag: 1047 }] } };
const a = { rate_type: 'daily', rate_value: 300, start_date: '2026-11-02T00:00:00Z', end_date: '2026-11-04T00:00:00Z', commission_pct: 20 };
const val = (lines: [string, string][], k: string) => lines.find(([l]) => l.startsWith(k))?.[1];

Deno.test('Provision nach Tarifart; Frontend identisch', () => {
  const all = ['lkw_ce', 'lkw_ce_woche', 'fernfahrer', 'baumaschine', 'event', 'Überführung', 'ueberfuehrung', 'pruefung', '', undefined];
  for (const t of ['lkw_ce', 'lkw_ce_woche', 'fernfahrer']) assertEquals(commissionPctForTarif(t, undefined, '2026-12-02T01:14:00Z'), 20);
  assertEquals(['lkw_ce', 'lkw_ce_woche', 'fernfahrer'].map((t) => commissionPctForTarif(t)), [20, 25, 25]);
  for (const t of ['baumaschine', 'event', 'Überführung', 'ueberfuehrung']) assertEquals(commissionPctForTarif(t), 25);
  assertEquals(commissionPctForTarif('pruefung'), null);
  // Gleichheit mit dem Frontend: textgleicher Spiegel, geprüft in src/lib/__tests__/driverOfferRemuneration.test.ts.
  for (const t of all) assertEquals(commissionPctForTarif(t, undefined, '2026-12-01T00:00:00Z'), ['baumaschine', 'event', 'Überführung', 'ueberfuehrung'].includes(String(t)) ? 25 : ['lkw_ce', 'lkw_ce_woche', 'fernfahrer'].includes(String(t)) ? 20 : null);
});
Deno.test('CE Tag: Honorar = Fahrersatz × Tage, nie Kundenpreis', () => {
  const s = createOfferSnapshot(job, a);
  assertEquals([s.version, s.binding_allowed, s.commission_pct], [3, true, 20]);
  assert(val(s.job_lines!, 'Fahrerhonorar netto')!.endsWith('300,00 € je Einsatztag × 3 = 900,00 €'));
  assert(!s.job_lines!.some(([l, v]) => l.startsWith('Fahrleistung:') || v.includes('1.047')));
  assertEquals(val(s.job_lines!, 'Vermittlungsprovision'), '20 % = 180,00 € netto');
  assertEquals(val(s.job_lines!, 'Verbleibende Nettovergütung'), '720,00 €');
  assertEquals(val(s.job_lines!, 'Fahrzeugart'), 'Sattelzug');
  assert(val(s.job_lines!, 'Unterkunftsregelung'));
});
Deno.test('Spezialfahrzeug/Überführung automatisch 25 %, auch wenn 20 % gespeichert', () => {
  const v = buildDriverOfferView({ ...job, tarif_type: 'baumaschine' }, { ...a, rate_value: 400 });
  assertEquals(v.mode, 'binding');
  assertEquals(val(v.lines, 'Vermittlungsprovision'), '25 % = 300,00 € netto');
  assertEquals(val(v.lines, 'Verbleibende Nettovergütung'), '900,00 €');
  assertEquals(createOfferSnapshot({ ...job, tarif_type: 'Überführung' }, a).commission_pct, 25);
});
Deno.test('Fernfahrer-Wochensatz: je 5 abrechenbare Tage, nicht 7', () => {
  const fj = { ...job, tarif_type: 'fernfahrer' };
  const ten = buildDriverOfferView(fj, { ...a, rate_type: 'weekly', rate_value: 2000, end_date: '2026-11-11T00:00:00Z' });
  assertEquals(ten.mode, 'binding');
  assert(val(ten.lines, 'Fahrerhonorar netto')!.endsWith('× 2 = 4.000,00 €'));
  assertEquals(buildDriverOfferView(fj, { ...a, rate_type: 'weekly', rate_value: 2000, end_date: '2026-11-08T00:00:00Z' }).mode, 'interest');
  // Fernverkehr-Tagessatz: Wochenende sperrt nicht pauschal; vereinbarter Zeitraum = vergütete Tage, ausdrücklich ausgewiesen.
  const we = buildDriverOfferView(fj, { ...a, rate_value: 450, end_date: '2026-11-09T00:00:00Z' });
  assertEquals(we.mode, 'binding'); assertEquals(val(we.lines, 'Verbleibende Nettovergütung'), '2.880,00 €');
  assert(val(we.lines, 'Vergütete Einheiten')!.includes('Samstage/Sonntage sind als vergütete'));
  const day = buildDriverOfferView(fj, { ...a, rate_value: 450, end_date: '2026-11-06T00:00:00Z' });
  assert(val(day.lines, 'Fahrerhonorar netto')!.endsWith('× 5 = 2.250,00 €'));
  assertEquals(val(day.lines, 'Verbleibende Nettovergütung'), '1.800,00 €');
});
Deno.test('CE-Wochensatz nur Montag–Freitag eindeutig', () => {
  const cj = { ...job, tarif_type: 'lkw_ce_woche' };
  const w = buildDriverOfferView(cj, { ...a, rate_type: 'weekly', rate_value: 1500, end_date: '2026-11-06T00:00:00Z' });
  assertEquals(w.mode, 'binding');
  assert(val(w.lines, 'Fahrerhonorar netto')!.endsWith('× 1 = 1.500,00 €'));
  assertEquals(buildDriverOfferView(cj, { ...a, rate_type: 'weekly', rate_value: 1500, end_date: '2026-11-08T00:00:00Z' }).mode, 'interest');
});
Deno.test('Unvollständig → nur Interessenbekundung, keine Zahlen', () => {
  for (const [j, x] of [[job, { ...a, rate_value: null }], [{ ...job, tarif_type: 'pruefung' }, a], [job, { ...a, rate_type: 'hourly' }],
    [job, { ...a, end_date: null }], [{ ...job, tarif_needs_review: true }, a]] as const) {
    const s = createOfferSnapshot(j, x);
    assertEquals(s.binding_allowed, false);
    assertEquals(val(s.job_lines!, 'Fahrerhonorar netto'), 'Nicht bestimmt – keine Zahl angegeben');
    assert(val(s.job_lines!, 'Antwortart')!.includes('Interessenbekundung'));
  }
  assertEquals(val(buildDriverOfferView(job, a).lines, 'Stand-/Ruhetage'), 'Nicht gesondert vereinbart – keine zusätzlichen Tage angesetzt');
});
Deno.test('E-Mail enthält exakt die Zeilen der Bestätigungsseite', () => {
  const s = createOfferSnapshot(job, a);
  const html = renderOfferLines(s.job_lines!);
  for (const [l, v] of s.job_lines!) assert(html.includes(escapeOffer(l)) && html.includes(escapeOffer(v)));
});

// ---- Neue Regel für ab dem 02.12.2026 11:00 UTC eingegangene Aufträge ----
const NEU = '2026-12-02T11:00:00Z';
Deno.test('Neue Aufträge: Fernfahrer 450 €/Tag → 25 %, Fahrer 337,50 € je Tag; CE 349 €/Tag bleibt 20 %', () => {
  const f = buildDriverOfferView({ ...job, created_at: NEU, tarif_type: 'fernfahrer' }, { ...a, rate_value: 450, end_date: '2026-11-06T00:00:00Z' });
  assertEquals([f.mode, f.pct], ['binding', 25]);
  assert(val(f.lines, 'Fahrerhonorar netto')!.endsWith('× 5 = 2.250,00 €'));
  assertEquals(val(f.lines, 'Vermittlungsprovision'), '25 % = 562,50 € netto');
  assertEquals(val(f.lines, 'Verbleibende Nettovergütung'), '1.687,50 €');
  const ce = buildDriverOfferView({ ...job, created_at: NEU }, { ...a, rate_value: 349 });
  assertEquals(val(ce.lines, 'Vermittlungsprovision'), '20 % = 209,40 € netto');
  assertEquals(val(ce.lines, 'Verbleibende Nettovergütung'), '837,60 €');
  assertEquals(createOfferSnapshot({ ...job, created_at: NEU, tarif_type: 'fernfahrer' }, { ...a, rate_value: 450 }).commission_pct, 25);
});
Deno.test('Neue Aufträge: Fernfahrer-Woche 2.125,00 € → 1.593,75 € Fahrer / 531,25 € Fahrerexpress, Summe centgenau', () => {
  assertEquals(splitCommission(212500, 25), { driverCents: 159375, commissionCents: 53125 });
  assertEquals(splitCommission(2301060, 25), { driverCents: 1725795, commissionCents: 575265 });
  assertEquals(splitCommission(164500, 25), { driverCents: 123375, commissionCents: 41125 });
  assertEquals(splitCommission(34900, 20), { driverCents: 27920, commissionCents: 6980 });
  const w = buildDriverOfferView({ ...job, created_at: NEU, tarif_type: 'fernfahrer' }, { ...a, rate_type: 'weekly', rate_value: 2125, end_date: '2026-11-11T00:00:00Z' });
  assertEquals(w.mode, 'binding');
  assert(val(w.lines, 'Fahrerhonorar netto')!.endsWith('× 2 = 4.250,00 €'));
  assertEquals(val(w.lines, 'Vermittlungsprovision'), '25 % = 1.062,50 € netto');
  assertEquals(val(w.lines, 'Verbleibende Nettovergütung'), '3.187,50 €');
});
Deno.test('Altauftrag vom 02.12.2026 01:14 UTC (vor Stichtag): Fernfahrer bleibt bei 20 %', () => {
  const v = buildDriverOfferView({ ...job, created_at: '2026-12-02T01:14:00Z', tarif_type: 'fernfahrer' }, { ...a, rate_value: 450, end_date: '2026-11-06T00:00:00Z' });
  assertEquals(val(v.lines, 'Vermittlungsprovision'), '20 % = 450,00 € netto');
  assertEquals(val(v.lines, 'Verbleibende Nettovergütung'), '1.800,00 €');
});

Deno.test('Neue Buchung mit Tagesauswahl: Angebotskopie und verbindliche Fahrermail nach gebuchten Tagen inkl. Zuschlag; Netto genau einmal, kein Kundenpreis', async () => {
  const { berechneKostenUebersicht, standardEinsatztage } = await import('./kosten-uebersicht.ts');
  const { agreementNote } = await import('./offer-readiness.ts');
  const { createOfferSnapshot } = await import('./binding-offer.ts');
  const { renderDriverCompensationBox } = await import('./short-offer.ts');
  const { BUCHUNG_STAFFEL, buchungTarifError } = await import('./driver-offer-remuneration.ts');
  const tage = [...standardEinsatztage('2026-12-14', '2026-12-18', 'NI'), '2026-12-19'];
  const job = { tarif_type: 'lkw_ce_woche', einsatzort: 'Teststraße 1, 38640 Goslar', created_at: '2026-12-11T08:00:00Z', zeitraum: '14.12.2026 – 19.12.2026',
    kosten_uebersicht: berechneKostenUebersicht('lkw_ce_woche', '2026-12-14', '2026-12-19', { bundesland: 'NI', einsatztage: tage }) };
  const assignment = { rate_type: 'daily', rate_value: 329, start_date: '2026-12-14T00:00:00.000Z', end_date: '2026-12-19T00:00:00.000Z',
    admin_note: agreementNote('', { rate: 329, unit: 'daily', units: 6, place: '', remunerationConfirmed: true, placeConfirmed: false, staffel: BUCHUNG_STAFFEL }) };
  if (buchungTarifError(job, assignment) !== null) throw new Error('Zuweisung nach Buchung muss zulässig sein');
  const snap = createOfferSnapshot(job, assignment);
  const value = (start: string) => snap.job_lines!.find(([l]) => l.startsWith(start))?.[1];
  if (snap.binding_allowed !== true || snap.commission_pct !== 25) throw new Error(`Angebot: ${snap.binding_allowed} / ${snap.commission_pct}`);
  if (value('Verbleibende Nettovergütung') !== '1.582,75 €') throw new Error(`Netto: ${value('Verbleibende Nettovergütung')}`);
  if (value('Vermittlungsprovision') !== '25 % / 20 % je Tarifposition = 498,50 € netto') throw new Error(`Provision: ${value('Vermittlungsprovision')}`);
  if (/329,00/.test(value('Vereinbarter Satz netto') ?? '')) throw new Error('Tagesanteil darf nicht als Satz erscheinen');
  const mail = renderDriverCompensationBox(snap.job_lines!, true, true);
  if (mail.split('1.582,75').length !== 2) throw new Error('Netto muss genau einmal in der Fahrermail stehen');
  for (const verboten of ['2.081,25', '1.645,00', '498,50', '411,25', '87,25', '20 %', '25 %', 'Vermittlungsprovision']) if (mail.includes(verboten)) throw new Error(`Fahrermail enthält ${verboten}`);
  // Unverbindliche Erstanfrage aus derselben Kundenkalkulation: identisches Fahrer-Netto.
  const { interestRemuneration } = await import('./driver-job-offers.ts');
  const erst = interestRemuneration({ ...job, besonderheiten: 'Wochenendarbeit', tarif_netto: 1645, tarif_unit: 'je Woche' });
  if (!erst.ok || erst.driverNetCents !== 158275) throw new Error(`Erstanfrage weicht ab: ${JSON.stringify(erst)}`);
  // Vertrags-PDF-Zeilen: Aufteilung je Tarifposition dokumentiert.
  if (value('Vermittlungsprovision je Tarifposition') !== '25 % auf 1.645,00 € = 411,25 €; 20 % auf 436,25 € = 87,25 €') throw new Error('Aufteilung je Tarifposition fehlt');
  if (!mail.includes('6 vom Auftraggeber im Buchungskalender gebuchte Einsatztage') || !mail.includes('19.12.2026')) throw new Error('Gebuchte Tage fehlen in der Fahrermail');
});
