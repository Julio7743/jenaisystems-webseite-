/* JenAiSystems – Leben in und vor den Tonhäusern. Läuft auf allen Seiten mit Angeboten.
   Die Bilder kommen erst, wenn ein Abschnitt näher rückt. Ohne dieses Skript und ohne Bewegungswunsch steht überall gleich das fertige, beleuchtete Bild.
   Alle Bewegungen sind vorab gerendert: Ein Film enthält nur die Pixel, die sich vom Standbild unterscheiden, und wird Bild für Bild darübergelegt.
   Nichts bewegt sich hinter Text. Geschichten laufen nacheinander. Pause (html.still), verdeckter Tab und Wegscrollen halten alles an. */
(function(){
  var D=document,H=D.documentElement,G=[].slice.call(D.querySelectorAll('.th-c'));if(!G.length)return;
  var winter=H.classList.contains('winter'),SUF=winter?'':'-s',PFAD='img/haus/',C=.98163,eng=matchMedia('(max-width:900px)'),maus=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var io=window.IntersectionObserver,verb=navigator.connection||{},ruhig=!io||matchMedia('(prefers-reduced-motion: reduce)').matches||verb.saveData;
  var V4=!!D.querySelector('.b-stadt-v3'); // Startseite: Die drei Angebotshäuser und ihre Wiese stellt jena-v4.js, hier bleiben Schnee und Glühwürmchen
  function klemm(x,a,b){return x<a?a:x>b?b:x}
  function zw(a,b){return a+Math.random()*(b-a)}
  function weich(u){u=klemm(u,0,1);return u*u*(3-2*u)}
  function neu(t,c,wo,vor){var e=D.createElement(t);e.className=c;e.setAttribute('aria-hidden','true');if(vor!==undefined)wo.insertBefore(e,vor);else wo.appendChild(e);return e}
  function bild(n){return'url('+PFAD+n+SUF+'.avif?v='+(n==='x-baum'?'v4':'h1')+')'}
  // Der große Rand nach oben: Wer per Sprungmarke tiefer einsteigt, findet auch dort beleuchtete Häuser
  function sieh(e,fn,opt){var o=new io(function(x){if(x[x.length-1].isIntersecting){o.disconnect();fn()}},opt);o.observe(e);return o}

  /* Bilder laden, bevor man ankommt. Das Kopfbild hat Vorrang: Vorher geht es erst nach dem Laden der Seite oder beim ersten Scrollen los. */
  function nah(g){if(g.classList.contains('nah'))return;if(!ruhig&&g.classList.contains('jena')&&!V4)dunkel(g);g.classList.add('nah')}
  var vorab=false;function vorladen(){if(vorab)return;vorab=true;removeEventListener('scroll',vorladen);if(io)G.forEach(function(g){sieh(g,function(){nah(g)},{rootMargin:'1100px 0px 1100px 0px'})});else G.forEach(nah)}
  if(D.readyState==='complete'||scrollY>40||G[0].getBoundingClientRect().top<innerHeight)vorladen();else{addEventListener('scroll',vorladen,{passive:true});addEventListener('load',function(){setTimeout(vorladen,1200)})}

  /* ---- Der Takt: ein gemeinsamer Bildwechsel für alles, höchstens 30 Bilder je Sekunde ---- */
  var T=[],an=false,z0=0,rest=0;
  function los(){if(an||D.hidden||H.classList.contains('still')||!T.length)return;an=true;z0=performance.now();requestAnimationFrame(takt)}
  function takt(t){an=false;if(D.hidden||H.classList.contains('still'))return;var dt=klemm((t-z0)/1000,0,.1);
    if(dt>=.03){z0=t;T=T.filter(function(f){return f.e&&!f.e.da?true:f(dt)!==false})}
    if(T.some(function(f){return!f.e||f.e.da})){an=true;requestAnimationFrame(takt)}}
  function tue(f,e){f.e=e;T.push(f);los();return f}
  D.addEventListener('visibilitychange',los);D.addEventListener('ruhe',los);
  // Sichtbarkeit eines Elements, einmal beobachtet
  function sicht(e){if(e.sicht_)return e.sicht_;var s=e.sicht_={da:false};new io(function(x){s.da=x[x.length-1].isIntersecting;if(s.da)los()}).observe(e);return s}
  // Straße im Blick: Fenster und Tür sind gemeinsam zu sehen
  function tor(h){if(h.tor)return h.tor;var s=h.tor={da:false},target=h.e.querySelector('.th-diorama')||h.e.querySelector('.th-u')||h.e;new io(function(x){s.da=x[x.length-1].intersectionRatio>.72;if(s.da)los()},{threshold:[0,.72,1]}).observe(target);return s}
  function warte(s,e){return new Promise(function(ok){tue(function(dt){if((s-=dt)<=0){ok();return false}},e&&sicht(e))})}

  /* ---- Filme ---- */
  var LISTE=null,BOGEN={},FOLGE=[];
  function liste(){return LISTE||(LISTE=fetch(PFAD+'filme'+SUF+'.json?v=h1').then(function(r){if(!r.ok)throw 0;return r.json()}))}
  function bogen(n){
    if(!BOGEN[n]){BOGEN[n]=fetch(PFAD+n+SUF+'.avif?v=h1').then(function(r){if(!r.ok)throw 0;return r.blob()}).then(createImageBitmap);FOLGE.push(n);
      if(FOLGE.length>(eng.matches?3:9)){var a=FOLGE.shift(),b=BOGEN[a];delete BOGEN[a];b.then(function(m){setTimeout(function(){m.close()},9000)}).catch(function(){})}}
    return BOGEN[n]}
  // Fenster hängen oben am Haus, die Straße unten. mitte: wo die Hausmitte des Films im Haus liegt
  function film(h,n,vorn){
    if(h.F[n])return h.F[n];
    var parent=vorn?(h.e.querySelector('.th-house-art')||h.e):(n.indexOf('s_tuer-')===0?(h.e.querySelector('.th-house-ground')||h.e):h.e),ref=vorn?null:(h.e.querySelector('.th-s')||null),c=neu('canvas',vorn?'auf':'',parent,ref),x=c.getContext('2d'),M=null,B=null,s=1,jetzt=-1,lauf=0;c.hidden=true;
    return h.F[n]={c:c,
      hol:function(){return Promise.all([liste(),bogen(n)]).then(function(a){M=a[0][n];B=a[1];if(!M)throw 0;
        var u=function(v){return'calc('+v.toFixed(4)+'*var(--u))'},p=M.p,w=M.b/p,ho=M.h/p,b=h.e.offsetWidth/h.u(),v=n.charAt(0)==='f'&&M.x<-5&&b<10?4.9:0;
        c.style.width=u(w);c.style.height=u(ho);c.style.left=u(M.x+v+b/2);if(n.charAt(0)==='f'){c.style.top=u((18.6-M.z)*C);c.style.bottom=''}else c.style.bottom=u(M.z*C+1.25-ho);
        s=Math.min(1,w*h.u()*Math.min(2,devicePixelRatio||1)/M.b);if(s>.8)s=1;var W=Math.round(M.b*s),K=Math.round(M.h*s);if(c.width!==W||c.height!==K){c.width=W;c.height=K;jetzt=-1}return M})},
      zeig:function(i){if(i===jetzt||!B)return;jetzt=i;x.clearRect(0,0,c.width,c.height);M.f[i].forEach(function(k){var t=M.t[k];try{x.drawImage(B,t[0],t[1],t[2],t[3],t[4]*s,t[5]*s,t[2]*s,t[3]*s)}catch(e){}});c.hidden=false},
      leer:function(){jetzt=-1;c.hidden=true},
      // von, bis: Bildnummern. halt: letztes Bild stehen lassen
      spiel:function(o){o=o||{};var f=this,ich=++lauf;return f.hol().then(function(){return new Promise(function(ok){var n=M.f.length-1,a=o.von===undefined?Math.max(0,o.weiter?jetzt:0):o.von,z=o.bis===undefined?n:o.bis,r=z<a?-1:1,t=0;f.zeig(a);if(o.start)o.start();
        tue(function(dt){if(ich!==lauf){ok(false);return false}t+=dt;var i=a+r*Math.floor(t*M.r*(o.tempo||1)+1e-6);if((z-i)*r<=0){f.zeig(z);if(!o.halt)f.leer();ok(true);return false}f.zeig(i)},sicht(h.e))})})}}
  }

  /* ---- Häuser ---- */
  var FENSTER={web:'f_laden-web',chat:'f_buero-chat',ki:'f_betrieb-ki',start:'f_start-start',pflege:'f_pflege-pflege',wachs:'f_wachs-wachs',poten:'f_poten-poten',umset:'f_umset-umset',assi:'f_nacht-assi',betreu:'f_betreu-betreu',schul:'f_schul-schul'},
    TUER={web:'web',start:'web',startb:'web',chat:'chat',assi:'chat',ki:'ki',pflege:'pflege',schul:'pflege',wachs:'wachs',betreu:'wachs',umset:'umset',umsetn:'umset'},HS=[];
  function Haus(e){
    var n=e.dataset.h,h={e:e,n:n,F:{},text:e.querySelector('.th-house-upper')||e.querySelector('.th-s').nextSibling,laeuft:false,offen:false,b:n==='assi'&&e.classList.contains('eng1')?8:0,u:function(){var foot=e.querySelector('.th-u'),height=foot&&getComputedStyle(foot).display!=='none'?parseFloat(getComputedStyle(foot).height)/5.373:0;return height||parseFloat(getComputedStyle(e).getPropertyValue('--u'))||40}};
    h.fenster=function(){var f=FENSTER[n];if(!f||h.laeuft||(n==='umset'&&eng.matches))return Promise.resolve();h.laeuft=true;return film(h,f).spiel().catch(function(){}).then(function(){h.laeuft=false})};
    h.tuer=function(auf){if(h.offen===auf||h.strasse||H.classList.contains('still'))return;h.offen=auf;var f=film(h,'s_tuer-'+(TUER[n]||'poten'));f.spiel(auf?{weiter:true,halt:true}:{weiter:true,bis:0,tempo:1.3}).catch(function(){})};
    h.wach=function(d){clearTimeout(h.uhr);if(e.classList.contains('wach')===d)return;e.classList.toggle('wach',d);if(ruhig)return;h.tuer(d);if(d&&!stumm)h.fenster()};
    neu('i','glut',e,h.text);
    if(V4&&e.closest('.jena')){h.fenster=function(){return Promise.resolve()};h.tuer=function(){}} // gemalte Türen und Fenster der früheren Häuser
    e.addEventListener('pointerenter',function(v){if(v.pointerType==='mouse')h.wach(true)});
    e.addEventListener('pointerleave',function(v){if(v.pointerType==='mouse'&&!e.querySelector(':focus-visible'))h.wach(false)});
    e.addEventListener('focusin',function(v){if(v.target.matches(':focus-visible'))h.wach(true)});
    e.addEventListener('focusout',function(v){if(!e.contains(v.relatedTarget)&&!e.matches(':hover'))h.wach(false)});
    e.addEventListener('pointerdown',function(v){if(v.pointerType!=='mouse')h.kurz()});
    h.kurz=function(){h.wach(true);clearTimeout(h.uhr);h.uhr=setTimeout(function(){h.wach(false)},4600)};
    return h}
  var stumm=false;G.forEach(function(g){g.H=[].map.call(g.querySelectorAll('.th'),Haus);HS=HS.concat(g.H)});
  if(ruhig)return;

  /* ---- Auftritt: Dämmerung, dann gehen die Lichter an ---- */
  function dunkel(g){
    var A=g.A={};
    if(!eng.matches){
      ['dunst','fleck turm','fleck planeten','weg aus','luecke aus'].forEach(function(k){var e=A[k.split(' ')[k.indexOf('fleck')?0:1]]=neu('i',k,g,g.firstChild);e.style.backgroundImage=/dunst/.test(k)?bild2('tal-jena'):/turm/.test(k)?bild2('fleck-turm'):/planeten/.test(k)?bild2('fleck-plan'):/weg/.test(k)?bild2('weg'):[0,0,0,0].map(function(){return bild2('luecke')}).join()});
      // Reihenfolge der Ebenen: Tal, dann Turm und Planetarium
      g.insertBefore(A.dunst,g.firstChild);g.append(A.weg,A.luecke)}
    g.H.forEach(function(h){var f={web:'rot',chat:'blau',ki:'gruenr'}[h.n],v=h.e.querySelector('.th-s');h.aus=[['th-w','w-'+f],['th-d','d-'+h.n],['th-u','e-'+f]].map(function(q){var i=neu('i',q[0]+' aus',h.e,h.text);i.style.backgroundImage=bild2(q[1]);return i});h.e.classList.add('dunkel')});
  }
  function bild2(n){var v=/^(tal-|fleck-)/.test(n)?'v4':'h1';return'url('+PFAD+n+SUF+'-aus.avif?v='+v+')'}
  function hell(e){if(e){e.classList.add('an');setTimeout(function(){e.remove()},2200)}}
  function hausHell(h){if(!h.aus)return Promise.resolve();var a=h.aus;h.aus=null;hell(a[2]);return warte(.32).then(function(){hell(a[1]);hell(a[0]);h.e.classList.remove('dunkel')})}

  /* ---- Drei Geschichten: Straße und Fenster spielen zusammen ---- */
  function tausche(fig,weg){if(fig)fig.classList.toggle('weg',weg)}
  var GES={
    web:function(h){ // Schild geht an, die Figur bemerkt es und geht hinein
      var p=h.e.querySelector('.p1');h.strasse=true;var f=film(h,'s_laden-web',true);
      return f.spiel({halt:true,start:function(){tausche(p,true)}}).then(function(){f.leer();h.strasse=false;h.drin=true;return warte(.3,h.e)}).then(function(){return eng.matches?0:h.fenster()})},
    chat:function(h){ // Draußen eine Frage, drinnen die Antwort
      var p=h.e.querySelector('.p2'),f=film(h,'s_frage-chat',true);h.strasse=true;return Promise.all([f.spiel({halt:true,start:function(){tausche(p,true)}}),warte(1.15,h.e).then(function(){return eng.matches?0:h.fenster()})]).then(function(){tausche(p,false);return warte(.3,h.e)}).then(function(){f.leer();h.strasse=false})},
    ki:function(h){return h.fenster()}};
  function zurueck(h){ // Die Figur kommt mit einer Pflanze wieder heraus
    h.drin=false;h.strasse=true;return film(h,'s_laden2-web',true).spiel({halt:true}).then(function(){h.strasse=false})}
  // Die Geschichte beginnt erst, wenn die Straße zu sehen ist. Bis dahin bewegt sich nur das Fenster.
  var OFFEN=[];
  function vortrag(h){if(h.n==='ki')return erzaehl(h);var s=tor(h),w=0;return new Promise(function(ok){tue(function(dt){if(s.da){ok(true);return false}if((w+=dt)>6){ok(false);return false}},sicht(h.e))}).then(function(da){if(da)return erzaehl(h);OFFEN.push(h);return h.fenster()})}
  function erzaehl(h){return GES[h.n]?GES[h.n](h).catch(function(){h.strasse=false}):h.fenster()}

  var J=G.filter(function(g){return g.classList.contains('jena')})[0];
  if(J&&V4)sieh(J,function(){if(!eng.matches)leben()},{rootMargin:'0px 0px -30% 0px'});
  if(J&&!V4)(function(){
    var h=J.H;
    // Licht geht an, sobald die Obergeschosse zu sehen sind. Die Geschichten warten, bis auch das Schaufenster da ist.
    function dach(q){return q.e.querySelector('.th-diorama')||q.e.querySelector('.th-d')||q.e}
    function blick(e,r){return new Promise(function(ok){sieh(e,ok,{rootMargin:'20000px 0px '+r+' 0px'})})}
    if(eng.matches){warte(2,h[0].e).then(rauchen);h.forEach(function(q){var da=blick(q.e.querySelector('.th-s'),'-30%');sieh(dach(q),function(){warte(.25).then(function(){return hausHell(q)}).then(function(){return warte(.9)}).then(function(){return da}).then(function(){q.kurzLicht();return q.fenster()}).then(function(){leise(q)});if(GES[q.n]&&q.n!=='ki'){tor(q);OFFEN.push(q)}},{rootMargin:'20000px 0px -52% 0px'});q.kurzLicht=function(){stumm=true;q.kurz();stumm=false}});return}
    var da=blick(h[0].e.querySelector('.th-s'),'-30%');
    sieh(dach(h[0]),function(){
      var A=J.A||{};stumm=true;
      warte(.35).then(function(){hell(A.dunst);hell(A.weg);hell(A.luecke);return warte(.6)}).then(function(){hausHell(h[0]);return warte(.5)}).then(function(){hausHell(h[1]);return warte(.42)}).then(function(){hausHell(h[2]);return warte(.95)})
      .then(function(){hell(A.turm);return warte(.45)}).then(function(){hell(A.planeten);return warte(1.1)})
      .then(function(){leben();return da}).then(function(){return vortrag(h[0])}).then(function(){return warte(1.2,J)}).then(function(){return vortrag(h[1])}).then(function(){return warte(1.2,J)}).then(function(){return vortrag(h[2])}).then(function(){stumm=false;return warte(4,J)}).then(function(){leise(null)})
    },{rootMargin:'20000px 0px -52% 0px'});
  })();

  /* ---- Leises Leben: unregelmäßig, immer nur eines ---- */
  function haltung(e,folge,n,wo){ // folge: [Haltung, Sekunden]
    return folge.reduce(function(p,q){return p.then(function(){e.style.backgroundPosition=(q[0]/(n-1)*100)+'% 0';return warte(q[1],wo)})},Promise.resolve()).then(function(){e.style.backgroundPosition='0 0'})}
  function katze(e){var a=[[[1,.1],[2,.1],[3,.35],[4,.1],[5,.1]],[[6,.16],[0,.2],[6,.13]],[[7,1.4],[0,.1]],[[8,1.2],[6,.15],[8,.7]]];return haltung(e,a[Math.floor(Math.random()*4)],9,e.parentNode)}
  function hund(e){var w=[];for(var i=0;i<7;i++)w=w.concat([[1,.07],[2,.07],[4,.07],[3,.08],[4,.07],[2,.07]]);return haltung(e,Math.random()<.65?w:[[5,1.3],[0,.3],[6,1]],7,e.parentNode)}
  function vogel(h){ // fliegt an, sitzt auf dem Schild, schaut sich um, fliegt weiter
    var e=h.vogel||(h.vogel=neu('i','vogel',h.e)),u,b=h.e.offsetWidth,li=Math.random()<.5,zx,zy=(18.6-14.02)*C-1.02+.13,t=0,q=null,B=[0,1,0,2,3,0,3,1,0],i=0,r=.4;e.style.backgroundImage=bild('x-vogel');
    return new Promise(function(ok){tue(function(dt){u=u||h.u();zx=(b/u>10?2.2:.9)+(li?0:4.2);t+=dt;var k,x,y;
      if(t<1.5){k=1-Math.pow(1-t/1.5,2);x=zx+(li?-1:1)*5.2*(1-k);y=zy-3.4*(1-k)*(1-k)-.5*Math.sin(Math.PI*k);q=[4,5,6,5][Math.floor(t*15)%4]}
      else if(t<8.2){x=zx;y=zy;if((r-=dt)<0){i++;r=zw(.35,1.3)}q=B[i%9]}
      else{k=(t-8.2)/1.5;if(k>=1){e.style.opacity=0;ok();return false}x=zx+(li?1:-1)*5.6*k*k;y=zy-3.8*k;q=[4,5,6,5][Math.floor(t*15)%4]}
      e.style.opacity=klemm(Math.min(t*4,(9.7-t)*3),0,1);e.style.backgroundPosition=(q/6*100)+'% 0';e.style.transform='translate('+(x*u).toFixed(1)+'px,'+(y*u).toFixed(1)+'px) scaleX('+(li?1:-1)+')';e.style.left=e.style.top=0},sicht(h.e))})}
  function turmlicht(){ // Ein Stockwerk im JenTower geht aus und wieder an
    var e=neu('i','fleck turm',J,J.querySelector('.th-reihe')),o=Math.floor(zw(3,9)),a=14+o*7.55;e.style.backgroundImage=bild2('fleck-turm');e.style.opacity=0;e.style.clipPath='inset('+a+'% '+zw(35,58)+'% '+(100-a-5)+'% 26%)';
    return warte(.1,J).then(function(){e.style.opacity=.9;return warte(zw(2.5,5),J)}).then(function(){e.style.opacity=0;return warte(1.3,J)}).then(function(){e.remove()})}
  // Spaziergang auf dem Weg durchs Tal, klein in der Ferne
  var WEG=/*WEGE*/[[[-6.59,-24.6,1.0],[-7.23,-23.77,1.0],[-7.33,-22.91,1.0],[-6.77,-22.04,1.0],[-6.02,-21.17,1.0],[-5.65,-20.3,1.0],[-6.01,-19.46,1.0],[-6.74,-18.63,1.0],[-7.3,-17.79,1.0],[-7.19,-16.93,1.0],[-6.55,-16.07,1.0],[-5.91,-15.2,1.0],[-5.8,-14.3,1.0],[-6.37,-13.39,1.0],[-7.11,-12.49,1.0],[-7.48,-11.6,1.0],[-7.09,-10.74,1.0],[-6.34,-9.9,1.0],[-5.76,-9.07,1.0],[-5.87,-8.26,1.0],[-6.53,-7.47,1.0],[-7.19,-6.7,1.0],[-7.31,-5.96,1.0],[-6.77,-5.24,1.0],[-6.05,-4.56,0.98],[-5.7,-3.9,0.96],[-6.08,-3.27,0.93],[-6.83,-2.66,0.91],[-7.4,-2.09,0.88],[-7.32,-1.53,0.85],[-6.73,-1.01,0.81],[-6.11,-0.52,0.78],[-5.95,-0.05,0.74],[-6.32,0.41,0.7],[-6.84,0.82,0.66],[-7.11,1.2,0.62],[-6.89,1.57,0.62],[-6.42,1.91,0.62],[-5.99,2.15,0.62]],[[5.71,-24.6,1.0],[6.43,-23.77,1.0],[6.56,-22.91,1.0],[5.98,-22.04,1.0],[5.2,-21.17,1.0],[4.8,-20.3,1.0],[5.16,-19.46,1.0],[5.9,-18.63,1.0],[6.47,-17.79,1.0],[6.37,-16.93,1.0],[5.74,-16.07,1.0],[5.11,-15.2,1.0],[4.98,-14.3,1.0],[5.49,-13.39,1.0],[6.17,-12.49,1.0],[6.49,-11.6,1.0],[6.12,-10.74,1.0],[5.39,-9.9,1.0],[4.85,-9.07,1.0],[5.0,-8.26,1.0],[5.71,-7.47,1.0],[6.42,-6.7,1.0],[6.58,-5.96,1.0],[6.06,-5.24,1.0],[5.34,-4.56,0.98],[4.97,-3.9,0.96],[5.29,-3.27,0.93],[5.96,-2.66,0.91],[6.47,-2.09,0.88],[6.41,-1.53,0.85],[5.91,-1.01,0.81],[5.38,-0.52,0.78],[5.25,-0.05,0.74],[5.59,0.41,0.7],[6.06,0.82,0.66],[6.29,1.2,0.62],[6.07,1.57,0.62],[5.62,1.91,0.62],[5.21,2.15,0.62]]]/*ENDE*/,GANG=[['gang1',2.8,.9,1.1],['gang2',2.6,.95,1.55],['gang3',1.9,.9,.8]],BAUM=/*BAUM*/[[0,-16.07,-7.29,-11.119,3.323,5.646,0.0,842.2,99.9],[0,-10.75,-7.767,-5.751,3.377,5.511,13.779,828.6,102.4],[0,-8.01,-9.141,-4.264,2.57,4.082,26.867,1088.9,138.2],[0,-3.0,-8.892,-0.01,2.077,3.207,36.488,1347.4,175.9],[0,2.32,-6.976,4.942,1.84,2.833,44.345,1521.0,199.1],[1,-22.64,3.334,-18.17,2.991,5.305,54.015,935.5,106.3],[1,-10.44,3.466,-7.252,2.174,3.542,64.108,1287.5,159.2],[1,-7.66,5.783,-4.251,2.342,3.725,73.242,1195.0,151.4],[1,-3.37,5.236,0.774,2.83,4.408,84.231,988.7,128.0],[1,1.76,3.633,4.432,1.839,2.849,92.093,1521.8,198.0],[1,2.36,5.451,5.175,1.942,2.971,99.778,1440.8,189.9]]/*ENDE*/,dran=Math.floor(Math.random()*3),geht=false;
  function spazier(){
    if(geht||!WEG.length)return Promise.resolve();geht=true;var g=GANG[dran++%3],wn=Math.floor(Math.random()*WEG.length),P=WEG[wn],e=neu('i','geher',J,J.querySelector('.th-reihe')),t=0,s=0,i=0,ri=0,dreh=1,k=.42,takte=.95,v,vb=J.querySelector('.th-reihe').offsetWidth/29.2;
    // Tannen, die näher stehen, verdecken ihn. Der Baum liegt pixelgleich über dem Hintergrund und wird nur zugeschaltet, solange der Weg dahinter verläuft.
    var TANNE=BAUM.filter(function(b){return b[0]===wn}).map(function(b){var i=neu('i','tanne',J,J.querySelector('.th-reihe'));i.style.cssText='left:calc(50% + '+(b[2]*.859+.4).toFixed(3)+'*var(--v));top:calc(('+(-4.45+(13.48-b[3])*.859).toFixed(3)+' - var(--hoch))*var(--v));width:calc('+(b[4]*.859).toFixed(3)+'*var(--v));height:calc('+(b[5]*.859).toFixed(3)+'*var(--v));background-size:'+b[7]+'% '+b[8]+'%;background-position:'+b[6]+'% 0';i.style.backgroundImage=bild('x-baum');return{e:i,z:b[1],o:b[3]}});
    e.style.backgroundImage=bild('x-'+g[0]);var L=[0];for(var n=1;n<P.length;n++)L[n]=L[n-1]+Math.hypot(P[n][0]-P[n-1][0],P[n][1]-P[n-1][1]);var ende=L[P.length-1];v=1.37*(g[0]==='gang2'?.75:1)*k/.859*takte;
    var hoehe=g[0]==='gang2'?2.6:3.1;e.style.width='calc('+(g[1]*k)+'*var(--v))';e.style.height='calc('+(hoehe*k)+'*var(--v))';
    tue(function(dt){t+=dt;s+=v*dt*(P[i]?P[i][2]:1);while(i<P.length-2&&L[i+1]<s)i++;var q=klemm((s-L[i])/(L[i+1]-L[i]),0,1),a=P[i],b=P[i+1],x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,m=a[2],r=b[0]>a[0]?1:-1;ri=ri||r;dreh+=klemm(r-dreh,-dt*5,dt*5);
      if(s>=ende){geht=false;e.remove();TANNE.forEach(function(b){b.e.remove()});return false}
      TANNE.forEach(function(b){b.e.hidden=y<b.z||y>b.o+.6});
      e.style.opacity=s>ende-1.5?0:1;e.style.backgroundPosition=(Math.floor(t*takte*12)%12/11*100)+'% 0';
      var fx=g[3]/g[1];e.style.transformOrigin=(fx*100)+'% 100%';e.style.left='calc(50% + '+(x*.859+.4-g[3]*k).toFixed(3)+'*var(--v))';e.style.top='calc(('+(-4.45+(13.48-y)*.859-(hoehe-.3)*k).toFixed(3)+' - var(--hoch))*var(--v))';e.style.transform='scale('+(m*dreh).toFixed(3)+','+m+')'},sicht(J));return Promise.resolve()}

  function leise(nur){ // nur: am Handy genau ein Haus
    var letzte='',H_=nur?[nur]:J.H,W=[];
    H_.forEach(function(h){W.push(['f'+h.n,function(){return h.fenster()}]);if(h.n==='web')W.push(['zurueck',function(){return h.drin?zurueck(h):h.fenster()}]);if(h.n!=='ki')W.push(['vogel'+h.n,function(){return vogel(h)}]);
      var k=h.e.querySelector('.p5'),d=h.e.querySelector('.p3');if(k)W.push(['katze',function(){return katze(k)}],['katze2',function(){return katze(k)}]);if(d)W.push(['hund',function(){return hund(d)}],['hund2',function(){return hund(d)}])});
    if(!nur)W.push(['turm',turmlicht],['geher',spazier]);
    if(!nur)spazier();
    (function weiter(){var o;warte(.5,nur?nur.e:J).then(function(){o=OFFEN.filter(function(q){return tor(q).da&&(!nur||q===nur)})[0];if(!o)return warte(zw(2,6),nur?nur.e:J)}).then(function(){o=o||OFFEN.filter(function(q){return tor(q).da&&(!nur||q===nur)})[0];if(o){OFFEN.splice(OFFEN.indexOf(o),1);return erzaehl(o)}var h=J.H[0],w=h.drin&&letzte&&(!nur||nur===h)&&Math.random()<.5?['zurueck',function(){return zurueck(h)}]:W[Math.floor(Math.random()*W.length)];if(w[0]===letzte)return;letzte=w[0];return w[1]()}).catch(function(){}).then(weiter)})()}

  /* Rauch aus den Schornsteinen, Schnee oder Glühwürmchen zwischen den Häusern */
  function tupfer(f,st){var c=D.createElement('canvas'),x=c.getContext('2d'),v;c.width=c.height=64;v=x.createRadialGradient(32,32,0,32,32,32);st.forEach(function(s){v.addColorStop(s[0],'rgba('+f+','+s[1]+')')});x.fillStyle=v;x.fillRect(0,0,64,64);return c}
  function rauchen(){
    var rauch=tupfer('214,208,224',[[0,.3],[.4,.2],[.75,.05],[1,0]]);
    [[0,.8,-3.7],[1,2.95,-3.95]].forEach(function(o,i){
      var h=J.H[o[0]],c=neu('canvas','',h.e,h.e.firstChild),x=c.getContext('2d'),L=[],n=0,ruhe=i*3,k=0,wd=0,w,hh;c.style.cssText='left:calc('+(4+o[1]-1.2)+'*var(--u));top:calc('+(o[2]-4.6)+'*var(--u));width:calc(4*var(--u));height:calc(4.7*var(--u));z-index:-2';w=c.width=200;hh=c.height=235;
      tue(function(dt){wd+=dt;var wind=.5+.35*Math.sin(wd*.23+i*2);if(ruhe>0)ruhe-=dt;else if((n-=dt)<0){n=zw(.2,.42);L.push({x:0,t:0,l:zw(4.5,6.5),g:zw(.8,1.25)});if(++k>zw(14,40)){k=0;ruhe=zw(3,8)}}
        x.clearRect(0,0,w,hh);L=L.filter(function(p){p.t+=dt;var u=p.t/p.l;if(u>=1)return false;p.x+=dt*(4+20*wind*u);var g=(15+79*Math.pow(u,.8))*p.g,y=hh-1-u*(1.35-.45*u)*188,a=Math.min(1,u*45)*Math.pow(1-u,1.4);x.globalAlpha=a;x.drawImage(rauch,60+p.x-g/2,y-g/2,g,g);if(u<.3){x.globalAlpha=a*(1-u/.3);x.drawImage(rauch,60+p.x-g/2,y-g/2,g,g)}return true})},sicht(h.e))})}
  function leben(){
    if(!V4)rauchen();var c=neu('canvas','flocken',J,J.querySelector('.th-reihe')),x=c.getContext('2d'),N=[],w,h,t=0,sch=0,s=winter?tupfer('255,255,255',[[0,1],[.35,.9],[.65,.35],[1,0]]):tupfer('255,226,140',[[0,1],[.12,.95],[.3,.35],[1,0]]);
    function mass(){var r=c.getBoundingClientRect();w=c.width=Math.round(Math.min(r.width,1700));h=c.height=Math.round(r.height*w/r.width);N=[];for(var i=0;i<(winter?56:20);i++)N.push({x:Math.random(),y:winter?Math.random():zw(.42,.92),g:winter?zw(2.4,6):zw(9,17),v:zw(.02,.045),f:zw(0,6.3),a:zw(.4,.85),r:zw(.4,1.1)})}
    mass();addEventListener('resize',function(){clearTimeout(sch);sch=setTimeout(mass,200)});
    tue(function(dt){t+=dt;x.clearRect(0,0,w,h);N.forEach(function(f){var a=f.a;if(winter){f.y+=f.v*dt;f.x+=dt*Math.sin(t*f.r+f.f)*.006;if(f.y>1.02){f.y=-.02;f.x=Math.random()}}else{f.x+=dt*.012*Math.sin(t*f.r*.7+f.f);f.y+=dt*.012*Math.cos(t*f.r+f.f*2);a=Math.pow(Math.max(0,Math.sin(t*f.r*1.3+f.f*3)),2)}x.globalAlpha=a;x.drawImage(s,f.x*w-f.g/2,f.y*h-f.g/2,f.g,f.g)})},sicht(J));
    if(!winter&&!V4)falter()}
  function falter(){var h=J.H,e=neu('i','falter',J),k=0,t=0,p=0,a,b;e.style.backgroundImage=bild('x-falter');function ort(){var q=h[Math.floor(Math.random()*3)].e;return[q.offsetLeft+q.offsetWidth*zw(.12,.88),q.offsetTop+q.offsetHeight-q.offsetWidth*zw(.12,.3)]}a=ort();b=ort();
    tue(function(dt){t+=dt;p+=dt/k;if(!k||p>=1){a=b;b=ort();k=Math.hypot(b[0]-a[0],b[1]-a[1])/zw(45,70)+zw(1,3);p=0}var u=weich(p),x=a[0]+(b[0]-a[0])*u+Math.sin(t*2.1)*14,y=a[1]+(b[1]-a[1])*u+Math.sin(t*3.3)*10-50*Math.sin(Math.PI*u);e.style.backgroundPosition=(Math.floor(t*13)%4/3*100)+'% 0';e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scaleX('+(b[0]>a[0]?1:-1)+')'},sicht(J))}

  /* ---- Alle anderen Häuser: beim Ankommen einmal wach, dann ab und zu eine kleine Bewegung im Fenster ---- */
  G.forEach(function(g){if(g===J||!g.H.length)return;var kette=Promise.resolve();
    g.H.forEach(function(h,i){sieh(h.e.querySelector('.th-s'),function(){kette=kette.then(function(){return warte(.5,h.e)}).then(function(){if(!maus)h.kurz();return h.fenster()})},{rootMargin:'20000px 0px -38% 0px'})});
    (function weiter(){warte(zw(9,18),g).then(function(){var a=g.H.filter(function(h){return sicht(h.e).da&&!h.laeuft}),h=a[Math.floor(Math.random()*a.length)];if(!h)return;var k=h.e.querySelector('.p5'),d=h.e.querySelector('.p3'),z=Math.random();return k&&z<.4?katze(k):d&&z<.4?hund(d):z>.8?vogel(h):h.fenster()}).catch(function(){}).then(weiter)})()});
})();
