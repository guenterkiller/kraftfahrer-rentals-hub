// File validation utilities for driver registration
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'] as const;
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (must match server-side limit)
export const DRIVER_UPLOAD_ACCEPT = 'image/*,application/pdf,.pdf';
export const FALLBACK_EMAIL = 'info@kraftfahrer-mieten.com';

export type DetectedFileKind = 'jpeg' | 'png' | 'pdf' | 'heic' | 'unknown';

export interface PreparedUploadItem {
  file: File;
  originalName: string;
  note?: string;
}

export interface RejectedUploadItem {
  filename: string;
  reason: string;
  hint?: string;
}

export interface PrepareFilesResult {
  accepted: PreparedUploadItem[];
  rejected: RejectedUploadItem[];
}

export type ImageToJpegConverter = (
  file: File,
  options: { maxBytes: number }
) => Promise<Blob | null>;

const HEIC_BRANDS = new Set([
  'heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs', 'mif1', 'msf1',
]);
const REPLACEABLE_EXT_RE = /\.(heic|heif|jpe?g|png|pdf|webp|bmp|gif|tiff?|bin|tmp|dat)$/i;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  const mb = bytes / (1024 * 1024);
  const rounded = bytes > MAX_FILE_SIZE ? Math.ceil(mb * 10) / 10 : Math.round(mb * 10) / 10;
  return `${rounded.toFixed(1).replace('.', ',')} MB`;
}

function ascii4(bytes: Uint8Array, offset: number): string {
  if (offset + 4 > bytes.length) return '';
  return String.fromCharCode(
    bytes[offset] ?? 0,
    bytes[offset + 1] ?? 0,
    bytes[offset + 2] ?? 0,
    bytes[offset + 3] ?? 0,
  ).toLowerCase();
}

export function detectFileKind(
  bytes: Uint8Array,
  meta?: { name?: string; type?: string }
): DetectedFileKind {
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'png';
  }
  // PDF: optional UTF-8 BOM + whitespace, then %PDF-
  let pos = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    pos = 3;
  }
  while (pos < Math.min(bytes.length, 32)) {
    const b = bytes[pos];
    if (b === 0x20 || b === 0x09 || b === 0x0a || b === 0x0d) pos++;
    else break;
  }
  if (
    pos + 5 <= bytes.length &&
    bytes[pos] === 0x25 && bytes[pos + 1] === 0x50 && bytes[pos + 2] === 0x44 &&
    bytes[pos + 3] === 0x46 && bytes[pos + 4] === 0x2d
  ) {
    return 'pdf';
  }
  // HEIC / HEIF: ISO-BMFF ftyp box
  if (bytes.length >= 12 && ascii4(bytes, 4) === 'ftyp') {
    if (HEIC_BRANDS.has(ascii4(bytes, 8))) return 'heic';
    const boxSize =
      (((bytes[0] ?? 0) << 24) >>> 0) +
      ((bytes[1] ?? 0) << 16) +
      ((bytes[2] ?? 0) << 8) +
      (bytes[3] ?? 0);
    const limit = Math.min(bytes.length, boxSize >= 16 ? boxSize : bytes.length);
    for (let off = 16; off + 4 <= limit; off += 4) {
      if (HEIC_BRANDS.has(ascii4(bytes, off))) return 'heic';
    }
  }
  // Block obvious executables/archives even if renamed .heic
  const isExeOrZip =
    (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) ||
    (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05));
  if (!isExeOrZip && (/heic|heif/i.test(meta?.type ?? '') || /\.(heic|heif)$/i.test(meta?.name ?? ''))) {
    return 'heic';
  }
  return 'unknown';
}

export function ensureFileExtension(
  name: string,
  targetExt: 'jpg' | 'png' | 'pdf',
  fallbackBase = 'dokument'
): string {
  const trimmed = (name || '').trim();
  if (!trimmed) return `${fallbackBase}.${targetExt}`;
  if (targetExt === 'jpg' && /\.jpe?g$/i.test(trimmed)) return trimmed;
  if (targetExt === 'png' && /\.png$/i.test(trimmed)) return trimmed;
  if (targetExt === 'pdf' && /\.pdf$/i.test(trimmed)) return trimmed;
  const base = trimmed.replace(REPLACEABLE_EXT_RE, '').trim() || fallbackBase;
  return `${base}.${targetExt}`;
}

async function readFileHeader(blob: Blob, length = 64): Promise<Uint8Array> {
  const buffer = await blob.slice(0, length).arrayBuffer();
  return new Uint8Array(buffer);
}

async function decodeImageSource(
  file: File
): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void } | null> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      if (bitmap.width > 0 && bitmap.height > 0) {
        return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
      }
      bitmap.close();
    } catch {
      // Fallback to HTMLImageElement below
    }
  }
  if (typeof Image !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image decode failed'));
        el.src = objectUrl;
      });
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(objectUrl) };
      }
      URL.revokeObjectURL(objectUrl);
    } catch {
      URL.revokeObjectURL(objectUrl);
    }
  }
  return null;
}

