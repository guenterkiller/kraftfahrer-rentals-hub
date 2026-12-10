// Spiegel von supabase/functions/_shared/driver-offer-remuneration.ts (Gleichheit getestet). Nur Verwaltungsvorschau, nie Kundenpfade.
// Private driver offers only (offer snapshot v3). Never import into customer mail/booking paths.
// Fahrerhonorar = auftragsbezogener Fahrersatz × vergütete Einheiten; nie aus dem Kundenpreis abgeleitet.
import { formatEuro, berechneKostenUebersicht } from './kostenUebersicht';
import { listSurchargeDays } from './germanHolidays';

import { readAgreement } from './offerReadiness';

type Data = Record<string, any>;
export type DriverOfferView = { mode: 'binding' | 'interest'; pct: 20 | 25 | null; lines: [string, string][]; missing: string[] };

/** Provisionssatz nach gespeicherter Tarifart; unbekannt/„Prüfung nötig“ → null (nie geraten). */
/** Zuschlagszeile für neue Fahrerangebote: Fernfahrer- und Eventpauschale ohne Sa-/So-/Feiertagszuschläge; übrige Tarife unverändert. */
/** Event-Tourneetarif: keine Wochenend-/Feiertagszuschläge; Mehrstunden nur als Satz, nie als Betrag vor der Leistung. */
export const EVENT_ZUSCHLAG_TEXT = 'Keine Samstags-, Sonntags- oder Feiertagszuschläge (Event-Tourneetarif). Vereinbarte und tatsächlich geleistete Mehrstunden über 8 Stunden je Einsatztag werden gesondert abgerechnet.';
export function driverSurchargeText(tarifType: unknown): string {
  if (tarifType === 'event') return EVENT_ZUSCHLAG_TEXT;
  if (tarifType === 'fernfahrer') return 'Keine – Fernfahrerpauschale ohne Samstags-, Sonntags- oder Feiertagszuschläge und ohne Mehrstundenabrechnung';
  return 'Samstag 25 %, Sonn- und Feiertag 50 %';
}

/** Aufträge, die vor diesem Zeitpunkt eingegangen sind (job_requests.created_at), behalten die bisherige Zuordnung nach Tarifart. */
export const COMMISSION_THRESHOLD_FROM = '2026-12-02T11:00:00Z';
/** Kunden-Nettotarifpreis je Tarifeinheit (Einsatztag, Woche, Stunde), ab dem einschließlich 25 % statt 20 % gelten. */
export const COMMISSION_THRESHOLD_CENTS = 45000;
const STANDARD_UNIT_PRICE: Record<string, number> = { lkw_ce: 349, lkw_ce_woche: 1645, fernfahrer: 450 };
/** Ab diesem Auftragseingang: ein Satz je Auftrag – CE-Tages- und CE-Wochentarif immer 20 % (alle Positionen), alle anderen Tarife 25 %. */
export const EIN_SATZ_JE_AUFTRAG_FROM = '2026-12-10T18:37:00Z';

/**
 * Provisionssatz je Tarifposition. Unbekannte Tarifart → null (nie geraten). Sondertarife (Baumaschine/Event/Überführung) immer 25 %.
 * Aufträge ab EIN_SATZ_JE_AUFTRAG_FROM (oder ohne Eingangsdatum): CE-Tag und CE-Woche immer 20 %, Fernfahrer immer 25 % – unabhängig vom Einzelpreis.
 * Davor eingegangene Aufträge: Tarifpreis netto je Einheit ab 450,00 € → 25 %, darunter 20 %; ohne Einzelpreis zählt der Standardpreis der Tarifart.
 * Vor COMMISSION_THRESHOLD_FROM eingegangene Aufträge bleiben bei 20 % (keine rückwirkende Änderung).
 */
