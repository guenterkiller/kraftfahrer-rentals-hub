import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { readdirSync } from "node:fs";
import { BESTEHENDE_LEISTUNGEN, FAHRDIENST_INDEX, FAHRDIENST_UEBERSICHT, SONDERFAELLE, UEBERSICHT_SEO } from "../fahrdienstSeiten";
import { FAHRDIENST_LADER } from "../fahrdienstLader";

// Vollständige Seitentexte: je Seite ein eigenes Modul, hier über die Lader eingelesen.
const FAHRDIENST_SEITEN = await Promise.all(Object.values(FAHRDIENST_LADER).map(async (lade) => (await lade()).default));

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
      expect(s.description.length, s.pfad).toBeLessThanOrEqual(160);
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
    expect(new Set(bilder.map((a) => a.bild!.src)).size).toBe(bilder.length);
    for (const a of bilder) {
      expect(a.bild!.alt.length, a.titel).toBeGreaterThanOrEqual(40);
      // drei Breiten derselben Aufnahme, größte Fassung als Standardquelle
      const breiten = a.bild!.srcSet.split(", ").map((q) => q.split(" "));
      expect(breiten.map(([, w]) => w), a.titel).toEqual(["480w", "768w", "1024w"]);
      expect(breiten[2][0], a.titel).toBe(a.bild!.src);
      const motiv = a.bild!.src.match(/fahrdienst-([a-z]+)-1024/)?.[1];
      for (const [datei] of breiten) expect(datei, a.titel).toContain(`fahrdienst-${motiv}-`);
    }
    // keine ungenutzten Bilddateien: jede Datei gehört zu einem verwendeten Motiv
    const dateien = readdirSync("src/assets").filter((d) => d.startsWith("fahrdienst-"));
    expect(dateien.length).toBe(bilder.length * 3);
    const vorlage = readFileSync("src/pages/FahrdienstSeite.tsx", "utf8");
    for (const attribut of ["srcSet=", "sizes=", "width={1024}", "height={683}", 'loading="lazy"', 'decoding="async"']) expect(vorlage).toContain(attribut);
  });

  it("lädt je Seite nur den eigenen Text: Verzeichnis, Lader und Seitenmodule stimmen überein", () => {
    expect(Object.keys(FAHRDIENST_LADER)).toEqual(FAHRDIENST_INDEX.map((s) => s.pfad));
    expect(FAHRDIENST_SEITEN.map(({ pfad, kurz, teaser }) => ({ pfad, kurz, teaser }))).toEqual(FAHRDIENST_INDEX);
    // Vorlage und Übersicht binden keine Seitentexte fest ein
    for (const datei of ["src/pages/FahrdienstSeite.tsx", "src/pages/Fahrdienstleistungen.tsx", "src/lib/fahrdienstSeiten.ts"]) {
      expect(readFileSync(datei, "utf8"), datei).not.toMatch(/from "(@\/lib|\.)\/fahrdienst\//);
    }
  });

  it("ist von bestehenden Leistungsseiten nur gezielt verlinkt und grenzt sich von ihnen ab", () => {
    const verweise: [string, string][] = [
      ["src/pages/LkwUeberfuehrung.tsx", "/ueberfuehrungsfahrer-nutzfahrzeuge"],
      ["src/pages/LkwUeberfuehrung.tsx", "/sonderfahrzeuge-ueberfuehren"],
      ["src/pages/ShowtruckEventfahrer.tsx", "/fahrer-motorsport-film-tv"],
      ["src/pages/ErsatzfahrerLkw.tsx", "/fahrer-firmenfuhrpark"],
      ["src/pages/BaumaschinenfuehrerBuchen.tsx", "/baustellen-lkw-fahrer"],
    ];
    for (const [datei, pfad] of verweise) expect(readFileSync(datei, "utf8"), datei).toContain(`"${pfad}"`);
    // höchstens zwei neue Verweise je bestehender Seite
    for (const datei of new Set(verweise.map(([d]) => d))) {
      const text = readFileSync(datei, "utf8");
      expect(FAHRDIENST_INDEX.filter((s) => text.includes(`"${s.pfad}"`)).length, datei).toBeLessThanOrEqual(2);
    }
    const einleitung = (pfad: string) => FAHRDIENST_SEITEN.find((s) => s.pfad === pfad)!.einleitung.join(" ");
    expect(einleitung("/ueberfuehrungsfahrer-nutzfahrzeuge")).toContain("Seite zur LKW-Überführung");
    expect(einleitung("/sonderfahrzeuge-ueberfuehren")).toContain("Seite LKW-Überführung");
    expect(einleitung("/fahrer-motorsport-film-tv")).toContain("Seite Showtruck- und Eventfahrer");
    expect(einleitung("/fahrer-firmenfuhrpark")).toContain("Seite Ersatzfahrer LKW");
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
