# Ortserkennung bei der Zuweisung (03.12.2026)
- [x] Nur gekennzeichnete Notizzeile (Treffpunkt:/Einsatzort:/Einsatzanschrift:) gilt als abweichender Ort; 275 Server-, 289 Website-Tests, Build und Exportprüfung bestanden. Kein Deploy/Upload; echte Adminprüfung offen.
# PowerShell-Auslieferungsprüfung (26.11.2026)
- [x] GitHub main 9b180310 einschließlich 8102377d: 716 versionierte Dateien bytegleich; beide GitHub-Actions-Läufe erfolgreich. Frisches npm ci, Build, 22/22 Validator und vollständiger PowerShell-7.7-Linux-Export nach kraftfahrer-fertig bestanden; kritische Dateien und Apache-Identität geprüft. Nur Erfolgsmeldung hinter Bereinigung verschoben, acht PowerShell-Schutztests ergänzt und in vorhandene CI aufgenommen; 18 Skript-/Exporttests und 35 isolierte Registrierungsprüfungen bestanden. Alter Bereinigungsfehler reproduziert. Keine Website-/Backendänderung, Veröffentlichung, Mails oder Uploads. Windows 5.1/Desktop nicht ausgeführt; GitHub-Sync des neuen Abschlusscommits nach Rundenende noch zu prüfen.
# Fahrerregistrierung: zwei Pflicht-Checkboxen und Verfügbarkeit (26.11.2026)
- [x] Formular, Speicherweg, Administratoranzeige und Zustimmungsnachweise geprüft; zwei Pflicht-Checkboxen und drei Verfügbarkeiten mit Datumsprüfung umgesetzt, bestehendes Textfeld ohne Migration.
- [x] 207 Regeltests und neun isolierte Formular-/Adminanzeigen bei 1280/390/320 px ohne echte Registrierung oder Mail; Serveränderung ausschließlich nicht aktiver Entwurf unter preview/fahrer-registration.
- [x] Freigegebene selektive Aktivierung (26.11.2026): ausschließlich fahrerwerden erfolgreich deployt, SHA-256 22b8be53b89ae05acc4483ceb70c98ad5bb4b0151718b96c6df4e6ac4c914826. 209 Website-/Handler- und 16 Deno-Tests bestanden; drei vorhandene Live-Smoke-Aufrufe HTTP 200 ohne Schreiben/Versand. 44 Profile samt Hash fa9d2cdd2349fe89a158371edb1b164c und 1.754 Mailprotokolle unverändert. Keine Migration/Frontend-Veröffentlichung.
- [ ] Vollständiger produktiver Registrierungs-/Admin-Livedurchlauf bleibt ausgeschlossen: echte Registrierung und Mail ausdrücklich verboten, angemeldete Admin-Liveabnahme nicht verfügbar. Positive Speicherung ist über den tatsächlichen Handler mit isolierten Abhängigkeiten nachgewiesen; Live-Smoke prüft nur Erreichbarkeit, nicht Speicherung.
# Technischer Optimierungsplan mit Desktop-Schutz
# SEO-/Sicherheitsabschluss (11.11.2026)
- [x] Fahrerinfos-H1 und Datumszugriff korrigiert; Desktop-/Mobilabmessungen und Texte unverändert, Kundenmail-Typprüfung bestanden.
- [x] npm-Audit 23→15 (high 3→2), gezielte kompatible Updates; beide aktuellen Locks angeglichen, veraltetes binäres Lock entfernt. Risiken in docs/seo-sicherheitspruefung-2026-11-11.md dokumentiert.
- [x] Frisches npm ci und Build, 22/22 Validator und echte Apache-/Live-HTTP-Prüfung; 140 Website-, 160 isolierte Server- und 6 Exporttests bestanden. Website-Typprüfung grün; übrige Serverprüfung meldet drei bestehende Resend-SDK-Typfehler, dokumentiert und operativer Versand unverändert.
- [x] GitHub main 0fd9eb8de2961645cc334795d2a3e4c403bd2cea enthält H1-, Audit-, Lock- und Typfehlerkorrekturen bytegleich (geprüft). Danach lokal neu bauen; kein IONOS-Upload.
# GitHub-/PowerShell-Abschlussprüfung (11.11.2026)
- [x] Frischer öffentlicher GitHub-Klon von main: 33f4adf6e7907452bc6aa88107f70fe42776d640, alle 671 versionierten Dateien identisch; npm ci --legacy-peer-deps und npm run build einschließlich 22/22 Seiten erfolgreich.
- [x] PowerShell-Ziel kraftfahrer-fertig, npm ci --legacy-peer-deps und unveränderte dist-Kopie inklusive versteckter Dateien korrigiert; echter PowerShell-Parser sowie Kopier-/Hashprüfung und finale 22/22-Seitenvalidierung bestanden. 140 Website-, 45 isolierte Server-Laufzeittests und 6 Pakettests bestanden; separate Deno-Typprüfung meldet bestehenden optionalen Arraywert in customer-booking-confirmation.tsx:29, keine Serveränderung im reinen Exportauftrag.
- [x] Vorherigen Skriptabschluss nachgewiesen: d1e6407b8d60fd079e989be4707bfab8683683ba (siehe abgeschlossenen Bericht); aktueller SEO-Abschluss separat oben.
# Fernfahrer-Wochenpreis (09.11.2026, ausschließlich Vorschau)
- [x] Exklusive Fernverkehr-Auswahl erhalten; je 5 abrechenbare Einsatztage exakt 2.121,06 € netto, zusätzliche Tage 450 €, keine Zuschläge oder Admin-/DB-Einstellung; vorbereitete Mailquellen angeglichen.
- [x] 113 Frontend-Regeltests und 2 isolierte Bestätigungstests bestanden; Formular bei 1280/390 px: 8 Tage 3.471,06 € netto / 4.130,56 € brutto, Rückwechsel CE 2.933,75 €. Automatische Prüfung OK; keine echte Buchung/Mail oder Bereitstellung/Veröffentlichung. Bestehende ältere IONOS-/Admin-Liveabnahmen bleiben separat blockiert.
# Vollständiges IONOS-Paket (Auftrag 03.11.2026)
- [ ] Aktuelles Produktionspaket mit 22 Seiten erstellen und prüfen: kein dist vorhanden; manueller Projektbuild in dieser Arbeitsumgebung nicht zulässig, kein unterstützter Build-Export nachgewiesen.
- [ ] Verwaltung angemeldet ohne echten Versand prüfen: external_unmanaged, keine verfügbare Administrator-Sitzung; vorhandene isolierte Prüfungen ersetzen Liveabnahme nicht.
- [ ] ZIP erst nach vollständiger Produktionsdateiprüfung bereitstellen; keine Veröffentlichung/kein IONOS-Upload und keine echten Buchungen/E-Mails.
# Abschlussprüfung vor IONOS (03.11.2026)
- [x] Ausschließlich Unterkunftstext auf Eventseite ersetzt. Vier Eventtätigkeiten vorhanden und auswählbar nach Auswahl bestehender Spezialfahrzeug-Hauptkategorie; kein Defekt, keine Formularlogik geändert.
- [x] 96 Frontend-Regeltests, 56 Deno-Versand-/Wiederholungsprüfungen und 4 Prerender-/Paketregeltests bestanden. Tatsächliches Eventformular lokal abgefangen, Kostenvorschau und alle vier Datenflüsse geprüft; Vertragsmail-Wiederholung isoliert im Browser Fehler→Erfolg geprüft. 22 Sitemap-Seiten Desktop/Mobil besucht: 21 mit H1, bestehende /fahrer-infos ohne H1; keine Laufzeitfehler. Keine echten Mails/Buchungen, keine Bestands-/SEO-/Preisänderung.
- [ ] Vollständige IONOS-Uploadbereitschaft nicht bestätigt: aktuelles Produktions-dist mit 22 validierten Prerender-Dateien fehlt. /fahrer-infos besitzt bereits keine H1; die bestehende Prerender-Prüfung berücksichtigt diese Ausnahme ausdrücklich, daher kein zusätzlicher Fehler und keine Änderung. Authentifizierte Verwaltungs-Liveabnahme mit externem Supabase nicht verfügbar; isolierte Tests ersetzen sie nicht. Keine Veröffentlichung/kein Upload.
# Showtruck-Leistungsbereich Startseite (nur Vorschau)
- [x] Genau eine Bild-Text-Kachel nach Begriffsklarstellung vor ProductCards mit freigegebenem Text und zwei Links ergänzt; Formular unverändert, daher keine neue Vorauswahllogik.
- [x] KI-generiertes Bild als WebP 640/1024 px (40/88 KB), Lazy Loading, feste Seitenverhältnisse und Alt-Text. 27 Tarif-/Event-/Kostentests bestanden; Bild/Links/Formular bei 1280/390/320 px geprüft; SEO, bisherige Texte und Links bei Desktop/Mobil identisch. Neuer Bereich ohne Überlauf; bekannter 320-px-Seitenüberlauf unangetastet. Keine Buchung, Mail, Veröffentlichung oder IONOS-Upload; Leistungskennzahlen nicht als verschlechterungsfrei nachgewiesen.
# Aktivierung Eventtätigkeiten in Bestätigungsmails (Freigabe 03.11.2026)
- [x] Ausschließlich geprüfte Weitergabe/Anzeige in beide bestehende Versandfunktionen und Vorlagen übernommen; exakte Übereinstimmung mit Entwürfen außer Importpfaden/Serverstart bestätigt.
- [x] Bestehende vier Event-Datenflussprüfungen auf tatsächliche Handler übertragen; insgesamt 15 Deno-Prüfungen bestanden, einschließlich Kostenvorschau/Hotelbudget/Bestätigung und simuliertem Versandfehler. Keine echten Buchungen/Mails.
- [x] send-fahrer-anfrage-email und submit-fahrer-anfrage erfolgreich produktiv bereitgestellt; Webseiten/SEO/Preise/Buchungslogik/Bestandsdaten unverändert. Verwaltungsoberfläche und Eventauswahl bleiben bis zum Nutzer-IONOS-Upload Vorschau; keine Veröffentlichung/kein Upload.
# Eventauswahl im Buchungsformular (nur Vorschau, 03.11.2026)
- [x] Vier Tätigkeiten im bestehenden Spezialfahrzeugfeld ergänzt; vier Hauptkategorien und 489-Euro-Tarif erhalten.
- [x] Bestätigungsweitergabe als ungeschaltete Entwürfe unter preview/event-booking vorbereitet; Fahrerangebot nutzt vorhandenes Feld fahrzeugtyp, Bestands-Snapshots unverändert.
- [x] 27 Vitest- und 4 isolierte Deno-Tests sowie Browserauswahl/Kostenvorschau/abgefangene Formularübertragung bestanden; keine echten Buchungen/Mails oder Bereitstellung/Veröffentlichung. Produktive Bestätigungsaktivierung wartet auf ausdrückliche Freigabe.
# Versandfehler Fahrerangebote und Vertragsmails (03.11.2026)
- [x] Fehlgeschlagenen Angebotsversand mit unverändertem gültigem Link/Angebot wiederholbar gemacht; Verwaltung unterscheidet bestätigten/übersprungenen Versand.
- [x] Vertragsmail-Wiederholung im bestehenden Vertragsstatus-Bereich für freigeschaltete Fahrer erreichbar; mail-only-Serverweg ohne Freischaltung, neue Links, Angebote oder Adminmail.
- [x] 41 Deno- und 5 Vitest-Prüfungen sowie isolierte Browserprüfung bestanden; keine echten Mails/Vorgangsänderungen. Beide Serverfunktionen bereitgestellt; Verwaltungsänderungen auf IONOS erst nach gesondertem Upload.
# Showtruck- und Eventfahrer (Vorschau)
- [x] Zusätzliche Freigabe: nur neue Leistungsseite um Musical-/Veranstaltungstourneen, Messetransporte, Bühnentechnik und separat vereinbarbare Tourneepauschalen ergänzt; 26 Tests und Browserprüfung bei 1280/390/320 px bestanden. Übrige Seiten, Formulare, Navigation, Preise und Versand unverändert; nichts veröffentlicht.
- [x] Spezialfahrzeug-Preisübersicht um freigegebene Einsatzarten ergänzt, bestehende Preise/Konditionen erhalten.
- [x] /showtruck-eventfahrer mit bestehender Buchungsmöglichkeit, Links von Leistungs-/Preisseiten und zusätzlichem Sitemap-Eintrag vorbereitet.
- [x] 26 automatisierte Prüfungen bestanden; Seite, Suchmaschinenangaben und Buchungssprung bei 1280/390/320 px geprüft, automatische Prüfung OK; keine Buchung, E-Mail oder Veröffentlichung. Veröffentlichung wartet auf ausdrückliche Nutzerfreigabe.
# Zukünftige verbindliche Fahrerangebote (Freigabe 30.10.2026)
- [x] Unveränderliche Versandbasis v2 für neue Angebote und alte v1-Darstellung bestehender Angebote gesichert; keine Auftrags-/Nachweisänderungen.
- [x] Einsatzangaben und interne Netto-Vergütung in Fahrermail/Annahmeseite einheitlich ergänzt; Kundenkosten unverändert getrennt.
- [x] Beide Verwaltungsdialoge und beide Speicherwege trennen Firma/Ansprechpartner; keine Bestandskorrektur.
- [x] 35 Deno- und 45 Vitest-Prüfungen ohne echte Buchungen/Mails/Annahmen sowie isolierte Browserprüfung bestanden; drei Serverfunktionen bereitgestellt. Otte/Kessner-Daten/Nachweis nur lesend nachgeprüft, Details docs/verbindliche-fahrerangebote-korrektur.md.
# Fahrer-E-Mail-Vorschau und Vergütung
- [x] Tatsächliche Registrierungs-/Freischaltungs-/Angebotsvorlagen und Spaltenmetadaten geprüft; individuelle Fahrtkosten und bezifferte Mehrstunden fehlen als eindeutige Vergütungsquelle.
- [x] DEV-only /admin/email-vorschau mit fünf kompakten Entwürfen, unveränderten Antwortweg-Varianten und getrenntem Cent-Rechner ohne Versand/Datenzugriff erstellt.
- [x] 20 Vergütungsregeltests und 9 unveränderte Freigabetests bestanden; fünf Entwürfe bei 1280/390 px geprüft, Betragsrechnung und Sperre fehlender Fahrtkosten bestätigt, automatische Prüfung OK. Bericht docs/fahrer-email-vorschau.md.
- [ ] Integration in produktiven Versand bleibt gesperrt: benötigt Freigabe für Serveränderungen und eindeutige vereinbarte individuelle Vergütungsquelle; aktuelle Versandfunktionen bewusst unverändert.
# Fahrerregistrierung und manuelle Freischaltung
- [x] Registrierung, Vertragsentscheidung, Administratoranzeige und Angebotswege ausschließlich lesend geprüft: Registrierung pending, Vertragsannahme ohne Freischaltung; serverseitige Unterlagenprüfung fehlt.
- [x] Vorschau-Unterlagenprüfung, Vertragsanzeige und Registrierungs-Unterlagenhinweise umgesetzt; beide E-Mail-Entwürfe und § 4 Abs. 2 ausschließlich in docs/fahrerfreischaltung-vorschau.md vorbereitet, produktive Vorlagen und Vertragsmodule unverändert.
- [x] Isolierte Desktop-/Mobilprüfung mit simulierten Daten/Antworten: keine Freigabe ohne beide Prüfbestätigungen, genau ein manueller simulierte Aufruf danach; keine echte Freigabe oder Mail. Weiterleitung unverändert.
- [ ] Vollständige serverseitige Durchsetzung und Aktivierung der E-Mail-/Vertragsentwürfe: warten auf gesonderte Freigabe für unmittelbar produktive Funktionsänderungen; reine Vorschau kann diese Schutzregel nicht durchsetzen.
# IONOS-Freigabehindernisse
- [x] Sämtliche lokalen Aufrufer geprüft; unbenutzter submit_job_request für PUBLIC/anon/authenticated/service_role gesperrt. Drei Rollenaufrufe ohne Einfügung getestet; alle 79 Anfragen samt Prüfsumme unverändert. Aktiver Edge-/Adminweg bleibt unverändert; Legacy-Datenschutzfallback ausdrücklich erhalten.
- [x] Vollständiger GitHub-Baum guenterkiller/kraftfahrer-rentals-hub/main (0192afe1bc6b1a07da88627c260ce611d90fd7bd) entspricht dem aktuellen Stand bis auf die neuen Sicherheits-/Skript-/Architekturänderungen; anderes Repository zuletzt nicht öffentlich erreichbar. PowerShell auf nachgewiesenes Repository/main mit Clone-Abbruch und Commitausgabe umgestellt.
- [x] 53 Frontend-Regeltests, 8 isolierte Servertests, 4 Prerender-Regeltests und tatsächlicher Handler mit simulierten Speicher-/Versandabhängigkeiten bestanden; automatische Prüfung build OK. Keine Buchungen, E-Mails oder IONOS-Veröffentlichung.
- [ ] Vollständiges Produktionspaket verifizieren: automatische Prüfung liefert hier kein dist; manueller Projektbuild ist durch die Ausführungsumgebung gesperrt. Neues GitHub-Skript/Migration nach Synchronisation erneut prüfen; vollständige Uploadfreigabe bleibt ausstehend.
# Kundenbestätigung bei neuen Anfragen
- [x] Bestätigungsweg, Altformular-Ersatzprüfung und aktuelle Datenbankfelder/Zugriffsregeln lesend geprüft; konkreten technischen Plan für minimalen Nachweis und Administratoranzeige erstellt.
- [x] Nach Planfreigabe fünf optionale Nachweisfelder, atomaren Speicherweg, Serverzeit und Änderungs-/Nachtragschutz sowie deutsche Administratoranzeige umgesetzt; Altformular ohne behaupteten Nachweis erhalten.
- [x] 53 Regeltests, ein Deno-Test, isolierter tatsächlicher Anfragehandler und Desktop-/Mobilprüfung bestanden; Datenbankschutz mit zurückgerollten Prüfeinträgen geprüft, alle 79 bestehenden Anfragen unverändert. Anfragefunktion eingespielt; Bericht unter docs/kundenbestaetigung-pruefbericht.md.
- [ ] Altformular-Ersatzweg nach IONOS-Upload prüfen und nur mit gesonderter Freigabe entfernen; Upload/Veröffentlichung nicht freigegeben. Produktive End-to-End-Abnahme ohne echte Anfrage und externe Admin-Sitzung nicht durchgeführt.
# Sichere Löschverwaltung in Supabase
- [x] Dauerhafte atomare SQL-Editor-Löschfunktionen für Fahrer und Kundenaufträge sowie serverseitige Schutzprüfung eingerichtet; keine Archivierung oder Mails, keine neuen Sicherheitswarnungen.
- [x] Direkte Tabelleneditor-Löschung gegen Verlust geschützter Geschäfts-/Vertragsnachweise abgesichert; direkte Löschung, Funktionen, E-Mail-Bestätigung, Schutz/Rollback und anonyme Zugriffssperre mit zurückgerollten Beispieldaten geprüft; Prüfsummen der Bestands-/Auth-Daten unverändert.
- [x] Drei benannte Profile nachkontrolliert: zwei TEST-Profile zuvor gelöscht, drittes Testprofil nach ausdrücklicher Bestätigung des Administrators als selbst angelegter Testeintrag ebenfalls entfernt.
- [x] Günter-Testprofil einschließlich Vertragsnachweis, Vertragseinladung und 21 Angebotsverknüpfungen gelöscht; Fahreradresse wieder frei; Löschschutz in derselben Transaktion wiederhergestellt und mit zwei Prüfungen getestet.
- [x] Deutsche Bedienanleitung unter docs/supabase-loeschverwaltung.md erstellt; Registrierung/Vermittlung nur lesend geprüft, keine Mails oder Veröffentlichung.
# Fahrervertragseinladungen
- [x] Vorhandene Administratoransicht und Profilverknüpfung lesend geprüft; Umsetzungsvorschlag freigegeben.
- [x] Deutsche lesende Einladungsübersicht mit Namens-/E-Mail-Suche, gespeicherter Version, Einladungsdatum und vorhandenem Profilzugang ergänzt; keine Tabellen- oder Serveränderung.
- [x] Sieben Status-/Such-/Vertragsregressionstests bestanden; isolierte Desktop-/Mobilanzeige, Suche und Profilzugang ohne Schreibzugriffe geprüft; automatische Build-Prüfung OK.
- [ ] Authentifizierte Live-Abnahme: externe Supabase ohne verfügbare Administrator-Sitzung; isolierte Anzeigeprüfung ersetzt diese Abnahme nicht.

