import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEISTUNGSBERICHT_BASE64, LEISTUNGSBERICHT_SHA256 } from "../../../supabase/functions/_shared/leistungsbericht-pdf";

describe("Leistungsbericht", () => {
  it("Download auf der Fahrer-Registrierung und Mail-Anhang sind dieselbe Datei", () => {
    const file = readFileSync("public/downloads/Fahrerexpress-Leistungsbericht.pdf");
    expect(createHash("sha256").update(file).digest("hex")).toBe(LEISTUNGSBERICHT_SHA256);
    expect(Buffer.from(LEISTUNGSBERICHT_BASE64, "base64").equals(file)).toBe(true);
    expect(readFileSync("src/pages/FahrerRegistrierung.tsx", "utf8")).toContain('href="/downloads/Fahrerexpress-Leistungsbericht.pdf"');
  });
});
