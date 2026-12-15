#!/usr/bin/env bash
# Prüft aktivierung.sql in einer lokalen Wegwerf-Datenbank (keine Verbindung zur echten Datenbank).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
D="$(mktemp -d)"; PORT=55439
trap 'pg_ctl -D "$D/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
if [ "$(id -u)" = 0 ]; then RUN="setpriv --reuid=nobody --regid=nogroup --clear-groups"; chown nobody "$D"; else RUN=""; fi
$RUN initdb -D "$D/data" -U postgres -A trust >/dev/null
$RUN pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses=''" -w start >/dev/null
P="psql -X -q -v ON_ERROR_STOP=1 -h $D -p $PORT -U postgres -d postgres"
$P <<'SQL'
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.role', true), '') $$;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
CREATE TABLE public.job_assignments (id uuid PRIMARY KEY, job_id uuid NOT NULL, driver_id uuid NOT NULL,
  status text NOT NULL CHECK (status IN ('assigned','confirmed','cancelled','no_show','completed')),
  no_show_marked_by_admin boolean NOT NULL DEFAULT false, no_show_at timestamptz, no_show_reason text,
  no_show_fee_cents integer, no_show_fee_currency text NOT NULL DEFAULT 'EUR', no_show_tier text);
CREATE TABLE public.fahrer_profile (id uuid PRIMARY KEY, no_show_count integer NOT NULL DEFAULT 0);
CREATE TABLE public.admin_actions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), action text NOT NULL, job_id uuid, assignment_id uuid,
  admin_email text, note text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.job_requests (id uuid PRIMARY KEY, status text NOT NULL);
-- alte Funktionen als Platzhalter, damit das Entfernen geprüft wird
CREATE FUNCTION public.admin_mark_no_show(uuid, text) RETURNS boolean LANGUAGE sql AS 'SELECT true';
CREATE FUNCTION public.admin_mark_no_show(uuid, text, numeric) RETURNS boolean LANGUAGE sql AS 'SELECT true';
CREATE FUNCTION public.admin_preview_no_show_fee(text, numeric, timestamptz) RETURNS integer LANGUAGE sql AS 'SELECT 1';
CREATE FUNCTION public.calc_no_show_fee_cents(text, numeric, timestamptz) RETURNS integer LANGUAGE sql AS 'SELECT 1';
SQL
$P -f "$HERE/aktivierung.sql"
$P <<'SQL'
\set A1 '''00000000-0000-0000-0000-0000000000a1'''
\set A2 '''00000000-0000-0000-0000-0000000000a2'''
\set A3 '''00000000-0000-0000-0000-0000000000a3'''
\set J  '''00000000-0000-0000-0000-00000000000b'''
\set D1 '''00000000-0000-0000-0000-0000000000d1'''
\set D2 '''00000000-0000-0000-0000-0000000000d2'''
INSERT INTO fahrer_profile VALUES (:D1, 0), (:D2, 0);
INSERT INTO job_requests VALUES (:J, 'assigned');
INSERT INTO job_assignments (id, job_id, driver_id, status) VALUES (:A1, :J, :D1, 'confirmed'), (:A2, :J, :D2, 'confirmed'),
  (:A3, :J, '00000000-0000-0000-0000-0000000000d9', 'confirmed');
