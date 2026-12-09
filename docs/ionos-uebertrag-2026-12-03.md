# Übertrag IONOS – Freigabeunterlage vom 03.12.2026

Ausgangsstand `6a872896`. Nichts wurde veröffentlicht, übertragen oder serverseitig bereitgestellt; keine E-Mails, keine Datenänderungen.

## Korrekturen in diesem Stand

1. Kunden-Einsatzbestätigung (Zuweisungsmitteilung): tarifabhängiger Unterkunftshinweis.
   - 489-€-Tarife (Event, Baumaschine/Spezialfahrzeuge) mit gespeicherter Regelung „gestellt“: „… stellt und bezahlt der Auftraggeber die erforderliche Hotelunterkunft.“ Keine Zeile „gewählte Unterkunftsoption“.
   - Fernfahrer: Führerhaus-/Hotelregel nur, wenn die vom Auftraggeber bestätigte Fassung der Bedingungen sie enthält.
   - Alle übrigen Fälle und sämtliche Bestandsaufträge: bisheriger allgemeiner Hinweis unverändert.
2. Mobile Darstellung 320 px: Überlauf auf Preisseite (lange Überschriften) und Buchungsformular (Absende-Schaltfläche, Tarifbezeichnung, Tätigkeitsauswahl) behoben; nur Umbruchregeln, kein Layoutumbau.

## Fahrer-Vermittlungsvertrag (Fassung 2026-10-25) – Ergebnis der Prüfung

- § 3 Nr. 1 lautet: „normale Aufträge 20 %, Sonderaufträge 25 %. Maßgeblich ist der im jeweiligen Auftragsangebot ausgewiesene Satz.“
- Die neue Regel (ab 450,00 € netto je Tarifeinheit 25 %) führt bei gewöhnlichen Fernverkehrsaufträgen zu 25 %. Der Vertrag definiert „Sonderauftrag“ nicht; ein Fahrer könnte einen Fernverkehrsauftrag als „normalen Auftrag“ verstehen. Das ist eine Unklarheit, kein eindeutiger Widerspruch, weil der Vertrag auf den im Angebot ausgewiesenen Satz verweist.
- Für künftige Aufträge wird die Regel im Angebot ausgewiesen und bei jeder verbindlichen Annahme mit den Auftragsbedingungen (Fassung 2026-12-02) ausdrücklich bestätigt. Altaufträge vor dem 02.12.2026 11:00 UTC (einschließlich Da Capo) bleiben bei 20 %.
- Die Vertragsfassung wurde NICHT geändert. Grund: Das System verlangt die Zustimmung zur aktuellen Fassung zwar streng (Fahrer mit Einladung ohne Annahme der aktuellen Fassung erhalten keine automatischen Angebote), fordert sie aber nicht selbst an. Nach einer Versionserhöhung wären die sieben Fahrer mit angenommener Fassung 2026-10-25 sofort ohne Angebote, bis der Betreiber jedem einzeln eine neue Vertragseinladung sendet und der Fahrer annimmt. Eine Sammel-Einladung gibt es nicht.
- Bestehende Zustimmungen sind unveränderlich gespeichert und bleiben in jedem Fall erhalten.

### Vorbereiteter Entwurf § 3 (nicht aktiv, vor Einsatz rechtlich prüfen lassen)

> 1. Die Vermittlungsprovision richtet sich nach dem Netto-Tarifpreis der jeweiligen Tarifposition des Auftrags: Bei einem Tarifpreis unter 450,00 € netto je Tarifeinheit (Einsatztag oder Woche) beträgt sie 20 %, bei einem Tarifpreis ab 450,00 € netto je Tarifeinheit sowie bei Sonderaufträgen 25 %. Der für den einzelnen Auftrag geltende Satz wird im jeweiligen Auftragsangebot ausgewiesen und ist für diesen Auftrag maßgeblich.
> 2. (unverändert)
> 3. Für Aufträge, die vor dem 02.12.2026 bei Fahrerexpress eingegangen sind, und für bereits verbindlich angenommene Einzelaufträge gelten die bei der Annahme ausgewiesenen Sätze unverändert fort, sofern nicht im Einzelfall einvernehmlich etwas anderes vereinbart wird.

