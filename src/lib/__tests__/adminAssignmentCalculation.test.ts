import { describe, expect, it } from "vitest";
import {
  calculateCeAssignmentRemuneration,
  countRegularMondayFridayDays,
  parseAssignmentPeriod,
} from "../adminAssignmentCalculation";
import { agreementNote } from "../offerReadiness";
import { buildDriverOfferView } from "../driverOfferRemuneration";

const place = "TEST Hafenstraße 12, 66333 Völklingen";
// Bestandsauftrag vor dem Stichtag 02.12.2026: bisherige 20 % bleiben unverändert.
const BEFORE = "2026-11-10T08:00:00Z";
const job = { tarif_type: "lkw_ce_woche", einsatzort: place, created_at: BEFORE };

function assignmentFor(startDate: string, endDate: string) {
  const calculation = calculateCeAssignmentRemuneration(startDate, endDate, BEFORE);
  if (!calculation) throw new Error("TEST: Berechnung fehlt");
  return {
    rate_type: calculation.rateType,
    rate_value: calculation.rateValue,
    start_date: `${startDate}T00:00:00.000Z`,
    end_date: `${endDate}T00:00:00.000Z`,
    admin_note: agreementNote("TEST", {
      rate: calculation.rateValue,
      unit: calculation.rateType,
      units: calculation.paidUnits,
      place,
      remunerationConfirmed: true,
      placeConfirmed: true,
    }),
  };
}

describe("CE-Honorar im vorhandenen Zuweisungsdialog", () => {
  it("eine volle Mo–Fr-Woche: 1.645 € vor Provision, 1.316 € Fahrer-Netto", () => {
    const result = calculateCeAssignmentRemuneration("2026-11-16", "2026-11-20", BEFORE);
    expect(result).toMatchObject({
      regularDays: 5,
      rateType: "weekly",
      rateValue: 1645,
      paidUnits: 1,
      grossCents: 164500,
      commissionCents: 32900,
      totalNetCents: 131600,
      weeklyNetCents: 131600,
      dailyNetCents: 26320,
    });
    expect(buildDriverOfferView(job, assignmentFor("2026-11-16", "2026-11-20")).mode).toBe("binding");
  });

  it("24.11.–23.12.2026: 22 reguläre Mo–Fr-Tage und 5.790,40 € Fahrer-Netto", () => {
    const result = calculateCeAssignmentRemuneration("2026-11-24", "2026-12-23", BEFORE);
    expect(result).toMatchObject({
      regularDays: 22,
      rateType: "daily",
      rateValue: 329,
      paidUnits: 22,
      grossCents: 723800,
      commissionCents: 144760,
      totalNetCents: 579040,
      weeklyNetCents: 131600,
      dailyNetCents: 26320,
    });
  });

  it("zieht die Provision genau einmal ab", () => {
    const result = calculateCeAssignmentRemuneration("2026-11-24", "2026-12-23", BEFORE);
    expect(result?.totalNetCents).toBe(723800 - 144760);
    expect(result?.totalNetCents).toBe(579040);
    expect(result?.totalNetCents).not.toBe(463232);
  });

  it("neuer Auftrag: CE-Woche 1.645 € ist eine Tarifposition ab 450 € → 25 %, Fahrer 1.233,75 €", () => {
    const result = calculateCeAssignmentRemuneration("2027-01-11", "2027-01-15", "2026-12-03T08:00:00Z");
    expect(result).toMatchObject({ rateType: "weekly", rateValue: 1645, grossCents: 164500, commissionPct: 25, commissionCents: 41125, totalNetCents: 123375, weeklyNetCents: 123375, dailyNetCents: 26320 });
    expect(result!.commissionCents + result!.totalNetCents).toBe(result!.grossCents);
  });

  it("neuer Auftrag: CE-Resttage 329 € je Tag liegen unter 450 € → weiterhin 20 %, Fahrer 263,20 € je Tag", () => {
    const result = calculateCeAssignmentRemuneration("2027-01-12", "2027-01-14", "2026-12-03T08:00:00Z");
    expect(result).toMatchObject({ rateType: "daily", rateValue: 329, paidUnits: 3, grossCents: 98700, commissionPct: 20, commissionCents: 19740, totalNetCents: 78960 });
  });

  it("zählt Samstage, Sonntage und gesetzliche Feiertage nicht als reguläre Tage", () => {
    expect(countRegularMondayFridayDays("2026-12-21", "2026-12-27")).toBe(4);
  });

  it("übernimmt die beiden vorhandenen Auftragsdaten ohne neue Datumsangaben", () => {
    expect(parseAssignmentPeriod("vom 24.11.2026 bis 23.12.2026 (30 Kalendertage)")).toEqual({
      startDate: "2026-11-24",
      endDate: "2026-12-23",
    });
  });

  it("22 CE-Mo–Fr-Tage über Wochenenden sind freigebbar (329 € je Tag, Wochenenden unbezahlt)", () => {
    const view = buildDriverOfferView(job, assignmentFor("2026-11-24", "2026-12-23"));
    expect(view.missing).toEqual([]);
    expect(view.mode).toBe("binding");
  });

  it("gebuchte Wochenendarbeit sperrt weiterhin", () => {
    const view = buildDriverOfferView({ ...job, besonderheiten: "Wochenendarbeit" }, assignmentFor("2026-11-24", "2026-12-23"));
    expect(view.mode).toBe("interest");
    expect(view.missing.length).toBeGreaterThan(0);
  });
});

