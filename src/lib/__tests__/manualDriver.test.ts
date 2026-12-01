import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MANUAL_DRIVER_REQUIRED, MANUAL_DRIVER_STATUS, validateManualDriver,
} from "@/lib/manualDriver";

const gueltig = {
  vorname: " Max ", nachname: "Mustermann", email: " Max.Mustermann@Example.DE ", telefon: "+49 170 1234567",
  strasse: "Hauptstraße", hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
  fuehrerscheinklassen: ["CE", "C"],
};

describe("manuelle Fahreranlage – Eingabeprüfung", () => {
  it("Frontend- und Servermodul sind identisch", () => {
    expect(readFileSync("src/lib/manualDriver.ts", "utf8"))
      .toBe(readFileSync("supabase/functions/admin-create-driver/manual-driver.ts", "utf8"));
  });

  it("gültige Eingabe ergibt einen Datensatz mit Status Wartend (pending)", () => {
    const r = validateManualDriver(gueltig);
    expect(r).toEqual({ ok: true, row: {
      vorname: "Max", nachname: "Mustermann", email: "max.mustermann@example.de", telefon: "+49 170 1234567",
      strasse: "Hauptstraße", hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
      adresse: "Hauptstraße 12a", fuehrerscheinklassen: ["C", "CE"], status: "pending",
    } });
    expect(MANUAL_DRIVER_STATUS).toBe("pending");
  });

  it("Status, Zustimmungen, Sperren und IDs aus der Eingabe werden nie übernommen", () => {
    const r = validateManualDriver({
      ...gueltig, status: "approved", agb_accepted_at: "2026-01-01T00:00:00Z", agb_version: "v9",
      is_blocked: true, is_inactive: true, is_test: true, id: "x", email_opt_out: true,
    });
    expect(r.ok).toBe(true);
    if (r.ok === false) return;
    expect(r.row.status).toBe("pending");
    expect(Object.keys(r.row).sort()).toEqual([
      "adresse", "email", "fuehrerscheinklassen", "hausnummer", "land", "nachname",
      "ort", "plz", "status", "strasse", "telefon", "vorname",
    ]);
  });

  it("Pflichtfelder: Vorname, Nachname, E-Mail, Telefon, Führerscheinklasse", () => {
    expect(MANUAL_DRIVER_REQUIRED).toEqual(["vorname", "nachname", "email", "telefon", "fuehrerscheinklassen"]);
    const r = validateManualDriver({});
    expect(r.ok).toBe(false);
    if (r.ok === true) return;
    expect(Object.keys(r.errors).sort()).toEqual(["email", "fuehrerscheinklassen", "nachname", "telefon", "vorname"]);
    for (const feld of MANUAL_DRIVER_REQUIRED) {
      const eingabe: Record<string, unknown> = { ...gueltig };
      eingabe[feld] = feld === "fuehrerscheinklassen" ? [] : "   ";
      const e = validateManualDriver(eingabe);
      expect(e.ok).toBe(false);
      if (e.ok === false) expect(Object.keys(e.errors)).toEqual([feld]);
    }
  });

  it("Anschrift ist freiwillig und wird leer als null gespeichert", () => {
    const r = validateManualDriver({ ...gueltig, strasse: "", hausnummer: "", plz: "", ort: "", land: "" });
    expect(r.ok).toBe(true);
    if (r.ok === true) expect([r.row.strasse, r.row.hausnummer, r.row.plz, r.row.ort, r.row.land, r.row.adresse]).toEqual([null, null, null, null, null, null]);
  });

  it.each([
    ["email", "max@", "email"], ["email", "max mustermann@example.de", "email"],
    ["telefon", "abc", "telefon"], ["telefon", "12", "telefon"],
    ["plz", "!!", "plz"], ["vorname", "<b>Max</b>", "vorname"], ["nachname", "x".repeat(101), "nachname"],
    ["fuehrerscheinklassen", ["CE", "XYZ"], "fuehrerscheinklassen"], ["fuehrerscheinklassen", "CE", "fuehrerscheinklassen"],
  ])("ungültig: %s = %j", (feld, wert, fehlerfeld) => {
    const r = validateManualDriver({ ...gueltig, [feld]: wert });
    expect(r.ok).toBe(false);
    if (r.ok === false) expect(Object.keys(r.errors)).toEqual([fehlerfeld]);
  });

  it("keine Eingabe / falscher Typ wird abgelehnt statt übernommen", () => {
    for (const eingabe of [null, undefined, "text", 5, []]) expect(validateManualDriver(eingabe).ok).toBe(false);
  });
});
