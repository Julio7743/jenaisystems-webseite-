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
  assert.match(ask('jenaisystems', 'Was kostet eine Website?'), /1\.290 €[\s\S]*1\.090 €/);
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
  // Die Liste steht hier absichtlich als Zahl und nicht aus preise.json, damit ein Tippfehler dort auffällt.
  for (const p of ['1.290', '1.090', '149', '69', '299', '249', '590', '49', '390', '2.490', '2.990', '559', '890']) assert.match(html, new RegExp(`(?<![\\d.])${p.replace('.', '\\.')}&nbsp;€`), p);
  assert.deepEqual(PREISE, { website_drei: 1290, website_start: 1090, betreuung_basis_start: 149, betreuung_basis_monat: 69, rundum_betreut_start: 299, rundum_betreut: 149, google_profil: 249, ki_website_einrichtung: 590, ki_website_monat: 49, e_rechnung: 390, ki_eingangsrechnungen: 2490, ki_anfragen_angebote: 2990, ki_check: 559, ki_schulung: 890 });
});

test('Startseite: drei Bereiche mit kostenlosem Schritt gleich im ersten Abschnitt, dort ohne Preis', () => {
  const hero = html.slice(html.indexOf('id="top"'), html.indexOf('id="angebote"'));
  for (const [k, ziel] of [['w-web', '#leistungen'], ['w-ki', '#entlastung'], ['w-chat', '#schulung']]) assert.match(hero, new RegExp(`class="weg ${k}"[^>]*href="${ziel}"`), k);
  assert.match(hero, />Website<[\s\S]*Kostenloser<\/b> Website-Check[\s\S]*>Büroarbeit mit KI<[\s\S]*Kostenloses<\/b> Erstgespräch[\s\S]*>Schulung<[\s\S]*Kostenloses<\/b> Erstgespräch/);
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
  for (const [a, b] of [['betreuung_basis_start', 'betreuung_basis_monat'], ['rundum_betreut_start', 'rundum_betreut'], ['ki_website_einrichtung', 'ki_website_monat']]) erlaubt.add(formatiert(PREISE[a] + PREISE[b]));
  // Die zwei Grenzen der E-Rechnungspflicht sind keine Preise. Sie sind nur in genau diesem Satz erlaubt.
  const ohnePflicht = (x) => x.replace(/Lag Ihr Umsatz 2026 über 800\.000 €[\s\S]{0,420}?Rechnungen bis 250 €\. Ob Sie betroffen sind, klärt Ihre Steuerberatung/g, '');
  for (const f of SEITEN) {
    const text = read(`site/${f}`).replace(/<!--[\s\S]*?-->/g, '').replace(/data-vorlage="[^"]*"/g, '').replace(/&nbsp;/g, ' ');
    for (const [b] of ohnePflicht(text).matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b) || (f === 'index.html' && b === '300 €'), `${f}: ${b}`);
  }
  const chat = CLIENTS.jenaisystems.chat.systemPrompt + CLIENTS.jenaisystems.fastAnswers.map((a) => a.answer).join(' ');
  for (const [b] of ohnePflicht(chat).matchAll(/\d[\d.]* €/g)) assert.ok(erlaubt.has(b), `Chat: ${b}`);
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
  for (const id of ['leistungen', 'preise', 'assistent', 'entlastung', 'k-check-angebot', 'umsetzung', 'schulung', 'google-profil', 'e-rechnung', 'eingangsrechnungen', 'anfragen-angebote', 'projekte', 'ki-betreuung']) assert.equal(html.split(`id="${id}"`).length, 2, id);
  assert.deepEqual([...u.matchAll(/<h3 class="th-s">([^<]+)<\/h3>/g)].map((m) => m[1]), ['Website', 'Büroarbeit mit KI', 'Schulung']);
  for (const s of ['class="ladenteil"', 'class="fahrt"', 'class="sterne"', 'class="demoteil"', 'class="morgen"', 'class="werkstatt"']) assert.ok(html.includes(s), s);
});

