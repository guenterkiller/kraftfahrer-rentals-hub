import { describe, expect, it } from "vitest";
import {
  countFahrer, countJobs, countZuweisungen, fahrerKategorie, filterFahrer, filterJobs,
  filterZuweisungen, jobKategorie, parseBereich, parseFahrerFilter, parseJobFilter,
  parseZuweisungFilter, zuweisungAktiv,
} from "@/lib/adminFilters";

const jobStatus = ["pending", "open", "approved", "sent", "assigned", "confirmed", "no_show", "completed", "cancelled", "rejected", "unbekannt", null];
const jobs = jobStatus.map((status, i) => ({
  id: String(i), status, customer_name: `Kunde ${i}`, company: i === 3 ? "Spedition Nord GmbH" : null,
  einsatzort: i === 7 ? "Hamburg" : "Köln",
}));

describe("Auftragsfilter", () => {
  it("ordnet jeden Status genau einer Kategorie zu", () => {
    expect(jobKategorie("completed")).toBe("erledigt");
    expect(jobKategorie("cancelled")).toBe("storniert");
    expect(jobKategorie("rejected")).toBe("storniert");
    for (const s of ["pending", "open", "approved", "sent", "assigned", "confirmed", "no_show", "unbekannt", null, undefined]) {
      expect(jobKategorie(s)).toBe("aktiv");
    }
  });

  it("Summe der Einzelfilter ergibt die Gesamtzahl, kein Auftrag geht verloren", () => {
    const c = countJobs(jobs);
    expect(c.aktiv + c.erledigt + c.storniert).toBe(jobs.length);
    expect(c.alle).toBe(jobs.length);
    const ids = [...filterJobs(jobs, "aktiv"), ...filterJobs(jobs, "erledigt"), ...filterJobs(jobs, "storniert")].map((j) => j.id).sort();
    expect(ids).toEqual(jobs.map((j) => j.id).sort());
    expect(filterJobs(jobs, "alle")).toEqual(jobs);
  });

  it("entspricht dem Bestand: 82 erledigt + 1 zugewiesen = 83, Standardfilter zeigt 1", () => {
    const bestand = [...Array(82).fill({ status: "completed" }), { status: "assigned" }];
    expect(countJobs(bestand)).toEqual({ aktiv: 1, erledigt: 82, storniert: 0, alle: 83 });
    expect(filterJobs(bestand, parseJobFilter(null))).toHaveLength(1);
  });

  it("sucht nach Kunde, Firma und Ort, unabhängig von Groß-/Kleinschreibung", () => {
    expect(filterJobs(jobs, "alle", "spedition NORD").map((j) => j.id)).toEqual(["3"]);
    expect(filterJobs(jobs, "alle", "hamburg").map((j) => j.id)).toEqual(["7"]);
    expect(filterJobs(jobs, "alle", "köln kunde 2").map((j) => j.id)).toEqual(["2"]);
    expect(filterJobs(jobs, "alle", "   ")).toHaveLength(jobs.length);
    expect(filterJobs(jobs, "alle", "gibt es nicht")).toHaveLength(0);
  });

  it("verändert die übergebenen Zeilen und ihre Reihenfolge nicht", () => {
    const kopie = JSON.parse(JSON.stringify(jobs));
    const sicht = filterJobs(jobs, "aktiv", "kunde");
    expect(jobs).toEqual(kopie);
    expect(sicht.map((j) => Number(j.id))).toEqual([...sicht.map((j) => Number(j.id))].sort((a, b) => a - b));
    expect(sicht[0]).toBe(jobs[0]);
  });
});

