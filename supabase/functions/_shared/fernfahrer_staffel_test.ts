// Kette Zuweisung → gespeichertes Angebot (v3) → Vergütungsbox der Fahrermail. Kein Versand, keine Datenbank.
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { agreementNote, agreementErrors } from './offer-readiness.ts';
import { createOfferSnapshot } from './binding-offer.ts';
import { renderDriverCompensationBox } from './short-offer.ts';
import { fernfahrerTarifError } from './driver-offer-remuneration.ts';

const place = 'TEST Musterweg 12, 38640 Goslar';
const job = (created: string) => ({ id: 'TEST', tarif_type: 'fernfahrer', tarif_label: 'Fernfahrer-Pauschale', tarif_netto: 450, created_at: created, einsatzort: place, zeitraum: '14.12.2026 – 08.01.2027' });
const assignment = (units: number, staffel = true, bestaetigt = units !== 18) => ({ rate_type: 'daily', rate_value: 450, start_date: '2026-12-14T00:00:00.000Z', end_date: '2027-01-08T00:00:00.000Z',
  admin_note: agreementNote('', { rate: 450, unit: 'daily', units, place, remunerationConfirmed: true, placeConfirmed: true, ...(staffel ? { staffel: 'fernfahrer_5', ...(bestaetigt ? { tageAbweichendBestaetigt: true } : {}) } : {}) }) });
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
const value = (lines: [string, string][], start: string) => (lines.find(([l]) => l.startsWith(start))?.[1] ?? '').replace(/\u00a0/g, ' ');

Deno.test('Fernfahrer 26 vereinbarte Einsatztage: Angebot und Fahrermail nennen 11.075,00 € / 2.768,75 € / 8.306,25 €', () => {
  const j = job('2026-12-11T08:00:00Z'), a = assignment(26);
  assertEquals(agreementErrors(j, a), []);
  assertEquals(fernfahrerTarifError(j, a), null);
  const snap = createOfferSnapshot(j, a);
  assertEquals(snap.version, 3); assertEquals(snap.binding_allowed, true); assertEquals(snap.commission_pct, 25);
  const lines = snap.job_lines!;
  assertEquals(value(lines, 'Fahrerhonorar netto vor Provision'), '5 × 2.125,00 € je 5 abrechenbare Einsatztage + 1 × 450,00 € je Einsatztag = 11.075,00 €');
  assertEquals(value(lines, 'Vermittlungsprovision'), '25 % = 2.768,75 € netto');
  assertEquals(value(lines, 'Vereinbarter Satz netto'), '450,00 € je Einsatztag; 2.125,00 € je 5 abrechenbare Einsatztage (gebuchte Fernfahrer-Pauschale)');
  assertEquals(value(lines, 'Verbleibende Nettovergütung'), '8.306,25 €');
  for (const bindingMail of [false, true]) {
    const box = text(renderDriverCompensationBox(lines, true, bindingMail));
    assert(box.includes('5 × 5 abrechenbare Einsatztage zum Wochenpreis + 1 zusätzlicher Einsatztag zum Tagespreis'), box);
    if (bindingMail) { // verbindliche Fahrermail: nur das Nettohonorar, genau einmal
      assertEquals(box.split('8.306,25 €').length - 1, 1);
      assert(!/11\.055,30|2\.763,83|75 %|25 %|Fahrerexpress-Anteil|Netto-Auftragswert/.test(box), box);
    } else {
      assert(box.includes('8.306,25 €') && box.includes('11.075,00 €') && box.includes('− 2.768,75 €') && box.includes('(75 %)'), box);
      assertEquals(box.split('2.768,75').length - 1, 1);
    }
  }
});

