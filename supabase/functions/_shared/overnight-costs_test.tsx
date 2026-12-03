import { renderAsync } from './render-email.ts';
import * as React from 'npm:react@18.3.1';
import { CustomerBookingConfirmation } from './email-templates/customer-booking-confirmation.tsx';
import { AdminBookingNotification } from './email-templates/admin-booking-notification.tsx';
import { OVERNIGHT_COSTS, overnightParagraphs } from './overnight-costs.ts';

const assert = (condition: boolean, message: string) => {
  if (!condition) throw new Error(message);
};

for (const key of ['lkw_ce', 'lkw_ce_woche', 'baumaschine', 'fernfahrer', 'ueberfuehrung', 'pruefung']) {
  Deno.test(`Anfragevorlagen: Übernachtungshinweis für ${key}`, async () => {
    const tarif = { tarif: key, label: key, netto: null, einheit: '', mehrstunde: null, needsReview: key === 'pruefung', reason: '' };
    const common = { customerName: 'TEST', driverType: key, timeframe: 'Testzeitraum', message: 'Testtätigkeit', tarif, isFernfahrerTarif: false };
    const customer = await renderAsync(React.createElement(CustomerBookingConfirmation, { ...common, location: 'Testort' }));
    const admin = await renderAsync(React.createElement(AdminBookingNotification, { ...common, address: 'Testort', email: 'test@example.invalid', phone: '000', billingModel: 'agency', jobId: 'test' }));
    // Kundenmail ist bewusst kurz: Übernachtungsregeln nur per Link; vollständiger Hinweis bleibt in der Adminmail.
    const ctext = customer.replace(/<[^>]*>/g, '');
    for (const paragraph of [...OVERNIGHT_COSTS.standard, ...OVERNIGHT_COSTS.fernfahrer]) assert(!ctext.includes(paragraph), `Kundenmail enthält langen Übernachtungstext für ${key}`);
    assert(ctext.includes('Vermittlungsbedingungen'), 'Link auf Vermittlungsbedingungen fehlt');
    for (const html of [admin]) {
      const text = html.replace(/<[^>]*>/g, '').replace(/<!--.*?-->/g, '');
      for (const paragraph of overnightParagraphs(key)) assert(text.includes(paragraph), `Absatz fehlt für ${key}: ${paragraph}`);
      const other = key === 'fernfahrer' ? OVERNIGHT_COSTS.standard : OVERNIGHT_COSTS.fernfahrer;
      for (const paragraph of other) assert(!text.includes(paragraph), `Falsche Tarifregel für ${key}`);
      assert(text.split(OVERNIGHT_COSTS.legal).length === 2, 'Gesetzlicher Hinweis muss genau einmal erscheinen');
    }
  });
}

Deno.test('Tarif hat Vorrang vor altem Fernfahrer-Flag', () => {
  for (const key of ['lkw_ce', 'lkw_ce_woche', 'ueberfuehrung', 'pruefung']) {
    assert(overnightParagraphs(key, true)[0] === OVERNIGHT_COSTS.standard[0], `Flag überschreibt ${key}`);
  }
  assert(overnightParagraphs('fernfahrer', false)[0] === OVERNIGHT_COSTS.fernfahrer[0], 'Fernfahrer-Key nicht erkannt');
  assert(overnightParagraphs(undefined, true)[0] === OVERNIGHT_COSTS.fernfahrer[0], 'Legacy-Rückfall fehlt');
});
for (const key of ['event']) {
  Deno.test('Anfragevorlagen: Event-Tourneetarif mit 60 € Mehrstunde, ohne Zuschlagsabschnitt, Hotel durch Auftraggeber', async () => {
    const tarif = { tarif: key, label: 'Event-Tourneepauschale', netto: 489, einheit: 'je Einsatztag bis 8 Stunden', mehrstunde: 60, needsReview: false, reason: '' };
    const common = { customerName: 'TEST', driverType: 'Baumaschinenführer / Mischmeister – Werbe- und Promotionfahrzeuge', selectedActivity: 'Werbe- und Promotionfahrzeuge', timeframe: 'Testzeitraum', message: 'Testtätigkeit', tarif, isFernfahrerTarif: false };
    const customer = (await renderAsync(React.createElement(CustomerBookingConfirmation, { ...common, location: 'Testort' }))).replace(/<[^>]*>/g, '');
    const admin = (await renderAsync(React.createElement(AdminBookingNotification, { ...common, address: 'Testort', email: 'test@example.invalid', phone: '000', billingModel: 'agency', jobId: 'test' }))).replace(/<[^>]*>/g, '');
    for (const text of [customer, admin]) {
      assert(text.includes(OVERNIGHT_COSTS.hotelAuftraggeber[0]), 'Hotelregel fehlt');
      assert(text.includes('489,00 € netto je vereinbartem tatsächlichem Einsatztag') || text.includes('je Einsatztag bis 8 Stunden'), 'Tarifzeile fehlt');
      assert(text.includes('60,00 € netto je angefangene'), 'Mehrstundensatz fehlt');
      assert(!text.includes('ohne zusätzliche Stundenabrechnung') && !text.includes('8-Stunden-Preisgrenze'), 'alter Pauschaltext');
      assert(!text.includes('\uFFFD'), 'Zeichensalat');
    }
    assert(!customer.includes('Wochenend- und Feiertagszuschläge'), 'Zuschlagsabschnitt darf nicht erscheinen');
    for (const verboten of ['Provision', 'provision', 'Vermittlungsanteil', '25 %', '20 %', 'Fahrervergütung']) assert(!customer.includes(verboten), `Kundenmail enthält ${verboten}`);
    assert(!customer.includes('Einsatzzeit und Mehrstunden'), 'Mehrstundenabschnitt darf nicht erscheinen');
    assert(customer.includes('Keine Samstags-, Sonntags- oder Feiertagszuschläge'), 'Zuschlagsausschluss fehlt');
  });
}
