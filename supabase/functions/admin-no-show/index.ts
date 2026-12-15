// No-Show-Schadensprüfung: nur für angemeldete Administratoren (JWT + Rolle in user_roles, serverseitig geprüft).
// Liest (Vorschau) oder speichert über genau einen atomaren Datenbankaufruf. Sendet keine E-Mail, sperrt niemanden.
import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { z } from 'npm:zod@3.23.8';
import { verifyAdminAuth, createCorsHeaders, handleCorsPreflightRequest } from '../_shared/admin-auth.ts';
import { noShowSpeichern, noShowVorschau } from './pruefung.ts';
import { datenzugriff } from './datenzugriff.ts';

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
    kosten: z.array(z.object({ bezeichnung: z.string().max(200), betragCents: cent, belegt: z.boolean(), belegQuelle: z.string().max(300).optional() }).strict()).max(20),
    ersparteAufwendungenCents: cent,
    pauschaleVoraussetzungen: z.boolean(),
    forderungCents: cent,
    begruendung: text,
    stellungnahmeFahrer: text,
    besondereGruende: text,
  }).strict().optional(),
}).strict();
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

serve(async (req) => {
  if (req.method === 'OPTIONS') return handleCorsPreflightRequest(corsHeaders);
  if (req.method !== 'POST') return json(405, { error: 'Nur POST' });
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
    return json(500, { error: 'Interner Fehler. Es wurde nichts gespeichert.' });
  }
});
