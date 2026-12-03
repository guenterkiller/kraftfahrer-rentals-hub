import { describe, it, expect } from 'vitest';
import { EVENT_TAETIGKEITEN } from '../eventTaetigkeiten';
import { resolveTarif } from '../tarifZuordnung';
import { berechneKostenUebersicht } from '../kostenUebersicht';
import { resolveTarif as serverTarif } from '../../../supabase/functions/_shared/tarif-zuordnung';
import { berechneKostenUebersicht as serverKosten } from '../../../supabase/functions/_shared/kosten-uebersicht';
import { overnightParagraphs } from '../../../supabase/functions/_shared/overnight-costs';

// 2026-11-07 = Samstag, 2026-11-08 = Sonntag, 2026-12-25 = Feiertag
describe('Event-Tourneepauschale (nur vier Eventtätigkeiten)', () => {
  for (const taetigkeit of EVENT_TAETIGKEITEN) {
    it(`${taetigkeit}: 489 € netto bis 8 Stunden, Mehrstunde 60 €, Server identisch`, () => {
      const input = { kategorie: `Baumaschinenführer / Mischmeister – ${taetigkeit}`, maschinenbedienung: '' as const, taetigkeit };
      const tarif = resolveTarif(input);
      expect(tarif).toMatchObject({ tarif: 'event', netto: 489, mehrstunde: 60, einheit: 'je Einsatztag bis 8 Stunden' });
      // Server erhält nur die gespeicherte Kategorie (ohne taetigkeit)
      expect(serverTarif({ kategorie: input.kategorie, maschinenbedienung: '' })).toEqual(tarif);
    });
  }
  it('keine Samstags-, Sonntags- oder Feiertagszuschläge', () => {
    expect(berechneKostenUebersicht('event', '2026-11-06', '2026-11-08')).toMatchObject({ netto: 1467, ust: 278.73, brutto: 1745.73 });
    expect(berechneKostenUebersicht('event', '2026-12-25', '2026-12-25')?.netto).toBe(489);
    expect(serverKosten('event', '2026-11-06', '2026-11-08')).toEqual(berechneKostenUebersicht('event', '2026-11-06', '2026-11-08'));
  });
  it('Hotel stellt und bezahlt bei allen 489-€-Tarifen der Auftraggeber; ältere abweichende Auswahl bleibt geschützt', () => {
    const hotel = 'Bei allen Einsätzen zum Tagessatz von 489,00 € netto (Baumaschinenführer / Mischmeister / Spezialfahrzeuge sowie Event- und Tourneeeinsätze) stellt und bezahlt der Auftraggeber die erforderliche Hotelunterkunft.';
    expect(overnightParagraphs('event')[0]).toBe(hotel);
    expect(overnightParagraphs('baumaschine')[0]).toBe(hotel);
    expect(overnightParagraphs('baumaschine', false, 'gestellt')[0]).toBe(hotel);
    expect(overnightParagraphs('baumaschine', false, 'fahrer_organisiert')[0]).not.toBe(hotel);
    expect(overnightParagraphs('lkw_ce')[0]).not.toBe(hotel);
    expect(overnightParagraphs('fernfahrer').join(' ')).toContain('bezahlt der Auftraggeber die Kosten');
  });
  it('übrige Spezialfahrzeuge bleiben beim Baumaschinentarif mit 60 € Mehrstunde und Zuschlägen', () => {
    const tarif = resolveTarif({ kategorie: 'Baumaschinenführer / Mischmeister – Betonpumpe', maschinenbedienung: '', taetigkeit: 'Betonpumpe' });
    expect(tarif).toMatchObject({ tarif: 'baumaschine', netto: 489, mehrstunde: 60 });
    // Samstag 25 %: 489 + 611,25
    expect(berechneKostenUebersicht('baumaschine', '2026-11-06', '2026-11-07', { wochenendarbeit: true })?.netto).toBe(1100.25);
  });
  it('LKW CE und Fernfahrer unverändert', () => {
    expect(resolveTarif({ kategorie: 'LKW-Fahrer CE', maschinenbedienung: '' })).toMatchObject({ tarif: 'lkw_ce', netto: 349, mehrstunde: 45 });
    expect(resolveTarif({ kategorie: 'LKW-Fahrer CE', maschinenbedienung: '', longDistance: true })).toMatchObject({ tarif: 'fernfahrer', netto: 450 });
  });
});

import { EVENT_PREISANZEIGE, TARIF_TEXTE as TT } from '@/lib/tarifTexte';
describe('Event-Preisanzeige im Formular', () => {
  it('nennt 489 € bis 8 Stunden, 60 € Mehrstunde und keine Zuschläge', () => {
    expect(EVENT_PREISANZEIGE).toContain('489,00 € netto je tatsächlichem Einsatztag bis 8 Stunden');
    expect(EVENT_PREISANZEIGE).toContain('Mehrarbeit 60,00 € netto je angefangene Stunde');
    expect(EVENT_PREISANZEIGE).toContain('keine Wochenend- oder Feiertagszuschläge');
    expect(TT.event.details).toContain('Bis zu 8 Stunden Einsatzzeit je Einsatztag');
    expect(TT.event.details).toContain('Mehrarbeit: 60,00 € netto je angefangene, vereinbarte und tatsächlich geleistete Stunde');
    expect(TT.event.details).toContain('Keine Samstags-, Sonntags- oder Feiertagszuschläge');
    expect(TT.event.details.join(' ')).not.toMatch(/ohne zusätzliche Stundenabrechnung|8-Stunden-Preisgrenze/);
    expect(TT.baumaschine.details).toContain('Bis zu 8 Stunden Einsatzzeit');
    for (const k of ['event', 'baumaschine'] as const) expect(TT[k].details).toContain('Erforderliche Hotelunterkunft stellt und bezahlt der Auftraggeber');
    for (const k of ['lkw_ce', 'lkw_ce_woche', 'fernfahrer'] as const) expect(TT[k].details.join(' ')).not.toContain('Hotelunterkunft');
  });
  it('Mehrstunde Event: 60,00 € → Fahrer 45,00 €, Fahrerexpress 15,00 € (25 %), centgenau', async () => {
    const { splitCommission, commissionPctForTarif } = await import('../driverOfferRemuneration');
    const pct = commissionPctForTarif('event', 489, '2026-12-03T00:00:00Z');
    expect(pct).toBe(25);
    expect(splitCommission(6000, pct as number)).toEqual({ driverCents: 4500, commissionCents: 1500 });
    expect(splitCommission(48900, pct as number)).toEqual({ driverCents: 36675, commissionCents: 12225 });
    // 3 Einsatztage + 2 Mehrstunden: 1.587,00 € → 1.190,25 € / 396,75 €
    expect(splitCommission(3 * 48900 + 2 * 6000, pct as number)).toEqual({ driverCents: 119025, commissionCents: 39675 });
  });
});
