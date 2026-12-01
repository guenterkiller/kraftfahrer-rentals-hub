# Vergleichsanalyse: „Fahrer werden“ und „+ Neuen Fahrer hinzufügen“

Ausschließlich gelesen. Keine Änderung an Code, Datenbank, Backend, Dateien der Anwendung, Konfiguration, Versand oder Veröffentlichung. **Es liegt keine Freigabe zur Umsetzung vor; die Bestätigung dieses Berichts gilt nicht als Freigabe.** Geprüfter Stand: `dbf2a46c` (Anwendungscode unverändert seit `be6511b3`).

## 1. Ergebnis

- Ein einheitliches Fahrerprofil besteht bereits: Beide Wege schreiben in dieselbe Tabelle `fahrer_profile`. Eine Datenbankänderung ist für eine Angleichung nicht nötig.
- Das öffentliche Formular als Ganzes ist nicht wiederverwendbar (eine Seite, 1.523 Zeilen, Felder, Erklärungen, Upload und Versand fest verbunden).
- Die kleinste sichere Angleichung betrifft nur das Adminformular und seine eigene Serverfunktion (Abschnitt 6).
- Dokumentenupload durch den Admin ist heute technisch nicht möglich (Abschnitt 4).

## 2. Feld-für-Feld-Matrix

Öffentlich: `src/pages/FahrerRegistrierung.tsx`, `supabase/functions/fahrerwerden/index.ts`.
Admin: `src/components/admin/AddDriverDialog.tsx`, `src/lib/manualDriver.ts`, `supabase/functions/admin-create-driver/`.

### A. Gemeinsam

| Feld | Spalte | Öffentlich | Admin | Unterschied |
|---|---|---|---|---|
| Vorname, Nachname | `vorname`, `nachname` | Pflicht | Pflicht | Öffentlich als ein Name gesendet und am ersten Leerzeichen getrennt; Admin speichert getrennt |
| E-Mail | `email` (eindeutig) | Pflicht, Dublette 409 | Pflicht, Dublette 409 | Admin prüft unabhängig von Groß-/Kleinschreibung |
| Telefon | `telefon` | Pflicht | Pflicht | Admin mit Formatprüfung |
| Straße, Hausnummer, PLZ, Ort, Land | `strasse`, `hausnummer`, `plz`, `ort`, `land`, `adresse` | Pflicht (Browser und Server) | freiwillig | Abweichung |
| Führerscheinklassen | `fuehrerscheinklassen` | Pflicht, mindestens eine aus C1/C/CE/D1/D/DE | Pflicht, beliebige Klasse | „nur B“ im Admin möglich |
| Status | `status` | fest `pending` | fest `pending` | gleich |

### B. Im Adminformular fehlend (Admin darf ausfüllen)

| Feld | Spalte | Öffentlich | Im Adminbereich sichtbar? |
|---|---|---|---|
| Berufserfahrung | `erfahrung_jahre` | Pflicht, Stufen 1/2/5/10/20 | nein |
| Spezialisierungen (u. a. Bagger, Radlader, Fahrmischer, Fernverkehr, ADR, Eventlogistik) | `spezialisierungen` | freiwillig, 21 Werte | nein |
| Spezialanforderungen | `spezialanforderungen` | freiwillig, 13 Werte | nein |
| BF2- / BF3-Erlaubnis | `bf2_erlaubnis`, `bf3_erlaubnis` | freiwillig | nein |
| Verfügbare Regionen | `verfuegbare_regionen` | freiwillig, 18 Werte | nein |
| Verfügbarkeit | `verfuegbarkeit` | freiwillig | ja (`DriverAddressDialog.tsx` Z. 309) |
| Beschreibung | `beschreibung` | freiwillig | ja (Fahrerliste) |
| Dokumente: Führerschein, Fahrerkarte, Gewerbeanmeldung, Zertifikate | `dokumente`, `fahrer_dokumente`, Speicher `fahrer-dokumente` | freiwillig, JPG/PNG/PDF bis 5 MB | ja (Anzeigen/Herunterladen) |

