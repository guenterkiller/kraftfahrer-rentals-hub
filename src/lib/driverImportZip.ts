/**
 * Importpaket für die manuelle Fahreranlage (Adminbereich).
 *
 * Liest ausschließlich im Browser ein ZIP mit `fahrerdaten.json` und genau vier
 * PDF-Dateien im Archivstamm und bildet die Angaben auf die vorhandenen Felder
 * des Anlageformulars ab. Das Modul speichert nichts und ruft keinen Server auf:
 * Gespeichert wird erst durch die bestätigte Aktion „Fahrer anlegen“ über die
 * bestehenden, admin-geschützten Serverfunktionen.
 *
 * Sicherheitsgrenzen: begrenzte Archivgröße und Eintragszahl, nur „stored“ und
 * „deflate“, keine Verschlüsselung, kein ZIP64, keine Pfadanteile in Dateinamen,
 * Entpacken bricht ab, sobald die im Archiv angegebene (begrenzte) Größe
 * überschritten wird, zusätzlich Prüfsummen- und PDF-Inhaltsprüfung.
 */
import {
  MANUAL_DRIVER_AVAILABILITY_OPTIONS, MANUAL_DRIVER_DEFAULT_LAND, MANUAL_DRIVER_EXPERIENCE_OPTIONS,
  MANUAL_DRIVER_LICENSE_CLASSES, MANUAL_DRIVER_REGIONS, MANUAL_DRIVER_SPECIAL_REQUIREMENTS,
  MANUAL_DRIVER_SPECIALIZATIONS,
} from "./manualDriver";

export const DRIVER_IMPORT_JSON_NAME = "fahrerdaten.json";
export const DRIVER_IMPORT_PDF_COUNT = 4;
export const DRIVER_IMPORT_MAX_PDF_BYTES = 5 * 1024 * 1024;
export const DRIVER_IMPORT_MAX_JSON_BYTES = 64 * 1024;
/** Vier PDFs zu je 5 MB, die JSON-Datei und etwas Verwaltungsanteil. */
export const DRIVER_IMPORT_MAX_ARCHIVE_BYTES = 21 * 1024 * 1024;
export const DRIVER_IMPORT_MAX_ENTRIES = 16;

/** Dokumentarten der bestehenden Admin-Uploadfunktion. */
export const DRIVER_IMPORT_DOC_FIELDS = ["fuehrerschein", "fahrerkarte", "gewerbeanmeldung", "zertifikate"] as const;
export type DriverImportDocField = (typeof DRIVER_IMPORT_DOC_FIELDS)[number];

const DOC_TYPE_ALIASES: Record<string, DriverImportDocField> = {
  fuehrerschein: "fuehrerschein",
  fahrerkarte: "fahrerkarte",
  gewerbe: "gewerbeanmeldung",
  gewerbeanmeldung: "gewerbeanmeldung",
  gewerbenachweis: "gewerbeanmeldung",
  zertifikate: "zertifikate",
  zertifikate_sonstiges: "zertifikate",
  sonstiges: "zertifikate",
};

export interface DriverImportForm {
  vorname: string; nachname: string; email: string; telefon: string;
  strasse: string; hausnummer: string; plz: string; ort: string; land: string;
  fuehrerscheinklassen: string[];
  erfahrung_jahre: string;
  spezialisierungen: string[];
  spezialanforderungen: string[];
  bf2_erlaubnis: boolean;
  bf3_erlaubnis: boolean;
  verfuegbare_regionen: string[];
  verfuegbarkeit: string;
  verfuegbarkeit_datum: string;
  beschreibung: string;
}

export interface DriverImportData {
  form: DriverImportForm;
  /** Zuordnung Dateiname → Dokumentart, in der Reihenfolge der Dokumentarten. */
  dokumente: { name: string; feld: DriverImportDocField }[];
  /** Sichtbare Hinweise, z. B. nicht übernommene Angaben. */
  hinweise: string[];
  /** Freitext aus der Importdatei – wird nur angezeigt, nicht gespeichert. */
  bemerkung: string;
  /** In der Bemerkung genannte Spezialanforderungen: nur Vorschlag, nie automatisch angekreuzt. */
  vorschlaege: string[];
}

