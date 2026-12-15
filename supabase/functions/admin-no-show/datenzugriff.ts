// Datenzugriff der No-Show-Schadensprüfung. Lesen über den Service-Client der geprüften Admin-Anmeldung;
// Schreiben ausschließlich über die Datenbankfunktion admin_no_show_speichern (eine Transaktion, nur service_role).
import { NO_SHOW_ACTION, type NoShowDb } from './pruefung.ts';

export const NO_SHOW_RPC = 'admin_no_show_speichern';
/** PostgREST: Funktion nicht vorhanden / nicht im Schema-Cache. */
const FEHLT = new Set(['PGRST202', '42883']);

export function datenzugriff(supabase: any): NoShowDb {
  const muss = <T>(r: { data: T; error: any }, was: string): T => {
    if (r.error) throw new Error(`${was}: ${r.error.message ?? r.error.code ?? 'Lesefehler'}`);
    return r.data;
  };
  return {
    async laden(id) {
      const a = muss(await supabase.from('job_assignments').select('id, job_id, driver_id, status, no_show_fee_cents').eq('id', id).maybeSingle(), 'Zuweisung');
      if (!a) return null;
      const [f, annahmen, vertrag, vermerke, aktive] = await Promise.all([
        supabase.from('fahrer_profile').select('id, vorname, nachname, no_show_count, is_inactive, is_blocked').eq('id', a.driver_id).maybeSingle(),
        supabase.from('job_driver_acceptances').select('accepted_at, contract_version, job_snapshot, job_id, driver_id').eq('assignment_id', id).eq('flow', 'binding').limit(2),
        supabase.from('driver_contract_decisions').select('contract_version, decided_at').eq('driver_id', a.driver_id).eq('decision', 'accept').order('decided_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('admin_actions').select('created_at, note').eq('assignment_id', id).eq('action', NO_SHOW_ACTION).order('created_at', { ascending: true }),
        supabase.from('job_assignments').select('id').eq('job_id', a.job_id).neq('id', id).in('status', ['assigned', 'confirmed']),
      ]);
      const fahrer = muss(f, 'Fahrer');
      if (!fahrer) return null;
      const liste = muss(annahmen, 'Annahme') ?? [];
      return {
        assignment: a,
        fahrer: { id: fahrer.id, name: `${fahrer.vorname} ${fahrer.nachname}`.trim(), no_show_count: fahrer.no_show_count ?? 0, is_inactive: !!fahrer.is_inactive, is_blocked: !!fahrer.is_blocked },
        // Mehr als eine verbindliche Annahme wäre uneindeutig: dann gilt keine.
        annahme: liste.length === 1 ? liste[0] : null,
        vertrag: muss(vertrag, 'Vertragsbestätigung') ?? null,
        vermerke: muss(vermerke, 'Aktenvermerke') ?? [],
        weitereAktive: (muss(aktive, 'weitere Zuweisungen') ?? []).length,
      };
    },
    async bereit() {
      // Aufruf ohne Zuweisung: die Funktion antwortet „nicht_gefunden“ und schreibt nichts.
      const { data, error } = await supabase.rpc(NO_SHOW_RPC, {
        _assignment_id: null, _erwarteter_status: 'assigned', _forderung_cents: 0, _begruendung: '', _schuldhaft: false, _admin_email: '', _note: '',
      });
      return !error && data?.ergebnis === 'nicht_gefunden';
    },
    async speichern(p) {
      const { data, error } = await supabase.rpc(NO_SHOW_RPC, {
        _assignment_id: p.assignmentId, _erwarteter_status: p.erwarteterStatus, _forderung_cents: p.forderungCents,
        _begruendung: p.begruendung, _schuldhaft: p.schuldhaft, _admin_email: p.adminEmail, _note: p.note,
      });
      if (error) {
        console.error('admin_no_show_speichern', error.code, error.message);
        return { status: FEHLT.has(error.code) ? 'nicht_bereit' : 'fehler' };
      }
      if (data?.ergebnis === 'ok') return { status: 'ok', erstmalig: data.erstmalig === true, gezaehlt: data.gezaehlt === true };
      if (data?.ergebnis === 'konflikt' || data?.ergebnis === 'nicht_gefunden') return { status: 'konflikt' };
      return { status: 'fehler' };
    },
  };
}