- [x] Laufenden Plan um verbindlichen Erhalt von Desktop/Mobil, Einzelprüfungen und Rücknahme bei nachgewiesener Verschlechterung ergänzt; überarbeiteter Plan zur Prüfung vorbereitet, keine Umsetzung.
- [x] Ausschließlich Stufe 1 probeweise umgesetzt, Desktop/Mobil vorher/nachher und erneut gemessen; keine verlässlich verschlechterungsfreie Abnahme, daher vollständig zurückgenommen. 21 Seitenzustände je Geräteklasse unverändert, bestehende Tests bestanden; Prüfbericht dokumentiert Produktions-Prerender-/Messgrenzen. Alle anderen Stufen gesperrt; keine Veröffentlichung, Uploads oder E-Mails.

# Übernachtungskosten mit Fernfahrer-Ausnahme
- [x] Freigegebene Regelung auf Preise & Ablauf und tarifabhängig in Kunden-/Admin-Anfragevorlagen ergänzen, ohne Preis-/Formular-/SEO-Änderung.
- [x] 7 isolierte Tests beider Anfragevorlagen, 10 Text-/Tarifregressionstests und Browserprüfung bei 320/375/390/768 Pixel bestanden; keine echten Anfragen oder Mails; automatische Build-Prüfung OK.
- [x] Beide Anfrage-Mailfunktionen nach Freigabe aktiviert; technische Erreichbarkeit geprüft.
- [ ] Echte Testanfrage normal/Fernfahrer: wartet auf gesonderte Freigabe.

