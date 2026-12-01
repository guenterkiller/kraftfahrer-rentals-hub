# Analysebericht: Manuelle Fahreranlage im Vergleich zur öffentlichen Fahrerregistrierung

Nur gelesen und analysiert. Keine Änderung an Code, Datenbank, Serverfunktionen; keine E-Mail, kein schreibender Test, keine Veröffentlichung, kein IONOS-Upload. Umsetzung erst nach gesonderter ausdrücklicher Freigabe durch Günter Killer.

## 1. Kurzantwort

- Dasselbe **Formular** wiederzuverwenden ist nicht ratsam: Die öffentliche Registrierung ist eine einzelne Seite mit 1.523 Zeilen ohne herauslösbare Formularbausteine; sie enthält zwei Fahrererklärungen, speichert einen AGB-Zustimmungsnachweis und versendet zwei E-Mails.
- Dieselben **Stammdaten-Felder** zu verwenden ist möglich und risikoarm: Alle Spalten existieren bereits, eine Datenbankänderung ist nicht nötig.
- Dokumentenupload durch den Admin funktioniert derzeit **nicht** (Details in Abschnitt 4).

## 2. Feld-für-Feld-Differenz

Tabelle `fahrer_profile`. „Öffentlich“ = `src/pages/FahrerRegistrierung.tsx` + `supabase/functions/fahrerwerden/index.ts`. „Admin“ = `src/components/admin/AddDriverDialog.tsx` + `src/lib/manualDriver.ts` + `supabase/functions/admin-create-driver/`.

| Feld | DB-Spalte | Öffentlich | Admin heute | Wer darf ausfüllen |
|---|---|---|---|---|
| Vorname, Nachname | `vorname`, `nachname` | Pflicht; als ein „name“ gesendet und serverseitig am ersten Leerzeichen getrennt | Pflicht, getrennt gespeichert | Admin |
| E-Mail | `email` (eindeutig) | Pflicht, Dublette → 409 | Pflicht, Dublette → 409 | Admin |
| Telefon | `telefon` | Pflicht | Pflicht, mit Formatprüfung | Admin |
| Straße, Hausnummer, PLZ, Ort, Land | `strasse`, `hausnummer`, `plz`, `ort`, `land`, `adresse` | **Pflicht** (Client und Server, für An-/Abfahrt) | **freiwillig**, Land vorbelegt | Admin |
| Führerscheinklassen | `fuehrerscheinklassen` | Pflicht, zusätzlich mindestens eine der Klassen C1/C/CE/D1/D/DE | Pflicht, mindestens eine beliebige (nur „B“ wird akzeptiert) | Admin |
| Berufserfahrung | `erfahrung_jahre` | Pflicht (Auswahl 1 / 2 / 5 / 10 / 20) | **fehlt** | Admin |
| Spezialisierungen | `spezialisierungen` | freiwillig, 21 feste Werte | **fehlt** | Admin |
| Spezialanforderungen | `spezialanforderungen` | freiwillig, 13 feste Werte | **fehlt** | Admin |
| BF2- / BF3-Erlaubnis | `bf2_erlaubnis`, `bf3_erlaubnis` | freiwillig | **fehlt** | Admin |
| Verfügbare Regionen | `verfuegbare_regionen` | freiwillig, 18 feste Werte | **fehlt** | Admin |
| Verfügbarkeit | `verfuegbarkeit` | freiwillig (sofort / absprache / ab Datum) | **fehlt** | Admin |
| Stundensatz | `stundensatz` | im Datenmodell und in der Prüfung vorhanden, freiwillig | **fehlt** | Admin (siehe Hinweis 3.4) |
| Beschreibung | `beschreibung` | freiwillig | **fehlt** | Admin |
| Firmensitz (Land) | keine Spalte | wird angezeigt und gesendet, vom Server aber nicht gelesen und nicht gespeichert | fehlt | entfällt (Prüfhinweis) |
| Dokumente (Führerschein, Fahrerkarte, Gewerbeanmeldung, Zertifikate) | `dokumente`, Tabelle `fahrer_dokumente`, Speicher `fahrer-dokumente` | freiwillig, JPG/PNG/PDF bis 5 MB | **fehlt** | Admin dürfte, technisch aber nicht möglich |
| Kenntnisnahme Datenschutzerklärung | keine eigene Spalte | Pflicht-Checkbox, nur im Browser geprüft | bewusst nicht vorhanden | **nur Fahrer** |
| Bestätigung Selbstständigkeit / Gewerbenachweis | keine eigene Spalte | Pflicht-Checkbox, nur im Browser geprüft | bewusst nicht vorhanden | **nur Fahrer** |
| AGB-Zustimmungsnachweis | `agb_version`, `agb_accepted_at`, `agb_ip`, `agb_user_agent` | vom Server bei jeder Registrierung gesetzt (`fahrerwerden/index.ts` Z. 406–409) | bleibt leer | **nur Fahrer** |
| Vermittlungsvertrag | `driver_contract_decisions` | nicht bei Registrierung; erst über Vertragslink | nicht berührt | **nur Fahrer** |
| Status | `status` | fest `pending` | fest `pending` | System |
| E-Mails | `email_log` | Benachrichtigung an Betreiber + Eingangsbestätigung an Fahrer | keine | – |
| Protokoll | `admin_actions` | keiner | Eintrag `admin_create_driver` | System |