export function commissionPctForTarif(tarifType: unknown, unitPriceNet?: unknown, jobCreatedAt?: unknown): 20 | 25 | null {
  const key = String(tarifType ?? '');
  switch (key) {
    case 'lkw_ce': case 'lkw_ce_woche': case 'fernfahrer': break;
    case 'baumaschine': case 'event': case 'ueberfuehrung': case 'Überführung': return 25;
    default: return null;
  }
  const created = typeof jobCreatedAt === 'string' ? Date.parse(jobCreatedAt) : NaN;
  if (Number.isFinite(created) && created < Date.parse(COMMISSION_THRESHOLD_FROM)) return 20;
  const price = Number(unitPriceNet);
  const cents = Math.round((Number.isFinite(price) && price > 0 ? price : STANDARD_UNIT_PRICE[key]) * 100);
  if (!(Number.isFinite(created) && created < Date.parse(EIN_SATZ_JE_AUFTRAG_FROM))) return key === 'fernfahrer' ? 25 : 20;
  return cents >= COMMISSION_THRESHOLD_CENTS ? 25 : 20;
}

/** Fahreranteil zuerst kaufmännisch auf Cent runden; der Fahrerexpress-Anteil ist der Rest, die Summe stimmt immer centgenau. */
export function splitCommission(grossCents: number, pct: number): { driverCents: number; commissionCents: number } {
  const driverCents = Math.round(grossCents * (100 - pct) / 100);
  return { driverCents, commissionCents: grossCents - driverCents };
}

const day = (v: unknown) => typeof v === 'string' && !isNaN(Date.parse(v)) ? v.slice(0, 10) : '';

/** Kalendertage des vereinbarten Zeitraums (bisherige Tageszählung). */
export function periodDays(assignment: Data): number | null {
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  if (!s || !e) return null;
  const n = Math.round((Date.parse(e) - Date.parse(s)) / 86400000) + 1;
  return n > 0 ? n : null;
}

/**
 * Vergütete Einheiten nach bestehender Tariflogik:
 * - Tagessatz: jeder Kalendertag des Zeitraums (bisherige Zählung).
 * - Wochensatz Fernfahrer: je 5 abrechenbare Tage eine Woche, nur bei vollen Blöcken.
 * - Wochensatz CE: eine Woche = Montag–Freitag; nur exakt eine solche Woche ist eindeutig
 *   (Wochenendtage und Resttage haben keinen gespeicherten Fahrer-Tagessatz).
 * - Stunden: keine gespeicherte Stundenzahl → unbestimmt.
 */
/** Enthält der vereinbarte Zeitraum einen Samstag oder Sonntag? */
export function hasWeekend(assignment: Data): boolean {
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  if (!s || !e) return false;
  for (let t = Date.parse(s); t <= Date.parse(e); t += 86400000) { const wd = new Date(t).getUTCDay(); if (wd === 0 || wd === 6) return true; }
  return false;
}

/** CE-Wochenpreis-Tagesanteil (1.645 € / 5) vor Provision. */
export const CE_WEEK_DAY_RATE = 329;

/**
 * CE-Wochenbuchung über mehrere Wochen mit Tagesanteil 329 €: Anzahl der Mo–Fr-Einsatztage, wenn eindeutig.
 * null (Sperre) bei anderem Satz, Beginn/Ende am Wochenende, Feiertag Mo–Fr im Zeitraum oder gebuchter Wochenend-/Feiertagsarbeit.
 */
export function ceWeekdaysAcrossWeekends(job: Data, assignment: Data): number | null {
  if (job?.tarif_type !== 'lkw_ce_woche' || assignment?.rate_type !== 'daily' || Number(assignment?.rate_value) !== CE_WEEK_DAY_RATE) return null;
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  if (!s || !e || Date.parse(e) < Date.parse(s)) return null;
  const wd = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
  if ([0, 6].includes(wd(s)) || [0, 6].includes(wd(e))) return null;
  const booked = (v: unknown) => Array.isArray(v) && v.length > 0;
  if (booked(job?.weekend_days) || booked(job?.holiday_days) || /wochenend|samstag|sonntag|feiertag/i.test(String(job?.besonderheiten ?? ''))) return null;
  if (listSurchargeDays(s, e).some((d: any) => { const w = wd(d.date); return w >= 1 && w <= 5; })) return null;
  let n = 0;
  for (let t = Date.parse(s); t <= Date.parse(e); t += 86400000) { const w = new Date(t).getUTCDay(); if (w >= 1 && w <= 5) n++; }
  return n > 0 ? n : null;
}