# Technische IONOS-Prüfung und mobiler Überführungs-CTA
- [x] Einheitliche Apache-Konfiguration; Paket übernimmt die geprüfte Datei unverändert, Abbruch bei Build-/Validierungsfehlern.
- [x] Export umfasst alle 21 unveränderten Sitemap-URLs; HTML-Abnahme und 21 aus der Vorschau erzeugte Testdateien erfolgreich geprüft.
- [x] Tatsächlicher Produktions-dist-Abnahmelauf: „npm run build“ ausgeführt, Ausstieg 0, 21/21 vorgerenderte HTML-Dateien samt Canonical, Meta/OG und Inhalt geprüft.
- [x] Überführungs-CTA mit Umbruch und variabler Höhe; Formularfunktion unverändert.
- [x] Echter Apache 2.4: 21 HTTP-HTML-Antworten, 20 Slash-301, Querystrings, Direktdatei-Redirects, Assets und SPA-Fallback; Mobilprüfung bei 320/375/390/768 Pixel bestanden.
- [ ] IONOS-Live-Abnahme nach künftigem freigegebenem Upload; derzeit ausdrücklich kein Upload und keine Veröffentlichung.

# SEO-Freigabe A, B und D
- [x] A: Keine Widersprüche gefunden; Fahrzeugverantwortung in der vorhandenen FAQ präzisiert, FAQ-Auszeichnung folgt demselben Text.
- [x] B: Bestehende Startseiten-Linkzeile um /lkw-ueberfuehrung ergänzt; bisherige Links unverändert.
- [x] D: Je eine Überführungskarte auf /lkw-fahrer-buchen und /fahrer-fuer-speditionen ergänzt; bestehende Karten unverändert.
- [x] C: Nur geprüft: ursprüngliche Karte nicht eingebunden; problematischer Begriff in Service-Auszeichnung von /mietfahrer vorhanden; keine Änderung.
- [ ] E/F: Rankings und Klickzahlen warten auf zugängliche Google-Search-Console-Verbindung oder Nutzerexport; keine Verbindung verfügbar, Seitentitel unverändert.
- [x] Automatische Build-Prüfung „build OK“, alle drei internen Links im Browser und FAQ-Auszeichnung erfolgreich geprüft; Änderungsbericht abgeschlossen, nichts veröffentlicht.

