/* Läuft vor dem ersten Bild. Wählt auf der Startseite das Kopfbild zur Uhrzeit des Besuchers, damit nie kurz die falsche Tageszeit zu sehen ist.
   Sonnenauf- und -untergang werden aus Datum und Uhr gerechnet, für die geografische Breite von Jena. Kein Standort, keine Anfrage, nichts wird gespeichert. */
(function(d,w){
  var h=d.documentElement,c=navigator.connection||{},ich=d.currentScript;
  h.classList.add('js');
  if(w.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.saveData)h.classList.add('bewegt');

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
  var jetzt=new Date(),winter=[11,0,1].indexOf(jetzt.getMonth())>=0;
  function datei(n,art){return'img/welt/held-'+n+(winter?'-schnee':'')+'-'+art+'.avif'}
  w.Himmel={sonne:sonne,bild:bild,datei:datei,winter:winter};

  if(!ich||!ich.hasAttribute('data-held'))return;
  var n=bild(jetzt.getHours()*60+jetzt.getMinutes(),sonne(jetzt)),schmal=w.innerWidth<=700,breit=w.innerWidth*(w.devicePixelRatio||1)>1700?'2560':'1600',i=new Image();
  h.classList.add('zeit-'+n);if(['morgen','vormittag','mittag','nachmittag'].indexOf(n)>=0)h.classList.add('taghell');
  h.style.setProperty('--held-q','url('+datei(n,breit)+')');h.style.setProperty('--held-h','url('+datei(n,'hoch')+')');
  function da(){h.classList.add('bild-da')}
  // Kann ein Browser das Bildformat nicht, zeigt er das Abendbild
  i.onload=da;i.onerror=function(){h.classList.remove('zeit-'+n,'taghell');h.classList.add('zeit-abend');h.style.setProperty('--held-q','url(img/welt/held-abend-1600.webp)');h.style.setProperty('--held-h','url(img/welt/held-abend-hoch.webp)');da()};
  i.fetchPriority='high';i.src=datei(n,schmal?'hoch':breit);
})(document,window);
