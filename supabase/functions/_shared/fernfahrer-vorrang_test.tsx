import { renderAsync } from './render-email.ts';
import * as React from 'npm:react@18.3.1';
import { CustomerBookingConfirmation, FERNVERKEHR_OHNE_GESAMTPREIS, fernverkehrZeitraumMitWochenende } from './email-templates/customer-booking-confirmation.tsx';
import { AdminBookingNotification } from './email-templates/admin-booking-notification.tsx';
import { resolveTarif } from './tarif-zuordnung.ts';
import { berechneKostenUebersicht, FERNFAHRER_PREIS_HINWEIS, FERNFAHRER_WOCHENENDRUHE_HINWEIS } from './kosten-uebersicht.ts';

const assert = (c: boolean, m: string) => { if (!c) throw new Error(m); };
const decode = (h: string) => h.replace(/<[^>]*>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

Deno.test('Datumszugriff bleibt bei leeren, einzelnen und mehreren Datumswerten unverändert', () => {
  assert(fernverkehrZeitraumMitWochenende('') === null, 'kein Datum');
  assert(fernverkehrZeitraumMitWochenende('16.11.2026') === false, 'ein Werktag');
  assert(fernverkehrZeitraumMitWochenende('21.11.2026') === true, 'ein Samstag');
  assert(fernverkehrZeitraumMitWochenende('16.11.2026 – 20.11.2026') === false, 'Mo–Fr');
  assert(fernverkehrZeitraumMitWochenende('16.11.2026 – 23.11.2026') === true, 'Wochenende');
  assert(fernverkehrZeitraumMitWochenende('23.11.2026 – 16.11.2026') === null, 'umgekehrt');
});

Deno.test('Server: CE-Wochenpreis + Fernverkehr wird Fernfahrer-Pauschale, 8 Tage mit rabattiertem Wochenpreis', () => {
  const tarif = resolveTarif({ kategorie: 'LKW CE Wochenpreis', maschinenbedienung: '', longDistance: true });
  assert(tarif.tarif === 'fernfahrer' && tarif.netto === 450, 'Fernfahrer-Vorrang fehlt');
  const k = berechneKostenUebersicht('fernfahrer', '2026-11-16', '2026-11-23', { wochenendarbeit: true });
  assert(k?.netto === 3471.06 && k?.brutto === 4130.56, `falsche Summe ${k?.netto}/${k?.brutto}`);
  assert(berechneKostenUebersicht('lkw_ce_woche', '2026-11-16', '2026-11-23', { wochenendarbeit: true })?.netto === 2933.75 && berechneKostenUebersicht('lkw_ce_woche', '2026-11-16', '2026-11-23')?.netto === 1974, 'Wochenpreis verändert');
});

Deno.test('Kunden-/Adminmail Fernfahrer: Preis-/Ruhetagshinweis, kein Zuschlags- oder Mehrstundenabschnitt', async () => {
  const tarif = resolveTarif({ kategorie: 'LKW CE Wochenpreis', maschinenbedienung: '', longDistance: true });
  // Altbestand: gespeicherte Vorkalkulation ohne Kalkulationsbasis (Kalendertage) bleibt wie bisher dargestellt.
  const { basis: _basis, ...kostenUebersicht } = berechneKostenUebersicht('fernfahrer', '2026-11-16', '2026-11-23', { wochenendarbeit: true })!;
  const common = { customerName: 'TEST', driverType: tarif.label, timeframe: 'Testzeitraum', message: 'Test', tarif, isFernfahrerTarif: true, kostenUebersicht };
  const customer = decode(await renderAsync(React.createElement(CustomerBookingConfirmation, { ...common, location: 'Testort' })));
  const admin = decode(await renderAsync(React.createElement(AdminBookingNotification, { ...common, address: 'Testort', email: 'test@example.invalid', phone: '000', billingModel: 'agency', jobId: 'test' })));
  assert(customer.includes('450,00 € netto je tatsächlichem Fernverkehrs-Einsatztag'), 'Kundenpreis fehlt');
  assert(customer.includes('Keine Samstags-, Sonntags- oder Feiertagszuschläge'), 'Zuschlagsausschluss fehlt');
  // Interne Adminmail: vollständige Vorkalkulation mit Ruhetagshinweis.
  assert(admin.includes(FERNFAHRER_WOCHENENDRUHE_HINWEIS), 'Ruhetagshinweis fehlt');
  assert(admin.includes('3.471,06 €') && admin.includes('4.130,56 €'), 'Summen fehlen');
  // Kundenmail: Ruhetage offen → kein aus Kalendertagen erfundener Gesamtbetrag.
  assert(customer.includes(FERNVERKEHR_OHNE_GESAMTPREIS) && !customer.includes('3.471,06 €'), 'Kundenmail darf ohne geklärte Ruhetage keinen Gesamtbetrag nennen');
  for (const text of [admin]) {
    assert(text.includes(FERNFAHRER_PREIS_HINWEIS), 'Preishinweis fehlt');
    assert(!text.includes('1.645'), 'Wochenpreis darf nicht erscheinen');
  }
  assert(!customer.includes('Wochenend- und Feiertagszuschläge'), 'Zuschlagsabschnitt darf nicht erscheinen');
  assert(!customer.includes('1.645'), 'CE-Wochenpreis darf nicht erscheinen');
  assert(!customer.includes('Einsatzzeit und Mehrstunden'), 'Mehrstundenabschnitt darf nicht erscheinen');
});

Deno.test('Neue Fernfahreranfrage Goslar 14.12.2026–08.01.2027: 18 Einsatztage = 7.713,18 € in Kunden- und Adminmail', async () => {
  const tarif = resolveTarif({ kategorie: 'LKW CE', maschinenbedienung: '', longDistance: true });
  const kostenUebersicht = berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI' })!;
  assert(kostenUebersicht.netto === 7713.18 && kostenUebersicht.basis?.einsatztage === 18 && kostenUebersicht.basis?.kalendertage === 26, 'Basis falsch');
  const common = { customerName: 'TEST', driverType: tarif.label, timeframe: '14.12.2026 bis 08.01.2027', message: 'Test', tarif, isFernfahrerTarif: true, kostenUebersicht };
  const customer = decode(await renderAsync(React.createElement(CustomerBookingConfirmation, { ...common, location: 'Testort', zeitraumMitRuhetagen: true })));
  const admin = decode(await renderAsync(React.createElement(AdminBookingNotification, { ...common, address: 'Testort', email: 'test@example.invalid', phone: '000', billingModel: 'agency', jobId: 'test' })));
  for (const text of [customer, admin]) {
    assert(text.includes('7.713,18 €') && text.includes('18 abrechenbare Einsatztage im angefragten Zeitraum von 26 Kalendertagen'), 'Einsatztage/Summe fehlen');
    assert(text.includes('Fr, 25.12.2026 (1. Weihnachtstag), Fr, 01.01.2027 (Neujahr)') && text.includes('Niedersachsen'), 'Feiertage/Bundesland fehlen');
    assert(!text.includes('11.055,30') && !text.includes('zählt jeden Kalendertag'), 'Kalendertage dürfen nicht berechnet werden');
  }
  assert(!customer.includes(FERNVERKEHR_OHNE_GESAMTPREIS), 'neue Anfrage nennt den Gesamtbetrag');
});
