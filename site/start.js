/* Läuft vor dem ersten Bild: Nur wenn Bewegung erwünscht ist, beginnt die Startseite in der Dämmerung und die Lichter gehen an (welt.js). */
(function(d,w){
  var h=d.documentElement,c=navigator.connection||{};
  h.classList.add('js');
  if(w.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.saveData&&w.WebGL2RenderingContext&&w.createImageBitmap)h.classList.add('abend');
})(document,window);
