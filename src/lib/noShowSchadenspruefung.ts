// Spiegel: supabase/functions/_shared/no-show-schadenspruefung.ts (Gleichheit durch Tests geprüft).
// No-Show-Schadensprüfung: reine Rechenhilfe und Aktenvermerk für den Administrator.
// Keine Vertragsstrafe, keine automatische Forderung: Der Forderungsbetrag wird vom Administrator bewusst
// festgelegt und begründet und darf den dokumentierten Schaden nicht übersteigen.
export const NO_SHOW_PRUEFSCHEMA = 'no-show-schadenspruefung-1';
/** Bestehende Pauschale aus § 7 Abs. 2 des Fahrer-Vermittlungsvertrags; hier nur gelesen, nicht neu festgesetzt. */
export const PARAGRAPH7_PAUSCHALE_CENTS = 15000;
export const NO_SHOW_BEGRUENDUNG_MIN = 15;

export type NoShowGrundlage = {
  /** Gespeicherte verbindliche Annahme des Fahrers zu genau dieser Zuweisung. */
  verbindlicheAnnahme: boolean;
  /** Gespeicherte Bestätigung des Vermittlungsvertrags durch den Fahrer. */
  vertragBestaetigt: boolean;
  /** Vergütungspflichtige Fahrleistung dieser Zuweisung netto (ohne Anfahrt, Unterkunft, Fremdposten). */
  auftragswertCents: number | null;
  /** Vermittlungsprovision dieser Zuweisung laut angenommenem Angebot. */
  provisionCents: number | null;
  fahrerNettoCents: number | null;
};
/** `belegQuelle`: nachprüfbare Fundstelle des Belegs (z. B. Rechnungsnummer, Datum, Ablageort); Pflicht, wenn `belegt`. */
export type NoShowKosten = { bezeichnung: string; betragCents: number; belegt: boolean; belegQuelle?: string };
export const NO_SHOW_BELEGQUELLE_MIN = 5;
export type NoShowEingabe = {
  verschulden: 'ja' | 'nein' | 'ungeklaert';
  ersatz: 'keiner' | 'teilweise' | 'vollstaendig';
  /** Nur bei teilweisem Ersatz: tatsächlich weiter realisierter Netto-Umsatz der Fahrleistung. */
  geretteterUmsatzCents: number;
  kosten: NoShowKosten[];
  /** Ersparte Aufwendungen und anderweitiger Ausgleich. */
  ersparteAufwendungenCents: number;
  /** Voraussetzungen von § 7 Abs. 2 geprüft: weniger als 24 Stunden vor Einsatzbeginn und vom Fahrer zu vertreten. */
  pauschaleVoraussetzungen: boolean;
  forderungCents: number;
  begruendung: string;
  stellungnahmeFahrer: string;
  besondereGruende: string;
};
export type NoShowErgebnis = {
  berechenbar: boolean;
  weggefallenCents: number | null;
  entgangeneProvisionCents: number | null;
  belegteKostenCents: number;
  unbelegteKostenCents: number;
  ersparteCents: number;
  /** Dokumentierter Schaden: entgangene Provision + belegte Kosten − ersparte Aufwendungen, nie negativ. */
  schadenCents: number;
  /** 0 oder die bestehende Pauschale; wird angerechnet, nie addiert. */
  pauschaleCents: number;
  /** Höchster zulässiger Forderungsbetrag in diesem Vermerk. */
  obergrenzeCents: number;
  hinweise: string[];
  fehler: string[];
};

const betrag = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

