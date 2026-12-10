// Original handler, all external dependencies replaced locally. No real sends/writes.
import { assertEquals, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { agreementNote } from '../_shared/offer-readiness.ts';
import { createOfferSnapshot } from '../_shared/binding-offer.ts';

for (const scenario of ['new', 'sent', 'accepted', 'error', 'no-id', 'snapshot-error', 'retry', 'retry-error', 'throw', 'expired', 'declined', 'missing-rate', 'missing-units', 'missing-place', 'unconfirmed-place', 'legacy-retry']) {
  Deno.test(`Fahrerangebot: isolierter Original-Versandablauf ${scenario}`, async () => {
    const sends: any[] = [], inserts: { table: string; value: any }[] = [];
    const start = new Date(Date.now() + 10 * 86400000).toISOString().slice(0,10);
    const end = new Date(Date.parse(start) + 86400000).toISOString().slice(0,10);
    const de = (d: string) => d.split('-').reverse().join('.');
    const job = { id: 'TEST-JOB', einsatzort: 'TEST Hafenstraße 12, Tor 3, 12345 Musterstadt', company: 'TEST GmbH', customer_name: 'TEST Kontakt', nachricht: 'Schubboden Scania', fahrzeugtyp: 'LKW CE', zeitraum: `${de(start)} bis ${de(end)}`, tarif_type: 'lkw_ce', tarif_netto: 349, tarif_unit: 'je Einsatztag bis 9 Stunden', tarif_mehrstunde_netto: 45, kosten_uebersicht: { netto: 698, positionen: [{ label: '2 Tage × 349 €', betrag: 698 }] }, unterkunft_option: 'keine' };
    const assignment: any = { id: 'TEST-ASSIGNMENT', job_id: job.id, driver_id: 'TEST-DRIVER', status: 'assigned', rate_type: 'daily', rate_value: 349, commission_pct: 20, start_date: `${start}T00:00:00Z`, end_date: `${end}T00:00:00Z`, times_entered: null, job_requests: job, fahrer_profile: { email: 'driver@example.invalid', vorname: 'TEST', nachname: 'Fahrer' } };
    assignment.admin_note = agreementNote('TEST', { rate: 349, unit: 'daily', units: scenario === 'missing-units' ? 0 : 2, place: job.einsatzort, remunerationConfirmed: true, placeConfirmed: scenario !== 'unconfirmed-place' });
    if (scenario === 'missing-rate') assignment.rate_value = 0;
    if (scenario === 'missing-place') job.einsatzort = '';
    const oldSnapshot = createOfferSnapshot({ ...job, company: 'FROZEN COMPANY' }, assignment);
    if (scenario === 'legacy-retry') oldSnapshot.assignment.admin_note = '';
    const oldInvite = { id: 'OLD-INVITE', token: 'UNCHANGED-TOKEN', status: scenario === 'declined' ? 'declined' : 'pending', created_at: '2026-10-30T12:00:00Z', token_expires_at: new Date(Date.now() + (scenario === 'expired' ? -1 : 1) * 86400000).toISOString(), offer_snapshot: oldSnapshot };
    const fakeClient = { from(table: string) {
      const q = { select() { return q; }, eq() { return q; }, order() { return q; }, not() { return q; }, gte() { return q; },
        maybeSingle() { return Promise.resolve({ data: table === 'job_assignments' ? assignment : scenario === 'accepted' ? { id: 'TEST-ACCEPTANCE' } : null, error: null }); },
        limit() { return Promise.resolve({ data: table === 'assignment_invites' && ['sent','retry','retry-error','expired','declined','legacy-retry'].includes(scenario) ? [oldInvite] : table === 'email_log' && scenario === 'sent' ? [{ id: 'SUCCESS' }] : [], error: null }); },
        insert(value: any) { inserts.push({ table,value }); return Promise.resolve({ error: table === 'assignment_invites' && scenario === 'snapshot-error' ? { message: 'TEST snapshot error' } : null }); },
      }; return q;
    } };
    const key = '__bindingOfferMocks';
    Reflect.set(globalThis, key, {
      env: { get: () => 'TEST-NOT-SECRET' },
      verifyAdminAuth: async () => ({ success: true, user: { email: 'admin@example.invalid' }, supabase: fakeClient }),
      createCorsHeaders: () => ({}), handleCorsPreflightRequest: () => new Response(),
      createErrorResponse: (message: string, status: number) => new Response(JSON.stringify({ message }), { status }),
      logAdminAction: async () => {},
      Resend: class { fetchRequest(_path: string, options: any) { return this.emails.send(JSON.parse(options.body)); } headers = new Headers(); emails = { send(payload: any) { sends.push(payload); if (scenario === 'throw') throw new Error('TEST network failure'); return Promise.resolve(['error','retry-error'].includes(scenario) ? { error: { message: 'TEST failure' }, data: null } : scenario === 'no-id' ? { error: null, data: {} } : { error: null, data: { id: 'TEST-MAIL' } }); } }; },
    });
    try {
      const original = await Deno.readTextFile(new URL('./index.ts', import.meta.url));
      const source = original.replace(/^import \{ serve \}.*$/m, '')
        .replace(/^import \{ Resend \}.*$/m, `const { Resend } = globalThis.${key};`)
        .replace(/import \{\s*verifyAdminAuth,[\s\S]*?from "\.\.\/_shared\/admin-auth.ts";/, `const { verifyAdminAuth, createCorsHeaders, handleCorsPreflightRequest, createErrorResponse, logAdminAction } = globalThis.${key};`)
        .replace(/from (['"])(\.\.?\/[^'"]+)\1/g, (_m,_q,p) => `from '${new URL(p,import.meta.url).href}'`)
        .replaceAll('Deno.env', `globalThis.${key}.env`)
        .replace('serve(async (req) => {','export const handler = async (req: Request) => {').replace(/\}\);\s*$/, '};');
      const { handler } = await import(`data:application/typescript;base64,${btoa(unescape(encodeURIComponent(source)))}#${scenario}`);
      const response = await handler(new Request('https://test.invalid', { method:'POST', body:JSON.stringify({ assignment_id: assignment.id }) }));
      const responseText = await response.text();
      if (['missing-rate','missing-units','missing-place','unconfirmed-place','legacy-retry'].includes(scenario)) assert(responseText.includes('Versand gesperrt'));
      assertEquals(response.status, ['missing-rate','missing-units','missing-place','unconfirmed-place','legacy-retry'].includes(scenario) ? 422 : scenario === 'expired' ? 400 : ['error','no-id','snapshot-error','retry-error','throw'].includes(scenario) ? 500 : 200);
      assertEquals(sends.length, ['sent','accepted','snapshot-error','expired','declined','missing-rate','missing-units','missing-place','unconfirmed-place','legacy-retry'].includes(scenario) ? 0 : 1);
      assertEquals(inserts.filter(i => i.table === 'assignment_invites').length, ['sent','accepted','retry','retry-error','expired','declined','missing-rate','missing-units','missing-place','unconfirmed-place','legacy-retry'].includes(scenario) ? 0 : 1);
      if (sends.length) {
        assertEquals(sends[0].to, ['driver@example.invalid']);
        assertEquals(sends[0].attachments.map((a: any) => a.filename), ['Fahrerexpress-Leistungsbericht.pdf']);
        assert(atob(sends[0].attachments[0].content).startsWith('%PDF-'));
        const snapshot = inserts.find(i => i.table === 'assignment_invites')?.value.offer_snapshot;
        if (scenario.startsWith('retry')) {
          assert(sends[0].html.includes('UNCHANGED-TOKEN'));
          assert(sends[0].html.includes('FROZEN COMPANY'));
          assertEquals(oldInvite.offer_snapshot, oldSnapshot);
        } else assertEquals(snapshot.job_lines, createOfferSnapshot(job, assignment).job_lines);
        assert(sends[0].html.includes('data-testid="driver-compensation-box"'));
        assert(sends[0].html.includes('Ihre Vergütung für diesen Auftrag'));
        assert(sends[0].html.includes('558,40'));
        assert(sends[0].html.includes('279,20'));
        assert(sends[0].html.includes('voraussichtliches Nettohonorar für den geplanten Gesamteinsatz'));
        assert(sends[0].html.includes('Berechnungsgrundlage:</strong> 2 geplante Einsatztage'));
        assert(sends[0].html.includes('Hinweis zur Vergütung:</strong> Der ausgewiesene Gesamtbetrag ist eine Prognose'));
        assert(!sends[0].html.includes('netto für den Gesamteinsatz'));
        assert(!sends[0].html.includes('Abrechnung:</strong> 2 vergütete Einsatztage'));
        assert(sends[0].html.includes('Bitte prüfen Sie jetzt die vollständigen Einsatzdaten und Vertragsbedingungen.'));
        assert(!/Kundenpreis|Kundentarif|25 %|Fahrerhonorar netto vor Provision/.test(sends[0].html));
        assertEquals(sends[0].html.split('558,40').length - 1, 2); // einmal im sichtbaren Mailtext, einmal im unsichtbaren Posteingangs-Vorschautext
        assert(!/698,00|139,60|Fahrerexpress-Anteil|Netto-Fahreranteil|Netto-Auftragswert|20 %|80 %|Provision/.test(sends[0].html.replace(/<style[\s\S]*?<\/style>/g, '')));
        assertEquals(inserts.find(i => i.table === 'email_log')?.value.status, ['error','no-id','retry-error','throw'].includes(scenario) ? 'error' : 'sent');
      }
    } finally { Reflect.deleteProperty(globalThis,key); }
  });
}