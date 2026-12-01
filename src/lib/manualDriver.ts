/**
 * Manuelle Fahreranlage durch den Administrator: Prüfung der Eingaben und
 * Aufbau des Datensatzes. Dieses Modul ist bewusst ohne Abhängigkeiten und
 * liegt identisch in `src/lib/manualDriver.ts` und
 * `supabase/functions/admin-create-driver/manual-driver.ts` (per Test geprüft).
 *
 * Die Auswahllisten entsprechen der öffentlichen Fahrerregistrierung
 * (`src/pages/FahrerRegistrierung.tsx`, per Test auf Gleichheit geprüft).
 *
 * Der Datensatz enthält ausschließlich die hier aufgezählten Felder. Status ist
 * immer „pending“ (Wartend). Zustimmungen (AGB, Datenschutz, Vertrag) werden
 * NIE gesetzt – eine manuelle Anlage ist keine Erklärung des Fahrers.
 */

export const MANUAL_DRIVER_LICENSE_CLASSES = ["B", "C1", "C", "CE", "D1", "D", "DE"];
/** Wie in der öffentlichen Registrierung: nur Klasse B reicht nicht aus. */
export const MANUAL_DRIVER_QUALIFYING_CLASSES = ["C1", "C", "CE", "D1", "D", "DE"];
export const MANUAL_DRIVER_EXPERIENCE_OPTIONS = [
  { value: 1, label: "1 Jahr" },
  { value: 2, label: "2-3 Jahre" },
  { value: 5, label: "5-10 Jahre" },
  { value: 10, label: "10-20 Jahre" },
  { value: 20, label: "Über 20 Jahre" },
];
export const MANUAL_DRIVER_SPECIALIZATIONS = [
  "Bagger", "Radlader", "Fahrmischer",
  "Flüssigboden/Mischanlagen", "Baustellenlogistik & Materialfluss", "Kleinere Reparaturen & Technik",
  "Wechselbrücke", "Hängerzug", "Fernverkehr",
  "Nahverkehr", "Baustellenverkehr", "Mitnahmestapler",
  "ADR (Gefahrgut)", "Baustofflogistik", "Entsorgung",
  "Containertransporte", "Kurier- und Expresslogistik", "Eventlogistik",
  "Sonstige",
];
export const MANUAL_DRIVER_SPECIAL_REQUIREMENTS = [
  "ADR-Schein im Besitz", "Langstreckenfahrten möglich",
  "Wochenendfahrten möglich", "Sonderführerschein vorhanden",
  "Mitnahmestapler / Gabelstapler möglich", "Auslandseinsätze möglich",
  "BF2/BF3-Berechtigung vorhanden", "Ladekran-Erfahrung vorhanden",
  "Nachtschicht möglich", "Baustellen-Erfahrung vorhanden",
  "Überbreite/Überlänge möglich", "Sprachkenntnisse vorhanden (Deutsch, Englisch)",
  "Erfahrung im Schwertransport-Begleitwesen vorhanden",
];
export const MANUAL_DRIVER_REGIONS = [
  "deutschlandweit", "europaweit", "Baden-Württemberg", "Bayern",
  "Berlin", "Brandenburg", "Bremen", "Hamburg",
  "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen",
  "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt",
  "Schleswig-Holstein", "Thüringen",
];
export const MANUAL_DRIVER_AVAILABILITY_OPTIONS = [
  { value: "sofort", label: "Ab sofort" },
  { value: "absprache", label: "Nach Absprache" },
  { value: "ab_datum", label: "Ab Datum" },
];
export const MANUAL_DRIVER_STATUS = "pending";
export const MANUAL_DRIVER_DEFAULT_LAND = "Deutschland";
export const MANUAL_DRIVER_DUPLICATE_MESSAGE =
  "Ein Fahrer mit dieser E-Mail-Adresse ist bereits vorhanden. Es wurde nichts angelegt oder geändert.";

export type ManualDriverField =
  | "vorname" | "nachname" | "email" | "telefon"
  | "strasse" | "hausnummer" | "plz" | "ort" | "land" | "fuehrerscheinklassen"
  | "erfahrung_jahre" | "spezialisierungen" | "spezialanforderungen" | "bf2_erlaubnis" | "bf3_erlaubnis"
  | "verfuegbare_regionen" | "verfuegbarkeit" | "beschreibung";

export const MANUAL_DRIVER_REQUIRED: ManualDriverField[] = [
  "vorname", "nachname", "email", "telefon",
  "strasse", "hausnummer", "plz", "ort", "land",
  "fuehrerscheinklassen", "erfahrung_jahre",
];