Bestand (lesende Abfrage): 44 Fahrer, 0 manuell angelegt; alle 44 mit Berufserfahrung; 24 ohne AGB-Nachweis; 28 ohne strukturierte Adresse; 44 ohne Verfügbarkeit; 27 Fahrer mit zusammen 97 Dokumenten.

## 3. Bewertung

1. **Folgen der fehlenden Felder heute**: Der Fahrer-/Auftragsabgleich (`_shared/driver-job-matching.ts`) wertet nur die Führerscheinklassen aus. Die Fahrerliste im Admin zeigt Führerscheinklassen, Adresse und Beschreibung. Ein manuell angelegter Fahrer ist also funktionsfähig; es fehlen Auskunftsdaten, kein Ablauf bricht.
2. **Adresse**: Öffentlich Pflicht, weil sie für An-/Abfahrtskosten gebraucht wird. Im Adminformular freiwillig – eine Entscheidung des Betreibers, ob das so bleiben soll.
3. **Führerscheinklasse**: Öffentlich wird „nur B“ abgelehnt, im Adminformular akzeptiert. Kleine, tatsächliche Abweichung.
4. **Stundensatz**: Laut Projektvorgabe sind Fahrervergütungen fest. Das Feld sollte im Adminformular nur auf ausdrücklichen Wunsch erscheinen.
5. **Einwilligungen**: Der Admin kann und darf sie nicht stellvertretend abgeben. Dass `agb_accepted_at` leer bleibt, ist korrekt; die Löschschutzregel und der Vertragslink arbeiten damit unverändert. Der Vertrag wird weiterhin nur vom Fahrer über den bestehenden Vertragslink angenommen.
6. **Prüfhinweis ohne Handlungsvorschlag**: Die öffentliche Registrierung setzt den AGB-Nachweis serverseitig, ohne dass die beiden Checkboxen an den Server übertragen werden.

## 4. Dokumentenupload durch den Admin

Funktioniert derzeit nicht, belegt durch:

- Im Adminbereich gibt es kein Dateifeld für Fahrerunterlagen (Dateifelder nur in `FahrerRegistrierung.tsx`, `CreateJobDialog.tsx`, `CustomerNewsletterDialog.tsx`). Vorhanden sind nur Anzeigen/Herunterladen über `get-document-preview` (mit Adminprüfung).
- `upload-fahrer-dokumente/index.ts` verlangt, dass die Fahrer-ID der angemeldeten Benutzer-ID entspricht („Forbidden“ sonst). Fahrer haben keine Anmeldekonten, der Admin hat eine andere ID – die Funktion lehnt jeden Admin-Upload ab.
- Der einzige Aufrufer `uploadViaEdge` (`src/utils/fileValidation.ts` Z. 389 ff.) wird nirgends verwendet und sendet keine Anmeldung.
- Speicherregel „Admin can manage fahrer documents“ würde das Ablegen der Datei erlauben, die Tabelle `fahrer_dokumente` erlaubt Admins aber nur Lesen. Ohne Tabelleneintrag erscheint ein Dokument nicht in der Adminansicht.

