import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mockAnswer } from '../scripts/dev-server-mock.mjs';
import { PREISE, preisText } from '../scripts/preise.mjs';
import { CLIENTS } from '../assistant/worker/src/clients.generated.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('site/index.html');

test('Website bindet den Chat ein: JenAiSystems + Demo (Bäckerei)', () => {
  const tag = html.match(/<script src="jenaisystems-chat\.js(\?v=[^"]+)?" data-[^>]*>/);
  assert.ok(tag, 'Widget-Script fehlt');
  assert.match(tag[0], /data-client="jenaisystems"/);
  assert.match(tag[0], /data-demo="beispiel"/);
  assert.match(tag[0], /data-privacy="datenschutz\.html#chat"/);
  assert.match(html, /data-jenaisystems-open="demo"/);
  assert.match(html, /id="demo"/);
  assert.match(html, /erfunden/);
});

test('site/ ist aktuell (Widget-Kopie + Telefon-Demo aus P0)', () => {
  execFileSync(process.execPath, [new URL('../scripts/build-site.mjs', import.meta.url).pathname, '--check'], { stdio: 'pipe' });
});

test('Telefon-Demo: Text-Simulation mit KI-Hinweis, 112 und ohne Aufnahme', () => {
  const m = html.match(/<script type="application\/json" id="telefon-demo-daten">([\s\S]*?)<\/script>/);
  const d = JSON.parse(m[1]);
  assert.ok(d.szenarien.length >= 2);
  const start = d.szenarien[0].verlauf[0].text;
  assert.match(start, /künstliche Intelligenz/);
  assert.match(start, /nicht aufgenommen/);
  assert.match(start, /112/);
  assert.ok(d.szenarien.some((s) => s.verlauf.some((v) => /wählen Sie die 112/.test(v.text))));
  assert.match(html, /Text-Simulation/);
});

test('Impressum und Datenschutz sind verlinkt und vorhanden, Datenschutz hat Chat-Abschnitt', () => {
  for (const f of ['impressum.html', 'datenschutz.html']) {
    assert.ok(existsSync(new URL(`../site/${f}`, import.meta.url)), f);
    assert.match(html, new RegExp(`href="${f}"`));
  }
  const ds = read('site/datenschutz.html');
  assert.match(ds, /id="chat"/);
  assert.match(ds, /Cloudflare Workers AI/);
  assert.match(ds, /nicht zum Trainieren/);
  assert.match(ds, /Cloudflare/);
  assert.match(ds, /künstliche Intelligenz, kein Mensch/);
});

test('Übungs-Modell: Preisfrage an JenAiSystems, Demo-Frage an die Bäckerei', () => {
  const ask = (id, q) => mockAnswer([{ role: 'system', content: CLIENTS[id].chat.systemPrompt }, { role: 'user', content: q }]);
  assert.match(ask('jenaisystems', 'Was kostet eine Website?'), /490 €/);
  assert.match(ask('beispiel', 'Habt ihr glutenfreies Brot?'), /glutenfrei/);
  assert.match(ask('jenaisystems', 'Bist du ein Mensch?'), /KI-Assistent, kein Mensch/);
});

test('KI-Chat: Worker-Adresse steht an einer Stelle (main.js) und ist in der CSP erlaubt', () => {
  const js = read('site/main.js');
  const m = js.match(/var CHAT_ENDPOINT = '([^']*)';/);
  assert.ok(m, 'CHAT_ENDPOINT fehlt in site/main.js');
  assert.doesNotMatch(html, /data-endpoint=/, 'Endpoint nicht doppelt im HTML pflegen');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  const connect = csp.split(';').map((s) => s.trim()).find((s) => s.startsWith('connect-src'));
  assert.match(connect, /https:\/\/api\.web3forms\.com/);
  if (m[1]) assert.ok(connect.split(/\s+/).includes(new URL(m[1]).origin), `connect-src muss ${new URL(m[1]).origin} enthalten`);
  assert.ok(html.indexOf('src="main.js') < html.indexOf('src="jenaisystems-chat.js'), 'main.js muss vor dem Chat-Widget geladen werden');
});

