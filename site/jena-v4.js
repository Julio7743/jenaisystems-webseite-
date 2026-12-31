/* V4: Himmel, Sonne, Mond und Wolken entstehen im Browser, die Stadt davor ist gerendert und freigestellt.
   Eine Zahl x (0 bis 1, Regler #zeit) steuert alles; ohne Eingriff folgt sie dem Sonnenstand in Jena.
   Ruhezustand: genau ein Film der vorherrschenden Stimmung. Beim Ziehen, bei Pause, weniger Bewegung oder fehlender Unterstützung stehen vollständige Standbilder. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, S = window.Himmel, held = D.querySelector('.buehne:not(.sub)'), buehne = held && held.querySelector('.b-stadt-v3');
  if (!S || !buehne) return;
  var schmal = matchMedia('(max-width: 700px)'), reduziert = matchMedia('(prefers-reduced-motion: reduce)'), eng = matchMedia('(max-width: 900px)'), netz = navigator.connection || {};
  var ORDNER = 'img/stadt-v4/', V = '?v=1', VW = S.winter ? '?v=2' : V, W = S.winter ? '-winter' : '', FILM = true, FOLGE = ['nacht', 'morgen', 'tag', 'abend'];
  var x = S.x, vorn = S.vorn(x), vonHand = !!S.fest, zieht = 0, daSicht = true;
  function el(t, k, wo) { var e = D.createElement(t); e.className = k; e.setAttribute('aria-hidden', 'true'); if (wo) wo.appendChild(e); return e; }
  function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }
  function kurve(P, v) { for (var i = 1; i < P.length; i++) if (v <= P[i][0]) { var a = P[i - 1], b = P[i], u = klemm((v - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map(function (q, k) { return q + (b[k + 1] - q) * u; }); } return P[P.length - 1].slice(1); }
  function laden(u) { return new Promise(function (ja, nein) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).catch(function () {}).then(function () { ja(i); }); }; i.onerror = nein; i.src = u; }); }
  function steht() { return reduziert.matches || H.classList.contains('still'); }

  /* ---- Himmel ---- */
  var himmel = held.querySelector('.v4-himmel'), sterne = el('canvas', 'v4-sterne', himmel), platten = buehne.querySelector('.v4-platten');
  var bahn = el('div', 'v4-bahn'), sonne = el('i', 'v4-sonne', bahn), mond = el('i', 'v4-mond', bahn); buehne.insertBefore(bahn, buehne.firstChild);
  var wolken = el('div', 'v4-wolken'); buehne.insertBefore(wolken, platten); var glut = el('i', 'v4-glut', buehne), schleier = el('i', 'v4-schleier'); himmel.after(schleier); // hinter der Stadt, vor dem Himmel
  function textEnde() { var p = held.querySelector('.b-text p'), h = himmel.getBoundingClientRect(); if (p && h.height) schleier.style.setProperty('--text-u', Math.round(p.getBoundingClientRect().bottom - h.top + 6) + 'px'); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(textEnde);
  function malSterne() {
    textEnde(); var r = himmel.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), c = sterne.getContext('2d'), s = 7; if (!r.width) return;
    function zu() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    sterne.width = r.width * d; sterne.height = r.height * d;
    for (var i = 0, n = Math.round(r.width * r.height / 7000); i < n; i++) { var px = zu() * sterne.width, py = Math.pow(zu(), 1.4) * sterne.height * .62, g = (.45 + 1.0 * Math.pow(zu(), 5)) * d; c.globalAlpha = (.25 + .75 * zu()) * (1 - py / (sterne.height * .66)); c.fillStyle = zu() < .25 ? '#ffe6c2' : '#eaf1ff'; c.beginPath(); c.arc(px, py, g, 0, 7); c.fill(); }
  }
  // Sonne: Morgens steigt sie links hinter dem Berg auf, tagsüber steht sie hoch rechts, abends sinkt sie rechts hinter den Berg. [x, Lage %, Höhe %]
  var BAHN = { q: [[0, 45.6, 56], [.045, 45.6, 52], [.10, 45.8, 44.5], [.17, 46.6, 34], [.21, 50, 24], [.30, 60, 8], [.42, 70, 5], [.54, 91, 14], [.60, 91.2, 26], [.66, 90.8, 34], [.72, 90.3, 42.5], [.79, 89.8, 52], [1, 89.8, 60]],
    h: [[0, 9, 60], [.045, 9, 56], [.10, 9.5, 50], [.17, 12, 43], [.21, 18, 38], [.30, 72, 35.5], [.42, 80, 35], [.54, 88, 34.5], [.60, 91, 36], [.66, 92, 41], [.72, 93, 46], [.79, 93, 55], [1, 93, 60]] };
  var wolkeDa = {};
  function wolke(k, a) { var e = wolkeDa[k]; if (!e) { if (a < .02) return; e = wolkeDa[k] = el('i', '', wolken); e.style.opacity = 0; laden(ORDNER + 'wolken-' + k + (schmal.matches ? '-klein' : '') + '.avif' + V).then(function (i) { e.style.backgroundImage = 'url("' + i.src + '")'; e.da = true; e.style.opacity = e.soll; }).catch(function () {}); } e.soll = a.toFixed(3); if (e.da) e.style.opacity = e.soll; }
  // Innerhalb einer Stimmung wandert die Helligkeit langsam mit, zum Wechsel hin nähern sich die Fassungen an: [x, Helligkeit, Sättigung]
  var TON = { nacht: [[0, 1, 1], [.03, 1.16, 1]], nacht2: [[.80, 1.14, 1], [.88, 1, 1]], morgen: [[.02, .80, .92], [.10, .97, 1], [.15, 1, 1], [.22, 1.07, 1]], tag: [[.21, .95, .96], [.30, 1, 1], [.50, 1, 1], [.59, .97, 1.05]], abend: [[.58, 1.10, .92], [.68, 1, 1], [.73, .97, 1], [.82, .76, .95]] };
  function himmelStellen() {
    var a = S.anteile(x), p = kurve(BAHN[schmal.matches ? 'h' : 'q'], x), rot = Math.max(a.morgen, a.abend); S.male(x); if (innerWidth > 700 && innerWidth <= 1100 && innerHeight >= innerWidth) p = [p[0] + 22 * klemm(1 - Math.abs(x - .34) / .2, 0, 1), p[1]]; // Tablet hochkant: Sonne neben, nicht hinter der Überschrift
    sonne.style.transform = glut.style.transform = ''; [sonne, glut].forEach(function (e) { e.style.left = p[0] + '%'; e.style.top = p[1] + '%'; });
    sonne.style.opacity = klemm(1 - a.nacht * 1.4, 0, 1).toFixed(3); sonne.style.setProperty('--rot', rot.toFixed(3)); sonne.classList.toggle('abends', x > .5);
    glut.style.opacity = (rot * klemm(1 - Math.abs(x < .5 ? x - .11 : x - .70) / .11, 0, 1)).toFixed(3); glut.classList.toggle('abends', x > .5);
    mond.style.opacity = a.nacht.toFixed(3); sterne.style.opacity = Math.pow(a.nacht, 1.5).toFixed(3);
    FOLGE.forEach(function (k) { wolke(k, a[k]); });
    var t = kurve(TON[vorn === 'nacht' && x > .5 ? 'nacht2' : vorn], x), f = zieht || Math.abs(t[0] - 1) < .012 && Math.abs(t[1] - 1) < .012 ? '' : 'brightness(' + t[0].toFixed(3) + ') saturate(' + t[1].toFixed(3) + ')';
    if (platten.style.filter !== f) { platten.style.filter = f; H.style.setProperty('--ton', f || 'none'); }
  }

  /* ---- Standbilder der Stadt ---- */
  var bilder = {}, erst = platten.querySelector('.v4-erst'); // .v4-erst zeigt schon das Bild der Startstimmung (start-v4.js)
  bilder[vorn] = { e: erst, da: true };
  function bild(k) { var b = bilder[k]; if (b) return b; b = bilder[k] = { e: el('i', 'b-v4', null), da: false }; b.e.style.opacity = 0; platten.insertBefore(b.e, platten.querySelector('video')); laden(S.platte(k)).then(function (i) { b.e.style.backgroundImage = 'url("' + i.src + '")'; b.da = true; stelle(); }).catch(function () { delete bilder[k]; b.e.remove(); }); return b; }
  function standbilder(verdeckt) {
    if (verdeckt) { FOLGE.forEach(function (k) { if (bilder[k]) bilder[k].e.style.opacity = 0; }); return; }
    var a = S.anteile(x), unten = null, oben = null;
    FOLGE.forEach(function (k) { if (a[k] > .004) { bild(k); if (!unten || a[k] > a[unten]) { oben = unten; unten = k; } else oben = k; } });
    if (unten && !bilder[unten].da) { var alt = FOLGE.filter(function (k) { return bilder[k] && bilder[k].da && +bilder[k].e.style.opacity !== 0; })[0]; if (alt) { unten = alt; oben = null; } }
    // Das stärkere Bild liegt deckend unten, das schwächere blendet darüber: Die Stadt scheint nie durch
    FOLGE.forEach(function (k) { var b = bilder[k]; if (!b) return; b.e.style.zIndex = k === oben ? 2 : 1; b.e.style.opacity = k === unten ? 1 : k === oben && b.da ? a[k].toFixed(3) : 0; });
  }

  /* ---- Film: beginnt mit genau dem Bild, das als Standbild steht ---- */
  var film = null, schnee = null, untauglich = !FILM || !!netz.saveData || /2g/.test(netz.effectiveType || "") || !D.createElement('video').canPlayType || !D.createElement('video').canPlayType('video/webm; codecs="vp9"'), geladen = D.readyState === 'complete';
  // Safari und andere spielen VP9 ohne Alpha. Oben links ist Himmel: Ist er deckend, bleibt es beim Standbild.
  function durchsichtig(v) { try { var c = D.createElement('canvas'); c.width = c.height = 1; var q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(v, 0, 0, 8, 8, 0, 0, 1, 1); return q.getImageData(0, 0, 1, 1).data[3] < 40; } catch (e) { return false; } }
  function video(datei) { var v = el('video', 'b-v4'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.style.opacity = 0; v.src = ORDNER + datei + V; return v; }
  function stimmtFormat() { return schmal.matches ? '390' : '1440'; }
  function spieleFilm(k) {
    var name = 'film-' + stimmtFormat() + '-' + k + W; if (film && film.name === name) { var f0 = film; if (f0.v.paused) f0.v.play().catch(function () {}); if (f0.da && +f0.v.style.opacity !== 1) { f0.v.style.transitionDuration = '.7s'; f0.v.style.opacity = 1; setTimeout(function () { if (film === f0) { f0.v.style.transitionDuration = ''; stelle(); } }, 800); } return; }
    var n = { name: name, v: video(name + '.webm'), da: false }, alt = film && film.da ? film : null, fertig = false;
    if (film && !alt) film.v.remove(); platten.appendChild(n.v); n.v.style.zIndex = 4;
    if (alt) alt.v.style.zIndex = 3; film = n;
    function los() {
      if (film !== n || fertig) return; if (!durchsichtig(n.v)) { untauglich = true; stelle(); return; } fertig = true;
      if (alt) n.v.currentTime = (alt.v.currentTime + .05) % (n.v.duration || 8); // Wechsel der Stimmung: gleiche Stelle der Schleife
      setTimeout(function () { if (film !== n) return; n.da = true; n.v.style.transitionDuration = alt ? '2.6s' : '.7s'; n.v.style.opacity = 1; setTimeout(function () { if (alt) alt.v.remove(); if (film === n) { n.v.style.transitionDuration = ''; stelle(); } }, alt ? 2700 : 800); }, alt ? 160 : 30);
    }
    n.v.addEventListener('playing', los); n.v.addEventListener('error', function () { if (film === n) { untauglich = true; stelle(); } });
    n.v.play().catch(function () {});
  }
  function halteFilm(gleich) { if (!film) return; var f = film; if (gleich) { if (!f.v.paused) f.v.pause(); return; } f.v.style.opacity = 0; if (!f.weg) f.weg = setTimeout(function () { f.v.pause(); try { f.v.currentTime = 0; } catch (e) {} f.weg = 0; if (f !== film) f.v.remove(); }, 450); }
  function schneien(an) {
    if (!W || untauglich) { if (schnee) { schnee.remove(); schnee = null; } return; } if (an && !schnee) { schnee = video('schneefall-' + stimmtFormat() + '.webm'); schnee.className = 'v4-schnee'; buehne.appendChild(schnee); schnee.addEventListener('playing', function () { if (schnee.da) return; schnee.da = durchsichtig(schnee); if (schnee.da) schnee.style.opacity = 1; else schnee.pause(); }); schnee.addEventListener('error', function () { schnee.kaputt = true; }); }
    if (!schnee || schnee.kaputt) return; if (an) { if (schnee.paused && (schnee.da || schnee.da === undefined)) schnee.play().catch(function () {}); if (schnee.da) schnee.style.opacity = 1; } else { if (steht()) schnee.style.opacity = 0; if (!schnee.paused) schnee.pause(); }
  }
  function stelle() {
    vorn = S.vorn(x); himmelStellen(); var darf = !untauglich && geladen && !steht() && !zieht;
    if (film && film.weg && darf) { clearTimeout(film.weg); film.weg = 0; }
    if (darf && daSicht && !D.hidden) spieleFilm(vorn); else halteFilm(darf);
    if (untauglich && film) { film.v.remove(); film = null; }
    var verdeckt = darf && film && film.da && +film.v.style.opacity === 1 && !film.v.style.transitionDuration; standbilder(verdeckt);
    schneien(geladen && !steht() && !netz.saveData && daSicht && !D.hidden); H.classList.toggle('v4-steht', steht() || !daSicht);
    FOLGE.forEach(function (k) { H.classList.toggle('zeit-' + k, k === vorn); }); H.style.setProperty('--platte-u', 'url("' + S.platte(vorn) + '")'); gegend(vorn);
  }

  /* ---- Angebotshäuser und Wiese: je Stimmung ein Bild, Wechsel mit weicher Blende ---- */
  var J = D.querySelector('#angebote .jena'), nah = false, karten = [].slice.call(D.querySelectorAll('#angebote .th-reihe > .th[data-h]')).filter(function (k) { return /^(web|chat|ki)$/.test(k.dataset.h); });
  var tal = J && !eng.matches ? J : null;
  function schicht(wo, klasse, url, art) { // neues Bild erst laden, dann über das alte blenden
    var g = wo['_' + klasse] = wo['_' + klasse] || {}; if (g.url === url) return; g.url = url;
    laden(url).then(function () { if (g.url !== url) return; var e = D.createElement('div'), alt = g.e; e.className = klasse; e.setAttribute('aria-hidden', 'true'); e.style[art] = 'url("' + url + '")';
      if (alt) { e.style.opacity = 0; alt.after(e); e.getBoundingClientRect(); e.style.opacity = 1; setTimeout(function () { alt.remove(); }, 2700); } else wo.insertBefore(e, wo.firstChild); g.e = e; }).catch(function () { if (g.url === url) g.url = ''; });
  }
  function hausform(karte) { var u = karte.getBoundingClientRect().width / 8, m = karte.querySelector('.th-house-middle'), h = m ? m.getBoundingClientRect().height / u : 11; return h > 13.8 ? '320' : schmal.matches ? '390' : '1440'; }
  function gegend(k) {
    if (!nah) return;
    karten.forEach(function (c, i) { schicht(c, 'v4-haus', ORDNER + 'haus-' + c.dataset.h + '-' + hausform(c) + '-' + k + W + '.avif' + V, 'borderImageSource'); if (eng.matches) schicht(c, 'v4-tal', ORDNER + 'wiese-m' + (i + 1) + '-' + k + W + '.avif' + VW, 'backgroundImage'); });
    if (J && !eng.matches) schicht(J, 'v4-tal', ORDNER + 'wiese-' + k + W + '.avif' + VW, 'backgroundImage');
    fenster(k);
  }
  karten.forEach(function (c) { c.dataset.v4 = '1'; if (window.ResizeObserver) new ResizeObserver(function () { gegend(vorn); }).observe(c); });
  if (J) { if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { io.disconnect(); nah = true; gegend(vorn); } }, { rootMargin: '1200px 0px' }); io.observe(J); } else { nah = true; } }
  // Schaufenster und Schornsteine: kleine bewegte AVIF über dem Hausbild. Sie laufen nur, solange die Karte zu sehen ist; bei Pause verschwinden sie und das vollständige Standbild bleibt.
  function fenster(k) {
    var darf = !steht() && !netz.saveData && geladen;
    karten.forEach(function (c) {
      ['fenster', 'rauch'].forEach(function (art) {
        var f = c['_' + art], url = ORDNER + art + '-' + c.dataset.h + (art === 'fenster' ? '-' + k : '') + '.avif' + V;
        if (!darf || !c.imBild) { if (f) { f.remove(); c['_' + art] = null; } return; }
        if (f && f.url === url) return;
        var n = new Image(); n.url = url; n.alt = ''; n.className = 'v4-' + art + ' v4-klein'; n.setAttribute('aria-hidden', 'true'); n.style.opacity = 0; c['_' + art] = n; c.insertBefore(n, c.querySelector('.th-house-upper'));
        n.onload = function () { requestAnimationFrame(function () { n.style.opacity = 1; }); if (f) setTimeout(function () { f.remove(); }, 2700); }; n.onerror = function () { n.remove(); }; n.src = url;
      });
    });
  }
  if (window.IntersectionObserver) { var ib = new IntersectionObserver(function (e) { e.forEach(function (q) { q.target.imBild = q.isIntersecting; }); fenster(vorn); }, { rootMargin: '80px 0px' }); karten.forEach(function (c) { ib.observe(c); }); }

  /* ---- Bedienung: Regler, Pause, Kuppel ---- */
  var uhr = D.querySelector('.uhr'), alt = D.getElementById('zeit'), regler = null, wort = D.querySelector('.zeitwort'), ruhe = 0;
  function name(v) { return v < .035 || v > .815 ? 'Nacht' : v < .2175 ? 'Morgenröte' : v < .33 ? 'Vormittag' : v < .43 ? 'Mittag' : v < .585 ? 'Nachmittag' : 'Abendröte'; }
  function stunde(v) { var t = S.start, s = S.sonne(t), n0 = +t - s.jetzt * 6e4, best = 0, ab = 9; for (var m = Math.max(0, s.auf - 90); m < 1430; m += 5) { var q = Math.abs(S.stand(new Date(n0 + m * 6e4)) - v); if (q < ab) { ab = q; best = m; } } return new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: 'numeric', hourCycle: 'h23' }).format(new Date(n0 + best * 6e4 + 18e5)).replace(/\D+/g, '').replace(/^0(?=.)/, ''); }
  function beschrifte() { if (!regler) return; regler.value = Math.round(x * 1000); var n = name(x); if (wort && wort.textContent !== n) wort.textContent = n; regler.setAttribute('aria-valuetext', n + ', etwa ' + stunde(x) + ' Uhr'); }
  function setze(v, hand) { x = klemm(v, 0, 1); if (hand) { vonHand = true; clearTimeout(ruhe); zieht = 1; ruhe = setTimeout(function () { zieht = 0; stelle(); }, 900); } stelle(); beschrifte(); }
  if (alt) {
    regler = alt.cloneNode(true); alt.replaceWith(regler); if (uhr) uhr.hidden = false; // welt.js bedient den alten Regler der früheren Szene
    var bestellt = false; regler.addEventListener('input', function () { if (bestellt) return; bestellt = true; requestAnimationFrame(function () { bestellt = false; setze(regler.value / 1000, true); }); });
    regler.addEventListener('keydown', function (e) { var k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -4, PageUp: 4, Home: -99, End: 99 }[e.key]; if (!k) return; e.preventDefault(); setze(x + k * .025, true); });
  }
  if (!reduziert.matches) {
    var leiste = held.querySelector('.b-leiste'), k = D.createElement('button'), halt = false; k.type = 'button'; k.className = 'halt'; k.innerHTML = '<i aria-hidden="true"></i>';
    var text = function () { var t = halt ? 'Bewegungen fortsetzen' : 'Bewegungen anhalten'; k.setAttribute('aria-label', t); k.title = t; H.classList.toggle('still', halt); };
    k.addEventListener('click', function () { halt = !halt; text(); D.dispatchEvent(new Event('ruhe')); }); text(); leiste.appendChild(k);
  }
  held.addEventListener('click', function (e) { // Tippen auf die Kuppel öffnet das Planetarium, wie bisher
    if (e.target.closest('a,button,input,label')) return; var r = platten.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100, q = schmal.matches ? [24, 50, 14, 4.4] : [15.3, 66, 9.4, 9];
    if (Math.pow((px - q[0]) / q[2], 2) + Math.pow((py - q[1]) / q[3], 2) < 1) { var a = held.querySelector('.k-auf'); if (a) a.click(); }
  });

  /* ---- Ablauf ---- */
  setInterval(function () { if (!vonHand && !D.hidden) { var v = S.stand(new Date(+S.start + performance.now())); if (Math.abs(v - x) > .0004) setze(v); } }, 15000);
  D.addEventListener('visibilitychange', stelle); D.addEventListener('ruhe', stelle); reduziert.addEventListener('change', stelle);
  schmal.addEventListener('change', function () { FOLGE.forEach(function (q) { var b = bilder[q]; if (b && b.e !== erst) b.e.remove(); }); bilder = {}; erst.style.opacity = 0; if (film) { film.v.remove(); film = null; } if (schnee) { schnee.remove(); schnee = null; } for (var q in wolkeDa) wolkeDa[q].remove(); wolkeDa = {}; S.schmal = schmal.matches; malSterne(); stelle(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { daSicht = e[e.length - 1].isIntersecting; stelle(); }).observe(held);
  var neu = 0; addEventListener('resize', function () { clearTimeout(neu); neu = setTimeout(malSterne, 200); });
  if (!geladen) addEventListener('load', function () { setTimeout(function () { geladen = true; stelle(); }, 250); });
  malSterne(); stelle(); beschrifte();
  window.JenaStadtV4 = { setze: setze, stelle: stelle, stand: function () { return { x: x, vorn: vorn, film: film && film.da ? film.name : null, untauglich: untauglich, zieht: !!zieht }; }, video: function () { return film && film.v; }, schnee: function () { return schnee; } };
})();
