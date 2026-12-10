// Private driver offers only. Never import into customer mail/booking paths.
import { formatAssignmentPeriod } from './berlin-time.ts';
import { normalizeCommissionPct } from './driver-contract-terms.ts';
import { formatEuro, UNTERKUNFT_OPTIONEN, UNTERKUNFT_GRUNDSATZ, type UnterkunftOption } from './kosten-uebersicht.ts';
import { TRAVEL_COSTS, overnightParagraphs } from './overnight-costs.ts';
import { readAgreement } from './offer-readiness.ts';
import { buildDriverOfferView, driverSurchargeText, fernfahrerBlockCents, usesFernfahrerStaffel, usesKundenbuchung } from './driver-offer-remuneration.ts';

export type OfferData = Record<string, any>;
export type OfferSnapshot = { version: number; job: OfferData; assignment: OfferData; job_lines?: [string, string][]; binding_allowed?: boolean; commission_pct?: 20 | 25 | null };
export const escapeOffer = (value: unknown) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const known = (value: unknown, missing = 'Nicht erfasst – vor Einsatz abstimmen') => String(value ?? '').trim() || missing;
const day = (value: unknown) => typeof value === 'string' && !isNaN(Date.parse(value)) ? value.slice(0, 10) : '';

/** Reuse the stored customer calculation only if it describes this exact agreed service rate and period. */
export function remuneration(job: OfferData, assignment: OfferData) {
  const dates = String(job.zeitraum ?? '').match(/\d{2}\.\d{2}\.\d{4}/g) ?? [];
  const iso = (d: string) => d.split('.').reverse().join('-');
  const start = day(assignment.start_date), end = day(assignment.end_date);
  const count = start && end ? Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1 : null;
  const samePeriod = dates.length >= 2 && iso(dates[0] ?? '') === start && iso(dates[1] ?? '') === end;
  const sameRate = Number(assignment.rate_value) === job.tarif_netto &&
    ((assignment.rate_type === 'daily' && ['lkw_ce', 'fernfahrer', 'baumaschine', 'event'].includes(job.tarif_type)) ||
      (assignment.rate_type === 'weekly' && job.tarif_type === 'lkw_ce_woche'));
  const costs = job.kosten_uebersicht;
  const valid = samePeriod && sameRate && !job.tarif_needs_review && costs &&
    typeof costs.netto === 'number' && Number.isFinite(costs.netto) && costs.netto > 0 &&
    Array.isArray(costs.positionen) && costs.positionen.length > 0 &&
    costs.positionen.every((p: any) => typeof p.label === 'string' && typeof p.betrag === 'number' && Number.isFinite(p.betrag)) &&
    Math.round(costs.positionen.reduce((sum: number, p: any) => sum + p.betrag * 100, 0)) === Math.round(costs.netto * 100);
  const pct = normalizeCommissionPct(assignment.commission_pct);
  const serviceCents = valid ? Math.round(costs.netto * 100) : null;
  const commissionCents = serviceCents === null ? null : Math.round(serviceCents * pct / 100);
  return { days: count && count > 0 ? count : null, pct, serviceCents, commissionCents,
    driverCents: serviceCents === null || commissionCents === null ? null : serviceCents - commissionCents,
    positions: valid ? costs.positionen as { label: string; betrag: number }[] : [] };
}

/** Event-Tourneepauschale: Annahme nur mit vollständig bezifferter Vergütung bei 25 % Provision. Andere Tarife unverändert. */
export function bindingAcceptanceAllowed(job: OfferData | null | undefined, assignment: OfferData | null | undefined): boolean {
  if (job?.tarif_type !== 'event') return true;
  if (!assignment) return false;
  const pay = remuneration(job, assignment);
  return pay.pct === 25 && pay.serviceCents !== null && pay.serviceCents > 0 &&
    pay.commissionCents !== null && pay.driverCents !== null && pay.driverCents > 0;
}