export function paidUnits(job: Data, assignment: Data): { units: number; label: string; unit: string } | null {
  const days = periodDays(assignment);
  if (!days) return null;
  const agreed = readAgreement(assignment);
  if (usesKundenbuchung(job, assignment)) return { units: agreed!.units, label: 'vom Auftraggeber im Buchungskalender gebuchte Einsatztage', unit: 'Einsatztag' };
  if (agreed) {
    if (!Number.isFinite(agreed.units) || agreed.units <= 0) return null;
    if (assignment.rate_type === 'daily') {
      if (!Number.isInteger(agreed.units) || agreed.units > days) return null;
      if (job?.tarif_type === 'lkw_ce_woche' && hasWeekend(assignment)) {
        const weekdays = ceWeekdaysAcrossWeekends(job, assignment);
        return weekdays !== null && weekdays === agreed.units
          ? { units: weekdays, label: 'vereinbarte vergütete Einsatztage (Montag–Freitag; dazwischenliegende Wochenenden nicht gebucht und nicht vergütet)', unit: 'Einsatztag' }
          : null;
      }
      return { units: agreed.units, label: 'vereinbarte vergütete Einsatztage', unit: 'Einsatztag' };
    }
    if (assignment.rate_type === 'hourly') return { units: agreed.units, label: 'vereinbarte vergütete Stunden', unit: 'Stunde' };
    if (assignment.rate_type === 'weekly' && job?.tarif_type === 'fernfahrer') {
      return Number.isInteger(agreed.units) && agreed.units * 5 <= days ? { units: agreed.units, label: 'vereinbarte vergütete Wochen (je 5 Einsatztage)', unit: 'Woche' } : null;
    }
  }
  if (assignment?.rate_type === 'daily') {
    // CE-Wochentarif schließt Wochenenden aus: Kalendertage inkl. Sa/So sind dann nicht automatisch vergütete Tage.
    if (job?.tarif_type === 'lkw_ce_woche' && hasWeekend(assignment)) return null;
    // Fernverkehr: Pauschale unabhängig vom Wochentag – der vom Administrator eingetragene Zeitraum ist die vereinbarte Zahl vergüteter Einsatztage;
    // Sa/So sperren nicht pauschal, werden aber in der Vorschau ausdrücklich als vergütet angesetzt ausgewiesen.
    return { units: days, label: days === 1 ? 'Einsatztag' : 'Einsatztage', unit: 'Einsatztag' };
  }
  if (assignment?.rate_type === 'weekly') {
    if (job?.tarif_type === 'fernfahrer') return days % 5 === 0 ? { units: days / 5, label: days === 5 ? 'Woche (5 abrechenbare Tage)' : 'Wochen (je 5 abrechenbare Tage)', unit: 'Woche' } : null;
    if (job?.tarif_type === 'lkw_ce_woche') {
      // Nur vollständige Wochen Montag–Freitag (Beginn Montag, Ende Freitag) ohne Feiertag Mo–Fr sind eindeutig.
      // Dazwischenliegende Wochenenden sind nicht im Wochensatz enthalten und ohne vereinbarten Fahrer-Tagessatz.
      // Resttage, Wochenendbeginn/-ende oder Feiertage → kein eindeutiger Anspruch (null).
      const s = day(assignment.start_date), e = day(assignment.end_date);
      const monday = new Date(`${s}T00:00:00Z`).getUTCDay() === 1;
      if (!monday || (days + 2) % 7 !== 0) return null;
      if (listSurchargeDays(s, e).some((d: any) => { const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay(); return wd >= 1 && wd <= 5; })) return null;
      const weeks = (days + 2) / 7;
      if (agreed && agreed.units !== weeks) return null;
      return { units: weeks, label: weeks === 1 ? 'Woche (Montag–Freitag)' : 'Wochen (je Montag–Freitag; dazwischenliegende Wochenenden nicht vergütet angesetzt)', unit: 'Woche' };
    }
  }
  return null;
}

/** Fernverkehr-Fahrersatz (450 € je Tag) gilt nur für Tarif Fernfahrer, nie für CE-Tages-/Wochentarife. */
export function fernverkehrRateOnCeTarif(job: Data, assignment: Data): boolean {
  return assignment?.rate_type === 'daily' && Number(assignment?.rate_value) === 450
    && (job?.tarif_type === 'lkw_ce' || job?.tarif_type === 'lkw_ce_woche');
}