Folge: Ein Admin-Upload erfordert eine neue oder geänderte Serverfunktion und ist damit eine eigene, größere Stufe.

## 5. Risikoarmer Umsetzungsvorschlag (nicht freigegeben)

Stufe 1 – Stammdaten angleichen (kleines Risiko)
- Adminformular um die bereits vorhandenen Felder erweitern: Berufserfahrung, Spezialisierungen, Spezialanforderungen, BF2/BF3, Regionen, Verfügbarkeit, Beschreibung. Stundensatz nur auf Wunsch.
- Die festen Auswahllisten (Klassen, Spezialisierungen, Spezialanforderungen, Regionen, Erfahrungsstufen) werden für das Adminformular als gemeinsame Konstanten bereitgestellt; ein Test stellt sicher, dass sie mit den Listen der öffentlichen Seite übereinstimmen. Die öffentliche Seite selbst bleibt unverändert.
- Verfügbarkeit nutzt die vorhandene Prüfung aus `src/lib/driverRegistration.ts`.
- `manualDriver.ts` und die identische Serverkopie erweitern; Server nimmt weiterhin nur ausdrücklich zugelassene Felder an, Status bleibt fest „Wartend“, keine Zustimmungsfelder, keine E-Mail, nur Neuanlage.
- Betreiberentscheidungen vorab: Adresse Pflicht ja/nein; „nur B“ zulassen ja/nein; Stundensatz ja/nein.
- Betroffen: `AddDriverDialog.tsx`, `manualDriver.ts`, `admin-create-driver/manual-driver.ts`, zugehörige Tests. Keine Datenbankänderung. Die Serverfunktion müsste neu bereitgestellt werden und wäre sofort auf dem gemeinsamen Backend aktiv.

Stufe 2 – Dokumente durch Admin (mittleres Risiko, getrennt freizugeben)
- Eigene adminpflichtige Serverfunktion mit denselben Regeln wie bei der Registrierung (JPG/PNG/PDF, 5 MB, Inhaltsprüfung), Ablage im bestehenden Speicher und Eintrag in `fahrer_dokumente`; Wiederverwendung der vorhandenen Dateiprüfung aus `fileValidation.ts`. Bestehende Upload- und Vorschaufunktionen bleiben unangetastet.

Nicht Bestandteil: Änderungen an öffentlicher Registrierung, bestehenden Fahrern, Vertragsannahme, AGB/Datenschutz, Mails, Adminrechten.

## 6. Risikoabschätzung

| Punkt | Risiko | Begründung |
|---|---|---|
| Stufe 1 Felder ergänzen | gering | nur vorhandene Spalten, nur Neuanlage, öffentliche Seite unberührt |
| Listen weichen später voneinander ab | gering | Gleichheitstest |
| Adresse zur Pflicht machen | gering | betrifft nur künftige manuelle Anlagen |
| Stundensatz im Adminformular | mittel | widerspricht ggf. der festen Vergütung; nur auf Wunsch |
| Stufe 2 Admin-Upload | mittel | neue Serverfunktion mit Schreibzugriff auf vertrauliche Unterlagen |
| Öffentliches Formular in gemeinsame Bausteine zerlegen | hoch | Eingriff in produktive Registrierung, Upload und Mailauslösung; nicht empfohlen |
| Zustimmungen durch Admin setzen | unzulässig | würde eine Erklärung des Fahrers vortäuschen |

## 7. Nicht geprüft

- Kein echter Speichervorgang und kein echter Upload ausgeführt.
- Ob eine Detailansicht außerhalb der Fahrerliste weitere Qualifikationsfelder anzeigt, wurde nicht vollständig durchgesehen.