export interface DriverImportPackage extends DriverImportData {
  dateien: { name: string; feld: DriverImportDocField; bytes: Uint8Array }[];
}

export class DriverImportError extends Error {
  readonly messages: string[];
  constructor(messages: string | string[]) {
    const liste = Array.isArray(messages) ? messages : [messages];
    super(liste.join(" "));
    this.name = "DriverImportError";
    this.messages = liste;
  }
}

export type InflateRaw = (data: Uint8Array, limit: number) => Promise<Uint8Array>;

// ---------------------------------------------------------------- ZIP lesen

let crcTable: Uint32Array | null = null;
export function crc32(bytes: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Entpackt „deflate“ mit dem Browser-eigenen Entpacker und bricht bei Überschreitung der Grenze ab. */
export const inflateRawWithLimit: InflateRaw = async (data, limit) => {
  if (typeof DecompressionStream === "undefined") {
    throw new DriverImportError("Dieser Browser kann komprimierte ZIP-Dateien nicht lesen. Bitte einen aktuellen Browser verwenden oder die Unterlagen einzeln auswählen.");
  }
  const stream = new DecompressionStream("deflate-raw" as CompressionFormat);
  const writer = stream.writable.getWriter();
  const schreiben = writer.write(data as unknown as BufferSource).then(() => writer.close()).catch(() => undefined);
  const reader = stream.readable.getReader();
  const out = new Uint8Array(limit);
  let n = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (n + value.length > limit) throw new Error("limit");
      out.set(value, n);
      n += value.length;
    }
  } catch {
    void reader.cancel().catch(() => undefined);
    void writer.abort().catch(() => undefined);
    throw new DriverImportError("Eine Datei im ZIP ist beschädigt oder größer als im Archiv angegeben.");
  }
  await schreiben;
  return out.subarray(0, n);
};

const CP437_DEUTSCH: Record<number, string> = { 0x81: "ü", 0x84: "ä", 0x8e: "Ä", 0x94: "ö", 0x99: "Ö", 0x9a: "Ü", 0xe1: "ß" };

function decodeName(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).normalize("NFC");
  } catch {
    // Ältere Windows-Archive: nur deutsche Umlaute werden zusätzlich erkannt.
    let name = "";
    for (const b of bytes) {
      if (b < 0x80) name += String.fromCharCode(b);
      else if (CP437_DEUTSCH[b]) name += CP437_DEUTSCH[b];
      else throw new DriverImportError("Ein Dateiname im ZIP ist nicht lesbar (unbekannte Zeichenkodierung).");
    }
    return name;
  }
}

function isSafeRootName(name: string): boolean {
  return name.length > 0 && name.length <= 150
    && !/[\\/:\u0000-\u001f\u007f<>]/.test(name)
    && !name.startsWith(".") && name !== "..";
}

interface ZipEntry { name: string; method: number; crc: number; csize: number; usize: number; offset: number }

