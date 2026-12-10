/**
 * Unverbindliche Vorkalkulation im Buchungsformular und in der Kundenbestätigung.
 *
 * Reine Rechenlogik auf Grundlage der veröffentlichten Tarife (349/1.645/450/489 € netto)
 * und Zuschläge (Samstag 25 %, Sonntag/Feiertag 50 %). Keine neuen Preise, keine Schätzwerte.
 * Fahrtkosten und Unterkunftskosten werden NICHT berechnet, sondern als offen gekennzeichnet.
 *
 * Diese Datei muss mit supabase/functions/_shared/kosten-uebersicht.ts inhaltlich
 * übereinstimmen (Gleichheit per Test geprüft).
 */
import { listSurchargeDays, BUNDESLAENDER, bundeslandKuerzel } from './germanHolidays';

export type UnterkunftOption = 'gestellt' | 'fahrer_organisiert' | 'keine';

/** Verbindliche Optionsbeschriftungen (Formular, Kundenbestätigung, Admin). */
export const UNTERKUNFT_OPTIONEN: Record<UnterkunftOption, string> = {
  gestellt: 'Unterkunft wird vom Auftraggeber gestellt und bezahlt.',
  fahrer_organisiert:
    'Unterkunft wird vom Fahrer organisiert. Der Auftraggeber übernimmt die Kosten bis zu einer vorher vereinbarten Obergrenze.',
  keine: 'Keine Übernachtung erforderlich.',
};

export const UNTERKUNFT_OPTIONSWERTE: readonly UnterkunftOption[] = ['gestellt', 'fahrer_organisiert', 'keine'];

/** Grundsatz zur Unterkunft (Formular, wortgleich freigegeben). */
export const UNTERKUNFT_GRUNDSATZ =
  'Übernachtungskosten entstehen nur, wenn kein geeigneter und verfügbarer Fahrer aus unmittelbarer Nähe des Einsatzortes vermittelt werden kann und deshalb ein auswärtiger Fahrer mit erforderlicher Übernachtung eingesetzt wird. Ortsnahe Fahrer haben bei gleicher Eignung Vorrang. Bei einem ortsnahen Fahrer werden keine Hotelkosten berechnet. Bei einem auswärtigen Fahrer werden nur die tatsächlich erforderlichen und vereinbarten Übernachtungskosten bis zu Ihrem Hotelbudget (höchstens 75,00 € netto je Übernachtung) berechnet und vor verbindlicher Beauftragung mit Ihnen abgestimmt. Die Angabe eines Hotelbudgets bedeutet nicht, dass automatisch Übernachtungskosten entstehen.';

/** Höchstes zulässiges Hotelbudget je erforderlicher Übernachtung (€ netto). */
export const HOTELBUDGET_MAX = 75;

/** Einheitliche Bezeichnung in Formular, Kundenbestätigung und Adminbereich. */
export const OBERGRENZE_LABEL = 'Hotelbudget je erforderlicher Übernachtung (€ netto)';

export const OBERGRENZE_ERKLAERUNG =
  'Ihr Höchstbetrag je tatsächlich erforderlicher Übernachtung, zwischen 0 € und 75 € netto. 0 € bedeutet, dass Sie keine Hotelkosten übernehmen. Die Angabe ist keine Zustimmung zu einer automatischen Buchung oder Berechnung; die konkreten Kosten stimmen wir vor verbindlicher Beauftragung mit Ihnen ab.';

export const OBERGRENZE_FEHLER =
  'Bitte geben Sie einen Betrag zwischen 0 € und 75 € mit höchstens zwei Nachkommastellen ein, z. B. 0, 60 oder 59,50.';

/**
 * Hotelbudget je Nacht: nur explizite Geldbeträge von 0 bis 75 € mit höchstens zwei
 * Nachkommastellen. Formular und Server verwenden ausschließlich diese Regel.
 */
