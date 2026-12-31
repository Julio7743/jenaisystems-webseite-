/* Die drei Tonhäuser auf der Startseite lassen sich öffnen. Bild und Film laden erst beim Öffnen, beim Zeigen wird vorgeladen. */
(function(){
  'use strict';
  var reihe=document.querySelector('#angebote .th-reihe');if(!reihe||!window.HTMLDialogElement)return;
  var ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(navigator.connection||{}).saveData;
  // zeit: Anteil des Films, ab dem der Satz gilt
  var RAUM={
    web:{b:'laden',n:'Gefunden werden',h:'Hier entsteht gerade eine Website.',alt:'Blumenladen mit Theke und vollen Pflanzenregalen. Auf der großen Wandtafel ist eine fertige Website mit drei Blüten zu sehen. Links zeigt eine Person mit grüner Schürze darauf, rechts tippt eine Person im orangefarbenen Pullover auf den Knopf.',
      s:[[.02,'Zuerst der Name','Wer Sie sind und was Sie machen, steht ganz oben.'],[.14,'Dann Fotos und Text','Am besten Bilder aus Ihrem Betrieb.'],[.46,'Ein Knopf zum Anrufen','Er ist auch auf dem Handy leicht zu treffen.'],[.72,'Jemand tippt darauf','Und steht wenig später im Laden.']],
      a:[['Website Start ansehen','#preise'],['Welches Angebot passt?','ausprobieren.html#berater']]},
    chat:{b:'buero',n:'Erreichbar bleiben',h:'Feierabend, und die Fragen sind beantwortet.',alt:'Wohnliches Büro am Abend mit Bücherregal und Stehlampe. Auf dem Bildschirm stehen drei Fragen mit drei Antworten, im blauen Sessel liest jemand ein Buch, daneben steht eine Person mit Brille.',
      s:[[.04,'„Haben Sie Samstag offen?“','Ja, von 8 bis 12 Uhr.'],[.33,'„Kann ich mit Karte zahlen?“','Ja, ab dem ersten Cent.'],[.62,'„Machen Sie auch Hochzeitstorten?“','Ja. Am besten sprechen Sie das persönlich ab, hier ist die Nummer.']],
      f:'Beispiel, erfunden. Der Assistent antwortet nur mit Angaben, die Sie freigegeben haben.',a:[['Selbst eine Frage stellen','#demo'],['Anfragen sortieren lassen','ausprobieren.html#demo-post']]},
    ki:{b:'betrieb',n:'Entlastet werden',h:'Der Papierstapel sortiert sich fast von allein.',alt:'Büro mit einer grünen Sortiermaschine auf einem Förderband. Papiere liegen nach Farben geordnet im Regal, eine Person mit Bart hat eine Liste abgehakt und trinkt Kaffee, eine zweite Person steht links am Band.',
      s:[[.02,'Die Post kommt an','Rechnungen, Anfragen und Lieferscheine durcheinander.'],[.24,'Lesen und vorsortieren','Die KI schlägt vor, wohin etwas gehört.'],[.48,'Ein Mensch schaut darüber','Erst nach dem Haken geht es weiter.'],[.78,'Alles liegt am richtigen Platz','Und es bleibt Zeit für einen Kaffee.']],
      a:[['Rechnung auslesen lassen','ausprobieren.html#demo-rechnung'],['Ersparnis ausrechnen','ausprobieren.html#rechner']]}
  },FOLGE=['web','chat','ki'],spule={},d,akt,her,lauf=0,uhr;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function pfad(r){return'img/welt/i4-'+r.b+'-'}
  function hole(r){var n=r.b;return spule[n]||(spule[n]=fetch('img/welt/film-i4-'+n+'.avif').then(function(a){if(!a.ok)throw 0;return a.blob()}).catch(function(e){delete spule[n];throw e}))}
  function halt(){lauf++;cancelAnimationFrame(uhr);var f=d.querySelector('.i-film');if(f){URL.revokeObjectURL(f.src);f.remove()}}
  function stand(t){var L=d.querySelectorAll('.i-s li'),s=RAUM[akt].s;s.forEach(function(x,i){L[i].classList.toggle('da',t>=x[0]);L[i].classList.toggle('jetzt',t>=x[0]&&(i===s.length-1||t<s[i+1][0])&&t<1)})}
  function spiele(){
    halt();var nr=lauf,r=RAUM[akt],k=d.querySelector('.i-neu');k.disabled=true;k.textContent='Einen Moment …';
    hole(r).then(function(b){
      if(nr!==lauf)return;var i=new Image(),u=URL.createObjectURL(b);i.className='i-film';i.alt='';
      i.onerror=function(){if(nr===lauf)halt();else URL.revokeObjectURL(u);fertig()};
      i.onload=function(){i.onload=null;if(nr!==lauf)return URL.revokeObjectURL(u);d.querySelector('.i-bild').appendChild(i);k.textContent='Läuft …';var a=performance.now();
        (function takt(z){if(nr!==lauf)return;var t=Math.min(1,Math.max(0,(z-a)/6000));stand(t);if(t<1)uhr=requestAnimationFrame(takt);else setTimeout(function(){if(nr===lauf){halt();fertig()}},500)})(a)};
      i.src=u}).catch(function(){if(nr===lauf)fertig()})}
  function fertig(){var k=d.querySelector('.i-neu');k.disabled=false;k.textContent=ruhig&&!d.gespielt?'Film abspielen':'Noch einmal ansehen';d.gespielt=true;stand(1)}
  function zeige(k,fokus){
    akt=k;var r=RAUM[k],b=d.querySelector('.i-bild'),q=el('picture'),s=el('source'),i=new Image(),p=pfad(r);halt();d.dataset.h=k;
    s.type='image/avif';s.srcset=p+'720.avif 720w, '+p+'1440.avif 1440w';s.sizes='(max-width:900px) 100vw, 62vw';i.alt=r.alt;i.width=1440;i.height=926;i.decoding='async';q.append(s,i);i.src=p+'720.webp';b.replaceChildren(q);
    var h=d.querySelector('h2');h.textContent=r.h;d.querySelector('.i-n').textContent=r.n;
    d.querySelector('.i-s').replaceChildren.apply(d.querySelector('.i-s'),r.s.map(function(x){var l=el('li');l.append(el('b','',x[1]),el('span','',x[2]));return l}));
    var f=d.querySelector('.i-fuss');f.textContent=r.f||'';f.hidden=!r.f;
    d.querySelector('.i-w').replaceChildren.apply(d.querySelector('.i-w'),r.a.map(function(x,n){var a=el('a','btn '+(n?'btn-line':'btn-amber'),x[0]);a.href=x[1];return a}));
    d.querySelectorAll('.i-t button').forEach(function(x){var an=x.dataset.k===k,t=x.parentNode;x.setAttribute('aria-pressed',an);if(an)t.scrollLeft=x.offsetLeft-t.offsetLeft-(t.clientWidth-x.offsetWidth)/2});
    if(fokus!==false)h.focus({preventScroll:true});d.querySelector('.i-r').scrollTop=0;d.scrollTop=0;
    if(ruhig){d.gespielt=false;fertig()}else spiele()}
  function baue(){
    d=el('dialog','innen');d.setAttribute('aria-labelledby','innen-h');
    var zu=el('button','i-zu');zu.type='button';zu.setAttribute('aria-label','Haus verlassen');zu.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var r=el('div','i-r'),h=el('h2');h.id='innen-h';h.tabIndex=-1;var t=el('div','i-t');t.setAttribute('role','group');t.setAttribute('aria-label','Haus wechseln');
    FOLGE.forEach(function(k){var b=el('button','',RAUM[k].n);b.type='button';b.dataset.k=k;b.addEventListener('click',function(){if(k!==akt)zeige(k,false)});t.append(b)});
    var neu=el('button','i-neu');neu.type='button';neu.addEventListener('click',spiele);
    var txt=el('div','i-text');txt.append(el('p','i-n'),h,el('ol','i-s'),el('p','i-fuss'));var unten=el('div','i-u');unten.append(neu,el('div','i-w'));r.append(el('div','i-bild'),txt,unten);d.append(zu,t,r);document.body.append(d);
    zu.addEventListener('click',function(){d.close()});
    d.addEventListener('click',function(e){if(e.target===d)d.close();var a=e.target.closest&&e.target.closest('.i-w a');if(a){her=null;d.close()}});
    d.addEventListener('close',function(){halt();document.documentElement.classList.remove('drinnen');if(her)her.focus({preventScroll:true})})}
  [].forEach.call(reihe.children,function(li){
    var k=li.dataset.h;if(!RAUM[k])return;
    var b=el('button','hinein');b.type='button';b.append(el('span','','Hineinschauen'));b.setAttribute('aria-label','Hineinschauen: '+RAUM[k].n);b.setAttribute('aria-haspopup','dialog');var ground=li.querySelector('.th-house-ground');(ground||li).append(b);li.classList.add('betretbar');
    function auf(){if(!d)baue();her=b;document.documentElement.classList.add('drinnen');if(!d.open)d.showModal();zeige(k)}
    b.addEventListener('click',auf);
    // Auch Dach, Schaufenster und Wand öffnen das Haus. Text, Links und Preistafel bleiben, was sie sind.
    li.addEventListener('click',function(e){if(e.target.closest('a,button,summary,p,.tf'))return;auf()});
    var vor=function(){if(!ruhig)hole(RAUM[k]).catch(function(){})};b.addEventListener('pointerenter',vor,{once:true});b.addEventListener('focus',vor,{once:true})});
})();