Deno.test('Bestandsauftrag vom 09.12.2026 (vor Preisumstellung) behält 2.121,06 €: 18 Tage → 7.713,18 € / 1.928,30 € / 5.784,88 €', () => {
  const lines = createOfferSnapshot(job('2026-12-09T13:34:21Z'), assignment(18)).job_lines!;
  assertEquals(value(lines, 'Fahrerhonorar netto vor Provision'), '3 × 2.121,06 € je 5 abrechenbare Einsatztage + 3 × 450,00 € je Einsatztag = 7.713,18 €');
  assertEquals(value(lines, 'Vereinbarter Satz netto'), '450,00 € je Einsatztag; 2.121,06 € je 5 abrechenbare Einsatztage (gebuchte Fernfahrer-Pauschale)');
  assertEquals(value(lines, 'Vermittlungsprovision'), '25 % = 1.928,30 € netto');
  assertEquals(value(lines, 'Verbleibende Nettovergütung'), '5.784,88 €');
  // Gespeicherte Kundenkalkulation entscheidet, auch wenn das Eingangsdatum nach der Umstellung liegt.
  const mitKalkulation = { ...job('2026-12-11T08:00:00Z'), kosten_uebersicht: { positionen: [{ label: 'Fernfahrer-Wochenpreis: 3 × 5 abrechenbare Einsatztage × 2.121,06 €', betrag: 6363.18 }] } };
  assertEquals(value(createOfferSnapshot(mitKalkulation, assignment(18)).job_lines!, 'Verbleibende Nettovergütung'), '5.784,88 €');
});