describe("Fahrerfilter", () => {
  const fahrer = [
    { id: "a", status: "pending", is_blocked: false, is_inactive: false, vorname: "Anna", nachname: "Berg", ort: "Kassel", plz: "34117", fuehrerscheinklassen: ["CE"] },
    { id: "b", status: "approved", is_blocked: false, is_inactive: false, vorname: "Bernd", nachname: "Çelik", ort: "Ulm", fuehrerscheinklassen: ["C", "CE"] },
    { id: "c", status: "approved", is_blocked: false, is_inactive: true, vorname: "Cem", nachname: "Dorn", ort: "Kassel", fuehrerscheinklassen: null },
    { id: "d", status: "approved", is_blocked: true, is_inactive: true, vorname: "Dirk", nachname: "Ernst", ort: null },
    { id: "e", status: "active", vorname: "Eva", nachname: "Funk", ort: "Bonn" },
    { id: "f", status: "rejected", vorname: "Finn", nachname: "Graf", ort: "Kiel" },
  ];

  it("gesperrt hat Vorrang vor pausiert, pausiert vor dem Freigabestatus", () => {
    expect(fahrer.map(fahrerKategorie)).toEqual(["wartend", "aktiv", "pausiert", "gesperrt", "aktiv", "sonstige"]);
    expect(fahrerKategorie({ status: "pending", is_inactive: true })).toBe("pausiert");
    expect(fahrerKategorie({ status: "pending", is_blocked: true })).toBe("gesperrt");
  });

  it("Summe der Einzelfilter ergibt die Gesamtzahl", () => {
    const c = countFahrer(fahrer);
    expect(c.wartend + c.aktiv + c.pausiert + c.gesperrt + c.sonstige).toBe(c.alle);
    expect(c.alle).toBe(fahrer.length);
  });

  it("entspricht dem Bestand: 3 wartend, 27 aktiv, 8 pausiert, 6 gesperrt = 44", () => {
    const bestand = [
      ...Array(3).fill({ status: "pending", is_blocked: false, is_inactive: false }),
      ...Array(27).fill({ status: "approved", is_blocked: false, is_inactive: false }),
      ...Array(8).fill({ status: "approved", is_blocked: false, is_inactive: true }),
      ...Array(5).fill({ status: "approved", is_blocked: true, is_inactive: false }),
      { status: "approved", is_blocked: true, is_inactive: true },
    ];
    expect(countFahrer(bestand)).toEqual({ alle: 44, wartend: 3, aktiv: 27, pausiert: 8, gesperrt: 6, sonstige: 0 });
    expect(filterFahrer(bestand, parseFahrerFilter(null))).toHaveLength(44);
  });

  it("sucht nach Name, Ort und Führerscheinklasse", () => {
    expect(filterFahrer(fahrer, "alle", "kassel").map((f) => f.id)).toEqual(["a", "c"]);
    expect(filterFahrer(fahrer, "wartend", "kassel").map((f) => f.id)).toEqual(["a"]);
    expect(filterFahrer(fahrer, "alle", "bernd çelik").map((f) => f.id)).toEqual(["b"]);
    expect(filterFahrer(fahrer, "alle", "ce").map((f) => f.id)).toContain("a");
    expect(filterFahrer(fahrer, "alle", "34117").map((f) => f.id)).toEqual(["a"]);
  });
});

describe("Zuweisungsfilter", () => {
  const list = ["assigned", "confirmed", "cancelled", "completed", "no_show"].map((status, i) => ({ id: i, status }));

  it("aktiv sind nur zugewiesene und bestätigte Zuweisungen (wie in der Auftragszeile)", () => {
    expect(list.map((a) => zuweisungAktiv(a.status))).toEqual([true, true, false, false, false]);
    expect(filterZuweisungen(list, "aktiv").map((a) => a.id)).toEqual([0, 1]);
    expect(filterZuweisungen(list, "alle")).toBe(list);
    expect(countZuweisungen(list)).toEqual({ aktiv: 2, alle: 5 });
  });

  it("entspricht dem Bestand: 1 aktiv von 25", () => {
    const bestand = [{ status: "assigned" }, ...Array(15).fill({ status: "cancelled" }), ...Array(9).fill({ status: "completed" })];
    expect(countZuweisungen(bestand)).toEqual({ aktiv: 1, alle: 25 });
  });
});

describe("Werte aus der Adresse", () => {
  it("unbekannte oder fehlende Werte fallen auf den Standard zurück", () => {
    expect(parseBereich(null)).toBe("auftraege");
    expect(parseBereich("quatsch")).toBe("auftraege");
    expect(parseBereich("system")).toBe("system");
    expect(parseJobFilter("quatsch")).toBe("aktiv");
    expect(parseJobFilter("alle")).toBe("alle");
    expect(parseFahrerFilter("quatsch")).toBe("alle");
    expect(parseFahrerFilter("gesperrt")).toBe("gesperrt");
    expect(parseZuweisungFilter(undefined)).toBe("aktiv");
    expect(parseZuweisungFilter("alle")).toBe("alle");
  });
});