function readEntries(zip: Uint8Array): { entries: ZipEntry[]; cdOffset: number } {
  const kaputt = () => new DriverImportError("Die Datei ist kein lesbares ZIP-Archiv.");
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  if (zip.length < 22) throw kaputt();
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 22 - 0xffff); i--) {
    if (view.getUint32(i, true) === 0x06054b50 && i + 22 + view.getUint16(i + 20, true) === zip.length) { eocd = i; break; }
  }
  if (eocd < 0) throw kaputt();
  const total = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (view.getUint16(eocd + 4, true) !== 0 || view.getUint16(eocd + 6, true) !== 0 || view.getUint16(eocd + 8, true) !== total
    || total === 0xffff || cdOffset === 0xffffffff || cdSize === 0xffffffff) {
    throw new DriverImportError("Mehrteilige oder ZIP64-Archive werden nicht unterstützt.");
  }
  if (cdOffset + cdSize > eocd) throw kaputt();
  if (total > DRIVER_IMPORT_MAX_ENTRIES) throw new DriverImportError("Das ZIP enthält zu viele Einträge.");

  const entries: ZipEntry[] = [];
  let p = cdOffset;
  for (let i = 0; i < total; i++) {
    if (p + 46 > cdOffset + cdSize || view.getUint32(p, true) !== 0x02014b50) throw kaputt();
    const flags = view.getUint16(p + 8, true);
    const nameLen = view.getUint16(p + 28, true);
    const next = p + 46 + nameLen + view.getUint16(p + 30, true) + view.getUint16(p + 32, true);
    if (next > cdOffset + cdSize) throw kaputt();
    const name = decodeName(zip.subarray(p + 46, p + 46 + nameLen));
    const entry: ZipEntry = {
      name, method: view.getUint16(p + 10, true), crc: view.getUint32(p + 16, true),
      csize: view.getUint32(p + 20, true), usize: view.getUint32(p + 24, true), offset: view.getUint32(p + 42, true),
    };
    p = next;
    // Verwaltungsdateien von macOS werden nie gelesen.
    if (name.startsWith("__MACOSX/") || name === ".DS_Store") continue;
    if (name.endsWith("/")) throw new DriverImportError(`Das ZIP darf keine Ordner enthalten („${name}“). Alle Dateien müssen direkt im Archiv liegen.`);
    if (!isSafeRootName(name)) throw new DriverImportError("Das ZIP enthält einen unzulässigen Dateinamen (Pfadanteile oder Sonderzeichen). Alle Dateien müssen direkt im Archiv liegen.");
    if (flags & 0x1) throw new DriverImportError("Verschlüsselte ZIP-Dateien werden nicht unterstützt.");
    if (entry.method !== 0 && entry.method !== 8) throw new DriverImportError(`„${name}“ verwendet ein nicht unterstütztes Kompressionsverfahren.`);
    if (entry.csize === 0xffffffff || entry.usize === 0xffffffff || entry.offset === 0xffffffff) throw new DriverImportError("ZIP64-Archive werden nicht unterstützt.");
    if (entries.some((e) => e.name.toLowerCase() === name.toLowerCase())) throw new DriverImportError(`„${name}“ ist im ZIP mehrfach enthalten.`);
    entries.push(entry);
  }
  return { entries, cdOffset };
}

async function extract(zip: Uint8Array, entry: ZipEntry, limit: number, cdOffset: number, inflate: InflateRaw): Promise<Uint8Array> {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const kaputt = new DriverImportError(`„${entry.name}“ ist im ZIP beschädigt.`);
  if (entry.usize > limit) throw new DriverImportError(`„${entry.name}“ ist größer als erlaubt.`);
  if (entry.offset + 30 > cdOffset || view.getUint32(entry.offset, true) !== 0x04034b50) throw kaputt;
  const start = entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
  if (start + entry.csize > cdOffset) throw kaputt;
  const roh = zip.subarray(start, start + entry.csize);
  let bytes: Uint8Array;
  if (entry.method === 0) {
    if (entry.csize !== entry.usize) throw kaputt;
    bytes = roh.slice();
  } else {
    bytes = (await inflate(roh, entry.usize)).slice();
  }
  if (bytes.length !== entry.usize || crc32(bytes) !== entry.crc) throw kaputt;
  return bytes;
}

function isPdf(bytes: Uint8Array): boolean {
  let head = "";
  for (let i = 0; i < Math.min(bytes.length, 16); i++) head += String.fromCharCode(bytes[i]);
  const pos = head.indexOf("%PDF-");
  return pos >= 0 && pos <= 8;
}

// ---------------------------------------------------------- Angaben abbilden

