// „Ausprobieren“, Mittelstandsseite und offene Häuser: Rechnen, Entscheiden, Kennzeichnung, Verknüpfungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const w = {}; new Function('window', read('site/logik.js'))(w); const L = w.JenaiLogik;
const seite = read('site/ausprobieren.html'), start = read('site/index.html');

test('Zahlen lesen: Komma, Punkt, Leerzeichen, Unsinn', () => {
  assert.equal(L.zahl('12,5'), 12.5); assert.equal(L.zahl('1.200'), 1200); assert.equal(L.zahl('1.200,50 €'), 1200.5); assert.equal(L.zahl('1.5'), 1.5); assert.equal(L.zahl('-3'), -3);
  for (const x of ['', 'abc', '1e9', '12a', '--1', null, undefined]) assert.ok(Number.isNaN(L.zahl(x)), String(x));
});

test('Einsparungsrechner: Rechenweg, Grenzen, ehrliches Urteil', () => {
  const r = L.rechne({ stunden: 10, satz: 35, anteil: 40, einmalig: 5000, monatlich: 200 });
  assert.deepEqual([r.frei, r.jahr, r.wert, r.laufend, r.folge, r.erst], [4, 184, 6440, 2400, 4040, -960]);
  assert.ok(Math.abs(r.monate - 14.85) < .01); assert.equal(r.urteil, 'mittel');
  assert.equal(L.rechne({ stunden: 10, satz: 35, anteil: 40, einmalig: '', monatlich: '' }).urteil, 'ohne');
  assert.equal(L.rechne({ stunden: 1, satz: 35, anteil: 40, einmalig: '', monatlich: '' }).urteil, 'klein');
  assert.equal(L.rechne({ stunden: 10, satz: 35, anteil: 40, einmalig: 100, monatlich: 900 }).urteil, 'nie');
  assert.equal(L.rechne({ stunden: 10, satz: 35, anteil: 40, einmalig: 100000, monatlich: '' }).urteil, 'lang');
  for (const x of ['', 'x', '0', '-5', '99999999', '1e400']) {
    const e = L.rechne({ stunden: x, satz: x, anteil: 40, einmalig: x, monatlich: x });
    for (const k of ['frei', 'jahr', 'wert', 'folge', 'erst']) assert.ok(Number.isFinite(e[k]), `${x} ${k}`);
    assert.ok(e.falsch.stunden && e.werte.stunden >= .5 && e.werte.stunden <= 200);
  }
  // Kostenfelder starten leer, damit niemand sie für unsere Preise hält
  for (const k of ['einmalig', 'monatlich']) assert.doesNotMatch(seite.match(new RegExp(`<input id="rn-${k}"[^>]*>`))[0], /value=|placeholder=/);
});

