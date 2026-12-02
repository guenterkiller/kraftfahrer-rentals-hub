import { deflateRawSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DRIVER_IMPORT_DOC_FIELDS, DRIVER_IMPORT_MAX_PDF_BYTES, DriverImportError,
  crc32, mapImportExperience, parseDriverImportData, readDriverImportPackage,
} from "@/lib/driverImportZip";
import { validateManualDriver } from "@/lib/manualDriver";

type Eintrag = { name: string; data: Uint8Array; deflate?: boolean; flags?: number; method?: number; usize?: number; rawName?: Uint8Array };
const enc = new TextEncoder();

/** Baut ein kleines ZIP nur für diese Tests (stored oder deflate). */
function baueZip(eintraege: Eintrag[]): Uint8Array {
  const teile: Uint8Array[] = []; const cd: Uint8Array[] = []; let offset = 0;
  for (const e of eintraege) {
    const name = e.rawName ?? enc.encode(e.name);
    const komprimiert = e.deflate ? new Uint8Array(deflateRawSync(e.data)) : e.data;
    const method = e.method ?? (e.deflate ? 8 : 0);
    const flags = e.flags ?? 0x800;
    const usize = e.usize ?? e.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, flags, true); lh.setUint16(8, method, true);
    lh.setUint32(14, crc32(e.data), true); lh.setUint32(18, komprimiert.length, true); lh.setUint32(22, usize, true);
    lh.setUint16(26, name.length, true);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, flags, true); ch.setUint16(10, method, true);
    ch.setUint32(16, crc32(e.data), true); ch.setUint32(20, komprimiert.length, true); ch.setUint32(24, usize, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    teile.push(new Uint8Array(lh.buffer), name, komprimiert);
    cd.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + komprimiert.length;
  }
  const cdSize = cd.reduce((s, t) => s + t.length, 0);
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true); eocd.setUint16(8, eintraege.length, true); eocd.setUint16(10, eintraege.length, true);
  eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true);
  const alle = [...teile, ...cd, new Uint8Array(eocd.buffer)];
  const out = new Uint8Array(alle.reduce((s, t) => s + t.length, 0));
  let p = 0; for (const t of alle) { out.set(t, p); p += t.length; }
  return out;
}

const pdf = (inhalt: string) => enc.encode(`%PDF-1.7\n${inhalt}\n%%EOF`);
const DATEN = {
  vorname: "Max", nachname: "Mustermann", email: "max.mustermann@example.de", telefon: "+49 170 1234567",
  strasse: "Hauptstraße", hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
  fuehrerscheinklassen: ["B", "C1", "C", "CE"], erfahrung_jahre: 5,
  special_notes: "ADR-Schein im Besitz; nur soweit im Nachweis bestätigt",
  status: "pending", contract_accepted: false, consent_not_recorded: true, send_email: false,
  documents: {
    "Führerscheindatei.pdf": "fuehrerschein", "Gewerbeanmeldung.pdf": "gewerbe",
    "Qualifikationen.pdf": "zertifikate_sonstiges", "Steuernummer.pdf": "zertifikate_sonstiges",
  },
};
const PDFS = ["Führerscheindatei.pdf", "Gewerbeanmeldung.pdf", "Qualifikationen.pdf", "Steuernummer.pdf"];
const paket = (daten: unknown = DATEN, pdfs: Eintrag[] = PDFS.map((name) => ({ name, data: pdf(name), deflate: true }))) =>
  baueZip([{ name: "fahrerdaten.json", data: enc.encode(JSON.stringify(daten)), deflate: true }, ...pdfs]);
const meldungen = async (zip: Uint8Array) => {
  try { await readDriverImportPackage(zip); } catch (e) { if (e instanceof DriverImportError) return e.messages.join(" | "); throw e; }
  return "KEIN FEHLER";
};