test('Jedes Angebot steht in einem Tonhaus, mit Schild, Preis oder Festpreis und einer Anfrage', () => {
  const haus = (p, id) => { const i = p.search(new RegExp(`<(article|div)[^>]*class="th t-[^>]*id="${id}"`)); assert.ok(i > 0, id); return p.slice(i, p.indexOf('</article>', i)); };
  const ki = read('site/ki-fuer-unternehmen.html');
  for (const [p, id, schild, inhalt] of [
    [html, 'google-profil', /Google-Profil einrichten/, /data-preis="google_profil"/],
    [html, 'e-rechnung', /E-Rechnung einrichten/, /data-preis="e_rechnung"/], [ki, 'e-rechnung', /E-Rechnung einrichten/, /data-preis="e_rechnung"/],
    [html, 'eingangsrechnungen', /Eingangsrechnungen/, /data-preis="ki_eingangsrechnungen"[\s\S]*Laufende Kosten für KI-Dienste kommen hinzu/], [ki, 'eingangsrechnungen', /Eingangsrechnungen/, /data-preis="ki_eingangsrechnungen"[\s\S]*Laufende Kosten für KI-Dienste kommen hinzu/],
    [html, 'anfragen-angebote', /Anfragen und Angebote/, /data-preis="ki_anfragen_angebote"[\s\S]*Laufende Kosten für KI-Dienste kommen hinzu/], [ki, 'anfragen-angebote', /Anfragen und Angebote/, /data-preis="ki_anfragen_angebote"[\s\S]*Laufende Kosten für KI-Dienste kommen hinzu/],
    [html, 'projekte', /Größere Projekte/, /Festpreis je Stufe/], [html, 'ki-potenzialanalyse', /KI&#8209;Potenzial/, /Auf Wunsch[\s\S]*data-preis="ki_check"/],
    [html, 'ki-betreuung', /KI-Betreuung/, /Auf Wunsch[\s\S]*Monatspreis im Angebot/], [ki, 'betreuung', /KI-Betreuung/, /Auf Wunsch[\s\S]*Monatspreis/],
  ]) {
    const h = haus(p, id); assert.match(h.match(/class="th-s[^>]*>([\s\S]*?)<\/h/)[1], schild, id); assert.match(h, inhalt, id); assert.equal((h.match(/class="btn/g) || []).length, 1, id);
    if (['projekte', 'ki-betreuung', 'betreuung'].includes(id)) assert.doesNotMatch(h, /€|data-preis/, id);
  }
  // Beim KI-Assistenten ist die Nutzung enthalten, getrennte Nutzungskosten stehen dort nirgends mehr.
  for (const f of ['index.html', 'ki-chatbot-jena.html', 'website-laden-cafe-salon.html', 'ki-fuer-unternehmen.html']) { assert.match(read(`site/${f}`), /Die Nutzung ist enthalten/, f); assert.doesNotMatch(read(`site/${f}`), /Nutzungskosten/, f); }
  // E-Rechnung: Pflicht in Kurzform mit Quelle auf beiden Seiten
  for (const p of [html, ki]) { assert.match(p, /href="https:\/\/www\.ihk\.de\/gera\/[\w/-]+naechste-stufe-der-e-rechnung-7216566"/); assert.match(p, /Umsatz 2026 über 800\.000&nbsp;€/); assert.match(p, /klärt Ihre Steuerberatung/); }
});

test('Alte Namen: kein „Sichtbar wachsen“, kein „Website-Assistent“, keine alten Bereichsnamen', () => {
  const alt = /Sichtbar wachsen|sichtbar_wachsen|Website-Assistent|KI für Unternehmen|KI-Umsetzung|Gefunden werden|Erreichbar bleiben|Entlastet werden/;
  for (const f of [...SEITEN, 'impressum.html', 'datenschutz.html', 'main.js', 'kuppel.js', 'welt.js', 'logik.js', 'ausprobieren.js', 'angebotsrechner.js', 'innen.js', 'innen-v4.js']) assert.doesNotMatch(read(`site/${f}`), alt, f);
  for (const f of ['antworten.json', 'schnellantworten.json', 'wissen.md', 'chat-prompt.md', 'client.json']) { assert.doesNotMatch(read(`clients/jenaisystems/${f}`), alt, f); assert.doesNotMatch(read(`clients/jenaisystems/${f}`), /Digitalbonus/, f); }
  assert.doesNotMatch(JSON.stringify(CLIENTS.jenaisystems), alt); assert.doesNotMatch(JSON.stringify(CLIENTS.jenaisystems), /Digitalbonus/);
  const satz = html.replace(/<[^>]+>/g, '').match(/Anzeigen bei Google, Instagram und Facebook betreuen wir auf Anfrage\.[^.]{0,80}/); assert.ok(satz); assert.doesNotMatch(satz[0], /€/);
  for (const f of ['impressum.html', 'datenschutz.html']) assert.match(read(`site/${f}`), /© 2027 JenAiSystems/, f);
  for (const f of SEITEN) { const p = read(`site/${f}`); assert.match(p, /© <span id="y">2027<\/span> JenAiSystems/, f); for (const b of ['Website', 'Büroarbeit mit KI', 'Schulung']) assert.match(p.slice(0, p.indexOf('</header>')), new RegExp(`>${b}</a>`), `${f}: ${b}`); }
});