Einführung nur mit gesonderter Freigabe und in dieser Reihenfolge: Text freigeben → neue Fassung in beiden Vertragsmodulen → Bereitstellung → am selben Tag jedem der sieben Fahrer die Vertragseinladung senden → bis zur Annahme erhält der jeweilige Fahrer keine automatischen Angebote.

## Bereitstellung: Reihenfolge und Ausfallwarnung

Vorschau und Live-Seite nutzen dasselbe Backend. Die Anfrage-Funktion nimmt nur die aktuelle Fassung der Kundenbedingungen an (`auftraggeber-f3286b1d62fcfb2b`). Website und Serverfunktionen können nicht im selben Augenblick wechseln.

Zwischen beiden Schritten werden Anfragen über das Buchungsformular mit dem Hinweis „Fassung … nicht aktuell. Bitte laden Sie das Formular erneut“ abgelehnt. Es gehen keine Daten verloren und es entsteht kein falscher Auftrag, aber Kunden können in dieser Zeit nicht absenden. Eine Übergangslösung, die beide Fassungen annimmt, wurde bewusst nicht gebaut: Sie würde Bedingungen speichern, die der Kunde so nicht gesehen hat.

Empfohlener Ablauf in einer ruhigen Zeit (abends oder am Wochenende), Dauer der Lücke wenige Minuten:

1. ZIP entpacken und bei IONOS in einen Nebenordner hochladen (noch nicht aktiv).
2. Serverfunktionen bereitstellen (Liste unten).
3. Sofort danach den Nebenordner zum Website-Ordner machen bzw. dessen Inhalt hineinkopieren.
4. `https://www.kraftfahrer-mieten.com/version.txt` muss den Commit dieses Pakets zeigen.
5. Formular auf `/lkw-fahrer-buchen` neu laden und Tarifauswahl prüfen; eine echte Testanfrage nur nach eigener Entscheidung.
6. Rückweg: alter Website-Ordner zurück und Funktionen auf den vorherigen Stand – beides gemeinsam.

### Bereitzustellende Funktionen (13, unverändert auch nach der Ortskorrektur der Zuweisung)

`submit-fahrer-anfrage`, `send-fahrer-anfrage-email`, `send-customer-assignment-notice`, `send-customer-assignment-notice-test`, `respond-invite`, `driver-contract`, `send-driver-confirmation`, `admin-assign-driver`, `admin-approve-job`, `approve-driver-and-send-jobs`, `broadcast-job-to-drivers`, `send-driver-newsletter`, `driver-info-newsletter`.

Ermittelt aus allen seit `33e15e90` geänderten Serverdateien samt gemeinsamer Module. Annahme: Der bereitgestellte Serverstand entspricht `33e15e90`; das lässt sich von hier nicht belegen. Keine Datenbankänderung nötig.

## Offene Punkte

- Echte Prüfung als Administrator in der Vorschau: Anmeldung/60-Minuten-Abmeldung, Unterlagen öffnen, Vertragseinladung, Zuweisung.
- iPhone-Foto (HEIC) beim Unterlagen-Upload ungeprüft.
- Apache-Regeln nur am Paket geprüft, nicht live.
- Vertragsentwurf § 3 braucht rechtliche Prüfung und eigene Freigabe.

## Nachtrag 09.12.2026: Zahlungsziel für neue Kundenaufträge

- Neue Fassung der Kundenbedingungen `auftraggeber-f3286b1d62fcfb2b` (vorher `auftraggeber-37ee992f77d0d677`): wöchentliche Rechnung jeweils freitags über erbrachte Leistungen, Zahlung innerhalb von 2 Bankarbeitstagen nach Rechnungserhalt ohne Abzug (Montag bis Freitag, ohne bundesweite gesetzliche Feiertage), individuelle Zahlungspläne haben Vorrang, frühere Fassungen gelten für ihre Aufträge fort.
- Bestandsschutz: Jede Anfrage trägt ihren bei Bestätigung gespeicherten, unveränderlichen Bedingungstext. Stand 09.12.2026: 5 Anfragen mit Fassung `b598fc8b…` und 1 Anfrage vom 09.12.2026 13:34 UTC mit Fassung `37ee992f…`, alle mit 7 Kalendertagen; 79 ältere ohne gespeicherte Fassung.
- Für diese Änderung allein ist nur `submit-fahrer-anfrage` gemeinsam mit der Website bereitzustellen (Reihenfolge und Ausfallwarnung wie oben). Kundenmails nennen kein Zahlungsziel und bleiben unverändert.
