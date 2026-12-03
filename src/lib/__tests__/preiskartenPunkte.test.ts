import { describe, it, expect } from 'vitest';
import { PREISKARTEN_PUNKTE, TARIF_TEXTE, FERNVERKEHR_WOCHENARBEITSZEIT_HINWEIS } from '@/lib/tarifTexte';

const text = (k: keyof typeof PREISKARTEN_PUNKTE) => PREISKARTEN_PUNKTE[k].join(' | ');

describe('Preiskarten-Stichpunkte', () => {
  it('jede Karte hat 3 bis 5 Stichpunkte', () => {
    for (const k of Object.keys(PREISKARTEN_PUNKTE) as (keyof typeof PREISKARTEN_PUNKTE)[]) {
      expect(PREISKARTEN_PUNKTE[k].length).toBeGreaterThanOrEqual(3);
      expect(PREISKARTEN_PUNKTE[k].length).toBeLessThanOrEqual(5);
    }
  });

  it('CE: 9 Stunden und Mehrstunde 45,00 €', () => {
    expect(text('lkw_ce')).toContain('Bis zu 9 Stunden');
    expect(text('lkw_ce')).toContain('45,00 € netto je angefangene Stunde');
    expect(text('lkw_ce_woche')).toContain('Montag bis Freitag');
  });

  it('Fernfahrer: Wochenpreis, Führerhaus, Hotel durch Auftraggeber, kein langer Rechtsabsatz in der Karte', () => {
    expect(text('fernfahrer')).toContain('2.121,06 € netto für je 5 abrechenbare Einsatztage');
    expect(text('fernfahrer')).toContain('Führerhaus');
    expect(text('fernfahrer')).toContain('Zwingend erforderliches Hotel bezahlt der Auftraggeber');
    expect(text('fernfahrer')).not.toContain('48 Stunden');
    expect(FERNVERKEHR_WOCHENARBEITSZEIT_HINWEIS).toContain('48 Stunden');
  });

  it('489-€-Karte nennt beide Varianten und unterscheidet die Zuschläge', () => {
    const t = text('baumaschine');
    expect(TARIF_TEXTE.baumaschine.amount).toBe('489,00 €');
    expect(t).toContain('Bis zu 8 Stunden');
    expect(t).toContain('60,00 € netto je angefangene Stunde');
    expect(t).toContain('Hotelunterkunft stellt und bezahlt der Auftraggeber');
    const bau = PREISKARTEN_PUNKTE.baumaschine.find((p) => p.startsWith('Baumaschinen'))!;
    const event = PREISKARTEN_PUNKTE.baumaschine.find((p) => p.startsWith('Showtruck'))!;
    expect(bau).toContain('Samstag +25 %');
    expect(bau).toContain('Feiertag +50 %');
    expect(event).toContain('keine Wochenend- und Feiertagszuschläge');
    expect(event).not.toContain('+25 %');
    expect(event).toContain('nur nach ausdrücklicher Vereinbarung');
    for (const w of ['Event', 'Konzerttournee', 'Messe', 'Roadshow']) expect(event).toContain(w);
  });
});