export const parseUnterkunftObergrenze = (value: unknown): number | null => {
  let parsed: number;
  if (typeof value === 'string') {
    const t = value.trim();
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(t)) return null;
    parsed = Number(t.replace(',', '.'));
  } else if (typeof value === 'number') {
    parsed = value;
    if (!Number.isFinite(parsed) || Math.round(parsed * 100) / 100 !== parsed) return null;
  } else {
    return null;
  }
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > HOTELBUDGET_MAX) return null;
  if (Object.is(parsed, -0)) return 0;
  return parsed;
};

/** Gesetzlicher Umsatzsteuersatz. */
export const UST_SATZ = 0.19;

/** Kennzeichnung der Vorkalkulation (Formular und E-Mail wortgleich). */
export const VORKALKULATION_TITEL = 'Unverbindliche Vorkalkulation';
export const VORKALKULATION_HINWEIS =
  'Diese Vorkalkulation basiert auf den veröffentlichten Tarifen und dem gewählten Einsatzzeitraum. Sie ist unverbindlich; abgerechnet wird nach tatsächlich geleisteten Einsatztagen, angefangenen Mehrstunden, berechnungsfähigen Fahrtkilometern und zutreffenden Zuschlägen.';
export const OFFENE_KOSTEN_HINWEIS =
  'Offene Zusatzkosten (An- und Abfahrt sowie gegebenenfalls Unterkunft) werden Ihnen vor verbindlicher Auftragserteilung mitgeteilt und bedürfen Ihrer Zustimmung.';
export const FAHRTKOSTEN_OFFEN =
  'An- und Abfahrt: abhängig vom Standort des eingesetzten Fahrers – die voraussichtlichen Fahrtkosten werden vor verbindlicher Auftragserteilung mitgeteilt (erste 25 km je einfacher Fahrt frei, danach 0,40 € netto je tatsächlich gefahrenem Kilometer).';

export interface KostenPosition {
  label: string;
  betrag: number;
}

export interface KostenUebersicht {
  positionen: KostenPosition[];
  /** Summe netto in EUR */
  netto: number;
  /** Umsatzsteuer in EUR */
  ust: number;
  /** Bruttosumme in EUR */
  brutto: number;
  /** Kalkulationsbasis neuer Anfragen (fehlt bei Altbestand und beim Eventtarif). */
  basis?: KalkulationsBasis;
}

/** Vom Besteller bestätigte Tageszählung der Vorkalkulation; wird mit der Anfrage gespeichert. */
export interface KalkulationsBasis {
  /** Bundesland des Einsatzortes (Kürzel) oder null = nur bundesweite Feiertage. */
  bundesland: string | null;
  kalendertage: number;
  /** Berechnete Einsatztage insgesamt (Mo–Fr ohne Feiertage plus ausdrücklich angefragte Zusatztage). */
  einsatztage: number;
  wochenendarbeit: boolean;
  feiertagsarbeit: boolean;
  /** Nicht berechnete gesetzliche Feiertage auf Mo–Fr. */
  feiertageNichtBerechnet: string[];
  /** Ausdrücklich angefragte und berechnete Samstage, Sonntage und Feiertage. */
  zusatztage: string[];
  /** Einzeln im Kalender ausgewählte Einsatztage (ISO); fehlt bei Anfragen ohne Tagesauswahl. */
  tage?: string[];
  /** Vom Besteller abgewählte reguläre Werktage (nur mit Tagesauswahl). */
  werktageAbgewaehlt?: string[];
}

const TAGESSATZ: Record<string, number> = {
  lkw_ce: 349,
  fernfahrer: 450,
  baumaschine: 489,
  event: 489,
};

/** Vorläufig freigegebener Fernfahrerpreis, bewusst ohne Rundung auf volle Euro. */
export const FERNFAHRER_WOCHENPREIS = 2121.06;
export const FERNFAHRER_WOCHENTAGE = 5;

const WOCHENPREIS = 1645;
const WOCHENPREIS_RESTTAG = 329; // 1.645 / 5
const WOCHENPREIS_ZUSCHLAG_BASIS = 349; // geltender Tagessatz für Wochenend-/Feiertagseinsätze

