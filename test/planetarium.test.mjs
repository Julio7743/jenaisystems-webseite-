// Alle Motive auf der Kugel prüfen, auch an der Naht zwischen 359 und 0 Grad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../site/' + name, import.meta.url), 'utf8');
const quelle = read('kuppel.js');
const listen = [...read('index.html').matchAll(/<li data-b="(\w+)" data-t=/g)].map(m => m[1]);
const geometrie = quelle.slice(quelle.indexOf('var FORM='), quelle.indexOf('/* ---- Selbsttest:'));
const normal = quelle.match(/function normal\(v\).*$/m)[0];
const { FORM, platz, richtung } = new Function(
  'var R=Math.PI/180;\n' + normal + '\n' + geometrie + '\nreturn { FORM, platz, richtung }'
)();

test('Genau ein Sternbild je Leistung und gültige Linienzüge, auch ab Punkt zehn', () => {
  assert.equal(listen.length, 13);
  assert.deepEqual(Object.keys(FORM).sort(), listen.slice().sort());
  for (const [motiv, punkte, zuege] of Object.values(FORM)) {
    assert(punkte.some(p => p[2] === 1) && punkte.some(p => p[2] === -1), motiv);
    const erreicht = new Set();
    for (const zug of zuege) {
      assert(zug.length >= 2, motiv);
      for (const [i, id] of zug.entries()) {
        assert(Number.isInteger(id) && punkte[id], motiv + ' ' + id);
        if (i) assert.notEqual(id, zug[i - 1], motiv);
        erreicht.add(id);
      }
    }
    assert.equal(erreicht.size, punkte.length, motiv);
  }
});

test('Alle Punkte bleiben auf der Einheitskugel und um ihr Motiv gruppiert', () => {
  for (const [motiv, punkte] of Object.values(FORM)) {
    for (const az of [-360, -1, 0, 90, 180, 270, 359, 360]) {
      for (const h of [6, 24, 43, 76]) {
        const c = richtung(az, h);
        for (const p of punkte) {
          const v = platz(p, { az, h });
          assert(Math.abs(Math.hypot(...v) - 1) < 1e-8, motiv);
          assert(v.reduce((s, x, i) => s + x * c[i], 0) > Math.cos(15 * Math.PI / 180), motiv);
        }
      }
    }
  }
});

test('Escape beim Laden lässt den nächsten Einstieg und seinen Auslöser bestehen', async () => {
  const welt = read('welt.js');
  const eingang = welt.slice(welt.indexOf('var wartet=null;'), welt.indexOf("if(tor)tor.addEventListener"));
  const tasten = new Set(), aufrufe = [];
  let geladen;
  const download = new Promise(resolve => { geladen = resolve; });
  const rein = new Function('hol', 'Kuppel', 'addEventListener', 'removeEventListener', 'bewegt',
    eingang + '\nreturn rein;')(
    () => download, { auf: o => aufrufe.push(o) }, (_, f) => tasten.add(f), (_, f) => tasten.delete(f), true
  );
  const knopf = () => ({
    setAttribute(k, v) { this[k] = v; },
    removeAttribute(k) { delete this[k]; }
  });
  const tor = knopf(), fragen = knopf(), klick = { preventDefault() {} };
  rein(klick, false, tor);
  for (const f of tasten) f({ key: 'Escape' });
  assert.equal(tor['aria-busy'], undefined);
  rein(klick, true, fragen);
  geladen();
  await download;
  assert.equal(aufrufe.length, 1);
  assert.equal(aufrufe[0].von, fragen);
  assert.equal(aufrufe[0].test, true);
  assert.equal(fragen['aria-busy'], undefined);
  assert.equal(tasten.size, 0);
});
