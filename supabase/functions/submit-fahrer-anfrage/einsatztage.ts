// Einzeln im Buchungskalender ausgewählte Einsatztage: Prüfung der übermittelten Liste und Ableitung der
// Anforderungen „Wochenendarbeit“/„Feiertagsarbeit“ aus der Auswahl (nie umgekehrt, nie aus dem bloßen Zeitraum).
import { listSurchargeDays } from '../_shared/german-holidays.ts';
import {
  kalenderTage,
  EINSATZTAGE_AUSWAHL_MAX,
  WOCHENENDARBEIT_ANFORDERUNG,
  FEIERTAGSARBEIT_ANFORDERUNG,
} from '../_shared/kosten-uebersicht.ts';

/** Ausgewählte Tage im Zeitraum (ISO, sortiert, ohne Dubletten); leer = keine gültige Auswahl. */
export const pruefeEinsatztage = (roh: unknown[], vonISO: string, bisISO: string): string[] => {
  if (roh.length > EINSATZTAGE_AUSWAHL_MAX) return [];
  const imZeitraum = new Set(kalenderTage(vonISO, bisISO));
  return [...new Set(roh.map((d) => String(d)))].filter((d) => imZeitraum.has(d)).sort();
};

/** Anforderungen mit den aus der Tagesauswahl abgeleiteten Wochenend-/Feiertagsangaben; übermittelte Schalter werden verworfen. */
export const anforderungenAusAuswahl = (
  anforderungen: string[], einsatztage: string[], vonISO: string, bisISO: string, bundesland: string | null,
): string[] => {
  const frei = listSurchargeDays(vonISO, bisISO, bundesland).filter((d) => einsatztage.includes(d.date));
  const ergebnis = anforderungen.filter((a) => ![WOCHENENDARBEIT_ANFORDERUNG, FEIERTAGSARBEIT_ANFORDERUNG].includes(String(a ?? '').trim()));
  if (frei.some((d) => d.kind !== 'feiertag')) ergebnis.push(WOCHENENDARBEIT_ANFORDERUNG);
  if (frei.some((d) => d.kind === 'feiertag')) ergebnis.push(FEIERTAGSARBEIT_ANFORDERUNG);
  return ergebnis;
};
