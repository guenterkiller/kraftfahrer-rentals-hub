// NICHT AKTIVIERT (siehe preview/AGENTS.md und README.md): Ablauf der No-Show-Schadensprüfung mit eingespeistem Datenzugriff.
import { getDriverCompensation } from '../../supabase/functions/_shared/driver-compensation.ts';
import { berechneNoShowSchaden, NO_SHOW_PRUEFSCHEMA, type NoShowEingabe, type NoShowErgebnis, type NoShowGrundlage } from './no-show-schadenspruefung.ts';

export const NO_SHOW_ACTION = 'no_show_schadenspruefung';

export type NoShowKontext = {
  assignment: { id: string; job_id: string; driver_id: string; status: string; no_show_fee_cents: number | null };
  fahrer: { id: string; name: string; no_show_count: number; is_inactive: boolean; is_blocked: boolean };
  annahme: { accepted_at: string; contract_version: string | null; job_snapshot: any } | null;
  vertrag: { contract_version: string; decided_at: string } | null;
  vermerke: { created_at: string; note: string | null }[];
};
export type NoShowPatch = { no_show_reason: string; no_show_fee_cents: number; no_show_fee_currency: 'EUR'; no_show_tier: 'schadenspruefung' };
export type NoShowDb = {
  laden(assignmentId: string): Promise<NoShowKontext | null>;
  /** Setzt den Status nur aus assigned/confirmed auf no_show; false bei parallelem Klick. */
  markieren(assignmentId: string, patch: NoShowPatch, at: string): Promise<boolean>;
  /** Ändert nur Betrag und Begründung einer bereits vermerkten Zuweisung. */
  fortschreiben(assignmentId: string, patch: NoShowPatch): Promise<boolean>;
  vermerk(row: { action: string; job_id: string; assignment_id: string; admin_email: string; note: string }): Promise<boolean>;
  zaehlerErhoehen(driverId: string, bisher: number): Promise<boolean>;
};
type Antwort = { status: number; body: Record<string, unknown> };

const cents = (value: string | null | undefined): number | null => {
  if (!value) return null;
  const n = Number(value.replace(/\u00a0/g, ' ').replace(/\s?€$/, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
};

/** Zahlen ausschließlich aus dem vom Fahrer verbindlich angenommenen, unveränderlichen Angebot. */
export function grundlageAusKontext(k: NoShowKontext): NoShowGrundlage {
  const lines = k.annahme?.job_snapshot?.job_lines;
  const comp = Array.isArray(lines) ? getDriverCompensation(lines, k.annahme?.job_snapshot?.binding_allowed !== false) : null;
  return {
    verbindlicheAnnahme: !!k.annahme,
    vertragBestaetigt: !!k.vertrag,
    auftragswertCents: cents(comp?.orderNet),
    provisionCents: cents(comp?.commissionAmount),
    fahrerNettoCents: cents(comp?.totalNet),
  };
}

function fruehere(k: NoShowKontext): { am: string; eingabe: NoShowEingabe; ergebnis: NoShowErgebnis }[] {
  return k.vermerke.flatMap((v) => {
    try {
      const p = JSON.parse(v.note ?? '');
      return p?.schema === NO_SHOW_PRUEFSCHEMA ? [{ am: v.created_at, eingabe: p.eingabe, ergebnis: p.ergebnis }] : [];
    } catch { return []; }
  });
}

export async function noShowVorschau(db: NoShowDb, assignmentId: string): Promise<Antwort> {
  const k = await db.laden(assignmentId);
  if (!k) return { status: 404, body: { error: 'Zuweisung nicht gefunden' } };
  const alt = fruehere(k);
  return { status: 200, body: {
    grundlage: grundlageAusKontext(k),
    zuweisungStatus: k.assignment.status,
    fahrer: k.fahrer,
    annahmeAm: k.annahme?.accepted_at ?? null,
    vertragsfassung: k.vertrag?.contract_version ?? null,
    letztePruefung: alt.length ? alt[alt.length - 1] : null,
  } };
}

export async function noShowSpeichern(db: NoShowDb, assignmentId: string, eingabe: NoShowEingabe, adminEmail: string, now: string): Promise<Antwort> {
  const k = await db.laden(assignmentId);
  if (!k) return { status: 404, body: { error: 'Zuweisung nicht gefunden' } };
  const erstmalig = ['assigned', 'confirmed'].includes(k.assignment.status);
  if (!erstmalig && k.assignment.status !== 'no_show') return { status: 409, body: { error: 'Zuweisung ist nicht aktiv; kein No-Show-Vermerk möglich' } };
  const grundlage = grundlageAusKontext(k);
  const ergebnis = berechneNoShowSchaden(grundlage, eingabe);
  if (ergebnis.fehler.length) return { status: 400, body: { error: ergebnis.fehler.join(' '), fehler: ergebnis.fehler } };

  const patch: NoShowPatch = { no_show_reason: eingabe.begruendung.trim(), no_show_fee_cents: eingabe.forderungCents, no_show_fee_currency: 'EUR', no_show_tier: 'schadenspruefung' };
  const ok = erstmalig ? await db.markieren(assignmentId, patch, now) : await db.fortschreiben(assignmentId, patch);
  if (!ok) return { status: 409, body: { error: 'Zuweisung wurde zwischenzeitlich geändert; bitte neu laden' } };

  const note = JSON.stringify({ schema: NO_SHOW_PRUEFSCHEMA, erstmalig, grundlage, eingabe, ergebnis });
  if (!await db.vermerk({ action: NO_SHOW_ACTION, job_id: k.assignment.job_id, assignment_id: assignmentId, admin_email: adminEmail, note })) {
    return { status: 500, body: { error: 'Status gespeichert, Aktenvermerk fehlgeschlagen – Prüfung bitte erneut speichern' } };
  }
  // Fahrerzähler nur bei festgestelltem Verschulden und je Zuweisung höchstens einmal. Keine Sperre, keine E-Mail.
  const schonGezaehlt = fruehere(k).some((v) => v.eingabe?.verschulden === 'ja');
  let gezaehlt = false;
  if (eingabe.verschulden === 'ja' && !schonGezaehlt) gezaehlt = await db.zaehlerErhoehen(k.fahrer.id, k.fahrer.no_show_count);
  return { status: 200, body: { success: true, erstmalig, gezaehlt, forderungCents: eingabe.forderungCents, ergebnis } };
}
