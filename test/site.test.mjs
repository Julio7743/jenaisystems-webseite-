import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mockAnswer } from '../scripts/dev-server-mock.mjs';
import { PREISE, preisText } from '../scripts/preise.mjs';
import { CLIENTS } from '../assistant/worker/src/clients.generated.js';
import { findFastAnswer } from '../assistant/worker/src/sparen.js';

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
  assert.match(ask('jenaisystems', 'Was kostet eine Website?'), /1\.090 €[\s\S]*1\.290 €/);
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
  for (const p of ['1.090&nbsp;€', '1.290&nbsp;€', '299&nbsp;€', '149&nbsp;€', '479&nbsp;€', '499&nbsp;€', '1.490&nbsp;€', '559&nbsp;€', '890&nbsp;€']) assert.ok(html.includes(p), p);
});

test('Startseite: drei Wege mit kostenlosem Schritt gleich im ersten Abschnitt, dort ohne Preis', () => {
  const hero = html.slice(html.indexOf('id="top"'), html.indexOf('id="angebote"'));
  for (const [k, ziel] of [['w-web', '#leistungen'], ['w-chat', '#demo'], ['w-ki', '#entlastung']]) assert.match(hero, new RegExp(`class="weg ${k}"[^>]*href="${ziel}"`), k);
  assert.match(hero, /Kostenloser<\/b> Website-Check[\s\S]*Kostenlose<\/b> Demo[\s\S]*Kostenloses<\/b> Erstgespräch/);
  assert.doesNotMatch(hero, /data-preis|€/);
});