// Fernfahrer-Zuweisung: Fall 14.12.2026–08.01.2027 (26 Kalendertage), Auftragseingang nach dem Stichtag.
import { buildDriverOfferView as ffView, fernfahrerBlockCents, gebuchteEinsatztage, fernfahrerStaffel, fernfahrerTarifError, usesFernfahrerStaffel, FERNFAHRER_BLOCK_CENTS, FERNFAHRER_TAG_CENTS } from '../driverOfferRemuneration';
import { agreementNote as ffNote, agreementErrors as ffErrors } from '../offerReadiness';
import { getDriverCompensation as ffComp } from '../driverCompensation';
import { berechneKostenUebersicht as ffKunde, standardEinsatztage, FERNFAHRER_WOCHENPREIS } from '../kostenUebersicht';
import { manualUnitsRequired, fernfahrerAgreedDays, automaticPaidUnits as ffAuto } from '../adminAssignmentCalculation';
import { fernfahrerRegularDays } from '../driverOfferRemuneration';
import { readFileSync as ffRead } from 'node:fs';

describe('Fernfahrerzuweisung nach gebuchtem Tarif (Staffel je 5 abrechenbare Einsatztage)', () => {
  const NEU = '2026-12-11T08:00:00Z', BESTAND = '2026-12-09T13:34:21Z', ALT = '2026-11-10T08:00:00Z';
  const job = (created = NEU) => ({ tarif_type: 'fernfahrer', created_at: created, einsatzort: 'Musterweg 12, 38640 Goslar', company: 'TEST GmbH', customer_street: 'Musterweg', customer_house_number: '12', customer_postal_code: '38640', customer_city: 'Goslar' });
  const assignment = (units: number, staffel = true, start = '2026-12-14', end = '2027-01-08', bestaetigt = units !== 18) => ({
    rate_type: 'daily', rate_value: 450, start_date: `${start}T00:00:00.000Z`, end_date: `${end}T00:00:00.000Z`,
    admin_note: ffNote('', { rate: 450, unit: 'daily', units, place: 'Musterweg 12, 38640 Goslar', remunerationConfirmed: true, placeConfirmed: true, ...(staffel ? { staffel: 'fernfahrer_5', ...(bestaetigt ? { tageAbweichendBestaetigt: true } : {}) } : {}) }),
  });
  const line = (v: ReturnType<typeof ffView>, start: string) => v.lines.find(([l]) => l.startsWith(start))?.[1] ?? '';

  it('26 vereinbarte Einsatztage: 5 × 2.125,00 + 1 × 450 = 11.075,00 €; 25 % = 2.768,75 €; Fahrer 8.306,25 €', () => {
    expect(fernfahrerStaffel(26, 25)).toMatchObject({ blocks: 5, extraDays: 1, grossCents: 1107500, commissionCents: 276875, driverCents: 830625 });
    const a = assignment(26); const v = ffView(job(), a);
    expect([...ffErrors(job(), a), ...v.missing]).toEqual([]);
    expect(fernfahrerTarifError(job(), a)).toBeNull();
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(25);
    expect(line(v, 'Vergütete Einheiten')).toContain('26 vereinbarte vergütete Einsatztage: 5 × 5 abrechenbare Einsatztage zum Wochenpreis + 1 zusätzlicher Einsatztag zum Tagespreis');
    expect(line(v, 'Fahrerhonorar netto vor Provision').replace(/\u00a0/g, ' ')).toBe('5 × 2.125,00 € je 5 abrechenbare Einsatztage + 1 × 450,00 € je Einsatztag = 11.075,00 €');
    expect(line(v, 'Vermittlungsprovision').replace(/\u00a0/g, ' ')).toBe('25 % = 2.768,75 € netto');
    expect(line(v, 'Verbleibende Nettovergütung').replace(/\u00a0/g, ' ')).toBe('8.306,25 €');
  });
  it('Fahrermail-Box liest aus dem gespeicherten Angebot: Gesamtnetto, Auftragswert, Provision genau einmal', () => {
    const c = ffComp(ffView(job(), assignment(26)).lines, true)!;
    expect(c.totalNet).toBe('8.306,25 €'); expect(c.orderNet).toBe('11.075,00 €');
    expect(c.commissionLabel).toBe('25 %'); expect(c.commissionAmount).toBe('2.768,75 €'); expect(c.driverSharePct).toBe(75);
    expect(c.billing).toContain('26 vereinbarte vergütete Einsatztage: 5 × 5 abrechenbare Einsatztage');
    expect(c.unitNet).toBeNull();
  });
  it('20 vereinbarte Einsatztage = 4 × 2.125,00 € = 8.500,00 €; Fahrer 6.375,00 €', () => {
    expect(fernfahrerStaffel(20, 25)).toMatchObject({ blocks: 4, extraDays: 0, grossCents: 850000, commissionCents: 212500, driverCents: 637500 });
    expect(line(ffView(job(), assignment(20)), 'Fahrerhonorar netto vor Provision').replace(/\u00a0/g, ' ')).toBe('4 × 2.125,00 € je 5 abrechenbare Einsatztage = 8.500,00 €');
  });
  it('weniger als 5 Einsatztage: 450 € je Tag', () => {
    expect(fernfahrerStaffel(3, 25)).toMatchObject({ blocks: 0, extraDays: 3, grossCents: 135000, commissionCents: 33750, driverCents: 101250 });
    const v = ffView(job(), assignment(3));
    expect(line(v, 'Fahrerhonorar netto vor Provision')).toMatch(/450,00.*je Einsatztag × 3 = 1\.350,00/);
    expect(line(v, 'Verbleibende Nettovergütung')).toMatch(/1\.012,50/);
  });
  it('Rundung: Provision einmal auf den Gesamtbetrag, Summe stimmt immer centgenau', () => {
    for (let n = 1; n <= 40; n++) for (const pct of [20, 25] as const) {
      const s = fernfahrerStaffel(n, pct)!;
      expect(s.commissionCents + s.driverCents).toBe(s.grossCents);
      expect(s.commissionCents).toBe(Math.round(s.grossCents * pct / 100));
      expect(s.grossCents).toBe(Math.floor(n / 5) * FERNFAHRER_BLOCK_CENTS + (n % 5) * FERNFAHRER_TAG_CENTS);
    }
    expect(fernfahrerStaffel(0, 25)).toBeNull(); expect(fernfahrerStaffel(2.5, 25)).toBeNull(); expect(fernfahrerStaffel(5, null)).toBeNull();
  });
  it('Bestandsauftrag vor der Preisumstellung behält 2.121,06 €: 18 Tage = 7.713,18 €; 25 % = 1.928,30 €; Fahrer 5.784,88 €', () => {
    expect(fernfahrerBlockCents(job(BESTAND))).toBe(212106);
    expect(fernfahrerBlockCents(job())).toBe(212500);
    // Gespeicherte Kundenkalkulation entscheidet vor dem Eingangsdatum.
    expect(fernfahrerBlockCents({ ...job(), kosten_uebersicht: { positionen: [{ label: 'Fernfahrer-Wochenpreis: 3 × 5 abrechenbare Einsatztage × 2.121,06 €' }] } })).toBe(212106);
    expect(fernfahrerBlockCents({ ...job(BESTAND), kosten_uebersicht: { positionen: [{ label: 'Fernfahrer-Wochenpreis: 3 × 5 abrechenbare Einsatztage × 2.125,00 €' }] } })).toBe(212500);
    const v = ffView(job(BESTAND), assignment(18));
    expect(line(v, 'Fahrerhonorar netto vor Provision').replace(/\u00a0/g, ' ')).toBe('3 × 2.121,06 € je 5 abrechenbare Einsatztage + 3 × 450,00 € je Einsatztag = 7.713,18 €');
    expect(line(v, 'Vermittlungsprovision').replace(/\u00a0/g, ' ')).toContain('1.928,30 €');
    expect(line(v, 'Verbleibende Nettovergütung').replace(/\u00a0/g, ' ')).toContain('5.784,88 €');
  });
  it('Kundenkalkulation und Fahrerangebot nutzen dieselbe Staffel', () => {
    expect(FERNFAHRER_BLOCK_CENTS).toBe(Math.round(FERNFAHRER_WOCHENPREIS * 100));
    // Goslar: Kundenvorkalkulation und Zuweisung zählen dieselben 18 Einsatztage (7.725,00 €).
    const kunde = ffKunde('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI' } as never);
    expect(kunde?.basis?.einsatztage).toBe(ffAuto('fernfahrer', 'daily', '2026-12-14', '2027-01-08'));
    expect(Math.round((kunde?.netto ?? 0) * 100)).toBe(fernfahrerStaffel(18, 25)!.grossCents);
    expect(kunde?.netto).toBe(7725);
  });
  it('Kalendertage werden nie ungefragt zu Einsatztagen: ohne Eintrag gesperrt, mehr als der Zeitraum gesperrt', () => {
    expect(manualUnitsRequired('fernfahrer', 'daily')).toBe(false);
    expect(ffAuto('fernfahrer', 'daily', '2026-12-14', '2027-01-08')).toBe(18);
    const leer = assignment(Number.NaN);
    expect([...ffErrors(job(), leer), ...ffView(job(), leer).missing].length).toBeGreaterThan(0);
    expect(ffView(job(), assignment(27)).missing.length).toBeGreaterThan(0);
  });
  it('neue Fernfahrerzuweisung ohne gebuchten Tarif wird abgelehnt (freier Satz, Wochenpreis individuell, fehlendes Kennzeichen)', () => {
    expect(fernfahrerTarifError(job(), assignment(26, false))).toMatch(/gebuchten Tarif/);
    expect(fernfahrerTarifError(job(), { ...assignment(26), rate_type: 'weekly', rate_value: 2125 })).toMatch(/gebuchten Tarif/);
    expect(fernfahrerTarifError(job(), { ...assignment(26), rate_value: 400 })).toMatch(/gebuchten Tarif/);
    expect(fernfahrerTarifError({ ...job(), tarif_type: 'lkw_ce' }, assignment(5, false))).toBeNull();
  });
  it('Bestandsschutz: vor dem 02.12.2026 eingegangener Auftrag 20 %; ältere Vereinbarung ohne Kennzeichen bleibt Satz × Tage', () => {
    const v = ffView(job(ALT), assignment(26));
    expect(v.pct).toBe(20); expect(line(v, 'Verbleibende Nettovergütung').replace(/\u00a0/g, ' ')).toBe('8.844,24 €');
    const alt = assignment(5, false, '2026-11-16', '2026-11-20');
    expect(usesFernfahrerStaffel(job(ALT), alt)).toBe(false);
    expect(line(ffView(job(ALT), alt), 'Verbleibende Nettovergütung')).toMatch(/1\.800,00/);
  });
  it('Goslar 14.12.2026–08.01.2027: 26 Kalendertage, 20 Mo–Fr, ohne 25.12. und 01.01. = 18 Einsatztage automatisch', () => {
    const r = fernfahrerRegularDays(assignment(18))!;
    expect(r.calendarDays).toBe(26); expect(r.days).toBe(18);
    expect(r.holidays.join(' ')).toMatch(/25\.12\.2026.*01\.01\.2027/);
    expect(fernfahrerAgreedDays('2026-12-14', '2027-01-08', { active: false, value: '' })).toEqual({ units: 18, regular: 18, deviating: false });
    // eine früher eingetippte Zahl zählt ohne aktivierte Bestätigung nicht
    expect(fernfahrerAgreedDays('2026-12-14', '2027-01-08', { active: false, value: '26' }).units).toBe(18);
  });
  it('neue Kundenbuchung: im Buchungskalender gewählte Tage gelten für jede Fahrerzuweisung (18 Tage + 1 Samstag = 19 → 8.175,00 € / 6.131,25 €)', () => {
    const tage = [...standardEinsatztage('2026-12-14', '2027-01-08', 'NI'), '2026-12-19'].sort();
    expect(tage).toHaveLength(19);
    const neu = { ...job(), kosten_uebersicht: ffKunde('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI', einsatztage: tage } as never) };
    expect(neu.kosten_uebersicht?.netto).toBe(8175);
    const a19 = assignment(19, true, '2026-12-14', '2027-01-08', false);
    expect(gebuchteEinsatztage(neu, a19)).toEqual(tage);
    expect(fernfahrerRegularDays(a19, neu)).toMatchObject({ days: 19, calendarDays: 26, gebucht: true });
    // 19 gebuchte Tage ohne Sonderbestätigung zulässig; die alte Mo–Fr-Zahl 18 wäre jetzt die Abweichung.
    expect(fernfahrerTarifError(neu, a19)).toBeNull();
    expect(fernfahrerTarifError(neu, assignment(18, true, '2026-12-14', '2027-01-08', false))).toMatch(/19 Einsatztage im Buchungskalender/);
    const v = ffView(neu, a19);
    expect(line(v, 'Fahrerhonorar netto vor Provision').replace(/\u00a0/g, ' ')).toBe('3 × 2.125,00 € je 5 abrechenbare Einsatztage + 4 × 450,00 € je Einsatztag = 8.175,00 €');
    expect(line(v, 'Verbleibende Nettovergütung').replace(/\u00a0/g, ' ')).toBe('6.131,25 €');
    // Dialogvorgabe: gebuchte Tage statt Mo–Fr-Zählung, für jeden Tagessatz-Tarif; Event und CE-Woche behalten ihre Regel.
    expect(fernfahrerAgreedDays('2026-12-14', '2027-01-08', { active: false, value: '' }, 19)).toEqual({ units: 19, regular: 19, deviating: false });
    expect(ffAuto('lkw_ce', 'daily', '2026-12-14', '2027-01-08', 19)).toBe(19);
    expect(ffAuto('baumaschine', 'daily', '2026-12-14', '2027-01-08', 17)).toBe(17);
    expect(ffAuto('event', 'daily', '2026-12-14', '2027-01-08', 19)).toBe(26);
    expect(ffAuto('lkw_ce_woche', 'daily', '2026-12-14', '2026-12-18', 3)).toBe(ffAuto('lkw_ce_woche', 'daily', '2026-12-14', '2026-12-18'));
    // Kürzerer Zuweisungszeitraum: nur die gebuchten Tage innerhalb des Zeitraums.
    expect(gebuchteEinsatztage(neu, assignment(5, true, '2026-12-14', '2026-12-20'))).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']);
  });
  it('Bestandsauftrag ohne gespeicherte Tagesauswahl: bisherige Zählung Mo–Fr ohne Feiertage bleibt', () => {
    expect(gebuchteEinsatztage(job(BESTAND), assignment(18))).toBeNull();
    expect(gebuchteEinsatztage({ ...job(BESTAND), kosten_uebersicht: { netto: 7713.18, basis: { einsatztage: 18 } } }, assignment(18))).toBeNull();
    expect(fernfahrerRegularDays(assignment(18), job(BESTAND))).toMatchObject({ days: 18, calendarDays: 26 });
    expect(fernfahrerRegularDays(assignment(18), job(BESTAND))?.gebucht).toBeUndefined();
    expect(ffAuto('lkw_ce', 'daily', '2026-12-14', '2027-01-08', null)).toBe(18);
  });
  it('18 Einsatztage: 3 × 2.125,00 € + 3 × 450 € = 7.725,00 €; 25 % einmal = 1.931,25 €; Fahrer 5.793,75 €', () => {
    expect(fernfahrerStaffel(18, 25)).toMatchObject({ blocks: 3, extraDays: 3, grossCents: 772500, commissionCents: 193125, driverCents: 579375 });
    const a = assignment(18); const v = ffView(job(), a);
    expect([...ffErrors(job(), a), ...v.missing]).toEqual([]);
    expect(fernfahrerTarifError(job(), a)).toBeNull();
    expect(line(v, 'Fahrerhonorar netto vor Provision').replace(/\u00a0/g, ' ')).toBe('3 × 2.125,00 € je 5 abrechenbare Einsatztage + 3 × 450,00 € je Einsatztag = 7.725,00 €');
    expect(line(v, 'Vermittlungsprovision').replace(/\u00a0/g, ' ')).toBe('25 % = 1.931,25 € netto');
    expect(line(v, 'Verbleibende Nettovergütung').replace(/\u00a0/g, ' ')).toBe('5.793,75 €');
    const c = ffComp(v.lines, true)!;
    expect(c.totalNet).toBe('5.793,75 €'); expect(c.orderNet).toBe('7.725,00 €'); expect(c.commissionAmount).toBe('1.931,25 €');
  });
  it('Wochenend-/Feiertagseinsätze nur mit ausdrücklicher Bestätigung: 20 oder 26 Tage ohne Bestätigung gesperrt, mit Bestätigung zulässig', () => {
    expect(fernfahrerTarifError(job(), assignment(20, true, '2026-12-14', '2027-01-08', false))).toMatch(/18 reguläre abrechenbare Einsatztage/);
    expect(fernfahrerTarifError(job(), assignment(26, true, '2026-12-14', '2027-01-08', false))).toMatch(/ausdrücklicher Bestätigung/);
    expect(fernfahrerTarifError(job(), assignment(20, true, '2026-12-14', '2027-01-08', true))).toBeNull();
    expect(fernfahrerAgreedDays('2026-12-14', '2027-01-08', { active: true, value: '20' })).toEqual({ units: 20, regular: 18, deviating: true });
    expect(Number.isNaN(fernfahrerAgreedDays('2026-12-14', '2027-01-08', { active: true, value: '' }).units)).toBe(true);
    // mehr als die Kalendertage bleibt auch mit Bestätigung gesperrt
    expect(ffView(job(), assignment(27)).missing.length).toBeGreaterThan(0);
  });
  it('Regelwoche ohne Feiertag: Mo–Fr = 5 Tage; über ein Wochenende Fr–Mo = 2 Tage', () => {
    expect(ffAuto('fernfahrer', 'daily', '2026-11-16', '2026-11-20')).toBe(5);
    expect(ffAuto('fernfahrer', 'daily', '2026-11-20', '2026-11-23')).toBe(2);
    expect(ffAuto('event', 'daily', '2026-11-20', '2026-11-23')).toBe(4);
  });
  it('Dialog: gebuchter Tarif fest, Einsatztage automatisch, Abweichung nur mit Bestätigung, kein Versand ohne Fahrer', () => {
    const src = ffRead('src/components/AdminAssignmentDialog.tsx', 'utf8');
    expect(src).toContain('Gebuchter Tarif des Kunden: Fernfahrer-Pauschale');
    expect(src).not.toContain('Vereinbarte abrechenbare Einsatztage *');
    expect(src).toContain('Abrechenbare Einsatztage aus dem gebuchten Zeitraum');
    expect(src).toContain('data-testid="fernfahrer-deviating"');
    expect(src).not.toContain('weekly_2121');
    expect(src).toMatch(/disabled=\{isAssigning \|\| !selectedDriverId \|\| offerErrors\.length > 0/);
  });
});