test('Angebotsberater: jeder Weg hat fünf Fragen und eine begründete Empfehlung', () => {
  const vorlagen = new Map([...seite.matchAll(/<article data-a="(\w+)" data-t="([^"]+)">([\s\S]*?)<\/article>/g)].map((m) => [m[1], m[3]])), gesehen = new Set();
  let n = 0;
  (function lauf(a) {
    const weg = L.weg(a), k = weg.find((x) => !(x in a)); assert.equal(weg.length, 5);
    if (k) { for (const [o] of L.FRAGEN[k][1]) lauf({ ...a, [k]: o }); return; }
    const e = L.empfehle(a); n++; gesehen.add(e.angebot);
    assert.ok(vorlagen.has(e.angebot), e.angebot); assert.ok(e.gruende.length >= 2, JSON.stringify(a));
    if (e.danach) { assert.ok(vorlagen.has(e.danach)); assert.notEqual(e.danach, e.angebot); }
  })({});
  assert.ok(n > 400); assert.deepEqual([...vorlagen.keys()].filter((k) => !gesehen.has(k)), [], 'jedes Angebot ist erreichbar');
  // Die Angebote im Berater: alte Karten sind weg, jede Karte mit Preis zeigt den richtigen Schlüssel
  assert.deepEqual([...vorlagen.keys()].sort(), ['analyse', 'anfragen', 'assistent', 'basis', 'betreut', 'check', 'eingang', 'erechnung', 'gespraech', 'profil', 'projekt', 'schulung', 'schulungplan', 'start', 'start3', 'webplan']);
  for (const [k, p] of [['start', 'website_start'], ['start3', 'website_drei'], ['basis', 'betreuung_basis_monat'], ['betreut', 'rundum_betreut'], ['profil', 'google_profil'], ['assistent', 'ki_website_monat'], ['erechnung', 'e_rechnung'], ['eingang', 'ki_eingangsrechnungen'], ['anfragen', 'ki_anfragen_angebote'], ['analyse', 'ki_check'], ['schulung', 'ki_schulung']]) assert.ok(vorlagen.get(k).includes(`data-preis="${p}"`), k);
  for (const k of ['projekt', 'webplan']) { assert.match(vorlagen.get(k), /Individueller Festpreis/); assert.doesNotMatch(vorlagen.get(k), /€|data-preis/); }
  assert.equal(L.empfehle({ ziel: 'chat', website: 'gut', oft: 'selten', infos: 'ja', groesse: 'solo' }).angebot, 'check', 'seltene Fragen brauchen keinen Assistenten');
  assert.equal(L.empfehle({ ziel: 'chat', website: 'keine', oft: 'tag', infos: 'ja', groesse: 'solo' }).angebot, 'start');
});

test('Demos: Haken werden gefunden, Unbekanntes bleibt offen', () => {
  const [klar, schief] = L.RECHNUNGEN.map(L.rechnung);
  assert.equal(klar.hinweise.length, 0); assert.deepEqual(schief.hinweise.map((h) => h.feld), ['ziel', 'brutto']);
  assert.deepEqual(L.POST.map((p) => L.sortiere(p.text).fach), ['angebot', 'termin', 'mangel', 'rechnung', 'angebot', 'unklar']);
  assert.equal(L.sortiere('').fach, 'unklar'); assert.equal(L.sortiere('Rechnung stimmt nicht, Gerät defekt').fach, 'mangel');
  assert.equal(L.suche('Was bedeutet die Meldung E4?').seite, 21); assert.equal(L.suche('Wie oft wird der Filter gewechselt?').seite, 12);
  for (const q of ['', '???', 'der die das', 'Wie viel Urlaub gibt es?', 'Wer ist der Chef?']) assert.equal(L.suche(q), null, q);
  const a = L.angebot({ flaeche: '62', ton: 'farbe', ausbessern: true, eilig: true });
  assert.equal(a.netto, 1114.2); assert.equal(a.brutto, 1325.9); assert.equal(a.offen.length, 2);
  for (const q of ['', 'x', '0', '-4', '5000']) { const x = L.angebot({ flaeche: q, ton: 'weiss' }); assert.equal(x.fertig, false); assert.equal(x.brutto, 0); assert.ok(x.offen.length); }
});

test('Demos sind gekennzeichnet, senden und speichern nichts', () => {
  assert.match(seite, /Simulation in Ihrem Browser\.<\/b> Alle Namen, Beträge und Unterlagen sind erfunden\. Es wird nichts gesendet oder gespeichert/);
  for (const f of ['logik.js', 'ausprobieren.js']) assert.doesNotMatch(read(`site/${f}`), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|document\.cookie|innerHTML|\.submit\(/, f);
  assert.match(seite, /keine Zusage/); assert.match(seite, /<noscript>/);
});

test('Mittelstand: Beispiele sind als erfunden erkennbar, Preis bleibt individuell', () => {
  const m = read('site/ki-mittelstand.html');
  assert.equal((m.match(/class="fall"/g) || []).length, 3); assert.equal((m.match(/Beispiel, erfunden/g) || []).length, 3);
  assert.match(m, /Große Referenzen aus dem Mittelstand können wir noch nicht zeigen/); assert.match(m, /schriftlichen Festpreis/);
  for (const id of ['beispiele', 'ablauf', 'datenschutz', 'wirtschaftlichkeit', 'kontakt']) assert.match(m, new RegExp(`id="${id}"`));
});

test('Häuser: Bilder und Filme für beide Jahreszeiten, alle Sprungziele vorhanden', () => {
  const js = read('site/innen.js');
  for (const b of ['laden', 'buero', 'betrieb']) for (const s of ['', '-s']) for (const n of [`i-${b}${s}-720.avif`, `i-${b}${s}-1440.avif`, `i-${b}${s}-720.webp`, `film-i-${b}${s}.avif`]) assert.ok(existsSync(new URL(`../site/img/welt/${n}`, import.meta.url)), n);
  for (const [, z] of js.matchAll(/'((?:ausprobieren\.html)?#[\w-]+)'/g)) { if (z === '#angebote') continue; const [d, id] = z.split('#'); assert.ok((d ? seite : start).includes(`id="${id}"`), z); }
  assert.match(js, /prefers-reduced-motion/); assert.match(js, /saveData/);
  for (const z of ['#berater', '#demos', '#rechner']) assert.ok(start.includes(`href="ausprobieren.html${z}"`), z);
  assert.ok(start.includes('href="ki-mittelstand.html"'));
});
