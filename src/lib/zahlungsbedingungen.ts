/**
 * Zahlungsregel für neue Kundenaufträge (Betreiberfreigabe 09.12.2026).
 * Bestandsaufträge behalten das bei Bestätigung gespeicherte Zahlungsziel
 * (job_requests.customer_terms_text); individuelle Zahlungspläne haben Vorrang.
 */
import { gebuchteFeiertage } from './kostenUebersicht';

export const ZAHLUNGSFRIST_BANKARBEITSTAGE = 2;
export const RECHNUNGSSTELLUNG_TEXT =
  'Rechnungsstellung wöchentlich jeweils freitags über die bis dahin tatsächlich erbrachten, abrechenbaren Leistungen (geleistete Einsatztage, angefangene Mehrstunden, gefahrene Kilometer und gegebenenfalls angefallene Zuschläge); nicht erbrachte Leistungen werden nicht vorab berechnet. Verlängerungen und Änderungen werden entsprechend berücksichtigt';
export const ZAHLUNGSZIEL_TEXT = 'Zahlungsziel: 2 Bankarbeitstage nach Rechnungserhalt, ohne Abzug.';
/** Kurzhinweis im Buchungsformular direkt vor der Zustimmung; inhaltsgleich mit Abschnitt 8 der Kundenbedingungen. */
export const ZAHLUNGSHINWEIS_FORMULAR =
  'Rechnungsstellung wöchentlich freitags für erbrachte Leistungen. Zahlungsziel: 2 Bankarbeitstage nach Rechnungserhalt, ohne Abzug. Individuell vereinbarte Zahlungspläne haben Vorrang.';
export const BANKARBEITSTAG_DEFINITION =
  'Bankarbeitstage sind Montag bis Freitag mit Ausnahme bundesweiter gesetzlicher Feiertage.';

const tag = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const iso = (d: Date): string => d.toISOString().slice(0, 10);

/** Montag bis Freitag, kein bundesweiter gesetzlicher Feiertag. */
export const istBankarbeitstag = (datumISO: string): boolean => {
  const wochentag = tag(datumISO).getUTCDay();
  if (wochentag === 0 || wochentag === 6) return false;
  return gebuchteFeiertage(datumISO, datumISO, false).length === 0;
};

/** Letzter Tag der Zahlungsfrist: der 2. Bankarbeitstag nach dem Tag des Rechnungserhalts. */
export const zahlungFaelligAm = (rechnungserhaltISO: string): string => {
  const d = tag(rechnungserhaltISO);
  let gezaehlt = 0;
  while (gezaehlt < ZAHLUNGSFRIST_BANKARBEITSTAGE) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (istBankarbeitstag(iso(d))) gezaehlt += 1;
  }
  return iso(d);
};

/** Wöchentlicher Rechnungstag: der Freitag der Woche, in der die Leistung erbracht wurde. */
export const rechnungstagFuerLeistung = (leistungstagISO: string): string => {
  const d = tag(leistungstagISO);
  const bisFreitag = (5 - d.getUTCDay() + 7) % 7;
  d.setUTCDate(d.getUTCDate() + bisFreitag);
  return iso(d);
};
