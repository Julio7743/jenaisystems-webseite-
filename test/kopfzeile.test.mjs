// Kopfzeile: Text darf nie sichtbar mit Logo oder Knöpfen zusammenstoßen.
// Der erste Teil prüft die Regeln im Quelltext und läuft immer. Der zweite Teil fährt alle Seiten in einem echten Browser ab
// (sechs Breiten, kleine Scrollschritte, Abschnittsanfänge, Sprungmarken, offenes Menü, veränderliche Adressleiste).
// Er braucht Chromium und playwright-core (global, im npx-Speicher oder über PLAYWRIGHT_CORE) und wird sonst übersprungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const SEITEN = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html', 'ausprobieren.html', 'ki-mittelstand.html', 'impressum.html', 'datenschutz.html'];
const BREITEN = [[320, 640], [360, 740], [390, 844], [430, 932], [768, 1024], [1440, 900]];

test('Kopfzeile: oben Teil der Seite, danach fest und sofort deckend', () => {
  const css = readFileSync(join(site, 'style.css'), 'utf8'), js = readFileSync(join(site, 'welt.js'), 'utf8');
  assert.match(css, /\nheader\{position:absolute;/, 'ohne eigenen Grund darf die Kopfzeile nicht fest stehen');
  assert.match(css, /header\.fest,header:has\(#menu\.open\),html:not\(\.js\) header,\.legal-page header\{position:fixed\}/);
  assert.match(css, /header\.fest::before,header:has\(#menu\.open\)::before,html:not\(\.js\) header::before,\.legal-page header::before\{opacity:1\}/);
  assert.match(css, /header\.fest::before,header:has\(#menu\.open\)::before\{transition:none\}/);
  assert.match(js, /setze\('weg'\)/);
  assert.match(js, /:focus-visible/);
});

function browser() {
  const orte = [process.env.PLAYWRIGHT_CORE, 'playwright-core'], npx = join(homedir(), '.npm', '_npx');
  if (existsSync(npx)) for (const d of readdirSync(npx)) orte.push(join(npx, d, 'node_modules', 'playwright-core'));
  const req = createRequire(import.meta.url), exe = [process.env.CHROMIUM, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
  for (const o of orte) { try { if (o && exe) return { pw: req(o), exe }; } catch { /* nächster Ort */ } }
  return null;
}
const da = browser();

// Läuft im Browser: fährt die Seite ab und sammelt Zusammenstöße
async function abfahren() {
  const fehler = [], kopf = document.querySelector('header'), bild = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), warte = (ms) => new Promise((r) => setTimeout(r, ms));
  const texte = []; const lauf = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  while (lauf.nextNode()) { const n = lauf.currentNode; if (n.data.trim() && !n.parentElement.closest('script,style,template,[hidden],.nur-ton')) texte.push(n); }
  const zeilen = () => { const z = []; for (const n of texte) { const e = n.parentElement.getBoundingClientRect(); if (e.bottom < -20 || e.top > 160) continue; const s = n.parentElement; if (!s.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.bottom > 0 && b.top < 140) z.push([b, n.data.trim().slice(0, 30)]); } return z; };
  const deckend = () => { const c = getComputedStyle(kopf, '::before'); return getComputedStyle(kopf).position === 'fixed' && +c.opacity > 0.985; };
  const sichtbar = () => getComputedStyle(kopf).visibility !== 'hidden';
  const pruefe = (wo) => {
    if (!sichtbar() || deckend()) return;
    const teile = [...kopf.querySelectorAll('.brand,.nav-r>*,#menu a')].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.bottom > 0);
    for (const [b, t] of zeilen()) for (const k of teile) if (b.left < k.right - 1 && b.right > k.left + 1 && b.top < k.bottom - 1 && b.bottom > k.top + 1) return fehler.push(`${wo}: „${t}“ stößt an die Kopfzeile`);
  };
  const zu = async (y, wo) => { scrollTo({ top: y, behavior: 'instant' }); await bild(); pruefe(wo); };
  const max = () => document.documentElement.scrollHeight - innerHeight;

  for (const licht of ['', 'taghell']) {
    if (licht && !document.querySelector('.tageszeit')) continue;
    if (licht) document.documentElement.classList.add(licht);
    await zu(0, 'Anfang'); await warte(320); pruefe('Anfang');
    for (let y = 0; y <= 300; y += 6) await zu(y, `runter ${y}px${licht}`);
    await warte(300); if (document.documentElement.classList.contains('js') && max() > 400 && sichtbar()) fehler.push('Kopfzeile bleibt beim Runterscrollen stehen');
    for (let y = 300; y >= 0; y -= 6) await zu(y, `hoch ${y}px${licht}`);
    await warte(320); if (!sichtbar()) fehler.push('Kopfzeile fehlt am Seitenanfang');
    // Zittern im kritischen Bereich
    for (const y of [20, 45, 30, 70, 50, 90, 60, 110, 40, 25, 60, 10, 35, 0]) await zu(y, `hin und her ${y}px${licht}`);
    if (licht) document.documentElement.classList.remove(licht);
  }
  // Abschnittsanfänge, von oben und von unten
  const orte = [...document.querySelectorAll('main>*,main section,footer')].map((e) => e.getBoundingClientRect().top + scrollY);
  for (const o of orte) for (const d of [-70, -30, 0]) await zu(Math.max(0, o + d), `Abschnitt ${Math.round(o)}${d}`);
  await warte(20);
  for (const o of orte.reverse()) { await zu(o + 90, `Abschnitt hoch ${Math.round(o)}`); await zu(o, `Abschnitt hoch ${Math.round(o)}`); if (o > 100 && o + 90 < max() && !sichtbar()) { fehler.push('Kopfzeile kommt beim Hochscrollen nicht zurück'); break; } }
  // Sprungmarken: Die erste Zeile des Ziels liegt frei, auch wenn die Kopfzeile gerade eingeblendet ist
  document.documentElement.style.scrollBehavior = 'auto';
  for (const id of new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)))) {
    const z = id && document.getElementById(id); if (!z || !z.checkVisibility() || id === 'main') continue;
    for (const von of [0, max()]) {
      scrollTo({ top: von, behavior: 'instant' }); await bild(); z.scrollIntoView(); await bild(); await warte(20); pruefe(`Sprung #${id}`);
      const u = z.querySelector('h1,h2,h3'), r = u && u.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && u.getBoundingClientRect(), k = sichtbar() && getComputedStyle(kopf).position === 'fixed' ? kopf.offsetHeight : 0;
      if (r && r.top < k - 1 && scrollY < max() - 2) fehler.push(`Sprung #${id}: Überschrift bei ${Math.round(r.top)}px unter der Kopfzeile`);
    }
  }
  // Offenes Menü an verschiedenen Stellen
  const knopf = document.querySelector('.menu-btn');
  if (knopf && knopf.offsetWidth) for (const y of [0, 24, 48, 160]) {
    scrollTo({ top: 400, behavior: 'instant' }); await bild(); await zu(y, 'vor dem Menü'); await warte(20); knopf.click(); await bild(); pruefe(`Menü bei ${y}px`);
    if (!sichtbar() || !deckend()) fehler.push(`Menü bei ${y}px: Kopfzeile nicht deckend`);
    scrollTo({ top: y + 200, behavior: 'instant' }); await bild(); await warte(20); if (!sichtbar()) fehler.push('Kopfzeile verschwindet bei offenem Menü'); knopf.click(); await bild();
  }
  return fehler;
}

test('Kopfzeile im Browser: kein Zusammenstoß auf sechs Seiten und sechs Breiten', { skip: !da && 'Chromium oder playwright-core nicht gefunden', timeout: 240000 }, async () => {
  const ART = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif' };
  const server = createServer((q, a) => { const p = join(site, normalize(decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(site) || !existsSync(p) || !extname(p)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': ART[extname(p)] || 'application/octet-stream' }); a.end(readFileSync(p)); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}/`, b = await da.pw.chromium.launch({ executablePath: da.exe }), alle = [];
  try {
    const liste = SEITEN.flatMap((s) => BREITEN.map((m) => [s, m]));
    const arbeiter = async () => {
      for (let x; (x = liste.shift());) {
        const [seite, [w, h]] = x, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }), p = await c.newPage();
        // Nur die eigene Seite laden: keine fremden Adressen, keine schweren Bilder
        await p.route('**/*', (r) => { const u = r.request().url(); return !u.startsWith(basis) || /\.avif/.test(u) ? r.abort() : r.continue(); });
        await p.goto(basis + seite); await p.waitForTimeout(250);
        alle.push(...(await p.evaluate(abfahren)).map((f) => `${seite} ${w}px ${f}`));
        // Adressleiste klappt ein und aus, während Text unter der Kopfzeile liegt
        if (w < 800) for (const [y, hoehe] of [[30, h - 90], [60, h], [140, h - 90], [30, h]]) {
          await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.setViewportSize({ width: w, height: hoehe }); await p.waitForTimeout(40);
          const zustand = await p.evaluate(() => { const k = document.querySelector('header'), s = getComputedStyle(k); return { sichtbar: s.visibility !== 'hidden', fest: s.position === 'fixed', grund: +getComputedStyle(k, '::before').opacity }; });
          if (zustand.sichtbar && zustand.fest && zustand.grund < 0.985) alle.push(`${seite} ${w}px Adressleiste bei ${y}px: feste Kopfzeile ohne Grund`);
        }
        await c.close();
      }
    };
    await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(arbeiter));
  } finally { await b.close(); server.close(); }
  assert.deepEqual([...new Set(alle)].slice(0, 25), []);
});