/** Kennzeichen in der gespeicherten Vereinbarung: Vergütung nach der gebuchten Fernfahrer-Tarifstaffel. */
export const FERNFAHRER_STAFFEL = 'fernfahrer_5';
export const FERNFAHRER_TAG_CENTS = 45000;
export const FERNFAHRER_BLOCK_CENTS = 212500;
/** Bis zur Preisumstellung gebuchter Wochenpreis; gilt für diese Aufträge unverändert weiter. */
export const FERNFAHRER_BLOCK_CENTS_ALT = 212106;
export const FERNFAHRER_BLOCK_FROM = '2026-12-10T18:00:00Z';

/**
 * Wochenpreis des gebuchten Auftrags: maßgeblich ist die gespeicherte Vorkalkulation des Kunden,
 * sonst der Eingang vor der Umstellung. Keine rückwirkende Änderung bestehender Aufträge.
 */
export function fernfahrerBlockCents(job: Data): number {
  const positionen = (job as any)?.kosten_uebersicht?.positionen;
  const labels = Array.isArray(positionen) ? positionen.map((p: any) => String(p?.label ?? '')).join('|') : '';
  if (labels.includes('2.121,06')) return FERNFAHRER_BLOCK_CENTS_ALT;
  if (labels.includes('2.125,00')) return FERNFAHRER_BLOCK_CENTS;
  const created = Date.parse(String((job as any)?.created_at ?? ''));
  return Number.isFinite(created) && created < Date.parse(FERNFAHRER_BLOCK_FROM) ? FERNFAHRER_BLOCK_CENTS_ALT : FERNFAHRER_BLOCK_CENTS;
}
export const FERNFAHRER_BLOCK_TAGE = 5;

export type FernfahrerStaffel = { days: number; blocks: number; extraDays: number; grossCents: number; pct: 20 | 25; commissionCents: number; driverCents: number; formula: string; breakdown: string };

/**
 * Gebuchter Fernfahrertarif für die ausdrücklich vereinbarten abrechenbaren Einsatztage:
 * je volle 5 Einsatztage der gebuchte Wochenpreis (neu 2.125,00 €, Bestand 2.121,06 €), jeder weitere Einsatztag 450,00 € (wie die Kundenkalkulation).
 * Provision einmal auf den Gesamtbetrag, kaufmännisch auf Cent gerundet; der Fahrer erhält den Rest.
 */
export function fernfahrerStaffel(days: unknown, pct: unknown, blockCents: number = FERNFAHRER_BLOCK_CENTS): FernfahrerStaffel | null {
  const n = Number(days);
  if (!Number.isInteger(n) || n <= 0 || (pct !== 20 && pct !== 25)) return null;
  const blocks = Math.floor(n / FERNFAHRER_BLOCK_TAGE), extraDays = n % FERNFAHRER_BLOCK_TAGE;
  const grossCents = blocks * blockCents + extraDays * FERNFAHRER_TAG_CENTS;
  const commissionCents = Math.round(grossCents * pct / 100);
  const parts = [
    blocks ? `${blocks} × ${formatEuro(blockCents / 100)} je 5 abrechenbare Einsatztage` : '',
    extraDays ? `${extraDays} × ${formatEuro(FERNFAHRER_TAG_CENTS / 100)} je Einsatztag` : '',
  ].filter(Boolean);
  const breakdown = [
    blocks ? `${blocks} × 5 abrechenbare Einsatztage zum Wochenpreis` : '',
    extraDays ? `${extraDays} ${extraDays === 1 ? 'zusätzlicher Einsatztag' : 'zusätzliche Einsatztage'} zum Tagespreis` : '',
  ].filter(Boolean).join(' + ');
  return { days: n, blocks, extraDays, grossCents, pct, commissionCents, driverCents: grossCents - commissionCents,
    formula: `${parts.join(' + ')} = ${formatEuro(grossCents / 100)}`, breakdown };
}

/** Staffel gilt nur für Fernfahreraufträge mit Tagespreis 450 € und ausdrücklich gekennzeichneter Vereinbarung; ältere Vereinbarungen bleiben Satz × Einheiten. */
export function usesFernfahrerStaffel(job: Data, assignment: Data): boolean {
  return job?.tarif_type === 'fernfahrer' && assignment?.rate_type === 'daily'
    && Math.round(Number(assignment?.rate_value) * 100) === FERNFAHRER_TAG_CENTS
    && (readAgreement(assignment) as Data | null)?.staffel === FERNFAHRER_STAFFEL;
}