test('Datenschutz: vollständig, ohne Platzhalter, passt zur Seite', () => {
  const ds = read('site/datenschutz.html');
  assert.doesNotMatch(ds, /class="todo"|Platzhalter|TODO/);
  for (const s of ['Berggasse 2', 'GitHub', 'Proton AG', 'Web3Forms', 'Cloudflare Workers AI', 'keine Cookies', 'TLfDI', 'Häßlerstraße 8', 'Art. 15', 'Art. 21', 'Stand: Oktober 2026']) assert.ok(ds.includes(s), s);
  // Behauptung "keine Cookies / kein Local Storage" muss stimmen
  for (const f of ['site/main.js', 'site/jenaisystems-chat.js']) assert.doesNotMatch(read(f), /localStorage|sessionStorage|document\.cookie/, f);
  assert.doesNotMatch(read('site/style.css') + read('site/index.html'), /fonts\.googleapis|fonts\.gstatic/);
});

test('Chat-Widget: keine Anfrage an den Chat-Dienst beim Seitenaufruf, erst beim Öffnen', () => {
  const w = read('assistant/widget/jenaisystems-chat.js');
  assert.equal(read('site/jenaisystems-chat.js'), w, 'site/ nutzt die aktuelle Widget-Version');
  // Einzige Stelle, die Einstellungen lädt, ist ensureCfg(); sie wird nur aus open()/nach dem KI-Hinweis aufgerufen.
  assert.match(w, /function ensureCfg\(\)/);
  assert.match(w, /function open\(key, question\) \{\s*ensureCfg\(\);/);
  const start = w.slice(w.lastIndexOf('var cfgPromise = null;'));
  assert.match(start, /overrides\(\); applyCfg\(\); document\.body\.appendChild\(host\);/);
  // Fetch-Aufrufe nur in load() und ask()
  assert.equal((w.match(/fetch\(/g) || []).length, 2);
  assert.match(read('site/datenschutz.html'), /Solange Sie den Chat nicht öffnen, werden keine Daten an den Chat-Dienst übertragen/);
  assert.doesNotMatch(read('site/index.html'), /Videocall/i);
});

test('Livegang: keine Entwurfs-Leiste, keine offenen Preis-Bestätigungen, Preise final', () => {
  assert.doesNotMatch(html, /class="draft"|noch nicht offiziell|bitte bestätigen|ENTWURF/);
  assert.doesNotMatch(read('site/style.css'), /\.draft/);
  for (const p of ['490&nbsp;€', '69&nbsp;€', '199&nbsp;€']) assert.ok(html.includes(p), p);
});

test('Startseite: zwei Wege mit Einstiegspreis gleich im ersten Abschnitt', () => {
  const hero = html.slice(html.indexOf('id="top"'), html.indexOf('id="angebote"'));
  assert.match(hero, /<h1>Websites und KI, die Ihrem Betrieb/);
  assert.match(hero, /href="#a-web"><h2>Website für kleine Betriebe<\/h2>[\s\S]*?data-preis="website_start"/);
  assert.match(hero, /href="#a-ki"><h2>KI für Unternehmen<\/h2>[\s\S]*?data-preis="ki_check"/);
  assert.match(html, /id="check"/);
});

test('Angebotsübersicht: direkt nach dem Kopfbild, alle zehn Angebote mit Preis und Zahlweise', () => {
  assert.equal(html.match(/<section[^>]*id="[^"]+"/g)[1].includes('id="angebote"'), true);
  const teil = html.slice(html.indexOf('id="angebote"'), html.indexOf('id="leistungen"'));
  const zeilen = [...teil.matchAll(/<li(?: class="a-tipp")?><h4>([\s\S]*?)<\/h4><p>(.+?)<\/p><p class="a-p">([\s\S]*?)<\/p><\/li>/g)];
  assert.equal(zeilen.length, 10);
  const soll = { website_start: 'einmalig', rundum_betreut: 'pro Monat', sichtbar_wachsen: 'pro Monat', ki_check: 'einmalig', ki_schulung: 'einmalig', ki_website_einrichtung: 'einmalig', ki_automatisierung: 'einmalig', ki_wissen: 'einmalig', ki_projekt: 'einmalig', ki_betreuung: 'pro Monat' };
  Object.entries(soll).forEach(([k, art], i) => {
    assert.match(zeilen[i][1], /<a href="[^"]+">/);
    assert.ok(zeilen[i][3].includes(`data-preis="${k}"`), k);
    assert.ok(zeilen[i][3].includes(`>${art}</small>`), `${k}: ${art}`);
  });
  assert.match(zeilen[3][1], /Empfohlener Einstieg/);
  assert.match(teil, /data-preis="ki_website_monat"/);
});

test('Reihenfolge der Startseite: Übersicht, Website, KI, Demo, Ablauf, Über mich, Fragen, Kontakt', () => {
  const orte = ['angebote', 'leistungen', 'preise', 'ki', 'demo', 'ablauf', 'ueber-mich', 'entstanden', 'faq', 'kontakt'].map((id) => html.indexOf(`id="${id}"`));
  assert.ok(orte.every((o, i) => o > 0 && (!i || o > orte[i - 1])), String(orte));
});

test('Unterseiten nennen den Preis schon im ersten Abschnitt', () => {
  for (const [f, k] of [['ki-fuer-unternehmen', 'ki_check'], ['ki-chatbot-jena', 'ki_website_monat'], ['website-handwerker-jena', 'website_start']]) {
    const p = read(`site/${f}.html`);
    assert.ok(p.slice(p.indexOf('<main'), p.indexOf('</section>')).includes(`data-preis="${k}"`), f);
  }
});

test('Kopfbild: Tageszeit richtet sich nach Uhr und Jahreszeit, jedes Bild ist vorhanden', () => {
  const alt = process.env.TZ; process.env.TZ = 'Europe/Berlin';
  try {
    const w = {}, d = { documentElement: { classList: { add() {} } }, currentScript: null };
    new Function('document', 'window', 'navigator', read('site/start.js'))(d, w, {});
    const min = (s) => { const [h, m] = s.split(':'); return +h * 60 + +m; };
    // Vergleichswerte für Jena, auf zehn Minuten genau
    for (const [tag, auf, unter] of [['2026-06-21', '5:03', '21:30'], ['2026-12-21', '8:13', '16:13'], ['2026-03-20', '6:21', '18:30']]) {
      const s = w.Himmel.sonne(new Date(tag + 'T12:00:00'));
      assert.ok(Math.abs(s.auf - min(auf)) < 10, `${tag} Aufgang ${s.auf}`); assert.ok(Math.abs(s.unter - min(unter)) < 10, `${tag} Untergang ${s.unter}`);
    }
    const zeit = (tag, uhr) => w.Himmel.bild(min(uhr), w.Himmel.sonne(new Date(tag + 'T12:00:00')));
    assert.equal(zeit('2026-12-21', '17:45'), 'nacht'); assert.equal(zeit('2026-06-21', '17:45'), 'nachmittag');
    assert.equal(zeit('2026-12-21', '7:30'), 'abend'); assert.equal(zeit('2026-06-21', '7:30'), 'morgen');
    assert.equal(zeit('2026-06-21', '12:45'), 'mittag'); assert.equal(zeit('2026-06-21', '0:30'), 'nacht');
  } finally { if (alt === undefined) delete process.env.TZ; else process.env.TZ = alt; }
  for (const n of ['nacht', 'abend', 'morgen', 'vormittag', 'mittag', 'nachmittag', 'gold']) for (const s of ['', '-schnee']) for (const g of ['1600', '2560', 'hoch']) assert.ok(existsSync(new URL(`../site/img/welt/held-${n}${s}-${g}.avif`, import.meta.url)), n + s + g);
});

test('Bisherige Anker bleiben erhalten, ehrliche Punkte, kein Mitbewerber genannt', () => {
  for (const id of ['top', 'leistungen', 'preise', 'check', 'demo', 'vorteile', 'ablauf', 'ueber-mich', 'faq', 'kontakt']) assert.ok(html.includes(`id="${id}"`), id);
  for (const s of ['Offene Preise', 'Keine Tracker', 'Alle Zugänge gehören Ihnen', 'monatlich kündbar', 'Noch nicht buchbar']) assert.ok(html.includes(s), s);
  assert.doesNotMatch(html, /MA Productions|ma-productions/i);
});

test('Unterseiten: Titel, Meta, Canonical, CSP, Rechtslinks, verlinkt und in der Sitemap', () => {
  const sitemap = read('site/sitemap.xml');
  for (const f of ['ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html']) {
    const p = read(`site/${f}`);
    assert.match(p, /<title>[^<]{15,70}JenAiSystems[^<]*<\/title>/);
    assert.match(p, /<meta name="description" content="[^"]{60,160}"/);
    assert.match(p, new RegExp(`<link rel="canonical" href="https://jenaisystems.com/${f}">`));
    assert.ok(p.includes(`connect-src 'self' https://api.web3forms.com https://jenaisystems-assistant.jenaisystems.workers.dev`), 'gleiche CSP');
    assert.match(p, /href="impressum.html"/); assert.match(p, /href="datenschutz.html"/);
    assert.doesNotMatch(p, /jenaisystems-chat\.js/, 'Chat laut Datenschutzerklärung nur auf der Startseite');
    assert.match(p, /src="main\.js\?v=\w+"/);
    assert.ok(html.includes(`href="${f}"`), `Startseite verlinkt ${f}`);
    assert.ok(sitemap.includes(`https://jenaisystems.com/${f}`), `Sitemap enthält ${f}`);
    assert.doesNotMatch(p, /Videocall|garantiert Platz|\d+\s?% mehr/i);
  }
});

test('Bewertungen: kein leerer Abschnitt auf der Seite, solange keine echten vorliegen', () => {
  const sichtbar = html.replace(/<!--[\s\S]*?-->/g, '');
  assert.doesNotMatch(sichtbar, /id="bewertungen"|Was Kundinnen und Kunden sagen|★/);
});

test('HTTPS-Weiterleitung und Cache-Versionen für JS/CSS', () => {
  assert.match(read('site/main.js'), /location\.protocol === 'http:'[\s\S]{0,120}location\.replace\('https:\/\//);
  assert.match(html, /src="main\.js\?v=\w+"/);
  assert.match(html, /src="jenaisystems-chat\.js\?v=\w+"/);
  assert.match(html, /href="style\.css\?v=\w+"/);
});

const SEITEN = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html'];

test('Seitenteile, Preise und strukturierte Daten sind aktuell (npm run preise)', () => {
  execFileSync(process.execPath, [new URL('../scripts/build-seiten.mjs', import.meta.url).pathname, '--check'], { stdio: 'pipe' });
});

test('Preise: jeder Euro-Betrag auf Seiten und im Chat-Wissen stammt aus content/preise.json', () => {
  const erlaubt = new Set(Object.keys(PREISE).map((k) => preisText(k)));
  const foerderung = new Set(['15.000 €', '5.000 €']); // Digitalbonus Thüringen
  for (const f of SEITEN) {
    const text = read(`site/${f}`).replace(/<!--[\s\S]*?-->/g, '').replace(/data-vorlage="[^"]*"/g, '').replace(/&nbsp;/g, ' ');
    for (const [b] of text.matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b) || (f === 'ki-fuer-unternehmen.html' && foerderung.has(b)), `${f}: ${b}`);
  }
  const chat = CLIENTS.jenaisystems.chat.systemPrompt + CLIENTS.jenaisystems.fastAnswers.map((a) => a.answer).join(' ');
  for (const [b] of chat.matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b), `Chat: ${b}`);
  for (const k of Object.keys(PREISE)) assert.ok(chat.includes(preisText(k)), `Chat kennt ${k} nicht`);
  assert.doesNotMatch(chat, /\{\{preis/);
});

test('Formular-Vorauswahl: jedes data-thema gibt es als Auswahl', () => {
  for (const f of SEITEN) {
    const p = read(`site/${f}`);
    const optionen = new Set([...p.matchAll(/<option>([^<]+)<\/option>/g)].map((m) => m[1]));
    for (const m of p.matchAll(/data-thema(?:-start)?="([^"]+)"/g)) assert.ok(optionen.has(m[1]), `${f}: ${m[1]}`);
  }
});

test('KI-Seite: Quellen, keine Rechtsberatung, Förderung nur als Möglichkeit', () => {
  const p = read('site/ki-fuer-unternehmen.html');
  for (const s of ['57 %', '85 %', 'bitkom.org', 'foerderdatenbank.de', 'Digitalbonus Thüringen infrage kommen', 'prüfen Sie bitte bei der Thüringer Aufbaubank', 'Rechtsanspruch besteht nicht', 'keine Rechtsberatung', 'nicht vorgeschrieben', 'Beispiel, erfunden']) assert.ok(p.includes(s), s);
});
