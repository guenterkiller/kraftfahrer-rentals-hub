# Vereinfachungsplan Adminbereich (nur Bericht, keine Umsetzung)

Stand: rein lesende Prüfung von Code und Datenbank am 01.12.2026. Es wurde nichts geändert. Jede Stufe unten braucht eine eigene ausdrückliche Freigabe von Günter Killer.

## 1. Verifizierte Funktionslandkarte

Der gesamte Adminbereich ist eine einzige Seite `/admin` (`src/pages/Admin.tsx`, 3.203 Zeilen) ohne Reiter, Suche oder Filter. Zugang: `AdminRoute.tsx` prüft `user_roles` (Rolle admin); Login `/admin/login`. Reihenfolge auf der Seite von oben nach unten:

| Nr. | Bereich | Fundstelle | Daten / Serverweg |
|---|---|---|---|
| 1 | Technik-Banner „Supabase ENV" | Admin.tsx 1747 | nur Anzeige |
| 2 | Analytics (einklappbar) | Admin.tsx 1765, `AdminAnalyticsDashboard.tsx` | liest `page_views`, `web_vitals` |
| 3 | Eingegangene Fahreranfragen (83: 82 erledigt, 1 zugewiesen; 16 aus den letzten 90 Tagen) | Admin.tsx 1769–2450 | `admin-data-fetch` (jobs) |
| 3a | Neuer Auftrag inkl. Tarifauswahl | `CreateJobDialog.tsx` | `admin-create-job` |
| 3b | Freigeben / Ablehnen / an alle Fahrer senden | Admin.tsx 1268–1390 | `admin-approve-job` |
| 3c | Erledigt/Offen-Ampel, alte Aufträge abschließen | Admin.tsx 270–405 | `admin-mark-job-completed`, `-open`, `admin-complete-old-jobs` |
| 3d | Auftrag stornieren | Admin.tsx 998, 3160 | `admin-cancel-job` |
| 3e | Auftraggeberdaten, Rechnungsdaten (nur Anzeige), Kundenbestätigung, Kundenmail-Kopien, Anhänge | `ContactDataDialog`, `BillingDataBlock`, `CustomerConfirmationEvidence`, `CustomerMailSnapshots`, `JobAttachmentsList` | `admin_update_job_contact`, `admin_job_customer_mails` |
| 3f | Fahrer zuweisen (Tages-/Wochensatz, CE-Woche, Provision, Vergütungsvorschau) | `AdminAssignmentDialog.tsx` | `admin-assign-driver`, `admin_confirm_assignment`, Kunden- und Fahrermail |
| 3g | Testversand | `TestSendJobButton.tsx` | `send-test-job-invite` |
| 4 | Fahrervertragseinladungen (2 offen, 5 verwendet) | `admin/DriverContractInvites.tsx` | liest `driver_contract_invites` |
| 5 | Testdaten bereinigen | `admin/TestDataCleanup.tsx` | `admin-purge-test-data`, `test_identities` |
| 6 | Registrierte Fahrer (44: 3 wartend, 27 aktiv, 9 pausiert, 6 gesperrt) | Admin.tsx 2460–2870 | `admin-data-fetch` (fahrer) |
| 6a | Genehmigen | Admin.tsx 1049 | `approve-driver-and-send-jobs` |
| 6b | Zurücksetzen, Sperren, Pausieren/Reaktivieren | Admin.tsx 197–260, 1115, 1148 | `reset-driver-status`, `toggle-driver-block`, `set-driver-inactive` |
| 6c | Auftragsmails reaktivieren | Admin.tsx 1190, 1226 | direkter Schreibzugriff auf `fahrer_profile` |
| 6d | Adresse/Profil bearbeiten | `DriverAddressDialog.tsx` | direkter Schreibzugriff + `admin_actions` |
| 6e | Vertragsstatus, Vertragslink senden | `admin/DriverContractStatus.tsx` | `driver-contract` |
| 6f | Dokumente ansehen/herunterladen (97 Einträge; 17 Fahrer ohne Dokument) | Admin.tsx 1484–1685 | `admin-data-fetch`, `get-document-preview` |
| 6g | Fahrer-Rundschreiben, Kunden-CSV-Newsletter (Knöpfe im Fahrer-Kopf) | `DriverNewsletterDialog`, `CustomerNewsletterDialog` | `send-driver-newsletter`, `send-customer-newsletter` |
| 7 | Zuweisungen (25: 1 aktiv, 15 storniert, 9 erledigt) inkl. Bestätigen, Annahmelink, No-Show, Auflösen | Admin.tsx 2906–3038, `NoShowDialog` | `admin_cancel_assignment`, `admin_mark_no_show`, `send-no-show-notice` |
| 8 | E-Mail-Protokoll (1.784 Einträge, seitenweise) | `EmailLogView.tsx` | `admin-data-fetch` (emails) |