# Auftragsstornierung
- [x] Status-Trigger und Versandzugänge lesend prüfen: Funktion vorhanden, aber kein aktiver Trigger daran gebunden.
- [x] Ausschließlich bestehenden RESEND_API_KEY wiederverwenden; kein neues Secret oder neuer Schlüssel.
- [x] Admin-Stornierung und zwei freigegebene Fahrer-Mails mit strengem Filter umgesetzt, ohne Schema-/RLS-Änderung.
- [x] Sechs isolierte Tests, Funktionstypprüfung und automatische Build-Prüfung erfolgreich; Edge-Deployment bestätigt.
- [x] Nachweisbericht mit Grenzen der Live-Prüfung liefern.
- [ ] Authentifizierter kompletter Stornierungsablauf samt bestehendem Resend-Laufzeitzugang: externe Supabase ohne verfügbare Admin-Testsitzung; reale Testmails nicht freigegeben.

# Mobile Darstellung und Storno-Grundlagen
- [x] Cookie-Schaltflächen bei 320 px: Umbruch nur unter 360 px, alle drei Buttons vollständig sichtbar; Zustimmungslogik unverändert, akzeptieren/speichern/ablehnen geprüft.
- [x] Automatische Build-Prüfung OK, 12 Tests und 4/4 Prerender-Prüfungen bestanden; Layout ab 375 px und am Computer unverändert.
- [x] Zwei Buttons im Abschnitt „EU-Fahrer willkommen" (Startseite): Textumbruch nur unter 360 px freigegeben und umgesetzt; bei 320/359 px vollständig im Kasten, ab 360 px nachweislich unverändert (keine Umbrüche, gleiche Höhen).
- [x] Selbe Sektion, beide Altfehler behoben (freigegeben): Textumbruch nun unter 470 px, Buttons unter 800 px untereinander; bei 360–1280 px bleibt der Text vollständig in der Button-Fläche und die Seite lässt sich nirgends seitlich schieben.
- [x] Produktions-Build nach der Korrektur: Ausstieg 0, 21/21 vorgerenderte Seiten geprüft.
- [x] Beide Buchungs-Mailfunktionen neu eingespielt (interne Benachrichtigung, Kundenbestätigung); Erreichbarkeit ohne Mailversand geprüft (405 bzw. 403 wie erwartet).
- [ ] Stornierungsbedingungen bleiben unverändert; Kalkulationsgrundlagen 349 € / 329 € (1.645/5) / 450 € / 489 € netto je Einsatztag notiert, Rechtprüfung der Pauschalen 80 %/100 % offen.
# Veröffentlichung
- [x] Sicherheitsprüfung vor der Veröffentlichung: keine kritischen Befunde; zwei Warnungen (offene Schreibregeln für Seitenaufruf- und Messwertetabellen) und ein Hinweis (Schutz vor geleakten Passwörtern aus).
- [ ] Veröffentlichung nicht erfolgt: die Veröffentlichungsanfrage wurde zweimal abgelehnt; nichts ist live, IONOS-Upload ebenfalls nicht erfolgt.
- [ ] Bei exakt 320 px: das lange Wort in der Überschrift „Kundenbewertungen & Erfahrungen" erzeugt 13 px seitlichen Spiel; rein optische Korrektur (Wortumbruch) wartet auf Freigabe.

