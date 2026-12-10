import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { LEISTUNGSBERICHT_BASE64, LEISTUNGSBERICHT_SHA256 } from './leistungsbericht-pdf.ts';
import { leistungsberichtAttachment } from './leistungsbericht.ts';

Deno.test('Leistungsbericht-Anhang ist ein vollständiges PDF mit dem hinterlegten Prüfwert', async () => {
  const bytes = Uint8Array.from(atob(LEISTUNGSBERICHT_BASE64), (c) => c.charCodeAt(0));
  assertEquals(new TextDecoder().decode(bytes.slice(0, 5)), '%PDF-');
  assert(bytes.length > 100_000);
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
  assertEquals(hash, LEISTUNGSBERICHT_SHA256);
  const a = leistungsberichtAttachment();
  assertEquals(a.filename, 'Fahrerexpress-Leistungsbericht.pdf');
  assertEquals(a.content, LEISTUNGSBERICHT_BASE64);
});
