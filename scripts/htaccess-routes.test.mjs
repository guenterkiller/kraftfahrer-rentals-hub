import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readRoutes } from './prerender-utils.mjs';

// Statische Prüfung der Apache-Regeln gegen die Routen der Anwendung:
// jede Route ist vorgerendert, per 301 weitergeleitet oder ausdrücklich als Anwendungsroute zugelassen;
// alles andere endet mit Status 404. Die Regeln selbst wurden zusätzlich gegen einen echten Apache geprüft.
const htaccess = readFileSync(new URL('../public/.htaccess', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const prerendered = new Set(readRoutes(new URL('../public/sitemap.xml', import.meta.url)));
const DOMAIN = 'https://www.kraftfahrer-mieten.com';

const rules = htaccess.split('\n').filter((line) => line.startsWith('RewriteRule '));
const redirects = rules
  // nur die Alias-Regeln (Muster mit optionalem Schrägstrich am Ende), nicht die bedingten Host-/Altseitenregeln
  .map((line) => line.match(/^RewriteRule (\^\S+\/\?\$) (\S+) \[R=301,L\]$/))
  .filter(Boolean)
  .map(([, pattern, target]) => ({ pattern: new RegExp(pattern), target }));
const spaRule = rules.find((line) => line.endsWith(' /index.html [L]'));
const spa = new RegExp(spaRule.split(' ')[1]);

const routes = [...app.matchAll(/^\s*(\{import\.meta\.env\.DEV && )?<Route path="([^"]+)" element=\{(<Navigate to="([^"]+)")?/gm)]
  .map(([, dev, path, , target]) => ({ dev: Boolean(dev), path, target }))
  .filter((route) => route.path !== '*');

test('Routen der Anwendung werden vollständig erkannt', () => {
  assert.ok(routes.length >= 45, `nur ${routes.length} Routen gelesen`);
  assert.equal(routes.length, (app.match(/<Route path="/g) || []).length - 1);
});

test('Alias-Adressen leiten serverseitig per 301 auf dieselbe kanonische Seite wie die Anwendung', () => {
  const aliases = routes.filter((route) => route.target);
  assert.equal(aliases.length, 6);
  for (const { path, target } of aliases) {
    const hit = redirects.find((rule) => rule.pattern.test(path.slice(1)));
    assert.ok(hit, `${path} ohne 301`);
    assert.equal(hit.target, DOMAIN + target, path);
    assert.ok(prerendered.has(target), `${target} ist keine vorgerenderte Seite`);
    assert.ok(!prerendered.has(path), `${path} darf nicht in der Sitemap stehen`);
    assert.ok(hit.pattern.test(path.slice(1) + '/'), `${path}/`);
  }
});

test('jede übrige Route ist vorgerendert oder als Anwendungsroute zugelassen', () => {
  for (const { path, target, dev } of routes) {
    if (target || dev) continue;
    const zugelassen = spa.test(path.slice(1));
    assert.ok(prerendered.has(path) !== zugelassen, `${path}: vorgerendert=${prerendered.has(path)}, zugelassen=${zugelassen}`);
  }
  // keine zugelassene Adresse ohne Route in der Anwendung
  for (const name of spaRule.match(/\^\(([^)]+)\)/)[1].split('|')) {
    assert.ok(routes.some((route) => route.path === '/' + name), `/${name} ist keine Route`);
  }
});

test('unbekannte Adressen enden mit Status 404 und zeigen die Fehlerseite der Anwendung', () => {
  const lines = htaccess.trimEnd().split('\n');
  assert.equal(lines.at(-1), 'RewriteRule ^ - [R=404,L]');
  assert.equal(lines.at(-2), 'ErrorDocument 404 /index.html');
  assert.ok(!/RewriteRule \. \/index\.html/.test(htaccess), 'pauschaler Rückfall auf index.html ist noch vorhanden');
  for (const unknown of ['gibt-es-nicht', 'lkw-ueberfuehrung/unterseite', 'admin/unbekannt', 'fahrer-buchen-2']) {
    assert.ok(!spa.test(unknown) && !redirects.some((rule) => rule.pattern.test(unknown)), unknown);
  }
});

test('Dateien, Assets und vorgerenderte Seiten werden vor der 404-Regel beendet', () => {
  const index = (needle) => { const i = htaccess.indexOf(needle); assert.ok(i >= 0, needle); return i; };
  const end = index('RewriteRule ^ - [R=404,L]');
  for (const needle of [
    'RewriteRule ^([a-z0-9-]+)$ prerender/$1.html [END]',
    'RewriteRule ^(assets|uploads|lovable-uploads|hero|styles)/ - [END]',
    'RewriteCond %{REQUEST_FILENAME} -f [OR]',
    'RewriteRule ^index\\.html$ - [L]',
    spaRule,
  ]) assert.ok(index(needle) < end, needle);
  assert.equal(htaccess, readFileSync(new URL('../public/htaccess-ionos', import.meta.url), 'utf8'));
});