Hinweis: Erfahrung, Spezialisierungen, Spezialanforderungen, BF2/BF3 und Regionen werden gespeichert und stehen in der Benachrichtigungsmail an den Betreiber, werden im Adminbereich selbst aber nirgends angezeigt. Der Auftragsabgleich (`_shared/driver-job-matching.ts`) wertet nur die Führerscheinklassen aus.

### C. Nur öffentlich, aus rechtlichen Gründen (Admin darf nie ausfüllen)

| Angabe | Speicherung | Fundstelle |
|---|---|---|
| Kenntnisnahme der Datenschutzerklärung | keine eigene Spalte, Pflicht-Checkbox | `FahrerRegistrierung.tsx` Z. 1418, `driverRegistration.ts` Z. 49 |
| Bestätigung Selbstständigkeit / Gewerbenachweis | keine eigene Spalte, Pflicht-Checkbox | `FahrerRegistrierung.tsx` Z. 1437 |
| Zustimmungsnachweis | `agb_version`, `agb_accepted_at`, `agb_ip`, `agb_user_agent` | `fahrerwerden/index.ts` Z. 406–409 |
| Annahme des Vermittlungsvertrags | `driver_contract_decisions` über Vertragslink, nicht bei Registrierung | Funktion `driver-contract` |

### D. Weder noch / Prüfhinweise

- Stundensatz: Spalte `stundensatz` vorhanden, im öffentlichen Formular aber kein sichtbares Eingabefeld; wird immer leer gesendet. Nicht aufnehmen (feste Fahrervergütung).
- Firmensitz (Land): öffentlich sichtbar und gesendet, vom Server nicht gelesen, keine Spalte.
- Die beiden Pflicht-Checkboxen werden nur im Browser geprüft; der Server setzt den Zustimmungsnachweis bei jeder Registrierung. Nur Hinweis, kein Vorschlag.

### E. Versand und Protokoll

| | Öffentlich | Admin |
|---|---|---|
| Mail an Betreiber | ja | nein |
| Eingangsbestätigung an Fahrer | ja | nein |
| Vertragsmail | nein (erst nach Freischaltung) | nein |
| Protokoll | `email_log` | `admin_actions` (`admin_create_driver`) |

Bestand (lesend): 44 Fahrer, keiner manuell angelegt; 24 ohne Zustimmungsnachweis; 27 Fahrer mit 97 Dokumenten.

## 3. Sicher wiederverwendbar, ohne die öffentliche Seite anzufassen

| Baustein | Fundstelle | Eignung |
|---|---|---|
| Verfügbarkeit: Optionen, Prüfung, Speicherformat, Anzeige | `src/lib/driverRegistration.ts`, Serverteil `fahrerwerden/availability.ts` | direkt nutzbar |
| Dateiprüfung, HEIC-Umwandlung, Verkleinerung | `src/utils/fileValidation.ts` (`prepareUploadFiles`, `validateFiles`) | direkt nutzbar |
| Speicherregeln (Typen, 5 MB, Ablageort) | `supabase/functions/_shared/storage-config.ts` | direkt nutzbar |
| Adminprüfung | `verifyAdminAuth`, bereits in `admin-create-driver` | bleibt |
| Prüfmodul der manuellen Anlage (Browser und Server identisch, getestet) | `manualDriver.ts` / `manual-driver.ts` | erweiterbar |
| Auswahllisten (Klassen, Spezialisierungen, Anforderungen, Regionen, Erfahrungsstufen) | fest in `FahrerRegistrierung.tsx` Z. 121–180, 1019–1023 | nicht importierbar; nur als Kopie mit Gleichheitstest |
| Feldprüfung der öffentlichen Seite (`validateField`) | in der Seite eingebettet | nicht wiederverwendbar |
| `registrationDeclarationErrors` | `driverRegistration.ts` | darf im Admin nicht verwendet werden |
| `fahrerwerden` als Speicherweg für den Admin | – | ungeeignet: setzt Zustimmungsnachweis und versendet Mails |

