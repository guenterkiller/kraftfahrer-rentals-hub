import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { normalizeAvailability } from '../../../supabase/functions/fahrerwerden/availability';
import { serializeAvailability, displayAvailability } from '../driverRegistration';
import { DRIVER_DOCS_BUCKET, ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '../../../supabase/functions/_shared/storage-config';
import { prepareUploadFiles } from '../../utils/fileValidation';

// Execute the actual production handler; every external import is replaced.
// An unexpected import fails closed, so these tests cannot send mail or reach Supabase.
function fixture() {
  const writes: { table: string; value: any }[] = [];
  const uploads: { bucket: string; path: string; type: string; size: number }[] = [];
  const mails: any[] = [];
  const db = {
    storage: {
      from(bucket: string) {
        return {
          async upload(path: string, file: File) {
            uploads.push({ bucket, path, type: file.type, size: file.size });
            return { data: { path }, error: null };
          },
        };
      },
    },
    from(table: string) {
      return {
        select() { return { eq() { return { maybeSingle: async () => ({ data: null, error: null }) }; } }; },
        insert(value: any) {
          writes.push({ table, value });
          return {
            select: async () => ({ data: [{ ...value[0], id: 'isolated-driver' }], error: null }),
            then(resolve: (value: any) => void) { return Promise.resolve({ error: null }).then(resolve); },
          };
        },
      };
    },
  };
  const exports: Record<string, any> = {};
  let handler: ((req: Request) => Promise<Response>) | undefined;
  const requireMock = (id: string): any => {
    if (id === 'https://deno.land/std@0.190.0/http/server.ts') return { serve: (fn: (req: Request) => Promise<Response>) => { handler = fn; } };
    if (id === './availability.ts') return { normalizeAvailability };
    if (id === 'https://esm.sh/@supabase/supabase-js@2') return { createClient: () => db };
    if (id === 'npm:resend@2.0.0') return { Resend: class { emails = { send: async (mail: any) => { mails.push(mail); return { data: { id: 'mock-only' } }; } }; } };
    if (id === 'npm:@react-email/components@0.0.22') return { renderAsync: async () => '<p>isolated renderer</p>' };
    if (id === 'npm:react@18.3.1') return { default: { createElement: () => ({}) } };
    if (id.endsWith('/driver-registration-confirmation.tsx')) return { DriverRegistrationConfirmation: () => null };
    if (id.endsWith('/admin-driver-notification.tsx')) return { AdminDriverNotification: () => null };
    if (id.endsWith('/storage-config.ts')) return { DRIVER_DOCS_BUCKET, ALLOWED_MIME_TYPES, MAX_FILE_SIZE };
    if (id.endsWith('/terms-version.ts')) return { TERMS_VERSION_DRIVER: 'unchanged-mock-version' };
    throw new Error(`Unexpected external import: ${id}`);
  };
  const source = readFileSync('supabase/functions/fahrerwerden/index.ts', 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  runInNewContext(code, {
    exports, require: requireMock, Request, Response, FormData, File, URL, Date,
    console: { log() {}, warn() {}, error() {} },
    Deno: { env: { get: (name: string) => name === 'MAIL_FROM' ? 'info@kraftfahrer-mieten.com' : 'mock-not-a-secret' } },
  });
  if (!handler) throw new Error('Production handler was not registered by serve');
  return { handler, writes, uploads, mails };
}

const base = { name: 'TEST Fahrer', email: 'test@example.invalid', phone: '000', strasse: 'Testweg', hausnummer: '1', plz: '00000', ort: 'Testort', land: 'Deutschland' };
function request(availability: string | undefined, kind: 'json' | 'multipart' | 'fallback') {
  const data = { ...base, ...(availability === undefined ? {} : { availability }) };
  if (kind === 'json') return new Request('http://isolated.invalid/fahrerwerden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => form.append(key, value));
  if (kind === 'fallback') {
    return new Request('http://isolated.invalid/fahrerwerden', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data) });
  }
  return new Request('http://isolated.invalid/fahrerwerden', { method: 'POST', body: form });
}

afterEach(() => vi.useRealTimers());
describe('Produktive Registrierung: echter Handler mit isolierter Speicherung', () => {
  it.each(['json', 'multipart', 'fallback'] as const)('alle drei Werte werden über %s gespeichert und wieder angezeigt', async kind => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-26T12:00:00Z'));
    for (const [choice, date, label] of [['sofort', '', 'Ab sofort'], ['absprache', '', 'Nach Absprache'], ['ab_datum', '2026-12-01', 'Ab 01.12.2026']]) {
      const f = fixture();
      const stored = serializeAvailability(choice, date);
      const response = await f.handler(request(stored ?? undefined, kind));
      expect(response.status).toBe(200);
      expect((await response.json()).success).toBe(true);
      const profile = f.writes.find(write => write.table === 'fahrer_profile')?.value[0];
      expect(profile.verfuegbarkeit).toBe(stored);
      expect(displayAvailability(profile.verfuegbarkeit)).toBe(label);
      expect(profile.status).toBe('pending');
      expect(profile.vorname).toBe('TEST');
      expect(profile.strasse).toBe('Testweg');
      expect(profile.agb_version).toBe('unchanged-mock-version');
      expect(f.writes.some(write => write.table === 'driver_contract_decisions')).toBe(false);
      expect(f.mails).toHaveLength(2); // Existing notifications only, entirely mocked.
    }
  });
  it.each(['ab_datum:', 'ab_datum:2026-11-25', 'ab_datum:2027-02-29', 'unbekannt'])('ungültig %s: 400 vor jedem Schreib-/Versandzugriff', async value => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-26T12:00:00Z'));
    const f = fixture();
    const response = await f.handler(request(value, 'multipart'));
    expect(response.status).toBe(400);
    expect(f.writes).toHaveLength(0);
    expect(f.mails).toHaveLength(0);
  });
  it.each(['json', 'multipart', 'fallback'] as const)('alte Anmeldung ohne neues Feld bleibt über %s zulässig', async kind => {
    const f = fixture();
    expect((await f.handler(request(undefined, kind))).status).toBe(200);
    expect(f.writes.find(write => write.table === 'fahrer_profile')?.value[0].verfuegbarkeit).toBeNull();
  });

  it('vorbereitete mobile Uploads (Android-PDF ohne MIME, HEIC->JPG, PNG, JPG) passieren checkUpload im produktiven Handler', async () => {
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const pdfBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n');
    const heicBytes = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]);

    const prepared = await prepareUploadFiles(
      [
        new File([pdfBytes], 'gewerbeanmeldung_android', { type: '' }),
        new File([heicBytes], 'IMG_Gewerbe.HEIC', { type: 'image/heic' }),
        new File([jpegBytes], 'fuehrerschein.JPG', { type: 'image/jpg' }),
        new File([pngBytes], 'fahrerkarte', { type: '' }),
      ],
      { convertImageToJpeg: async () => new Blob([jpegBytes], { type: 'image/jpeg' }) }
    );
    expect(prepared.rejected).toHaveLength(0);
    expect(prepared.accepted).toHaveLength(4);

    const form = new FormData();
    Object.entries(base).forEach(([k, v]) => form.append(k, v));
    form.append('gewerbeanmeldung', prepared.accepted[0]!.file, prepared.accepted[0]!.file.name);
    form.append('gewerbeanmeldung', prepared.accepted[1]!.file, prepared.accepted[1]!.file.name);
    form.append('fuehrerschein', prepared.accepted[2]!.file, prepared.accepted[2]!.file.name);
    form.append('fahrerkarte', prepared.accepted[3]!.file, prepared.accepted[3]!.file.name);

    const f = fixture();
    const response = await f.handler(new Request('http://isolated.invalid/fahrerwerden', { method: 'POST', body: form }));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.rejectedFiles).toEqual([]);
    expect(f.uploads).toHaveLength(4);
    expect(f.uploads.map(u => u.type)).toEqual(['image/jpeg', 'image/png', 'application/pdf', 'image/jpeg']);
    const docRows = f.writes.find(w => w.table === 'fahrer_dokumente')?.value ?? [];
    expect(docRows).toHaveLength(4);
    expect(docRows.some((d: any) => d.type === 'gewerbeanmeldung' && d.filename === 'gewerbeanmeldung_android.pdf')).toBe(true);
    expect(docRows.some((d: any) => d.type === 'gewerbeanmeldung' && d.filename === 'IMG_Gewerbe.jpg')).toBe(true);
  });

  it('rohes HEIC direkt am Server bleibt weiterhin serverseitig gesperrt (keine MIME-Aufweichung)', async () => {
    const heicBytes = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]);
    const form = new FormData();
    Object.entries(base).forEach(([k, v]) => form.append(k, v));
    form.append('gewerbeanmeldung', new File([heicBytes], 'IMG_001.HEIC', { type: 'image/heic' }));

    const f = fixture();
    const response = await f.handler(new Request('http://isolated.invalid/fahrerwerden', { method: 'POST', body: form }));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(f.uploads).toHaveLength(0);
    expect(json.rejectedFiles).toHaveLength(1);
    expect(json.rejectedFiles[0].field).toBe('gewerbeanmeldung');
  });
});