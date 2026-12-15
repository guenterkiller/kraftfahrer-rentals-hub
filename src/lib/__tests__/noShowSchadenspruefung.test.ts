import { describe, expect, it } from "vitest";
// @ts-ignore Node-Typen je nach Konfiguration nicht eingebunden; Vitest läuft unter Node.
import { readFileSync } from "node:fs";
import { berechneNoShowSchaden, euroZuCents, PARAGRAPH7_PAUSCHALE_CENTS, type NoShowEingabe, type NoShowGrundlage } from "../noShowSchadenspruefung";
import { buildMediationContractText } from "../driverMediationContract";

const grundlage = (wert: number | null, provision: number | null, extra: Partial<NoShowGrundlage> = {}): NoShowGrundlage => ({
  verbindlicheAnnahme: true, vertragBestaetigt: true, auftragswertCents: wert, provisionCents: provision,
  fahrerNettoCents: wert !== null && provision !== null ? wert - provision : null, ...extra,
});
const eingabe = (extra: Partial<NoShowEingabe> = {}): NoShowEingabe => ({
  verschulden: "ja", ersatz: "keiner", geretteterUmsatzCents: 0, kosten: [], ersparteAufwendungenCents: 0, pauschaleVoraussetzungen: false,
  forderungCents: 0, begruendung: "TEST Sachverhalt dokumentiert", stellungnahmeFahrer: "", besondereGruende: "", ...extra,
});

describe("No-Show-Schadensprüfung", () => {
  it("Website und Serverfunktion verwenden dieselbe Rechenregel", () => {
    const normal = (p: string) => readFileSync(p, "utf8").split("\n").filter((l: string) => !l.startsWith("// Spiegel:")).join("\n");
    expect(normal("src/lib/noShowSchadenspruefung.ts")).toBe(normal("supabase/functions/_shared/no-show-schadenspruefung.ts"));
  });

  it("kleiner Auftrag, Totalausfall: höchstens die entgangene Provision des einen Tages (349 € · 20 %)", () => {
    const r = berechneNoShowSchaden(grundlage(34900, 6980), eingabe({ forderungCents: 6980 }));
    expect([r.weggefallenCents, r.entgangeneProvisionCents, r.schadenCents, r.obergrenzeCents, r.fehler]).toEqual([34900, 6980, 6980, 6980, []]);
  });

  it("großer Auftrag, Totalausfall: Gesamtauftrag statt Tagessatz (7.725,00 € · 25 % = 1.931,25 €)", () => {
    const r = berechneNoShowSchaden(grundlage(772500, 193125), eingabe({ forderungCents: 193125 }));
    expect([r.entgangeneProvisionCents, r.obergrenzeCents, r.fehler]).toEqual([193125, 193125, []]);
    expect(berechneNoShowSchaden(grundlage(772500, 193125), eingabe({ forderungCents: 193126 })).fehler[0]).toContain("übersteigt");
  });

  it("teilweise ersetzt: nur der weggefallene Anteil, belegte Kosten dazu, ersparte Aufwendungen ab, unbelegte Kosten zählen nicht", () => {
    const r = berechneNoShowSchaden(grundlage(772500, 193125), eingabe({
      ersatz: "teilweise", geretteterUmsatzCents: 547500, ersparteAufwendungenCents: 2500,
      kosten: [{ bezeichnung: "TEST Mehrkosten Ersatzfahrer", betragCents: 12000, belegt: true, belegQuelle: "TEST Rechnung 4711 vom 15.12.2026" }, { bezeichnung: "TEST Aufwand", betragCents: 50000, belegt: false }],
    }));
    // 2.250,00 € weggefallen · 25 % = 562,50 €; + 120,00 − 25,00 = 657,50 €
    expect([r.weggefallenCents, r.entgangeneProvisionCents, r.belegteKostenCents, r.unbelegteKostenCents, r.schadenCents, r.obergrenzeCents])
      .toEqual([225000, 56250, 12000, 50000, 65750, 65750]);
  });

  it("vollständig ersetzt: keine entgangene Provision, kein fiktiver Schaden", () => {
    const r = berechneNoShowSchaden(grundlage(772500, 193125), eingabe({ ersatz: "vollstaendig" }));
    expect([r.entgangeneProvisionCents, r.schadenCents, r.obergrenzeCents]).toEqual([0, 0, 0]);
  });

  it("Auftragswert unbekannt: nicht berechenbar, kein Ersatzbetrag von 150/350/900 €", () => {
    const r = berechneNoShowSchaden(grundlage(null, null), eingabe());
    expect([r.berechenbar, r.entgangeneProvisionCents, r.schadenCents, r.pauschaleCents, r.obergrenzeCents]).toEqual([false, null, 0, 0, 0]);
    expect(berechneNoShowSchaden(grundlage(null, null), eingabe({ forderungCents: 15000 })).fehler.length).toBe(1);
    expect(berechneNoShowSchaden(grundlage(100000, 20000, { fahrerNettoCents: 70000 }), eingabe()).berechenbar).toBe(false);
  });

  it("kein oder ungeklärtes Verschulden und fehlende verbindliche Annahme: Forderung nur 0", () => {
    for (const g of [grundlage(772500, 193125)]) {
      for (const verschulden of ["nein", "ungeklaert"] as const) {
        expect(berechneNoShowSchaden(g, eingabe({ verschulden })).obergrenzeCents).toBe(0);
        expect(berechneNoShowSchaden(g, eingabe({ verschulden, forderungCents: 1 })).fehler.length).toBe(1);
        expect(berechneNoShowSchaden(g, eingabe({ verschulden })).fehler).toEqual([]);
      }
    }
    expect(berechneNoShowSchaden(grundlage(772500, 193125, { verbindlicheAnnahme: false }), eingabe()).obergrenzeCents).toBe(0);
  });

  it("§ 7 Abs. 2: bestehende Pauschale wird angerechnet, nie addiert, und nur mit Vertragsbestätigung und Verschulden", () => {
    expect(buildMediationContractText()).toContain("pauschalierten Schadensersatz in Höhe von 150,00 €");
    expect(PARAGRAPH7_PAUSCHALE_CENTS).toBe(15000);
    const klein = berechneNoShowSchaden(grundlage(34900, 6980), eingabe({ pauschaleVoraussetzungen: true }));
    expect([klein.schadenCents, klein.pauschaleCents, klein.obergrenzeCents]).toEqual([6980, 15000, 15000]);
    const gross = berechneNoShowSchaden(grundlage(772500, 193125), eingabe({ pauschaleVoraussetzungen: true }));
    expect(gross.obergrenzeCents).toBe(193125);
    expect(berechneNoShowSchaden(grundlage(34900, 6980, { vertragBestaetigt: false }), eingabe({ pauschaleVoraussetzungen: true })).pauschaleCents).toBe(0);
    expect(berechneNoShowSchaden(grundlage(34900, 6980), eingabe({ pauschaleVoraussetzungen: true, verschulden: "ungeklaert" })).pauschaleCents).toBe(0);
  });

  it("Begründung ist Pflicht; Beträge werden deutsch gelesen", () => {
    expect(berechneNoShowSchaden(grundlage(34900, 6980), eingabe({ begruendung: "kurz" })).fehler[0]).toContain("Begründung");
    expect([euroZuCents("1.234,56"), euroZuCents("1234.5"), euroZuCents(""), euroZuCents("12,345"), euroZuCents("abc")]).toEqual([123456, 123450, 0, null, null]);
  });
});
