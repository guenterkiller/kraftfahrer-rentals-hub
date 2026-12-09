import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ZAHLUNGSHINWEIS_FORMULAR, istBankarbeitstag, zahlungFaelligAm, rechnungstagFuerLeistung, ZAHLUNGSZIEL_TEXT, RECHNUNGSSTELLUNG_TEXT } from '../zahlungsbedingungen';
import * as web from '../customerConfirmation';
import * as server from '../../../supabase/functions/_shared/customer-confirmation';

describe('Zahlungsfrist: 2 Bankarbeitstage nach Rechnungserhalt', () => {
  it('zählt nur Montag bis Freitag', () => {
    expect(istBankarbeitstag('2026-12-11')).toBe(true); // Freitag
    expect(istBankarbeitstag('2026-12-12')).toBe(false); // Samstag
    expect(istBankarbeitstag('2026-12-13')).toBe(false); // Sonntag
  });
  it('bundesweite Feiertage sind keine Bankarbeitstage', () => {
    expect(istBankarbeitstag('2026-12-25')).toBe(false);
    expect(istBankarbeitstag('2027-01-01')).toBe(false);
  });
  it('Rechnung am Freitag ist am Dienstag fällig, nicht nach Kalendertagen', () => {
    expect(zahlungFaelligAm('2026-12-11')).toBe('2026-12-15');
  });
  it('Rechnung am Montag ist am Mittwoch fällig', () => {
    expect(zahlungFaelligAm('2026-12-14')).toBe('2026-12-16');
  });
  it('Feiertage verlängern die Frist', () => {
    // Erhalt Do 24.12.2026; 25.12. Feiertag, 26.12. Samstag/Feiertag, 27.12. Sonntag → Mo 28., Di 29.
    expect(zahlungFaelligAm('2026-12-24')).toBe('2026-12-29');
  });
});

describe('Wöchentliche Rechnungsstellung freitags', () => {
  it('Leistungen von Montag bis Freitag gehören zum Freitag derselben Woche', () => {
    for (const t of ['2026-12-07', '2026-12-09', '2026-12-11']) expect(rechnungstagFuerLeistung(t)).toBe('2026-12-11');
  });
  it('Leistungen am Wochenende werden erst am folgenden Freitag berechnet, nie vorab', () => {
    expect(rechnungstagFuerLeistung('2026-12-12')).toBe('2026-12-18');
    expect(rechnungstagFuerLeistung('2026-12-13')).toBe('2026-12-18');
    for (const t of ['2026-12-07', '2026-12-12']) expect(rechnungstagFuerLeistung(t) >= t).toBe(true);
  });
});

describe('Kundenbedingungen: neue Fassung nur für neue Bestätigungen', () => {
  const ALT = 'auftraggeber-37ee992f77d0d677';
  it('neue Fassung nennt 2 Bankarbeitstage, wöchentliche Rechnung und Bestandsschutz, nicht mehr 7 Kalendertage', () => {
    for (const t of [web.CUSTOMER_TERMS_TEXT, server.CUSTOMER_TERMS_TEXT]) {
      expect(t).toContain('innerhalb von 2 Bankarbeitstagen nach Rechnungserhalt ohne Abzug');
      expect(t).toContain('wöchentlich jeweils freitags in Rechnung');
      expect(t).toContain('Nicht erbrachte Leistungen werden nicht vorab berechnet.');
      expect(t).toContain('Individuell vereinbarte Zahlungspläne haben Vorrang.');
      expect(t).toContain('gilt das dort vereinbarte Zahlungsziel unverändert fort');
      expect(t).not.toContain('7 Kalendertagen');
    }
    expect(web.CUSTOMER_TERMS_VERSION).not.toBe(ALT);
    expect(JSON.stringify(web.CUSTOMER_TERMS_SECTIONS)).toContain('2 Bankarbeitstagen');
  });
  it('die frühere Fassung wird für neue Anfragen nicht mehr angenommen', () => {
    expect(server.validateCustomerConfirmation({ bedingungen_akzeptiert: true, bedingungen_fassung: ALT }).ok).toBe(false);
  });
  it('gespeicherte Nachweise alter Anfragen bleiben gültig und unverändert lesbar', () => {
    const alt = { customer_confirmation_given: true, customer_confirmation_at: '2026-12-09T09:00:00Z', customer_terms_version: ALT, customer_confirmation_text: 'x', customer_terms_text: 'Rechnungen sind innerhalb von 7 Kalendertagen ab Rechnungsdatum ohne Abzug zu begleichen.' };
    expect(web.hasCustomerConfirmation(alt)).toBe(true);
    expect(alt.customer_terms_text).toContain('7 Kalendertagen');
  });
  it('Seitentexte nennen dieselbe Regel', () => {
    expect(ZAHLUNGSZIEL_TEXT).toContain('2 Bankarbeitstage nach Rechnungserhalt, ohne Abzug');
    expect(RECHNUNGSSTELLUNG_TEXT).toContain('wöchentlich jeweils freitags');
  });
});

describe('Buchungsformular: Zahlungshinweis vor der Zustimmung', () => {
  it('nennt exakt den freigegebenen Wortlaut', () => {
    expect(ZAHLUNGSHINWEIS_FORMULAR).toBe('Rechnungsstellung wöchentlich freitags für erbrachte Leistungen. Zahlungsziel: 2 Bankarbeitstage nach Rechnungserhalt, ohne Abzug. Individuell vereinbarte Zahlungspläne haben Vorrang.');
  });
  it('stimmt mit der Fassung der Kundenbedingungen überein', () => {
    expect(web.CUSTOMER_TERMS_VERSION).toBe('auftraggeber-f3286b1d62fcfb2b');
    expect(web.CUSTOMER_TERMS_TEXT).toContain('2 Bankarbeitstagen nach Rechnungserhalt ohne Abzug');
    expect(web.CUSTOMER_TERMS_TEXT).toContain('Individuell vereinbarte Zahlungspläne haben Vorrang.');
  });
  it('steht im Formular vor dem Zustimmungshaken, ohne zusätzliche Checkbox', () => {
    const src = readFileSync('src/components/SimpleBookingForm.tsx', 'utf8');
    const hinweis = src.indexOf('{ZAHLUNGSHINWEIS_FORMULAR}');
    const haken = src.indexOf('id="conditions"');
    expect(hinweis).toBeGreaterThan(0);
    expect(hinweis).toBeLessThan(haken);
    expect(src.slice(hinweis, haken)).not.toContain('<Checkbox\n                      id="zahlung');
    expect(src.match(/setAgreedToConditions\(checked/g)).toHaveLength(1);
  });
});
