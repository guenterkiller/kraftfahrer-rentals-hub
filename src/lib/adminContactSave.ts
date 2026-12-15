import { supabase } from '@/integrations/supabase/client';

export interface AdminContactPayload {
  jobId: string; cName: string; contact: string; street: string; house: string;
  postal: string; city: string; phone: string; contactEmail: string;
}

/** Die geschützte Funktion verlangt Firma und Ansprechpartner getrennt; sie werden nie gegenseitig ersetzt. */
export function adminContactNamesOk(data: { cName: string; contact: string }) {
  return !!data.cName.trim() && !!data.contact.trim();
}

/**
 * Speichert Auftraggeber-Kontaktdaten ausschließlich über die Admin-geprüfte Edge Function
 * `admin-update-contact` (JWT + Rolle admin). Kein direkter Tabellenzugriff, kein RPC.
 * Wirft einen Fehler mit verständlicher Meldung; bei Fehler wurde nichts gespeichert.
 */
export async function saveAdminContact(payload: AdminContactPayload): Promise<void> {
  const { data, error } = await supabase.functions.invoke('admin-update-contact', { body: payload });
  if (error) {
    const response = (error as { context?: unknown }).context;
    let status: number | undefined;
    let serverMessage = '';
    if (response && typeof (response as Response).json === 'function') {
      status = (response as Response).status;
      try { serverMessage = String((await (response as Response).json())?.error ?? ''); } catch { /* keine JSON-Antwort */ }
    }
    if (status === 401) throw new Error('Ihre Anmeldung ist abgelaufen. Bitte neu anmelden; es wurde nichts gespeichert.');
    if (status === 403) throw new Error('Keine Administratorberechtigung für diese Änderung; es wurde nichts gespeichert.');
    throw new Error(serverMessage || error.message || 'Daten konnten nicht gespeichert werden.');
  }
  if (!data?.success) throw new Error(data?.error || 'Daten konnten nicht gespeichert werden.');
}