const TEXT_FELDER = ["vorname", "nachname", "email", "telefon", "strasse", "hausnummer", "plz", "ort", "land"] as const;
const LISTEN: { feld: "fuehrerscheinklassen" | "spezialisierungen" | "spezialanforderungen" | "verfuegbare_regionen"; label: string; werte: string[] }[] = [
  { feld: "fuehrerscheinklassen", label: "Führerscheinklasse", werte: MANUAL_DRIVER_LICENSE_CLASSES },
  { feld: "spezialisierungen", label: "Spezialisierung", werte: MANUAL_DRIVER_SPECIALIZATIONS },
  { feld: "spezialanforderungen", label: "Spezialanforderung", werte: MANUAL_DRIVER_SPECIAL_REQUIREMENTS },
  { feld: "verfuegbare_regionen", label: "Einsatzregion", werte: MANUAL_DRIVER_REGIONS },
];
const BEKANNT = new Set<string>([
  ...TEXT_FELDER, ...LISTEN.map((l) => l.feld), "erfahrung_jahre", "bf2_erlaubnis", "bf3_erlaubnis",
  "verfuegbarkeit", "verfuegbarkeit_datum", "beschreibung", "special_notes", "documents",
  "status", "contract_accepted", "consent_not_recorded", "send_email",
]);

/**
 * Ordnet eine Zahl an Berufsjahren der passenden Stufe des Formulars zu
 * (1 Jahr, 2-3, 5-10, 10-20, über 20). Liefert null, wenn keine Stufe passt.
 */
export function mapImportExperience(jahre: unknown): number | null {
  const n = typeof jahre === "number" ? jahre : typeof jahre === "string" && /^\d{1,2}$/.test(jahre.trim()) ? Number(jahre.trim()) : NaN;
  if (!Number.isInteger(n)) return null;
  if (MANUAL_DRIVER_EXPERIENCE_OPTIONS.some((o) => o.value === n)) return n;
  if (n === 3) return 2;
  if (n > 5 && n < 10) return 5;
  if (n > 10 && n < 20) return 10;
  if (n > 20) return 20;
  return null;
}