describe("Importpaket lesen", () => {
  it("übernimmt Angaben und vier unveränderte PDFs in die vorhandenen Formularfelder", async () => {
    const p = await readDriverImportPackage(paket());
    expect(p.form).toMatchObject({
      vorname: "Max", nachname: "Mustermann", email: "max.mustermann@example.de", strasse: "Hauptstraße",
      hausnummer: "12a", plz: "34117", ort: "Kassel", land: "Deutschland",
      fuehrerscheinklassen: ["B", "C1", "C", "CE"], erfahrung_jahre: "5",
    });
    expect(p.dateien.map((d) => [d.name, d.feld])).toEqual([
      ["Führerscheindatei.pdf", "fuehrerschein"], ["Gewerbeanmeldung.pdf", "gewerbeanmeldung"],
      ["Qualifikationen.pdf", "zertifikate"], ["Steuernummer.pdf", "zertifikate"],
    ]);
    for (const d of p.dateien) expect(Array.from(d.bytes)).toEqual(Array.from(pdf(d.name)));
    // Das abgebildete Formular besteht die unveränderte Prüfung der manuellen Anlage.
    const pruefung = validateManualDriver(p.form, "2026-12-02");
    expect(pruefung.ok).toBe(true);
    if (pruefung.ok) expect(pruefung.row.status).toBe("pending");
  });

  it("kreuzt ADR nie automatisch an, sondern schlägt es nur vor", async () => {
    const p = await readDriverImportPackage(paket());
    expect(p.form.spezialanforderungen).toEqual([]);
    expect(p.form.spezialisierungen).toEqual([]);
    expect(p.form.beschreibung).toBe("");
    expect(p.vorschlaege).toEqual(["ADR-Schein im Besitz"]);
    expect(p.bemerkung).toContain("nur soweit im Nachweis bestätigt");
  });

  it("liest auch unkomprimierte Archive und ignoriert macOS-Verwaltungsdateien", async () => {
    const zip = baueZip([
      { name: "fahrerdaten.json", data: enc.encode(JSON.stringify(DATEN)) },
      ...PDFS.map((name) => ({ name, data: pdf(name) })),
      { name: "__MACOSX/._fahrerdaten.json", data: enc.encode("x") },
    ]);
    expect((await readDriverImportPackage(zip)).dateien).toHaveLength(4);
  });

  it("erkennt Umlaute in Dateinamen aus macOS (NFD) und älteren Windows-Archiven", async () => {
    const nfd = PDFS.map((name) => ({ name: name.normalize("NFD"), data: pdf(name) }));
    expect((await readDriverImportPackage(paket(DATEN, nfd))).dateien[0].name).toBe("Führerscheindatei.pdf");
    const cp437 = PDFS.map((name, i) => i === 0
      ? { name, data: pdf(name), flags: 0, rawName: Uint8Array.from([0x46, 0x81, ...enc.encode("hrerscheindatei.pdf")]) }
      : { name, data: pdf(name) });
    expect((await readDriverImportPackage(paket(DATEN, cp437))).dateien[0].name).toBe("Führerscheindatei.pdf");
  });
});

