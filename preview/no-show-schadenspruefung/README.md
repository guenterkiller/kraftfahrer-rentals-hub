# No-Show-Schadensprüfung (nicht aktiviert)

Serverteil zum Dialog `src/components/NoShowDialog.tsx`. Solange er nicht aktiviert ist, meldet der Dialog
„Schadensprüfung noch nicht freigeschaltet“ und speichert nichts.

Aktivierung (nur nach Freigabe des Betreibers, im Hauptprojekt):
1. `index.ts` und `pruefung.ts` nach `supabase/functions/admin-no-show/`, `no-show-schadenspruefung.ts` nach
   `supabase/functions/_shared/` verschieben, Importpfade anpassen, `[functions.admin-no-show] verify_jwt = true`.
2. In `send-no-show-notice/index.ts` die ungenutzten Werte `feeEur`/`tier`/`tierLabels` und das Feld `meta`
   (Spalte existiert nicht) entfernen; in `admin-block-notice.tsx` „No-Show-Gebühr“ durch „No-Show-Schadensprüfung“ ersetzen.
3. Alte Datenbankfunktionen `admin_mark_no_show` (2×), `admin_preview_no_show_fee`, `calc_no_show_fee_cents`
   per Migration entfernen (werden nicht mehr aufgerufen; Staffel 250–900 € ohne Vertragsgrundlage).
