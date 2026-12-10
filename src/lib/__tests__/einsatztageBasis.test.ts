import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { berechneKostenUebersicht, einsatztageHinweis } from '../kostenUebersicht';
import { germanHolidays } from '../germanHolidays';

const strip = (p: string) => readFileSync(p, 'utf8').split('\n').filter((l) => !/^import |inhaltlich/.test(l)).join('\n');

describe('Einsatztage der Vorkalkulation: Mo–Fr ohne Feiertage am Einsatzort', () => {
  it('Goslar (Niedersachsen) 14.12.2026–08.01.2027: 26 Kalendertage → 18 Einsatztage = 7.713,18 € netto', () => {
    const k = berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI' })!;
    expect(k.basis).toMatchObject({ bundesland: 'NI', kalendertage: 26, einsatztage: 18, zusatztage: [] });
    expect(k.basis!.feiertageNichtBerechnet).toEqual(['Fr, 25.12.2026 (1. Weihnachtstag)', 'Fr, 01.01.2027 (Neujahr)']);
    expect(k.positionen.map((p) => p.betrag)).toEqual([6363.18, 1350]);
    expect(k.netto).toBe(7713.18);
    const text = einsatztageHinweis(k.basis!);
    expect(text).toContain('18 abrechenbare Einsatztage im angefragten Zeitraum von 26 Kalendertagen');
    expect(text).toContain('Niedersachsen');
    expect(text).not.toContain('Fahrverbote');
  });

  it('ohne Bundesland: nur bundesweite Feiertage, mit sichtbarem Hinweis', () => {
    const k = berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08')!;
    expect(k.basis!.einsatztage).toBe(18);
    expect(einsatztageHinweis(k.basis!)).toContain('nur bundesweite Feiertage berücksichtigt');
  });

  it('regionaler Feiertag: Heilige Drei Könige zählt in Bayern nicht, in Niedersachsen schon', () => {
    // Mo 04.01.–Fr 08.01.2027; Mi 06.01. ist nur in BW/BY/ST Feiertag.
    expect(berechneKostenUebersicht('lkw_ce', '2027-01-04', '2027-01-08', { bundesland: 'BY' })!.netto).toBe(4 * 349);
    expect(berechneKostenUebersicht('lkw_ce', '2027-01-04', '2027-01-08', { bundesland: 'NI' })!.netto).toBe(5 * 349);
    expect(germanHolidays(2026, 'NI')['2026-10-31']).toBe('Reformationstag');
    expect(germanHolidays(2026, 'SN')['2026-11-18']).toBe('Buß- und Bettag');
    expect(germanHolidays(2026)['2026-10-31']).toBeUndefined();
  });

  it('reguläres Wochenende wird nicht berechnet; nur ausdrücklich angefragt, mit benannten Terminen', () => {
    // Fr 11.12.–Mo 14.12.2026
    expect(berechneKostenUebersicht('fernfahrer', '2026-12-11', '2026-12-14')!.netto).toBe(900);
    const ff = berechneKostenUebersicht('fernfahrer', '2026-12-11', '2026-12-14', { wochenendarbeit: true })!;
    expect(ff.netto).toBe(1800); // Fernfahrer ohne Zuschläge
    expect(ff.basis!.zusatztage).toEqual(['Sa, 12.12.2026', 'So, 13.12.2026']);
    expect(einsatztageHinweis(ff.basis!)).toContain('keine Ausnahmegenehmigung');
    const ce = berechneKostenUebersicht('lkw_ce', '2026-12-11', '2026-12-14', { wochenendarbeit: true })!;
    expect(ce.netto).toBe(2 * 349 + 436.25 + 523.5); // CE: Sa +25 %, So +50 %
  });

  it('Feiertag nur bei ausdrücklicher Anfrage; CE mit 50 % Zuschlag, Fernfahrer ohne', () => {
    // Do 24.12.–Fr 25.12.2026
    expect(berechneKostenUebersicht('lkw_ce', '2026-12-24', '2026-12-25')!.netto).toBe(349);
    expect(berechneKostenUebersicht('lkw_ce', '2026-12-24', '2026-12-25', { feiertagsarbeit: true })!.netto).toBe(349 + 523.5);
    expect(berechneKostenUebersicht('fernfahrer', '2026-12-24', '2026-12-25', { feiertagsarbeit: true })!.netto).toBe(900);
    // Wochenendarbeit allein bucht keinen Feiertag.
    expect(berechneKostenUebersicht('fernfahrer', '2026-12-24', '2026-12-25', { wochenendarbeit: true })!.netto).toBe(450);
  });

  it('Eventtarif unverändert: jeder Kalendertag, keine Basis', () => {
    const k = berechneKostenUebersicht('event', '2026-12-11', '2026-12-14')!;
    expect(k.netto).toBe(4 * 489);
    expect(k.basis).toBeUndefined();
  });

  it('Server-Spiegel der Feiertage ist identisch', () => {
    expect(strip('supabase/functions/_shared/german-holidays.ts')).toBe(strip('src/lib/germanHolidays.ts'));
  });
});