CREATE FUNCTION pg_temp.t(name text, ok boolean) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'FEHLGESCHLAGEN: %', name; END IF; RAISE NOTICE 'ok - %', name; END $$;
CREATE FUNCTION pg_temp.wirft(name text, q text, code text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  BEGIN EXECUTE q; EXCEPTION WHEN OTHERS THEN IF SQLSTATE = code THEN RAISE NOTICE 'ok - %', name; RETURN; END IF; RAISE EXCEPTION 'FEHLGESCHLAGEN: % (SQLSTATE %)', name, SQLSTATE; END;
  RAISE EXCEPTION 'FEHLGESCHLAGEN: % (kein Fehler)', name; END $$;

-- Rechte: nur service_role
SELECT pg_temp.t('anon darf nicht ausführen', NOT has_function_privilege('anon', 'public.admin_no_show_speichern(uuid,text,integer,text,boolean,text,text)', 'EXECUTE'));
SELECT pg_temp.t('authenticated darf nicht ausführen', NOT has_function_privilege('authenticated', 'public.admin_no_show_speichern(uuid,text,integer,text,boolean,text,text)', 'EXECUTE'));
SELECT pg_temp.t('service_role darf ausführen', has_function_privilege('service_role', 'public.admin_no_show_speichern(uuid,text,integer,text,boolean,text,text)', 'EXECUTE'));
SELECT pg_temp.t('alte Gebührenfunktionen entfernt', NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname IN ('admin_mark_no_show','admin_preview_no_show_fee','calc_no_show_fee_cents')));
-- ohne service_role-Kennung (z. B. direkter Aufruf): abgelehnt, nichts geschrieben
SELECT pg_temp.wirft('ohne service_role abgelehnt', format('SELECT public.admin_no_show_speichern(%L, ''confirmed'', 0, ''TEST Sachverhalt dokumentiert'', true, ''a@example.invalid'', ''{}'')', :A1), '42501');
SELECT pg_temp.t('danach nichts geschrieben', (SELECT status FROM job_assignments WHERE id = :A1) = 'confirmed' AND NOT EXISTS (SELECT 1 FROM admin_actions));