## 4. Dokumentenupload durch den Admin

Nicht möglich, belegt durch:
- Kein Dateifeld für Fahrerunterlagen im Adminbereich.
- `upload-fahrer-dokumente/index.ts` lässt nur zu, dass ein angemeldeter Benutzer für seine eigene ID hochlädt; Fahrer haben keine Anmeldekonten, der Admin hat eine andere ID.
- `uploadViaEdge` (`fileValidation.ts` Z. 389) hat keinen Aufrufer und sendet keine Anmeldung.
- Speicherregel erlaubt Admins das Ablegen, die Tabelle `fahrer_dokumente` erlaubt Admins nur Lesen; ohne Tabelleneintrag erscheint nichts in der Adminansicht.

## 5. Risiken und Abhängigkeiten

| Punkt | Risiko | Begründung |
|---|---|---|
| Pflichtregeln im Adminformular angleichen | gering | betrifft nur künftige manuelle Anlagen |
| Vorhandene Felder im Adminformular ergänzen | gering | vorhandene Spalten, nur Neuanlage |
| Listenkopie weicht später ab | gering | Gleichheitstest gegen die öffentliche Seite |
| Geänderte Serverfunktion `admin-create-driver` | gering bis mittel | wird beim Bereitstellen sofort auf dem gemeinsamen Backend aktiv, auch ohne Veröffentlichung |
| Admin-Upload | mittel | neue Serverfunktion mit Schreibzugriff auf vertrauliche Unterlagen |
| Öffentliche Seite in gemeinsame Bausteine zerlegen | hoch | Eingriff in produktive Registrierung, Upload und Versand; nicht empfohlen |
| Zustimmungen durch den Admin | unzulässig | würde eine Erklärung des Fahrers vortäuschen |

## 6. Kleinstmögliche sichere Angleichung (Vorschlag, nicht freigegeben)

Schritt 1 – nur Adminformular und `admin-create-driver`
1. Anschrift wie öffentlich als Pflicht.
2. Mindestens eine Klasse aus C1/C/CE/D1/D/DE wie öffentlich.
3. Berufserfahrung mit denselben Stufen (öffentlich Pflicht).
4. Verfügbarkeit über das vorhandene Modul, Beschreibung als Freitext (beide im Adminbereich sichtbar).
5. Unverändert: Status „Wartend“, keine Zustimmungsfelder, keine E-Mail, nur Neuanlage, Dublettenprüfung, Adminprüfung.

Optional, getrennt zu entscheiden
- Spezialisierungen, Spezialanforderungen, BF2/BF3, Regionen: für ein vollständiges Profil möglich, im Adminbereich derzeit aber nicht sichtbar.
- Admin-Upload von Unterlagen: eigene adminpflichtige Serverfunktion mit den vorhandenen Datei- und Speicherregeln.

Nicht Bestandteil: öffentliche Registrierung, bestehende Fahrer, Vertragsannahme, AGB/Datenschutz, Mails, Adminrechte, Datenbankstruktur.

## 7. Nötige Tests bei späterer Umsetzung

- Serverfunktion: ohne Anmeldung 401, ohne Adminrolle 403, Pflichtfelder, „nur B“ abgelehnt, doppelte E-Mail 409, unbekannte Listenwerte abgelehnt, gespeicherter Datensatz ohne `agb_*`-Felder, Status immer `pending`, kein Mailaufruf.
- Gleichheit: Browser- und Serverkopie des Prüfmoduls; Auswahllisten gegen die öffentliche Seite.
- Öffentliche Registrierung: bestehende Tests unverändert bestanden, Datei im Vergleich unverändert.
- Browser mit abgefangenen Aufrufen (Desktop und Handy): Pflichtfehler, Erfolg, Dublette; danach Freischalten, Sperren, Vertragslink, Dokumente weiterhin vorhanden.
- Vorher/Nachher: Anzahl Fahrer und Mailprotokoll unverändert.

## 8. Nicht geprüft

- Kein echter Speichervorgang, kein echter Upload, keine echte Registrierung.