Deno.test('Neue Kundenbuchung: gebuchte Kalendertage gelten bei der Zuweisung; Bestandsauftrag behält Mo–Fr-Zählung', async () => {
  const { berechneKostenUebersicht, standardEinsatztage } = await import('./kosten-uebersicht.ts');
  const tage = [...standardEinsatztage('2026-12-14', '2027-01-08', 'NI'), '2026-12-19'].sort();
  const neu = { ...job('2026-12-11T08:00:00Z'), kosten_uebersicht: berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI', einsatztage: tage }) };
  assertEquals(fernfahrerTarifError(neu, assignment(19, true, false)), null);
  assert(/19 Einsatztage im Buchungskalender/.test(fernfahrerTarifError(neu, assignment(18, true, false)) ?? ''));
  assertEquals(value(createOfferSnapshot(neu, assignment(19, true, false)).job_lines!, 'Verbleibende Nettovergütung'), '6.131,25 €');
  // Bestandsauftrag ohne Tagesauswahl: 18 reguläre Tage, 19 nur mit ausdrücklicher Bestätigung.
  assertEquals(fernfahrerTarifError(job('2026-12-09T13:34:21Z'), assignment(18, true, false)), null);
  assert(/18 reguläre abrechenbare Einsatztage/.test(fernfahrerTarifError(job('2026-12-09T13:34:21Z'), assignment(19, true, false)) ?? ''));
});

Deno.test('Goslar 14.12.2026–08.01.2027: 18 reguläre Einsatztage → 7.725,00 € / 1.931,25 € / 5.793,75 € in Angebot und Fahrermail', async () => {
  const { fernfahrerRegularDays } = await import('./driver-offer-remuneration.ts');
  const j = job('2026-12-11T08:00:00Z'), a = assignment(18);
  assertEquals(fernfahrerRegularDays(a)?.days, 18); assertEquals(fernfahrerRegularDays(a)?.calendarDays, 26);
  assertEquals(agreementErrors(j, a), []); assertEquals(fernfahrerTarifError(j, a), null);
  const lines = createOfferSnapshot(j, a).job_lines!;
  assertEquals(value(lines, 'Fahrerhonorar netto vor Provision'), '3 × 2.125,00 € je 5 abrechenbare Einsatztage + 3 × 450,00 € je Einsatztag = 7.725,00 €');
  assertEquals(value(lines, 'Vermittlungsprovision'), '25 % = 1.931,25 € netto');
  assertEquals(value(lines, 'Verbleibende Nettovergütung'), '5.793,75 €');
  const box = text(renderDriverCompensationBox(lines, true, true));
  // Verbindliche Fahrermail und Annahmebestätigung: 5.793,75 € genau einmal, 18 Einsatztage, keine Marge.
  assertEquals(box.split('5.793,75 €').length - 1, 1);
  assert(/Berechnungsgrundlage: 18 /.test(box), box);
  assert(!/7\.713,18|1\.928,30|25 %|75 %|Fahrerexpress-Anteil|Netto-Auftragswert|Provision/.test(box), box);
  const { confirmationHtml } = await import('../respond-invite/binding.ts');
  const { shortOfferLines } = await import('./short-offer.ts');
  const withTask: [string, string][] = lines.map(([l, v]) => l.startsWith('Einsatzbeschreibung') ? [l, 'TEST Fahrer mit ADR-Schein, Hakenlifter fahren'] : [l, v]);
  const mail = text(confirmationHtml('TEST Fahrer', '10.12.2026, 08:00:00', shortOfferLines(withTask, false, '14.12.2026 – 08.01.2027'), 'TEST-HASH', withTask));
  assertEquals(mail.split('5.793,75 €').length - 1, 1);
  assert(!/7\.713,18|1\.928,30|25 %|75 %|Fahrerexpress-Anteil|Netto-Auftragswert|Provision/.test(mail), mail);
  assertEquals(mail.split('ADR-Schein, Hakenlifter').length - 1, 1); // Aufgabe erhalten, nicht doppelt
  assertEquals(mail.split('Einsatzzeitraum').length - 1, 1);
});

Deno.test('Abweichende Tage (Wochenende/Feiertag) nur mit ausdrücklicher Bestätigung', () => {
  const j = job('2026-12-11T08:00:00Z');
  assert(fernfahrerTarifError(j, assignment(20, true, false)));
  assert(fernfahrerTarifError(j, assignment(26, true, false)));
  assertEquals(fernfahrerTarifError(j, assignment(20, true, true)), null);
});

Deno.test('Fernfahrer 20 Tage = 4 × 2.125,00 €; 3 Tage = 3 × 450 €; Altauftrag 20 %', () => {
  const neu = job('2026-12-11T08:00:00Z');
  assertEquals(value(createOfferSnapshot(neu, assignment(20)).job_lines!, 'Verbleibende Nettovergütung'), '6.375,00 €');
  assertEquals(value(createOfferSnapshot(neu, assignment(3)).job_lines!, 'Verbleibende Nettovergütung'), '1.012,50 €');
  const alt = createOfferSnapshot(job('2026-11-10T08:00:00Z'), assignment(26));
  assertEquals(alt.commission_pct, 20);
  assertEquals(value(alt.job_lines!, 'Verbleibende Nettovergütung'), '8.844,24 €');
});

Deno.test('Ohne Staffelkennzeichen: neue Zuweisung abgelehnt, gespeicherte ältere Vereinbarung rechnet unverändert Satz × Tage', () => {
  const j = job('2026-11-10T08:00:00Z'), a = assignment(5, false);
  assert(fernfahrerTarifError(j, a));
  assertEquals(value(createOfferSnapshot(j, a).job_lines!, 'Verbleibende Nettovergütung'), '1.800,00 €');
});

Deno.test('Erstes unverbindliches Angebot und verbindliches Angebot nennen für dieselben 26 Tage denselben Fahrerbetrag', async () => {
  const { interestRemuneration } = await import('./driver-job-offers.ts');
  const pay = interestRemuneration({ tarif_type: 'fernfahrer', tarif_netto: 450, tarif_unit: 'je Einsatztag', created_at: '2026-12-09T13:34:21Z', besonderheiten: 'Wochenendarbeit',
    kosten_uebersicht: { netto: 11075, positionen: [{ label: '5 Wochen (je 5 abrechenbare Einsatztage) × 2.125,00 €', betrag: 10625 }, { label: '1 Einsatztag × 450,00 €', betrag: 450 }] } });
  assert(pay.ok, JSON.stringify(pay));
  assertEquals(value(pay.lines, 'Verbleibende Nettovergütung'), '8.306,25 €');
  assert(value(pay.lines, 'Vergütete Einheiten').includes('7.968,75 €') && value(pay.lines, 'Vergütete Einheiten').includes('337,50 €'), value(pay.lines, 'Vergütete Einheiten'));
});