SELECT set_config('request.jwt.claim.role', 'service_role', false);
-- Bereitschaftsprobe ohne Zuweisung: schreibt nichts
SELECT pg_temp.t('Probe ohne Zuweisung = nicht_gefunden', public.admin_no_show_speichern(NULL, 'assigned', 0, '', false, '', '')->>'ergebnis' = 'nicht_gefunden');
-- unvollständige Angaben
SELECT pg_temp.wirft('zu kurze Begründung abgelehnt', format('SELECT public.admin_no_show_speichern(%L, ''confirmed'', 0, ''kurz'', true, ''a@example.invalid'', ''{}'')', :A1), '22023');
-- Erstvermerk mit Verschulden
SELECT pg_temp.t('Erstvermerk ok, gezählt', public.admin_no_show_speichern(:A1, 'confirmed', 192830, 'TEST Sachverhalt dokumentiert', true, 'a@example.invalid', '{"n":1}') = '{"ergebnis":"ok","erstmalig":true,"gezaehlt":true}'::jsonb);
SELECT pg_temp.t('Status, Betrag, Kennzeichen gesetzt', (SELECT status = 'no_show' AND no_show_fee_cents = 192830 AND no_show_tier = 'schadenspruefung' AND no_show_marked_by_admin AND no_show_at IS NOT NULL FROM job_assignments WHERE id = :A1));
SELECT pg_temp.t('Zähler 1, Vermerk 1', (SELECT no_show_count FROM fahrer_profile WHERE id = :D1) = 1 AND (SELECT count(*) FROM admin_actions WHERE action = 'no_show_schadenspruefung' AND assignment_id = :A1) = 1);
-- Doppelklick: zweiter Aufruf mit altem Status
SELECT pg_temp.t('Doppelklick = konflikt', public.admin_no_show_speichern(:A1, 'confirmed', 192830, 'TEST Sachverhalt dokumentiert', true, 'a@example.invalid', '{"n":2}')->>'ergebnis' = 'konflikt');
SELECT pg_temp.t('Doppelklick: kein zweiter Vermerk, Zähler bleibt 1', (SELECT no_show_count FROM fahrer_profile WHERE id = :D1) = 1 AND (SELECT count(*) FROM admin_actions WHERE assignment_id = :A1 AND action = 'no_show_schadenspruefung') = 1);
-- Fortschreiben: zweiter Vermerk, Zähler nicht erneut
SELECT pg_temp.t('Fortschreiben ok, nicht erneut gezählt', public.admin_no_show_speichern(:A1, 'no_show', 50000, 'TEST Fortschreibung dokumentiert', true, 'a@example.invalid', '{"n":3}') = '{"ergebnis":"ok","erstmalig":false,"gezaehlt":false}'::jsonb);
SELECT pg_temp.t('Fortschreiben: Betrag neu, Zähler 1, Vermerke 2', (SELECT no_show_fee_cents FROM job_assignments WHERE id = :A1) = 50000 AND (SELECT no_show_count FROM fahrer_profile WHERE id = :D1) = 1 AND (SELECT count(*) FROM admin_actions WHERE assignment_id = :A1 AND action = 'no_show_schadenspruefung') = 2);
-- Ohne Verschulden: kein Zähler; spätere Feststellung zählt einmal
SELECT pg_temp.t('ohne Verschulden nicht gezählt', public.admin_no_show_speichern(:A2, 'confirmed', 0, 'TEST Verschulden noch ungeklärt', false, 'a@example.invalid', '{}')->>'gezaehlt' = 'false');
SELECT pg_temp.t('spätere Feststellung zählt einmal', public.admin_no_show_speichern(:A2, 'no_show', 0, 'TEST Verschulden festgestellt ...', true, 'a@example.invalid', '{}')->>'gezaehlt' = 'true');
SELECT pg_temp.t('Zähler des zweiten Fahrers = 1', (SELECT no_show_count FROM fahrer_profile WHERE id = :D2) = 1);
-- Auftrag und andere Zuweisungen unberührt
SELECT pg_temp.t('Auftragsstatus unverändert', (SELECT status FROM job_requests WHERE id = :J) = 'assigned');
SELECT pg_temp.t('andere Zuweisung unverändert', (SELECT status FROM job_assignments WHERE id = :A3) = 'confirmed');
-- beendete Zuweisung
UPDATE job_assignments SET status = 'cancelled' WHERE id = :A3;
SELECT pg_temp.t('beendete Zuweisung = konflikt', public.admin_no_show_speichern(:A3, 'cancelled', 0, 'TEST Sachverhalt dokumentiert', false, 'a@example.invalid', '{}')->>'ergebnis' = 'konflikt');
-- Rollback: Fahrer fehlt -> Status und Vermerk werden NICHT gespeichert
UPDATE job_assignments SET status = 'confirmed' WHERE id = :A3;
SELECT pg_temp.wirft('Fehler nach Statuswechsel bricht alles ab', format('SELECT public.admin_no_show_speichern(%L, ''confirmed'', 100, ''TEST Sachverhalt dokumentiert'', true, ''a@example.invalid'', ''{}'')', :A3), 'P0002');
SELECT pg_temp.t('Rollback: Status unverändert, kein Vermerk', (SELECT status FROM job_assignments WHERE id = :A3) = 'confirmed' AND NOT EXISTS (SELECT 1 FROM admin_actions WHERE assignment_id = :A3));
-- Rollback: Aktenvermerk scheitert -> Status bleibt
CREATE FUNCTION pg_temp.kaputt() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Vermerk nicht möglich' USING ERRCODE = 'P0001'; END $$;
CREATE TRIGGER kaputt BEFORE INSERT ON admin_actions FOR EACH ROW EXECUTE FUNCTION pg_temp.kaputt();
SELECT pg_temp.wirft('Aktenvermerk scheitert', format('SELECT public.admin_no_show_speichern(%L, ''confirmed'', 0, ''TEST Sachverhalt dokumentiert'', false, ''a@example.invalid'', ''{}'')', :A3), 'P0001');
SELECT pg_temp.t('Rollback: ohne Vermerk kein Statuswechsel', (SELECT status = 'confirmed' AND no_show_fee_cents IS NULL FROM job_assignments WHERE id = :A3));
SQL
echo "ALLE DATENBANKPRÜFUNGEN BESTANDEN"