const TARIF_NAME: Record<string, string> = {
  lkw_ce: 'LKW-Fahrer CE',
  lkw_ce_woche: 'LKW-Fahrer CE – Wochenpreis',
  fernfahrer: 'Fernfahrer-Pauschale',
  baumaschine: 'Baumaschinenführer/Mischmeister/Spezialfahrzeuge',
  event: 'Event-Tourneepauschale',
};

/** Tarife ohne Samstags-, Sonntags- und Feiertagszuschläge (feste Pauschalen je abrechenbarem Einsatztag). */
export const tarifOhneZuschlaege = (tarifKey?: string | null): boolean =>
  tarifKey === 'event' || tarifKey === 'fernfahrer';

/** Hinweis zur Fernfahrer-Pauschale vor der Kundenbestätigung (Formular und E-Mail wortgleich). */
export const FERNFAHRER_PREIS_HINWEIS =
  'Fernfahrer-Pauschale: 2.121,06 € netto je 5 abrechenbaren Einsatztagen; bei weniger als 5 Einsatztagen sowie je zusätzlichem Einsatztag 450,00 € netto. Unabhängig vom Wochentag, ohne Samstags-, Sonntags- und Feiertagszuschläge und ohne Mehrstundenabrechnung. Ein CE-Wochenpreis wird bei Fernverkehr / Übernachtung im LKW nicht angewendet.';
export const FERNFAHRER_WOCHENENDRUHE_HINWEIS =
  'Die Vorkalkulation zählt jeden Kalendertag des angefragten Zeitraums als Einsatztag. Ob Wochenenden oder einzelne Tage als Ruhetage (z. B. Wochenendruhe) nicht abgerechnet werden, wird vor verbindlicher Auftragserteilung mit Ihnen geklärt; abgerechnet werden nur tatsächlich geleistete Einsatztage.';

