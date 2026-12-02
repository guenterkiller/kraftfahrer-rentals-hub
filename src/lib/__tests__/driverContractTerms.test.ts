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
  it('neue Fassung nennt die Schwelle je Netto-Tarifposition und lässt früher eingegangene Aufträge unverändert', () => {
    expect(Mail.DRIVER_CONTRACT_VERSION).toBe('2026-12-02');
    for (const pct of [20, 25] as const) {
      const t = Mail.buildDriverContractText(pct);
      expect(t).toContain('ab dem 02.12.2026');
      expect(t).toContain('unter 450,00 € netto je Tarifeinheit 20 %');
      expect(t).toContain('ab 450,00 € netto je Tarifeinheit (Einsatztag oder Woche) sowie bei Sonderaufträgen 25 %');
      expect(t).toContain('Für zuvor eingegangene Aufträge gilt unverändert: normale Aufträge 20 %, Sonderaufträge 25 %.');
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