/**
 * Vom Kunden im Buchungskalender einzeln gewählte Einsatztage (nur neue Buchungen mit gespeicherter Tagesauswahl),
 * begrenzt auf den Zuweisungszeitraum. null bei Bestandsaufträgen ohne Tagesauswahl – dort gilt die bisherige Zählung.
 * Maßgeblich ist allein die Kundenbuchung, nie der Fahrer oder dessen Registrierungszeitpunkt.
 */
export function gebuchteEinsatztage(job: Data, assignment: Data): string[] | null {
  const tage = (job as any)?.kosten_uebersicht?.basis?.tage;
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  if (!Array.isArray(tage) || tage.length === 0 || !s || !e) return null;
  return [...new Set(tage.filter((t: unknown): t is string => typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && t >= s && t <= e))];
}

/** Kennzeichen in der gespeicherten Vereinbarung: Vergütung nach den vom Auftraggeber im Buchungskalender gewählten Einsatztagen. */
export const BUCHUNG_STAFFEL = 'kundenbuchung';
/** Tagessatz der Zuweisung je Tarif, wenn nach der Kundenbuchung vergütet wird (CE-Woche: Tagesanteil des Wochenpreises). */
export const BUCHUNG_TAGESSATZ: Record<string, number> = { lkw_ce: 349, lkw_ce_woche: CE_WEEK_DAY_RATE, baumaschine: 489 };

export type GebuchteVerguetung = { tage: string[]; positionen: { label: string; betrag: number }[]; grossCents: number; pct: 20 | 25; pctLabel: string; anteile: { pct: number; grossCents: number; commissionCents: number }[]; commissionCents: number; driverCents: number; formula: string };

const positionPreis = (label: unknown): number | null => {
  const m = String(label ?? '').match(/([\d.]+,\d{2})\s?€/);
  return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : null;
};

/**
 * Fahrleistung nach der Kundenbuchung (nur neue Buchungen mit gespeicherter Tagesauswahl; CE-Tag, CE-Woche, Baumaschine):
 * Auftragswert = Kundentarif für genau die gebuchten Einsatztage im Zuweisungszeitraum, einschließlich der Zuschläge für
 * einzeln gebuchte Samstage (25 %), Sonntage und Feiertage (50 %; Feiertag am Samstag nur Feiertagszuschlag).
 * Deckt die Zuweisung alle gebuchten Tage ab, gelten die gespeicherten Positionen der Kundenkalkulation unverändert;
 * bei einem Teilzeitraum werden die Positionen für die darin gebuchten Tage nach demselben Tarif gebildet.
 * Provision nach commissionPctForTarif: bei neuen Aufträgen ein Satz für den gesamten Auftrag (CE 20 %, Baumaschine 25 %), einmal centgenau.
 * `anteile` trägt die Aufteilung nur für früher eingegangene Aufträge mit unterschiedlichen Positionssätzen. null = keine Buchungsgrundlage.
 */