/** Fernverkehr: Zeitraum enthält Samstag/Sonntag – Ruhetage noch ungeklärt, daher kein Gesamtbetrag (wie Kundenmail). */
export const fernverkehrMitWochenende = (startISO: string, endISO: string): boolean => {
  const start = Date.parse(`${startISO}T00:00:00Z`);
  const end = Date.parse(`${(endISO || startISO)}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return false;
  for (let t = start; t <= end; t += 86400000) { const w = new Date(t).getUTCDay(); if (w === 0 || w === 6) return true; }
  return false;
};
/** Wortgleich mit der Kunden-Eingangsbestätigung (Test prüft Gleichheit). */
export const FERNVERKEHR_OHNE_GESAMTPREIS =
  'Ihr Zeitraum enthält Samstage, Sonntage oder Feiertage bzw. ist nicht eindeutig angegeben. Welche Tage Einsatz- bzw. Ruhetage sind, wird vor verbindlicher Auftragserteilung mit Ihnen festgelegt; deshalb nennen wir noch keinen Gesamtbetrag. Abgerechnet werden nur vereinbarte, tatsächlich geleistete Einsatztage zu den oben genannten Tarifoptionen.';
export const FERNVERKEHR_WERKTAGE_HINWEIS =
  'Annahme der Vorkalkulation: alle Werktage des Zeitraums sind Einsatztage. Abgerechnet werden nur tatsächlich geleistete Einsatztage.';

const round2 = (v: number) => Math.round(v * 100) / 100;

/** Exakte Anforderungsbezeichnung der Formular-Checkbox „Wochenendarbeit erforderlich“. */
export const WOCHENENDARBEIT_ANFORDERUNG = 'Wochenendarbeit';

/** Wochenendarbeit gilt nur als gebucht, wenn der Besteller sie ausdrücklich angefordert hat. */
export const wochenendarbeitGebucht = (anforderungen: unknown): boolean =>
  Array.isArray(anforderungen) && anforderungen.some((a) => String(a ?? '').trim() === WOCHENENDARBEIT_ANFORDERUNG);

/** Samstag oder Sonntag (ISO-Datum, UTC). */
export const istWochenendDatum = (iso: string): boolean => {
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (!Number.isFinite(t)) return false;
  const w = new Date(t).getUTCDay();
  return w === 0 || w === 6;
};

/** Exakte Anforderungsbezeichnung der Formular-Checkbox für Einsätze an gesetzlichen Feiertagen. */
export const FEIERTAGSARBEIT_ANFORDERUNG = 'Feiertagsarbeit';

/** Feiertagseinsätze gelten nur als angefragt, wenn der Besteller sie ausdrücklich gewählt hat. */
export const feiertagsarbeitGebucht = (anforderungen: unknown): boolean =>
  Array.isArray(anforderungen) && anforderungen.some((a) => String(a ?? '').trim() === FEIERTAGSARBEIT_ANFORDERUNG);

/**
 * Zuschlagstage nur für ausdrücklich gebuchte Wochenendarbeit; ohne Buchung entfallen Sa/So vollständig.
 * Mit feiertagsarbeit=false entfallen zusätzlich alle Feiertage (neue Anfragen übergeben den Wert ausdrücklich).
 */
export const gebuchteZuschlagstage = <T extends { date: string; kind?: string }>(tage: T[], wochenendarbeit: boolean, feiertagsarbeit = true): T[] =>
  tage.filter((t) => (!feiertagsarbeit && t.kind === 'feiertag' ? false : wochenendarbeit || !istWochenendDatum(t.date)));

/** Altbestand: gespeicherte Vorkalkulation mit Sa/So-Positionen ohne angeforderte Wochenendarbeit (nur Hinweis, nie Neuberechnung). */
export const altbestandWochenendeOhneBuchung = (
  kosten: { positionen?: { label: string }[] } | null | undefined,
  besonderheiten: string | null | undefined,
): boolean => {
  const pos = kosten?.positionen ?? [];
  const hatWochenende = pos.some((p) => /^(Sa|So),/.test(p.label));
  const gebucht = String(besonderheiten ?? '').split(',').some((a) => a.trim() === WOCHENENDARBEIT_ANFORDERUNG);
  return hatWochenende && !gebucht;
};

export interface KostenOptionen {
  /** Nur true, wenn „Wochenendarbeit erforderlich“ ausdrücklich gewählt wurde. */
  wochenendarbeit?: boolean;
  /** Nur true, wenn Einsätze an gesetzlichen Feiertagen ausdrücklich gewählt wurden. */
  feiertagsarbeit?: boolean;
  /** Bundesland des Einsatzortes (Kürzel); ohne Angabe nur bundesweite Feiertage. */
  bundesland?: string | null;
  /**
   * Einzeln im Kalender ausgewählte Einsatztage (ISO). Mit Angabe zählt ausschließlich diese Auswahl
   * (auch Samstage, Sonntage, Feiertage und abgewählte Werktage); die beiden Schalter oben sind dann ohne Wirkung.
   */
  einsatztage?: string[] | null;
}

export const formatEuro = (v: number): string =>
  `${v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

const pad = (n: number) => String(n).padStart(2, '0');
const isoOf = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const WOCHENTAG_KURZ = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const tagLabel = (d: Date) => `${WOCHENTAG_KURZ[d.getUTCDay()]}, ${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;

/** Höchste Zahl von Kalendertagen, für die eine Einzeltagesauswahl angenommen wird. */
export const EINSATZTAGE_AUSWAHL_MAX = 400;

/** Alle Kalendertage eines Zeitraums (ISO, inklusiv); leer bei ungültigem oder zu langem Zeitraum. */
export const kalenderTage = (startISO: string, endISO: string): string[] => {
  const start = Date.parse(`${startISO}T00:00:00Z`);
  const end = Date.parse(`${(endISO || startISO)}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return [];
  if ((end - start) / 86400000 + 1 > EINSATZTAGE_AUSWAHL_MAX) return [];
  const tage: string[] = [];
  for (let t = start; t <= end; t += 86400000) tage.push(isoOf(new Date(t)));
  return tage;
};

/** Vorauswahl des Kalenders: Montag–Freitag ohne gesetzliche Feiertage am Einsatzort. */
export const standardEinsatztage = (startISO: string, endISO: string, bundesland?: string | null): string[] => {
  const frei = new Set(listSurchargeDays(startISO, endISO || startISO, bundeslandKuerzel(bundesland)).map((d) => d.date));
  return kalenderTage(startISO, endISO).filter((d) => !frei.has(d));
};

/**
 * Berechnet die Vorkalkulation für einen Einsatzzeitraum (ISO-Daten, inklusiv).
 * Liefert null bei Überführung, manueller Tarifprüfung oder ungültigem Zeitraum.
 */
export const berechneKostenUebersicht = (
  tarifKey: string,
  startISO: string,
  endISO: string,
  optionen: KostenOptionen = {},
): KostenUebersicht | null => {
  if (!startISO) return null;
  const start = new Date(`${startISO}T00:00:00Z`);
  const end = new Date(`${(endISO || startISO)}T00:00:00Z`);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;

  const isWoche = tarifKey === 'lkw_ce_woche';
  const tagessatz = TAGESSATZ[tarifKey];
  if (!isWoche && !tagessatz) return null;

  // Reguläre Einsatztage: Montag–Freitag ohne gesetzliche Feiertage am Einsatzort. Samstage, Sonntage und
  // Feiertage zählen nur, wenn sie ausdrücklich angefragt sind – nie aus dem bloßen Kalenderzeitraum.
  // Eventtarif unverändert: jeder Kalendertag ist ein Einsatztag, ohne Zuschläge.
  const wochenendarbeit = optionen.wochenendarbeit === true;
  const feiertagsarbeit = optionen.feiertagsarbeit === true;
  const bundesland = bundeslandKuerzel(optionen.bundesland);
  const istEvent = tarifKey === 'event';
  const zuschlagsfrei = tarifOhneZuschlaege(tarifKey);
  const auswahl = !istEvent && Array.isArray(optionen.einsatztage) ? new Set(optionen.einsatztage.map(String)) : null;
  const gewaehlt: string[] = [];
  const abgewaehlt: string[] = [];
  let auswahlWochenende = false;
  let auswahlFeiertag = false;
  const freieTage = new Map(listSurchargeDays(startISO, endISO || startISO, bundesland).map((d) => [d.date, d]));
  const basis: KalkulationsBasis = {
    bundesland, kalendertage: 0, einsatztage: 0, wochenendarbeit, feiertagsarbeit, feiertageNichtBerechnet: [], zusatztage: [],
  };

  const positionen: KostenPosition[] = [];
  const sonderBasis = isWoche ? WOCHENPREIS_ZUSCHLAG_BASIS : tagessatz;
  const sonderPositionen: KostenPosition[] = [];
  let normalTage = 0;
  for (let d = start; d <= end; d = new Date(d.getTime() + 86400000)) {
    const dateISO = isoOf(d);
    basis.kalendertage += 1;
    const frei = istEvent ? undefined : freieTage.get(dateISO);
    if (auswahl) {
      // Einzeltagesauswahl: es zählt nur, was der Besteller im Kalender ausgewählt hat.
      if (!auswahl.has(dateISO)) {
        if (!frei) abgewaehlt.push(tagLabel(d));
        else if (frei.kind === 'feiertag' && !istWochenendDatum(dateISO)) basis.feiertageNichtBerechnet.push(frei.label);
        continue;
      }
      gewaehlt.push(dateISO);
      if (frei) {
        basis.zusatztage.push(frei.label);
        if (frei.kind === 'feiertag') auswahlFeiertag = true; else auswahlWochenende = true;
      }
    } else if (frei) {
      const gebucht = frei.kind === 'feiertag' ? feiertagsarbeit : wochenendarbeit;
      if (!gebucht) {
        if (frei.kind === 'feiertag' && !istWochenendDatum(dateISO)) basis.feiertageNichtBerechnet.push(frei.label);
        continue;
      }
      basis.zusatztage.push(frei.label);
    }
    basis.einsatztage += 1;
    if (frei && !zuschlagsfrei) {
      sonderPositionen.push({
        label: `${frei.label}: ${formatEuro(sonderBasis)} + ${frei.percent} % Zuschlag`,
        betrag: round2(sonderBasis * (1 + frei.percent / 100)),
      });
    } else {
      normalTage += 1;
    }
  }

  if (auswahl) {
    basis.wochenendarbeit = auswahlWochenende;
    basis.feiertagsarbeit = auswahlFeiertag;
    basis.tage = gewaehlt;
    basis.werktageAbgewaehlt = abgewaehlt;
  }

  if (tarifKey === 'fernfahrer') {
    // Staffel je 5 abrechenbare Einsatztage; ohne Zuschläge.
    const tage = normalTage;
    const wochen = Math.floor(tage / FERNFAHRER_WOCHENTAGE);
    const resttage = tage % FERNFAHRER_WOCHENTAGE;
    if (wochen > 0) {
      positionen.push({
        label: `Fernfahrer-Wochenpreis: ${wochen} × 5 abrechenbare Einsatztage × ${formatEuro(FERNFAHRER_WOCHENPREIS)}`,
        betrag: round2(wochen * FERNFAHRER_WOCHENPREIS),
      });
    }
    if (resttage > 0) {
      positionen.push({
        label: `${resttage} ${wochen > 0 ? 'zusätzliche ' : ''}abrechenbare ${resttage === 1 ? 'Einsatztag' : 'Einsatztage'} × ${formatEuro(TAGESSATZ.fernfahrer)}`,
        betrag: resttage * TAGESSATZ.fernfahrer,
      });
    }
  } else if (isWoche) {
    // Mo–Fr ohne Feiertag: volle Wochen zu 1.645 €, Resttage zu 329 €.
    // Angefragte Sa/So/Feiertage: separat zum geltenden Tagessatz (349 €) zzgl. Zuschlag.
    const volleWochen = Math.floor(normalTage / 5);
    const resttage = normalTage % 5;
    if (volleWochen > 0) {
      positionen.push({
        label: `${TARIF_NAME.lkw_ce_woche}: ${volleWochen} ${volleWochen === 1 ? 'Woche' : 'Wochen'} (Mo–Fr) × ${formatEuro(WOCHENPREIS)}`,
        betrag: volleWochen * WOCHENPREIS,
      });
    }
    if (resttage > 0) {
      positionen.push({
        label: `${resttage} ${resttage === 1 ? 'Einsatztag' : 'Einsatztage'} (Mo–Fr) × ${formatEuro(WOCHENPREIS_RESTTAG)}`,
        betrag: resttage * WOCHENPREIS_RESTTAG,
      });
    }
    positionen.push(...sonderPositionen);
  } else {
    if (normalTage > 0) {
      positionen.push({
        label: `${TARIF_NAME[tarifKey]}: ${normalTage} ${normalTage === 1 ? 'Einsatztag' : 'Einsatztage'} × ${formatEuro(tagessatz)}`,
        betrag: normalTage * tagessatz,
      });
    }
    positionen.push(...sonderPositionen);
  }

  if (positionen.length === 0) return null;

  const netto = round2(positionen.reduce((s, p) => s + p.betrag, 0));
  const ust = round2(netto * UST_SATZ);
  return { positionen, netto, ust, brutto: round2(netto + ust), ...(istEvent ? {} : { basis }) };
};

/** Offene (nicht berechenbare) Positionen je nach Unterkunftsauswahl. */
/** Offene Position bei Hotelbudget 0 €. */
export const HOTELKOSTEN_KEINE = 'Keine Hotelkosten – Sie übernehmen keine Übernachtungskosten.';

/** Hinweis für die Fahrerzuweisung im Adminbereich. */
export const zuweisungsHinweis = (obergrenze: number | null): string =>
  `Ortsnahe Fahrer bei gleicher Eignung bevorzugen; Hotelkosten nur bei auswärtigem Fahrer, bis Budget ${formatEuro(obergrenze ?? 0)} netto je Nacht, vorher mit dem Kunden abstimmen. Bei 0 € keine Hotelkosten.`;

export const offenePositionen = (
  unterkunftOption: UnterkunftOption | '',
  obergrenze: number | null,
): string[] => {
  const offen: string[] = [FAHRTKOSTEN_OFFEN];
  if (unterkunftOption === 'fahrer_organisiert') {
    offen.push(
      !obergrenze
        ? HOTELKOSTEN_KEINE
        : `Unterkunftskosten: nur bei Einsatz eines auswärtigen Fahrers mit tatsächlich erforderlicher Übernachtung, bis zu Ihrem Hotelbudget von ${formatEuro(obergrenze)} netto je Nacht – die tatsächlichen Kosten werden vor verbindlicher Beauftragung mitgeteilt und abgestimmt. Bei einem ortsnahen Fahrer entstehen keine Hotelkosten.`,
    );
  }
  return offen;
};

/** Genau zwei kundensichtbare Status: unverbindlicher Eingang und Einsatzbestätigung durch Fahrerexpress. */
export const ANFRAGE_BETREFF = 'Ihre Fahreranfrage ist eingegangen – Fahrerexpress';
export const ANFRAGE_EINGANG_TEXT =
  'Ihre Fahreranfrage ist eingegangen. Sie ist unverbindlich: Es gibt noch keinen bestätigten Einsatz und es entstehen keine Kosten.';
export const ANFRAGE_STATUS_TEXT =
  'Status: Ihre Fahreranfrage ist eingegangen – unverbindlich, noch kein bestätigter Einsatz und keine Kosten.';
export const ANFRAGE_AUFTRAG_ENTSTEHUNG =
  'Ein kostenpflichtiger Auftrag entsteht erst mit der Einsatzbestätigung durch Fahrerexpress, nachdem Fahrerexpress einen Fahrer verbindlich zugewiesen hat. Die Einsatzbestätigung enthält die vereinbarten Konditionen und Fahrerdaten und wird in Textform (z. B. per E-Mail) versendet. Es gelten die Vermittlungsbedingungen.';
export const ANFRAGE_FORMULAR_TEXT =
  'Mit Absenden des Formulars senden Sie eine unverbindliche Fahreranfrage; dies ist noch kein bestätigter Einsatz und es entstehen keine Kosten. ' + ANFRAGE_AUFTRAG_ENTSTEHUNG;
export const ANFRAGE_NAECHSTER_SCHRITT =
  'Nach der verbindlichen Zuweisung eines Fahrers erhalten Sie die Einsatzbestätigung durch Fahrerexpress mit den vereinbarten Konditionen und Fahrerdaten.';
export const EINSATZBESTAETIGUNG_TITEL = 'Einsatzbestätigung durch Fahrerexpress';
export const EINSATZBESTAETIGUNG_STATUS_TEXT =
  'Status: Einsatzbestätigung durch Fahrerexpress – der Fahrer ist verbindlich zugewiesen.';
export const EINSATZBESTAETIGUNG_TEXT =
  'Fahrerexpress hat den folgenden selbstständigen Fahrer verbindlich zugewiesen. Hiermit werden der Einsatz, die vereinbarten Konditionen und die Fahrerdaten bestätigt.';

/** Gesetzliche Feiertage, die auf tatsächlich angefragte Einsatztage fallen (Sa/So nur mit Wochenendarbeit; neue Anfragen: nur mit Feiertagsarbeit). */
export const gebuchteFeiertage = (
  startISO: string, endISO: string, wochenendarbeit: boolean, feiertagsarbeit = true, bundesland?: string | null,
  /** Einzeltagesauswahl (ISO): mit Angabe zählen nur die ausgewählten Feiertage. */
  tage?: string[] | null,
): string[] =>
  startISO
    ? (Array.isArray(tage)
        ? listSurchargeDays(startISO, endISO || startISO, bundesland).filter((t) => tage.includes(t.date))
        : gebuchteZuschlagstage(listSurchargeDays(startISO, endISO || startISO, bundesland), wochenendarbeit, feiertagsarbeit))
        .filter((t) => t.kind === 'feiertag').map((t) => t.label)
    : [];

/** Zuschlagshinweis nur bei angefragter Wochenendarbeit oder Feiertag an einem angefragten Einsatztag; sonst null. */
export const zuschlagHinweis = (wochenendarbeit: boolean, feiertage: string[]): string | null => {
  const ft = feiertage.length ? ` Gesetzliche Feiertage an angefragten Einsatztagen: ${feiertage.join(', ')}.` : '';
  if (wochenendarbeit) {
    return `Sie haben Wochenendarbeit angefragt. Für tatsächlich geleistete Einsätze gilt an Samstagen ein Zuschlag von 25 %, an Sonntagen und gesetzlichen Feiertagen von 50 %.${ft}`;
  }
  if (feiertage.length) {
    return `Auf einen angefragten Werktag fällt ein gesetzlicher Feiertag (${feiertage.join(', ')}). Nur wenn an diesem Tag tatsächlich ein Einsatz stattfindet, gilt ein Zuschlag von 50 %. Samstage und Sonntage sind ohne angefragte Wochenendarbeit nicht berücksichtigt.`;
  }
  return null;
};

/** Kundensichtbare Berechnungsgrundlage der Vorkalkulation (Formular und Eingangsbestätigung wortgleich). */
export const einsatztageHinweis = (b: KalkulationsBasis): string => {
  const land = b.bundesland ? BUNDESLAENDER[b.bundesland] : null;
  const mitAuswahl = Array.isArray(b.tage);
  const teile = mitAuswahl ? [
    `Berechnungsgrundlage: ${b.einsatztage} ${b.einsatztage === 1 ? 'ausgewählter abrechenbarer Einsatztag' : 'ausgewählte abrechenbare Einsatztage'} (Kalenderzeitraum: ${b.kalendertage} ${b.kalendertage === 1 ? 'Tag' : 'Tage'}). Vorausgewählt sind Montag–Freitag ohne gesetzliche Feiertage; Samstage, Sonntage und Feiertage zählen nur, wenn sie einzeln ausgewählt sind.`,
  ] : [
    `Berechnungsgrundlage: ${b.einsatztage} ${b.einsatztage === 1 ? 'abrechenbarer Einsatztag' : 'abrechenbare Einsatztage'} im angefragten Zeitraum von ${b.kalendertage} ${b.kalendertage === 1 ? 'Kalendertag' : 'Kalendertagen'} (Montag–Freitag ohne gesetzliche Feiertage; Samstage, Sonntage und Feiertage nur auf ausdrückliche Anfrage).`,
  ];
  if (b.feiertageNichtBerechnet.length) teile.push(`${mitAuswahl ? 'Nicht ausgewählte Feiertage' : 'Nicht berechnete Feiertage'}: ${b.feiertageNichtBerechnet.join(', ')}.`);
  if (b.werktageAbgewaehlt?.length) teile.push(`Abgewählte Werktage: ${b.werktageAbgewaehlt.join(', ')}.`);
  if (b.zusatztage.length) teile.push(`${mitAuswahl ? 'Einzeln ausgewählte' : 'Ausdrücklich angefragte'} zusätzliche Einsatztage: ${b.zusatztage.join(', ')}.`);
  teile.push(land
    ? `Feiertage laut angegebenem Bundesland des Einsatzortes: ${land}.`
    : 'Ohne Bundesland sind nur bundesweite Feiertage berücksichtigt; regionale Feiertage werden vor Auftragserteilung geprüft.');
  if (b.zusatztage.some((t) => !t.startsWith('Sa,') || t.includes('('))) {
    teile.push('An Sonntagen und Feiertagen können Fahrverbote gelten; mit dieser Anfrage ist keine Ausnahmegenehmigung verbunden.');
  }
  return teile.join(' ');
};