# Vermittlungsvertrag Fahrer (Abschlussauftrag)
- [x] Vertrag v2 mit § 6 Nr. 2 (12 Monate), § 7 Nr. 2 (Verschulden, Anrechnung), § 7a; ohne 2.500 €, ohne Festanstellung.
- [x] Persönliche Vertragsseite, 14-Tage-Link, Annahme/Ablehnung mit unveränderlichem Nachweis; Ablehnung deaktiviert + sperrt Werbe-Mails.
- [x] Angebotsmail angepasst; Registrierungshäkchen; Adminstatus + Linkerzeugung ohne Mail; Stichtagsschalter aus.
- [ ] Einspielen der Serverfunktionen und Live-Durchlauf: wartet auf Freigabe.
- [ ] Versand der Vertragslinks an die 41 Fahrer: wartet auf Freigabe.

# Build-Ursachenanalyse Windows (lesend)
- [x] GitHub main = Projektstand d945567d; Annahmeseiten-Änderung enthalten.
- [ ] Sauberer Testbuild aus frischem Klon: wartet auf Freigabe; erste Windows-Fehlermeldung von `npm run build` fehlt noch.

# Kurzes Fahrer-Angebot MIAG/Scholz
- [ ] Kurzmail + Annahmeseite nur mit Endbetrag nach Provision (450 € Fahrersatz, 20 %, 360 €/vergüteter Tag); Konflikt 8 Tage vs. CE-Woche/Wochenende markieren, Bestand unverändert: wartet auf Klärung (vorheriger Auftrag liegt mir nicht vor).
# Kurze Fahrerangebotsmail, Vertraulichkeit, IONOS v3 (10.11.2026)
- [x] Kurzmail als Standard (send-driver-confirmation), CE-Woche/Wochenende-Widerspruch sperrt Betrag; respond-invite, admin-assign-driver, send-driver-confirmation bereitgestellt.
- [x] Kundenmails automatisiert geprüft: keine Verstöße. 140 Deno- + 125 Vitest-Prüfungen bestanden.
- [x] Druckübersicht v2 (164 S.) und ionos-upload-fahrerexpress_v3.zip (113 Dateien, 22/22 Seiten).
- [ ] GitHub main (13f3b35) ≠ Projektstand vor dieser Runde (8cd9681); Abgleich nach Rundenende durch Nutzer prüfen.