/** Prüft die Angaben aus `fahrerdaten.json` und bildet sie auf die Formularfelder ab. */
export function parseDriverImportData(json: unknown, pdfNames: string[]): DriverImportData {
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    throw new DriverImportError(`${DRIVER_IMPORT_JSON_NAME} muss ein JSON-Objekt mit den Fahrerdaten enthalten.`);
  }
  const src = json as Record<string, unknown>;
  const fehler: string[] = [];
  const hinweise: string[] = [];

  // Das Paket darf nichts verlangen, was die manuelle Anlage nie tut.
  if (src.status !== undefined && src.status !== "pending") fehler.push("Die Importdatei verlangt einen anderen Status als „pending“. Importierte Fahrer werden ausschließlich mit Status „Wartend“ angelegt.");
  if (src.contract_accepted !== undefined && src.contract_accepted !== false) fehler.push("Die Importdatei enthält eine Vertragsannahme. Eine Vertragsannahme kann nur der Fahrer selbst abgeben.");
  if (src.consent_not_recorded !== undefined && src.consent_not_recorded !== true) fehler.push("Die Importdatei enthält eine Einwilligung. Zustimmungen kann nur der Fahrer selbst abgeben.");
  if (src.send_email !== undefined && src.send_email !== false) fehler.push("Die Importdatei verlangt einen E-Mail-Versand. Bei der manuellen Anlage wird keine E-Mail versendet.");

  const form: DriverImportForm = {
    vorname: "", nachname: "", email: "", telefon: "", strasse: "", hausnummer: "", plz: "", ort: "",
    land: MANUAL_DRIVER_DEFAULT_LAND, fuehrerscheinklassen: [], erfahrung_jahre: "", spezialisierungen: [],
    spezialanforderungen: [], bf2_erlaubnis: false, bf3_erlaubnis: false, verfuegbare_regionen: [],
    verfuegbarkeit: "", verfuegbarkeit_datum: "", beschreibung: "",
  };

  for (const f of TEXT_FELDER) {
    const v = src[f];
    if (v === undefined || v === null) continue;
    if (typeof v === "string") form[f] = v.trim();
    else if (typeof v === "number" && Number.isFinite(v)) form[f] = String(v);
    else fehler.push(`Die Angabe „${f}“ in der Importdatei muss ein Text sein.`);
  }

  for (const { feld, label, werte } of LISTEN) {
    const v = src[feld];
    if (v === undefined || v === null) continue;
    if (!Array.isArray(v) || v.some((x) => typeof x !== "string")) { fehler.push(`Die Angabe „${feld}“ in der Importdatei muss eine Liste sein.`); continue; }
    const unbekannt = (v as string[]).filter((x) => !werte.includes(x));
    if (unbekannt.length > 0) fehler.push(`Unbekannte ${label} in der Importdatei: ${unbekannt.join(", ")}.`);
    form[feld] = werte.filter((w) => (v as string[]).includes(w));
  }

  if (src.erfahrung_jahre !== undefined && src.erfahrung_jahre !== null && src.erfahrung_jahre !== "") {
    const stufe = mapImportExperience(src.erfahrung_jahre);
    if (stufe === null) hinweise.push(`Für die Berufserfahrung „${String(src.erfahrung_jahre)}“ gibt es keine passende Stufe. Bitte im Formular auswählen.`);
    else form.erfahrung_jahre = String(stufe);
  }

  for (const f of ["bf2_erlaubnis", "bf3_erlaubnis"] as const) {
    const v = src[f];
    if (v === undefined || v === null) continue;
    if (typeof v === "boolean") form[f] = v;
    else fehler.push(`Die Angabe „${f}“ in der Importdatei muss wahr oder falsch sein.`);
  }

  if (typeof src.verfuegbarkeit === "string" && src.verfuegbarkeit.trim()) {
    const wahl = src.verfuegbarkeit.trim();
    if (MANUAL_DRIVER_AVAILABILITY_OPTIONS.some((o) => o.value === wahl)) {
      form.verfuegbarkeit = wahl;
      if (wahl === "ab_datum" && typeof src.verfuegbarkeit_datum === "string") form.verfuegbarkeit_datum = src.verfuegbarkeit_datum.trim();
    } else fehler.push("Unbekannte Verfügbarkeit in der Importdatei.");
  } else if (src.verfuegbarkeit !== undefined && src.verfuegbarkeit !== null && src.verfuegbarkeit !== "") {
    fehler.push("Die Angabe „verfuegbarkeit“ in der Importdatei muss ein Text sein.");
  }

  if (typeof src.beschreibung === "string") form.beschreibung = src.beschreibung.replace(/\r\n?/g, "\n").trim();
  else if (src.beschreibung !== undefined && src.beschreibung !== null) fehler.push("Die Angabe „beschreibung“ in der Importdatei muss ein Text sein.");

  let bemerkung = "";
  if (typeof src.special_notes === "string") bemerkung = src.special_notes.replace(/[<>\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 500);
  else if (src.special_notes !== undefined && src.special_notes !== null) fehler.push("Die Angabe „special_notes“ in der Importdatei muss ein Text sein.");
  const klein = bemerkung.toLowerCase();
  const vorschlaege = MANUAL_DRIVER_SPECIAL_REQUIREMENTS.filter((w) => klein.includes(w.toLowerCase()) && !form.spezialanforderungen.includes(w));

  // Dokumente: jede PDF-Datei genau einer vorhandenen Dokumentart zuordnen.
  const zuordnung = new Map<string, DriverImportDocField>();
  const docs = src.documents;
  if (!docs || typeof docs !== "object" || Array.isArray(docs)) {
    fehler.push("In der Importdatei fehlt die Zuordnung „documents“ (Dateiname → Dokumentart).");
  } else {
    for (const [rohName, typ] of Object.entries(docs as Record<string, unknown>)) {
      const name = rohName.normalize("NFC");
      const feld = typeof typ === "string" ? DOC_TYPE_ALIASES[typ.trim().toLowerCase()] : undefined;
      if (!pdfNames.includes(name)) fehler.push(`„${name}“ ist in der Importdatei zugeordnet, liegt aber nicht im ZIP.`);
      else if (!feld) fehler.push(`Unbekannte Dokumentart für „${name}“ in der Importdatei.`);
      else if (zuordnung.has(name)) fehler.push(`„${name}“ ist in der Importdatei mehrfach zugeordnet.`);
      else zuordnung.set(name, feld);
    }
    for (const name of pdfNames) {
      if (!Object.keys(docs as object).some((k) => k.normalize("NFC") === name)) fehler.push(`Für „${name}“ fehlt in der Importdatei die Dokumentart.`);
    }
  }

  const unbekannt = Object.keys(src).filter((k) => !BEKANNT.has(k));
  if (unbekannt.length > 0) hinweise.push(`Nicht übernommen, weil es dafür kein Formularfeld gibt: ${unbekannt.map((k) => k.replace(/[<>\u0000-\u001f\u007f]/g, "").slice(0, 60)).join(", ")}.`);

  if (fehler.length > 0) throw new DriverImportError(fehler);

  const dokumente = DRIVER_IMPORT_DOC_FIELDS.flatMap((feld) =>
    pdfNames.filter((name) => zuordnung.get(name) === feld).map((name) => ({ name, feld })));
  return { form, dokumente, hinweise, bemerkung, vorschlaege };
}