export interface ManualDriverRow {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  strasse: string;
  hausnummer: string;
  plz: string;
  ort: string;
  land: string;
  adresse: string;
  fuehrerscheinklassen: string[];
  erfahrung_jahre: number;
  spezialisierungen: string[];
  spezialanforderungen: string[];
  bf2_erlaubnis: boolean;
  bf3_erlaubnis: boolean;
  verfuegbare_regionen: string[];
  verfuegbarkeit: string | null;
  beschreibung: string | null;
  status: string;
}

export type ManualDriverErrors = Partial<Record<ManualDriverField, string>>;
export type ManualDriverResult =
  | { ok: true; row: ManualDriverRow }
  | { ok: false; errors: ManualDriverErrors };

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9 ()\/.-]*$/;
const PLZ_RE = /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/;
const FORBIDDEN_RE = /[<>\u0000-\u001f\u007f]/;
// Freitext: Zeilenumbrüche und Tabulator sind erlaubt, sonstige Steuerzeichen und Markup nicht.
const FORBIDDEN_MULTILINE_RE = /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const DESCRIPTION_MAX = 2000;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function checkText(
  errors: ManualDriverErrors, field: ManualDriverField, value: string, label: string, max: number, required: boolean,
): void {
  if (!value) {
    if (required) errors[field] = `${label} ist erforderlich.`;
    return;
  }
  if (value.length > max) errors[field] = `${label} darf höchstens ${max} Zeichen lang sein.`;
  else if (FORBIDDEN_RE.test(value)) errors[field] = `${label} enthält unzulässige Zeichen.`;
}

/** Auswahl aus einer festen Liste; liefert null bei unbekanntem Wert oder falschem Typ. */
function pickList(value: unknown, allowed: string[]): string[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return null;
  if (value.some((v) => typeof v !== "string" || !allowed.includes(v))) return null;
  return allowed.filter((v) => value.includes(v));
}

export function normalizeManualDriverEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/** Heutiges Kalenderdatum in Berlin (JJJJ-MM-TT), wie in der öffentlichen Registrierung. */
export function manualDriverToday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Anzeige der gespeicherten Berufserfahrung mit den Stufen der Registrierung. */
export function manualDriverExperienceLabel(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const option = MANUAL_DRIVER_EXPERIENCE_OPTIONS.find((o) => o.value === value);
  return option ? option.label : `${value} Jahre`;
}

