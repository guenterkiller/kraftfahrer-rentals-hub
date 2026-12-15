-- Aktivierung der No-Show-Schadensprüfung (Schemaänderung: im HAUPTPROJEKT über das Migrationswerkzeug ausführen, nicht im Entwurf).
-- Ändert keine vorhandenen Zeilen. Tests: aktivierung_test.sh (lokale Wegwerf-Datenbank).

-- 1) Atomarer Speicherweg: Status, Betrag, Aktenvermerk und Fahrerzähler in EINER Transaktion – ganz oder gar nicht.
--    Nur für service_role (Serverfunktion admin-no-show nach Admin-Prüfung); kein Aufruf aus dem Browser möglich.
CREATE OR REPLACE FUNCTION public.admin_no_show_speichern(
  _assignment_id uuid, _erwarteter_status text, _forderung_cents integer, _begruendung text,
  _schuldhaft boolean, _admin_email text, _note text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  a public.job_assignments;
  _erstmalig boolean;
  _gezaehlt boolean := false;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  -- Zeilensperre: parallele Aufrufe (Doppelklick) laufen nacheinander.
  SELECT * INTO a FROM public.job_assignments WHERE id = _assignment_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ergebnis', 'nicht_gefunden');
  END IF;
  IF a.status IS DISTINCT FROM _erwarteter_status OR a.status NOT IN ('assigned', 'confirmed', 'no_show') THEN
    RETURN jsonb_build_object('ergebnis', 'konflikt', 'status', a.status);
  END IF;
  IF _forderung_cents IS NULL OR _forderung_cents < 0 OR length(trim(coalesce(_begruendung, ''))) < 15
     OR nullif(trim(coalesce(_note, '')), '') IS NULL OR nullif(trim(coalesce(_admin_email, '')), '') IS NULL THEN
    RAISE EXCEPTION 'unvollständige Angaben' USING ERRCODE = '22023';
  END IF;

  _erstmalig := a.status <> 'no_show';

  -- Nur die Zuweisung; der Auftrag (job_requests) bleibt unverändert und kann neu besetzt werden.
  UPDATE public.job_assignments
     SET status = 'no_show',
         no_show_marked_by_admin = true,
         no_show_at = coalesce(no_show_at, now()),
         no_show_reason = trim(_begruendung),
         no_show_fee_cents = _forderung_cents,
         no_show_fee_currency = 'EUR',
         no_show_tier = 'schadenspruefung'
   WHERE id = _assignment_id;

  INSERT INTO public.admin_actions (action, job_id, assignment_id, admin_email, note)
  VALUES ('no_show_schadenspruefung', a.job_id, _assignment_id, _admin_email, _note);

  -- Fahrerzähler nur bei festgestelltem Verschulden und je Zuweisung höchstens einmal.
  IF _schuldhaft AND NOT EXISTS (
       SELECT 1 FROM public.admin_actions WHERE assignment_id = _assignment_id AND action = 'no_show_gezaehlt') THEN
    UPDATE public.fahrer_profile SET no_show_count = no_show_count + 1 WHERE id = a.driver_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Fahrer nicht gefunden' USING ERRCODE = 'P0002';
    END IF;
    INSERT INTO public.admin_actions (action, job_id, assignment_id, admin_email, note)
    VALUES ('no_show_gezaehlt', a.job_id, _assignment_id, _admin_email, 'Schuldhafter No-Show im Fahrerzähler erfasst (einmal je Zuweisung)');
    _gezaehlt := true;
  END IF;

  RETURN jsonb_build_object('ergebnis', 'ok', 'erstmalig', _erstmalig, 'gezaehlt', _gezaehlt);
END
$function$;

REVOKE ALL ON FUNCTION public.admin_no_show_speichern(uuid, text, integer, text, boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_no_show_speichern(uuid, text, integer, text, boolean, text, text) TO service_role;

-- 2) Alte Gebührenlogik entfernen (Staffel 250–900 €; wird von keiner Seite und keiner Serverfunktion mehr aufgerufen;
--    admin_mark_no_show setzte zudem einen Auftragsstatus, den job_requests_status_check gar nicht zulässt).
DROP FUNCTION IF EXISTS public.admin_mark_no_show(uuid, text);
DROP FUNCTION IF EXISTS public.admin_mark_no_show(uuid, text, numeric);
DROP FUNCTION IF EXISTS public.admin_preview_no_show_fee(text, numeric, timestamp with time zone);
DROP FUNCTION IF EXISTS public.calc_no_show_fee_cents(text, numeric, timestamp with time zone);