test('Preispaare: einmaliger Betrag und Monatspreis stehen immer zusammen, alte Beträge nirgends', () => {
  const PAARE = [['betreuung_basis_start', 'betreuung_basis_monat', 149, 69], ['rundum_betreut_start', 'rundum_betreut', 299, 149], ['ki_website_einrichtung', 'ki_website_monat', 590, 49]];
  const alt = /\b(449|999|349|479|499|978|1\.?490|1\.?639|2\.?468)(\s|&nbsp;|\u00a0)*(€|Euro|EUR)|"(minPrice|price)":(449|999|349|479|499|978|1490|1639|2468)\b/;
  const assistentAlt = /(KI-Assistent|Chatbot)[^.?!]{0,90}(?<![\d.])149 €/, text = (x) => x.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  let ldAssistent = 0;
  for (const [e, m, a, b] of PAARE) assert.deepEqual([PREISE[e], PREISE[m]], [a, b]);
  for (const f of SEITEN) {
    const t = read(`site/${f}`);
    assert.doesNotMatch(t, alt, f);
    assert.doesNotMatch(text(t), assistentAlt, `${f}: KI-Assistent mit altem Monatspreis`);
    // Der Monatspreis steht zuerst, der einmalige Betrag direkt daneben. Keiner von beiden darf allein stehen.
    for (const [e, m] of PAARE) for (const [x, y] of [[m, e], [e, m]]) for (const z of t.matchAll(new RegExp(`data-preis="${x}"`, 'g'))) assert.ok(t.slice(Math.max(0, z.index - 200), z.index + 200).includes(`data-preis="${y}"`), `${f}: ${x} ohne ${y}`);
    for (const l of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) (function geh(o) {
      if (!o || typeof o !== 'object') return;
      if (o['@type'] === 'Offer' && /^(Rundum betreut|Website-Betreuung Basis|KI-Assistent)/.test(o.itemOffered.name)) { assert.deepEqual(o.priceSpecification.map((p) => [p.minPrice, p.unitCode]), { R: [[299, undefined], [149, 'MON']], W: [[149, undefined], [69, 'MON']], K: [[590, undefined], [49, 'MON']] }[o.itemOffered.name[0]], f); if (o.itemOffered.name[0] === 'K') ldAssistent++; }
      Object.values(o).forEach(geh);
    })(JSON.parse(l[1]));
  }
  for (const f of ['antworten.json', 'schnellantworten.json', 'wissen.md', 'chat-prompt.md', 'client.json']) {
    const t = read(`clients/jenaisystems/${f}`);
    assert.doesNotMatch(t, alt, f); assert.doesNotMatch(t, assistentAlt, f);
    if (f === 'schnellantworten.json') {
      const data = JSON.parse(t);
      for (const [e, m] of PAARE) assert.ok(data.preispaare.some((p) => p.einmalig === `{{preis:${e}}}` && p.monat === `{{preis:${m}}}` && p.satz.includes(`{{preis:${e}}}`) && p.satz.includes(`{{preis:${m}}}`)), `${f}: Paar ${e}/${m} fehlt`);
    } else {
      // Jede Wissenszeile, die einen variablen Monatsbetrag nennt, enthält auch den zugehörigen Einmalbetrag.
      for (const line of t.split('\n')) for (const [e, m] of PAARE) if (line.includes(`{{preis:${m}}}`)) assert.ok(line.includes(`{{preis:${e}}}`), `${f}: Monatsbetrag ohne einmaligen Paketpreis: ${line.slice(0, 220)}`);
    }
  }
  assert.doesNotMatch(JSON.stringify(CLIENTS.jenaisystems), alt);
  assert.ok(ldAssistent >= 2, 'KI-Assistent steht in den strukturierten Daten');
});

