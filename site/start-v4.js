/* Nur für die Startseite. Läuft vor dem ersten Bild. Bestimmt aus Datum und Uhrzeit in Jena (Zeitzone Europe/Berlin), wie hoch dort gerade die Sonne steht:
   Morgenröte, Tag, Abendröte oder Nacht. Alles wird im Browser gerechnet: kein Standort, keine Anfrage, nichts wird gespeichert. */
(function(d,w){
  var h=d.documentElement,c=navigator.connection||{},ich=d.currentScript;
  h.classList.add('js');
  if(w.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.saveData&&w.WebGL2RenderingContext&&w.createImageBitmap)h.classList.add('abend');

  // Kalendertag in Jena, unabhängig davon, wo der Rechner steht
  var form=null;try{form=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'})}catch(e){}
  function jenaTag(t){
    if(form){var p={};form.formatToParts(t).forEach(function(x){p[x.type]=+x.value});return[p.year,p.month,p.day]}
    var b=new Date(+t+36e5);return[b.getUTCFullYear(),b.getUTCMonth()+1,b.getUTCDate()];
  }
  // Auf- und Untergang in Minuten seit 0 Uhr Weltzeit des Jenaer Kalendertags. Die Sommerzeit spielt dadurch keine Rolle.
  function sonne(t){
    var k=jenaTag(t),n0=Date.UTC(k[0],k[1]-1,k[2]),R=Math.PI/180,n=Math.round((n0-Date.UTC(k[0],0,0))/864e5),g=2*Math.PI*(n-1)/365;
    var gl=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)); // Zeitgleichung
    var de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),br=50.93*R;
    var mittag=720-4*11.59-gl,x=(Math.cos(90.833*R)-Math.sin(br)*Math.sin(de))/(Math.cos(br)*Math.cos(de)),b=Math.acos(Math.max(-1,Math.min(1,x)))/R*4;
    return{auf:mittag-b,unter:mittag+b,jetzt:(+t-n0)/6e4,monat:k[1]};
  }
  // Uhrzeit → Stellung des Reglers 0 bis 1. Morgenröte von 45 Minuten vor bis 1:45 nach Sonnenaufgang, Abendröte spiegelbildlich.
  function stand(t){
    var s=sonne(t),m=s.jetzt,P=[[0,.0],[s.auf-75,.0],[s.auf-45,.035],[s.auf,.10],[s.auf+105,.20],[s.auf+135,.24],[s.unter-135,.56],[s.unter-105,.60],[s.unter,.72],[s.unter+45,.80],[s.unter+75,.85],[1440,1]];
    if(m<=s.auf-75)return m<-60?.95:0;
    for(var i=1;i<P.length;i++)if(m<P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*(m-P[i-1][0])/(P[i][0]-P[i-1][0]);
    return 1;
  }
  function weich(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  // Anteile der vier Stimmungen, zusammen immer 1; es mischen sich höchstens zwei
  function anteile(x){
    var mo=weich(0,.045,x)*(1-weich(.185,.25,x)),ab=weich(.55,.62,x)*(1-weich(.775,.85,x)),na=x<.1?1-weich(0,.045,x):weich(.775,.85,x);
    return{nacht:na,morgen:mo,abend:ab,tag:Math.max(0,1-na-mo-ab)};
  }
  function vorn(x){var a=anteile(x),k='tag';for(var i in a)if(a[i]>a[k])k=i;return k}
  /* Himmelsfarben: [Regler, oben, obere Mitte, untere Mitte, Horizont]. Dazwischen wird gemischt, darum wandert die Farbe langsam mit. */
  var HIM=[[0,'0d1730','16233f','27365a','4a5170'],[.045,'16254a','2f426f','6b6690','c98a90'],[.10,'28457c','56678f','c08fa0','ffbf9a'],[.17,'3f6aa6','7f9cc4','e3b9b4','ffd9b0'],[.24,'6fa0cf','9cc3de','c9dfe2','f3e3c8'],[.50,'6b9ccb','9bbfda','cfdcd9','f3dcb8'],
    [.57,'6a8fc0','a3b1cb','e3c7b0','ffd199'],[.64,'43508c','80689a','e79a76','ffbf5c'],[.72,'2f2f66','6b4580','d9645a','ff9a42'],[.79,'1b2148','3d3262','8d4a68','e0785a'],[.85,'0d1730','16233f','27365a','4a5170'],[1,'0d1730','16233f','27365a','4a5170']]
    .map(function(z){return[z[0]].concat(z.slice(1).map(function(f){return[0,2,4].map(function(i){return parseInt(f.substr(i,2),16)})}))});
  function misch(a,b,u){return a.map(function(v,i){return v+(b[i]-v)*u})}
  function farben(x){var i=0;while(i<HIM.length-2&&HIM[i+1][0]<x)i++;var a=HIM[i],b=HIM[i+1],u=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return[1,2,3,4].map(function(k){return misch(a[k],b[k],u)})}
  function hell(f){var l=f.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*l[0]+.7152*l[1]+.0722*l[2]}
  function kontrast(a,b){a=hell(a);b=hell(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
  /* Schrift vor dem Himmel: dunkel oder hell, je nachdem was weniger Schleier braucht. Der Schleier ist gerade so stark, dass das Verhältnis 5,4 zu 1 erreicht wird. */
  var DUNKEL=[28,36,55],HELL=[251,245,233],WARM=[255,247,234];
  function schrift(x){
    var f=farben(x),NACHT=x<.3?[22,36,78]:misch([46,20,62],[14,24,50],weich(.72,.82,x)),grund=[f[0],misch(f[0],f[1],.5),f[1],misch(f[1],f[2],.55)];if(w.innerWidth>700)grund.push(f[2],misch(f[2],f[3],.25)); // am Rechner reicht der Text bis kurz über den Horizont
    function noetig(text,schleier,wolke,w){for(var a=0;a<.96;a+=.02)if(grund.every(function(g){return text.every(function(t){return kontrast(t,misch(misch(g,wolke,w),schleier,a))>=5.2})}))return a;return .96}
    var d=noetig([DUNKEL,[72,26,11]],WARM,[120,130,150],.12),h=noetig([HELL,[255,210,139]],NACHT,[255,236,225],.10);
    return d<h-(x>.5||x<(w.innerWidth>700?.115:.165)?.22:0)?{dunkel:true,staerke:d,farbe:WARM}:{dunkel:false,staerke:Math.min(.92,h+(w.innerWidth>700?.10*weich(.02,.08,x)*(x<.3):0)),farbe:NACHT};
  }
  function rgb(f){return Math.round(f[0])+' '+Math.round(f[1])+' '+Math.round(f[2])}
  function male(x){
    var f=farben(x),s=schrift(x),st=h.style;f.forEach(function(q,i){st.setProperty('--hf'+(i+1),'rgb('+rgb(q)+')')});
    st.setProperty('--schleier',rgb(s.farbe));st.setProperty('--schleier-a',s.staerke.toFixed(3));h.classList.toggle('taghell',s.dunkel);
  }
  var fest=false,jetzt=new Date(),winter=[12,1,2].indexOf(sonne(jetzt).monat)>=0,x=Math.max(0,Math.min(1,stand(jetzt)));
  // Nur auf dem eigenen Rechner zum Prüfen: ?zeit=0..1000, ?uhr=2026-06-21T03:10Z, ?jahreszeit=sommer|winter
  if(w.location.hostname==='127.0.0.1'){var q=new URLSearchParams(w.location.search);if(q.has('uhr')){jetzt=new Date(q.get('uhr'));winter=[12,1,2].indexOf(sonne(jetzt).monat)>=0;x=stand(jetzt)}if(q.has('zeit')){x=q.get('zeit')/1000;fest=true}if(q.has('jahreszeit'))winter=q.get('jahreszeit')==='winter'}
  var n=vorn(x),W=winter?'-winter':'';
  if(winter)h.classList.add('winter');h.classList.add('bild-da','zeit-'+n);male(x);
  function platte(k){var schmal=w.matchMedia&&matchMedia('(max-width: 700px)').matches;return'img/stadt-v4/stadt-'+(schmal?'390':w.innerWidth*(w.devicePixelRatio||1)>1700?'2560':'1600')+'-'+k+W+'.avif?v=1'}
  // „wert“ und „jetzt“ erwartet welt.js
  w.Himmel={sonne:sonne,stand:stand,anteile:anteile,vorn:vorn,weich:weich,farben:farben,schrift:schrift,male:male,platte:platte,wert:{morgen:.12,tag:.40,abend:.70,nacht:.92},jetzt:n,winter:winter,x:x,start:jetzt,fest:fest};
  // Das fertige Stadtbild der passenden Stimmung so früh wie möglich holen. Es steht als Hintergrund, bevor irgendein anderes Skript läuft.
  h.style.setProperty('--platte','url('+new URL(platte(n),d.baseURI).href+')');
  var l=d.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.setAttribute('fetchpriority','high');l.href=platte(n);d.head.appendChild(l);
})(document,window);