export function buildCompleteOfferLines(job: OfferData, assignment: OfferData): [string, string][] {
  const pay = remuneration(job, assignment);
  const isEvent = job.tarif_type === 'event';
  const unit = assignment.rate_type === 'daily' ? 'Einsatztag' : assignment.rate_type === 'weekly' ? 'Woche' : assignment.rate_type === 'hourly' ? 'Stunde' : 'Auftrag';
  const address = [job.customer_street, job.customer_house_number, job.customer_postal_code, job.customer_city].filter(Boolean).join(' ');
  const option = job.unterkunft_option as UnterkunftOption;
  const lines: [string, string][] = [
    ['Auftraggeber / Firma', known(job.company)],
    ['Ansprechpartner', known(job.customer_name)],
    ['Auftraggeberanschrift (nicht automatisch Einsatzanschrift)', known(address)],
    ['Telefon', known(job.customer_phone)], ['E-Mail', known(job.customer_email)],
    ['Einsatzort / Treffpunkt (gespeicherte Angabe)', known(job.einsatzort)],
    ['Einsatzanschrift', 'Nicht gesondert erfasst – genauen Treffpunkt vor Einsatz abstimmen; Auftraggeberanschrift nicht als Einsatzanschrift vorausgesetzt'],
    ['Einsatzzeitraum', formatAssignmentPeriod(assignment.start_date, assignment.end_date, assignment.times_entered) || known(job.zeitraum)],
    ['Kalendertage im vereinbarten Zeitraum', pay.days === null ? 'Nicht eindeutig erfasst' : String(pay.days)],
    ['Konkrete tägliche Einsatzzeiten', assignment.times_entered === true ? 'Erfasste Beginn-/Endzeiten siehe Einsatzzeitraum' : 'Nicht erfasst – zwischen Auftraggeber und Fahrer abstimmen'],
    ['Fahrzeugart', known(job.fahrzeugtyp)], ['Führerscheinklasse', known(job.fuehrerscheinklasse)],
    ['Einsatzbeschreibung / Kundenanforderungen', known(job.nachricht)],
    ['Weitere Anforderungen', known(job.besonderheiten, 'Keine weiteren Angaben gespeichert')],
    ['Maschinenbedienung', known(job.maschinenbedienung, 'Keine Angabe gespeichert')],
    ['Tarif', known(job.tarif_label, 'Individuell vereinbarter Satz')],
    ['Vereinbarter Satz netto', Number(assignment.rate_value) > 0 ? `${formatEuro(Number(assignment.rate_value))} je ${unit}` : 'Nicht vereinbart'],
    ['Enthaltene Einsatzzeit / Tarifeinheit', known(job.tarif_unit)],
    ['Mehrstundenpreis netto', typeof job.tarif_mehrstunde_netto === 'number' ? `${formatEuro(job.tarif_mehrstunde_netto)} je angefangene Mehrstunde` : job.tarif_type === 'fernfahrer' ? 'Pauschaltarif ohne Mehrstundenabrechnung' : 'Nicht gespeichert / nicht vereinbart'],
  ];
  for (const p of pay.positions) lines.push([`Fahrleistung: ${p.label}`, `${formatEuro(p.betrag)} netto`]);
  lines.push(
    [isEvent ? 'Nettoauftragswert' : 'Gesamtwert Fahrerdienstleistung netto (vor weiteren Zusatzkosten)', pay.serviceCents === null ? 'Nicht eindeutig aus den gespeicherten, vereinbarten Konditionen bezifferbar – vor Annahme klären' : formatEuro(pay.serviceCents / 100)],
    [isEvent ? `Agenturprovision Fahrerexpress (${pay.pct} %)` : `Vermittlungsanteil ${pay.pct} %`, pay.commissionCents === null ? 'Eurobetrag mangels eindeutigen Gesamtwerts offen' : `${formatEuro(pay.commissionCents / 100)} netto`],
    [isEvent ? 'Nettovergütung des selbstständigen Fahrers' : 'Verbleibende Fahrervergütung netto (vor weiteren Zusatzkosten)', pay.driverCents === null ? 'Noch nicht bezifferbar – vor Annahme klären' : formatEuro(pay.driverCents / 100)],
    ['An- und Abfahrtskosten (provisionsfrei)', `Kein vereinbarter Betrag gespeichert – nicht als 0 € angesetzt. ${TRAVEL_COSTS.short}. Vor Einsatz abstimmen.`],
    ['Unterkunftsauswahl', option && option in UNTERKUNFT_OPTIONEN ? UNTERKUNFT_OPTIONEN[option] : 'Keine Angabe gespeichert'],
  );
  if (typeof job.unterkunft_obergrenze === 'number') lines.push(['Kostenobergrenze je Nacht (€ netto)', `${formatEuro(job.unterkunft_obergrenze)} – Budget, keine automatische Kostenpauschale`]);
  lines.push(['Unterkunftsregelung', [UNTERKUNFT_GRUNDSATZ, ...overnightParagraphs(job.tarif_type, false, option)].join('\n')],
    ['Mögliche Zusatzkosten', job.tarif_type === 'fernfahrer' ? 'Fernfahrerpauschale: keine Mehrstunden und keine Samstags-, Sonntags- oder Feiertagszuschläge. An- und Abfahrtskosten sind provisionsfrei. Nicht bezifferte Kosten wurden nicht hinzugerechnet.' : job.tarif_type === 'event' ? 'Event-Tourneetarif: bis 8 Stunden je Einsatztag. Vereinbarte und tatsächlich geleistete Mehrstunden werden nach dem oben genannten Mehrstundenpreis je angefangene Stunde gesondert abgerechnet, sind provisionspflichtig und im ausgewiesenen Gesamtwert nicht enthalten. Keine Samstags-, Sonntags- oder Feiertagszuschläge. Gesetzliche Arbeits-, Lenk- und Ruhezeiten sind uneingeschränkt einzuhalten und zu dokumentieren. Tätigkeiten über das Fahren hinaus nur, soweit ausdrücklich vereinbart. Erforderliche Hotelunterkunft stellt und bezahlt der Auftraggeber. An- und Abfahrtskosten sind provisionsfrei. Nicht bezifferte Kosten wurden nicht hinzugerechnet.' : 'Tatsächlich anfallende Mehrstunden und einsatzbezogene Zuschläge sind provisionspflichtig; An- und Abfahrtskosten sind provisionsfrei. Nicht bezifferte Kosten wurden nicht hinzugerechnet.'],
    ['Zuschläge', driverSurchargeText(job.tarif_type)]);
  return lines;
}

