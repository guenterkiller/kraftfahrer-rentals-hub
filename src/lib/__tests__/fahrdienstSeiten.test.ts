import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BESTEHENDE_LEISTUNGEN, FAHRDIENST_SEITEN, FAHRDIENST_UEBERSICHT, SONDERFAELLE, UEBERSICHT_SEO } from "../fahrdienstSeiten";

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

  it("haben eindeutige Abschnittsthemen, gültige Sprungziele und je Bild genau eine Verwendung mit Alt-Text", () => {
    const abschnitte = FAHRDIENST_SEITEN.flatMap((s) => s.abschnitte.map((a) => ({ ...a, pfad: s.pfad })));
    const titel = abschnitte.map((a) => a.titel);
    expect(new Set(titel).size).toBe(titel.length);
    for (const f of SONDERFAELLE) {
      expect(abschnitte.some((a) => a.pfad === f.pfad && a.id === f.anker), `${f.pfad}#${f.anker}`).toBe(true);
    }
    const bilder = abschnitte.filter((a) => a.bild);
    expect(new Set(bilder.map((a) => a.bild!.name)).size).toBe(bilder.length);
    const vorlage = readFileSync("src/pages/FahrdienstSeite.tsx", "utf8");
    for (const a of bilder) {
      expect(a.bild!.alt.length, a.titel).toBeGreaterThanOrEqual(40);
      expect(vorlage, a.bild!.name).toContain(`fahrdienst-${a.bild!.name}.webp`);
    }
  });

  it("bewerben keine Fahrten mit Fahrgästen und schließen sonst keine Branche, Ladung oder Einsatzorte aus", () => {
    const text = JSON.stringify(FAHRDIENST_SEITEN);
    for (const m of text.matchAll(/.{0,60}mit Fahrgästen.{0,60}/g)) expect(m[0]).toMatch(/nicht|kein|Kann ein Bus/);
    for (const sperre of ["ausgeschlossen", "nicht pauschal angeboten", "von vornherein", "nur nach gesonderter Prüfung", "nur zivile"]) expect(text).not.toContain(sperre);
    expect(text).toContain("zivile und militärische Material- und Versorgungsfahrten");
    expect(text).toContain("Krisen- und Kriegsgebiete");
  });

  it("sind inhaltlich ausgearbeitet", () => {
    for (const s of FAHRDIENST_SEITEN) {
      expect(s.abschnitte.length, s.pfad).toBeGreaterThanOrEqual(3);
      expect(s.faq.length, s.pfad).toBeGreaterThanOrEqual(3);
      expect(s.auftraggeber.length, s.pfad).toBeGreaterThanOrEqual(3);
    }
  });
});