# Fernverkehr-Klarstellung (10.11.2026)
- [x] 450 €-Satz nur Fernverkehr, CE-Konflikt gesperrt, Wochenend-Kalendertage nicht automatisch vergütet; Tests, Druckübersicht v3, Serverfunktionen live.
- [ ] MIAG-Auftrag: Tarifart in der Verwaltung auf Fernfahrer stellen und vergütete Tage festlegen – wartet auf Inhaber.
- [ ] Website-Paket mit Dialogtext erst beim nächsten Upload durch Inhaber.

# Kurze operative Mails (10.11.2026)
- [x] Kunden-Eingangsbestätigung, Zuteilung, No-Show, Fahrerangebot, Annahmebestätigung, Auftragsbenachrichtigung gekürzt; Tests + Kurzübersicht; Funktionen live.
- [x] Windows-Build-Ursache (veraltete package-lock, Peer-Konflikt) behoben; Paket v4.
- [ ] Upload IONOS durch Inhaber.
# Abschlussauftrag Kurzmails (10.11.2026)
- [x] Kunden-Fernverkehrsmail: Einzeltag und vergünstigte Woche als getrennte Tarifoptionen; Tarife unverändert.
- [x] Baumaschinen-Testdaten passend; Fernverkehr-Wochenende nicht pauschal gesperrt; Zuteilungsmail ohne Schweigen-gilt-als-bestätigt; keine erfundene Adresse.
- [x] Tests, PDF v2, IONOS v5. GitHub-Abgleich nach Rundenende durch Nutzer zu prüfen.
# Abschlussprüfung Fernverkehr-Unterkunft (10.11.2026)
- [x] Kunden-Eingangsbestätigung Fernverkehr: Unterkunft „Übernachtung im Führerhaus/LKW (vorbehaltlich gesetzlicher Ruhezeiten); keine Hotelkosten" statt „Keine Übernachtung erforderlich"; nur Anzeige, keine Kosten. Tests CE Tag/Woche und Fahrerbetrag unabhängig vom Kundenpreis ergänzt; 152 Deno + 126 Vitest bestanden; Kurzübersicht v3 und IONOS-Paket v6.
# QS operative E-Mails (10.11.2026)
- [x] Fernverkehr-Kundenmail ohne erfundenen Gesamtbetrag bei offenen Ruhetagen, 45-Std.-Wochenruhe-Hinweis, Zuteilungsmail mit Wochenpreis, Fahrerangebot ohne Einsatzort gesperrt; 153 Deno + 126 Vitest bestanden; Kurzübersicht v4, Prüfbericht, IONOS v7.
- [ ] Buchungsformular-Vorschau Fernverkehr zählt Kalendertage (wartet auf Freigabe, Bestandsschutz).

# Versandsperre unvollständiger Fahrerangebote (10.11.2026)
- [x] Gemeinsame UI-/Serverprüfung: ausdrücklich bestätigte Rate, Einheit und vergütete Menge sowie konkreter bestätigter Einsatzort in bestehender Zuteilungsnotiz; vor Zuteilung/Token/Versand sperren, keine Ersatzmail, keine Bestandsänderung. Drei betroffene Funktionen bereitgestellt.
- [x] 116 isolierte Servertests und 136 Website-Regeltests bestanden; beide geänderten Handler Deno-geprüft. Tatsächlicher Dialog bei 1280/390 px mit abgefangenen Testantworten durchgespielt; keine authentifizierte Liveabnahme (external_unmanaged). PDF/HTML v5 erstellt, alle 27 Druckseiten angesehen.
- [ ] GitHub: main am Ende weiterhin 2485153633819551db77b730a43b9faa74ea52f4, neuer Quellstand noch nicht enthalten; Sync-Erfolg daher nicht bestätigt.
- [ ] Neues vollständiges IONOS-Paket: kein aktuelles dist oder unterstützter Produktionsartefakt-Export verfügbar; manueller Projektbuild in dieser Umgebung nicht zulässig. Vorhandenes v7 enthält die neue Verwaltung nicht und darf nicht als aktualisiertes Paket ausgegeben werden. Nutzer-PowerShell-Build erst mit synchronisiertem Quellstand.