export function validateManualDriver(input: unknown, today: string = manualDriverToday()): ManualDriverResult {
  const src = (input && typeof input === "object" && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const errors: ManualDriverErrors = {};

  const vorname = text(src.vorname);
  const nachname = text(src.nachname);
  const telefon = text(src.telefon);
  const strasse = text(src.strasse);
  const hausnummer = text(src.hausnummer);
  const plz = text(src.plz);
  const ort = text(src.ort);
  const land = text(src.land);
  const email = normalizeManualDriverEmail(src.email);

  checkText(errors, "vorname", vorname, "Vorname", 100, true);
  checkText(errors, "nachname", nachname, "Nachname", 100, true);
  checkText(errors, "strasse", strasse, "Straße", 150, true);
  checkText(errors, "hausnummer", hausnummer, "Hausnummer", 20, true);
  checkText(errors, "ort", ort, "Ort", 100, true);
  checkText(errors, "land", land, "Land", 60, true);

  if (!email) errors.email = "E-Mail-Adresse ist erforderlich.";
  else if (email.length > 255 || !EMAIL_RE.test(email)) errors.email = "Bitte eine gültige E-Mail-Adresse eingeben.";

  if (!telefon) errors.telefon = "Telefonnummer ist erforderlich.";
  else if (telefon.length > 30 || !PHONE_RE.test(telefon) || telefon.replace(/[^0-9]/g, "").length < 5) {
    errors.telefon = "Bitte eine gültige Telefonnummer eingeben (nur Ziffern, Leerzeichen, + - / ( ), mindestens 5 Ziffern).";
  }

  if (!plz) errors.plz = "PLZ ist erforderlich.";
  else if (!PLZ_RE.test(plz)) errors.plz = "Bitte eine gültige Postleitzahl eingeben.";

  const klassen = pickList(src.fuehrerscheinklassen, MANUAL_DRIVER_LICENSE_CLASSES);
  if (klassen === null) errors.fuehrerscheinklassen = "Unbekannte Führerscheinklasse.";
  else if (klassen.length === 0) errors.fuehrerscheinklassen = "Bitte mindestens eine Führerscheinklasse auswählen.";
  else if (!klassen.some((k) => MANUAL_DRIVER_QUALIFYING_CLASSES.includes(k))) {
    errors.fuehrerscheinklassen = "Mindestens eine Fahrerlaubnis der Klassen C1, C, CE, D1, D oder DE ist erforderlich.";
  }

  const rawErfahrung = src.erfahrung_jahre;
  const erfahrung = typeof rawErfahrung === "number" ? rawErfahrung
    : typeof rawErfahrung === "string" && /^\d{1,2}$/.test(rawErfahrung.trim()) ? Number(rawErfahrung.trim()) : NaN;
  if (rawErfahrung === undefined || rawErfahrung === null || rawErfahrung === "") {
    errors.erfahrung_jahre = "Bitte die Berufserfahrung auswählen.";
  } else if (!MANUAL_DRIVER_EXPERIENCE_OPTIONS.some((o) => o.value === erfahrung)) {
    errors.erfahrung_jahre = "Unbekannte Auswahl für die Berufserfahrung.";
  }

  const spezialisierungen = pickList(src.spezialisierungen, MANUAL_DRIVER_SPECIALIZATIONS);
  if (spezialisierungen === null) errors.spezialisierungen = "Unbekannte Spezialisierung.";
  const spezialanforderungen = pickList(src.spezialanforderungen, MANUAL_DRIVER_SPECIAL_REQUIREMENTS);
  if (spezialanforderungen === null) errors.spezialanforderungen = "Unbekannte Spezialanforderung.";
  const regionen = pickList(src.verfuegbare_regionen, MANUAL_DRIVER_REGIONS);
  if (regionen === null) errors.verfuegbare_regionen = "Unbekannte Einsatzregion.";

  for (const feld of ["bf2_erlaubnis", "bf3_erlaubnis"] as const) {
    const v = src[feld];
    if (v !== undefined && v !== null && typeof v !== "boolean") errors[feld] = "Ungültige Angabe.";
  }

  // Verfügbarkeit: freiwillig; Speicherformat wie in der Registrierung (sofort, absprache, ab_datum:JJJJ-MM-TT).
  const wahl = typeof src.verfuegbarkeit === "string" ? src.verfuegbarkeit.trim() : "";
  const datum = typeof src.verfuegbarkeit_datum === "string" ? src.verfuegbarkeit_datum.trim() : "";
  let verfuegbarkeit: string | null = null;
  if (src.verfuegbarkeit !== undefined && src.verfuegbarkeit !== null && typeof src.verfuegbarkeit !== "string") {
    errors.verfuegbarkeit = "Bitte eine gültige Verfügbarkeit auswählen.";
  } else if (wahl) {
    if (!MANUAL_DRIVER_AVAILABILITY_OPTIONS.some((o) => o.value === wahl)) {
      errors.verfuegbarkeit = "Bitte eine gültige Verfügbarkeit auswählen.";
    } else if (wahl !== "ab_datum") {
      verfuegbarkeit = wahl;
    } else if (!isCalendarDate(datum)) {
      errors.verfuegbarkeit = "Bitte ein gültiges Kalenderdatum angeben.";
    } else if (datum < today) {
      errors.verfuegbarkeit = "Das Verfügbarkeitsdatum darf nicht in der Vergangenheit liegen.";
    } else {
      verfuegbarkeit = `ab_datum:${datum}`;
    }
  }

  let beschreibung = "";
  if (src.beschreibung !== undefined && src.beschreibung !== null && typeof src.beschreibung !== "string") {
    errors.beschreibung = "Beschreibung enthält unzulässige Zeichen.";
  } else if (typeof src.beschreibung === "string") {
    beschreibung = src.beschreibung.replace(/\r\n?/g, "\n").trim();
    if (beschreibung.length > DESCRIPTION_MAX) errors.beschreibung = `Beschreibung darf höchstens ${DESCRIPTION_MAX} Zeichen lang sein.`;
    else if (FORBIDDEN_MULTILINE_RE.test(beschreibung)) errors.beschreibung = "Beschreibung enthält unzulässige Zeichen.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    row: {
      vorname, nachname, email, telefon,
      strasse, hausnummer, plz, ort, land,
      adresse: `${strasse} ${hausnummer}`.trim(),
      fuehrerscheinklassen: klassen as string[],
      erfahrung_jahre: erfahrung,
      spezialisierungen: spezialisierungen as string[],
      spezialanforderungen: spezialanforderungen as string[],
      bf2_erlaubnis: src.bf2_erlaubnis === true,
      bf3_erlaubnis: src.bf3_erlaubnis === true,
      verfuegbare_regionen: regionen as string[],
      verfuegbarkeit,
      beschreibung: beschreibung || null,
      status: MANUAL_DRIVER_STATUS,
    },
  };
}
