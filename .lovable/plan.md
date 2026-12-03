# Prüfung: Admin-Notiz ersetzt Einsatzort im Fahrerangebot

Nur Analyse. Nichts geändert, nichts bereitgestellt, nichts versendet.

## Ergebnis: Der Fehler ist real und reproduzierbar

Nachgestellt mit dem aktuellen Code (ohne Speichern/Versand), Auftrag mit vollständiger Anschrift „Musterstraße 5, 12345 Musterstadt“:

| Notiz des Admins | Als Ort gewertet? | „Einsatzort / Treffpunkt“ im Fahrerangebot |
|---|---|---|
| Arbeitsbeginn 7 Uhr, Sicherheitsschuhe mitbringen | ja | die ganze Notiz |
| Fahrer hat 2 Jahre Erfahrung mit Kran | ja | die ganze Notiz |
| Rückruf unter 0171 1234567 erbeten | ja | die ganze Notiz |
| Schicht 2, Meldung beim Pförtner | ja | die ganze Notiz |
| Bitte pünktlich sein | nein | Musterstraße 5, 12345 Musterstadt |
| Treffpunkt Tor 3, Industriestraße 12, 66333 Völklingen | ja (gewollt) | der Treffpunkt |

In allen Fällen meldet die Prüfung vor dem Versand keinen Fehler.

## Ursache

- Die Ortserkennung `concretePlace` hält jeden Text ab 12 Zeichen mit „Wort + Zahl“ für eine Anschrift („Arbeitsbeginn 7“ genügt).
- `resolvedPlace` prüft die Notiz zuerst und nimmt dann die gesamte Notiz als Ort; gespeicherter Einsatzort und Auftraggeberanschrift werden nicht mehr verwendet.
- Beide Stellen liegen im gespiegelten Modulpaar `src/lib/offerReadiness.ts` / `supabase/functions/_shared/offer-readiness.ts`; `createOfferSnapshot` (`_shared/binding-offer.ts`) schreibt den Ort in das Angebot.

## Betroffen

- Verbindliches Fahrerangebot per Mail (Kurzangebot): zeigt als Ort nur die Notiz; die Auftraggeberanschrift steht dort nicht. Firma, Ansprechpartner und Telefon bleiben sichtbar.
- Annahmeseite, Annahmebestätigung und PDF: dieselbe Ortszeile, zusätzlich als „vom Auftraggeber bestätigt“ bezeichnet. Im vollständigen Text steht die Auftraggeberanschrift weiter als eigene Zeile „nicht automatisch Einsatzanschrift“.
- Der gespeicherte Angebotsstand ist unveränderlich; eine falsche Ortszeile bliebe als Nachweis bestehen.
- Nicht betroffen: Kundenmails, erstes unverbindliches Interessenangebot, gespeicherte Auftragsdaten (die Anschrift geht in der Datenbank nicht verloren).

## Einordnung

- Kein Sicherheits- oder Datenschutzrisiko. Operatives Risiko: Fahrer ohne brauchbare Adresse, falsche „bestätigte“ Ortsangabe im Nachweis.
- Bisher kein Schaden: Im Bestand gibt es genau eine Zuweisung nach diesem Verfahren, mit leerer Notiz und korrekter Anschrift.
- Der Zuweisungsdialog zeigt den ermittelten Ort vor dem Senden an („abweichender Treffpunkt aus der Notiz“); ein aufmerksamer Blick fängt den Fall ab.
- Dringlichkeit: mittel. Kein Hindernis für den Übertrag, aber vor regelmäßiger Nutzung der Zuweisung mit Notizen beheben. Bis dahin: in der Notiz keine Zahl hinter einem Wort, oder die Ortszeile im Dialog vor dem Senden prüfen.

## Vorgeschlagene minimale Korrektur (nur nach Freigabe)

1. Notiz gilt nur dann als Ort, wenn eine Zeile ausdrücklich mit „Treffpunkt“, „Einsatzort“ oder „Einsatzanschrift“ beginnt (Doppelpunkt optional) und diese Zeile eine konkrete Anschrift enthält. Als Ort gilt nur diese Zeile; übrige Notizzeilen bleiben Notiz.
2. Jede andere Notiz wird nie als Ort gelesen; es gilt wie bisher gespeicherter Einsatzort, sonst vollständige Auftraggeberanschrift, sonst Sperre.
3. Hinweistext im Zuweisungsdialog anpassen: „Abweichenden Treffpunkt in der Notiz mit ‚Treffpunkt:‘ beginnen“.
4. Kein neues Feld, kein neues Formular, keine Datenbankänderung. Bestehende Zuweisungen und gespeicherte Angebote bleiben unverändert.

## Technische Details

- Änderung nur in `resolvedPlace` beider Module (identisch halten) plus eine Textzeile in `src/components/AdminAssignmentDialog.tsx`.
- Bereitzustellen wären danach die Funktionen, die das Modul nutzen (u. a. `admin-assign-driver`, `send-driver-confirmation`, `respond-invite`) – zusammen mit dem ohnehin offenen Paket.
- Tests (in `_shared/assignment_place_week_test.ts` und `src/lib/__tests__/offerReadiness.test.ts`):

| Fall | Vorher | Nachher |
|---|---|---|
| „Arbeitsbeginn 7 Uhr, Sicherheitsschuhe mitbringen“ | Notiz = Ort | Ort = Auftraggeberanschrift |
| „Rückruf unter 0171 1234567 erbeten“ | Notiz = Ort | Ort = Auftraggeberanschrift |
| „Schicht 2, Meldung beim Pförtner“ | Notiz = Ort | Ort = Auftraggeberanschrift |
| „Treffpunkt Tor 3, Industriestraße 12, 66333 Völklingen“ | Notiz = Ort | unverändert Notiz = Ort |
| „Treffpunkt: Tor 3, Industriestraße 12, 66333 Völklingen“ + zweite Zeile „Arbeitsbeginn 7 Uhr“ | ganze Notiz = Ort | nur Treffpunktzeile = Ort |
| „Treffpunkt nach Absprache“ | kein Ort | kein Ort, Auftraggeberanschrift |
| Unvollständige Anschrift + Notiz „Arbeitsbeginn 7 Uhr …“ | Notiz = Ort, Versand möglich | Sperre |