export function gebuchteVerguetung(job: Data, assignment: Data): GebuchteVerguetung | null {
  const tarif = String(job?.tarif_type ?? '');
  if (!(tarif in BUCHUNG_TAGESSATZ) || job?.tarif_needs_review) return null;
  const tage = gebuchteEinsatztage(job, assignment);
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  if (!tage || tage.length === 0 || !s || !e) return null;
  const costs = (job as any)?.kosten_uebersicht;
  const alle = new Set((costs?.basis?.tage as unknown[]).map(String));
  const stored = Array.isArray(costs?.positionen) ? costs.positionen : [];
  const storedOk = tage.length === alle.size && stored.length > 0
    && stored.every((p: any) => typeof p?.label === 'string' && typeof p?.betrag === 'number' && Number.isFinite(p.betrag))
    && Math.round(stored.reduce((sum: number, p: any) => sum + p.betrag * 100, 0)) === Math.round(Number(costs?.netto) * 100);
  const positionen: { label: string; betrag: number }[] = storedOk
    ? stored.map((p: any) => ({ label: p.label, betrag: p.betrag }))
    : berechneKostenUebersicht(tarif, s, e, { einsatztage: tage, bundesland: costs?.basis?.bundesland ?? null })?.positionen ?? [];
  if (positionen.length === 0) return null;
  const saetze = positionen.map((p) => commissionPctForTarif(tarif, positionPreis(p.label) ?? BUCHUNG_TAGESSATZ[tarif], job?.created_at));
  if (saetze.some((x) => x === null)) return null;
  const jeSatz = new Map<number, number>();
  positionen.forEach((p, i) => jeSatz.set(saetze[i] as number, (jeSatz.get(saetze[i] as number) ?? 0) + Math.round(p.betrag * 100)));
  const anteile = [...jeSatz.keys()].sort((x, y) => y - x).map((satz) => {
    const cents = jeSatz.get(satz) ?? 0;
    return { pct: satz, grossCents: cents, commissionCents: splitCommission(cents, satz).commissionCents };
  });
  const pct = (anteile.length === 1 ? anteile[0].pct : commissionPctForTarif(tarif, undefined, job?.created_at)) as 20 | 25;
  const grossCents = anteile.reduce((sum, a) => sum + a.grossCents, 0);
  const commissionCents = anteile.reduce((sum, a) => sum + a.commissionCents, 0);
  const driverCents = grossCents - commissionCents;
  const pctLabel = anteile.length === 1 ? `${pct} %` : `${anteile.map((a) => `${a.pct} %`).join(' / ')} je Tarifposition`;
  return { tage, positionen, grossCents, pct, pctLabel, anteile, commissionCents, driverCents,
    formula: `${positionen.map((p) => p.label).join(' + ')} = ${formatEuro(grossCents / 100)}` };
}

/** Vergütung nach Kundenbuchung gilt nur mit dem Tarif-Tagessatz und ausdrücklich gekennzeichneter Vereinbarung über genau die gebuchten Tage. */
export function usesKundenbuchung(job: Data, assignment: Data): boolean {
  const tarif = String(job?.tarif_type ?? '');
  const agreed = readAgreement(assignment) as Data | null;
  if (agreed?.staffel !== BUCHUNG_STAFFEL || assignment?.rate_type !== 'daily' || Number(assignment?.rate_value) !== BUCHUNG_TAGESSATZ[tarif]) return false;
  return agreed.units === gebuchteVerguetung(job, assignment)?.tage.length;
}

/**
 * Neue Zuweisungen auf Buchungen mit Tagesauswahl (CE-Tag, CE-Woche, Baumaschine): Standardtarif nur nach den gebuchten Einsatztagen.
 * Individuell vereinbarte Sätze (anderer Satz oder Stunden) bleiben unverändert möglich; Bestandsaufträge ohne Tagesauswahl sind nicht betroffen.
 */
export function buchungTarifError(job: Data, assignment: Data): string | null {
  const tarif = String(job?.tarif_type ?? '');
  if (!(tarif in BUCHUNG_TAGESSATZ) || !Array.isArray((job as any)?.kosten_uebersicht?.basis?.tage) || (job as any).kosten_uebersicht.basis.tage.length === 0) return null;
  const rate = Number(assignment?.rate_value);
  const standard = (assignment?.rate_type === 'daily' && (rate === BUCHUNG_TAGESSATZ[tarif] || (tarif === 'lkw_ce_woche' && rate === 349)))
    || (assignment?.rate_type === 'weekly' && tarif === 'lkw_ce_woche' && rate === 1645);
  if (!standard || usesKundenbuchung(job, assignment)) return null;
  const tage = gebuchteEinsatztage(job, assignment);
  if (!tage || tage.length === 0) return 'Im Zuweisungszeitraum liegt kein vom Auftraggeber im Buchungskalender gebuchter Einsatztag.';
  return `Der Auftraggeber hat im Zeitraum ${tage.length} ${tage.length === 1 ? 'Einsatztag' : 'Einsatztage'} im Buchungskalender gebucht. Die Zuweisung zum Tarif ist nur für genau diese Tage möglich.`;
}

/**
 * Reguläre abrechenbare Fernfahrer-Einsatztage des gebuchten Zeitraums: bei neuen Buchungen die vom Kunden gewählten Tage, sonst Montag–Freitag ohne bundesweite gesetzliche Feiertage.
 * Samstage, Sonntage und Feiertage zählen nie automatisch.
 */
