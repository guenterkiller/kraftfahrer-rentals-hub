// Rendert alle operativen Kunden-/Fahrermails mit TEST-Daten (kein Versand) und prüft die Kurzfassungs-Regeln.
// Mit OVERVIEW_OUT=<pfad> wird zusätzlich eine druckbare Kurzübersicht als HTML geschrieben.
import React from 'npm:react@18.3.1';
import { assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { renderAsync } from './render-email.ts';
import { CustomerBookingConfirmation } from './email-templates/customer-booking-confirmation.tsx';
import { NoShowNotice } from './email-templates/no-show-notice.tsx';
import { berechneKostenUebersicht, ANFRAGE_BETREFF, ANFRAGE_EINGANG_TEXT, ANFRAGE_NAECHSTER_SCHRITT, EINSATZBESTAETIGUNG_TITEL, EINSATZBESTAETIGUNG_STATUS_TEXT } from './kosten-uebersicht.ts';
import { resolveTarif } from './tarif-zuordnung.ts';
import { agreementNote, agreementErrors } from './offer-readiness.ts';
import { buildDriverOfferView } from './driver-offer-remuneration.ts';
import { createOfferSnapshot } from './binding-offer.ts';
import { shortOfferLines, renderShortOffer, renderDriverCompensationBox, NET_LABEL } from './short-offer.ts';
import { wrapDriverEmailHtml } from './email-templates/driver-html-shell.ts';
import { buildCustomerAssignmentNotice } from '../send-customer-assignment-notice/notice.ts';
import { CUSTOMER_TERMS_TEXT } from './customer-confirmation.ts';
import { cancellationMail } from '../admin-cancel-job/cancellation.ts';
import { confirmationHtml } from '../respond-invite/binding.ts';

type Mail = { nr: string; titel: string; empfaenger: string; ausloeser: string; betreff: string; html: string };
const mails: Mail[] = [];
const text = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const INTERN = /provision|commission|vermittlungsanteil|fahrerhonorar|fahrersatz|nettovergütung|rate_value|\b20 %|\b25 % (?!netto|Zuschlag)/i;
const LANG = /Haftung für mittelbare|Folgeschäden|entgangenen Gewinn|Arbeitnehmerüberlassung und stellt|Stornierung unter 24 Stunden|Ersatzgestellung/;
const KUNDE = { company: 'TEST-Firma Muster GmbH', customer_name: 'TEST Erika Beispiel' };
const FAHRTKOSTEN_TEXT = 'Die An- und Abfahrtskosten des Fahrers werden zusätzlich zum vereinbarten Einsatzpreis separat berechnet.';
const UNTERKUNFTSHINWEIS = 'Hinweis zur Unterkunft: Reist der Fahrer von weiter entfernt an, kann eine geeignete Unterkunft wirtschaftlicher sein als die täglich anfallenden An- und Abfahrtskosten. Die Unterkunftsregelung richtet sich nach der vom Auftraggeber bei der Buchung gewählten Option.';

// Testdaten je Tarif passend zum produktiven Datenfluss (fahrzeugtyp = Formularkategorie, nachricht = Kundenaufgabe).
const JOBART: Record<string, [string, string]> = {
  fernfahrer: ['LKW CE (Sattelzug)', 'TEST – Fernverkehr mit Sattelzug, Übernachtung im LKW'],
  lkw_ce: ['LKW CE', 'TEST – Nahverkehr Auslieferung mit Sattelzug'],
  baumaschine: ['Baumaschinenführer', 'TEST – Bedienung Mobilbagger auf Baustelle'],
};
const job = (tarif_type: string, o: Record<string, unknown> = {}) => ({ ...KUNDE, created_at: '2026-11-01T00:00:00Z', customer_phone: '+49 000 TEST', einsatzort: 'TEST Hafenstraße 12, Tor 3, 12345 Musterstadt', fahrzeugtyp: (JOBART[tarif_type] ?? JOBART.lkw_ce)[0], nachricht: (JOBART[tarif_type] ?? JOBART.lkw_ce)[1], tarif_type, kosten_uebersicht: { netto: 9999 }, ...o });
const asg = (o: Record<string, unknown> = {}) => ({ rate_type: 'daily', rate_value: 450, start_date: '2026-11-16T00:00:00Z', end_date: '2026-11-20T00:00:00Z', times_entered: null, ...o });

async function kundenmail(nr: string, titel: string, tarifKey: string, kategorie: string, longDistance: boolean, extra: Record<string, unknown> = {}, von = '2026-11-16', bis = '2026-11-20') {
  const tarif = tarifKey === 'ueberfuehrung' ? { tarif: 'ueberfuehrung', label: 'LKW-Überführung', netto: null, einheit: '', mehrstunde: null, needsReview: false, reason: '' } : resolveTarif({ kategorie, maschinenbedienung: '', longDistance });
  const k = tarifKey === 'ueberfuehrung' ? null : berechneKostenUebersicht(tarif.tarif as any, von, bis, { wochenendarbeit: extra.weekendHolidayAffected === true });
  const html = await renderAsync(React.createElement(CustomerBookingConfirmation as any, {
    customerName: KUNDE.customer_name, companyName: KUNDE.company, driverType: kategorie, timeframe: `${von.split('-').reverse().join('.')} – ${bis.split('-').reverse().join('.')}`, location: 'TEST-Ort 12345 Musterstadt',
    message: (JOBART[tarif.tarif] ?? JOBART.lkw_ce)[1], selectedActivity: (JOBART[tarif.tarif] ?? JOBART.lkw_ce)[0], tarif, isFernfahrerTarif: tarif.tarif === 'fernfahrer', kostenUebersicht: k, isUeberfuehrung: tarifKey === 'ueberfuehrung', ...extra,
  }));
  mails.push({ nr, titel, empfaenger: 'Auftraggeber', ausloeser: 'Absenden des Buchungsformulars', betreff: ANFRAGE_BETREFF, html });
  return { tarif, t: text(html) };
}

Deno.test('Kunden-Eingangsbestätigung: kurz, Kundenpreis, Status Anfrage, keine internen Daten', async () => {
  const ce = await kundenmail('1a', 'Eingangsbestätigung – LKW CE Tag (Mo–Fr)', 'lkw_ce', 'LKW CE', false);
  assert(ce.t.includes('349,00 € netto je tatsächlichem Einsatztag') && ce.t.includes('Samstag 25 %') && !ce.t.includes('Wochenendarbeit angefragt') && !ce.t.includes('Feiertag ('));
  assert(ce.t.includes('1.745,00 €') && ce.t.includes('331,55 € / 2.076,55 €'), 'CE 5 × 349 + 19 % USt');
  const cesa = await kundenmail('1a2', 'Eingangsbestätigung – LKW CE Tag mit Samstag (25 % Zuschlag)', 'lkw_ce', 'LKW CE', false, { weekendHolidayAffected: true, wochenendarbeit: true }, '2026-11-16', '2026-11-21');
  assert(cesa.t.includes('436,25 €') && cesa.t.includes('2.181,25 €') && cesa.t.includes('414,44 € / 2.595,69 €') && cesa.t.includes('Sie haben Wochenendarbeit angefragt'), 'CE Samstag: 349 × 1,25');
  const wo = await kundenmail('1b', 'Eingangsbestätigung – CE Wochenpreis', 'lkw_ce_woche', 'LKW CE Wochenpreis', false);
  assert(wo.t.includes('1.645,00 € netto für 5 Einsatztage von Montag bis Freitag') && wo.t.includes('312,55 € / 1.957,55 €'));
  const ff = await kundenmail('1c', 'Eingangsbestätigung – Fernfahrer (Fernverkehr)', 'fernfahrer', 'LKW CE', true, { unterkunftOption: 'keine' });
  assert(ff.t.includes('450,00 € netto je tatsächlichem Fernverkehrs-Einsatztag') && ff.t.includes('Keine Samstags-, Sonntags- oder Feiertagszuschläge') && !ff.t.includes('Samstag 25 %'));
  assert(ff.t.includes('Tarifoption Einzeltag') && ff.t.includes('Tarifoption Woche (vergünstigt)') && ff.t.includes('2.125,00 € netto für je 5 abrechenbare Einsatztage') && !ff.t.includes('2.250'), 'Fernverkehr-Tarifoptionen');
  assert(wo.t.includes('1.645,00 €') && !wo.t.includes('1.745'));
  // Fernverkehr: Übernachtung im Führerhaus/LKW, kein Widerspruch, keine Hotelkosten.
  assert(ff.t.includes('regelmäßige wöchentliche Ruhezeit (mind. 45 Std.) darf nicht im Fahrzeug') && ff.t.includes('keine Hotelkosten automatisch') && !ff.t.includes('Keine Übernachtung erforderlich') && !/Hotelbudget/.test(ff.t), 'Fernverkehr-Unterkunft');
  assert(ff.t.includes('2.125,00 €') && ff.t.includes('403,75 € / 2.528,75 €') && ff.t.includes('Berechnungsgrundlage: 5 abrechenbare Einsatztage') && !ff.t.includes('zählt jeden Kalendertag'), 'Fernverkehr Mo–Fr');
  const ffwe = await kundenmail('1c2', 'Eingangsbestätigung – Fernverkehr mit Wochenende (nur Mo–Fr berechnet)', 'fernfahrer', 'LKW CE', true, { unterkunftOption: 'keine', zeitraumMitRuhetagen: true }, '2026-11-16', '2026-11-23');
  assert(ffwe.t.includes('Summe netto') && ffwe.t.includes('2.575,00') && ffwe.t.includes('6 abrechenbare Einsatztage im angefragten Zeitraum von 8 Kalendertagen') && !ffwe.t.includes('3.475,00') && !ffwe.t.includes('deshalb nennen wir noch keinen Gesamtbetrag') && ffwe.t.includes('2.125,00 €') && ffwe.t.includes('450,00 €'), 'Fernverkehr mit Wochenende: nur Mo–Fr berechnet');
  // CE Tag vs. CE Woche: jeweils nur der gewählte Tarif.
  assert(ce.t.includes('349,00 €') && !ce.t.includes('1.645'), 'CE Tag zeigt keinen Wochenpreis');
  assert(wo.t.includes('1.645,00 €') && !wo.t.includes('349,00 € netto je tatsächlichem Einsatztag'), 'CE Woche zeigt keinen Tagespreis');
  const bm = await kundenmail('1d', 'Eingangsbestätigung – Baumaschinenführer/Spezialfahrzeuge, Hotelbudget 75 €', 'baumaschine', 'Baumaschinenführer', false, { unterkunftOption: 'fahrer_organisiert', unterkunftObergrenze: 75 });
  assert(bm.t.includes('489,00 € netto je tatsächlichem Einsatztag') && bm.t.includes('75,00 €') && !bm.t.includes('90,00') && bm.t.includes('2.445,00 €') && bm.t.includes('464,55 € / 2.909,55 €'));
  const ue = await kundenmail('1e', 'Eingangsbestätigung – LKW-Überführung', 'ueberfuehrung', 'LKW-Überführung', false);
  for (const m of [ce, cesa, wo, ff, ffwe, bm, ue]) {
    assert(!INTERN.test(m.t), `intern: ${m.t.match(INTERN)?.[0]}`);
    assert(!LANG.test(m.t), `lang: ${m.t.match(LANG)?.[0]}`);
    assert(m.t.includes(ANFRAGE_EINGANG_TEXT) && m.t.includes(ANFRAGE_NAECHSTER_SCHRITT) && !/(?<![Uu]n)verbindliche Anfrage/.test(m.t) && m.t.includes('Vermittlungsbedingungen'));
    assert(!/Annahme durch einen Fahrer|Fahrer (hat )?(angenommen|abgelehnt)|Interessenanfrage|Kandidaten|Verfügbarkeitsprüfung/.test(m.t));
    assert(m.t.length < (m === ff || m === ffwe ? 3500 : 3100), `zu lang: ${m.t.length}`);
  }
});

Deno.test('Kunden-Einsatzbestätigung: verbindliche Zuweisung, Fahrerdaten, Kundenpreis, keine internen Annahmen', () => {
  for (const [nr, t, label] of [['2a', 'fernfahrer', 'Fernfahrer'], ['2b', 'lkw_ce', 'LKW CE Tag']]) {
    const m = buildCustomerAssignmentNotice({ job: job(t), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', driverEmail: 'fahrer@example.invalid', zeitraum: '16.11.2026 – 20.11.2026', einsatzort: 'TEST-Ort 12345 Musterstadt' });
    mails.push({ nr, titel: `Einsatzbestätigung an Auftraggeber – ${label}`, empfaenger: 'Auftraggeber', ausloeser: 'Verwaltung → Fahrer verbindlich zuteilen → Einsatzbestätigung an Kunden', betreff: m.subject, html: m.html });
    const x = text(m.html);
    assert(m.subject.startsWith(EINSATZBESTAETIGUNG_TITEL) && x.includes(EINSATZBESTAETIGUNG_STATUS_TEXT));
    assert(x.includes('Fahrerexpress hat') && x.includes('verbindlich zugewiesen') && x.includes('vereinbarten Konditionen'));
    assert(!/gilt die Zuteilung als bestätigt|ohne .*Widerspruch/.test(x), 'Schweigen als Bestätigung');
    assert(!/Annahme durch einen Fahrer|Fahrer (hat )?(angenommen|abgelehnt)|Interessenanfrage|Kandidaten|Einsatzbereitschaft/.test(x), 'keine internen Fahrerinformationen');
    assert(!INTERN.test(x) && !LANG.test(x) && x.includes('TEST Max Mustermann') && x.includes(t === 'fernfahrer' ? '450,00 €' : '349,00 €'));
    assert(x.includes(FAHRTKOSTEN_TEXT) && x.includes(UNTERKUNFTSHINWEIS), 'Fahrtkosten- und Unterkunftshinweis in HTML');
    assert(m.text.includes(FAHRTKOSTEN_TEXT) && m.text.includes(UNTERKUNFTSHINWEIS), 'Fahrtkosten- und Unterkunftshinweis in Textversion');
    assert(!x.includes('Bei der Buchung gewählte Unterkunftsoption:'), 'ohne gespeicherte Option keine erfundene Optionsauswahl');
    if (t === 'fernfahrer') {
      // Bestandsauftrag (vor der Preisumstellung) behält seinen gebuchten Wochenpreis; neue Aufträge nennen 2.125,00 €.
      assert(x.includes('vergünstigt 2.121,06 €') && !x.includes('2.125,00'), 'Einsatzbestätigung Bestandsauftrag nennt gebuchten Wochenpreis');
      const neu = text(buildCustomerAssignmentNotice({ job: job(t, { created_at: '2026-12-11T08:00:00Z' }), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', zeitraum: '16.11.2026 – 20.11.2026', einsatzort: 'TEST-Ort' }).html);
      assert(neu.includes('vergünstigt 2.125,00 €') && !neu.includes('2.121,06'), 'Einsatzbestätigung neuer Auftrag nennt neuen Wochenpreis');
    }
    assert(!x.includes('9.999'));
  }
});

Deno.test('Fahrtkosten-/Unterkunftshinweis nur in der Zuweisungsmail; gespeicherte Option ohne erfundene Zusage', async () => {
  const formular = await kundenmail('1d2', 'Eingangsbestätigung – gespeicherte Unterkunftsoption, ohne Zuweisungshinweise', 'baumaschine', 'Baumaschinenführer', false, { unterkunftOption: 'fahrer_organisiert', unterkunftObergrenze: 75 });
  assert(!formular.t.includes(FAHRTKOSTEN_TEXT) && !formular.t.includes(UNTERKUNFTSHINWEIS), 'Formular-Buchungsbestätigung bleibt ohne die neuen Zuweisungstexte');
  assert(formular.t.includes('Unterkunft: Unterkunft wird vom Fahrer organisiert.') && formular.t.includes('75,00 €'), 'bisherige Optionszeile der Formularmail bleibt erhalten');

  const faelle = [
    ['gestellt', 'Unterkunft wird vom Auftraggeber gestellt und bezahlt.'],
    ['fahrer_organisiert', 'Unterkunft wird vom Fahrer organisiert. Der Auftraggeber übernimmt die Kosten bis zu einer vorher vereinbarten Obergrenze. Hotelbudget je erforderlicher Übernachtung (€ netto): 75,00 €'],
    ['keine', 'Keine Übernachtung erforderlich.'],
  ] as const;
  for (const [option, erwartet] of faelle) {
    const m = buildCustomerAssignmentNotice({ job: job('lkw_ce', { unterkunft_option: option, unterkunft_obergrenze: option === 'fahrer_organisiert' ? 75 : null }), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', zeitraum: '16.11.2026 – 20.11.2026', einsatzort: 'TEST-Ort 12345 Musterstadt' });
    const x = text(m.html);
    assert(x.includes(FAHRTKOSTEN_TEXT) && x.includes(UNTERKUNFTSHINWEIS), `${option}: Pflichthinweise fehlen`);
    assert(x.includes(`Bei der Buchung gewählte Unterkunftsoption: ${erwartet}`), `${option}: gespeicherte Option nicht korrekt wiedergegeben`);
    assert(m.text.includes(`Bei der Buchung gewählte Unterkunftsoption: ${erwartet}`), `${option}: Textversion weicht ab`);
  }

  // Tarifabhängig: 489-€-Tarife mit gespeicherter Regelung „gestellt“ nennen die Hotelpflicht des Auftraggebers statt einer „gewählten Option“.
  const HOTEL_489 = 'Hinweis zur Unterkunft: Bei allen Einsätzen zum Tagessatz von 489,00 € netto (Baumaschinenführer / Mischmeister / Spezialfahrzeuge sowie Event- und Tourneeeinsätze) stellt und bezahlt der Auftraggeber die erforderliche Hotelunterkunft.';
  const notiz = (t: string, o: Record<string, unknown> = {}) => buildCustomerAssignmentNotice({ job: job(t, o), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', zeitraum: '16.11.2026 – 20.11.2026', einsatzort: 'TEST-Ort 12345 Musterstadt' });
  for (const t of ['event', 'baumaschine']) {
    const m = notiz(t, { unterkunft_option: 'gestellt' });
    for (const x of [text(m.html), m.text]) {
      assert(x.includes(HOTEL_489) && !x.includes('gewählten Option') && !x.includes('Bei der Buchung gewählte Unterkunftsoption:'), `${t}: Hotel durch Auftraggeber ohne Optionsverweis`);
      assert(x.includes(FAHRTKOSTEN_TEXT) && !INTERN.test(x), `${t}: Fahrtkosten bleiben, keine internen Angaben`);
    }
  }
  // Bestandsschutz: ältere Baumaschinen-Anfrage mit anderer oder ohne gespeicherte Option behält den allgemeinen Hinweis.
  for (const o of [{ unterkunft_option: 'fahrer_organisiert', unterkunft_obergrenze: 75 }, { unterkunft_option: 'keine' }, {}]) {
    const x = text(notiz('baumaschine', o).html);
    assert(x.includes(UNTERKUNFTSHINWEIS) && !x.includes(HOTEL_489), 'Altbestand Baumaschine: allgemeiner Hinweis unverändert');
  }
  // Fernfahrer: Führerhaus-/Hotelregel nur mit der vom Auftraggeber bestätigten Fassung, sonst unverändert.
  const FF = 'ist grundsätzlich die Übernachtung im Führerhaus vorgesehen';
  const FF_HOTEL = 'insbesondere für die regelmäßige wöchentliche Ruhezeit von mindestens 45 Stunden, bezahlt der Auftraggeber die Kosten';
  const neu = notiz('fernfahrer', { customer_terms_text: CUSTOMER_TERMS_TEXT });
  for (const x of [text(neu.html), neu.text]) assert(x.includes(FF) && x.includes(FF_HOTEL) && !x.includes('gewählten Option'), 'Fernfahrer neu: Führerhaus und zwingendes Hotel durch Auftraggeber');
  for (const o of [{}, { customer_terms_text: 'Vermittlungsbedingungen für Auftraggeber (frühere Fassung)' }]) {
    const x = text(notiz('fernfahrer', o).html);
    assert(x.includes(UNTERKUNFTSHINWEIS) && !x.includes(FF_HOTEL), 'Fernfahrer-Altauftrag: keine nachträgliche Hotelregel');
  }
  assert(text(notiz('lkw_ce', { unterkunft_option: 'gestellt', customer_terms_text: CUSTOMER_TERMS_TEXT }).html).includes(UNTERKUNFTSHINWEIS), 'CE unverändert');

  for (const gespeicherteOption of [undefined, 'unbekannt']) {
    const m = buildCustomerAssignmentNotice({ job: job('lkw_ce_woche', { unterkunft_option: gespeicherteOption }), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', zeitraum: '16.11.2026 – 20.11.2026', einsatzort: 'TEST-Ort 12345 Musterstadt' });
    const x = text(m.html);
    assert(x.includes(FAHRTKOSTEN_TEXT) && x.includes(UNTERKUNFTSHINWEIS), 'allgemeiner Hinweis auch ohne konkrete Option');
    assert(!x.includes('Bei der Buchung gewählte Unterkunftsoption:') && !x.includes('Unterkunft wird vom') && !x.includes('Keine Übernachtung erforderlich.'), 'fehlende/unbekannte Option erzeugt keine Unterkunftszusage');
  }
});

Deno.test('Kunden-Zuteilungsmitteilung ohne gespeicherte Einsatzanschrift: keine erfundene Adresse', () => {
  const m = buildCustomerAssignmentNotice({ job: job('lkw_ce', { einsatzort: null }), driverName: 'TEST Max Mustermann', driverPhone: '+49 000 FAHRER', zeitraum: '16.11.2026', einsatzort: '—' });
  mails.push({ nr: '2c', titel: 'Zuteilungsmitteilung an Auftraggeber – Einsatzanschrift nicht erfasst', empfaenger: 'Auftraggeber', ausloeser: 'Verwaltung → Fahrer zuteilen → Kunde informieren', betreff: m.subject, html: m.html });
  assert(text(m.html).includes('Einsatzort: Nicht erfasst – wird vor Einsatz mit Ihnen abgestimmt'));
});

Deno.test('No-Show-Mitteilung: an Auftraggeber, ohne Betrag und ohne leere Platzhalter', async () => {
  const html = await renderAsync(React.createElement(NoShowNotice, { customerName: KUNDE.customer_name, company: KUNDE.company, einsatzort: 'TEST-Ort 12345 Musterstadt', zeitraum: '16.11.2026', fahrzeugtyp: 'LKW CE' }));
  mails.push({ nr: '3', titel: 'No-Show-Mitteilung an Auftraggeber', empfaenger: 'Auftraggeber (Kopie Verwaltung)', ausloeser: 'Verwaltung → No-Show melden', betreff: 'Fahrer nicht erschienen – TEST-Ort 12345 Musterstadt (16.11.2026)', html });
  const x = text(html);
  assert(!x.includes('€') && !x.includes('()') && !INTERN.test(x) && x.includes('Guten Tag TEST Erika Beispiel'));
});

Deno.test('Fahrer-Angebot und Annahmebestätigung: einziger Preis = Nettovergütung nach Provision', () => {
  const variants: [string, string, any, any][] = [
    ['4a', 'Fahrerangebot – Fernverkehr Mo–Fr (verbindlich)', job('fernfahrer'), asg()],
    ['4b', 'Fahrerangebot – CE Tag, vereinbarter Fahrersatz 300 € (verbindlich)', job('lkw_ce'), asg({ rate_value: 300 })],
    ['4c', 'Fahrerangebot – Baumaschine, vereinbarter Fahrersatz 420 € (25 %, verbindlich)', job('baumaschine'), asg({ rate_value: 420, end_date: '2026-11-17T00:00:00Z' })],
    ['4d', 'Fahrerangebot – Fernverkehr 8 vereinbarte Tage inkl. Wochenende (verbindlich)', job('fernfahrer'), asg({ end_date: '2026-11-23T00:00:00Z' })],
    ['4e', 'Verwaltungssperre – Fernverkehr ohne vereinbarten Fahrersatz', job('fernfahrer'), asg({ rate_value: null })],
    ['4f', 'Verwaltungssperre – Einsatzort nicht erfasst', job('lkw_ce', { einsatzort: null }), asg({ rate_value: 300 })],
  ];
  const expected: Record<string, string> = { '4a': '1.800,00 €', '4b': '1.200,00 €', '4c': '630,00 €', '4d': '2.880,00 €' };
  for (const [nr, titel, j, a] of variants) {
    a.admin_note = agreementNote('TEST', { rate: Number(a.rate_value), unit: a.rate_type, units: nr === '4c' ? 2 : nr === '4d' ? 8 : 5, place: j.einsatzort ?? '', remunerationConfirmed: true, placeConfirmed: true });
    const issues = [...agreementErrors(j, a), ...buildDriverOfferView(j, a).missing];
    if (issues.length) {
      mails.push({ nr, titel: nr === '4e' ? 'ADMIN-VALIDIERUNGSFEHLER – fehlender Fahrerhonorarsatz (keine Fahrer-Mail)' : 'ADMIN-VALIDIERUNGSFEHLER – fehlender Einsatzort (keine Fahrer-Mail)', empfaenger: 'Nur Verwaltung (Fehlerhinweis im Zuteilungsdialog) – KEINE E-Mail an den Fahrer', ausloeser: 'Verwaltung → Zuteilen: Schaltfläche gesperrt; Server antwortet 422 ohne Versand', betreff: 'Keine E-Mail · kein Annahmelink · keine unverbindliche Anfrage', html: `<h2>ADMIN-VALIDIERUNGSFEHLER – Versand gesperrt</h2><ul>${issues.map((i) => `<li>${i}</li>`).join('')}</ul><p>Kein Ersatzangebot, keine Fahrer-Mail, kein persönlicher Link. Bestehende Angebote bleiben unverändert.</p>` });
      assert(nr === '4e' || nr === '4f', `${nr}: unerwartete Sperre ${issues}`);
      continue;
    }
    assert(nr !== '4e' && nr !== '4f', `${nr}: unvollständiges Angebot nicht gesperrt`);
    const s = createOfferSnapshot(j, a);
    const binding = s.binding_allowed === true;
    const zr = nr === '4d' ? '16.11.2026 – 23.11.2026' : nr === '4c' ? '16.11.2026 – 17.11.2026' : '16.11.2026 – 20.11.2026';
    const lines = shortOfferLines((s.job_lines ?? []), binding, zr);
    const fa = lines.find(([k]) => k === 'Fahrzeugart')?.[1];
    assert(fa === j.fahrzeugtyp, `${nr}: Fahrzeugart ${fa}`);
    if (nr === '4c') assert(fa === 'Baumaschinenführer' && !lines.some(([, v]) => /Sattelzug|Fernverkehr/.test(v)), '4c: falsche Tätigkeit');
    assert(binding && lines.some(([k]) => k === 'Einsatzort / Treffpunkt (vom Auftraggeber bestätigt)') && !lines.some(([k, v]) => /nicht bestätigt|Nicht erfasst/.test(k + v)), `${nr}: Einsatzort nicht bestätigt`);
    const button = '<p><a href="https://www.kraftfahrer-mieten.com/fahrer-antwort-bestaetigen?action=accept&token=TEST-TOKEN" style="display:inline-block;padding:12px 20px;background:#16a34a;color:#fff;font-weight:700;border-radius:6px;text-decoration:none;">Auftrag verbindlich annehmen</a></p><p style="font-size:13px;">Die vollständigen Vertragsbedingungen werden auf Ihrer persönlichen Bestätigungsseite vor der verbindlichen Annahme angezeigt.</p>';
    const contacts = lines.filter(([label]) => ['Auftraggeber / Firma', 'Ansprechpartner', 'Telefon'].includes(label));
    const html = wrapDriverEmailHtml(`<h2>VERBINDLICHES AUFTRAGSANGEBOT</h2><p>Hallo TEST Max Mustermann,<br/>Sie wurden für folgenden Einsatz ausgewählt:</p>${renderDriverCompensationBox(s.job_lines ?? [], binding, true)}<p><strong>Bitte prüfen Sie jetzt die vollständigen Einsatzdaten und Vertragsbedingungen.</strong></p>${button}${renderShortOffer(contacts)}`, { subject: 'x', previewText: 'x', showUnsubscribe: false });
    mails.push({ nr, titel, empfaenger: 'Fahrer (Kopie Verwaltung)', ausloeser: 'Verwaltung → Zuteilen → Zuweisen & Bestätigung senden', betreff: `Auftragsangebot – ${j.fahrzeugtyp} – ${j.einsatzort ?? 'Einsatzort nicht erfasst'} am …`, html });
    const x = text(html).replace(NET_LABEL, '');
    const euros = x.match(/[\d.]+,\d{2} €/g) ?? [];
    const cents = (v: string) => Math.round(Number(v.replace(/[^\d,]/g, '').replace(',', '.')) * 100);
    const n = euros.length;
    assert(n >= 1 && euros[0] === expected[nr] && euros.filter((e) => e === expected[nr]).length === 1, `${nr}: Nettohonorar genau einmal – ${euros}`);
    assert(!/Netto-Auftragswert|Fahrerexpress-Anteil|Netto-Fahreranteil|Provision|\d+ %/.test(x), `${nr}: Aufschlüsselung in der Mail`);
    assert(!/450,00|349,00|489,00|300,00|420,00|1\.645|2\.121|9\.999|Kundentarif|vor Provision/.test(x), `${nr}: interner Wert sichtbar`);
    if (nr === '4a') {
      const c = confirmationHtml('TEST Max Mustermann', '16.11.2026, 08:00:00', shortOfferLines(s.job_lines ?? [], false, 'x'), 'TEST-HASH', s.job_lines ?? []);
      mails.push({ nr: '5', titel: 'Annahmebestätigung an Fahrer (mit PDF-Anhang)', empfaenger: 'Fahrer (Kopie Verwaltung)', ausloeser: 'Fahrer bestätigt auf der Bestätigungsseite', betreff: 'Annahmebestätigung – verbindliche Auftragsannahme – TEST-Ort 12345 Musterstadt', html: c });
      const cx = text(c);
      assert(!/Provision|Fahrerexpress-Anteil|Netto-Fahreranteil|Netto-Auftragswert|\d+ %/.test(cx) && !cx.includes(NET_LABEL) && cx.split(expected[nr]).length - 1 === 1, '5: Nettohonorar genau einmal, keine Aufschlüsselung');
      for (const once of ['Einsatzzeitraum', 'Fahrzeugart', 'Einsatzort / Treffpunkt']) assert(cx.split(once).length - 1 === 1, `5: ${once} doppelt`);
      assert(!cx.includes('Aufgabe:') && cx.includes('Tätigkeit:') && cx.includes('Ansprechpartner'), '5: Einsatzdaten/Kontakt');
      assert(cx.includes(expected[nr]) && cx.includes('voraussichtliches Nettohonorar für den geplanten Gesamteinsatz') && cx.includes('Berechnungsgrundlage') && cx.includes('geplante') && cx.includes('Hinweis zur Vergütung:'), '5: Prognose fehlt');
      assert(c.includes('driver-compensation-forecast-note') && c.includes('TEST-HASH') && c.includes('beigefügten PDF') && c.includes('#0d2340'), '5: Hülle/Fingerabdruck');
    }
  }
});

Deno.test('Kunden-Zuteilungsmitteilung: CE Tag und CE Woche zeigen nur den gewählten Kundentarif', () => {
  const tag = text(buildCustomerAssignmentNotice({ job: job('lkw_ce'), driverName: 'TEST Max', driverPhone: '+49 000', zeitraum: 'x', einsatzort: 'TEST' }).html);
  const woche = text(buildCustomerAssignmentNotice({ job: job('lkw_ce_woche'), driverName: 'TEST Max', driverPhone: '+49 000', zeitraum: 'x', einsatzort: 'TEST' }).html);
  assert(tag.includes('349,00 €') && !tag.includes('1.645'));
  assert(woche.includes('1.645,00 €') && !woche.includes('349,00 €'));
});

Deno.test('Fahrer-Endbetrag stammt nur aus dem manuell eingegebenen Fahrersatz, nie aus dem Kundenpreis', () => {
  const net = (j: any, a: any): string[] => {
    const s = createOfferSnapshot(j, a);
    return (shortOfferLines((s.job_lines ?? []), s.binding_allowed === true, 'x').map(([, v]) => v).join(' ').match(/[\d.]+,\d{2} €/g) ?? []);
  };
  // Gleicher Fahrersatz, völlig andere Kundenkalkulation → identischer Fahrerbetrag.
  const a1 = net(job('fernfahrer', { kosten_uebersicht: { netto: 2125 } }), asg());
  const a2 = net(job('fernfahrer', { kosten_uebersicht: { netto: 99999 } }), asg());
  assert(a1.length === 1 && a1[0] === '1.800,00 €' && a2[0] === '1.800,00 €', `${a1} / ${a2}`);
  // Kundenwochenpreis 2.125,00 € ergibt KEINEN abgeleiteten Fahrerbetrag (2.125,00 × 0,8 = 1.696,85 €).
  assert(!a1.includes('1.696,85 €'));
  // Manuell geänderter Fahrersatz (400 €) bestimmt den Betrag: 400 × 5 × 0,8 = 1.600,00 €.
  const m = net(job('fernfahrer'), asg({ rate_value: 400 }));
  assert(m.length === 1 && m[0] === '1.600,00 €', `${m}`);
  // CE-Woche-Kundenpreis 1.645 € wird nicht zum Fahrerbetrag (1.645 × 0,8 = 1.316,00 €).
  const w = net(job('lkw_ce_woche', { kosten_uebersicht: { netto: 1645 } }), asg({ rate_type: 'weekly', rate_value: 1500 }));
  assert(!w.includes('1.316,00 €'), `${w}`);
});

Deno.test('Kopplungsprüfung: Fahrerbetrag = Fahrersatz × Einheiten × (1 − Provision), unabhängig von Kundentarif/Kundenkalkulation', () => {
  const cases: [string, number, number, number][] = [['lkw_ce', 0.8, 5, 20], ['fernfahrer', 0.8, 5, 20], ['baumaschine', 0.75, 2, 25], ['event', 0.75, 2, 25]];
  for (const [tarif, , tage, pct] of cases) for (const rate of [1, 299.5, 349, 377.77, 489, 612]) {
    const end = tage === 5 ? '2026-11-20T00:00:00Z' : '2026-11-17T00:00:00Z';
    const outs = [{ netto: 1 }, { netto: 99999, positionen: [{ label: 'x', betrag: 99999 }] }].map((k) => {
      const s = createOfferSnapshot(job(tarif, { kosten_uebersicht: k, tarif_netto: 12345 }), asg({ rate_value: rate, end_date: end }));
      return { b: s.binding_allowed, net: shortOfferLines((s.job_lines ?? []), true, 'x').find(([k2]) => k2.startsWith('Ihre Nettovergütung'))?.[1] };
    });
    // Fahreranteil zuerst centgenau gerundet, Fahrerexpress-Anteil = Rest (Summe stimmt immer).
    const exp = Math.round(Math.round(rate * 100 * tage) * (100 - pct) / 100);
    const want = `${(exp / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
    assert(outs[0].b === true && outs[0].net === want && outs[1].net === want, `${tarif} ${rate}: ${outs[0].net} / ${outs[1].net} ≠ ${want}`);
  }
});

Deno.test('Stornierung an Fahrer: freigegebene Kurztexte', () => {
  const d = { id: 'T', vorname: 'TEST Max', nachname: 'Mustermann', email: 'fahrer@example.invalid', status: 'approved', is_blocked: false, is_inactive: false, email_opt_out: false } as any;
  for (const [nr, assigned] of [['6a', true], ['6b', false]] as const) {
    const m = cancellationMail(d, { einsatzort: 'TEST-Ort', zeitraum: '16.11.2026 – 20.11.2026' }, assigned);
    mails.push({ nr, titel: assigned ? 'Stornierung an zugeteilten Fahrer' : 'Stornierung an informierte Fahrer', empfaenger: 'Fahrer', ausloeser: 'Verwaltung → Auftrag stornieren', betreff: m.subject, html: m.html });
    assert(!text(m.html).includes('€'));
  }
});

Deno.test({ name: 'Kurzübersicht schreiben (nur mit OVERVIEW_OUT)', ignore: !Deno.env.get('OVERVIEW_OUT'), fn: async () => {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const body = mails.sort((a, b) => a.nr.localeCompare(b.nr, 'de', { numeric: true })).map((m) => `<section><h2>${esc(m.nr)}. ${esc(m.titel)}</h2><p class="meta"><b>Empfänger:</b> ${esc(m.empfaenger)} · <b>Auslöser:</b> ${esc(m.ausloeser)}<br/><b>Betreff:</b> ${esc(m.betreff)}</p><iframe srcdoc="${m.html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe></section>`).join('');
  await Deno.writeTextFile((Deno.env.get('OVERVIEW_OUT') ?? ''), `<!doctype html><html lang="de"><meta charset="utf-8"><title>Fahrerexpress – Kurzübersicht operative E-Mails</title><style>@page{size:A4;margin:12mm}body{font:10pt Arial,sans-serif;color:#182b3b}section{break-before:page;break-inside:avoid}h2{font-size:14pt;margin:0 0 6px}.meta{background:#edf2f5;padding:8px;border-left:4px solid #276176}iframe{width:100%;height:900px;border:1px solid #cbd5df}</style><body><h1>Fahrerexpress – Kurzübersicht operative E-Mails</h1><p>Prüfexemplar · TEST-Daten · nicht versendet · Stand 10.11.2026 (aktualisiert). Alle Beispiele sind mit dem tatsächlichen Vorlagencode gerendert.</p><p><b>Regeln:</b> Kundenmails zeigen nur Kundenpreise (LKW CE 349 €/Tag bis 9 h · CE-Woche 1.645 € Mo–Fr · Fernfahrer Einzeltag 450 € je Fernverkehrs-Einsatztag oder vergünstigter Wochenpreis 2.125,00 € je 5 vergütete Einsatztage · CE-Woche und Fernverkehr-Woche bewusst günstiger als Einzeltage · Baumaschine/Spezial 489 €/Tag bis 8 h), nie Fahrerhonorar oder Provision. Fahrermails zeigen als einzigen Preis die Nettovergütung nach Provision. Weitere Konditionen über Links auf die Vermittlungsbedingungen bzw. die Bestätigungsseite.</p>${body}</body></html>`);
}});