describe("Importpaket: Sicherheitsgrenzen", () => {
  const mit = (extra: Eintrag[], pdfs = PDFS) => paket(DATEN, [...pdfs.map((name) => ({ name, data: pdf(name) })), ...extra]);

  it("verlangt genau eine JSON-Datei und genau vier PDFs", async () => {
    expect(await meldungen(paket(DATEN, PDFS.slice(0, 3).map((name) => ({ name, data: pdf(name) }))))).toContain("genau 4 PDF-Dateien");
    expect(await meldungen(mit([{ name: "Fünfte.pdf", data: pdf("x") }]))).toContain("gefunden: 5");
    expect(await meldungen(baueZip(PDFS.map((name) => ({ name, data: pdf(name) }))))).toContain("fehlt die Datei fahrerdaten.json");
    expect(await meldungen(mit([{ name: "notiz.txt", data: enc.encode("x") }]))).toContain("unerwartete Dateien");
  });

  it("lehnt Pfadanteile ab (ZipSlip)", async () => {
    for (const name of ["../boese.pdf", "ordner/datei.pdf", "..\\boese.pdf", "C:boese.pdf", "/etc/x.pdf", ".versteckt.pdf"]) {
      expect(await meldungen(mit([{ name, data: pdf("x") }]))).toContain("unzulässigen Dateinamen");
    }
    expect(await meldungen(mit([{ name: "ordner/", data: new Uint8Array(0) }]))).toContain("keine Ordner");
  });

  it("lehnt zu große Dateien ab, bevor entpackt wird", async () => {
    let entpackt = 0;
    const gross = new Uint8Array(DRIVER_IMPORT_MAX_PDF_BYTES + 1); gross.set(pdf(""));
    const zip = paket(DATEN, PDFS.map((name, i) => ({ name, data: i === 0 ? gross : pdf(name), deflate: true })));
    await expect(readDriverImportPackage(zip, { inflate: async () => { entpackt++; return new Uint8Array(0); } }))
      .rejects.toThrow("größer als 5 MB");
    expect(entpackt).toBe(0);
  });

  it("bricht ab, wenn eine Datei größer entpackt als im Archiv angegeben (ZIP-Bombe)", async () => {
    const bombe = new Uint8Array(3_000_000); bombe.set(pdf(""));
    const zip = paket(DATEN, PDFS.map((name, i) => i === 0 ? { name, data: bombe, deflate: true, usize: 100 } : { name, data: pdf(name) }));
    expect(await meldungen(zip)).toContain("beschädigt oder größer als im Archiv angegeben");
  });

  it("lehnt beschädigte, verschlüsselte, fremd komprimierte und zu viele Einträge ab", async () => {
    const zip = paket();
    const kaputt = zip.slice(); kaputt[60] ^= 0xff;
    expect(await meldungen(kaputt)).toMatch(/beschädigt|kein gültiges JSON/);
    expect(await meldungen(enc.encode("kein zip, nur Text und noch etwas mehr"))).toContain("kein lesbares ZIP");
    expect(await meldungen(new Uint8Array(0))).toContain("leer");
    expect(await meldungen(paket(DATEN, PDFS.map((name, i) => ({ name, data: pdf(name), flags: i === 0 ? 0x801 : 0x800 }))))).toContain("Verschlüsselte");
    expect(await meldungen(paket(DATEN, PDFS.map((name, i) => ({ name, data: pdf(name), method: i === 0 ? 12 : 0 }))))).toContain("Kompressionsverfahren");
    expect(await meldungen(mit(Array.from({ length: 20 }, (_, i) => ({ name: `x${i}.pdf`, data: pdf("x") }))))).toContain("zu viele Einträge");
  });

  it("lehnt doppelte Namen und Dateien ohne PDF-Inhalt ab", async () => {
    const doppelt = PDFS.map((name, i) => ({ name: i === 3 ? "gewerbeanmeldung.PDF" : name, data: pdf(name) }));
    expect(await meldungen(paket(DATEN, doppelt))).toContain("mehrfach enthalten");
    const falsch = PDFS.map((name, i) => ({ name, data: i === 1 ? enc.encode("MZ kein PDF, sondern etwas anderes") : pdf(name) }));
    expect(await meldungen(paket(DATEN, falsch))).toContain("keine gültige PDF-Datei");
    expect(await meldungen(paket(DATEN, PDFS.map((name, i) => ({ name, data: i === 1 ? new Uint8Array(0) : pdf(name) }))))).toContain("ist leer");
  });
});

