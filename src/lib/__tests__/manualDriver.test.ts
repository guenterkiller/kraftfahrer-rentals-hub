import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MANUAL_DRIVER_AVAILABILITY_OPTIONS, MANUAL_DRIVER_EXPERIENCE_OPTIONS, MANUAL_DRIVER_LICENSE_CLASSES,
  MANUAL_DRIVER_QUALIFYING_CLASSES, MANUAL_DRIVER_REGIONS, MANUAL_DRIVER_REQUIRED,
  MANUAL_DRIVER_SPECIAL_REQUIREMENTS, MANUAL_DRIVER_SPECIALIZATIONS, MANUAL_DRIVER_STATUS,
  manualDriverExperienceLabel, manualDriverToday, validateManualDriver,
} from "@/lib/manualDriver";
import {
  AVAILABILITY_OPTIONS, availabilityError, displayAvailability, registrationToday, serializeAvailability,
} from "@/lib/driverRegistration";

const HEUTE = "2026-12-01";
const gueltig = {
  vorname: " Max ", nachname: "Mustermann", email: " Max.Mustermann@Example.DE ", telefon: "+49 170 1234567",
  strasse: "Hauptstraße", hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
  fuehrerscheinklassen: ["CE", "C"], erfahrung_jahre: "5",
};
const voll = {
  ...gueltig,
  spezialisierungen: ["Fernverkehr", "Bagger"], spezialanforderungen: ["Nachtschicht möglich"],
  bf2_erlaubnis: true, bf3_erlaubnis: false, verfuegbare_regionen: ["Hessen", "deutschlandweit"],
  verfuegbarkeit: "ab_datum", verfuegbarkeit_datum: "2026-12-15", beschreibung: " Zeile 1\r\nZeile 2 ",
};
const pruefe = (eingabe: unknown) => validateManualDriver(eingabe, HEUTE);

const oeffentlich = readFileSync("src/pages/FahrerRegistrierung.tsx", "utf8");
function oeffentlicheListe(name: string): string[] {
  const m = new RegExp(`const ${name} = \\[(.*?)\\];`, "s").exec(oeffentlich);
  if (!m) throw new Error(`Liste ${name} nicht gefunden`);
  return [...m[1].replace(/\/\/[^\n]*/g, "").matchAll(/"([^"]*)"|'([^']*)'/g)].map((x) => x[1] ?? x[2]);
}

