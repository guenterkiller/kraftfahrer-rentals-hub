// Ablauf der No-Show-Schadensprüfung mit eingespeistem Datenzugriff (testbar ohne Datenbank und ohne Versand).
// Schreibt ausschließlich über einen einzigen, atomaren Datenbankaufruf; sendet nichts, sperrt nichts.
import { getDriverCompensation } from '../_shared/driver-compensation.ts';
import { berechneNoShowSchaden, NO_SHOW_PRUEFSCHEMA, type NoShowEingabe, type NoShowErgebnis, type NoShowGrundlage } from '../_shared/no-show-schadenspruefung.ts';

export const NO_SHOW_ACTION = 'no_show_schadenspruefung';
export const NICHT_BEREIT = 'No-Show-Schadensprüfung ist in der Datenbank noch nicht freigeschaltet. Es wurde nichts gespeichert.';

export type NoShowKontext = {
  assignment: { id: string; job_id: string; driver_id: string; status: string; no_show_fee_cents: number | null };
  fahrer: { id: string; name: string; no_show_count: number; is_inactive: boolean; is_blocked: boolean };
  /** Verbindliche Annahme zu genau dieser Zuweisung; `job_id`/`driver_id` müssen zur Zuweisung passen. */
  annahme: { accepted_at: string; contract_version: string | null; job_snapshot: any; job_id?: string; driver_id?: string } | null;
  vertrag: { contract_version: string; decided_at: string } | null;
  vermerke: { created_at: string; note: string | null }[];
  /** Andere noch aktive Zuweisungen desselben Auftrags (bleiben unberührt). */
  weitereAktive?: number;
};
export type NoShowSpeicherung = {
  assignmentId: string;
  /** Status, den die Prüfung gelesen hat; weicht er beim Schreiben ab (Doppelklick, parallele Änderung), wird nichts gespeichert. */
  erwarteterStatus: string;
  forderungCents: number;
  begruendung: string;
  schuldhaft: boolean;
  adminEmail: string;
  note: string;
};
export type NoShowSpeicherErgebnis =
  | { status: 'ok'; erstmalig: boolean; gezaehlt: boolean }
  | { status: 'konflikt' | 'nicht_bereit' | 'fehler' };
export type NoShowDb = {
  /** Liest; wirft bei jedem Lesefehler (dann wird nichts angesetzt und nichts gespeichert). */
  laden(assignmentId: string): Promise<NoShowKontext | null>;
  /** Prüft ohne Schreibzugriff, ob der atomare Speicherweg in der Datenbank vorhanden ist. */
  bereit(): Promise<boolean>;
  /** Status, Betrag, Aktenvermerk und Fahrerzähler in einer Datenbanktransaktion – ganz oder gar nicht. */
  speichern(p: NoShowSpeicherung): Promise<NoShowSpeicherErgebnis>;
};
type Antwort = { status: number; body: Record<string, unknown> };

const cents = (value: string | null | undefined): number | null => {
  if (!value) return null;
  const n = Number(value.replace(/\u00a0/g, ' ').replace(/\s?€$/, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
};

/** Zahlen ausschließlich aus dem vom Fahrer verbindlich angenommenen, unveränderlichen Angebot. */
export function grundlageAusKontext(k: NoShowKontext): NoShowGrundlage {
  // Uneindeutige Zuordnung (Annahme gehört nicht zu Auftrag und Fahrer dieser Zuweisung) gilt als „keine Annahme“.
  const passt = !!k.annahme && (k.annahme.job_id === undefined || k.annahme.job_id === k.assignment.job_id) &&
    (k.annahme.driver_id === undefined || k.annahme.driver_id === k.assignment.driver_id);
  const lines = passt ? k.annahme?.job_snapshot?.job_lines : null;
  const comp = Array.isArray(lines) ? getDriverCompensation(lines, k.annahme?.job_snapshot?.binding_allowed !== false) : null;
  return {
    verbindlicheAnnahme: passt,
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
  if (!['assigned', 'confirmed', 'no_show'].includes(k.assignment.status)) return { status: 409, body: { error: 'Zuweisung ist nicht aktiv; kein No-Show-Vermerk möglich' } };
  if (!await db.bereit()) return { status: 503, body: { error: NICHT_BEREIT, code: 'nicht_bereit' } };
  const alt = fruehere(k);
  return { status: 200, body: {
    grundlage: grundlageAusKontext(k),
    zuweisungStatus: k.assignment.status,
    fahrer: k.fahrer,
    annahmeAm: k.annahme?.accepted_at ?? null,
    vertragsfassung: k.vertrag?.contract_version ?? null,
    letztePruefung: alt.length ? alt[alt.length - 1] : null,
    weitereAktiveZuweisungen: k.weitereAktive ?? 0,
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

  const note = JSON.stringify({ schema: NO_SHOW_PRUEFSCHEMA, erstmalig, am: now, grundlage, eingabe, ergebnis });
  // Fahrerzähler nur bei festgestelltem Verschulden; je Zuweisung höchstens einmal (entscheidet die Datenbank). Keine Sperre, keine E-Mail.
  const r = await db.speichern({
    assignmentId, erwarteterStatus: k.assignment.status, forderungCents: eingabe.forderungCents, begruendung: eingabe.begruendung.trim(),
    schuldhaft: eingabe.verschulden === 'ja', adminEmail, note,
  });
  if (r.status === 'konflikt') return { status: 409, body: { error: 'Zuweisung wurde zwischenzeitlich geändert (z. B. doppelter Klick). Es wurde nichts gespeichert; bitte neu laden.' } };
  if (r.status === 'nicht_bereit') return { status: 503, body: { error: NICHT_BEREIT, code: 'nicht_bereit' } };
  if (r.status !== 'ok') return { status: 500, body: { error: 'Speichern fehlgeschlagen. Es wurde nichts gespeichert (Status, Betrag und Aktenvermerk unverändert).' } };
  return { status: 200, body: { success: true, erstmalig: r.erstmalig, gezaehlt: r.gezaehlt, forderungCents: eingabe.forderungCents, ergebnis } };
}
