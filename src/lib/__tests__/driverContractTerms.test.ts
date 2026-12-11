import { describe, it, expect } from 'vitest';
import * as Web from '../driverContractTerms';
import * as Mail from '../../../supabase/functions/_shared/driver-contract-terms';

describe('Vertragsbedingungen verbindliche Fahrerannahme', () => {
  it('Webseite und E-Mail/Server sind wortgleich', () => {
    expect(Web.DRIVER_CONTRACT_VERSION).toBe(Mail.DRIVER_CONTRACT_VERSION);
    expect(Web.BINDING_CONSENT_TEXT).toBe(Mail.BINDING_CONSENT_TEXT);
    expect(Web.buildDriverContractText(20)).toBe(Mail.buildDriverContractText(20));
    expect(Web.buildDriverContractText(25)).toBe(Mail.buildDriverContractText(25));
  });
  it('setzt den Provisionssatz korrekt ein', () => {
    expect(Mail.buildDriverContractText(20)).toContain('Für diesen Auftrag beträgt die Vermittlungsprovision 20 %. Maßgeblich ist der für diesen Auftrag ausgewiesene Satz.');
    expect(Mail.buildDriverContractText(25)).toContain('Für diesen Auftrag beträgt die Vermittlungsprovision 25 %.');
  });
  it('neue Fassung: CE-Tarif (349 €) immer 20 % auch zum Wochenpreis, alle anderen 25 %, ein Satz je Auftrag; früher eingegangene Aufträge unverändert', () => {
    expect(Mail.DRIVER_CONTRACT_VERSION).toBe('2026-12-11');
    for (const pct of [20, 25] as const) {
      const t = Mail.buildDriverContractText(pct);
      expect(t).toContain('ab dem 10.12.2026, 19:37 Uhr (MEZ), bei Fahrerexpress eingehen, gilt genau ein Provisionssatz je Auftrag: im Tarif LKW-Fahrer CE (regulärer Tagespreis 349,00 € netto) 20 % – auch bei Buchung zum Wochenpreis von 1.645,00 € netto je 5 Einsatztage, bei längerer Einsatzdauer, für weitere Einsatztage und für Zuschläge; in allen anderen Tarifen 25 %.');
      expect(t).toContain('vom 02.12.2026 bis dahin eingegangen');
      expect(t).toContain('unter 450,00 € netto je Tarifeinheit 20 %');
      expect(t).toContain('ab 450,00 € netto je Tarifeinheit (Einsatztag oder Woche) sowie bei Sonderaufträgen 25 %');
      expect(t).toContain('Für vor dem 02.12.2026 eingegangene Aufträge gilt unverändert: normale Aufträge 20 %, Sonderaufträge 25 %.');
    }
  });
  it('enthält Mehrstunden/Zuschläge und provisionsfreie Anfahrt', () => {
    const t = Mail.buildDriverContractText(20);
    expect(t).toContain('einschließlich Mehrstunden und einsatzbezogener Zuschläge');
    expect(t).toContain('An- und Abfahrtskosten sind provisionsfrei.');
    expect(t).toContain('unterschrieben und abgestempelt');
    expect(t).toContain('nach Eingang der entsprechenden Zahlung des Bestellers');
  });
  it('unbekannte Werte fallen auf 20 % zurück', () => {
    expect(Mail.normalizeCommissionPct(undefined)).toBe(20);
    expect(Mail.normalizeCommissionPct('25')).toBe(25);
    expect(Mail.normalizeCommissionPct(30)).toBe(20);
  });
});