describe("manuelle Fahreranlage – Eingabeprüfung", () => {
  it("Frontend- und Servermodul sind identisch", () => {
    expect(readFileSync("src/lib/manualDriver.ts", "utf8"))
      .toBe(readFileSync("supabase/functions/admin-create-driver/manual-driver.ts", "utf8"));
  });

  it("Auswahllisten sind identisch mit der öffentlichen Fahrerregistrierung", () => {
    expect(MANUAL_DRIVER_LICENSE_CLASSES).toEqual(oeffentlicheListe("fuehrerscheinklassen"));
    expect(MANUAL_DRIVER_QUALIFYING_CLASSES).toEqual(oeffentlicheListe("QUALIFYING"));
    expect(MANUAL_DRIVER_SPECIALIZATIONS).toEqual(oeffentlicheListe("spezialisierungen"));
    expect(MANUAL_DRIVER_SPECIAL_REQUIREMENTS).toEqual(oeffentlicheListe("spezialanforderungen"));
    expect(MANUAL_DRIVER_REGIONS).toEqual(oeffentlicheListe("bundeslaender"));
    expect(MANUAL_DRIVER_SPECIALIZATIONS.length).toBe(19);
    const stufen = [...oeffentlich.slice(oeffentlich.indexOf('htmlFor="erfahrung"')).matchAll(/<SelectItem value="(\d+)">([^<]+)<\/SelectItem>/g)]
      .slice(0, 5).map((m) => ({ value: Number(m[1]), label: m[2] }));
    expect(MANUAL_DRIVER_EXPERIENCE_OPTIONS).toEqual(stufen);
    expect(MANUAL_DRIVER_AVAILABILITY_OPTIONS).toEqual(AVAILABILITY_OPTIONS.map((o) => ({ ...o })));
  });

  it("Mindestangaben ergeben einen Datensatz mit Status Wartend (pending) und leeren Zusatzangaben", () => {
    expect(pruefe(gueltig)).toEqual({ ok: true, row: {
      vorname: "Max", nachname: "Mustermann", email: "max.mustermann@example.de", telefon: "+49 170 1234567",
      strasse: "Hauptstraße", hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
      adresse: "Hauptstraße 12a", fuehrerscheinklassen: ["C", "CE"], erfahrung_jahre: 5,
      spezialisierungen: [], spezialanforderungen: [], bf2_erlaubnis: false, bf3_erlaubnis: false,
      verfuegbare_regionen: [], verfuegbarkeit: null, beschreibung: null, status: "pending",
    } });
    expect(MANUAL_DRIVER_STATUS).toBe("pending");
  });

  it("alle Profilfelder werden in die vorhandenen Spalten übernommen", () => {
    const r = pruefe(voll);
    expect(r.ok).toBe(true);
    if (r.ok === false) return;
    expect(r.row).toMatchObject({
      erfahrung_jahre: 5,
      spezialisierungen: ["Bagger", "Fernverkehr"], spezialanforderungen: ["Nachtschicht möglich"],
      bf2_erlaubnis: true, bf3_erlaubnis: false, verfuegbare_regionen: ["deutschlandweit", "Hessen"],
      verfuegbarkeit: "ab_datum:2026-12-15", beschreibung: "Zeile 1\nZeile 2",
    });
  });

  it("Status, Zustimmungen, Sperren und IDs aus der Eingabe werden nie übernommen", () => {
    const r = pruefe({
      ...voll, status: "approved", agb_accepted_at: "2026-01-01T00:00:00Z", agb_version: "v9", agb_ip: "1.2.3.4",
      datenschutz: true, gewerbenachweis_bestaetigt: true, stundensatz: 99, dokumente: { x: "y" },
      is_blocked: true, is_inactive: true, is_test: true, id: "x", email_opt_out: true,
    });
    expect(r.ok).toBe(true);
    if (r.ok === false) return;
    expect(r.row.status).toBe("pending");
    expect(Object.keys(r.row).sort()).toEqual([
      "adresse", "beschreibung", "bf2_erlaubnis", "bf3_erlaubnis", "email", "erfahrung_jahre",
      "fuehrerscheinklassen", "hausnummer", "land", "nachname", "ort", "plz", "spezialanforderungen",
      "spezialisierungen", "status", "strasse", "telefon", "verfuegbare_regionen", "verfuegbarkeit", "vorname",
    ]);
  });

  it("Pflichtfelder wie in der öffentlichen Registrierung: Name, E-Mail, Telefon, vollständige Anschrift, Klasse, Berufserfahrung", () => {
    expect(MANUAL_DRIVER_REQUIRED).toEqual([
      "vorname", "nachname", "email", "telefon", "strasse", "hausnummer", "plz", "ort", "land",
      "fuehrerscheinklassen", "erfahrung_jahre",
    ]);
    const r = pruefe({});
    expect(r.ok).toBe(false);
    if (r.ok === true) return;
    expect(Object.keys(r.errors).sort()).toEqual([...MANUAL_DRIVER_REQUIRED].sort());
    for (const feld of MANUAL_DRIVER_REQUIRED) {
      const eingabe: Record<string, unknown> = { ...gueltig };
      eingabe[feld] = feld === "fuehrerscheinklassen" ? [] : "   ";
      const e = pruefe(eingabe);
      expect(e.ok).toBe(false);
      if (e.ok === false) expect(Object.keys(e.errors)).toEqual([feld]);
    }
  });

  it("nur Klasse B reicht nicht aus; B zusammen mit einer LKW-/Busklasse ist zulässig", () => {
    const nurB = pruefe({ ...gueltig, fuehrerscheinklassen: ["B"] });
    expect(nurB.ok).toBe(false);
    if (nurB.ok === false) expect(nurB.errors.fuehrerscheinklassen).toMatch(/C1, C, CE, D1, D oder DE/);
    for (const k of MANUAL_DRIVER_QUALIFYING_CLASSES) expect(pruefe({ ...gueltig, fuehrerscheinklassen: ["B", k] }).ok).toBe(true);
  });

  it("Berufserfahrung: nur die Stufen der Registrierung", () => {
    for (const o of MANUAL_DRIVER_EXPERIENCE_OPTIONS) {
      const r = pruefe({ ...gueltig, erfahrung_jahre: String(o.value) });
      expect(r.ok && r.row.erfahrung_jahre).toBe(o.value);
      expect(pruefe({ ...gueltig, erfahrung_jahre: o.value }).ok).toBe(true);
    }
    for (const wert of ["3", 7, "viel", -1, 1.5, true]) expect(pruefe({ ...gueltig, erfahrung_jahre: wert }).ok).toBe(false);
    expect(manualDriverExperienceLabel(2)).toBe("2-3 Jahre");
    expect(manualDriverExperienceLabel(7)).toBe("7 Jahre");
    expect(manualDriverExperienceLabel(null)).toBeNull();
  });

  it("Verfügbarkeit: gleiches Speicherformat und gleiche Regeln wie die öffentliche Registrierung", () => {
    expect(manualDriverToday(new Date("2026-12-01T23:30:00Z"))).toBe(registrationToday(new Date("2026-12-01T23:30:00Z")));
    const faelle: [string, string][] = [
      ["", ""], ["sofort", ""], ["absprache", ""], ["ab_datum", "2026-12-01"], ["ab_datum", "2027-02-28"],
      ["ab_datum", "2026-11-30"], ["ab_datum", "2027-02-30"], ["ab_datum", ""], ["ab_datum", "01.12.2026"], ["irgendwann", ""],
    ];
    for (const [wahl, datum] of faelle) {
      const r = pruefe({ ...gueltig, verfuegbarkeit: wahl, verfuegbarkeit_datum: datum });
      const erwartetFehler = availabilityError(wahl, datum, HEUTE);
      expect(r.ok, `${wahl}/${datum}`).toBe(erwartetFehler === null);
      if (r.ok === true) {
        expect(r.row.verfuegbarkeit).toBe(serializeAvailability(wahl, datum));
        if (r.row.verfuegbarkeit) expect(displayAvailability(r.row.verfuegbarkeit)).not.toBe(r.row.verfuegbarkeit);
      } else expect(Object.keys(r.errors)).toEqual(["verfuegbarkeit"]);
    }
  });

  it.each([
    ["email", "max@", "email"], ["email", "max mustermann@example.de", "email"],
    ["telefon", "abc", "telefon"], ["telefon", "12", "telefon"],
    ["plz", "!!", "plz"], ["vorname", "<b>Max</b>", "vorname"], ["nachname", "x".repeat(101), "nachname"],
    ["fuehrerscheinklassen", ["CE", "XYZ"], "fuehrerscheinklassen"], ["fuehrerscheinklassen", "CE", "fuehrerscheinklassen"],
    ["spezialisierungen", ["Fernverkehr", "Erfunden"], "spezialisierungen"], ["spezialisierungen", "Fernverkehr", "spezialisierungen"],
    ["spezialanforderungen", ["<script>"], "spezialanforderungen"], ["verfuegbare_regionen", ["Atlantis"], "verfuegbare_regionen"],
    ["bf2_erlaubnis", "true", "bf2_erlaubnis"], ["bf3_erlaubnis", 1, "bf3_erlaubnis"],
    ["beschreibung", "<img src=x>", "beschreibung"], ["beschreibung", "x".repeat(2001), "beschreibung"], ["beschreibung", 5, "beschreibung"],
  ])("ungültig: %s = %j", (feld, wert, fehlerfeld) => {
    const r = pruefe({ ...gueltig, [feld]: wert });
    expect(r.ok).toBe(false);
    if (r.ok === false) expect(Object.keys(r.errors)).toEqual([fehlerfeld]);
  });

  it("keine Eingabe / falscher Typ wird abgelehnt statt übernommen", () => {
    for (const eingabe of [null, undefined, "text", 5, []]) expect(pruefe(eingabe).ok).toBe(false);
  });
});