export function centsZuEuro(cents: number): string {
  return `${(cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

/** Liest „1.234,56“, „1234,5“, „1234.56“ oder „1234“; leer = 0; sonst null. */
export function euroZuCents(text: string): number | null {
  const raw = String(text ?? '').replace(/[\s\u00a0€]/g, '');
  if (!raw) return 0;
  let normal: string;
  if (/^\d{1,3}(\.\d{3})*(,\d{1,2})?$/.test(raw) || /^\d+(,\d{1,2})?$/.test(raw)) normal = raw.replace(/\./g, '').replace(',', '.');
  else if (/^\d+(\.\d{1,2})?$/.test(raw)) normal = raw;
  else return null;
  return Math.round(Number(normal) * 100);
}

export function berechneNoShowSchaden(g: NoShowGrundlage, e: NoShowEingabe): NoShowErgebnis {
  const hinweise: string[] = [];
  const fehler: string[] = [];
  const wert = g.auftragswertCents, provision = g.provisionCents;
  const berechenbar = betrag(wert) && wert > 0 && betrag(provision) && provision <= wert &&
    (g.fahrerNettoCents === null || wert - provision === g.fahrerNettoCents);
  if (!berechenbar) hinweise.push('Auftragswert dieser Zuweisung ist nicht zuverlässig gespeichert: entgangene Provision nicht berechenbar. Es zählen nur belegte Kosten; kein Ersatzwert wird angesetzt.');

  let weggefallen: number | null = null;
  let entgangen: number | null = null;
  if (berechenbar) {
    if (e.ersatz === 'keiner') weggefallen = wert as number;
    else if (e.ersatz === 'vollstaendig') weggefallen = 0;
    else if (!betrag(e.geretteterUmsatzCents)) fehler.push('Weiter realisierter Umsatz ist kein gültiger Betrag.');
    else if (e.geretteterUmsatzCents > (wert as number)) fehler.push('Weiter realisierter Umsatz übersteigt den Auftragswert dieser Zuweisung.');
    else weggefallen = (wert as number) - e.geretteterUmsatzCents;
    if (weggefallen !== null) entgangen = Math.round((provision as number) * weggefallen / (wert as number));
  }

  let belegt = 0, unbelegt = 0;
  for (const k of e.kosten) {
    if (!betrag(k.betragCents)) { fehler.push('Eine Kostenposition hat keinen gültigen Betrag.'); continue; }
    if (k.betragCents > 0 && String(k.bezeichnung ?? '').trim().length < 3) fehler.push('Jede Kostenposition braucht eine Bezeichnung.');
    if (k.belegt && k.betragCents > 0 && String(k.belegQuelle ?? '').trim().length < NO_SHOW_BELEGQUELLE_MIN) {
      fehler.push('Für jede als belegt markierte Kostenposition ist die Fundstelle des Belegs anzugeben (z. B. Rechnungsnummer, Datum, Ablageort).');
      unbelegt += k.betragCents;
      continue;
    }
    if (k.belegt) belegt += k.betragCents; else unbelegt += k.betragCents;
  }
  if (unbelegt > 0) hinweise.push(`Nicht belegte Kosten (${centsZuEuro(unbelegt)}) bleiben unberücksichtigt.`);
  const erspart = betrag(e.ersparteAufwendungenCents) ? e.ersparteAufwendungenCents : 0;
  if (!betrag(e.ersparteAufwendungenCents)) fehler.push('Ersparte Aufwendungen sind kein gültiger Betrag.');
  const schaden = Math.max(0, (entgangen ?? 0) + belegt - erspart);

  let pauschale = 0;
  if (e.pauschaleVoraussetzungen) {
    if (e.verschulden !== 'ja') hinweise.push('§ 7 Abs. 2 setzt voraus, dass der Fahrer das Nichterscheinen zu vertreten hat.');
    else if (!g.vertragBestaetigt) hinweise.push('§ 7 Abs. 2 nicht anwendbar: keine gespeicherte Bestätigung des Vermittlungsvertrags durch den Fahrer.');
    else {
      pauschale = PARAGRAPH7_PAUSCHALE_CENTS;
      hinweise.push('Pauschale nach § 7 Abs. 2 wird auf den weitergehenden Schaden angerechnet, nicht addiert. Der Fahrer kann einen geringeren oder keinen Schaden nachweisen.');
    }
  }

  let obergrenze = 0;
  if (!g.verbindlicheAnnahme) hinweise.push('Keine gespeicherte verbindliche Annahme des Fahrers zu dieser Zuweisung: keine Forderung festsetzbar.');
  else if (e.verschulden === 'nein') hinweise.push('Kein Verschulden des Fahrers: keine Forderung.');
  else if (e.verschulden === 'ungeklaert') hinweise.push('Verschulden ungeklärt: keine Forderung, bis die Prüfung fortgeschrieben ist.');
  else obergrenze = Math.max(schaden, pauschale);

  if (!betrag(e.forderungCents)) fehler.push('Forderungsbetrag ist kein gültiger Betrag.');
  else if (e.forderungCents > obergrenze) fehler.push(`Forderungsbetrag übersteigt die dokumentierte Obergrenze von ${centsZuEuro(obergrenze)}.`);
  if (String(e.begruendung ?? '').trim().length < NO_SHOW_BEGRUENDUNG_MIN) fehler.push(`Begründung fehlt (mindestens ${NO_SHOW_BEGRUENDUNG_MIN} Zeichen).`);

  return { berechenbar, weggefallenCents: weggefallen, entgangeneProvisionCents: entgangen, belegteKostenCents: belegt,
    unbelegteKostenCents: unbelegt, ersparteCents: erspart, schadenCents: schaden, pauschaleCents: pauschale,
    obergrenzeCents: obergrenze, hinweise, fehler: [...new Set(fehler)] };
}

/** Rechenzeilen für Vorschau und Aktenvermerk. */
export function noShowRechenzeilen(g: NoShowGrundlage, r: NoShowErgebnis): [string, string][] {
  const nb = 'nicht berechenbar';
  return [
    ['Auftragswert dieser Zuweisung (Fahrleistung netto)', r.berechenbar ? centsZuEuro(g.auftragswertCents as number) : nb],
    ['Vermittlungsprovision dieser Zuweisung', r.berechenbar ? centsZuEuro(g.provisionCents as number) : nb],
    ['Tatsächlich weggefallene Fahrleistung', r.weggefallenCents === null ? nb : centsZuEuro(r.weggefallenCents)],
    ['Entgangene Vermittlungsprovision (höchstens)', r.entgangeneProvisionCents === null ? nb : centsZuEuro(r.entgangeneProvisionCents)],
    ['+ belegte zusätzliche Kosten', centsZuEuro(r.belegteKostenCents)],
    ['− ersparte Aufwendungen / anderweitiger Ausgleich', centsZuEuro(r.ersparteCents)],
    ['= dokumentierter Schaden', centsZuEuro(r.schadenCents)],
    ['Pauschale § 7 Abs. 2 (angerechnet)', r.pauschaleCents ? centsZuEuro(r.pauschaleCents) : 'nicht angesetzt'],
    ['Obergrenze für den Forderungsbetrag', centsZuEuro(r.obergrenzeCents)],
  ];
}
