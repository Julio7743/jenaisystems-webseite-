/* JenAiSystems – Rechnen und Entscheiden für „Selbst ausprobieren“. Reine Funktionen: kein Netz, kein Speichern, kein Zugriff auf die Seite.
   Alle Firmen, Beträge und Unterlagen in dieser Datei sind erfunden. Geprüft in test/ausprobieren.test.mjs. */
(function(w){
  'use strict';
  var WOCHEN=46;
  function klemm(x,a,b){return x<a?a:x>b?b:x}
  // „12,5“, „1.200“ und „1 200 €“ werden gelesen, alles andere ergibt NaN
  function zahl(t){t=String(t==null?'':t).replace(/[\s€%]/g,'');if(!t)return NaN;if(/,/.test(t))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return /^-?\d+(\.\d+)?$/.test(t)?+t:NaN}
  function cent(x){return Math.round((x+1e-9)*100)/100}

  /* ---- 1. Einsparungsrechner ---- */
  var GRENZEN={stunden:[.5,200],satz:[10,250],anteil:[5,80],einmalig:[0,250000],monatlich:[0,10000]};
  // Liefert die geprüften Werte und die Felder, die angepasst werden mussten
  function pruefe(e){
    var r={},falsch={};Object.keys(GRENZEN).forEach(function(k){var g=GRENZEN[k],v=typeof e[k]==='number'?e[k]:zahl(e[k]),leer=e[k]===''||e[k]==null;
      if(leer&&(k==='einmalig'||k==='monatlich'))v=0;
      if(v!==v){falsch[k]='leer';v=g[0]}else if(v<g[0]||v>g[1]){falsch[k]='grenze';v=klemm(v,g[0],g[1])}
      r[k]=v});
    return{werte:r,falsch:falsch}}
  function rechne(e){
    var p=pruefe(e),v=p.werte,frei=v.stunden*v.anteil/100,jahr=frei*WOCHEN,wert=jahr*v.satz,laufend=v.monatlich*12,folge=wert-laufend,erst=folge-v.einmalig,mitKosten=v.einmalig>0||v.monatlich>0;
    // Der Nutzen verteilt sich gleichmäßig über zwölf Monate
    var monate=v.einmalig>0&&folge>0?v.einmalig/(folge/12):v.einmalig>0?Infinity:0;
    var urteil=!mitKosten?(frei<1?'klein':'ohne'):folge<=0?'nie':monate>36?'lang':monate>12?'mittel':'gut';
    return{werte:v,falsch:p.falsch,wochen:WOCHEN,frei:frei,jahr:jahr,wert:wert,laufend:laufend,folge:folge,erst:erst,monate:monate,mitKosten:mitKosten,urteil:urteil}}

  /* ---- 2a. Rechnungen auslesen ---- */
  var RECHNUNGEN=[
    {id:'klar',titel:'Rechnung vom Großhandel',von:'Holzhandel Beispiel GmbH',ort:'Musterweg 4, 00000 Beispielstadt',an:'Tischlerei Muster',nr:'RE-20417',datum:'12.01.2027',ziel:'26.01.2027',pos:[['Eichenplatte, 27 mm',6,84.5],['Leim, 5 kg',2,31.9],['Lieferung',1,45]],satz:19,summe:null},
    {id:'schief',titel:'Rechnung mit Fehlern',von:'Werkzeug Erfunden KG',ort:'Beispielallee 9, 00000 Musterort',an:'Tischlerei Muster',nr:'4471/B',datum:'08.01.2027',ziel:'',pos:[['Schleifscheiben, 50 Stück',3,24.9],['Sägeblatt 250 mm',2,68]],satz:19,summe:260.89}
  ];
  function rechnung(r){ // rechnet nach und meldet, was ein Mensch ansehen muss
    var netto=cent(r.pos.reduce(function(s,p){return s+p[1]*p[2]},0)),steuer=cent(netto*r.satz/100),brutto=cent(netto+steuer),steht=r.summe==null?brutto:r.summe,h=[];
    if(!r.ziel)h.push({feld:'ziel',text:'Ein Zahlungsziel steht nicht auf der Rechnung.'});
    if(Math.abs(steht-brutto)>.005)h.push({feld:'brutto',text:'Auf der Rechnung steht ein anderer Betrag, als die Posten ergeben.',soll:brutto});
    return{netto:netto,steuer:steuer,brutto:brutto,steht:steht,hinweise:h}}

  /* ---- 2b. Anfragen sortieren ---- */
  var FAECHER=[
    ['mangel','Reklamation','Zuerst ansehen',['reklamation','kaputt','defekt','undicht','mangel','beschädigt','ärger*','beschwer*','klemmt','funktioniert nicht','falsch geliefert']],
    ['rechnung','Rechnung','Zur Buchhaltung',['rechnung*','mahnung*','überweis*','zahlungsziel','gutschrift','kontonummer']],
    ['termin','Termin','Kalender prüfen',['termin*','verschieben','uhrzeit','vormittag*','nachmittag*','passt ihnen','vorbeikommen','absagen']],
    ['angebot','Neue Anfrage','Angebot vorbereiten',['angebot*','kosten','kostet','preis*','anfrage*','interesse','bräuchte*','brauchen','möchte*','neue küche','aufmaß']]
  ];
  var POST=[
    {id:1,von:'Frau Beispiel',text:'Guten Tag, wir brauchen eine neue Küchenzeile, etwa vier Meter. Können Sie uns ein Angebot machen?'},
    {id:2,von:'Herr Muster',text:'Der Termin am Donnerstag passt leider nicht mehr. Können wir auf den Vormittag verschieben?'},
    {id:3,von:'Café Erfunden',text:'Die Schublade, die Sie letzte Woche eingebaut haben, klemmt. Bitte schauen Sie sich das an.'},
    {id:4,von:'Holzhandel Beispiel',text:'Anbei unsere Rechnung RE-20417. Zahlungsziel ist der 26. Januar.'},
    {id:5,von:'Familie Ausgedacht',text:'Was kostet es ungefähr, eine alte Tür aufzuarbeiten?'},
    {id:6,von:'Unbekannt',text:'Hallo, bin ich hier richtig? Es geht um den Schrank von neulich.'}
  ];
  function norm(t){return String(t||'').toLowerCase().replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[^a-z0-9]+/g,' ').trim()}
  function kommtVor(t,muster){var m=norm(muster.replace('*','')),re=new RegExp('(^| )'+m+(muster.slice(-1)==='*'?'':'( |$)'));return re.test(t)}
  function sortiere(text){
    var t=norm(text),best=null;if(!t)return{fach:'unklar',name:'Bitte selbst lesen',tun:'Nicht eindeutig',worte:[]};
    // Bei gleich vielen Treffern gewinnt das dringendere Fach, es steht weiter oben
    FAECHER.forEach(function(f){var g=f[3].filter(function(m){return kommtVor(t,m)});if(g.length&&(!best||g.length>best.worte.length))best={fach:f[0],name:f[1],tun:f[2],worte:g.map(function(x){return x.replace('*','')})}});
    // Eine Reklamation geht immer vor
    var m=FAECHER[0],g=m[3].filter(function(x){return kommtVor(t,x)});if(g.length)best={fach:m[0],name:m[1],tun:m[2],worte:g.map(function(x){return x.replace('*','')})};
    return best||{fach:'unklar',name:'Bitte selbst lesen',tun:'Nicht eindeutig',worte:[]}}
  var ANTWORT={
    angebot:'Vielen Dank für Ihre Anfrage. Damit wir ein Angebot vorbereiten können, schicken Sie uns bitte Maße und ein Foto. Wir melden uns danach bei Ihnen.',
    termin:'Vielen Dank für Ihre Nachricht. Wir prüfen den Kalender und schlagen Ihnen einen neuen Termin vor.',
    mangel:'Das tut uns leid. Wir sehen uns das an und melden uns, um einen Termin abzustimmen. Ein Foto hilft uns bei der Vorbereitung.',
    rechnung:'Vielen Dank, die Rechnung ist angekommen und liegt bei der Buchhaltung.',
    unklar:''};

  /* ---- 2c. In Unterlagen suchen ---- */
  var UNTERLAGEN=[
    {d:'Wartungshandbuch Lüftung',s:12,t:'Der Filter wird alle sechs Monate gewechselt. In staubiger Umgebung alle drei Monate.',w:'filter filterwechsel wechseln tauschen lueftung wartung oft staub intervall'},
    {d:'Wartungshandbuch Lüftung',s:15,t:'Vor jeder Arbeit am Gerät den Hauptschalter ausschalten und gegen Wiedereinschalten sichern.',w:'hauptschalter ausschalten strom sichern sicherheit geraet arbeiten vor'},
    {d:'Wartungshandbuch Lüftung',s:21,t:'Meldung E4: Der Luftstrom ist zu gering. Zuerst den Filter prüfen, danach die Klappe am Auslass.',w:'e4 meldung fehler stoerung luftstrom gering klappe auslass'},
    {d:'Leitfaden Einarbeitung',s:3,t:'Neue Kolleginnen und Kollegen bekommen am ersten Tag Schlüssel, Arbeitskleidung und eine feste Ansprechperson.',w:'einarbeitung neu neue kollege kollegin erster tag schluessel kleidung ansprechperson start'},
    {d:'Leitfaden Einarbeitung',s:5,t:'Die Einweisung an der Säge ist Pflicht und wird unterschrieben. Ohne Einweisung darf niemand daran arbeiten.',w:'saege einweisung pflicht unterschrift maschine duerfen'},
    {d:'Regelung Dienstreisen',s:2,t:'Fahrten mit dem eigenen Auto vorher absprechen. Belege bis zum Monatsende im Büro abgeben.',w:'fahrt fahrten auto reise dienstreise beleg belege abgeben monatsende kosten abrechnung spesen'}
  ];
  var FUELL=' der die das den dem ein eine einen einer und oder ist sind wird werden wie was wann wo wer welche welcher welches bei am im in an auf fuer mit zu zum zur ich wir man es muss muessen soll kann darf duerfen gibt hat haben nicht mal bitte bis von vor nach denn eigentlich gebe ab bekomme mache lange hoch ';
  function suche(frage){
    var W=norm(frage).split(' ').filter(function(x){return x.length>1&&FUELL.indexOf(' '+x+' ')<0}),best=null;if(!W.length)return null;
    UNTERLAGEN.forEach(function(u){var L=(u.w+' '+norm(u.t)).split(' '),p=0;W.forEach(function(x){if(L.indexOf(x)>=0)p+=2;else if(x.length>4&&L.some(function(y){return y.length>4&&(y.indexOf(x)===0||x.indexOf(y)===0)}))p+=1.5});if(p&&(!best||p>best.p))best={p:p,u:u}});
    // Mindestens die Hälfte der wichtigen Wörter muss vorkommen, sonst lieber keine Antwort
    return best&&best.p/2>=W.length*.45?{text:best.u.t,quelle:best.u.d,seite:best.u.s}:null}

  /* ---- 2d. Angebot vorbereiten (erfundene Preisliste eines erfundenen Malerbetriebs) ---- */
  var LISTE={weiss:['Wände streichen, weiß',9.8],farbe:['Wände streichen, Farbton nach Wahl',12.4],ausbessern:['Risse und Löcher ausbessern',4.2],abdecken:['Boden und Möbel abdecken',85]};
  function angebot(o){
    var q=typeof o.flaeche==='number'?o.flaeche:zahl(o.flaeche),P=[],offen=[];
    if(!(q>=5&&q<=1000)){offen.push(q!==q?'Die Wandfläche fehlt in der Anfrage.':'Die Wandfläche muss zwischen 5 und 1.000 m² liegen.');q=0}
    var a=LISTE[o.ton==='farbe'?'farbe':'weiss'];if(q)P.push([a[0],q,'m²',a[1],cent(q*a[1])]);
    if(o.ausbessern&&q)P.push([LISTE.ausbessern[0],q,'m²',LISTE.ausbessern[1],cent(q*LISTE.ausbessern[1])]);
    if(q)P.push([LISTE.abdecken[0],1,'pauschal',LISTE.abdecken[1],LISTE.abdecken[1]]);
    if(o.ton==='farbe')offen.push('Welcher Farbton soll es werden?');
    if(o.eilig)offen.push('Der Wunschtermin ist knapp. Bitte im Kalender prüfen, die KI sagt nichts zu.');
    var n=cent(P.reduce(function(s,p){return s+p[4]},0)),st=cent(n*.19);
    return{pos:P,netto:n,steuer:st,brutto:cent(n+st),offen:offen,fertig:P.length>0}}

  /* ---- 3. Angebotsberater: immer genau fünf Fragen ---- */
  var FRAGEN={
    ziel:['Wobei brauchen Sie am ehesten Hilfe?',[['web','Website: online gefunden werden'],['chat','Website: Fragen von Kundschaft beantworten'],['buero','Büroarbeit mit KI: weniger Routine'],['team','Schulung: Das Team soll KI sicher nutzen'],['offen','Das weiß ich noch nicht']]],
    website:['Wie steht es um Ihre Website?',[['gut','Die passt, wie sie ist'],['alt','Sie ist veraltet'],['keine','Es gibt noch keine']]],
    umfang:['Wie viel soll auf die Website?',[['drei','Zwei oder drei einfache Seiten'],['eins','Das Wichtigste auf einer Seite'],['mehr','Mehr Seiten, Shop oder Buchung']]],
    profil:['Wie steht es um Ihr Google-Profil?',[['gut','Es ist vollständig und aktuell'],['alt','Es ist unvollständig oder veraltet'],['keins','Wir haben keins oder wissen es nicht']]],
    danach:['Was soll nach dem Start passieren?',[['nichts','Nichts, wir kümmern uns selbst'],['basis','Nur Technik und eine kleine Änderung im Monat'],['aktuell','Auch Google-Profil, Beiträge und Bewertungen'],['anzeigen','Anzeigen für neue Kundschaft']]],
    betreuung:['Was sollen wir laufend übernehmen?',[['nichts','Nichts, wir kümmern uns selbst'],['basis','Nur Technik und eine kleine Änderung im Monat'],['aktuell','Auch Google-Profil, Beiträge und Bewertungen'],['anzeigen','Anzeigen für neue Kundschaft']]],
    oft:['Wie oft kommt das vor?',[['tag','Jeden Tag'],['woche','Ein paar Mal pro Woche'],['selten','Eher selten']]],
    infos:['Stehen die Antworten schon irgendwo?',[['ja','Ja, auf der Website oder in Unterlagen'],['kopf','Nein, die Antworten geben wir mündlich']]],
    aufgabe:['Um welche Arbeit geht es vor allem?',[['erechnung','E-Rechnungen ausstellen und empfangen'],['eingang','Eingangsrechnungen erfassen'],['angebot','Anfragen beantworten und Angebote schreiben'],['suche','In eigenen Unterlagen suchen'],['offen','Etwas anderes oder noch offen']]],
    systeme:['Wie viele Programme sind beteiligt?',[['eins','Eines, zum Beispiel das Postfach'],['paar','Zwei oder drei'],['viele','Mehrere, auch über Abteilungen hinweg']]],
    klar:['Wissen Sie schon, welche Aufgabe die KI übernehmen soll?',[['ja','Ja, das können wir genau beschreiben'],['etwa','Ungefähr'],['nein','Nein, das ist noch offen']]],
    stand:['Arbeitet Ihr Team schon mit KI?',[['nein','Noch gar nicht'],['einzeln','Einzelne probieren es aus'],['ja','Ja, regelmäßig']]],
    fokus:['Worum soll es vor allem gehen?',[['grund','Grundlagen und sicherer Umgang'],['aufgabe','Eine bestimmte Aufgabe erleichtern']]],
    runde:['Wie viele sollen mitmachen?',[['klein','Bis zu 10 Personen'],['gross','Mehr als 10 Personen']]],
    groesse:['Wie viele Menschen arbeiten bei Ihnen?',[['solo','1 bis 4'],['klein','5 bis 20'],['mittel','21 bis 100'],['gross','Mehr als 100']]]
  };
  var WEGE={web:['ziel','website','umfang','danach','groesse'],profil:['ziel','website','profil','betreuung','groesse'],chat:['ziel','website','oft','infos','groesse'],buero:['ziel','aufgabe','oft','systeme','groesse'],team:['ziel','stand','fokus','runde','groesse'],offen:['ziel','website','oft','klar','groesse']};
  // Wer mit seiner Website zufrieden ist, wird nach dem Google-Profil gefragt statt nach dem Umfang einer neuen Seite
  function weg(a){return a.ziel==='web'&&a.website==='gut'?WEGE.profil:WEGE[a.ziel]||WEGE.offen}
  // Ergebnis: Angebot (Schlüssel der Vorlage im HTML), Gründe aus den Antworten, dazu ein sinnvoller zweiter Weg
  function empfehle(a){
    var g=[],r,d=null,n;
    function s(x){g.push(x)}
    if(a.ziel==='web'){
      if(a.website==='gut'){
        n=a.profil!=='gut';
        if(a.betreuung==='aktuell'){r='betreut';s('Ihre Website passt. Sie suchen jemanden, der sie und Ihr Google-Profil aktuell hält.');s(n?'Ihr Google-Profil richten wir vorher ein, das ist ein eigenes Angebot.':'Sie schicken uns zum Beispiel neue Öffnungszeiten, wir tragen sie ein.');d=n?'profil':'check'}
        else if(a.betreuung==='basis'){r='basis';s('Sie brauchen nur Hosting, Technik und eine kleine Änderung im Monat.');s('Basis geht bei einfachen Seiten, deren Technik passt. Das prüfen wir vorher kurz. Das Google-Profil ist nicht dabei.');d=n?'profil':'betreut'}
        else if(n){r='profil';s(a.profil==='alt'?'Ihre Website passt, aber Ihr Google-Profil ist nicht auf dem neuesten Stand.':'Ihre Website passt, aber ein Google-Profil fehlt oder ist Ihnen nicht bekannt.');s(a.betreuung==='anzeigen'?'Das Profil sollte stimmen, bevor Sie Geld für Anzeigen ausgeben. Anzeigen betreuen wir auf Anfrage.':'Wir richten es einmal ein, danach pflegen Sie es selbst.');d='check'}
        else if(a.betreuung==='anzeigen'){r='gespraech';s('Website und Google-Profil stehen schon. Darauf können Anzeigen verweisen.');s('Anzeigen betreuen wir auf Anfrage. Umfang und Budget besprechen wir im Gespräch. Wie viele Aufträge daraus werden, können wir nicht zusagen.');d='check'}
        else{r='check';s('Ihre Website passt für Sie, und Sie möchten sich selbst darum kümmern.');s('Dafür reichen oft fünf konkrete Hinweise von uns.')}
      }else{
        n=a.umfang;r=n==='mehr'?'webplan':n==='drei'?'start3':'start';
        s(a.website==='alt'?'Ihre Seite ist veraltet. Eine neue ist oft einfacher als viele kleine Reparaturen.':'Sie haben noch keine Website.');
        s(n==='mehr'?'Für mehr Seiten, Shop oder Buchung klären wir zuerst den Umfang. Dann nennen wir Ihnen einen Festpreis.':n==='drei'?'Auf bis zu drei einfachen Seiten ist Platz für Leistungen, Kontakt und Angaben zu Ihrem Betrieb.':'Eine Seite reicht, um zu zeigen, was Sie machen, wo Sie arbeiten und wie man Sie erreicht.');
        if(a.danach==='anzeigen'){s('Anzeigen lohnen sich erst, wenn die Seite fertig ist. Wir betreuen sie auf Anfrage. Vorher sollte Ihr Google-Profil stimmen.');d='profil'}else if(a.danach==='aktuell'){s('„Rundum betreut“ können Sie nach dem Start dazunehmen.');d='betreut'}else if(a.danach==='basis'){s('„Basis“ können Sie nach dem Start dazunehmen, wenn die Technik der Seite passt.');d='basis'}else d=a.website==='alt'?'check':'profil'}
    }else if(a.ziel==='chat'){
      if(a.website==='keine'){r='start';s('Ein KI-Assistent braucht eine Website, auf der er antworten kann.');s('Viele Fragen beantwortet schon eine einfache Seite, zum Beispiel zu Öffnungszeiten und Anfahrt.');d='assistent'}
      else if(a.oft==='selten'){r='check';s('Die Fragen kommen eher selten. Ein KI-Assistent wäre dafür zu viel.');s('Oft genügt es, die Antworten auf der Website gut sichtbar zu machen.')}
      else{r='assistent';s(a.oft==='tag'?'Dieselben Fragen kommen jeden Tag. Einen Teil davon kann der Chat beantworten.':'Die Fragen kommen regelmäßig. Einen Teil davon kann der Chat beantworten.');s(a.infos==='ja'?'Die Antworten stehen schon bereit. Das macht die Einrichtung einfacher.':'Die Antworten sind noch nicht aufgeschrieben. Wir stimmen sie mit Ihnen ab, bevor der Assistent startet.');if(a.website==='alt'){s('Ihre Seite ist schon etwas älter. Wir prüfen vorab, ob der Assistent dort hineinpasst.');d='check'}}
    }else if(a.ziel==='buero'){
      if(a.aufgabe==='erechnung'){r='erechnung';s('Wir richten Ihr Rechnungsprogramm für E-Rechnungen ein und testen es mit Ihnen an einer Beispielrechnung.');s('Ob Ihr Programm E-Rechnungen kann, klären wir vorher im kostenlosen Erstgespräch.');d=a.oft==='tag'?'eingang':'gespraech'}
      else if(a.oft==='selten'){r='gespraech';s('Die Aufgabe kommt selten vor. Dafür lohnt sich eine eigene KI-Lösung meistens nicht.');s('Oft reicht eine gute Vorlage. Das klären wir im Gespräch.')}
      else if(a.systeme==='viele'){r='projekt';s('Mehrere Programme und Abteilungen sind beteiligt. Das gehen wir in Stufen an, jede mit eigener Abnahme.');s(a.aufgabe==='offen'?'Welche Aufgabe zuerst drankommt, zeigt die KI-Potenzialanalyse.':'Für jede Stufe bekommen Sie vorher einen Festpreis.');d=a.aufgabe==='eingang'?'eingang':a.aufgabe==='angebot'?'anfragen':'analyse'}
      else if(a.aufgabe==='suche'){r='projekt';s('Damit die KI in Ihren Unterlagen suchen kann, sehen wir uns zuerst an, wie diese vorliegen.');s('Wir beginnen mit einer kleinen Stufe. Danach entscheiden Sie, ob es weitergeht.');d='analyse'}
      else if(a.aufgabe==='eingang'||a.aufgabe==='angebot'){r=a.aufgabe==='eingang'?'eingang':'anfragen';s(a.oft==='tag'?'Die Aufgabe kommt jeden Tag vor. Dann lohnt sich der Aufwand am ehesten.':'Die Aufgabe kommt regelmäßig vor. Im Rechner sehen Sie grob, ob sich das lohnt.');s(r==='eingang'?'Bei einfachen Rechnungen reicht oft fertige Software. Dann sagen wir Ihnen das.':'Preise legen weiterhin Sie fest, und verschickt wird erst nach Ihrer Freigabe.');d='gespraech'}
      else{r='analyse';s('Es ist noch offen, welche Aufgabe sich am besten eignet.');s('Danach wissen Sie schriftlich, womit Sie anfangen sollten, was warten kann und wovon wir abraten.');d='gespraech'}
    }else if(a.ziel==='team'){
      if(a.fokus==='aufgabe'){r='analyse';s('Es geht um eine bestimmte Aufgabe. Deshalb sehen wir uns zuerst den Ablauf an.');s('Danach wissen Sie, ob eine Schulung reicht oder ob sich eine eigene Lösung lohnt.');d='schulung'}
      else if(a.runde==='gross'){r='schulungplan';s('Mehr als 10 Personen teilen wir in Gruppen auf. Umfang und Preis stimmen wir vorher ab.');s(a.stand==='nein'?'Ihr Team hat noch nicht mit KI gearbeitet. In kleinen Gruppen können alle selbst üben.':'Einige haben schon Erfahrung. Das berücksichtigen wir bei den Gruppen.')}
      else{r='schulung';s(a.stand==='nein'?'Ihr Team hat noch nicht mit KI gearbeitet. In vier Stunden probieren alle es selbst aus.':a.stand==='ja'?'Ihr Team nutzt KI schon. Dann geht es vor allem um Datenschutz und das Prüfen der Ergebnisse.':'Einige probieren KI schon aus. In der Schulung lernen alle dieselben Grundlagen.');s('Geübt wird an Aufgaben aus Ihrem Alltag, ohne echte Kundendaten.')}
    }else{
      if(a.groesse!=='solo'&&a.oft==='tag'&&a.klar!=='ja'){r='analyse';s('Bei Ihnen wiederholt sich täglich Arbeit. Welche davon KI vorbereiten kann, ist noch offen.');s('Wir gehen höchstens drei Abläufe mit Ihnen durch und sagen auch, was sich nicht lohnt.');d='gespraech'}
      else if(a.website==='keine'){r='gespraech';s('Sie haben noch keine Website. Vielleicht ist das der erste Schritt, vielleicht ist etwas anderes wichtiger.');s('Das klären wir im Gespräch.');d='start3'}
      else{r='gespraech';s('Es ist noch vieles offen. Deshalb empfehlen wir zuerst ein Gespräch.');s('Rund 30 Minuten reichen, um zu klären, ob wir helfen können.');d=a.website==='alt'?'check':null}}
    // Große Betriebe mit einem Vorhaben im Büro sehen auch den Weg in Stufen
    if(a.groesse==='gross'&&(r==='eingang'||r==='anfragen'||r==='analyse')){s('Bei mehr als 100 Beschäftigten kommen oft weitere Bereiche dazu. Das planen wir von Anfang an mit.');d='projekt'}
    return{angebot:r,gruende:g,danach:d}}

  w.JenaiLogik={WOCHEN:WOCHEN,GRENZEN:GRENZEN,zahl:zahl,pruefe:pruefe,rechne:rechne,RECHNUNGEN:RECHNUNGEN,rechnung:rechnung,FAECHER:FAECHER,POST:POST,ANTWORT:ANTWORT,sortiere:sortiere,UNTERLAGEN:UNTERLAGEN,suche:suche,LISTE:LISTE,angebot:angebot,FRAGEN:FRAGEN,WEGE:WEGE,weg:weg,empfehle:empfehle};
})(typeof window==='undefined'?globalThis:window);
