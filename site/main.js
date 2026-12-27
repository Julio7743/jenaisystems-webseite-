/* Immer über HTTPS: Wird die Seite per http:// geöffnet (z. B. eingetippte Adresse in Safari), sofort auf https:// wechseln.
   Sonst lehnt der Chat-Dienst die Anfrage ab, und das Formular wäre unverschlüsselt. */
if (location.protocol === 'http:' && /(^|\.)jenaisystems\.com$/.test(location.hostname)) {
  location.replace('https://' + location.host + location.pathname + location.search + location.hash);
}
/* JenAiSystems – alle Seiten mit Kontaktformular. Ausgelagert aus dem HTML, damit die Content-Security-Policy keine Inline-Skripte erlauben muss. */
/* ============================================================
   KONTAKT-EINSTELLUNGEN – nur hier ändern (Datei site/main.js):
   - email:   wird überall angezeigt (Kontakt, Fußzeile, mailto). Später möglich: info@jenaisystems.com als
              Weiterleitung auf dieses Postfach.
   - telefon: leer = Telefonnummer und Anrufen-Knopf werden nirgends angezeigt.
   - WEB3FORMS_ACCESS_KEY: Schlüssel für den Formular-Versand über Web3Forms (kein Konto nötig):
              1. https://web3forms.com öffnen, bei "Create your Access Key" die Postfach-Adresse eingeben, an die Formular-Mails gehen sollen.
              2. Web3Forms schickt den Schlüssel an dieses Postfach (Format wie 12345678-abcd-...).
              3. Den Schlüssel unten statt 'WEB3FORMS_ACCESS_KEY' eintragen – fertig.
              Eingetragen am 31.10.2026. Steht hier wieder 'WEB3FORMS_ACCESS_KEY', zeigt das Formular nur eine anklickbare E-Mail-Alternative.
              Bei Fehler oder unklarem Versand bleiben die Angaben erhalten; es wird nicht automatisch gesendet oder wiederholt.
              WICHTIG: Web3Forms als Empfänger/Auftragsverarbeiter in der Datenschutzerklärung nennen.
   ============================================================ */
/* KI-CHAT – Adresse des Cloudflare-Workers (nur hier eintragen, z. B. 'https://jenaisystems-assistant.<konto>.workers.dev').
   Leer = gleiche Adresse wie die Seite (lokaler Testserver). Nach dem Eintragen dieselbe Adresse in der
   Content-Security-Policy (connect-src) in index.html ergänzen – ein Test prüft, dass beides passt. */
var CHAT_ENDPOINT = 'https://jenaisystems-assistant.jenaisystems.workers.dev';
window.JENAI_CHAT_ENDPOINT = CHAT_ENDPOINT;

