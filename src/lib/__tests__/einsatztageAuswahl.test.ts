import { describe, it, expect } from 'vitest';
import { berechneKostenUebersicht, einsatztageHinweis, standardEinsatztage, kalenderTage, gebuchteFeiertage } from '../kostenUebersicht';

const mit = (tage: string[], ...plus: string[]) => [...tage, ...plus].sort();
const ohne = (tage: string[], ...minus: string[]) => tage.filter((d) => !minus.includes(d));

describe('Einzeltagesauswahl im Buchungskalender', () => {
  const HE = standardEinsatztage('2026-12-11', '2026-12-27', 'HE');

  it('Hessen 11.12.–27.12.2026: vorausgewählt nur Mo–Fr ohne 25.12. = 10 Tage von 17 Kalendertagen', () => {
    expect(kalenderTage('2026-12-11', '2026-12-27')).toHaveLength(17);
    expect(HE).toEqual(['2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24']);
    const k = berechneKostenUebersicht('fernfahrer', '2026-12-11', '2026-12-27', { bundesland: 'HE', einsatztage: HE })!;
    expect(k.basis).toMatchObject({ einsatztage: 10, kalendertage: 17, wochenendarbeit: false, feiertagsarbeit: false, zusatztage: [], werktageAbgewaehlt: [], tage: HE });
    expect(k.basis!.feiertageNichtBerechnet).toEqual(['Fr, 25.12.2026 (1. Weihnachtstag)']);
    expect(k.netto).toBe(4242.12);
    const text = einsatztageHinweis(k.basis!);
    expect(text).toContain('Berechnungsgrundlage: 10 ausgewählte abrechenbare Einsatztage (Kalenderzeitraum: 17 Tage)');
    expect(text).not.toContain('Kalendertagen');
  });

  it('24.12. ist kein gesetzlicher Feiertag und vorausgewählt; 12./13.12. und 25.12. sind es nicht', () => {
    expect(HE).toContain('2026-12-24');
    for (const d of ['2026-12-12', '2026-12-13', '2026-12-25', '2026-12-26', '2026-12-27']) expect(HE).not.toContain(d);
  });

  it('ein einzelner Samstag wird nur als dieser eine Tag berechnet (CE: 25 % Zuschlag), der Sonntag daneben nicht', () => {
    const k = berechneKostenUebersicht('lkw_ce', '2026-12-11', '2026-12-27', { bundesland: 'HE', einsatztage: mit(HE, '2026-12-12') })!;
    expect(k.basis).toMatchObject({ einsatztage: 11, wochenendarbeit: true, feiertagsarbeit: false, zusatztage: ['Sa, 12.12.2026'] });
    expect(k.netto).toBe(10 * 349 + 436.25);
    expect(k.positionen.filter((p) => /^(Sa|So),/.test(p.label))).toHaveLength(1);
  });

  it('Werktag abwählbar: wird nicht berechnet und im Hinweis genannt', () => {
    const k = berechneKostenUebersicht('lkw_ce', '2026-12-11', '2026-12-27', { bundesland: 'HE', einsatztage: ohne(HE, '2026-12-16') })!;
    expect(k.netto).toBe(9 * 349);
    expect(k.basis!.werktageAbgewaehlt).toEqual(['Mi, 16.12.2026']);
    expect(einsatztageHinweis(k.basis!)).toContain('Abgewählte Werktage: Mi, 16.12.2026.');
  });

  it('Feiertag am Samstag (26.12.) nur mit ausdrücklichem Klick, dann 50 % und Fahrverbotshinweis; 25.12. bleibt unberechnet', () => {
    const k = berechneKostenUebersicht('lkw_ce', '2026-12-11', '2026-12-27', { bundesland: 'HE', einsatztage: mit(HE, '2026-12-26') })!;
    expect(k.basis).toMatchObject({ einsatztage: 11, wochenendarbeit: false, feiertagsarbeit: true, zusatztage: ['Sa, 26.12.2026 (2. Weihnachtstag)'] });
    expect(k.netto).toBe(10 * 349 + 523.5);
    expect(einsatztageHinweis(k.basis!)).toContain('Fahrverbote');
    expect(gebuchteFeiertage('2026-12-11', '2026-12-27', false, true, 'HE', k.basis!.tage)).toEqual(['Sa, 26.12.2026 (2. Weihnachtstag)']);
  });

  it('die alten Schalter haben mit Tagesauswahl keine Wirkung (keine pauschalen Wochenenden)', () => {
    const k = berechneKostenUebersicht('lkw_ce', '2026-12-11', '2026-12-27', { bundesland: 'HE', einsatztage: HE, wochenendarbeit: true, feiertagsarbeit: true })!;
    expect(k.netto).toBe(10 * 349);
  });

  it('Niedersachsen 14.12.2026–08.01.2027 Fernfahrer: Vorauswahl 18 Tage = 7.713,18 €; ein zusätzlicher Samstag = 19 Tage ohne Zuschlag', () => {
    const NI = standardEinsatztage('2026-12-14', '2027-01-08', 'NI');
    expect(NI).toHaveLength(18);
    expect(berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI', einsatztage: NI })!.netto).toBe(7713.18);
    const k = berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI', einsatztage: mit(NI, '2026-12-19') })!;
    expect(k.basis).toMatchObject({ einsatztage: 19, zusatztage: ['Sa, 19.12.2026'] });
    expect(k.netto).toBe(8163.18); // 3 × 2.121,06 € + 4 × 450 €
  });

  it('regionaler Feiertag folgt dem gewählten Bundesland (06.01.2027 nur in Bayern nicht vorausgewählt)', () => {
    expect(standardEinsatztage('2027-01-04', '2027-01-08', 'BY')).not.toContain('2027-01-06');
    expect(standardEinsatztage('2027-01-04', '2027-01-08', 'HE')).toContain('2027-01-06');
  });

  it('Tage außerhalb des Zeitraums zählen nicht; leere Auswahl ergibt keine Vorkalkulation', () => {
    expect(berechneKostenUebersicht('lkw_ce', '2026-12-14', '2026-12-15', { einsatztage: ['2026-12-14', '2026-12-30'] })!.netto).toBe(349);
    expect(berechneKostenUebersicht('lkw_ce', '2026-12-14', '2026-12-15', { einsatztage: [] })).toBeNull();
  });

  it('ohne Tagesauswahl (Bestand, bisheriges Formular) und beim Eventtarif bleibt die bisherige Zählung', () => {
    const alt = berechneKostenUebersicht('fernfahrer', '2026-12-14', '2027-01-08', { bundesland: 'NI' })!;
    expect(alt.netto).toBe(7713.18);
    expect(alt.basis!.tage).toBeUndefined();
    expect(einsatztageHinweis(alt.basis!)).toContain('18 abrechenbare Einsatztage im angefragten Zeitraum von 26 Kalendertagen');
    expect(berechneKostenUebersicht('event', '2026-12-11', '2026-12-27', { einsatztage: ['2026-12-11'] })!.netto).toBe(17 * 489);
  });
});
