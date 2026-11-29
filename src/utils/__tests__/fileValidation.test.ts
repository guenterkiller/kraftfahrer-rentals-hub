import { describe, it, expect } from 'vitest';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  DRIVER_UPLOAD_ACCEPT,
  detectFileKind,
  ensureFileExtension,
  formatFileSize,
  prepareUploadFiles,
  validateFiles,
} from '../fileValidation';
import {
  ALLOWED_MIME_TYPES as SERVER_ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE as SERVER_MAX_FILE_SIZE,
} from '../../../supabase/functions/_shared/storage-config';

const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const PDF_HEADER = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n');
const HEIC_HEADER = new Uint8Array([
  0x00, 0x00, 0x00, 0x18,
  0x66, 0x74, 0x79, 0x70, // ftyp
  0x68, 0x65, 0x69, 0x63, // heic
  0x00, 0x00, 0x00, 0x00,
  0x6d, 0x69, 0x66, 0x31, // mif1
  0x68, 0x65, 0x69, 0x63,
]);
const MIF1_HEIF_HEADER = new Uint8Array([
  0x00, 0x00, 0x00, 0x1c,
  0x66, 0x74, 0x79, 0x70, // ftyp
  0x6d, 0x69, 0x66, 0x31, // mif1
  0x00, 0x00, 0x00, 0x00,
  0x6d, 0x69, 0x66, 0x31,
  0x68, 0x65, 0x69, 0x63,
]);
const EXE_HEADER = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]);
const ZIP_HEADER = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);

function makeFile(bytes: Uint8Array, name: string, type = ''): File {
  return new File([bytes], name, { type, lastModified: 1732800000000 });
}

function makeOversizedBytes(header: Uint8Array, totalSize: number): Uint8Array {
  const out = new Uint8Array(totalSize);
  out.set(header, 0);
  return out;
}