# Restfehler v4/v5 Fahrerangebote (10.11.2026)
- [x] Fehlender Fahrersatz/vergütete Einheiten/Einsatzort: nur Verwaltungsfehler, 0 Fahrer-Mails (Servertests); Versand zusätzlich gesperrt, wenn Angebotskopie keinen bestätigten Einsatzort enthält; send-driver-confirmation bereitgestellt.
- [x] Buchungsformular Fernverkehr mit Wochenende ohne Gesamtbetrag wie Kundenmail; Kundentarife unverändert.
- [x] Prüfübersicht v6 und IONOS-Paket v8 (22/22 Seiten) erstellt; GitHub-Abgleich der heutigen Änderung erst nach Rundenende.

## Wochenend-Vorkalkulation & Kundenmail-Versandkopien (2026-11-16)
- [x] Sa/So nur bei gebuchter Wochenendarbeit (Formular, Server, Kundenmail, Admin-Mail); Tests 8.883 € / 13.681,75 €
- [x] Altbestand Völklingen nur mit Admin-Hinweis, unverändert
- [x] Unveränderliche Kunden-Versandkopien + Admin-Ansicht, alte Mails „nicht verfügbar“
- [ ] Admin-Ansicht angemeldet prüfen (externes Backend: kein Test-Login möglich)
- [ ] Aufbewahrungsfrist 6 Jahre rechtlich bestätigen

## Kundenprozess mit zwei Status (2026-11-16)
- [x] Kundentexte und operative Kundenmails auf Eingangsunverbindlichkeit und Einsatzbestätigung durch Fahrerexpress angleichen; interne Fahrerstatus erhalten
- [x] Kundenbestätigung serverseitig durch Zuweisung auslösen, von Fahrerpost trennen und stornierte Zuweisungen sperren
- [x] Eingangs- und Einsatzmail vollständig über echte Produktionspfade mit Mock-Datenbank/Mock-Versand nachweisen; Triggerabweichungen berichten
- [ ] Rechtliche „Bestellung“-Klauseln unverändert als separate Freigabeabweichung dokumentieren; Betreiber-/Rechtsfreigabe ausstehend
- [x] Keine echten Mails, Bestandsänderungen, Veröffentlichung oder IONOS-Upload
- [ ] Admin-Ablauf im externen Backend mit echtem Administratorkonto sichtbar prüfen (kein Test-Login verfügbar)

## Fahrer-Auftragsangebot mit gespeicherter Vergütung (2026-11-16)
- [x] Speier/Völklingen nur lesend zugeordnet: allgemeine `job-broadcast`-Interessenmail, `purpose=interest`, keine Zuteilung, kein Fahrersatz und kein Angebots-Snapshot; kein Betrag rekonstruieren
- [x] Persönliches verbindliches Angebot: Vergütungsbox aus unveränderlicher Angebotskopie, Einheit/Zeitraum/CE/Tätigkeit/Ort und motivierende Handlungsaufforderung
- [x] Annahmeseite: Vergütung und vollständige Bedingungen vor Annahme; fehlende Vergütung serverseitig sperren, allgemeines Interesse nicht als verbindliche Annahme darstellen
- [x] Tests mit fehlender/vorhandener Vergütung, Unabhängigkeit vom Kundenpreis, Vertraulichkeit und Mock-Versand ohne reale Schreibzugriffe: 167 Website-, 166 Server-, 6 Skripttests
- [x] Vollständige HTML-/Screenshot-Nachweise aus Originalversand und echter Annahmeseite, produktive Buchungen unverändert nachgewiesen; Betreiberfreigabe abwarten
- [x] Keine echten E-Mails, Bestandsänderungen, Veröffentlichung oder IONOS-Uploads
- [ ] Produktive Freigabe und etwaige Veröffentlichung: wartet ausdrücklich auf Betreiber nach Sichtung der Nachweise

## Automatische Jobangebote nach einmaliger Fahrerfreischaltung (2026-11-17)
- [x] Bestehende Freischaltung, Vertragsannahme, Matching und Versand-/Wiederholungswege lesend geprüft; Peter Drees: aktuelle Annahme 17.11.2026, ein passender freigegebener Völklingen-Auftrag, keine Zuteilung und keine Auftragseinladung/-mail; kein Versand ausgelöst
- [x] Gemeinsamer automatischer Abgleich nach dauerhaft gespeicherter aktueller Vertragsannahme sowie bei Freischaltung mit bereits angenommenem Vertrag; vorher nur Vertragseinladung, keine Angebote
- [x] Atomare Einladungssperre über vorhandenen eindeutigen HMAC-Token, Provider-Idempotenz, gleiche Links bei Wiederholung, Fehlerprotokolle, aktive Zuteilungs-/Ablauf-/Sperr-/Opt-out-Regeln; 190 sichere Server- und 167 Website-Tests bestanden
- [x] Keine echten E-Mails, produktiven Bestandsänderungen, Deployments, Veröffentlichung oder IONOS-Uploads; Originalrenderer-Mail HTML/Desktop/Mobil geprüft
- [ ] Produktive Aktivierung und authentifizierte Liveabnahme nicht erfolgt (ausdrücklich kein Deploy); GitHub-Synchronisation nach lokalem Commit durch Plattform noch nicht verifiziert

