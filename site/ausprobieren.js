/* Seite „Ausprobieren“: Angebotsberater, vier Demos und Einsparungsrechner. Gerechnet und entschieden wird in logik.js.
   Alles läuft im Browser. Diese Datei sendet und speichert nichts. */
(function(){
  'use strict';
  var L=window.JenaiLogik;if(!L)return;
  var ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,r){return(r||document).querySelector(s)}
  function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function leg(e){var k=[].slice.call(arguments,1);e.replaceChildren.apply(e,k);return e}
  function euro(x,cent){var r=cent?x:Math.round(x),f=Math.abs(r).toLocaleString('de-DE',cent?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0});return(r<0?'−':'')+f+'\u00a0€'}
  function zahl(x,n){return x.toLocaleString('de-DE',{maximumFractionDigits:n==null?1:n})}
  function auf(e){if(!ruhig&&e.animate)e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)'})}
  // Schreibt einen Absatz ins Kontaktfeld, ohne Eigenes zu überschreiben. Senden muss man selbst.
  var letzter='';
  function notiz(t){var m=$('#f-msg');if(!m)return;var v=m.value;if(letzter&&v.indexOf(letzter)>=0)v=v.replace(letzter,t);else v=v.trim()?v.trim()+'\n\n'+t:t;m.value=v.slice(0,5000);letzter=t}

  /* ---- Angebotsberater ---- */
  (function(){
    var be=$('#be'),inh=$('#be-inhalt'),vor=$('#be-daten').content,a={},i=0;be.hidden=false;
    function kopf(n,text){$('#be-n').textContent=text;$$('.be-l i',be).forEach(function(x,k){x.classList.toggle('an',k<n)});$('#be-z').hidden=n<=1&&i===0;$('#be-neu').hidden=i===0}
    function frage(fokus){
      var W=L.weg(a),k=W[i],f=L.FRAGEN[k],h=el('h3','',f[0]),g=el('div','be-w');h.tabIndex=-1;h.id='be-f';g.setAttribute('role','group');g.setAttribute('aria-labelledby','be-f');
      f[1].forEach(function(o){var b=el('button','try-chip',o[1]);b.type='button';if(a[k]===o[0])b.setAttribute('aria-pressed','true');b.addEventListener('click',function(){
        if(k==='ziel'&&a.ziel!==o[0])a={};a[k]=o[0];i++;if(i<5)frage(true);else ergebnis()});g.append(b)});
      leg(inh,h,g);kopf(i+1,'Frage '+(i+1)+' von 5');if(fokus){h.focus({preventScroll:true});auf(inh);sicht()}}
    function sicht(){var r=be.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.7)be.scrollIntoView({block:'start',behavior:ruhig?'auto':'smooth'})}
    function karte(k){return document.importNode($('[data-a="'+k+'"]',vor),true)}
    function ergebnis(){
      var e=L.empfehle(a),k=karte(e.angebot),h=$('h3',k),name=h.textContent.replace(/\u00ad/g,''),box=el('div','be-e'),w=el('div','be-g'),u=el('ul');h.tabIndex=-1;
      e.gruende.forEach(function(t){u.append(el('li','',t))});w.append(el('h4','','Warum wir das empfehlen'),u);
      var b=el('a','btn btn-amber',e.angebot==='check'?'Kostenlos anfordern':e.angebot==='gespraech'?'Erstgespräch vereinbaren':'Unverbindlich anfragen');b.href='#kontakt';b.dataset.thema=k.dataset.t;
      b.addEventListener('click',function(){notiz('Empfehlung aus dem Angebotsberater: '+name.replace(/\u2011/g,'-')+'\n'+L.weg(a).map(function(q){var f=L.FRAGEN[q];return f[0]+' '+f[1].filter(function(o){return o[0]===a[q]})[0][1]}).join('\n'))});
      var link=$('a',k),bt=el('div','btns');link.className='mehr-l';bt.append(b,link);k.append(bt);box.append(k,w);
      if(e.danach){var d=karte(e.danach),z=el('p','be-d');z.append(el('b','',e.danach==='projekt'||e.danach==='check'||e.danach==='gespraech'||e.danach==='analyse'?'Auch möglich: ':'Danach vielleicht: '));var l=$('a',d);l.className='';l.textContent=$('h3',d).textContent;z.append(l,' (',$('.pr',d).textContent.replace(/^Kostenlos$/,'kostenlos').replace(/^Individuell/,'individuell').replace(/^Einrichtung/,'Einrichtung'),')');w.append(z)}
      if(e.angebot!=='gespraech'&&e.angebot!=='check')w.append(el('p','be-d','Unsicher? Das Erstgespräch ist kostenlos und verpflichtet zu nichts.'));
      leg(inh,box);kopf(5,'Unsere Empfehlung');$('#be-sag').textContent='Empfehlung: '+name;h.focus({preventScroll:true});auf(inh);sicht()}
    $('#be-z').addEventListener('click',function(){if(i>0){i--;frage(true)}});
    $('#be-neu').addEventListener('click',function(){a={};i=0;$('#be-sag').textContent='';frage(true)});
    frage(false);
  })();

  /* ---- Demos: Reiter ---- */
  $('#de').hidden=false;
  var R=$$('[role=tab]'),lauf={};
  function reiter(t,fokus){R.forEach(function(x){var an=x===t;x.setAttribute('aria-selected',an);x.tabIndex=an?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!an});if(fokus)t.focus();if(t.parentNode.scrollWidth>t.parentNode.clientWidth)t.parentNode.scrollTo({left:t.offsetLeft-20,behavior:ruhig?'auto':'smooth'})}
  R.forEach(function(t,n){t.addEventListener('click',function(){reiter(t)});t.addEventListener('keydown',function(e){var z={ArrowRight:n+1,ArrowLeft:n-1,Home:0,End:R.length-1}[e.key];if(z==null)return;e.preventDefault();reiter(R[(z+R.length)%R.length],true)})});
  function sprung(){var t=R.filter(function(x){return'#'+x.id===location.hash})[0];if(t)reiter(t)}
  addEventListener('hashchange',sprung);sprung();
  // Schritte nacheinander, mit Abbruch, wenn dieselbe Demo neu startet
  function folge(name,n,ms,tu,ende){var nr=lauf[name]=(lauf[name]||0)+1,i=0;(function los(){if(nr!==lauf[name])return;if(i>=n)return ende&&ende();tu(i++);if(ruhig)los();else setTimeout(los,ms)})()}
  function halt(name){lauf[name]=(lauf[name]||0)+1}
  function wahl(box,L_,tu){L_.forEach(function(x,n){var b=el('button','chip',x[1]);b.type='button';b.setAttribute('aria-pressed',x[2]?'true':'false');b.addEventListener('click',function(){$$('button',box).forEach(function(y){y.setAttribute('aria-pressed',y===b)});tu(x[0],n)});box.append(b)})}

  /* 1. Rechnung */
  (function(){
    var r,q,wert,frei,los=$('#re-los'),sag=$('#re-sag');
    var F=[['von','Rechnung von'],['nr','Rechnungsnummer'],['datum','Rechnungsdatum'],['ziel','Zahlungsziel'],['netto','Netto'],['steuer','Umsatzsteuer'],['brutto','Gesamtbetrag']];
    function stelle(k,t){var s=el('span','st',t);s.dataset.k=k;return s}
    function zeile(a,b,c){var d=el('div',c);d.append(a,b);return d}
    function waehle(id){
      halt('re');r=L.RECHNUNGEN.filter(function(x){return x.id===id})[0];q=L.rechnung(r);frei=false;
      wert={von:r.von,nr:r.nr,datum:r.datum,ziel:r.ziel,netto:euro(q.netto,1),steuer:euro(q.steuer,1),brutto:euro(q.steht,1)};
      var k=el('div','bl-k');k.append(stelle('von',r.von),el('small','',r.ort),el('small','','An: '+r.an));
      var t=el('p','bl-t','Rechnung '),m=el('p','bl-m');t.append(stelle('nr',r.nr));m.append('Datum: ',stelle('datum',r.datum));if(r.ziel)m.append(el('br'),'Zahlbar bis: ',stelle('ziel',r.ziel));
      var u=el('ul','bl-p');r.pos.forEach(function(p){var l=el('li');l.append(el('span','',p[1]+' × '+p[0]),el('span','',euro(p[1]*p[2],1)));u.append(l)});
      var s=el('div','bl-s');s.append(zeile(el('span','','Netto'),stelle('netto',wert.netto)),zeile(el('span','','Umsatzsteuer '+r.satz+' %'),stelle('steuer',wert.steuer)),zeile(el('b','','Gesamt'),stelle('brutto',wert.brutto),'ge'));
      leg($('#re-beleg'),k,t,m,u,s);leg($('#re-felder'),el('p','leer','Hier erscheinen gleich die Felder für Ihre Buchhaltung.'));los.textContent='Rechnung auslesen';los.disabled=false;sag.textContent=''}
    function feld(f){
      var h=q.hinweise.filter(function(x){return x.feld===f[0]})[0],d=el('div','fe'+(h?' pruef':'')),id='re-'+f[0],l=el('label','',f[1]),i=el('input'),z=el('p','hinw');l.htmlFor=id;i.id=id;i.value=wert[f[0]];i.maxLength=60;i.autocomplete='off';i.setAttribute('aria-describedby',id+'-h');z.id=id+'-h';
      z.textContent=h?h.text+(h.soll?' Nachgerechnet sind es '+euro(h.soll,1)+'.':' Bitte ergänzen oder nachfragen.'):'';if(!i.value)i.placeholder='Nicht gefunden';d.append(l,i,z);
      if(h){var c=el('label','ok-c'),k=el('input');k.type='checkbox';c.append(k,' Geprüft');d.append(c);k.addEventListener('change',function(){d.classList.toggle('klar',k.checked);stand()})}
      return d}
    function offen(){return $$('#re-felder .pruef:not(.klar)').length}
    function stand(){var o=offen();los.disabled=o>0;sag.textContent=o?(o===1?'Eine Stelle':'Zwei Stellen')+' bitte prüfen. Erst danach lässt sich die Rechnung freigeben.':'Alles geprüft. Jetzt entscheiden Sie.'}
    los.addEventListener('click',function(){
      if(frei){halt('re');$$('#re-felder input').forEach(function(x){x.disabled=true});sag.textContent='Freigegeben. In einem echten Ablauf läge die Rechnung jetzt bei der Buchhaltung.';los.textContent='Noch einmal ansehen';frei=null;return}
      if(frei===null){waehle(r.id);return}
      los.disabled=true;los.textContent='Liest …';leg($('#re-felder'));sag.textContent='';
      folge('re',F.length,420,function(n){$$('#re-beleg .st').forEach(function(s){s.classList.toggle('hell-an',s.dataset.k===F[n][0]);if(s.dataset.k===F[n][0])s.classList.add('gelesen')});var d=feld(F[n]);$('#re-felder').append(d);auf(d)},function(){
        $$('#re-beleg .hell-an').forEach(function(s){s.classList.remove('hell-an')});frei=true;los.textContent='Freigeben';stand()})});
    wahl($('#re-wahl'),L.RECHNUNGEN.map(function(x,n){return[x.id,x.titel,!n]}),waehle);waehle('klar');
  })();

  /* 2. Postfach */
  (function(){
    var liste=$('#po-liste'),los=$('#po-los'),sag=$('#po-sag'),NAME={unklar:'Bitte selbst lesen'};L.FAECHER.forEach(function(f){NAME[f[0]]=f[1]});
    function warum(e){return e.worte.length?'Wegen: '+e.worte.map(function(w){return'„'+w+'“'}).join(', '):'Kein klarer Hinweis im Text.'}
    function roh(){halt('po');leg.apply(null,[liste].concat(L.POST.map(function(p){var l=el('li'),t=el('div','po-t');t.append(el('b','',p.von),el('p','',p.text));l.append(t);return l})));sag.textContent='';los.textContent='Sechs Nachrichten sortieren';los.disabled=false}
    function vorschlag(p,li){
      var e=L.sortiere(p.text),d=el('div','po-v'),l=el('label','nur-ton','Fach für die Nachricht von '+p.von),s=el('select'),g=el('p','po-w',warum(e)),x=el('details'),y=el('p');s.id='po-'+p.id;l.htmlFor=s.id;
      Object.keys(NAME).forEach(function(k){var o=el('option','',NAME[k]);o.value=k;s.append(o)});s.value=e.fach;x.append(el('summary','','Antwortentwurf'),y);
      function ent(){li.dataset.f=s.value;y.textContent=L.ANTWORT[s.value];x.hidden=!L.ANTWORT[s.value]}
      s.addEventListener('change',function(){ent();g.textContent=s.value===e.fach?warum(e):'Von Ihnen geändert.';sag.textContent='Nachricht von '+p.von+': '+NAME[s.value]});ent();d.append(l,s,g,x);li.append(d);auf(d)}
    los.addEventListener('click',function(){if(los.dataset.fertig){delete los.dataset.fertig;roh();return}los.disabled=true;los.textContent='Sortiert …';
      folge('po',L.POST.length,380,function(n){vorschlag(L.POST[n],liste.children[n])},function(){los.disabled=false;los.dataset.fertig=1;los.textContent='Zurücksetzen';sag.textContent='Fünf Vorschläge stehen bereit. Eine Nachricht ist nicht eindeutig, die liest besser ein Mensch.'})});
    $('#po-form').addEventListener('submit',function(e){e.preventDefault();var t=$('#po-text').value.trim(),a=$('#po-ant');if(!t){a.textContent='Bitte schreiben Sie zuerst einen Satz.';$('#po-text').focus();return}var r=L.sortiere(t);a.textContent='Vorschlag: '+r.name+'. '+warum(r)+(r.fach==='unklar'?' Diese einfache Demo kennt nur wenige Wörter.':'')});
    roh();
  })();

  /* 3. Unterlagen */
  (function(){
    var ant=$('#su-ant'),akten=$('#su-akten'),D={};L.UNTERLAGEN.forEach(function(u){(D[u.d]=D[u.d]||[]).push(u)});
    Object.keys(D).forEach(function(n){var x=el('details');x.dataset.d=n;x.append(el('summary','',n));D[n].forEach(function(u){var p=el('p');p.dataset.s=u.s;p.append(el('small','','Seite '+u.s),el('span','',u.t));x.append(p)});akten.append(x)});
    function frag(q){
      $$('.fund',akten).forEach(function(p){p.classList.remove('fund')});var r=L.suche(q),f=el('p','fr',q);
      if(!r){leg(ant,f,el('p','an-t nichts','Dazu steht nichts in den drei Unterlagen.'),el('p','qu','Eine gute Suche rät nicht. Hier müsste jemand aus dem Team antworten.'));$$('details',akten).forEach(function(x){x.open=false});auf(ant);return}
      $$('details',akten).forEach(function(x){x.open=x.dataset.d===r.quelle;if(x.open)$('[data-s="'+r.seite+'"]',x).classList.add('fund')});var z=el('p','qu');z.append('Quelle: ',el('b','',r.quelle+', Seite '+r.seite));leg(ant,f,el('p','an-t',r.text),z);auf(ant)}
    wahl($('#su-wahl'),['Wie oft wird der Filter gewechselt?','Was bedeutet die Meldung E4?','Wer darf an die Säge?','Wie viel Urlaub gibt es?'].map(function(q){return[q,q]}),frag);
    $('#su-form').addEventListener('submit',function(e){e.preventDefault();var q=$('#su-text').value.trim();$$('#su-wahl button').forEach(function(b){b.setAttribute('aria-pressed','false')});if(!q){leg(ant,el('p','leer','Bitte schreiben Sie zuerst eine Frage.'));$('#su-text').focus();return}frag(q)});
    leg(ant,el('p','leer','Wählen Sie eine Frage. Die Antwort und ihre Quelle erscheinen hier.'));
  })();

  /* 4. Angebot */
  (function(){
    var f=$('#an-form'),b=$('#an-blatt'),q=$('#an-q'),frei=false,uhr;
    function male(){
      var x=L.angebot({flaeche:q.value,ton:f.elements.ton.value,ausbessern:f.elements.ausbessern.checked,eilig:f.elements.eilig.checked}),m=L.zahl(q.value),t=el('p','bl-t','Angebot, Entwurf'),K=[el('div','bl-k')];
      K[0].append(el('b','','Malerbetrieb Ausgedacht'),el('small','','Für: Büro Musterfrau'));K.push(t);
      $('#an-z').textContent=x.fertig?zahl(m,1):'…';$('#an-qh').textContent=x.fertig?'':m!==m?'Bitte eine Zahl eintragen, zum Beispiel 62.':'Bitte zwischen 5 und 1.000 m² eintragen.';q.setAttribute('aria-invalid',!x.fertig);
      if(x.fertig){var u=el('ul','bl-p');x.pos.forEach(function(p){var l=el('li'),s=el('span','',p[0]);s.append(el('small','',p[2]==='pauschal'?'pauschal':zahl(p[1],1)+' m² × '+euro(p[3],1)));l.append(s,el('span','',euro(p[4],1)));u.append(l)});
        var s=el('div','bl-s');[['Netto',x.netto],['Umsatzsteuer 19 %',x.steuer],['Gesamt',x.brutto]].forEach(function(z,i){var d=el('div',i===2?'ge':'');d.append(el(i===2?'b':'span','',z[0]),el('span','',euro(z[1],1)));s.append(d)});K.push(u,s)}
      else K.push(el('p','leer','Ohne Fläche gibt es keinen Preis. Die KI erfindet keine.'));
      if(x.offen.length){var o=el('div','bl-o'),l=el('ul');x.offen.forEach(function(z){l.append(el('li','',z))});o.append(el('b','','Vor dem Abschicken klären'),l);K.push(o)}
      var k=el('button','btn btn-amber',frei?'Freigabe zurücknehmen':'Entwurf freigeben'),n=el('p','sag',frei?'Freigegeben. Hier in der Demo wird nichts verschickt.':'Preise aus einer erfundenen Preisliste. Freigeben kann nur ein Mensch.');k.type='button';k.disabled=!x.fertig;
      k.addEventListener('click',function(){frei=!frei;male();$('button',b).focus()});b.classList.toggle('frei',frei);K.push(k,n);leg.apply(null,[b].concat(K))}
    f.addEventListener('submit',function(e){e.preventDefault()});f.addEventListener('change',function(e){if(e.target!==q){frei=false;male()}});q.addEventListener('input',function(){clearTimeout(uhr);uhr=setTimeout(function(){frei=false;male()},250)});male();
  })();

  /* ---- Einsparungsrechner ---- */
  (function(){
    var f=$('#rn'),E=f.elements,start={},uhr,text='';f.hidden=false;['stunden','satz','anteil','einmalig','monatlich'].forEach(function(k){start[k]=E[k].value});
    var EIN={stunden:['Stunden',''],satz:['','\u00a0€'],einmalig:['','\u00a0€'],monatlich:['','\u00a0€']};
    function hin(k,g){var G=L.GRENZEN[k];return g==='leer'?'Bitte eine Zahl eintragen. Gerechnet wird mit '+zahl(G[0])+(k==='stunden'?' Stunden.':'\u00a0€.'):'Möglich sind '+zahl(G[0])+' bis '+zahl(G[1])+(k==='stunden'?' Stunden':'\u00a0€')+'. Gerechnet wird mit dem nächsten Wert.'}
    function monate(m){var n=Math.max(1,Math.ceil(m-1e-9));return n===1?'einem Monat':n>=24&&n%12===0?(n/12)+' Jahren':n+' Monaten'}
    function male(){
      var e={};Object.keys(start).forEach(function(k){e[k]=E[k].value});var r=L.rechne(e),v=r.werte,Z=[],h=zahl(v.stunden),std='\u00a0Std.';
      Object.keys(EIN).forEach(function(k){$('#rn-'+k+'-f').textContent=r.falsch[k]?hin(k,r.falsch[k]):'';E[k].setAttribute('aria-invalid',!!r.falsch[k])});
      $('#rn-anteil-o').textContent=v.anteil+'\u00a0%';E.anteil.style.setProperty('--p',(v.anteil-5)/75*100+'%');E.anteil.setAttribute('aria-valuetext',v.anteil+' Prozent');
      $('#rn-frei').textContent=r.frei<1?Math.round(r.frei*60)+' Minuten':zahl(r.frei)+' Stunden';
      Z.push(['Zeit im Jahr',h+std+' × '+r.wochen+' Wochen',zahl(v.stunden*r.wochen,0)+std],['Davon frei',v.anteil+'\u00a0%',zahl(r.jahr,0)+std],['Wert der Zeit',zahl(r.jahr,1)+std+' × '+euro(v.satz,v.satz%1!==0),euro(r.wert)+' im Jahr']);
      if(r.mitKosten){Z.push(['Laufende Kosten','12 × '+euro(v.monatlich),euro(-r.laufend)],['Kosten einmalig','nur im ersten Jahr',euro(-v.einmalig)],['Bleibt im ersten Jahr','',euro(r.erst),1],['Bleibt in jedem weiteren Jahr','',euro(r.folge),1])}
      var u={klein:'Weniger als eine Stunde pro Woche. Dafür lohnt sich eine eigene KI-Lösung selten. Oft reicht eine gute Vorlage.',
        ohne:'Das entspricht etwa '+euro(r.wert)+' im Jahr, noch ohne Kosten. Tragen Sie Kosten ein, sobald Sie ein Angebot haben.',
        nie:'So rechnet es sich nicht: Die laufenden Kosten sind so hoch wie der Nutzen oder höher.',
        lang:'Die Kosten wären erst nach '+monate(r.monate)+' wieder drin. Das ist lang. Wir würden kleiner anfangen oder es lassen.',
        mittel:'Die Kosten wären nach etwa '+monate(r.monate)+' wieder drin. Ein Probelauf zeigt, ob der Anteil stimmt.',
        gut:v.einmalig?'Die Kosten wären nach etwa '+monate(r.monate)+' wieder drin. Vorausgesetzt, der Anteil bestätigt sich im Test.':'Nach Abzug der laufenden Kosten bleiben etwa '+euro(r.folge)+' im Jahr.'}[r.urteil];
      f.dataset.u=r.urteil;$('#rn-urteil').textContent=u;
      leg.apply(null,[$('#rn-weg')].concat(Z.map(function(z){var d=el('div',z[3]?'su':''),t=el('dt','',z[0]);if(z[1])t.append(el('small','',z[1]));d.append(t,el('dd','',z[2]));return d})));
      text='Zahlen aus dem Einsparungsrechner (unverbindliche Schätzung): '+h+' Stunden pro Woche, '+euro(v.satz,v.satz%1!==0)+' pro Stunde, '+v.anteil+' % davon vorbereitbar. Ergebnis: etwa '+zahl(r.jahr,0)+' Stunden im Jahr, Wert etwa '+euro(r.wert)+'.'+(r.mitKosten?' Eingetragene Kosten: '+euro(v.einmalig)+' einmalig, '+euro(v.monatlich)+' pro Monat.':'');text=text.replace(/\u00a0/g,' ')}
    f.addEventListener('submit',function(e){e.preventDefault()});f.addEventListener('input',function(e){if(e.target===E.anteil)male();else{clearTimeout(uhr);uhr=setTimeout(male,300)}});f.addEventListener('change',function(){clearTimeout(uhr);male()});
    $('#rn-neu').addEventListener('click',function(){Object.keys(start).forEach(function(k){E[k].value=start[k]});male();E.stunden.focus()});
    $('#rn-mit').addEventListener('click',function(){clearTimeout(uhr);male();notiz(text)});male();
  })();
  // Sprungziele unterhalb der eingeblendeten Teile nachziehen
  if(location.hash.length>1){var z=document.getElementById(location.hash.slice(1));if(z)requestAnimationFrame(function(){(z.getAttribute('role')==='tab'?$('#de'):z).scrollIntoView()})}
})();
