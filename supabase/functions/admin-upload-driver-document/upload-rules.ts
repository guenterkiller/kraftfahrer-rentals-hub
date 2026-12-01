/**
 * Regeln für den Dokumentenupload durch den Administrator.
 * Gleiche Grenzen wie bei der Fahrerregistrierung (JPG, PNG, PDF bis 5 MB),
 * zusätzlich wird der tatsächliche Dateiinhalt gegen den angegebenen Typ geprüft.
 */
export const ADMIN_DOC_TYPES = ['fuehrerschein', 'fahrerkarte', 'gewerbeanmeldung', 'zertifikate'];
export const ADMIN_DOC_MAX_BYTES = 5 * 1024 * 1024;
export const ADMIN_DOC_HINT = 'Erlaubt sind JPG, PNG und PDF bis maximal 5 MB.';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/pdf': 'pdf',
};
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

/** Erkennt den Dateityp ausschließlich am Inhalt (Anfangsbytes). */
export function detectContentMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return 'image/png';
  // %PDF- (führende Leerzeichen/BOM innerhalb der ersten Bytes zulässig)
  const head = String.fromCharCode(...bytes.slice(0, 1024));
  const pos = head.indexOf('%PDF-');
  if (pos >= 0 && pos <= 8) return 'application/pdf';
  return null;
}

export type DocumentCheck =
  | { ok: true; mime: string; ext: string }
  | { ok: false; reason: string };

export function checkDocument(declaredMime: string, size: number, bytes: Uint8Array): DocumentCheck {
  if (size <= 0 || bytes.length === 0) {
    return { ok: false, reason: 'Die Datei ist leer oder konnte nicht gelesen werden.' };
  }
  if (size > ADMIN_DOC_MAX_BYTES || bytes.length > ADMIN_DOC_MAX_BYTES) {
    return { ok: false, reason: `Die Datei ist größer als 5 MB. ${ADMIN_DOC_HINT}` };
  }
  const mime = (declaredMime || '').toLowerCase().split(';')[0].trim();
  if (!MIME_TO_EXT[mime]) {
    return { ok: false, reason: `Dieser Dateityp wird nicht unterstützt. ${ADMIN_DOC_HINT}` };
  }
  const actual = detectContentMime(bytes);
  if (actual !== mime) {
    return { ok: false, reason: `Der Dateiinhalt passt nicht zum angegebenen Dateityp. ${ADMIN_DOC_HINT}` };
  }
  return { ok: true, mime, ext: MIME_TO_EXT[mime] };
}

/** Anzeigename für die Dokumentliste: ohne Pfadanteile, Steuerzeichen und Markup. */
export function cleanDisplayName(name: unknown, fallback: string): string {
  const raw = typeof name === 'string' ? name : '';
  const base = raw.split(/[\\/]/).pop() ?? '';
  const cleaned = base.replace(/[<>\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 150);
  return cleaned || fallback;
}
