/**
 * Manuelle Fahreranlage durch den Administrator: Prüfung der Eingaben und
 * Aufbau des Datensatzes. Dieses Modul ist bewusst ohne Abhängigkeiten und
 * liegt identisch in `src/lib/manualDriver.ts` und
 * `supabase/functions/admin-create-driver/manual-driver.ts` (per Test geprüft).
 *
 * Der Datensatz enthält ausschließlich die hier aufgezählten Felder. Status ist
 * immer „pending“ (Wartend). Zustimmungen (AGB, Datenschutz, Vertrag) werden
 * NIE gesetzt – eine manuelle Anlage ist keine Erklärung des Fahrers.
 */

export const MANUAL_DRIVER_LICENSE_CLASSES = ["B", "C1", "C", "CE", "D1", "D", "DE"];
export const MANUAL_DRIVER_STATUS = "pending";
export const MANUAL_DRIVER_DEFAULT_LAND = "Deutschland";
export const MANUAL_DRIVER_DUPLICATE_MESSAGE =
  "Ein Fahrer mit dieser E-Mail-Adresse ist bereits vorhanden. Es wurde nichts angelegt oder geändert.";

export type ManualDriverField =
  | "vorname" | "nachname" | "email" | "telefon"
  | "strasse" | "hausnummer" | "plz" | "ort" | "land" | "fuehrerscheinklassen";

export const MANUAL_DRIVER_REQUIRED: ManualDriverField[] = [
  "vorname", "nachname", "email", "telefon", "fuehrerscheinklassen",
];

export interface ManualDriverRow {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  strasse: string | null;
  hausnummer: string | null;
  plz: string | null;
  ort: string | null;
  land: string | null;
  adresse: string | null;
  fuehrerscheinklassen: string[];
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

export function normalizeManualDriverEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validateManualDriver(input: unknown): ManualDriverResult {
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
  checkText(errors, "strasse", strasse, "Straße", 150, false);
  checkText(errors, "hausnummer", hausnummer, "Hausnummer", 20, false);
  checkText(errors, "ort", ort, "Ort", 100, false);
  checkText(errors, "land", land, "Land", 60, false);

  if (!email) errors.email = "E-Mail-Adresse ist erforderlich.";
  else if (email.length > 255 || !EMAIL_RE.test(email)) errors.email = "Bitte eine gültige E-Mail-Adresse eingeben.";

  if (!telefon) errors.telefon = "Telefonnummer ist erforderlich.";
  else if (telefon.length > 30 || !PHONE_RE.test(telefon) || telefon.replace(/[^0-9]/g, "").length < 5) {
    errors.telefon = "Bitte eine gültige Telefonnummer eingeben (nur Ziffern, Leerzeichen, + - / ( ), mindestens 5 Ziffern).";
  }

  if (plz && !PLZ_RE.test(plz)) errors.plz = "Bitte eine gültige Postleitzahl eingeben.";

  const rawKlassen = Array.isArray(src.fuehrerscheinklassen) ? src.fuehrerscheinklassen : [];
  const unbekannt = rawKlassen.some((k) => typeof k !== "string" || !MANUAL_DRIVER_LICENSE_CLASSES.includes(k));
  const klassen = MANUAL_DRIVER_LICENSE_CLASSES.filter((k) => rawKlassen.includes(k));
  if (unbekannt) errors.fuehrerscheinklassen = "Unbekannte Führerscheinklasse.";
  else if (klassen.length === 0) errors.fuehrerscheinklassen = "Bitte mindestens eine Führerscheinklasse auswählen.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const adresse = `${strasse} ${hausnummer}`.trim();
  return {
    ok: true,
    row: {
      vorname, nachname, email, telefon,
      strasse: strasse || null,
      hausnummer: hausnummer || null,
      plz: plz || null,
      ort: ort || null,
      land: land || null,
      adresse: adresse || null,
      fuehrerscheinklassen: klassen,
      status: MANUAL_DRIVER_STATUS,
    },
  };
}
