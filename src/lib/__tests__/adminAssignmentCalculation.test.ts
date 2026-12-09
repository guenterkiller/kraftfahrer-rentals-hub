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

// Fernfahrer-Zuweisung: Fall 14.12.2026–08.01.2027 (26 Kalendertage, Feiertage 25.12. und 01.01. an Freitagen), Auftragseingang nach dem Stichtag.
import { buildDriverOfferView as ffView } from '../driverOfferRemuneration';
import { agreementNote as ffNote, agreementErrors as ffErrors } from '../offerReadiness';
import { manualUnitsRequired, fernfahrerMaxUnits, automaticPaidUnits as ffAuto, FERNFAHRER_WEEKLY_RATE } from '../adminAssignmentCalculation';
import { readFileSync as ffRead } from 'node:fs';

describe('Fernfahrer-Wochenpreis im Zuweisungsdialog', () => {
  const job = { tarif_type: 'fernfahrer', created_at: '2026-12-09T13:34:21Z', einsatzort: 'Musterweg 12, 38640 Goslar', company: 'TEST GmbH', customer_street: 'Musterweg', customer_house_number: '12', customer_postal_code: '38640', customer_city: 'Goslar' };
  const assignment = (unit: 'daily' | 'weekly', rate: number, units: number) => ({
    rate_type: unit, rate_value: rate, start_date: '2026-12-14T00:00:00.000Z', end_date: '2027-01-08T00:00:00.000Z',
    admin_note: ffNote('', { rate, unit, units, place: 'Musterweg 12, 38640 Goslar', remunerationConfirmed: true, placeConfirmed: true }),
  });
  const line = (v: ReturnType<typeof ffView>, start: string) => v.lines.find(([l]) => l.startsWith(start))?.[1] ?? '';

  it('Ursache der früheren Sperre: Wochen wurden nur als feiertagsfreie Mo–Fr-Wochen automatisch gezählt', () => {
    expect(ffAuto('fernfahrer', 'weekly', '2026-12-14', '2027-01-08')).toBeNull();
  });
  it('Fernfahrer-Einheiten müssen ausdrücklich eingetragen werden; CE-Woche und übrige Tagessätze bleiben automatisch', () => {
    expect(manualUnitsRequired('fernfahrer', 'weekly')).toBe(true);
    expect(manualUnitsRequired('fernfahrer', 'daily')).toBe(true);
    expect(manualUnitsRequired('lkw_ce', 'hourly')).toBe(true);
    expect(manualUnitsRequired('lkw_ce_woche', 'weekly')).toBe(false);
    expect(manualUnitsRequired('lkw_ce', 'daily')).toBe(false);
    expect(manualUnitsRequired('baumaschine', 'daily')).toBe(false);
  });
  it('26 Kalendertage erlauben höchstens 5 Wochen bzw. 26 Einsatztage, werden aber nie selbst übernommen', () => {
    expect(fernfahrerMaxUnits('weekly', '2026-12-14', '2027-01-08')).toBe(5);
    expect(fernfahrerMaxUnits('daily', '2026-12-14', '2027-01-08')).toBe(26);
  });
  it('ohne eingetragene Anzahl bleibt der Versand gesperrt', () => {
    const a = assignment('weekly', FERNFAHRER_WEEKLY_RATE, Number.NaN);
    expect([...ffErrors(job, a), ...ffView(job, a).missing].length).toBeGreaterThan(0);
  });
  it('4 Wochen × 2.121,06 €: keine Sperre, 25 %, Fahrer netto 6.363,18 €', () => {
    const a = assignment('weekly', FERNFAHRER_WEEKLY_RATE, 4);
    const v = ffView(job, a);
    expect([...ffErrors(job, a), ...v.missing]).toEqual([]);
    expect(v.mode).toBe('binding'); expect(v.pct).toBe(25);
    expect(line(v, 'Fahrerhonorar netto vor Provision')).toMatch(/2\.121,06.*× 4 = 8\.484,24/);
    expect(line(v, 'Vermittlungsprovision')).toMatch(/25 % = 2\.121,06/);
    expect(line(v, 'Verbleibende Nettovergütung')).toMatch(/6\.363,18/);
  });
  it('18 Einsatztage × 450 €: keine Sperre, 25 %, Fahrer netto 6.075,00 €', () => {
    const a = assignment('daily', 450, 18);
    const v = ffView(job, a);
    expect([...ffErrors(job, a), ...v.missing]).toEqual([]);
    expect(v.pct).toBe(25); expect(line(v, 'Verbleibende Nettovergütung')).toMatch(/6\.075,00/);
  });
  it('mehr Wochen oder Tage als der Zeitraum hergibt bleiben gesperrt', () => {
    expect(ffView(job, assignment('weekly', FERNFAHRER_WEEKLY_RATE, 6)).missing.length).toBeGreaterThan(0);
    expect(ffView(job, assignment('daily', 450, 27)).missing.length).toBeGreaterThan(0);
  });
  it('Bestandsschutz: vor dem 02.12.2026 eingegangener Auftrag bleibt bei 20 %', () => {
    const v = ffView({ ...job, created_at: '2026-11-10T08:00:00Z' }, assignment('weekly', FERNFAHRER_WEEKLY_RATE, 4));
    expect(v.pct).toBe(20);
  });
  it('Dialog bietet die feste Fernfahrer-Wochenoption und sperrt den Versand ohne Fahrer', () => {
    const src = ffRead('src/components/AdminAssignmentDialog.tsx', 'utf8');
    expect(src).toContain('Fernfahrer-Wochenpreis – 2.121,06 € netto / 5 abrechenbare Einsatztage');
    expect(src).toContain('setRateValue("2121.06")');
    expect(src).toMatch(/disabled=\{isAssigning \|\| !selectedDriverId \|\| offerErrors\.length > 0/);
  });
});