test('Größere Projekte und KI-Betreuung: nirgends ein Betrag, dafür der Weg zum schriftlichen Festpreis', () => {
  const weg = /4[.\s\u00a0]?900\b|10[.\s\u00a0]?000\s*(€|Euro|EUR|&)/;
  const chat = JSON.stringify(CLIENTS.jenaisystems);
  for (const f of [...SEITEN, 'impressum.html', 'datenschutz.html', 'main.js', 'kuppel.js', 'welt.js', 'start.js']) assert.doesNotMatch(read(`site/${f}`), weg, f);
  for (const f of ['antworten.json', 'schnellantworten.json', 'wissen.md', 'chat-prompt.md', 'client.json']) assert.doesNotMatch(read(`clients/jenaisystems/${f}`), weg, f);
  assert.doesNotMatch(chat, weg);
  assert.doesNotMatch(chat, /(KI-Betreuung|[Gg]rößeren? Projekte?n?|Wissensassistent(en)?|individuelles KI-Projekt)[^.“\\]{0,60}(kostet|ab|für) (ab )?\d/);
  // 2.490 € und 2.990 € gehören nur zu den zwei Aufgaben mit festem Umfang.
  for (const [f, t] of [...SEITEN.map((f) => [f, read(`site/${f}`).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')]), ['Chat', CLIENTS.jenaisystems.chat.systemPrompt]])
    for (const [b, name] of [['2.490 €', /[Ee]ingangsrechnung|Rechnung/], ['2.990 €', /Anfragen und Angebote|Angebot/]]) for (let i = t.indexOf(b); i >= 0; i = t.indexOf(b, i + 1)) assert.match(t.slice(Math.max(0, i - 700), i), name, `${f}: ${b}`);
  for (const k of ['ki_automatisierung', 'ki_wissen', 'ki_projekt', 'ki_projekte', 'ki_betreuung']) assert.ok(!(k in PREISE), k);
  assert.match(read('site/ki-fuer-unternehmen.html'), /So kommen Sie zu Ihrem Festpreis/);
  let ohnePreis = 0;
  for (const f of SEITEN) for (const m of read(`site/${f}`).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) (function geh(o) {
    if (!o || typeof o !== 'object') return;
    if (o['@type'] === 'Offer' && /^(Größere Projekte in Stufen|KI-Betreuung)$/.test(o.itemOffered.name)) { ohnePreis++; assert.ok(!('priceSpecification' in o) && !('price' in o), o.itemOffered.name); }
    Object.values(o).forEach(geh);
  })(JSON.parse(m[1]));
  assert.ok(ohnePreis >= 2);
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

test('Branchenseiten: Musterbericht, Beispiele gekennzeichnet, Quellen, Preise nur für Analyse und Anfragen, Bilder und Filme vorhanden', () => {
  const metall = read('site/ki-metall-fertigung.html'), laden = read('site/website-laden-cafe-salon.html');
  assert.match(metall, /href="musterbericht-ki-potenzialanalyse\.pdf"/); assert.match(metall, /erfundenen Betrieb aus der Haustechnik/);
  assert.deepEqual([...new Set([...metall.matchAll(/data-preis="(\w+)"/g)].map((m) => m[1]))], ['ki_check', 'ki_anfragen_angebote'], 'nur KI-Potenzialanalyse sowie Anfragen und Angebote tragen einen Betrag');
  for (const k of ['website_drei', 'website_start', 'google_profil', 'ki_website_einrichtung', 'ki_website_monat']) assert.ok(laden.includes(`data-preis="${k}"`), k);
  assert.match(laden, /in Entwicklung und nicht buchbar/);
  // Der erste Knopf und das grüne Feld führen zum kostenlosen Schritt, das Feld steht vor dem bezahlten Angebot
  for (const [p, frei, bezahlt] of [[metall, 'Kostenloses Erstgespräch', 'data-preis="ki_check"'], [laden, 'Kostenloser Website-Check', 'data-preis="website_drei"']]) {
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
    for (const h of p.split(/class="th t-/).slice(1)) assert.match(h, /class="th-s( lang)?"[^>]*>[^<]{4,}/, f);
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

test('Neue Preise ab 02.01.2027: keine alten Beträge und keine alten Leistungszusagen, Grenzen stehen dabei', () => {
  const seiten = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html'].map((f) => [f, read(`site/${f}`)]);
  const chat = [['Wissen', read('clients/jenaisystems/wissen.md')], ['Anweisung', read('clients/jenaisystems/chat-prompt.md')], ['Schnellantworten', JSON.stringify(CLIENTS.jenaisystems)]];
  for (const [f, t] of [...seiten, ...chat]) {
    assert.doesNotMatch(t, /(?<![\d.])(490|199|690|59)(\s|&nbsp;)?(€|Euro)|"(minPrice|price)":(490|199|690|59)\b/, `${f}: alter Betrag`);
    assert.doesNotMatch(t, /1–5 Seiten|bis zu fünf Seiten|Google-(Profil|Eintrag) inklusive|KI-Assistent inklusive|jederzeit per Nachricht|überwachen den Betrieb/i, `${f}: alte Zusage`);
  }
  assert.match(chat[1][1], /Für Ihr bestehendes Angebot gilt, was dort schriftlich steht/, 'keine rückwirkenden Preise');
  const start = seiten[0][1];
  for (const s of ['bis zu drei einfachen Seiten', 'Mit einer Seite ab', 'zusammen höchstens 20&nbsp;Minuten', 'bis zu 20 abgestimmte Fragen', 'bis zu zehn Testfragen', 'bis zu 1.000 Antworten im Monat', 'Gespräch bis 60&nbsp;Minuten', 'Bis zu zehn Fotos von Ihnen', 'Lizenzkosten']) assert.ok(start.includes(s), s);
});
