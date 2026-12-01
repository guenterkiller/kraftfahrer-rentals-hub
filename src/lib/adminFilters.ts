/**
 * Reine Anzeige-Filter für den Adminbereich (Stufen A und B).
 * Diese Funktionen ändern keine Daten und lösen keine Serveraufrufe aus:
 * sie entscheiden nur, welche bereits geladenen Zeilen sichtbar sind.
 */

export type AdminBereich = "auftraege" | "fahrer" | "kommunikation" | "auswertung" | "system";

export const ADMIN_BEREICHE: { id: AdminBereich; label: string }[] = [
  { id: "auftraege", label: "Aufträge" },
  { id: "fahrer", label: "Fahrer" },
  { id: "kommunikation", label: "Kommunikation" },
  { id: "auswertung", label: "Auswertung" },
  { id: "system", label: "System" },
];

export function parseBereich(value: string | null | undefined): AdminBereich {
  return ADMIN_BEREICHE.some((b) => b.id === value) ? (value as AdminBereich) : "auftraege";
}

/* ---------- Aufträge ---------- */

export type JobKategorie = "aktiv" | "erledigt" | "storniert";
export type JobFilter = JobKategorie | "alle";
export const JOB_FILTER: JobFilter[] = ["aktiv", "erledigt", "storniert", "alle"];
export const JOB_FILTER_LABEL: Record<JobFilter, string> = {
  aktiv: "Aktiv",
  erledigt: "Erledigt",
  storniert: "Storniert / Abgelehnt",
  alle: "Alle",
};

/** Jeder Status gehört zu genau einer Kategorie; unbekannte Status bleiben sichtbar („aktiv“). */
export function jobKategorie(status: string | null | undefined): JobKategorie {
  if (status === "completed") return "erledigt";
  if (status === "cancelled" || status === "rejected") return "storniert";
  return "aktiv";
}

export function parseJobFilter(value: string | null | undefined): JobFilter {
  return JOB_FILTER.includes(value as JobFilter) ? (value as JobFilter) : "aktiv";
}

/* ---------- Fahrer ---------- */

export type FahrerKategorie = "wartend" | "aktiv" | "pausiert" | "gesperrt" | "sonstige";
export type FahrerFilter = FahrerKategorie | "alle";
export const FAHRER_FILTER: FahrerFilter[] = ["alle", "wartend", "aktiv", "pausiert", "gesperrt", "sonstige"];
export const FAHRER_FILTER_LABEL: Record<FahrerFilter, string> = {
  alle: "Alle",
  wartend: "Wartend",
  aktiv: "Aktiv",
  pausiert: "Pausiert",
  gesperrt: "Gesperrt",
  sonstige: "Sonstige",
};

interface FahrerStatusFelder {
  status?: string | null;
  is_blocked?: boolean | null;
  is_inactive?: boolean | null;
}

/** Gleiche Rangfolge wie die Statusanzeige in der Liste: gesperrt vor pausiert vor Freigabestatus. */
export function fahrerKategorie(f: FahrerStatusFelder): FahrerKategorie {
  if (f.is_blocked) return "gesperrt";
  if (f.is_inactive) return "pausiert";
  if (f.status === "pending") return "wartend";
  if (f.status === "approved" || f.status === "active") return "aktiv";
  return "sonstige";
}

export function parseFahrerFilter(value: string | null | undefined): FahrerFilter {
  return FAHRER_FILTER.includes(value as FahrerFilter) ? (value as FahrerFilter) : "alle";
}

/* ---------- Zuweisungen ---------- */

export type ZuweisungFilter = "aktiv" | "alle";
export const ZUWEISUNG_FILTER: ZuweisungFilter[] = ["aktiv", "alle"];
export const ZUWEISUNG_FILTER_LABEL: Record<ZuweisungFilter, string> = {
  aktiv: "Nur aktive",
  alle: "Alle",
};

/** Aktiv = dieselbe Regel wie die Zuweisungsanzeige in der Auftragszeile. */
export function zuweisungAktiv(status: string | null | undefined): boolean {
  return status === "assigned" || status === "confirmed";
}

export function parseZuweisungFilter(value: string | null | undefined): ZuweisungFilter {
  return value === "alle" ? "alle" : "aktiv";
}

/* ---------- Suche ---------- */

const norm = (v: unknown) => String(v ?? "").toLocaleLowerCase("de-DE");

/** Alle Suchwörter müssen vorkommen (Reihenfolge egal, Groß-/Kleinschreibung egal). */
export function matchesSuche(felder: unknown[], suche: string | null | undefined): boolean {
  const woerter = norm(suche).split(/\s+/).filter(Boolean);
  if (woerter.length === 0) return true;
  const text = felder.flat().map(norm).join(" \u0001 ");
  return woerter.every((w) => text.includes(w));
}

export function jobSuchfelder(j: Record<string, any>): unknown[] {
  return [
    j.customer_name, j.company, j.einsatzort, j.customer_email, j.customer_phone,
    j.fahrzeugtyp, j.zeitraum, j.customer_postal_code, j.customer_city,
  ];
}

export function fahrerSuchfelder(f: Record<string, any>): unknown[] {
  return [
    f.vorname, f.nachname, `${f.vorname ?? ""} ${f.nachname ?? ""}`, f.email, f.telefon,
    f.plz, f.ort, f.fuehrerscheinklassen ?? [], f.spezialisierungen ?? [],
  ];
}

export function zuweisungSuchfelder(a: Record<string, any>): unknown[] {
  return [
    a.fahrer_profile?.vorname, a.fahrer_profile?.nachname,
    a.job_requests?.customer_name, a.job_requests?.fahrzeugtyp,
  ];
}

/* ---------- Anwenden und Zählen ---------- */

export function filterJobs<T extends Record<string, any>>(jobs: T[], filter: JobFilter, suche?: string | null): T[] {
  return jobs.filter(
    (j) => (filter === "alle" || jobKategorie(j.status) === filter) && matchesSuche(jobSuchfelder(j), suche),
  );
}

export function filterFahrer<T extends Record<string, any>>(fahrer: T[], filter: FahrerFilter, suche?: string | null): T[] {
  return fahrer.filter(
    (f) => (filter === "alle" || fahrerKategorie(f) === filter) && matchesSuche(fahrerSuchfelder(f), suche),
  );
}

export function filterZuweisungen<T extends Record<string, any>>(list: T[], filter: ZuweisungFilter): T[] {
  return filter === "alle" ? list : list.filter((a) => zuweisungAktiv(a.status));
}

export function countJobs(jobs: { status?: string | null }[]): Record<JobFilter, number> {
  const c: Record<JobFilter, number> = { aktiv: 0, erledigt: 0, storniert: 0, alle: jobs.length };
  for (const j of jobs) c[jobKategorie(j.status)] += 1;
  return c;
}

export function countFahrer(fahrer: FahrerStatusFelder[]): Record<FahrerFilter, number> {
  const c: Record<FahrerFilter, number> = { alle: fahrer.length, wartend: 0, aktiv: 0, pausiert: 0, gesperrt: 0, sonstige: 0 };
  for (const f of fahrer) c[fahrerKategorie(f)] += 1;
  return c;
}

export function countZuweisungen(list: { status?: string | null }[]): Record<ZuweisungFilter, number> {
  return { aktiv: list.filter((a) => zuweisungAktiv(a.status)).length, alle: list.length };
}