var WEB3FORMS_ACCESS_KEY = 'dd0572f7-260e-4e5d-9ceb-30e66d1606f6'; // öffentlicher Web3Forms-Schlüssel (Formular-Mails gehen an das Postfach von JenAiSystems)
var KONTAKT = {
  email: 'info@jenaisystems.com',
  telefon: '+49 157 34425980',
  formular: { endpoint: 'https://api.web3forms.com/submit', accessKey: WEB3FORMS_ACCESS_KEY }
};
(function(){
  var K=KONTAKT;
  [].forEach.call(document.querySelectorAll('[data-k="email"]'),function(a){a.href='mailto:'+K.email;a.textContent=K.email});
  [].forEach.call(document.querySelectorAll('[data-k="telefon"]'),function(a){a.href='tel:'+K.telefon.replace(/[^\d+]/g,'');a.textContent=K.telefon});
  [].forEach.call(document.querySelectorAll('[data-k="telefon-btn"]'),function(a){a.href='tel:'+K.telefon.replace(/[^\d+]/g,'');a.setAttribute('aria-label','Anrufen: '+K.telefon);var t=a.querySelector('b');if(t)t.textContent=K.telefon});
  [].forEach.call(document.querySelectorAll('[data-k="email-btn"]'),function(a){a.href='mailto:'+K.email;a.querySelector('b').textContent=K.email});
  [].forEach.call(document.querySelectorAll('[data-k-wrap="telefon"]'),function(el){el.hidden=!K.telefon});

  var b=document.querySelector('.menu-btn'),m=document.getElementById('menu');
  function menue(auf){m.classList.toggle('open',auf);b.setAttribute('aria-expanded',auf);b.setAttribute('aria-label',auf?'Menü schließen':'Menü öffnen')}
  b.addEventListener('click',function(){menue(!m.classList.contains('open'))});
  m.addEventListener('click',function(e){if(e.target.tagName==='A')menue(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open')){menue(false);b.focus()}});
  document.getElementById('y').textContent=new Date().getFullYear();

  // Buttons mit data-thema wählen das passende Thema im Formular vor
  // Startwert je Seite: <body data-thema-start="…">
  var sel=document.getElementById('f-topic');
  function thema(t){for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===t){sel.selectedIndex=i;return}}
  var startThema=document.body.getAttribute('data-thema-start');if(startThema)thema(startThema);
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-thema]');if(a)thema(a.getAttribute('data-thema'))});

  var f=document.getElementById('contact-form'),n=document.getElementById('f-note');
  var aktiv=!!(K.formular.endpoint&&K.formular.accessKey&&K.formular.accessKey!=='WEB3FORMS_ACCESS_KEY');
  var versuchGestartet=false,aktiverVersuch=0;
  f.elements.access_key.value=aktiv?K.formular.accessKey:'';
  n.textContent=aktiv?'Ihre Nachricht geht direkt an JenAiSystems.':'Öffnet Ihr E-Mail-Programm mit einer vorbereiteten Nachricht.';
  n.setAttribute('tabindex','-1');
  function ansage(text,art,mailDaten){
    n.className='f-note'+(art==='fehler'?' err':'');n.setAttribute('role',art==='fehler'?'alert':'status');n.setAttribute('aria-live',art==='fehler'?'assertive':'polite');n.setAttribute('aria-atomic','true');n.replaceChildren(document.createTextNode(text));
    if(mailDaten){var a=document.createElement('a');a.className='f-mail-alternative';a.href=mailDaten.href;a.textContent='E-Mail als Alternative öffnen';n.appendChild(document.createTextNode(' '));n.appendChild(a)}
    n.scrollIntoView({block:'nearest'});
  }
  function fehler(text,ids){
    if(text)ansage(text,'fehler');else{n.className='f-note';n.replaceChildren();n.setAttribute('role','status');n.setAttribute('aria-live','polite')}
    ['f-name','f-mail','f-ok'].forEach(function(id){var el=document.getElementById(id);if(ids.indexOf(id)>=0){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','f-note')}else{el.removeAttribute('aria-invalid');if(el.getAttribute('aria-describedby')==='f-note')el.removeAttribute('aria-describedby')}});
    if(ids[0])document.getElementById(ids[0]).focus();
  }
  function g(id){return document.getElementById(id).value.trim()}
  function mailtoHref(){
    var body='Name: '+g('f-name')+'\nUnternehmen: '+g('f-firma')+'\nE-Mail: '+g('f-mail')+'\nTelefon: '+g('f-tel')+'\n\n'+g('f-msg');
    return 'mailto:'+K.email+'?subject='+encodeURIComponent('Anfrage über JenAiSystems: '+g('f-topic'))+'&body='+encodeURIComponent(body);
  }
  function alternative(text){
    ansage(text+' Sie können die Angaben behalten und selbst eine E-Mail vorbereiten. Prüfen Sie sie dort und drücken Sie erst in Ihrem E-Mail-Programm auf „Senden“.', 'fehler',{href:mailtoHref()});
    n.focus({preventScroll:true});
  }
  // Nach dem Senden: Zwei Figuren winken, das Formular macht Platz, der Briefkasten klappt zu
  function danke(){
    var d=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),i=new Image(),k=document.createElement('button');
    d.className='danke';d.setAttribute('role','status');h.tabIndex=-1;h.textContent='Danke, Ihre Anfrage wurde angenommen.';p.textContent='Der Versanddienst hat Ihre Anfrage bestätigt. Wir melden uns in der Regel innerhalb eines Werktags.';
    i.src='img/welt/jwink-320.webp';i.alt='';i.width=320;i.height=450;k.type='button';k.className='zurueck';k.textContent='Noch eine Nachricht schreiben';
    k.addEventListener('click',function(){d.remove();f.style.minHeight='';f.classList.remove('gesendet','zugestellt');n.className='f-note';n.textContent='Ihre Nachricht geht direkt an JenAiSystems.';var senden=f.querySelector('[type=submit]');senden.disabled=false;senden.textContent='Anfrage senden';versuchGestartet=false;document.getElementById('f-name').focus()});
    if(innerWidth>900)f.style.minHeight=f.offsetHeight+'px';d.append(i,h,p,k);f.appendChild(d);f.classList.add('gesendet');h.focus({preventScroll:true});
    // Der Briefkasten klappt zu, im Haus geht Licht an. Nur hier, also nur nach echtem Erfolg.
    var q=f.querySelector('.post');if((q||d).getBoundingClientRect().top<70)(q||f).scrollIntoView({block:q?'start':'center'});
    setTimeout(function(){if(f.classList.contains('gesendet'))f.classList.add('zugestellt')},300);
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(versuchGestartet)return;
    var leer=[];if(!g('f-name'))leer.push('f-name');if(!/^\S+@\S+\.\S+$/.test(g('f-mail')))leer.push('f-mail');
    if(leer.length){fehler('Bitte geben Sie Ihren Namen und eine gültige E-Mail-Adresse an.',leer);return}
    if(!document.getElementById('f-ok').checked){fehler('Bitte bestätigen Sie kurz den Hinweis zum Datenschutz.',['f-ok']);return}
    fehler('',[]);n.className='f-note';
    if(f.botcheck.checked)return; // Spam-Falle: echte Besucher sehen dieses Feld nicht
    if(!aktiv||!window.fetch){versuchGestartet=true;var ohneDienst=f.querySelector('[type=submit]');ohneDienst.disabled=true;ohneDienst.textContent='E-Mail-Alternative verfügbar';alternative('Der Formularversand ist gerade nicht verfügbar.');return}
    var data={access_key:K.formular.accessKey,subject:'Anfrage über JenAiSystems: '+g('f-topic'),from_name:'JenAiSystems Website',name:g('f-name'),betrieb:g('f-firma'),email:g('f-mail'),telefon:g('f-tel'),thema:g('f-topic'),nachricht:g('f-msg'),botcheck:f.botcheck.checked};
    var k=f.querySelector('[type=submit]'),controller=window.AbortController?new AbortController():null,id=++aktiverVersuch,abgeschlossen=false;
    versuchGestartet=true;k.disabled=true;k.textContent='Wird gesendet …';ansage('Ihre Anfrage wird gesendet. Bitte warten Sie bis zu 15 Sekunden.','status');
    function fehlschlag(text){if(abgeschlossen||aktiverVersuch!==id)return;abgeschlossen=true;aktiverVersuch=0;clearTimeout(uhr);k.textContent='Versuch abgeschlossen';alternative(text)}
    var uhr=setTimeout(function(){if(abgeschlossen||aktiverVersuch!==id)return;abgeschlossen=true;aktiverVersuch=0;if(controller)controller.abort();k.textContent='Versuch abgeschlossen';alternative('Nach 15 Sekunden kam keine eindeutige Bestätigung. Ob der Versanddienst Ihre Anfrage angenommen hat, ist unklar. Bitte senden Sie das Formular nicht erneut.')},15000);
    fetch(K.formular.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:controller?controller.signal:undefined})
      .then(function(r){if(abgeschlossen||aktiverVersuch!==id)return null;return r.json().catch(function(){return null}).then(function(j){return{ok:r.ok,status:r.status,json:j}})})
      .then(function(result){if(!result||abgeschlossen||aktiverVersuch!==id)return;if(result.ok&&result.json&&typeof result.json==='object'&&result.json.success===true){abgeschlossen=true;aktiverVersuch=0;clearTimeout(uhr);k.disabled=true;f.reset();danke();return}var text=result.ok?'Die Antwort des Versanddienstes war leer oder nicht eindeutig. Ob Ihre Anfrage angenommen wurde, ist unklar. Bitte senden Sie das Formular nicht erneut.':'Der Versanddienst hat keine erfolgreiche Annahme bestätigt (HTTP '+result.status+'). Ob Ihre Anfrage angenommen wurde, ist unklar. Bitte senden Sie das Formular nicht erneut.';fehlschlag(text)})
      .catch(function(){fehlschlag('Es kam keine eindeutige Antwort vom Versanddienst. Ob Ihre Anfrage angenommen wurde, ist unklar. Bitte senden Sie das Formular nicht erneut.')});
  });
})();

// Telefon-Demo: spielt Beispielanrufe der Offline-Engine (P0) als Text ab. Daten: scripts/build-site.mjs
(function(){
  var box=document.getElementById('telefon-demo'); if(!box) return;
  var data; try{data=JSON.parse(document.getElementById('telefon-demo-daten').textContent)}catch(e){return}
  var tabs=box.querySelector('.tel-tabs'),log=box.querySelector('.tel-log'),sum=box.querySelector('.tel-sum'),pre=sum.querySelector('pre');
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,timer;
  function line(m){var d=document.createElement('div');d.className='tl '+(m.rolle==='bot'?'bot':'caller');var w=document.createElement('small');w.textContent=m.rolle==='bot'?'KI-Telefonassistent':'Anrufer (Beispiel)';var t=document.createElement('p');t.textContent=m.text;d.appendChild(w);d.appendChild(t);log.appendChild(d);log.scrollTop=log.scrollHeight}
  function show(sc,animate){
    clearTimeout(timer);log.textContent='';pre.textContent=sc.zusammenfassung;sum.open=false;sum.hidden=true;
    [].forEach.call(tabs.children,function(b){b.setAttribute('aria-pressed',b.dataset.id===sc.id?'true':'false')});
    var i=0;(function next(){if(i>=sc.verlauf.length){sum.hidden=false;if(!animate)log.scrollTop=0;return}line(sc.verlauf[i++]);if(animate&&!still)timer=setTimeout(next,i===1?900:1100);else next()})();
  }
  data.szenarien.forEach(function(sc){var b=document.createElement('button');b.type='button';b.className='tel-tab';b.dataset.id=sc.id;b.textContent=sc.titel;b.addEventListener('click',function(){show(sc,true)});tabs.appendChild(b)});
  show(data.szenarien[0],false);
})();