## Interessen-Antwortseite: Vergütung und Vertraulichkeit (2026-11-17)
- [x] Gleiche Nettovergütung wie in der ersten Angebotsmail tokengebunden anzeigen; Kundenidentität aus der Serverantwort entfernen
- [x] Zuschlagstext nur bei tatsächlich gebuchten Wochenend-/Feiertagstagen; Unverbindlichkeit bis zur persönlichen Zuteilung konsistent formulieren
- [x] Token-/Datenschutz-/Preis-/Zuschlagstests und echte Seitenvorschau; nur respond-invite bereitstellen, kein Mailversand und keine Live-Datenänderung
- [x] Commit und IONOS-Hinweis berichten; Webseiten-Upload durch Betreiber erforderlich

## Admin-Zuweisungsdialog: CE-Nettovergütung (2026-11-19)
- [x] Bestehende Auftragsdaten und Zeitraum übernehmen; Einsatzanschrift korrigierbar und Kundenname nur im Admin-Dialog
- [x] Beide Bestätigungs-Checkboxen und manuelle CE-Wochenanzahl entfernt; reguläre Mo–Fr-Tage sowie Wochen-/Tages-Netto und Gesamtbetrag automatisch berechnet
- [x] 173 Website-Regeltests sowie isolierte Desktop-/Mobil-Dialogprüfung: 1 Woche = 1.316,00 €, 22 Tage = 5.790,40 €, Provision einmal; keine Zuweisung/Mail/Live-Datenänderung
- [ ] Reale Zuweisung 24.11.–23.12.2026 bleibt durch die unveränderte Serverregel „CE-Wochentarif mit Tagessatz über Samstag/Sonntag“ gesperrt; Aufhebung erfordert separate ausdrückliche Backend-Freigabe außerhalb dieses Auftrags

## Zuweisungs-Einsatzbestätigung: Fahrtkosten und Unterkunftshinweis (2026-11-19)
- [x] Versehentliche Änderung an der Formular-Buchungsbestätigung aus Commit 223654e8 einschließlich der nur dafür angehobenen Längenprüfwerte gezielt zurückgenommen; Datei wieder bytegleich mit dem Stand vor 223654e8
- [x] Ausschließlich `send-customer-assignment-notice`: freigegebene Fahrtkosten- und Unterkunftstexte ergänzt; vorhandene `unterkunft_option`/`unterkunft_obergrenze` aus dem Bestell-Datensatz korrekt wiedergegeben, ohne Option keine erfundene Zusage
- [x] 226 Server-Regressionstests bestanden, 0 fehlgeschlagen; gezielt geprüft: Text nur in der Zuweisungs-Einsatzbestätigung, nicht in der Formular-Buchungsbestätigung, alle drei Optionsfälle sowie fehlende/unbekannte Option; produktiver Handler mit Mock-Versand und vollständiger HTML-/Screenshot-Vorschau unter /mnt/documents/nachweis-einsatzbestaetigung-unterkunft-2026-11-19/
- [x] Kein Versand, keine Live-Datenänderung, kein Deployment und kein IONOS-Upload; späteres Backend ausschließlich `send-customer-assignment-notice` nach Betreiberfreigabe

## Adminbereich: manuellen Kundenmail-Knopf entfernt (2026-11-21)
- [x] Nur `src/pages/Admin.tsx`: die beiden sichtbaren Schaltflächen „Kundenmail senden" (Desktop-Zeile und Mobil-Karte) sowie der ausschließlich dafür verwendete Handler `sendCustomerAssignmentNotice` entfernt
- [x] Automatische Kunden-Einsatzbestätigung bei Zuweisung unverändert (`confirmAndSend` → `sendAssignmentNotifications` → `send-customer-assignment-notice`), Fahrerschaltfläche „E-Mail erneut senden", Mailvorlagen, Dublettenschutz, Serverfunktionen und Datenbank unberührt
- [x] 174 Website-Regeltests mit vitest bestanden (davon 4 Versandketten-Tests), Typecheck ohne Fehler, Build OK; kein Versand, keine Auftragsänderung, kein Deployment, kein IONOS-Upload
- [ ] Webseiten-Upload durch Betreiber erforderlich, damit der Adminbereich ohne den Knopf erscheint

## Verbindliche Fahrer-Zuweisungsmail: Prognosekennzeichnung (2026-11-21)
- [x] Nur `send-driver-confirmation`: Gesamtbetrag als voraussichtliches Nettohonorar und Einheiten als geplante Einsatztage bezeichnet; vollständiger freigegebener Vergütungshinweis direkt unter der Vergütungsbox
- [x] Erste unverbindliche Angebotsmail, Kundenmail, Annahmeseite, Berechnungen, Snapshots, Provision und Annahmelink unverändert; gemeinsamer Renderer nur im Zuweisungszweig umgeschaltet
- [x] 228 Servertests bestanden, 0 fehlgeschlagen, 1 bedingt übersprungen; dynamisch 22 Tage = 5.790,40 € / 263,20 € und 5 Tage = 1.316,00 € / 263,20 €; Originalhandler mit Mock-Versand sowie vollständige HTML-/Screenshot-Sichtprüfung bestanden
- [ ] Aktivierung ausschließlich durch Deployment von `send-driver-confirmation` nach gesonderter Betreiberfreigabe; kein Versand, kein Deployment und kein IONOS-Upload erfolgt

## Fahrer-Annahmebestätigung im Fahrerexpress-Layout (2026-11-21)
- [x] Nur `respond-invite/binding.ts` `confirmationHtml()`: bestehende Hülle + Vergütungsbox mit Prognosekennzeichnung, einfache Nettozeile entfernt
- [ ] Aktivierung nur durch Deployment von `respond-invite` nach Freigabe
