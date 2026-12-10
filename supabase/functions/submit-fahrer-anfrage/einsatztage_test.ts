import { assertEquals } from 'jsr:@std/assert@1';
import { pruefeEinsatztage, anforderungenAusAuswahl } from './einsatztage.ts';
import { berechneKostenUebersicht, standardEinsatztage } from '../_shared/kosten-uebersicht.ts';

Deno.test('Tagesauswahl Niedersachsen 14.12.2026–08.01.2027: 18 Tage = 7.713,18 €; ein Samstag einzeln = 19 Tage', () => {
  const von = '2026-12-14', bis = '2027-01-08';
  const standard = standardEinsatztage(von, bis, 'NI');
  const tage = pruefeEinsatztage(standard, von, bis);
  assertEquals(tage.length, 18);
  assertEquals(anforderungenAusAuswahl(['ADR-Schein', 'Wochenendarbeit', 'Feiertagsarbeit'], tage, von, bis, 'NI'), ['ADR-Schein']);
  assertEquals(berechneKostenUebersicht('fernfahrer', von, bis, { bundesland: 'NI', einsatztage: tage })?.netto, 7713.18);

  const mitSamstag = pruefeEinsatztage([...standard, '2026-12-19', '2026-12-19'], von, bis);
  assertEquals(mitSamstag.length, 19);
  assertEquals(anforderungenAusAuswahl([], mitSamstag, von, bis, 'NI'), ['Wochenendarbeit']);
  const k = berechneKostenUebersicht('fernfahrer', von, bis, { bundesland: 'NI', einsatztage: mitSamstag })!;
  assertEquals(k.netto, 8163.18);
  assertEquals(k.basis?.zusatztage, ['Sa, 19.12.2026']);
  assertEquals(k.basis?.tage, mitSamstag);
});

Deno.test('Tagesauswahl Hessen 11.12.–27.12.2026: Feiertag am Samstag nur mit eigener Auswahl; fremde Tage und leere Listen zählen nicht', () => {
  const von = '2026-12-11', bis = '2026-12-27';
  const standard = standardEinsatztage(von, bis, 'HE');
  assertEquals(standard.length, 10);
  const mitFeiertag = pruefeEinsatztage([...standard, '2026-12-26'], von, bis);
  assertEquals(anforderungenAusAuswahl([], mitFeiertag, von, bis, 'HE'), ['Feiertagsarbeit']);
  assertEquals(berechneKostenUebersicht('lkw_ce', von, bis, { bundesland: 'HE', einsatztage: mitFeiertag })?.netto, 10 * 349 + 523.5);
  assertEquals(pruefeEinsatztage(['2027-03-01', 'kein Datum', 5], von, bis), []);
  assertEquals(pruefeEinsatztage(Array(401).fill('2026-12-11'), von, bis), []);
});
