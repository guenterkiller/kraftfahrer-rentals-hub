import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BESTEHENDE_LEISTUNGEN, FAHRDIENST_SEITEN, FAHRDIENST_UEBERSICHT, UEBERSICHT_SEO } from "../fahrdienstSeiten";

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const app = readFileSync("src/App.tsx", "utf8");
const alle = [{ pfad: FAHRDIENST_UEBERSICHT, ...UEBERSICHT_SEO }, ...FAHRDIENST_SEITEN];

describe("ergänzende Leistungsseiten", () => {
  it("haben eindeutige Pfade, Titel, Beschreibungen und Überschriften in zulässiger Länge", () => {
    for (const feld of ["pfad", "title", "description", "h1"] as const) {
      expect(new Set(alle.map((s) => s[feld])).size).toBe(alle.length);
    }
    for (const s of alle) {
      expect(s.title.length, s.pfad).toBeLessThanOrEqual(60);
      expect(s.description.length, s.pfad).toBeGreaterThanOrEqual(110);
      expect(s.description.length, s.pfad).toBeLessThanOrEqual(175);
    }
  });

  it("stehen als Route und in der Sitemap und verweisen nur auf vorhandene Seiten", () => {
    for (const s of alle) {
      expect(app, s.pfad).toContain(`path="${s.pfad}"`);
      expect(sitemap, s.pfad).toContain(`<loc>https://www.kraftfahrer-mieten.com${s.pfad}</loc>`);
    }
    const ziele = [...FAHRDIENST_SEITEN.flatMap((s) => s.verwandt), ...BESTEHENDE_LEISTUNGEN];
    for (const z of ziele) expect(app, z.pfad).toContain(`path="${z.pfad}"`);
  });

  it("enthalten weder Preisangaben noch unzulässige Zusagen", () => {
    const text = JSON.stringify({ FAHRDIENST_SEITEN, UEBERSICHT_SEO, BESTEHENDE_LEISTUNGEN });
    expect(text).not.toMatch(/€|\bEUR\b/);
    expect(text).not.toMatch(/personal|garant|rechtssicher|sofort|jederzeit|24\/7|Fahrer stellen/i);
    // Arbeitnehmerüberlassung nur als Verneinung
    for (const m of text.matchAll(/.{0,40}Arbeitnehmerüberlassung/g)) expect(m[0]).toMatch(/kein(e)? |Ist das /);
  });

  it("sind inhaltlich ausgearbeitet", () => {
    for (const s of FAHRDIENST_SEITEN) {
      expect(s.abschnitte.length, s.pfad).toBeGreaterThanOrEqual(3);
      expect(s.faq.length, s.pfad).toBeGreaterThanOrEqual(3);
      expect(s.auftraggeber.length, s.pfad).toBeGreaterThanOrEqual(3);
    }
  });
});