export function fernfahrerRegularDays(assignment: Data, job?: Data): { days: number; calendarDays: number; holidays: string[]; gebucht?: boolean } | null {
  const s = day(assignment?.start_date), e = day(assignment?.end_date);
  const calendarDays = periodDays(assignment);
  if (!s || !e || !calendarDays) return null;
  const gebucht = gebuchteEinsatztage(job, assignment);
  if (gebucht) return { days: gebucht.length, calendarDays, holidays: [], gebucht: true };
  const wd = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
  const holidays = listSurchargeDays(s, e).filter((d: any) => d.kind === 'feiertag' && wd(d.date) >= 1 && wd(d.date) <= 5);
  let weekdays = 0;
  for (let t = Date.parse(s); t <= Date.parse(e); t += 86400000) { const w = new Date(t).getUTCDay(); if (w >= 1 && w <= 5) weekdays++; }
  return { days: weekdays - holidays.length, calendarDays, holidays: holidays.map((d: any) => d.label) };
}

/**
 * Neue Zuweisungen auf Fernfahreraufträge: nur der gebuchte Tarif; Einsatztage = reguläre Tage des Zeitraums (Mo–Fr ohne Feiertage).
 * Eine abweichende Zahl (z. B. zusätzlich bestellte Wochenend-/Feiertagseinsätze) nur mit ausdrücklicher Bestätigung in der Vereinbarung.
 */
export function fernfahrerTarifError(job: Data, assignment: Data): string | null {
  if (job?.tarif_type !== 'fernfahrer') return null;
  if (!usesFernfahrerStaffel(job, assignment))
    return 'Fernfahrerauftrag: Zuweisung nur nach dem gebuchten Tarif (450,00 € je Einsatztag, ' + formatEuro(fernfahrerBlockCents(job) / 100) + ' je 5 abrechenbare Einsatztage) mit ausdrücklich vereinbarten abrechenbaren Einsatztagen.';
  const agreed = readAgreement(assignment) as Data | null;
  const regular = fernfahrerRegularDays(assignment, job);
  if (regular?.gebucht && agreed?.units !== regular.days && agreed?.tageAbweichendBestaetigt !== true)
    return `Fernfahrerauftrag: Der Auftraggeber hat im Zeitraum ${regular.days} Einsatztage im Buchungskalender gebucht. Eine abweichende Zahl ist nur mit ausdrücklicher Bestätigung der Vereinbarung mit dem Auftraggeber möglich.`;
  if (regular && agreed?.units !== regular.days && agreed?.tageAbweichendBestaetigt !== true)
    return `Fernfahrerauftrag: Der Zeitraum enthält ${regular.days} reguläre abrechenbare Einsatztage (Montag–Freitag ohne gesetzliche Feiertage). Eine abweichende Zahl, etwa zusätzliche Wochenend- oder Feiertagseinsätze, ist nur mit ausdrücklicher Bestätigung der Vereinbarung mit dem Auftraggeber möglich.`;
  return null;
}

