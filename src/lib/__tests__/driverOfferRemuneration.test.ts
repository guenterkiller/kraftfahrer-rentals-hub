import { describe, it, expect } from 'vitest';
// @ts-ignore Node-Typen je nach Konfiguration nicht eingebunden; Vitest läuft unter Node.
import { readFileSync } from 'node:fs';
import { buildDriverOfferView, commissionPctForTarif, splitCommission } from '../driverOfferRemuneration';

const BEFORE = '2026-11-10T08:00:00Z'; // Auftragseingang vor dem Stichtag: bisherige Sätze
const AFTER = '2026-12-03T08:00:00Z';

const norm = (s: string) => s.split('\n').filter(l => !/^import |^\/\/ Spiegel/.test(l)).join('\n');
const net = (v: ReturnType<typeof buildDriverOfferView>) => v.lines.find(([l]) => l.startsWith('Verbleibende Nettovergütung'))?.[1];

describe('Verwaltungsvorschau Fahrer-Nettovergütung', () => {
  it('ist identisch mit der Serverberechnung', () => {
    expect(norm(readFileSync('src/lib/driverOfferRemuneration.ts', 'utf8')))
      .toBe(norm(readFileSync('supabase/functions/_shared/driver-offer-remuneration.ts', 'utf8')));
  });
  it('Bestandsauftrag Fernverkehr 450 € je Tag, 5 vergütete Tage Mo–Fr: 20 % Abzug → 1.800,00 € (360 € je Tag)', () => {
    const v = buildDriverOfferView({ tarif_type: 'fernfahrer', einsatzort: 'TEST-Ort', created_at: BEFORE }, { rate_type: 'daily', rate_value: 450, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-20T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(20); expect(net(v)).toMatch(/1\.800,00/);
  });
  it('Provisionssatz je Tarifposition: ab 450,00 € netto je Einheit 25 %, darunter 20 %; Sondertarife 25 %; unbekannt nie geraten', () => {
    expect(commissionPctForTarif('fernfahrer', 450, AFTER)).toBe(25);
    expect(commissionPctForTarif('fernfahrer', 2125, AFTER)).toBe(25);
    expect(commissionPctForTarif('fernfahrer', 449.99, AFTER)).toBe(20);
    expect(commissionPctForTarif('lkw_ce', 349, AFTER)).toBe(20);
    expect(commissionPctForTarif('lkw_ce_woche', 1645, AFTER)).toBe(25);
    expect(commissionPctForTarif('lkw_ce_woche', 329, AFTER)).toBe(20);
    expect(commissionPctForTarif('baumaschine', 489, AFTER)).toBe(25);
    expect(commissionPctForTarif('event', 489, AFTER)).toBe(25);
    expect(commissionPctForTarif('fernfahrer')).toBe(25);
    expect(commissionPctForTarif('lkw_ce')).toBe(20);
    expect(commissionPctForTarif('lkw_ce_woche')).toBe(20);
    expect(commissionPctForTarif(undefined, 500, AFTER)).toBeNull();
    expect(commissionPctForTarif('fernfahrer_tag', 450, AFTER)).toBeNull();
  });
  it('vor dem Stichtag eingegangene Aufträge bleiben bei 20 % (keine rückwirkende Änderung)', () => {
    expect(commissionPctForTarif('fernfahrer', 450, BEFORE)).toBe(20);
    expect(commissionPctForTarif('fernfahrer', 2125, BEFORE)).toBe(20);
    expect(commissionPctForTarif('lkw_ce_woche', 1645, BEFORE)).toBe(20);
    expect(commissionPctForTarif('baumaschine', 489, BEFORE)).toBe(25);
  });
  it('centgenaue Aufteilung: Fahreranteil zuerst gerundet, Summe stimmt immer', () => {
    expect(splitCommission(45000, 25)).toEqual({ driverCents: 33750, commissionCents: 11250 });
    expect(splitCommission(212500, 25)).toEqual({ driverCents: 159375, commissionCents: 53125 });
    expect(splitCommission(2301060, 25)).toEqual({ driverCents: 1725795, commissionCents: 575265 });
    expect(splitCommission(34900, 20)).toEqual({ driverCents: 27920, commissionCents: 6980 });
    for (const gross of [1, 2, 3, 99, 212500, 212107, 2301060, 164500]) for (const pct of [20, 25]) {
      const s = splitCommission(gross, pct); expect(s.driverCents + s.commissionCents).toBe(gross);
    }
  });
  it('neuer Auftrag Fernverkehr 450 € je Tag × 5: 25 % = 562,50 €, Fahrer 1.687,50 € (337,50 € je Tag)', () => {
    const v = buildDriverOfferView({ tarif_type: 'fernfahrer', einsatzort: 'TEST-Ort', created_at: AFTER }, { rate_type: 'daily', rate_value: 450, start_date: '2027-01-11T00:00:00.000Z', end_date: '2027-01-15T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(25); expect(net(v)).toBe('1.687,50 €');
    expect(v.lines.find(([l]) => l === 'Vermittlungsprovision')?.[1]).toBe('25 % = 562,50 € netto');
    expect(v.lines.find(([l]) => l.startsWith('Fahrerhonorar netto vor Provision'))?.[1]).toBe('450,00 € je Einsatztag × 5 = 2.250,00 €');
  });
  it('neuer Auftrag Fernfahrer-Woche 2.125,00 €: Fahrer 1.593,75 €, Fahrerexpress 531,25 €, Summe centgenau', () => {
    const v = buildDriverOfferView({ tarif_type: 'fernfahrer', einsatzort: 'TEST-Ort', created_at: AFTER }, { rate_type: 'weekly', rate_value: 2125, start_date: '2027-01-11T00:00:00.000Z', end_date: '2027-01-15T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(25); expect(net(v)).toBe('1.593,75 €');
    expect(v.lines.find(([l]) => l === 'Vermittlungsprovision')?.[1]).toBe('25 % = 531,25 € netto');
  });
  it('neuer Auftrag LKW CE 349 € je Tag × 5 bleibt bei 20 %: Fahrer 1.396,00 €', () => {
    const v = buildDriverOfferView({ tarif_type: 'lkw_ce', einsatzort: 'TEST-Ort', created_at: AFTER }, { rate_type: 'daily', rate_value: 349, start_date: '2027-01-11T00:00:00.000Z', end_date: '2027-01-15T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(20); expect(net(v)).toBe('1.396,00 €');
  });
  it('Bestandsauftrag Fernverkehr 8 vereinbarte Tage inkl. Wochenende: nicht pauschal gesperrt, 8 × 450 € − 20 % = 2.880,00 €, Wochenende in Vorschau ausgewiesen', () => {
    const v = buildDriverOfferView({ tarif_type: 'fernfahrer', einsatzort: 'TEST-Ort', created_at: BEFORE }, { rate_type: 'daily', rate_value: 450, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-23T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(net(v)).toMatch(/2\.880,00/);
    expect(v.lines[0][1]).toMatch(/Samstage\/Sonntage sind als vergütete Fernverkehrs-Einsatztage angesetzt/);
  });
  it('Fernverkehr ohne Enddatum: vergütete Tage ungeklärt → kein Betrag', () => {
    const v = buildDriverOfferView({ tarif_type: 'fernfahrer', einsatzort: 'TEST-Ort' }, { rate_type: 'daily', rate_value: 450, start_date: '2026-11-16T00:00:00.000Z', end_date: null });
    expect(v.mode).toBe('interest'); expect(net(v)).not.toMatch(/\d/);
  });
  it('CE-Wochentarif mit Tagessatz über Wochenende bleibt separat gesperrt', () => {
    const v = buildDriverOfferView({ tarif_type: 'lkw_ce_woche', einsatzort: 'TEST-Ort' }, { rate_type: 'daily', rate_value: 300, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-23T00:00:00.000Z' });
    expect(v.mode).toBe('interest');
  });
  it('450 € Fernverkehrssatz auf CE-Tagestarif: Tarifkonflikt, keine verbindliche Annahme', () => {
    const v = buildDriverOfferView({ tarif_type: 'lkw_ce', einsatzort: 'TEST-Ort' }, { rate_type: 'daily', rate_value: 450, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-20T00:00:00.000Z' });
    expect(v.mode).toBe('interest'); expect(v.missing.join()).toMatch(/Tarifkonflikt/);
  });
  it('CE-Tagestarif 349 € unverändert separat: 5 Tage → 1.396,00 €', () => {
    const v = buildDriverOfferView({ tarif_type: 'lkw_ce', einsatzort: 'TEST-Ort' }, { rate_type: 'daily', rate_value: 349, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-20T00:00:00.000Z' });
    expect(v.mode).toBe('binding'); expect(net(v)).toMatch(/1\.396,00/);
  });
  it('korrigierter Satz 500 € je Tag Baumaschine, 2 Tage: 25 % Abzug → 750,00 €', () => {
    const v = buildDriverOfferView({ tarif_type: 'baumaschine', einsatzort: 'TEST-Ort' }, { rate_type: 'daily', rate_value: 500, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-17T00:00:00.000Z' });
    expect(v.pct).toBe(25); expect(net(v)).toMatch(/750,00/);
  });
  it('Stundensatz ohne Stundenzahl: kein Betrag, nur Interessenbekundung', () => {
    const v = buildDriverOfferView({ tarif_type: 'lkw_ce', einsatzort: 'TEST-Ort' }, { rate_type: 'hourly', rate_value: 30, start_date: '2026-11-16T00:00:00.000Z', end_date: '2026-11-16T00:00:00.000Z' });
    expect(v.mode).toBe('interest'); expect(net(v)).not.toMatch(/\d/);
  });
});

// Neue Kundenbuchungen mit Tagesauswahl: Fahrerhonorar aus genau den gebuchten Tagen inkl. Zuschlägen (CE-Tag, CE-Woche, Baumaschine).
import { berechneKostenUebersicht, standardEinsatztage } from '../kostenUebersicht';
import { agreementNote } from '../offerReadiness';
import { gebuchteVerguetung, usesKundenbuchung, buchungTarifError, BUCHUNG_STAFFEL, BUCHUNG_TAGESSATZ } from '../driverOfferRemuneration';

describe('Fahrerzuweisung nach den im Buchungskalender gewählten Einsatztagen', () => {
  const NEU = '2026-12-11T08:00:00Z';
  const iso = (d: string) => `${d}T00:00:00.000Z`;
  const buchung = (tarif: string, start: string, end: string, land: string, tage: string[]) => ({
    tarif_type: tarif, einsatzort: 'TEST-Ort', created_at: NEU,
    kosten_uebersicht: berechneKostenUebersicht(tarif, start, end, { bundesland: land, einsatztage: tage }),
  });
  const zuweisung = (job: any, start: string, end: string, units: number, extra: Record<string, unknown> = {}) => ({
    rate_type: 'daily', rate_value: BUCHUNG_TAGESSATZ[job.tarif_type], start_date: iso(start), end_date: iso(end), ...extra,
    admin_note: agreementNote('', { rate: BUCHUNG_TAGESSATZ[job.tarif_type], unit: 'daily', units, place: '', remunerationConfirmed: true, placeConfirmed: false, staffel: BUCHUNG_STAFFEL }),
  });
  const zeile = (v: ReturnType<typeof buildDriverOfferView>, start: string) => v.lines.find(([l]) => l.startsWith(start))?.[1] ?? '';
  const std = (s: string, e: string, land: string) => standardEinsatztage(s, e, land);

  it('CE-Woche Mo–Fr plus einzeln gebuchter Samstag: 2.081,25 € mit 20 % auf den gesamten Auftrag → Fahrer 1.665,00 €', () => {
    const job = buchung('lkw_ce_woche', '2026-12-14', '2026-12-19', 'NI', [...std('2026-12-14', '2026-12-18', 'NI'), '2026-12-19']);
    const a = zuweisung(job, '2026-12-14', '2026-12-19', 6);
    const g = gebuchteVerguetung(job, a)!;
    expect([g.tage.length, g.grossCents, g.pct, g.commissionCents, g.driverCents]).toEqual([6, 208125, 20, 41625, 166500]);
    expect(g.anteile).toHaveLength(1);
    const v = buildDriverOfferView(job, a);
    expect(v.mode).toBe('binding'); expect(net(v)).toBe('1.665,00 €');
    expect(zeile(v, 'Vermittlungsprovision')).toBe('20 % = 416,25 € netto');
    expect(v.lines.some(([l]) => l === 'Vermittlungsprovision je Tarifposition')).toBe(false);
    expect(zeile(v, 'Vergütete Einheiten')).toContain('19.12.2026');
    expect(zeile(v, 'Fahrerhonorar netto vor Provision')).toMatch(/1 Woche \(Mo–Fr\) × 1\.645,00 € \+ Sa, 19\.12\.2026: 349,00 € \+ 25 % Zuschlag = 2\.081,25 €/);
  });
  it('CE-Woche Hessen 14.–25.12.2026: Werktag 16.12. abgewählt, 25.12. nicht gebucht → 8 Tage, 2.632,00 € mit 20 % → Fahrer 2.105,60 €; ohne manuelle Korrektur', () => {
    const tage = std('2026-12-14', '2026-12-25', 'HE').filter((t) => t !== '2026-12-16');
    expect(tage).not.toContain('2026-12-25');
    const job = buchung('lkw_ce_woche', '2026-12-14', '2026-12-25', 'HE', tage);
    const a = zuweisung(job, '2026-12-14', '2026-12-25', 8);
    expect(gebuchteVerguetung(job, a)).toMatchObject({ grossCents: 263200, pct: 20, pctLabel: '20 %', driverCents: 210560 });
    expect(buchungTarifError(job, a)).toBeNull();
    expect(buildDriverOfferView(job, a).missing).toEqual([]);
  });
  it('25.12. (Feiertag) einzeln gebucht: 349,00 € + 50 %; Feiertag am Samstag 26.12. nur Feiertagszuschlag, nie doppelt', () => {
    const job = buchung('lkw_ce', '2026-12-25', '2026-12-26', 'HE', ['2026-12-25', '2026-12-26']);
    const g = gebuchteVerguetung(job, zuweisung(job, '2026-12-25', '2026-12-26', 2))!;
    expect(g.positionen.map((p) => p.betrag)).toEqual([523.5, 523.5]);
    expect([g.grossCents, g.pct, g.driverCents]).toEqual([104700, 20, 83760]);
  });
  it('CE-Woche ausschließlich volle Wochen: 2 × 1.645,00 € → 20 %, Fahrer 2.632,00 €', () => {
    const job = buchung('lkw_ce_woche', '2027-01-11', '2027-01-22', 'NI', std('2027-01-11', '2027-01-22', 'NI'));
    expect(gebuchteVerguetung(job, zuweisung(job, '2027-01-11', '2027-01-22', 10))).toMatchObject({ grossCents: 329000, pct: 20, driverCents: 263200 });
  });
  it('Baumaschine: 5 Werktage + Samstag (+25 %) + 25.12. (+50 %) = 3.789,75 € → 25 %, Fahrer 2.842,31 €', () => {
    const job = buchung('baumaschine', '2026-12-14', '2026-12-25', 'NI', [...std('2026-12-14', '2026-12-18', 'NI'), '2026-12-19', '2026-12-25']);
    const a = zuweisung(job, '2026-12-14', '2026-12-25', 7);
    expect(gebuchteVerguetung(job, a)).toMatchObject({ grossCents: 378975, pct: 25, commissionCents: 94744, driverCents: 284231 });
    expect(net(buildDriverOfferView(job, a))).toBe('2.842,31 €');
  });
  it('Teilzeitraum: nur die im Zuweisungszeitraum gebuchten Einzeltage zählen', () => {
    const job = buchung('lkw_ce_woche', '2026-12-14', '2026-12-25', 'HE', std('2026-12-14', '2026-12-25', 'HE'));
    const g = gebuchteVerguetung(job, zuweisung(job, '2026-12-14', '2026-12-18', 5))!;
    expect([g.tage, g.grossCents, g.pct, g.driverCents]).toEqual([['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'], 164500, 20, 131600]);
    expect(buchungTarifError(job, zuweisung(job, '2026-12-26', '2026-12-27', 2))).toMatch(/kein vom Auftraggeber im Buchungskalender gebuchter Einsatztag/);
  });
  it('neu registrierter und vorhandener Fahrer erhalten beim selben neuen Auftrag dieselbe Vergütung', () => {
    const job = buchung('lkw_ce', '2026-12-14', '2026-12-19', 'NI', [...std('2026-12-14', '2026-12-18', 'NI'), '2026-12-19']);
    const neu = buildDriverOfferView(job, zuweisung(job, '2026-12-14', '2026-12-19', 6, { driver_id: 'neu', driver_created_at: '2026-12-11T09:00:00Z' }));
    const alt = buildDriverOfferView(job, zuweisung(job, '2026-12-14', '2026-12-19', 6, { driver_id: 'alt', driver_created_at: '2025-01-01T00:00:00Z' }));
    expect(neu).toEqual(alt);
    expect(net(neu)).toBe('1.745,00 €'); // (5 × 349,00 + 436,25) − 20 %
  });
  it('Standardtarif ohne die gebuchten Tage oder mit anderer Tageszahl wird abgelehnt; individueller Satz bleibt möglich', () => {
    const job = buchung('lkw_ce', '2026-12-14', '2026-12-19', 'NI', [...std('2026-12-14', '2026-12-18', 'NI'), '2026-12-19']);
    const ohne = { rate_type: 'daily', rate_value: 349, start_date: iso('2026-12-14'), end_date: iso('2026-12-19') };
    expect(buchungTarifError(job, ohne)).toMatch(/6 Einsatztage im Buchungskalender gebucht/);
    expect(usesKundenbuchung(job, zuweisung(job, '2026-12-14', '2026-12-19', 5))).toBe(false);
    expect(buchungTarifError(job, zuweisung(job, '2026-12-14', '2026-12-19', 5))).not.toBeNull();
    expect(buchungTarifError(job, { ...ohne, rate_value: 400 })).toBeNull();
  });
  it('Bestandsauftrag ohne Tagesauswahl: keine Buchungsvergütung, bisherige Berechnung unverändert', () => {
    const alt = { tarif_type: 'lkw_ce', einsatzort: 'TEST-Ort', created_at: BEFORE, kosten_uebersicht: { netto: 1745, positionen: [{ label: 'LKW-Fahrer CE: 5 Einsatztage × 349,00 €', betrag: 1745 }] } };
    const a = { rate_type: 'daily', rate_value: 349, start_date: iso('2026-11-16'), end_date: iso('2026-11-20') };
    expect(gebuchteVerguetung(alt, a)).toBeNull();
    expect(buchungTarifError(alt, a)).toBeNull();
    expect(net(buildDriverOfferView(alt, a))).toBe('1.396,00 €');
  });
});

describe('Provisionssätze neuer Aufträge (Festlegung 10.12.2026, 18:37 UTC): ein Satz je Auftrag', () => {
  const NEU = '2026-12-11T08:00:00Z';
  const fahrer = (netto: number, pct: number) => splitCommission(Math.round(netto * 100), pct).driverCents / 100;
  it('CE-Tag und CE-Woche immer 20 % (auch Resttag und Zuschlagsbasis), alle anderen Tarife 25 %', () => {
    for (const preis of [349, 1645, 329, 523.5, undefined]) {
      expect(commissionPctForTarif('lkw_ce', preis, NEU)).toBe(20);
      expect(commissionPctForTarif('lkw_ce_woche', preis, NEU)).toBe(20);
    }
    for (const [tarif, preis] of [['fernfahrer', 450], ['fernfahrer', 2125], ['baumaschine', 489], ['event', 489], ['ueberfuehrung', 300]] as const)
      expect(commissionPctForTarif(tarif, preis, NEU)).toBe(25);
  });
  it('Beispiele: 349 → 279,20 · 1.645 → 1.316,00 · 2.081,25 → 1.665,00 · Fernfahrer 2.125 → 1.593,75 · Baumaschine 489 → 366,75', () => {
    expect(fahrer(349, commissionPctForTarif('lkw_ce', 349, NEU)!)).toBe(279.2);
    expect(fahrer(1645, commissionPctForTarif('lkw_ce_woche', 1645, NEU)!)).toBe(1316);
    expect(fahrer(2081.25, commissionPctForTarif('lkw_ce_woche', 1645, NEU)!)).toBe(1665);
    expect(fahrer(2125, commissionPctForTarif('fernfahrer', 2125, NEU)!)).toBe(1593.75);
    expect(fahrer(489, commissionPctForTarif('baumaschine', 489, NEU)!)).toBe(366.75);
  });
  it('vor der Festlegung eingegangene Aufträge unverändert', () => {
    expect(commissionPctForTarif('lkw_ce_woche', 1645, '2026-12-10T18:00:00Z')).toBe(25);
    expect(commissionPctForTarif('lkw_ce_woche', 329, '2026-12-10T18:00:00Z')).toBe(20);
    expect(commissionPctForTarif('lkw_ce_woche', 1645, BEFORE)).toBe(20);
    expect(commissionPctForTarif('fernfahrer', 450, BEFORE)).toBe(20);
  });
});