/** Neue Angebote (v3): Vergütung aus Fahrersatz × vergüteten Einheiten, Provision nach Tarifart. v1/v2 bleiben unverändert lesbar. */
export function createOfferSnapshot(job: OfferData, assignment: OfferData): OfferSnapshot {
  const copy = JSON.parse(JSON.stringify({ version: 3, job, assignment })) as OfferSnapshot;
  const view = buildDriverOfferView(copy.job, copy.assignment);
  const base = buildCompleteOfferLines(copy.job, copy.assignment).filter(([l]) =>
    !/^(Fahrleistung:|Nettoauftragswert|Gesamtwert Fahrerdienstleistung|Agenturprovision|Vermittlungsanteil|Nettovergütung des|Verbleibende Fahrervergütung)/.test(l));
  const agreedPlace = readAgreement(copy.assignment);
  if (agreedPlace?.placeConfirmed === true) {
    const place = String(agreedPlace.place || copy.job.einsatzort).trim();
    const placeIndex = base.findIndex(([label]) => label.startsWith('Einsatzort / Treffpunkt'));
    if (placeIndex >= 0) base[placeIndex] = ['Einsatzort / Treffpunkt (vom Auftraggeber bestätigt)', place];
    const addressIndex = base.findIndex(([label]) => label === 'Einsatzanschrift');
    if (addressIndex >= 0) base[addressIndex] = ['Einsatzanschrift / Treffpunkt', place];
  }
  if (usesFernfahrerStaffel(copy.job, copy.assignment)) {
    const rateIndex = base.findIndex(([label]) => label === 'Vereinbarter Satz netto');
    if (rateIndex >= 0) base[rateIndex] = ['Vereinbarter Satz netto', `${formatEuro(450)} je Einsatztag; ${formatEuro(fernfahrerBlockCents(copy.job) / 100)} je 5 abrechenbare Einsatztage (gebuchte Fernfahrer-Pauschale)`];
  }
  if (usesKundenbuchung(copy.job, copy.assignment)) {
    const rateIndex = base.findIndex(([label]) => label === 'Vereinbarter Satz netto');
    if (rateIndex >= 0) base[rateIndex] = ['Vereinbarter Satz netto', 'Gebuchter Tarif für die vom Auftraggeber im Buchungskalender gewählten Einsatztage; Positionen siehe „Fahrerhonorar netto vor Provision“'];
  }
  copy.job_lines = [...base, ...view.lines];
  copy.binding_allowed = view.mode === 'binding';
  copy.commission_pct = view.pct;
  return copy;
}

export function renderOfferLines(lines: [string, string][]) {
  return lines.map(([label, value]) => `<p class="body-text" style="margin:6px 0;font-size:14px;line-height:1.55;white-space:pre-line"><strong>${escapeOffer(label)}:</strong> ${escapeOffer(value)}</p>`).join('');
}