export function buildDriverOfferView(job: Data, assignment: Data): DriverOfferView {
  const rate = Number(assignment?.rate_value);
  const rateCents = Number.isFinite(rate) && rate > 0 ? Math.round(rate * 100) : null;
  const buchung = usesKundenbuchung(job, assignment) ? gebuchteVerguetung(job, assignment) : null;
  const pct = buchung ? buchung.pct : commissionPctForTarif(job?.tarif_type, assignment?.rate_value, job?.created_at);
  const units = paidUnits(job, assignment);
  const agreed = readAgreement(assignment);
  const missing: string[] = [];
  if (rateCents === null) missing.push('Auftragsbezogen vereinbarter Fahrersatz');
  if (periodDays(assignment) === null) missing.push('Einsatzzeitraum (Kalenderdaten)');
  else if (units === null) missing.push('Vergütete Einheiten (Tage/Wochen/Stunden) nicht eindeutig bestimmbar');
  if (units === null && assignment?.rate_type === 'daily' && job?.tarif_type === 'lkw_ce_woche' && hasWeekend(assignment)) missing.push('Widerspruch: CE-Wochentarif ohne Wochenenden, Tagessatz-Zeitraum enthält Samstag/Sonntag – vergütete Tage nicht eindeutig');
  if (fernverkehrRateOnCeTarif(job, assignment)) missing.push('Tarifkonflikt: 450 € je Einsatztag ist der Fernverkehr-Fahrersatz; dieser Auftrag ist als CE-Tages-/Wochentarif gespeichert – Tarifart Fernfahrer prüfen, CE-Sätze bleiben getrennt');
  if (!String(job?.einsatzort ?? '').trim()) missing.push('Einsatzort / Treffpunkt nicht erfasst – vor verbindlichem Angebot mit dem Auftraggeber klären');
  if (job?.tarif_needs_review) missing.push('Tarifzuordnung noch zu prüfen');
  if (pct === null) missing.push('Tarifart ohne festgelegte Provisionsregel');

  const complete = missing.length === 0 && rateCents !== null && units !== null && pct !== null;
  const staffel = complete && usesFernfahrerStaffel(job, assignment) ? fernfahrerStaffel(units?.units, pct, fernfahrerBlockCents(job)) : null;
  const feeCents = buchung && complete ? buchung.grossCents : staffel ? staffel.grossCents : complete && rateCents !== null && units ? Math.round(rateCents * units.units) : null;
  const commissionCents = buchung && complete ? buchung.commissionCents : staffel ? staffel.commissionCents : feeCents !== null && pct !== null ? splitCommission(feeCents, pct).commissionCents : null;
  const none = 'Nicht bestimmt – keine Zahl angegeben';
  const lines: [string, string][] = [
    ['Vergütete Einheiten', complete && buchung ? `${units?.units} ${units?.label}: ${buchung.tage.map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`).join(', ')} (aus der Tagesauswahl der Kundenbuchung)` : complete ? `${units?.units} ${units?.label}${staffel && staffel.blocks ? `: ${staffel.breakdown}` : ''} (${agreed ? 'aus ausdrücklich gespeicherten vergüteten Einheiten' : 'aus dem vereinbarten Zeitraum'}${!agreed && job?.tarif_type === 'fernfahrer' && assignment?.rate_type === 'daily' && hasWeekend(assignment) ? '; enthaltene Samstage/Sonntage sind als vergütete Fernverkehrs-Einsatztage angesetzt – nur so versenden, wenn vereinbart, sonst Zeitraum anpassen' : ''})` : 'Nicht eindeutig bestimmt'],
    ['Stand-/Ruhetage', complete && buchung ? 'Nicht gebuchte Tage im Zeitraum sind keine Einsatztage und nicht vergütet angesetzt' : complete && job?.tarif_type === 'lkw_ce_woche' && (units?.units ?? 0) > 1
      ? 'Dazwischenliegende Samstage/Sonntage sind nicht im Wochensatz enthalten; kein Fahrer-Tagessatz vereinbart – ein Wochenendeinsatz ist nicht Gegenstand dieses Angebots und vorab gesondert zu vereinbaren'
      : 'Nicht gesondert vereinbart – keine zusätzlichen Tage angesetzt'],
    ['Fahrerhonorar netto vor Provision (gesamter Auftrag)', complete && buchung ? buchung.formula : staffel && staffel.blocks ? staffel.formula : complete ? `${formatEuro((rateCents ?? 0) / 100)} je ${units?.unit} × ${units?.units} = ${formatEuro((feeCents ?? 0) / 100)}` : none],
    ['Vermittlungsprovision', complete ? `${buchung ? buchung.pctLabel : `${pct} %`} = ${formatEuro((commissionCents ?? 0) / 100)} netto` : 'Nicht festgelegt – keine Zahl angegeben'],
    ...(complete && buchung && buchung.anteile.length > 1 ? [['Vermittlungsprovision je Tarifposition', buchung.anteile.map((a) => `${a.pct} % auf ${formatEuro(a.grossCents / 100)} = ${formatEuro(a.commissionCents / 100)}`).join('; ')] as [string, string]] : []),
    ['Verbleibende Nettovergütung (gesamter Auftrag, zzgl. provisionsfreier An-/Abfahrt)', complete ? formatEuro(((feeCents ?? 0) - (commissionCents ?? 0)) / 100) : none],
    ['Antwortart', complete ? 'Verbindliche Annahme oder Ablehnung möglich' : `Nur unverbindliche Interessenbekundung – fehlend: ${missing.join('; ')}`],
  ];
  return { mode: complete ? 'binding' : 'interest', pct, lines, missing };
}