export async function defaultConvertImageToJpeg(
  file: File,
  options: { maxBytes: number }
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const decoded = await decodeImageSource(file);
  if (!decoded) return null;

  const canvas = document.createElement('canvas');
  const steps = [
    { maxDim: 2400, quality: 0.86 },
    { maxDim: 2000, quality: 0.78 },
    { maxDim: 1600, quality: 0.7 },
    { maxDim: 1280, quality: 0.62 },
  ];
  try {
    for (const step of steps) {
      const scale = Math.min(1, step.maxDim / Math.max(decoded.width, decoded.height));
      const targetW = Math.max(1, Math.round(decoded.width * scale));
      const targetH = Math.max(1, Math.round(decoded.height * scale));
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(decoded.source, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', step.quality)
      );
      if (blob && blob.size > 0 && blob.size <= options.maxBytes) {
        return blob;
      }
    }
    return null;
  } finally {
    decoded.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function verifyConvertedJpeg(blob: Blob | null, maxBytes: number): Promise<boolean> {
  if (!blob || blob.size <= 0 || blob.size > maxBytes) return false;
  const header = await readFileHeader(blob, 16);
  return detectFileKind(header) === 'jpeg';
}

export async function prepareUploadFiles(
  files: File[],
  options?: { convertImageToJpeg?: ImageToJpegConverter }
): Promise<PrepareFilesResult> {
  const convert = options?.convertImageToJpeg ?? defaultConvertImageToJpeg;
  const accepted: PreparedUploadItem[] = [];
  const rejected: RejectedUploadItem[] = [];

  for (const file of files) {
    const displayName = file?.name?.trim() || 'Unbenannte Datei';
    if (!file || file.size <= 0) {
      rejected.push({
        filename: displayName,
        reason: `„${displayName}“ ist leer oder konnte auf Ihrem Gerät nicht gelesen werden.`,
        hint: `Bitte wählen Sie die Datei erneut aus (JPG/JPEG, PNG oder PDF, max. 5 MB) oder senden Sie das Dokument per E-Mail an ${FALLBACK_EMAIL} nach.`,
      });
      continue;
    }

    let header: Uint8Array;
    try {
      header = await readFileHeader(file, 64);
    } catch {
      rejected.push({
        filename: displayName,
        reason: `„${displayName}“ konnte auf Ihrem Gerät nicht gelesen werden.`,
        hint: `Speichern Sie die Datei zunächst lokal auf dem Smartphone (JPG/JPEG, PNG oder PDF, max. 5 MB) oder senden Sie sie nach der Registrierung per E-Mail an ${FALLBACK_EMAIL}.`,
      });
      continue;
    }

    const kind = detectFileKind(header, { name: file.name, type: file.type });

    if (kind === 'unknown') {
      rejected.push({
        filename: displayName,
        reason: `„${displayName}“ hat kein zulässiges Dateiformat. Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB.`,
        hint: `Bitte verwenden Sie ein Foto als JPG/PNG oder eine PDF-Datei. Alternativ können Sie die Registrierung jetzt ohne Upload absenden und das Dokument per E-Mail an ${FALLBACK_EMAIL} nachreichen.`,
      });
      continue;
    }

    if (kind === 'pdf') {
      if (file.size > MAX_FILE_SIZE) {
        rejected.push({
          filename: displayName,
          reason: `„${displayName}“ ist mit ${formatFileSize(file.size)} größer als die maximal erlaubten 5 MB. Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB.`,
          hint: `Bitte verkleinern Sie die PDF-Datei oder fotografieren Sie das Dokument als JPG. Alternativ können Sie die Registrierung jetzt absenden und das Dokument per E-Mail an ${FALLBACK_EMAIL} nachreichen.`,
        });
        continue;
      }
      const normalizedName = ensureFileExtension(displayName, 'pdf', 'dokument');
      const normalizedFile =
        file.type === 'application/pdf' && file.name === normalizedName
          ? file
          : new File([file], normalizedName, { type: 'application/pdf', lastModified: file.lastModified });
      accepted.push({ file: normalizedFile, originalName: displayName });
      continue;
    }

    if (kind === 'heic') {
      let convertedBlob: Blob | null = null;
      try {
        convertedBlob = await convert(file, { maxBytes: MAX_FILE_SIZE });
      } catch {
        convertedBlob = null;
      }
      if (await verifyConvertedJpeg(convertedBlob, MAX_FILE_SIZE)) {
        const jpgName = ensureFileExtension(displayName, 'jpg', 'foto');
        const convertedFile = new File([convertedBlob!], jpgName, {
          type: 'image/jpeg',
          lastModified: file.lastModified,
        });
        accepted.push({
          file: convertedFile,
          originalName: displayName,
          note: 'Aus HEIC/HEIF in JPG umgewandelt',
        });
      } else {
        rejected.push({
          filename: displayName,
          reason: `„${displayName}“ liegt im iPhone-Format HEIC/HEIF vor und konnte in diesem Browser nicht automatisch in JPG umgewandelt werden. Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB.`,
          hint: `So klappt es sofort: Machen Sie am Handy einen Screenshot vom Dokument, exportieren Sie es als PDF oder stellen Sie am iPhone unter Einstellungen → Kamera → Formate auf „Maximale Kompatibilität“. Alternativ können Sie die Registrierung jetzt ohne Upload absenden und das Dokument per E-Mail an ${FALLBACK_EMAIL} nachreichen.`,
        });
      }
      continue;
    }

    // kind === 'jpeg' | 'png'
    const canonicalMime = kind === 'jpeg' ? 'image/jpeg' : 'image/png';
    const canonicalExt = kind === 'jpeg' ? 'jpg' : 'png';

    if (file.size <= MAX_FILE_SIZE) {
      const normalizedName = ensureFileExtension(displayName, canonicalExt, 'foto');
      const normalizedFile =
        file.type === canonicalMime && file.name === normalizedName
          ? file
          : new File([file], normalizedName, { type: canonicalMime, lastModified: file.lastModified });
      accepted.push({ file: normalizedFile, originalName: displayName });
      continue;
    }

    // Oversized JPEG/PNG (> 5 MB): try safe client-side resize/compression to JPEG
    let compressedBlob: Blob | null = null;
    try {
      compressedBlob = await convert(file, { maxBytes: MAX_FILE_SIZE });
    } catch {
      compressedBlob = null;
    }
    if (await verifyConvertedJpeg(compressedBlob, MAX_FILE_SIZE)) {
      const jpgName = ensureFileExtension(displayName, 'jpg', 'foto');
      const compressedFile = new File([compressedBlob!], jpgName, {
        type: 'image/jpeg',
        lastModified: file.lastModified,
      });
      accepted.push({
        file: compressedFile,
        originalName: displayName,
        note: `Automatisch auf ${formatFileSize(compressedFile.size)} verkleinert (JPG)`,
      });
    } else {
      rejected.push({
        filename: displayName,
        reason: `„${displayName}“ ist mit ${formatFileSize(file.size)} größer als die maximal erlaubten 5 MB. Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB.`,
        hint: `Bitte nehmen Sie das Foto mit geringerer Auflösung auf oder senden Sie das Dokument nach der Registrierung per E-Mail an ${FALLBACK_EMAIL} nach.`,
      });
    }
  }

  return { accepted, rejected };
}

export function validateFiles(files: File[]): string[] {
  const errors: string[] = [];
  
  for (const file of files) {
    if (!file || file.size <= 0) {
      errors.push(`„${file?.name || 'Datei'}": Die Datei ist leer oder konnte nicht gelesen werden.`);
      continue;
    }

    // HEIC (iPhone) explizit ablehnen
    if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
      errors.push(`„${file.name}": HEIC-Dateien werden nicht unterstützt. Bitte als PDF, JPG oder PNG hochladen.`);
      continue;
    }

    // Check MIME type
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
      errors.push(`„${file.name}": Dieser Dateityp wird nicht unterstützt. Bitte verwenden Sie PDF, JPG oder PNG mit maximal 5 MB.`);
      continue;
    }
    
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`„${file.name}": Die Datei ist größer als 5 MB. Bitte verwenden Sie PDF, JPG oder PNG mit maximal 5 MB.`);
      continue;
    }
    
    // Check file extension
    if (!/\.(jpe?g|png|pdf)$/i.test(file.name)) {
      errors.push(`„${file.name}": unzulässige Dateiendung. Erlaubt sind PDF, JPG und PNG.`);
      continue;
    }
  }
  
  return errors;
}


export function safeName(name: string): string {
  const parts = name.toLowerCase().split(/\.(?=[^.]+$)/);
  const base = (parts[0] ?? '').replace(/\s+/g, '_').replace(/[^a-z0-9._-]/g, '');
  const ext = (parts[1] ?? '').replace(/[^a-z0-9]/g, '');
  return `${base}.${ext}`;
}

export async function uploadViaEdge(
  file: File, 
  fahrerId: string, 
  typ: 'fuehrerschein' | 'fahrerkarte' | 'zertifikat'
): Promise<{ success: true; path: string; url: string | null }> {
  const fd = new FormData();
  fd.append("fahrer_id", fahrerId);
  fd.append("dokument_typ", typ);
  fd.append("file", file, safeName(file.name));

  const url = `https://hxnabnsoffzevqhruvar.supabase.co/functions/v1/upload-fahrer-dokumente`;
  const res = await fetch(url, { method: "POST", body: fd });
  const json = await res.json();
  
  if (!res.ok || !json.success) {
    const detail = typeof json.error === 'string' ? json.error : JSON.stringify(json.error);
    throw new Error(detail || "Upload fehlgeschlagen");
  }
  
  return json as { success: true; path: string; url: string | null };
}