describe("Importdatei: Angaben", () => {
  const pruefe = (aenderung: Record<string, unknown>) => {
    try { parseDriverImportData({ ...DATEN, ...aenderung }, PDFS); } catch (e) { return (e as DriverImportError).messages.join(" | "); }
    return "KEIN FEHLER";
  };

  it("lehnt Status, Vertragsannahme, Einwilligung und Mailversand ab", () => {
    expect(pruefe({ status: "approved" })).toContain("ausschließlich mit Status „Wartend“");
    expect(pruefe({ status: "active" })).toContain("Wartend");
    expect(pruefe({ contract_accepted: true })).toContain("Vertragsannahme");
    expect(pruefe({ consent_not_recorded: false })).toContain("Einwilligung");
    expect(pruefe({ send_email: true })).toContain("keine E-Mail");
    expect(pruefe({ status: undefined, contract_accepted: undefined, consent_not_recorded: undefined, send_email: undefined })).toBe("KEIN FEHLER");
  });

  it("ordnet die Berufserfahrung der passenden Stufe zu", () => {
    expect([1, 2, 3, 5, 7, 10, 15, 20, 30].map(mapImportExperience)).toEqual([1, 2, 2, 5, 5, 10, 10, 20, 20]);
    expect([0, 4, -1, 2.5, "abc", null].map(mapImportExperience)).toEqual([null, null, null, null, null, null]);
    const d = parseDriverImportData({ ...DATEN, erfahrung_jahre: 4 }, PDFS);
    expect(d.form.erfahrung_jahre).toBe("");
    expect(d.hinweise.join(" ")).toContain("keine passende Stufe");
  });

  it("prüft die Dokumentzuordnung gegen die Dateien im ZIP", () => {
    expect(pruefe({ documents: undefined })).toContain("fehlt die Zuordnung");
    expect(pruefe({ documents: { ...DATEN.documents, "Fremd.pdf": "fuehrerschein" } })).toContain("liegt aber nicht im ZIP");
    expect(pruefe({ documents: { ...DATEN.documents, "Steuernummer.pdf": "steuer" } })).toContain("Unbekannte Dokumentart");
    const { "Steuernummer.pdf": _weg, ...drei } = DATEN.documents;
    expect(pruefe({ documents: drei })).toContain("fehlt in der Importdatei die Dokumentart");
  });

  it("lehnt unbekannte Auswahlwerte ab und zeigt nicht übernommene Angaben an", () => {
    expect(pruefe({ fuehrerscheinklassen: ["CE", "T"] })).toContain("Unbekannte Führerscheinklasse in der Importdatei: T");
    expect(pruefe({ spezialanforderungen: ["Erfunden"] })).toContain("Unbekannte Spezialanforderung");
    expect(pruefe({ vorname: { a: 1 } })).toContain("muss ein Text sein");
    const d = parseDriverImportData({ ...DATEN, steuernummer: "x", agb_akzeptiert: true }, PDFS);
    expect(d.hinweise.join(" ")).toContain("Nicht übernommen, weil es dafür kein Formularfeld gibt: steuernummer, agb_akzeptiert");
    expect(Object.keys(d.form)).not.toContain("agb_akzeptiert");
  });

  it("übernimmt ausdrücklich angegebene Formularlisten und schlägt sie dann nicht erneut vor", () => {
    const d = parseDriverImportData({ ...DATEN, spezialanforderungen: ["ADR-Schein im Besitz"], verfuegbare_regionen: ["Hessen"], bf3_erlaubnis: true }, PDFS);
    expect(d.form.spezialanforderungen).toEqual(["ADR-Schein im Besitz"]);
    expect(d.form.verfuegbare_regionen).toEqual(["Hessen"]);
    expect(d.form.bf3_erlaubnis).toBe(true);
    expect(d.vorschlaege).toEqual([]);
  });

  it("kennt genau die Dokumentarten der bestehenden Admin-Uploadfunktion", () => {
    const regeln = readFileSync("supabase/functions/admin-upload-driver-document/upload-rules.ts", "utf8");
    const m = /ADMIN_DOC_TYPES = \[(.*?)\]/.exec(regeln);
    expect(m?.[1].split(",").map((s) => s.trim().replace(/'/g, ""))).toEqual([...DRIVER_IMPORT_DOC_FIELDS]);
  });
});