/** Liest und prüft das gesamte Importpaket. Wirft `DriverImportError` mit lesbaren Meldungen. */
export async function readDriverImportPackage(
  zip: Uint8Array, options?: { inflate?: InflateRaw },
): Promise<DriverImportPackage> {
  const inflate = options?.inflate ?? inflateRawWithLimit;
  if (zip.length === 0) throw new DriverImportError("Die ausgewählte Datei ist leer.");
  if (zip.length > DRIVER_IMPORT_MAX_ARCHIVE_BYTES) throw new DriverImportError("Das ZIP ist zu groß. Erlaubt sind vier PDF-Dateien bis je 5 MB und die Datei fahrerdaten.json.");

  const { entries, cdOffset } = readEntries(zip);

  const jsonEntries = entries.filter((e) => e.name.toLowerCase() === DRIVER_IMPORT_JSON_NAME);
  const pdfEntries = entries.filter((e) => /\.pdf$/i.test(e.name));
  const sonstige = entries.filter((e) => !jsonEntries.includes(e) && !pdfEntries.includes(e));
  if (sonstige.length > 0) throw new DriverImportError(`Das ZIP enthält unerwartete Dateien: ${sonstige.map((e) => e.name).join(", ")}. Erlaubt sind nur ${DRIVER_IMPORT_JSON_NAME} und vier PDF-Dateien.`);
  if (jsonEntries.length !== 1) throw new DriverImportError(`Im ZIP fehlt die Datei ${DRIVER_IMPORT_JSON_NAME}.`);
  if (pdfEntries.length !== DRIVER_IMPORT_PDF_COUNT) throw new DriverImportError(`Das ZIP muss genau ${DRIVER_IMPORT_PDF_COUNT} PDF-Dateien enthalten, gefunden: ${pdfEntries.length}.`);
  // Größen prüfen, bevor irgendetwas entpackt wird.
  for (const e of pdfEntries) {
    if (e.usize > DRIVER_IMPORT_MAX_PDF_BYTES) throw new DriverImportError(`„${e.name}“ ist größer als 5 MB.`);
    if (e.usize === 0) throw new DriverImportError(`„${e.name}“ ist leer.`);
  }
  if (jsonEntries[0].usize > DRIVER_IMPORT_MAX_JSON_BYTES) throw new DriverImportError(`${DRIVER_IMPORT_JSON_NAME} ist zu groß.`);

  const jsonBytes = await extract(zip, jsonEntries[0], DRIVER_IMPORT_MAX_JSON_BYTES, cdOffset, inflate);
  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(jsonBytes).replace(/^\uFEFF/, ""));
  } catch {
    throw new DriverImportError(`${DRIVER_IMPORT_JSON_NAME} ist kein gültiges JSON (UTF-8).`);
  }
  const daten = parseDriverImportData(json, pdfEntries.map((e) => e.name));

  const dateien: DriverImportPackage["dateien"] = [];
  for (const { name, feld } of daten.dokumente) {
    const entry = pdfEntries.find((e) => e.name === name) as ZipEntry;
    const bytes = await extract(zip, entry, DRIVER_IMPORT_MAX_PDF_BYTES, cdOffset, inflate);
    if (!isPdf(bytes)) throw new DriverImportError(`„${name}“ ist keine gültige PDF-Datei.`);
    dateien.push({ name, feld, bytes });
  }
  return { ...daten, dateien };
}