describe('Mobiler Dokumenten-Upload: Client/Server-Konsistenz & Magic-Bytes', () => {
  it('Client- und Server-Grenzen stimmen exakt überein', () => {
    expect(MAX_FILE_SIZE).toBe(SERVER_MAX_FILE_SIZE);
    expect(MAX_FILE_SIZE).toBe(5 * 1024 * 1024);
    expect(new Set(ALLOWED_MIME_TYPES)).toEqual(SERVER_ALLOWED_MIME_TYPES);
    expect(DRIVER_UPLOAD_ACCEPT).toContain('image/*');
    expect(DRIVER_UPLOAD_ACCEPT).toContain('application/pdf');
    expect(DRIVER_UPLOAD_ACCEPT).toContain('.pdf');
  });

  it('erkennt JPEG, PNG, PDF (auch mit UTF-8-BOM), HEIC/HEIF und lehnt EXE/ZIP ab', () => {
    expect(detectFileKind(JPEG_HEADER)).toBe('jpeg');
    expect(detectFileKind(PNG_HEADER)).toBe('png');
    expect(detectFileKind(PDF_HEADER)).toBe('pdf');
    const bomPdf = new Uint8Array([0xef, 0xbb, 0xbf, ...PDF_HEADER]);
    expect(detectFileKind(bomPdf)).toBe('pdf');
    expect(detectFileKind(HEIC_HEADER)).toBe('heic');
    expect(detectFileKind(MIF1_HEIF_HEADER)).toBe('heic');
    expect(detectFileKind(EXE_HEADER, { name: 'gewerbe.pdf', type: 'application/pdf' })).toBe('unknown');
    expect(detectFileKind(EXE_HEADER, { name: 'foto.heic', type: 'image/heic' })).toBe('unknown');
    expect(detectFileKind(ZIP_HEADER, { name: 'gewerbe.jpg', type: 'image/jpeg' })).toBe('unknown');
  });

  it('akzeptiert Android-Dateien ohne MIME-Typ, mit Alias-MIME oder fehlender Endung nach Byte-Prüfung', async () => {
    const androidPdfNoMime = makeFile(PDF_HEADER, 'gewerbeanmeldung_scan', '');
    const androidJpgAlias = makeFile(JPEG_HEADER, 'IMG_20261129.JPG', 'image/jpg');
    const iosJpegNamedHeic = makeFile(JPEG_HEADER, 'IMG_0012.HEIC', '');
    const androidPngNoMime = makeFile(PNG_HEADER, 'dokument', '');

    const res = await prepareUploadFiles([
      androidPdfNoMime,
      androidJpgAlias,
      iosJpegNamedHeic,
      androidPngNoMime,
    ]);

    expect(res.rejected).toHaveLength(0);
    expect(res.accepted).toHaveLength(4);

    expect(res.accepted[0]?.file.type).toBe('application/pdf');
    expect(res.accepted[0]?.file.name).toBe('gewerbeanmeldung_scan.pdf');

    expect(res.accepted[1]?.file.type).toBe('image/jpeg');
    expect(res.accepted[1]?.file.name).toBe('IMG_20261129.JPG');

    expect(res.accepted[2]?.file.type).toBe('image/jpeg');
    expect(res.accepted[2]?.file.name).toBe('IMG_0012.jpg');

    expect(res.accepted[3]?.file.type).toBe('image/png');
    expect(res.accepted[3]?.file.name).toBe('dokument.png');

    // Jede vorbereitete Datei besteht auch die strenge Finalprüfung
    expect(validateFiles(res.accepted.map(a => a.file))).toEqual([]);
  });

  it('wandelt iPhone HEIC/HEIF sicher in verifiziertes JPG um, wenn Konverter ein echtes JPEG liefert', async () => {
    const heicFile = makeFile(HEIC_HEADER, 'Gewerbeanmeldung.HEIC', 'image/heic');
    const res = await prepareUploadFiles([heicFile], {
      convertImageToJpeg: async () => new Blob([JPEG_HEADER], { type: 'image/jpeg' }),
    });

    expect(res.rejected).toHaveLength(0);
    expect(res.accepted).toHaveLength(1);
    expect(res.accepted[0]?.file.name).toBe('Gewerbeanmeldung.jpg');
    expect(res.accepted[0]?.file.type).toBe('image/jpeg');
    expect(res.accepted[0]?.note).toContain('HEIC/HEIF');
    expect(validateFiles([res.accepted[0]!.file])).toEqual([]);
  });

  it('lehnt HEIC-Konvertierung ab, wenn Konverter keine gültigen JPEG-Bytes oder >5 MB liefert (klarer Rückfall)', async () => {
    const heicFile = makeFile(HEIC_HEADER, 'IMG_9999.heic', 'image/heic');

    // Fall A: Browser kann HEIC nicht dekodieren -> null
    const unsupported = await prepareUploadFiles([heicFile], {
      convertImageToJpeg: async () => null,
    });
    expect(unsupported.accepted).toHaveLength(0);
    expect(unsupported.rejected).toHaveLength(1);
    expect(unsupported.rejected[0]?.reason).toContain('HEIC/HEIF');
    expect(unsupported.rejected[0]?.reason).toContain('5 MB');
    expect(unsupported.rejected[0]?.hint).toContain('info@kraftfahrer-mieten.com');
    expect(unsupported.rejected[0]?.hint).toContain('Maximale Kompatibilität');

    // Fall B: Konverter liefert kein echtes JPEG (z. B. falsche Bytes)
    const spoofed = await prepareUploadFiles([heicFile], {
      convertImageToJpeg: async () => new Blob([EXE_HEADER], { type: 'image/jpeg' }),
    });
    expect(spoofed.accepted).toHaveLength(0);
    expect(spoofed.rejected).toHaveLength(1);
  });

  it('verkleinert zu große Smartphone-Fotos (>5 MB) automatisch in JPG <=5 MB und fällt sauber zurück bei Fehler', async () => {
    const bigJpg = makeFile(makeOversizedBytes(JPEG_HEADER, MAX_FILE_SIZE + 512_000), 'gewerbe_kamera.jpg', 'image/jpeg');

    const okRes = await prepareUploadFiles([bigJpg], {
      convertImageToJpeg: async () => new Blob([JPEG_HEADER], { type: 'image/jpeg' }),
    });
    expect(okRes.rejected).toHaveLength(0);
    expect(okRes.accepted).toHaveLength(1);
    expect(okRes.accepted[0]?.file.type).toBe('image/jpeg');
    expect(okRes.accepted[0]?.file.size).toBeLessThanOrEqual(MAX_FILE_SIZE);
    expect(okRes.accepted[0]?.note).toContain('verkleinert');
    expect(validateFiles([okRes.accepted[0]!.file])).toEqual([]);

    const failRes = await prepareUploadFiles([bigJpg], {
      convertImageToJpeg: async () => null,
    });
    expect(failRes.accepted).toHaveLength(0);
    expect(failRes.rejected).toHaveLength(1);
    expect(failRes.rejected[0]?.reason).toContain('5 MB');
    expect(failRes.rejected[0]?.hint).toContain('info@kraftfahrer-mieten.com');
  });

  it('lehnt PDF > 5 MB, 0-Byte-Dateien und getarnte EXE/DOCX-Dateien zuverlässig mit E-Mail-Hinweis ab', async () => {
    const bigPdf = makeFile(makeOversizedBytes(PDF_HEADER, MAX_FILE_SIZE + 1024), 'scan_gross.pdf', 'application/pdf');
    const emptyFile = makeFile(new Uint8Array(0), 'leer.pdf', 'application/pdf');
    const fakePdf = makeFile(EXE_HEADER, 'gewerbeanmeldung.pdf', 'application/pdf');
    const docxAsJpg = makeFile(ZIP_HEADER, 'gewerbeanmeldung.jpg', 'image/jpeg');

    const res = await prepareUploadFiles([bigPdf, emptyFile, fakePdf, docxAsJpg]);
    expect(res.accepted).toHaveLength(0);
    expect(res.rejected).toHaveLength(4);
    for (const item of res.rejected) {
      expect(item.hint).toContain('info@kraftfahrer-mieten.com');
    }
    expect(res.rejected[0]?.reason).toContain('5 MB');
    expect(res.rejected[1]?.reason).toContain('leer');
    expect(res.rejected[2]?.reason).toContain('kein zulässiges Dateiformat');
    expect(res.rejected[3]?.reason).toContain('kein zulässiges Dateiformat');
  });

  it('behält gültige Dateien bei gemischter Auswahl und meldet ungültige separat', async () => {
    const goodPdf = makeFile(PDF_HEADER, 'Gewerbeanmeldung.pdf', 'application/pdf');
    const badZip = makeFile(ZIP_HEADER, 'anhang.zip', 'application/zip');
    const res = await prepareUploadFiles([goodPdf, badZip]);
    expect(res.accepted).toHaveLength(1);
    expect(res.accepted[0]?.file.name).toBe('Gewerbeanmeldung.pdf');
    expect(res.rejected).toHaveLength(1);
    expect(res.rejected[0]?.filename).toBe('anhang.zip');
  });

  it('normalisiert Dateiendungen und formatiert Dateigrößen lesbar auf Deutsch', () => {
    expect(ensureFileExtension('IMG_1234.HEIC', 'jpg')).toBe('IMG_1234.jpg');
    expect(ensureFileExtension('Gewerbe.2026', 'pdf')).toBe('Gewerbe.2026.pdf');
    expect(ensureFileExtension('', 'pdf')).toBe('dokument.pdf');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1,5 MB');
    expect(formatFileSize(MAX_FILE_SIZE + 1024)).toBe('5,1 MB');
  });
});