Weitere Befunde:
- Rechnungsprozess: Es gibt im Adminbereich keine Rechnungserstellung, nur die Anzeige der Rechnungsdaten. Die Rechnungsfelder in `job_requests` sind bei 0 Aufträgen gefüllt.
- Mehrstunden/Tarife: werden nicht im Admin gepflegt, sondern kommen aus den getesteten Modulen (`kostenUebersicht`, `driverOfferRemuneration`, `driverOfferCommission`). Diese bleiben in allen Stufen unberührt.
- Historie: `admin_actions` wird geschrieben, aber nirgends im Adminbereich angezeigt.
- Schalter `driver_contract_required` ist aus; Vertragseinladung und Genehmigung laufen also noch getrennt.

## 2. Dopplungen und Komplexität (nur Prüfhinweise, nichts löschen)

- Jede Liste ist doppelt programmiert: Tabelle für große Bildschirme und Karten für Handy (Aufträge ab Zeile 1823 und 2154, Fahrer ebenso). Jede Aktion existiert dadurch zweimal im Code; Abweichungen sind möglich.
- „Alte Aufträge abschließen" ist auf dem Handy ausgeblendet (Zeile 1787).
- Auftragstabelle hat zwei Spalten mit der Überschrift „Status" (Zeilen 1813 und 1818).
- Zuweisungen erscheinen zweimal: in der Auftragszeile und unten als eigene Liste, dort überwiegend stornierte/erledigte Altfälle.
- Untertitel „Fahrerdokumente verwalten" passt nicht mehr zum Inhalt; Technik-Banner steht dauerhaft ganz oben; Analytics steht vor der täglichen Arbeit.
- Kunden-Newsletter-Knopf sitzt im Kopf der Fahrerliste.
- Vertragseinladungen und Testdaten liegen zwischen Aufträgen und Fahrern.
- `handleAcceptJob` (Zeile 837) wird von keinem Knopf aufgerufen und würde den Status „angenommen" setzen, den die Datenbank nicht zulässt. Nur von dort wird `send-job-alert-emails` aufgerufen.
- Die Statusregel für Aufträge erlaubt weder „confirmed" noch „no_show", die Funktionen `admin_confirm_assignment` und `admin_mark_no_show` setzen diese Werte aber. Ob das im Betrieb Fehler auslöst, ist nicht geprüft – vor jeder Änderung an Zuweisungen klären.
- `admin_mark_no_show` existiert in zwei Fassungen; die Gebührenstaffel weicht von der notierten 150-€-Regel ab.
- „Auftragsmails reaktivieren" (Zeile 1233) setzt den Fahrerstatus direkt auf „genehmigt", ohne den Freigabeweg.
- Serverfunktionen ohne Aufruf aus der Webseite: `broadcast-job-invites`, `broadcast-job-to-drivers`, `send-nurture-email`, `send-driver-job-notification`, `send-fahrer-anfrage-email`, `admin-reset-jobs`, `send-customer-assignment-notice-test`, `driver-info-newsletter`, `check-admin-login`, `admin-auth-check`, `reset-admin-password`, `upload-fahrer-dokumente`. Ob sie anderweitig genutzt werden, ist nicht geprüft.
- `PerformanceMonitor` ist laut eigenem Kommentar nur für die Entwicklung gedacht.

## 3. Vorgeschlagene Navigationsstruktur

Fünf Reiter oben, auf dem Handy als waagerecht wischbare Leiste; der gewählte Reiter steht in der Adresse (`/admin?bereich=…`), damit Zurück/Neu laden funktioniert.

```text
Aufträge | Fahrer | Kommunikation | Auswertung | System
```

- Aufträge: Filter Aktiv (Standard) / Erledigt / Storniert / Alle, Suche nach Kunde, Firma, Ort. Zuweisungen des Auftrags direkt in der Auftragszeile; Gesamtliste „Zuweisungen" als Unteransicht mit Filter „nur aktive".
- Fahrer: Filter Wartend / Aktiv / Pausiert / Gesperrt / Alle, Suche nach Name, Ort, Führerscheinklasse; Kennzeichen „Dokumente fehlen", „Vertrag offen". Vertragseinladungen als Unteransicht.
- Kommunikation: Fahrer-Rundschreiben, Kunden-Newsletter, E-Mail-Protokoll.
- Auswertung: Analytics.
- System: Testdaten bereinigen, alte Aufträge abschließen, Technikstatus.

Mit dem Standardfilter „Aktiv" schrumpft die Auftragsliste nach heutigem Stand von 83 auf 1 Eintrag, ohne dass ein Datensatz verändert wird.

## 4. Fahrer manuell anlegen