test('Namen: „Check“ steht nur noch im kostenlosen Website-Check, der frühere KI-Check heißt KI-Potenzialanalyse', () => {
  for (const f of ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html', 'kuppel.js']) {
    const t = read(`site/${f}`).replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?b>/g, '');
    assert.doesNotMatch(t, /KI(-|&#8209;)Check/, f);
    for (const m of t.replace('Erstgespräch, Website-Check und Demo sind kostenlos.', '').matchAll(/.{0,16}Website-Check/g)) assert.match(m[0], /[Kk]ostenlose[rn]? Website-Check/, `${f}: ${m[0]}`);
  }
  for (const [f, id] of [['index.html', 'k-check-angebot'], ['ki-fuer-unternehmen.html', 'ki-check']]) assert.match(read(`site/${f}`), new RegExp(`id="ki-potenzialanalyse"[\\s\\S]{0,60}id="${id}"`), 'alte Sprungadresse');
  for (const k of ['Was ist der KI-Check?', 'Was kostet der KI-Check?', 'Was ist die KI-Potenzialanalyse?', 'Was kostet eine KI-Potenzialanalyse?']) assert.match(findFastAnswer(CLIENTS.jenaisystems, [{ role: 'user', content: k }])?.reply || '', /KI-Potenzialanalyse[\s\S]*559 €/, k);
  for (const k of ['Was kostet der Website-Check?', 'Was kostet der Check?']) assert.match(findFastAnswer(CLIENTS.jenaisystems, [{ role: 'user', content: k }])?.reply || '', /kostenlose Website-Check kostet nichts/, k);
});

test('Bisherige Anker bleiben erhalten, ehrliche Punkte, kein Mitbewerber genannt', () => {
  for (const id of ['top', 'leistungen', 'preise', 'check', 'demo', 'vorteile', 'ablauf', 'ueber-mich', 'faq', 'kontakt']) assert.ok(html.includes(`id="${id}"`), id);
  for (const s of ['Festpreis vor dem Start', 'Keine Tracker', 'Alle Zugänge gehören Ihnen', 'monatlich kündbar', 'Noch nicht buchbar']) assert.ok(html.includes(s), s);
  assert.doesNotMatch(html, /MA Productions|ma-productions/i);
});

test('Unterseiten: Titel, Meta, Canonical, CSP, Rechtslinks, verlinkt und in der Sitemap', () => {
  const sitemap = read('site/sitemap.xml');
  for (const f of ['ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html']) {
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

const SEITEN = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html', 'ausprobieren.html', 'ki-mittelstand.html'];

test('Seitenteile, Preise und strukturierte Daten sind aktuell (npm run preise)', () => {
  execFileSync(process.execPath, [new URL('../scripts/build-seiten.mjs', import.meta.url).pathname, '--check'], { stdio: 'pipe' });
});

test('Preise: jeder Euro-Betrag auf Seiten und im Chat-Wissen stammt aus content/preise.json', () => {
  const erlaubt = new Set(Object.keys(PREISE).map((k) => preisText(k)));
  const formatiert = (n) => `${new Intl.NumberFormat('de-DE').format(n)} €`;
  for (const [a, b] of [['betreuung_basis_start', 'betreuung_basis_monat'], ['rundum_betreut_start', 'rundum_betreut'], ['sichtbar_wachsen_start', 'sichtbar_wachsen'], ['ki_website_einrichtung', 'ki_website_monat']]) erlaubt.add(formatiert(PREISE[a] + PREISE[b]));
  erlaubt.add(formatiert(PREISE.sichtbar_wachsen_start + PREISE.sichtbar_wachsen + PREISE.ki_website_einrichtung));
  for (const f of SEITEN) {
    const text = read(`site/${f}`).replace(/<!--[\s\S]*?-->/g, '').replace(/data-vorlage="[^"]*"/g, '').replace(/&nbsp;/g, ' ');
    for (const [b] of text.matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b) || (f === 'index.html' && b === '300 €'), `${f}: ${b}`);
  }
  const chat = CLIENTS.jenaisystems.chat.systemPrompt + CLIENTS.jenaisystems.fastAnswers.map((a) => a.answer).join(' ');
  for (const [b] of chat.matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b), `Chat: ${b}`);
  for (const k of Object.keys(PREISE)) assert.ok(chat.includes(preisText(k)), `Chat kennt ${k} nicht`);
  assert.doesNotMatch(chat, /\{\{preis/);
});

test('Formular-Vorauswahl: jedes data-thema gibt es als Auswahl', () => {
  for (const f of SEITEN) {
    const p = read(`site/${f}`);
    const optionen = new Set([...p.matchAll(/<option(?: value="([^"]+)")?>([^<]+)<\/option>/g)].map((m) => m[1] || m[2]));
    for (const m of p.matchAll(/data-thema(?:-start)?="([^"]+)"/g)) assert.ok(optionen.has(m[1]), `${f}: ${m[1]}`);
  }
});

test('KI-Seite: Quellen, keine Rechtsberatung, Förderung nur als Möglichkeit', () => {
  const p = read('site/ki-fuer-unternehmen.html');
  for (const s of ['57 %', '85 %', 'bitkom.org', 'foerderdatenbank.de', 'Der Digitalbonus Thüringen nimmt keine Anträge mehr an', 'InnoInvest', 'https://www.aufbaubank.de/foerderprogramme/digitalbonus-thueringen', 'klären Sie bitte direkt dort, bevor Sie etwas beauftragen', 'keine Rechtsberatung', 'nicht vorgeschrieben', 'Beispiel, erfunden']) assert.ok(p.includes(s), s);
  for (const f of SEITEN) assert.doesNotMatch(read(`site/${f}`), /Digitalbonus[^.]{0,40}infrage/, `${f}: Digitalbonus nicht mehr als Möglichkeit nennen`);
});

test('Angebote: drei Häuser mit je genau einer Hauptaktion, jedes Angebot nur einmal ausführlich', () => {
  const u = html.slice(html.indexOf('id="angebote"'), html.indexOf('id="leistungen"'));
  const haeuser = u.split(/<li class="th t-/).slice(1);
  assert.equal(haeuser.length, 3);
  for (const h of haeuser) assert.equal((h.match(/class="btn/g) || []).length, 1);
  for (const id of ['leistungen', 'preise', 'assistent', 'entlastung', 'k-check-angebot', 'umsetzung', 'schulung']) assert.equal(html.split(`id="${id}"`).length, 2, id);
  for (const s of ['class="ladenteil"', 'class="fahrt"', 'class="sterne"', 'class="demoteil"', 'class="morgen"', 'class="werkstatt"']) assert.ok(html.includes(s), s);
});

test('Preispaare: einmaliger Betrag und Monatspreis stehen immer zusammen, alte Beträge nirgends', () => {
  const PAARE = [['betreuung_basis_start', 'betreuung_basis_monat', 149, 69], ['rundum_betreut_start', 'rundum_betreut', 299, 149], ['sichtbar_wachsen_start', 'sichtbar_wachsen', 479, 499], ['ki_website_einrichtung', 'ki_website_monat', 1490, 149]];
  const alt = /\b(449|999|349)(\s|&nbsp;|\u00a0)*(€|Euro|EUR)|"(minPrice|price)":(449|999|349)\b/;
  for (const [e, m, a, b] of PAARE) assert.deepEqual([PREISE[e], PREISE[m]], [a, b]);
  for (const f of SEITEN) {
    const t = read(`site/${f}`);
    assert.doesNotMatch(t, alt, f);
    // Der Monatspreis steht zuerst, der einmalige Betrag direkt daneben. Keiner von beiden darf allein stehen.
    // Ausnahme: In „Sichtbar wachsen“ ist der Betrieb des KI-Assistenten enthalten, dort kostet nur die Einrichtung extra.
    for (const [e, m] of PAARE) for (const [x, y] of [[m, e], [e, m]]) for (const z of t.matchAll(new RegExp(`data-preis="${x}"`, 'g'))) assert.ok(t.slice(Math.max(0, z.index - 200), z.index + 200).includes(`data-preis="${y}"`) || (x === 'ki_website_einrichtung' && /Betrieb bereits enthalten|für den Betrieb zahlen Sie dann nichts extra/.test(t.slice(z.index, z.index + 120))), `${f}: ${x} ohne ${y}`);
    for (const l of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) (function geh(o) {
      if (!o || typeof o !== 'object') return;
      if (o['@type'] === 'Offer' && /^(Rundum betreut|Sichtbar wachsen|KI-Assistent)/.test(o.itemOffered.name)) assert.deepEqual(o.priceSpecification.map((p) => [p.minPrice, p.unitCode]), { R: [[299, undefined], [149, 'MON']], S: [[479, undefined], [499, 'MON']], K: [[1490, undefined], [149, 'MON']] }[o.itemOffered.name[0]], f);
      Object.values(o).forEach(geh);
    })(JSON.parse(l[1]));
  }
  for (const f of ['antworten.json', 'schnellantworten.json', 'wissen.md', 'chat-prompt.md', 'client.json']) {
    const t = read(`clients/jenaisystems/${f}`);
    assert.doesNotMatch(t, alt, f);
    if (f === 'schnellantworten.json') {
      const data = JSON.parse(t);
      for (const [e, m] of PAARE) assert.ok(data.preispaare.some((p) => p.einmalig === `{{preis:${e}}}` && p.monat === `{{preis:${m}}}` && p.satz.includes(`{{preis:${e}}}`) && p.satz.includes(`{{preis:${m}}}`)), `${f}: Paar ${e}/${m} fehlt`);
    } else {
      // Jede Wissenszeile, die einen variablen Monatsbetrag nennt, enthält auch den zugehörigen Einmalbetrag.
      for (const line of t.split('\n')) for (const [e, m] of PAARE) if (line.includes(`{{preis:${m}}}`)) assert.ok(line.includes(`{{preis:${e}}}`), `${f}: Monatsbetrag ohne einmaligen Paketpreis: ${line.slice(0, 220)}`);
    }
  }
  assert.doesNotMatch(JSON.stringify(CLIENTS.jenaisystems), alt);
});

test('KI-Umsetzung und KI-Betreuung: nirgends ein Betrag, dafür der Weg zum schriftlichen Festpreis', () => {
  const weg = /2[.\s\u00a0]?490\b|4[.\s\u00a0]?900\b|10[.\s\u00a0]?000\s*(€|Euro|EUR|&)/;
  const chat = JSON.stringify(CLIENTS.jenaisystems);
  for (const f of [...SEITEN, 'impressum.html', 'datenschutz.html', 'main.js', 'kuppel.js', 'welt.js', 'start.js']) assert.doesNotMatch(read(`site/${f}`), weg, f);
  for (const f of ['antworten.json', 'schnellantworten.json', 'wissen.md', 'chat-prompt.md', 'client.json']) assert.doesNotMatch(read(`clients/jenaisystems/${f}`), weg, f);
  assert.doesNotMatch(chat, weg);
  assert.doesNotMatch(chat, /KI-(Betreuung|Umsetzung)[^.“\\]{0,60}(kostet|ab|für) (ab )?\d/);
  for (const k of ['ki_automatisierung', 'ki_wissen', 'ki_projekt', 'ki_betreuung']) assert.ok(!(k in PREISE), k);
  for (const f of ['index.html', 'ki-fuer-unternehmen.html']) assert.match(read(`site/${f}`), /So kommen Sie zu Ihrem Festpreis/, f);
  for (const m of [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]) for (const o of JSON.stringify(JSON.parse(m[1])).split('"@type":"Offer"').slice(1)) if (/"name":"KI-(Umsetzung|Betreuung)"/.test(o)) assert.doesNotMatch(o.split('"@type":"OfferCatalog"')[0], /priceSpecification|"price"/);
});

test('Auftritt als JenAiSystems: kein Name, kein Foto, kein „ich“ außerhalb von Beispielen und Rechtstexten', () => {
  const seiten = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html'];
  for (const s of seiten) {
    const t = readFileSync(new URL('../site/' + s, import.meta.url), 'utf8');
    assert.doesNotMatch(t, /Julian|Köbele|Gründer|founder|Team aus Experten/i, s);
    // Erlaubt: Einwilligung im Formular, Fragen und Zitate von Kunden, Antwort des Beispiel-Chatbots, Telefon-Simulation
    const rest = t.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/Ich bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage/g, '').replace(/„[^“]*“|Wie komme ich zu Ihnen\?/g, '').replace(/<summary>.*?<\/summary>/g, '').replace(/<p class="an-t">[^<]*<\/p>/g, '').replace(/<[^>]*>/g, ' ');
    const treffer = rest.match(/.{0,40}\b(ich|mir|mich|mein|meine|meinen|meiner)\b.{0,40}/gi);
    assert.equal(treffer, null, s + ': ' + treffer);
  }
  assert.ok(!existsSync(new URL('../site/img/julian.jpg', import.meta.url)) && !existsSync(new URL('../site/img/julian.webp', import.meta.url)));
});

test('Tageszeit: zu jeder Stunde liegt das passende Anfangs- und Endbild bereit', () => {
  const w = {}, d = { documentElement: { classList: { add() {}, contains: () => false } }, currentScript: null };
  new Function('document', 'window', 'navigator', 'matchMedia', readFileSync(new URL('../site/start.js', import.meta.url), 'utf8'))(d, w, {}, () => ({ matches: false }));
  assert.equal(w.Himmel.bild(23 * 60, w.Himmel.sonne(new Date(2026, 5, 21))), 'nacht');
  for (const n of Object.keys(w.Himmel.wert)) for (const s of ['', '-schnee']) for (const a of ['', '-aus']) for (const f of ['1600', '2560', 'hoch']) assert.ok(existsSync(new URL(`../site/img/welt/held-${n}${a}${s}-${f}.avif`, import.meta.url)), n + a + s + f);
});

test('Leben auf der Seite: leben.js kommt erst nach dem Kopfbild, hält bei Pause an und findet alle Bilder', () => {
  const l = read('site/leben.js'), w = read('site/welt.js'), html = read('site/index.html');
  assert.doesNotMatch(html, /<script[^>]+leben\.js/, 'leben.js wird nicht im HTML geladen, sondern von welt.js');
  assert.match(w, /leben\.js/); assert.match(w, /new Event\('ruhe'\)/); assert.match(l, /classList\.contains\('still'\)/); assert.match(l, /document\.hidden/);
  for (const q of ['quer', 'hoch']) { assert.ok(existsSync(new URL(`../site/img/welt/vorne-${q}.avif`, import.meta.url))); for (const z of ['abend', 'tag0', 'tag1']) assert.ok(existsSync(new URL(`../site/img/welt/gesten-${q}-${z}.avif`, import.meta.url))); }
  for (const g of ['hund', 'tasche']) for (const z of ['abend', 'tag']) assert.ok(existsSync(new URL(`../site/img/welt/geher-${g}-${z}.avif`, import.meta.url)));
  assert.match(l, /\$\('\.eins'\)/, 'der Brief besucht die Tonhäuser');
});

test('Briefkasten klappt nur nach echtem Erfolg zu', () => {
  const m = read('site/main.js');
  assert.equal(m.split("classList.add('zugestellt')").length, 2, 'nur an einer Stelle');
  const d = m.indexOf('function danke()'); assert.ok(m.indexOf("classList.add('zugestellt')") > d && m.indexOf("classList.add('zugestellt')") < m.indexOf("f.addEventListener('submit'"));
  assert.equal((m.match(/danke\(\)/g) || []).length, 2, 'danke() wird nur nach erfolgreichem Versand aufgerufen');
});

test('Branchenseiten: Musterbericht, Beispiele gekennzeichnet, Quellen, keine Zahl zur KI-Umsetzung, Bilder und Filme vorhanden', () => {
  const metall = read('site/ki-metall-fertigung.html'), laden = read('site/website-laden-cafe-salon.html');
  assert.match(metall, /href="musterbericht-ki-potenzialanalyse\.pdf"/); assert.match(metall, /erfundenen Betrieb aus der Haustechnik/);
  assert.deepEqual([...new Set([...metall.matchAll(/data-preis="(\w+)"/g)].map((m) => m[1]))], ['ki_check'], 'nur die KI-Potenzialanalyse trägt einen Betrag');
  for (const k of ['website_start', 'ki_website_einrichtung', 'ki_website_monat']) assert.ok(laden.includes(`data-preis="${k}"`), k);
  assert.match(laden, /in Entwicklung und nicht buchbar/);
  // Der erste Knopf und das grüne Feld führen zum kostenlosen Schritt, das Feld steht vor dem bezahlten Angebot
  for (const [p, frei, bezahlt] of [[metall, 'Kostenloses Erstgespräch', 'data-preis="ki_check"'], [laden, 'Kostenloser Website-Check', 'data-preis="website_start"']]) {
    assert.equal(p.match(/class="btn btn-amber"[^>]*data-thema="([^"]+)"/)[1], frei);
    assert.ok(p.indexOf('class="tb"') > 0 && p.indexOf('class="tb"') < p.indexOf(bezahlt, p.indexOf('<main')), frei);
  }
  for (const [p, n] of [[metall, 2], [laden, 2]]) {
    assert.ok((p.match(/Beispiel, erfunden/g) || []).length >= n); assert.match(p, /class="study"[\s\S]*?href="https:/);
    for (const [, b] of p.matchAll(/(img\/[\w/.-]+\.(?:avif|webp))/g)) assert.ok(existsSync(new URL(`../site/${b}`, import.meta.url)), b);
    for (const [, f] of p.matchAll(/data-film="([\w-]+)"/g)) assert.ok(existsSync(new URL(`../site/img/welt/film-${f}.avif`, import.meta.url)), f);
  }
});

test('Tonhäuser: ein Bausatz auf allen Seiten, keine gezeichneten Häuser mehr, Bilder für Winter und Sommer vorhanden', () => {
  const css = read('site/haeuser.css'), js = read('site/haeuser.js'), seiten = SEITEN.filter((f) => read(`site/${f}`).includes('class="th t-'));
  assert.ok(seiten.length >= 6, seiten.join());
  for (const f of seiten) {
    const p = read(`site/${f}`);
    assert.match(p, /haeuser\.css/, f); assert.match(p, /haeuser(-v4)?\.js/, f);
    assert.doesNotMatch(p, /class="(haus|plan|tafel|stufe|nachtkarte|frei-band|haustuer|p-haus)[ "]/, f);
    // Schild und Tafel sind echter Text, Zierbilder tragen keinen Inhalt
    for (const h of p.split(/class="th t-/).slice(1)) assert.match(h, /class="th-s"[^>]*>[^<]{4,}/, f);
  }
  for (const [, b] of css.matchAll(/url\((img\/[^)]+)\)/g)) assert.ok(existsSync(new URL(`../site/${b}`, import.meta.url)), b);
  for (const s of ['', '-s']) {
    const liste = JSON.parse(read(`site/img/haus/filme${s}.json`));
    for (const [, n] of js.matchAll(/'([fs]_[a-z0-9]+-[a-z]+)'/g)) { assert.ok(liste[n], n + s); assert.ok(existsSync(new URL(`../site/img/haus/${n}${s}.avif`, import.meta.url)), n + s); }
    for (const n of ['web', 'chat', 'ki', 'pflege', 'wachs', 'poten']) assert.ok(liste[`s_tuer-${n}`], n + s);
  }
  for (const s of ["classList.contains('still')", 'prefers-reduced-motion', 'D.hidden', 'focus-visible']) assert.ok(js.includes(s), s);
});

test('Stadt V4 auf der Startseite: jede Stimmung hat Standbild, Film, Haus- und Wiesenbild für Sommer und Winter', () => {
  const p = read('site/index.html'), da = (f) => assert.ok(existsSync(new URL(`../site/img/stadt-v4/${f}`, import.meta.url)), f);
  for (const f of ['start-v4.js', 'jena-v4.js', 'jena-v4.css', 'haeuser-v4.js', 'innen-v4.js']) { assert.ok(p.includes(f), f); read(`site/${f}`); }
  for (const z of ['morgen', 'tag', 'abend', 'nacht']) {
    for (const w of ['', '-winter']) {
      for (const k of ['2560', '1600', '390']) da(`stadt-${k}-${z}${w}.avif`);
      for (const k of ['1440', '390']) da(`film-${k}-${z}${w}.webm`);
      for (const h of ['web', 'chat', 'ki']) for (const k of ['1440', '390', '320']) da(`haus-${h}-${k}-${z}${w}.avif`);
      for (const k of ['', 'm1-', 'm2-', 'm3-']) da(`wiese-${k}${z}${w}.avif`);
    }
    for (const h of ['web', 'chat', 'ki']) da(`fenster-${h}-${z}.avif`);
    for (const k of ['', '-klein']) da(`wolken-${z}${k}.avif`);
  }
  for (const h of ['web', 'chat', 'ki']) da(`rauch-${h}.avif`);
  for (const k of ['1440', '390']) da(`schneefall-${k}.webm`);
  for (const r of ['laden', 'buero', 'betrieb']) for (const f of [`i4-${r}-720.avif`, `i4-${r}-1440.avif`, `i4-${r}-720.webp`, `film-i4-${r}.avif`]) da(`../welt/${f}`);
  // ohne JavaScript: Häuser und Wiese aus <noscript>, dunkle Schrift; der Alternativtext passt zu jeder Tages- und Jahreszeit
  assert.equal((p.match(/<noscript><i class="v4-tal"><\/i><i class="v4-haus"><\/i><\/noscript>/g) || []).length, 3);
  assert.ok(read('site/jena-v4.css').includes('html:not(.js) .buehne:not(.sub).buehne'));
  assert.doesNotMatch(p, /aria-label="Miniaturstadt[^"]*(dämmerung|Figuren)/);
  const js = read('site/jena-v4.js');
  for (const s of ["classList.contains('still')", 'prefers-reduced-motion', 'D.hidden', 'saveData']) assert.ok(js.includes(s), s);
});

test('Neue Preise ab 27.12.2026: keine alten Beträge und keine alten Leistungszusagen, Grenzen stehen dabei', () => {
  const seiten = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html'].map((f) => [f, read(`site/${f}`)]);
  const chat = [['Wissen', read('clients/jenaisystems/wissen.md')], ['Anweisung', read('clients/jenaisystems/chat-prompt.md')], ['Schnellantworten', JSON.stringify(CLIENTS.jenaisystems)]];
  for (const [f, t] of [...seiten, ...chat]) {
    assert.doesNotMatch(t, /(?<![\d.])(490|199|690|59)(\s|&nbsp;)?(€|Euro)|"(minPrice|price)":(490|199|690|59)\b/, `${f}: alter Betrag`);
    assert.doesNotMatch(t, /1–5 Seiten|bis zu fünf Seiten|Google-(Profil|Eintrag) inklusive|KI-Assistent inklusive|jederzeit per Nachricht|überwachen den Betrieb/i, `${f}: alte Zusage`);
  }
  assert.match(chat[1][1], /Für Ihr bestehendes Angebot gilt, was dort schriftlich steht/, 'keine rückwirkenden Preise');
  const start = seiten[0][1];
  for (const s of ['Eine einfache Seite', 'Bis zu drei einfache Seiten', 'zusammen höchstens 20&nbsp;Minuten', 'Nutzungskosten', 'bis zu zehn Testfragen', 'Gespräch bis 60&nbsp;Minuten']) assert.ok(start.includes(s), s);
});
