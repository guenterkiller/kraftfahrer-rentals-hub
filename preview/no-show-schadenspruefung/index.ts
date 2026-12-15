// NICHT AKTIVIERT: künftiger Inhalt von supabase/functions/admin-no-show/index.ts. Nur für angemeldete Administratoren;
// ersetzt die für angemeldete Rollen gesperrte Datenbankfunktion admin_mark_no_show. Sendet keine E-Mail.
import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { z } from 'npm:zod@3.23.8';
import { verifyAdminAuth, createCorsHeaders, handleCorsPreflightRequest } from '../../supabase/functions/_shared/admin-auth.ts';
import { NO_SHOW_ACTION, noShowSpeichern, noShowVorschau, type NoShowDb } from './pruefung.ts';

const corsHeaders = createCorsHeaders();
const cent = z.number().int().min(0).max(100_000_000);
const text = z.string().max(4000);
const Body = z.object({
  assignment_id: z.string().uuid(),
  mode: z.enum(['vorschau', 'speichern']),
  eingabe: z.object({
    verschulden: z.enum(['ja', 'nein', 'ungeklaert']),
    ersatz: z.enum(['keiner', 'teilweise', 'vollstaendig']),
    geretteterUmsatzCents: cent,
    kosten: z.array(z.object({ bezeichnung: z.string().max(200), betragCents: cent, belegt: z.boolean() })).max(20),
    ersparteAufwendungenCents: cent,
    pauschaleVoraussetzungen: z.boolean(),
    forderungCents: cent,
    begruendung: text,
    stellungnahmeFahrer: text,
    besondereGruende: text,
  }).optional(),
});
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

function datenzugriff(supabase: any): NoShowDb {
  return {
    async laden(id) {
      const { data: a } = await supabase.from('job_assignments').select('id, job_id, driver_id, status, no_show_fee_cents').eq('id', id).maybeSingle();
      if (!a) return null;
      const [{ data: f }, { data: annahme }, { data: vertrag }, { data: vermerke }] = await Promise.all([
        supabase.from('fahrer_profile').select('id, vorname, nachname, no_show_count, is_inactive, is_blocked').eq('id', a.driver_id).maybeSingle(),
        supabase.from('job_driver_acceptances').select('accepted_at, contract_version, job_snapshot').eq('assignment_id', id).eq('flow', 'binding').maybeSingle(),
        supabase.from('driver_contract_decisions').select('contract_version, decided_at').eq('driver_id', a.driver_id).eq('decision', 'accept').order('decided_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('admin_actions').select('created_at, note').eq('assignment_id', id).eq('action', NO_SHOW_ACTION).order('created_at', { ascending: true }),
      ]);
      if (!f) return null;
      return { assignment: a, fahrer: { id: f.id, name: `${f.vorname} ${f.nachname}`.trim(), no_show_count: f.no_show_count ?? 0, is_inactive: !!f.is_inactive, is_blocked: !!f.is_blocked },
        annahme: annahme ?? null, vertrag: vertrag ?? null, vermerke: vermerke ?? [] };
    },
    async markieren(id, patch, at) {
      const { data, error } = await supabase.from('job_assignments')
        .update({ ...patch, status: 'no_show', no_show_marked_by_admin: true, no_show_at: at })
        .eq('id', id).in('status', ['assigned', 'confirmed']).select('id');
      return !error && (data?.length ?? 0) === 1;
    },
    async fortschreiben(id, patch) {
      const { data, error } = await supabase.from('job_assignments').update(patch).eq('id', id).eq('status', 'no_show').select('id');
      return !error && (data?.length ?? 0) === 1;
    },
    async vermerk(row) {
      const { error } = await supabase.from('admin_actions').insert(row);
      return !error;
    },
    async zaehlerErhoehen(driverId, bisher) {
      const { data, error } = await supabase.from('fahrer_profile').update({ no_show_count: bisher + 1 }).eq('id', driverId).eq('no_show_count', bisher).select('id');
      return !error && (data?.length ?? 0) === 1;
    },
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return handleCorsPreflightRequest(corsHeaders);
  try {
    const auth = await verifyAdminAuth(req);
    if (!auth.success) return auth.response;
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json(400, { error: 'Ungültige Angaben', fehler: parsed.error.flatten().fieldErrors });
    const db = datenzugriff(auth.supabase);
    if (parsed.data.mode === 'vorschau') { const r = await noShowVorschau(db, parsed.data.assignment_id); return json(r.status, r.body); }
    if (!parsed.data.eingabe) return json(400, { error: 'Angaben zur Schadensprüfung fehlen' });
    const r = await noShowSpeichern(db, parsed.data.assignment_id, parsed.data.eingabe as any, auth.user.email ?? 'unbekannt', new Date().toISOString());
    return json(r.status, r.body);
  } catch (error) {
    console.error('admin-no-show', error);
    return json(500, { error: 'Interner Fehler' });
  }
});