Existiert nicht. Es gibt keinen Knopf, und die Datenbank erlaubt das Anlegen nur dem Server. Einziger Weg ist das öffentliche Formular (`fahrerwerden`), das automatisch eine Zustimmung mit Zeit und IP einträgt und Mails auslöst – für eine Anlage durch den Betreiber ungeeignet. Auch ein Dokumenten-Upload durch den Admin fehlt (`upload-fahrer-dokumente` nimmt nur eigene Dateien des angemeldeten Fahrers an).

Sichere Umsetzungsidee (eigene Freigabe nötig, da neue Serverfunktion):
- Neue Funktion nach dem Muster von `admin-create-job`: Adminrolle serverseitig prüfen, E-Mail-Dublette prüfen, Fahrer mit Status „wartend" anlegen, Eintrag in `admin_actions`.
- Keine Zustimmungs-/AGB-Felder füllen und keine Mail versenden; Vertragslink und Genehmigung laufen danach über die vorhandenen Knöpfe.
- Kein Schema-Umbau; Testkennzeichen setzt die Datenbank weiterhin selbst.
- Optional später: Admin-Upload für per E-Mail erhaltene Unterlagen (Fall Hansch-Gaebel) mit denselben Dateiregeln wie die Registrierung.

## 5. Risikomatrix und Testcheckliste

| Stufe | Eingriff | Risiko | Warum |
|---|---|---|---|
| A | Reiter, Reihenfolge, Überschriften | niedrig | reine Darstellung, alle Bereiche bleiben geladen |
| B | Filter und Suche in Listen | niedrig | nur Anzeige im Browser; Zähler müssen stimmen |
| C | Doppelte Tabellen/Karten zusammenführen, Datei aufteilen | mittel | viele Knöpfe werden verschoben; Verwechslungsgefahr |
| D | Fahrer manuell anlegen, Admin-Upload | mittel–hoch | neue Serverfunktion, Zustimmungsnachweise, Dateien |
| E | Altcode/ungenutzte Funktionen, Statusregel, direkte Schreibzugriffe | hoch | Logik, Datenbank, mögliche stille Nutzer |

Regressionstests je Stufe (ohne echte Mails, nur mit Testkennzeichen-Daten):
- Vorher/Nachher-Vergleich: Anzahl Aufträge 83, Fahrer 44, Zuweisungen 25, Summe aller Filter = Gesamtzahl.
- Jede Aktion aus Abschnitt 1 einmal auslösen bis zur Rückfrage bzw. mit abgefangenem Serveraufruf und prüfen, dass Ziel und Inhalt des Aufrufs unverändert sind.
- Anmeldung, automatische Abmeldung, Zugriff ohne Adminrolle wird abgewiesen.
- Dokument ansehen und herunterladen.
- Handy 390 px und 320 px sowie 1280 px: kein Überlauf, alle Knöpfe erreichbar.
- Bestehende Tests (220) und Prüfung der 22 vorgerenderten Seiten bleiben grün; öffentliche Seiten unverändert.
- Prüfsumme der Fahrer-, Auftrags- und Mailprotokoll-Zeilen vor und nach dem Test identisch.

## 6. Schrittweiser Vorschlag

1. Stufe A: Reiter einführen und vorhandene Blöcke unverändert einsortieren; Banner und Analytics nach hinten; Überschriften berichtigen.
2. Stufe B: Filter „Aktiv" als Standard plus Suche für Aufträge und Fahrer; Zuweisungsliste mit Filter „nur aktive".
3. Stufe C: Tabellen- und Kartenansicht je Liste zu einer Zeilenkomponente mit gemeinsamen Aktionen zusammenführen; Seite in Dateien je Reiter aufteilen. Verhalten bleibt gleich.
4. Stufe D: „Fahrer hinzufügen" und optional Admin-Upload nach Abschnitt 4.
5. Stufe E: Prüfhinweise aus Abschnitt 2 einzeln klären (erst lesend, dann Entscheidung je Punkt). Anzeige der Historie aus `admin_actions` als reine Leseliste möglich.

## Technische Details

- Stufen A–C betreffen nur `src/pages/Admin.tsx` und neue Dateien unter `src/components/admin/`; keine Serverfunktion, keine Migration, keine Berechtigungsänderung.
- Reiter in Stufe A mit dauerhaft eingehängten Inhalten, damit Ladezeitpunkte und Dialoge unverändert bleiben.
- Filterlogik als reine Funktionen mit Tests (Statuszuordnung Aufträge/Fahrer/Zuweisungen).
- Stufe D: neue Funktion `admin-create-driver` mit Rollenprüfung über `user_roles`, Einfügen über den Serverschlüssel, keine Änderung an bestehenden Regeln.
- Veröffentlichung jeweils erst nach Freigabe über neuen Build und IONOS-Upload.
