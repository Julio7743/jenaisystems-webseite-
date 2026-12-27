/* Läuft vor dem ersten Bild. Wählt auf der Startseite das Kopfbild zur Uhrzeit des Besuchers, damit nie kurz die falsche Tageszeit zu sehen ist.
   Sonnenauf- und -untergang werden aus Datum und Uhr gerechnet, für die geografische Breite von Jena. Kein Standort, keine Anfrage, nichts wird gespeichert. */
(function(d,w){
  var h=d.documentElement,c=navigator.connection||{},ich=d.currentScript;
  h.classList.add('js');
  // „abend“ heißt: Die Szene beginnt mit ausgeschalteten Lichtern, am Tag ohne Sonne, und erwacht (welt.js). Ohne Bewegungswunsch steht gleich das fertige Bild.
  if(w.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.saveData&&w.WebGL2RenderingContext&&w.createImageBitmap)h.classList.add('abend');

  // Auf- und Untergang in Minuten seit Mitternacht, nach der Uhr des Besuchers
  function sonne(t){
    var j=t.getFullYear(),R=Math.PI/180,n=Math.round((Date.UTC(j,t.getMonth(),t.getDate())-Date.UTC(j,0,0))/864e5),g=2*Math.PI*(n-1)/365;
    var gl=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)); // Zeitgleichung
    var de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),br=50.93*R;
    var zone=-t.getTimezoneOffset(),norm=Math.min(-new Date(j,0,1).getTimezoneOffset(),-new Date(j,6,1).getTimezoneOffset());
    var mittag=720+zone-4*(norm===60?11.59:norm/4)-gl; // Mitteleuropa: Länge von Jena, sonst die Mitte der Zeitzone
    var x=(Math.cos(90.833*R)-Math.sin(br)*Math.sin(de))/(Math.cos(br)*Math.cos(de)),b=Math.acos(Math.max(-1,Math.min(1,x)))/R*4;
    return{auf:mittag-b,unter:mittag+b};
  }
  function bild(m,s){
    var u=(m-s.auf)/(s.unter-s.auf);
    if(m<s.auf-60||m>s.unter+70)return'nacht';
    if(m<s.auf+5||m>s.unter+10)return'abend'; // Dämmerung, morgens wie abends
    if(u>.84&&m>s.unter-100)return'gold';
    return u<.2?'morgen':u<.4?'vormittag':u<.62?'mittag':'nachmittag';
  }
  // Stand der Sonne in der Szene je Tageszeit, 0 früh bis 1 tiefe Nacht. Passend dazu liegt je ein fertiges Anfangs- und Endbild bereit.
  var WERT={morgen:1.4/23*.74,vormittag:6.2/23*.74,mittag:11/23*.74,nachmittag:17/23*.74,gold:21/23*.74,abend:.755,nacht:.88};
  var jetzt=new Date(),winter=[11,0,1].indexOf(jetzt.getMonth())>=0,n=bild(jetzt.getHours()*60+jetzt.getMinutes(),sonne(jetzt));
  function datei(n,art){return'img/welt/held-'+n+(winter?'-schnee':'')+'-'+art+'.avif?v=m2'}
  if(winter)h.classList.add('winter');
  w.Himmel={sonne:sonne,bild:bild,wert:WERT,jetzt:n,winter:winter};

  if(!ich||!ich.hasAttribute('data-held'))return;
  var schmal=w.matchMedia&&matchMedia('(max-width: 700px)').matches,breit=w.innerWidth*(w.devicePixelRatio||1)>1700?'2560':'1600',an=h.classList.contains('abend'),i=new Image();
  h.classList.add('zeit-'+n);if(['morgen','vormittag','mittag','nachmittag'].indexOf(n)>=0)h.classList.add('taghell');if(n==='gold')h.classList.add('daemmer');
  [['q',breit],['h','hoch']].forEach(function(x){h.style.setProperty('--an-'+x[0],'url('+datei(n,x[1])+')');h.style.setProperty('--aus-'+x[0],'url('+datei(n+'-aus',x[1])+')')});
  // Kann ein Browser das Bildformat nicht, bleibt das Abendbild aus dem HTML stehen
  i.onload=function(){h.classList.add('bild-da')};i.onerror=function(){h.classList.remove('zeit-'+n,'taghell','daemmer','abend');h.classList.add('ohne-avif')};
  i.fetchPriority='high';i.src=datei(an?n+'-aus':n,schmal?'hoch':breit);
})(document,window);
