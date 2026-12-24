/* JenAiSystems – Leben auf der Seite. Wird von welt.js erst geholt, wenn das Kopfbild steht und Bewegung erwünscht ist.
   Die Stadt lebt weiter: Rauch, Schnee, Fenster, kleine Gesten, Passanten. Dazu ein leuchtender Brief, der sich durch die Seite zieht.
   Alles läuft über einen gemeinsamen Takt. Er steht still, sobald nichts davon zu sehen ist, der Tab verdeckt ist oder jemand auf Pause drückt. */
(function(){
  var H=document.documentElement,held=document.querySelector('.buehne:not(.sub)'),S=held&&held.stadt,PI2=Math.PI*2;
  function $(s,r){return(r||document).querySelector(s)}
  function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
  function klemm(x,a,b){return x<a?a:x>b?b:x}
  function weich(a,e,x){x=klemm((x-a)/(e-a),0,1);return x*x*(3-2*x)}
  function zw(a,b){return a+Math.random()*(b-a)}
  function el(t,c,wo){var e=document.createElement(t);if(c)e.className=c;if(wo)wo.appendChild(e);return e}
  function lade(n){return fetch('img/welt/'+n+'.avif').then(function(r){if(!r.ok)throw 0;return r.blob()}).then(createImageBitmap)}

  /* ---- Der gemeinsame Takt ---- */
  var M=[],lauf=false,z0=0;
  function bereit(m){return m.da&&!m.fertig}
  function los(){if(lauf||document.hidden||H.classList.contains('still')||!M.some(bereit))return;lauf=true;z0=performance.now();requestAnimationFrame(takt)}
  function takt(t){
    lauf=false;if(document.hidden||H.classList.contains('still'))return;var dt=Math.min(.05,Math.max(0,(t-z0)/1000)),noch=false;z0=t;
    for(var i=0;i<M.length;i++){var m=M[i];if(!bereit(m))continue;noch=true;m.r+=dt;if(m.r>=m.pause){var d=m.r;m.r=0;m.t+=d;m.bild(d,m.t)}}
    if(noch){lauf=true;requestAnimationFrame(takt)}
  }
  // Ein Baustein läuft nur, solange sein Element im Sichtfeld ist. pause: Mindestabstand zwischen zwei Bildern in Sekunden
  function baustein(e,bild,pause,rand){var m={bild:bild,pause:pause||0,r:0,t:0,da:false};M.push(m);new IntersectionObserver(function(x){m.da=x[x.length-1].isIntersecting;if(m.sicht)m.sicht(m.da);los()},{rootMargin:rand||'0px'}).observe(e);return m}
  document.addEventListener('visibilitychange',los);document.addEventListener('ruhe',los);

  // Weicher Tupfer für Rauch, Schnee und Schatten
  function tupfer(g,farbe,stufen){var c=el('canvas'),x=c.getContext('2d'),v;c.width=c.height=g;v=x.createRadialGradient(g/2,g/2,0,g/2,g/2,g/2);stufen.forEach(function(s){v.addColorStop(s[0],'rgba('+farbe+','+s[1]+')')});x.fillStyle=v;x.fillRect(0,0,g,g);return c}

  if(S)(function(){
    var flaeche=$('.b-stand.leben',held),bild=$('.b-bild',held),alt=$('.rauch',flaeche);
    var P,F=null,T={},W=null; // Hochformat? · Ausschnitte der Figuren · geladene Bögen · Passanten
    // Orte in Prozent des Bildes. Fenster: Mitte und halbe Größe als Anteil
    var ORT={
      q:{rauch:[[67.85,38.2,1],[38.25,51.4,.8]],boden:85.6,einheit:2.23,geher:[6.015,9.962],vorne:[28.359,64.4,22.656,22.533],
        fenster:[[.491,.6307,.0066,.0135],[.4602,.6373,.0062,.0122],[.8664,.678,.0078,.0168],[.8957,.678,.0074,.0168],[.4977,.732,.0078,.0135],[.7945,.74,.0078,.0162],[.8375,.74,.0078,.0162],[.8957,.74,.0074,.0162],[.991,.74,.0074,.0162],[.8957,.802,.0074,.0168],[.991,.8013,.0074,.0162],[.8371,.8027,.0074,.0162],[.7746,.3413,.0123,.0077],[.8391,.3887,.0088,.007],[.7598,.4273,.0069,.007],[.7676,.442,.0108,.007],[.832,.3707,.0104,.0063],[.8066,.4033,.0076,.0057]]},
      h:{rauch:[[85.75,50.2,1.7]],boden:77.7,einheit:5.36,geher:[14.46,6.89],vorne:[13.148,63.909,43.889,14.727],
        fenster:[[.2417,.5373,.0241,.0119],[.2991,.5436,.0241,.0174],[.1861,.5459,.0241,.0196],[.562,.4527,.0149,.0046],[.4185,.4718,.0195,.0046],[.5259,.4886,.0214,.0042],[.5426,.4986,.0195,.0042],[.4565,.5268,.0223,.0042],[.5,.6218,.0214,.0037],[.4704,.6509,.0177,.0037],[.4176,.4805,.013,.0042]]}},O;
    // GESTEN_ANFANG  (Figur: x, y, Breite, Höhe in Prozent des Bildes; dann Zeile, Breite, Höhe im Bogen und Anzahl. Aus werkstatt/gesten_ein.py)
    var GESTEN={q:{f:[44.766,74.267,4.609,5.8,0,94,70,5],b:[42.891,74.067,2.266,4.133,70,46,50,5],c:[48.242,74.267,2.852,7.4,120,58,89,4],k:[40.195,81.667,2.539,4.733,209,52,57,6],j:[16.094,79.0,1.172,6.2,266,24,74,4]},h:{f:[42.222,70.182,10.741,3.864,0,97,71,5],b:[37.685,70.0,5.185,2.773,71,47,51,5],k:[50.463,75.0,6.204,3.318,122,56,61,6]}};
    // GESTEN_ENDE
    function art(){var z=S.zeit();return z<.66?'tag':z<.82?'abend':'nacht'}
    function mass(c,b,h,max){var r=flaeche.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5),w=Math.min(max,Math.round(r.width*b/100*d));c.width=w;c.height=Math.round(w*(r.height*h)/(r.width*b));return c.width}

    /* Rauch: Jeder Schornstein pafft in eigenem Rhythmus, der Wind frischt auf und legt sich */
    function wind(t){return .42+.34*Math.sin(t*.19+1)+.2*Math.sin(t*.47)+.1*Math.sin(t*1.13+2)}
    var FARBE={tag:'250,250,252',abend:'222,210,214',nacht:'132,144,178'},ballen={};
    function wolke(a){if(ballen[a])return ballen[a];var c=el('canvas'),x=c.getContext('2d'),s=tupfer(96,FARBE[a],[[0,.34],[.3,.27],[.6,.11],[.82,.03],[1,0]]);c.width=c.height=128;[[8,10,112],[4,30,84],[40,34,84],[30,2,78],[26,44,82]].forEach(function(q){x.drawImage(s,q[0],q[1],q[2],q[2])});return ballen[a]=c}
    var schlot=[0,1].map(function(i){
      var c=el('canvas','qualm',flaeche),x=c.getContext('2d'),L=[],neu=0,ruhe=i*2.5,k=0,w,h,b=17,hh=32,o;
      function platz(){o=O.rauch[i];c.hidden=!o;if(!o)return;b=17*o[2];hh=(P?15:32)*Math.min(1.25,o[2]);c.style.cssText='left:'+(o[0]-b*.16)+'%;top:'+(o[1]-hh*.965)+'%;width:'+b+'%;height:'+hh+'%';w=mass(c,b,hh,520);h=c.height}
      function paff(t0){var r=zw(.8,1.25);L.push({x:zw(-.008,.008),y:0,t:t0||0,l:zw(5.2,7.8),g:r,d:zw(-.6,.6),f:zw(0,6),s:zw(.2,.34)})}
      function zeichne(dt,t){
        if(!o)return;var v=wind(t+i*40);
        if(ruhe>0)ruhe-=dt;else if((neu-=dt)<=0){paff();neu=zw(.13,.3)*(S.traege()?2:1);if(++k>zw(22,60)){k=0;ruhe=zw(1.2,4.5)}}
        x.clearRect(0,0,w,h);var s=wolke(art());
        L=L.filter(function(p){p.t+=dt;var u=p.t/p.l;if(u>=1)return false;p.x+=dt*(.028+.075*v)*(.25+u*1.5)+Math.sin(t*1.3+p.f)*.0009;p.y+=dt*(.21-.085*u);
          var g=w*(.085+.34*Math.pow(u,.8))*p.g,a=Math.min(1,u*14)*Math.pow(1-u,1.5)*p.s*1.75*weich(.96,.7,p.y)*weich(.82,.58,p.x);x.globalAlpha=klemm(a,0,1);x.save();x.translate(w*.16+p.x*w,h*.965-p.y*h);x.rotate(p.d*p.t*.5+p.f);x.drawImage(s,-g/2,-g/2,g,g);x.restore();return true});
      }
      return{platz:platz,bild:zeichne,vor:function(){for(var q=0;q<34;q++){zeichneStill(.18)}}};
      function zeichneStill(d){neu-=d;if(neu<=0){paff();neu=zw(.13,.3)}L.forEach(function(p){p.t+=d;var u=p.t/p.l;p.x+=d*.06*(.25+u*1.5);p.y+=d*(.21-.085*u)})}
    });

    /* Schnee in zwei Tiefen: hinten viele kleine Flocken, vorn wenige große, unscharfe. Sie folgen der Maus verschieden stark. */
    var schnee=S.winter&&(function(){
      var c=el('canvas','flocken',bild),x=c.getContext('2d'),w,h,N=[],s=tupfer(32,'255,255,255',[[0,1],[.32,.95],[.62,.4],[1,0]]);
      function platz(){var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.25);w=c.width=Math.round(r.width*d);h=c.height=Math.round(r.height*d);
        var n=P?[26,5]:[58,10];N=[];[0,1].forEach(function(e){for(var i=0;i<n[e];i++){var t=Math.random();N.push({e:e,x:Math.random(),y:Math.random(),g:(e?zw(7,13):zw(2.2,5.2))*d,v:e?zw(.085,.13):.026+.034*t,f:zw(0,6.3),a:e?zw(.2,.36):zw(.4,.85),w:zw(.5,1.2),fr:zw(.4,1.1)})}})}
      return{platz:platz,weg:function(){c.remove()},bild:function(dt,t){x.clearRect(0,0,w,h);var b=(wind(t)-.3)*.02,m=S.ist;
        N.forEach(function(f){f.y+=f.v*dt;f.x+=dt*(b*(f.e?2.4:1)+Math.sin(t*f.fr+f.f)*.007*f.w);if(f.y>1.03){f.y=-.03;f.x=Math.random()}if(f.x>1.03)f.x=-.03;else if(f.x<-.03)f.x=1.03;
          var q=f.x-m[0]*(f.e?.2:.05),y=f.y+m[1]*(f.e?.2:.05);x.globalAlpha=f.a*Math.min(1,(1.03-f.y)*6);x.drawImage(s,q*w-f.g/2,y*h-f.g/2,f.g,f.g)})}};
    })();

    /* Fenster: Mal geht eines aus, mal eines an. Nur wenn es draußen dämmert. */
    var licht=[0,1,2,3].map(function(i){return{i:i,ziel:0,ist:0,warte:zw(2,6)+i*3.2,n:-1}});
    function fenster(dt){
      var tag=S.zeit()<.68,neu=false;licht.forEach(function(l){
        if((l.warte-=dt)<=0){if(l.ziel){l.ziel=0;l.warte=zw(5,16)}else if(!tag){var n;do n=Math.floor(Math.random()*O.fenster.length);while(licht.some(function(k){return k.n===n}));l.n=n;S.FE.set(O.fenster[n],l.i*4);l.ziel=zw(.82,.95);l.warte=zw(5,19)}else l.warte=3}
        if(l.ist!==l.ziel){l.ist+=klemm(l.ziel-l.ist,-dt*3.4,dt*2.6);if(Math.abs(l.ist-l.ziel)<.001)l.ist=l.ziel;S.FW[l.i]=l.ist;neu=true}
      });if(neu)S.los();
    }

    /* Kleine Gesten: gerenderte Ausschnitte, die in die Bildtextur geschrieben werden. Zahlen sind Haltungen, ein Paar [Haltung, Sekunden] hält sie. */
    var FOLGE={
      f:[[3,4,3,0,1,2,1,0,3,4,3,0],[3,4,5,4,3,4,5,4,3,0]],
      b:[[1,[2,1.6],1,0],[[3,1.2],0],[4,[5,.35],4,0,4,5,4,0],[1,[2,.9],1,[0,.5],[3,1.1],0]],
      c:[[1,[2,1.7],1,0],[[3,1.3],0],[[4,1.4],0],[1,[2,.8],1,0,[3,.9],0]],
      j:[[1,[2,1.5],1,0],[3,4,3,0,3,4,3,0],[1,[2,.6],3,4,3,[2,.4],1,0]],
      v:[[1,2,1,0,3,4,3,0,1,2,1,0],[3,4,3,0,3,4,3,0]],
      k:[[[6,.16],0],[[6,.14],[0,.18],[6,.14],0],[[1,1.8],0],[[2,1.6],0],[[3,.9],0],[5,[4,.5],5,4,5,4,5,0,[6,.16],0]]},HAEUFIG=['f','f','b','b','c','c','j','j','v','k','k','k'];
    var c2=el('canvas'),x2=c2.getContext('2d',{willReadFrequently:true}),steht={},spielt={},naechste=.9,letzte='',nr=0;
    function bogen(n){if(T[n]===undefined){T[n]=null;var q=nr;lade('gesten-'+(P?'hoch':'quer')+'-'+n).then(function(b){if(q===nr)T[n]=b}).catch(function(){})}return T[n]}
    function zeig(n,i){
      var B=S.szene(),l=F&&F[n];if(!l||steht[n]===i)return;steht[n]=i;var nacht=S.zeit()>.79;
      [['abend',B.t[0],B.b],['tag0',B.g0,B.b0],['tag1',B.g1,B.b1],nacht&&['abend',B.t[1],B.d,1]].forEach(function(u){
        if(!u||!u[1]||!u[2])return;var g=bogen(u[0]);if(i&&!g)return;var b=u[2],X=Math.round(l[0]*b.width/100),Y=Math.round(l[1]*b.height/100),w=Math.round(l[2]*b.width/100),h=Math.round(l[3]*b.height/100);
        c2.width=w;c2.height=h;if(i){x2.drawImage(g,(i-1)*l[5],l[4],l[5],l[6],0,0,w,h);if(u[3]){x2.globalCompositeOperation='source-atop';x2.fillStyle='rgba(16,22,42,.68)';x2.fillRect(0,0,w,h)}x2.globalCompositeOperation='destination-over'}
        x2.drawImage(b,X,Y,w,h,0,0,w,h);x2.globalCompositeOperation='source-over';S.schreibe(u[1],X,Y,c2)});
      S.los();
    }
    function spiele(n,liste){if(!F||!F[n]||spielt[n])return false;spielt[n]={l:liste,i:0,t:0};return true}
    function beliebig(n){var a=FOLGE[n];return a[Math.floor(Math.random()*a.length)]}
    function gesten(dt){
      if(!F)return;var B=S.szene();if(!T.abend&&!bogen('abend'))return;if(S.zeit()<.74){if(B.g0&&!bogen('tag0')|B.g1&&!bogen('tag1'))return}
      for(var n in spielt){var s=spielt[n];if(!s||(s.t-=dt)>0)continue;if(s.i>=s.l.length){spielt[n]=0;continue}var q=s.l[s.i++];zeig(n,q[0]===undefined?q:q[0]);s.t=q[0]===undefined?.11:q[1]}
      if((naechste-=dt)<=0){var wer=HAEUFIG[Math.floor(Math.random()*HAEUFIG.length)];if(!letzte)wer='f';if(wer===letzte||(wer==='f'&&W&&W.dahinter()))naechste=.2;else if(spiele(wer,beliebig(wer))){letzte=wer;naechste=zw(1.4,4.6)}else naechste=.3}
    }
    S.tippt=function(q){if(!F)return;var y=(1-q[1])*100,p=P?2:.8;['k','j','v','f','b','c'].some(function(n){var l=F[n];if(!l||q[0]*100<l[0]-p||q[0]*100>l[0]+l[2]+p||y<l[1]-p||y>l[1]+l[3]+(n==='k'||n==='v'?p:p*5))return false;spiele(n,n==='k'?FOLGE.k[5]:n==='b'?FOLGE.b[2]:n==='c'?FOLGE.c[2]:n==='j'?FOLGE.j[1]:FOLGE[n][0]);return true})};

    /* Passanten auf dem Gehweg: mal jemand mit Hund, mal jemand mit Einkaufstasche. Sie gehen hinter der Dreiergruppe vorbei. */
    W=(function(){
      var c=el('canvas','passanten',flaeche),x=c.getContext('2d'),w,h,top,hoehe,wer=0,warte=5.5,zuletzt='',G={},maske=0,erst=true,schatten=tupfer(64,'6,10,22',[[0,.5],[.5,.3],[1,0]]);
      function platz(){var g=O.geher;top=O.boden-g[1]*.954-.4;hoehe=g[1]+1.6;c.style.cssText='left:0;top:'+top+'%;width:100%;height:'+hoehe+'%';w=mass(c,100,hoehe,P?1100:2300);h=c.height}
      // Zu jeder Tageszeit passend getönt, dazu eine warme Fassung für den Schein der Laternen
      function satz(n){var a=art(),k=n+a,q=nr;if(G[k])return G[k].kalt?G[k]:0;G[k]={};lade('geher-'+n+'-'+(a==='tag'?'tag':'abend')).then(function(b){function ton(f){var v=el('canvas'),y=v.getContext('2d');v.width=b.width;v.height=b.height;y.drawImage(b,0,0);if(f){y.globalCompositeOperation='source-atop';y.fillStyle=f;y.fillRect(0,0,v.width,v.height)}return v}
          G[k]={kalt:ton(a==='nacht'?'rgba(14,20,46,.5)':a==='abend'?'rgba(24,26,52,.16)':0),warm:a==='tag'?0:ton('rgba(255,170,84,.3)'),b:b.width/8,h:b.height/2}}).catch(function(){warte=1e9});return 0}
      function rand(){var a=flaeche.getBoundingClientRect(),b=bild.getBoundingClientRect();return[(b.left-a.left)/a.width*100,(b.right-a.left)/a.width*100]}
      function gruppe(){return P?[17,57]:[39.5,50.5]}
      function bildchen(dt,t){
        if(!wer){if((warte-=dt)>0||S.traege())return;var n=erst?'hund':zuletzt==='hund'?'tasche':Math.random()<.6?'hund':'tasche';if(!satz(n))return;if(!maske){maske=1;lade('vorne-'+(P?'hoch':'quer')).then(function(b){maske=b}).catch(function(){maske=2})}if(maske===1)return;
          var r=rand(),d=n==='hund'?1:-1,b=O.geher[0]*.5;wer={n:n,d:d,x:d>0?r[0]-b:r[1]+b,ende:d>0?r[1]+b:r[0]-b,g:0,v:zw(.94,1.06),halt:n==='hund'?(P?zw(62,80):zw(erst?29:27,36)):0,rast:0,bis:0};erst=false;zuletzt=n}
        var p=wer,s=satz(p.n)||p.s;if(!s)return;p.s=s;var f;
        if(p.halt&&(p.x-p.halt)*p.d>=0){p.halt=0;p.bis=zw(2.8,4.2)}
        if(p.rast<p.bis){p.rast+=dt;var u=p.rast,e=p.bis-u;f=u<.22||e<.18?12:u<.5||e<.34?13:14+(Math.floor(u*7)%2)}
        else{var takte=1.06*p.v;p.g=(p.g+dt*takte)%1;p.x+=p.d*dt*takte*1.075*O.einheit;f=Math.floor(p.g*12)%12}
        x.clearRect(0,0,w,h);
        if((p.ende-p.x)*p.d<=0){wer=0;warte=zw(6,20);return}
        var b=O.geher[0]/100*w,H_=O.geher[1]/hoehe*h,X=p.x/100*w-b/2,Y=(O.boden-top)/hoehe*h-.954*H_,sx=f%8*s.b,sy=(f>>3)*s.h,fuss=(O.boden-top)/hoehe*h,e1=O.einheit/100*w;
        x.globalAlpha=art()==='tag'?.55:.8;(p.n==='hund'?[[-.45,.62],[.62,.7]]:[[0,.62]]).forEach(function(q){x.drawImage(schatten,p.x/100*w+(q[0]-q[1]*.62)*e1,fuss-e1*.13,q[1]*1.24*e1,e1*.26)});
        x.globalAlpha=1;x.drawImage(s.kalt,sx,sy,s.b,s.h,X,Y,b,H_);
        if(s.warm){var nah=0;S.LAMPEN[P?'h':'q'].forEach(function(l){if(l[1]>.6)nah=Math.max(nah,Math.exp(-Math.pow((p.x/100-l[0])/(O.einheit*.013),2)))});x.globalAlpha=nah*.85;if(nah>.02)x.drawImage(s.warm,sx,sy,s.b,s.h,X,Y,b,H_);x.globalAlpha=1}
        if(maske.width){var m=O.vorne;x.globalCompositeOperation='destination-out';x.drawImage(maske,m[0]/100*w,(m[1]-top)/hoehe*h,m[2]/100*w,m[3]/hoehe*h);x.globalCompositeOperation='source-over'}
        // Wer vorbeigeht, wird bemerkt
        var gr=gruppe();if(!p.gesehen&&(p.d>0?p.x>gr[0]-3:p.x<gr[1]+3)){p.gesehen=1;spiele(p.d>0?'b':'c',p.d>0?FOLGE.b[1]:FOLGE.c[0])}
      }
      return{platz:function(){platz();wer=0;maske=0},bild:bildchen,dahinter:function(){var g=gruppe();return wer&&wer.x>g[0]&&wer.x<g[1]}};
    })();

    function einrichten(){P=S.szene().p;O=ORT[P?'h':'q'];F=GESTEN[P?'h':'q'];nr++;T={};steht={};spielt={};S.FW.fill(0);licht.forEach(function(l){l.ziel=l.ist=0;l.n=-1});schlot.forEach(function(s){s.platz()});W.platz();if(schnee)schnee.platz()}
    S.neu=einrichten;var uhr;addEventListener('resize',function(){clearTimeout(uhr);uhr=setTimeout(function(){schlot.forEach(function(s){s.platz()});W.platz();if(schnee)schnee.platz()},180)});
    einrichten();schlot.forEach(function(s){s.vor()});if(alt)alt.remove();
    baustein(held,function(dt,t){schlot[0].bild(dt,t);schlot[1].bild(dt,t);W.bild(dt,t)},.027);
    baustein(held,function(dt){fenster(dt);gesten(dt)});
    if(schnee){var sb=baustein(held,function(dt,t){if(S.traege()){sb.fertig=true;schnee.weg();return}schnee.bild(dt,t)})}
  })();

  /* ---- Der leuchtende Brief: eine Anfrage auf dem Weg durch die Seite ----
     Er liegt immer hinter Texten und Knöpfen und nimmt den Weg am Rand entlang. Der Weg hängt am Scrollen, eine weiche Feder zieht ihn nach. */
  function Brief(wo,vorn){
    var bahn=el('div','bahn');bahn.setAttribute('aria-hidden','true');if(vorn)wo.appendChild(bahn);else wo.insertBefore(bahn,wo.firstChild);
    var S_=[0,1,2,3,4,5].map(function(){return{e:el('u','',bahn),x:0,y:0}}),e=el('i','brief',bahn),b=el('b','',e),px=null,py=0,vx=0,vy=0,bild=-1;
    return{e:e,bahn:bahn,da:function(d){e.classList.toggle('da',d);if(!d)S_.forEach(function(s){s.e.style.opacity=0})},
      setze:function(x,y,t,dt,g){
        if(px===null||Math.abs(x-px)+Math.abs(y-py)>400){px=x;py=y;S_.forEach(function(s){s.x=x;s.y=y})}
        if(dt>0){var f=1-Math.pow(.002,dt);vx+=((x-px)/dt-vx)*f;vy+=((y-py)/dt-vy)*f}px=x;py=y;
        var n=klemm(Math.round(3+vx/210+Math.sin(t*1.05)*1.25),0,6);if(n!==bild){bild=n;b.style.backgroundPosition=(n/6*100)+'% 0'}
        e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(klemm(vx/46,-15,15)+Math.sin(t*1.4)*2.4).toFixed(2)+'deg) scale('+(g||1).toFixed(3)+')';
        var a=x,c=y,v=klemm((Math.hypot(vx,vy)-60)/420,0,1),k=1-Math.pow(.0009,dt*1.5);
        S_.forEach(function(s,i){s.x+=(a-s.x)*k;s.y+=(c-s.y)*k;a=s.x;c=s.y;s.e.style.transform='translate('+s.x.toFixed(1)+'px,'+(s.y+Math.sin(t*3+i*1.7)*2).toFixed(1)+'px) scale('+(1-i*.13).toFixed(2)+')';s.e.style.opacity=(v*(.8-i*.12)*(g||1)).toFixed(2)})}}
  }

  // Vom Marktplatz zu den drei Häusern
  var haeuser=$('.haeuser');
  if(S&&haeuser)(function(){
    var H3=$$('.haus',haeuser),text=$('.lead',haeuser),kopf=$('h2',haeuser),stand=$('.b-stand.leben',held),A=Brief($('.b-bild',held),true),B=Brief(haeuser),K=[],P0,W=[],o1,o2,ende1,schmal,p=null,vx=0,vy=0,wahl=-1,ziel_=-1,qs=null,qv=0,wartet=0,drin=-1;
    function mess(){
      var sy=scrollY,r=stand.getBoundingClientRect(),a=held.getBoundingClientRect(),b=haeuser.getBoundingClientRect(),t=text.getBoundingClientRect(),h=S.szene().p,vw=document.documentElement.clientWidth,g=document.createRange();
      g.selectNodeContents(text);var rechts=g.getBoundingClientRect().right;o1=$('.b-bild',held).getBoundingClientRect().top+sy;o2=b.top+sy;ende1=a.bottom+sy;
      K=H3.map(function(e,i){var q=e.getBoundingClientRect(),c=getComputedStyle(e,'::after'),d=getComputedStyle(e,'::before');return{x:i===2?q.left+q.width*.08+17:q.right-q.width*(i?.26:.2)-17,y:q.top+sy+parseFloat(c.top),dach:parseFloat(d.height)||70}});
      schmal=K[2].y-K[0].y>200;var z=schmal?K[0]:K[2],xr=schmal?vw-13:Math.min(vw-40,Math.max(z.x,rechts+70));
      P0=[r.left+r.width*(h?.505:.4825),r.top+sy+r.height*(h?.672:.683)];
      W=[P0,[xr,kopf.getBoundingClientRect().top+sy-(schmal?70:26)],[xr,t.bottom+sy+(schmal?26:-6)],[z.x,z.y-34]];
    }
    function weg(q){var y=W[0][1]+(W[3][1]-W[0][1])*q,i=0;while(i<2&&y>W[i+1][1])i++;var u=weich(0,1,(y-W[i][1])/(W[i+1][1]-W[i][1]));return[W[i][0]+(W[i+1][0]-W[i][0])*u,y]}
    H3.forEach(function(e,i){e.addEventListener('pointerenter',function(v){if(v.pointerType==='mouse')wahl=i});e.addEventListener('pointerleave',function(){wahl=-1});e.addEventListener('focusin',function(){wahl=i});e.addEventListener('focusout',function(){wahl=-1});e.addEventListener('pointerdown',function(){wahl=i})});
    function ankunft(i){H3.forEach(function(e,j){e.classList.toggle('post-da',i===j)});if(i<0)return;var w=el('i','puff',H3[i]);w.style.left=(K[i].x-H3[i].getBoundingClientRect().left)+'px';w.addEventListener('animationend',function(){w.remove()})}
    var uhr;addEventListener('resize',function(){clearTimeout(uhr);uhr=setTimeout(function(){mess();p=qs=null;qv=0},200)});
    var m=baustein(haeuser,function(dt,t){
      if(t<.9)return;if(!K.length)mess();
      var sy=scrollY,vh=innerHeight,a=(schmal?K[0]:K[2]).y-34-vh*.44,q=klemm((sy-vh*.03)/(a-vh*.03),0,1),z,g=1,i=-1,bahn;
      if(qs===null)qs=q;qv+=(72*(q-qs)-17*qv)*dt;qs=klemm(qs+qv*dt,0,1);bahn=q<1||qs<.992; // Gedämpft wird nur der Fortschritt, der Brief bleibt genau auf seiner Bahn und damit neben den Texten
      if(bahn){z=weg(qs);wartet=0;ziel_=-1}
      else{i=wahl;if(i<0){i=2;if(schmal){i=0;while(i<2&&K[i+1].y<sy+vh*.52)i++}}
        if(i!==ziel_){ziel_=i;wartet=0}z=[K[i].x,K[i].y-34];
        if(p&&Math.hypot(p[0]-z[0],p[1]-z[1])<16)wartet+=dt;if(wartet>.75&&(i===2||wahl===i))z[1]=K[i].y+K[i].dach*.8;else if(wartet>.75)wartet=.75}
      if(!bahn||qs<=.004)z=[z[0]+Math.sin(t*.8)*4,z[1]+Math.sin(t*1.3)*5];
      if(!p||Math.abs(p[1]-z[1])>1600){p=z.slice();vx=vy=0}
      var k=bahn?22:4.6;vx+=(k*k*(z[0]-p[0])-2*k*vx)*dt;vy+=(k*k*(z[1]-p[1])-2*k*vy)*dt;p[0]+=vx*dt;p[1]+=vy*dt;
      var tief=-1;K.forEach(function(c,j){if(Math.abs(p[0]-c.x)<30&&p[1]>c.y-24&&p[1]<c.y+c.dach*1.2){g=1-.62*weich(c.y-24,c.y+8,p[1]);if(p[1]>c.y+14)tief=j}});
      if(tief!==drin&&(tief<0||wartet>0)){drin=tief;ankunft(drin)}
      A.da(p[1]<ende1+50);B.da(p[1]>o2-50&&tief<0);
      if(p[1]<ende1+80)A.setze(p[0],p[1]-o1,t,dt,g);if(p[1]>o2-80)B.setze(p[0],p[1]-o2,t,dt,g);
    },0,'0px 0px 130% 0px');m.sicht=function(d){if(d)mess()};
  })();

  // Im Firmenhaus: Der Brief wird von Zimmer zu Zimmer bearbeitet. Wer selbst ein Zimmer wählt, dem folgt er.
  var ui=$('.fahrt.faehrt .haus-ui');
  if(ui)(function(){
    var f=$('.f-stand',ui),e=el('i','brief',f),b=el('b','',e),tour=['eingang','auto','wissen','projekt'],n=-1,warte=.5;b.style.backgroundPosition='50% 0';e.setAttribute('aria-hidden','true');
    function zi(id){return $('label[for="z-'+id+'"]',ui)}
    function wahl(){return $('input:checked',ui).id.slice(2)}
    function geh(id,vor){var r=zi(id),k=innerWidth>900?34:20;e.style.transform='translate('+(r.offsetLeft+r.offsetWidth-k*(vor?-2.2:1))+'px,'+(r.offsetTop+(vor?r.offsetHeight*.5:k*.86))+'px)';$$('.post-hier',ui).forEach(function(x){x.classList.remove('post-hier')});return r}
    var m=baustein(f,function(dt,t){
      if(!ui.classList.contains('auf'))return;if((warte-=dt)>0)return;
      if(n<0){e.style.transition='none';geh(tour[0],true);e.offsetWidth;e.style.transition='';e.classList.add('da');n=0;warte=.05;return}
      if(n<tour.length){var r=geh(tour[n]);setTimeout(function(){if(!m.fertig&&!document.documentElement.classList.contains('still'))r.classList.add('post-hier')},950);n++;warte=2.7;return}
      geh(wahl());m.fertig=true;
    },.05);
    ui.addEventListener('change',function(){m.fertig=true;e.classList.add('da');geh(wahl())});
    addEventListener('resize',function(){if(m.fertig)geh(wahl())});
  })();

  // Ankunft: Am Formular landet der Brief im offenen Briefkasten
  var post=$('.post');
  if(post)(function(){
    var form=post.parentNode,B=null,t0=0;
    var m=baustein(post,function(dt,t){
      if(form.classList.contains('gesendet')){m.fertig=true;if(B)B.bahn.remove();return}
      if(!B){if(t<.45)return;B=Brief(post,true);B.bahn.style.cssText='overflow:visible;z-index:1';t0=t;return}
      var u=klemm((t-t0)/2.7,0,1),w=post.offsetWidth,h=post.offsetHeight,eng=innerWidth<=900,v=u*u*(3-2*u),q=1-v;
      var X=[w+(eng?44:90),w*.62,w*.5,w*.798],Y=[h*.06,eng?-h*.02:-h*.1,h*.34,h*.625],x=q*q*q*X[0]+3*q*q*v*X[1]+3*q*v*v*X[2]+v*v*v*X[3],y=q*q*q*Y[0]+3*q*q*v*Y[1]+3*q*v*v*Y[2]+v*v*v*Y[3];
      B.da(u<.97);B.setze(x,y,t,dt,1-.66*weich(.72,1,u));
      if(u>=1&&t-t0>3.4){m.fertig=true;B.bahn.remove()}
    },0,'0px 0px -12% 0px');
  })();

  /* ---- Die drei Häuser auf Geräten ohne Maus: Die Tür geht einmal beim Hineinscrollen auf und bei jedem Antippen ---- */
  if(haeuser&&!matchMedia('(hover:hover) and (pointer:fine)').matches)$$('.haus',haeuser).forEach(function(e){
    var uhr;function wach(){if(H.classList.contains('still'))return;clearTimeout(uhr);e.classList.add('wach');uhr=setTimeout(function(){e.classList.remove('wach')},5000)}
    var io=new IntersectionObserver(function(x){if(x[x.length-1].isIntersecting){io.disconnect();setTimeout(wach,250)}},{threshold:1,rootMargin:'0px 0px -16% 0px'});io.observe($('.haustuer',e));e.addEventListener('pointerdown',wach);
  });

  /* ---- Himmel über dem Planetarium: funkelnde Sterne, Sternbilder Linie für Linie, selten eine Sternschnuppe ---- */
  var himmel=$('.sterne');
  if(himmel)(function(){
    var c=el('canvas','funkeln'),x=c.getContext('2d'),w,h,d,N=[],s=tupfer(48,'255,240,212',[[0,1],[.12,.9],[.3,.25],[1,0]]),blau=tupfer(48,'206,222,255',[[0,1],[.12,.85],[.3,.22],[1,0]]),breit,fall={t:zw(3,7)},bild={n:0,t:-1.2,seite:0};
    c.setAttribute('aria-hidden','true');himmel.insertBefore(c,$('.st-in',himmel));
    // Haus, Brief, Sprechblase, Zahnrad als Sternbilder. Punkte im Quadrat 0 bis 1, Linien als Punktpaare in Zeichenreihenfolge
    var FORM=[[[[.12,.95],[.12,.45],[.5,.08],[.9,.47],[.88,.95],[.4,.95],[.42,.66],[.62,.66],[.62,.95]],'01 12 23 34 48 87 76 65 50'],[[[.02,.25],[.98,.2],[.95,.82],[.05,.86],[.5,.58]],'01 12 23 30 04 41'],[[[.1,.14],[.9,.1],[.96,.6],[.46,.66],[.24,.95],[.24,.67],[.06,.62],[.3,.38],[.5,.38],[.7,.37]],'01 12 23 34 45 56 60 78 89']];
    function mass(){var r=himmel.getBoundingClientRect();d=Math.min(devicePixelRatio||1,1.5);w=r.width;h=r.height;c.width=Math.round(w*d);c.height=Math.round(h*d);breit=w>1000;N=[];
      for(var i=0,n=breit?74:26;i<n;i++){var a=Math.random(),y=Math.pow(Math.random(),1.25)*(breit?.56:.62),mitte=breit&&a>.27&&a<.73&&y*h>60;if(mitte||(!breit&&a>.06&&a<.94&&y*h>70&&y<.5))a=Math.random()<.5?a*(breit?.26:.055):1-a*(breit?.26:.055);
        N.push({x:a,y:y,g:zw(3.2,6)+(Math.random()<.16?6:0),f:zw(.5,1.7),p:zw(0,6.3),b:Math.random()<.45})}}
    function stern(px,py,g,a,b){x.globalAlpha=klemm(a,0,1);x.drawImage(b?blau:s,px-g/2,py-g/2,g,g)}
    var m=baustein(himmel,function(dt,t){
      if(!w)mass();x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
      N.forEach(function(n){var f=.5+.5*Math.sin(t*n.f+n.p);f=.22+.78*f*f*(.72+.28*Math.sin(t*n.f*3.7+n.p*2));stern(n.x*w,n.y*h,n.g*(1.4+f*.9),f*.95,n.b)});
      if(breit){ // Sternbild links oder rechts neben dem Text
        bild.t+=dt;var F=FORM[bild.n%3],L=F[1].split(' '),dauer=.62,ganz=L.length*dauer,g=Math.min(w*.15,230),ox=bild.seite?w*.79:w*.075,oy=bild.seite?h*.1:h*.2,aus=1-weich(ganz+5.5,ganz+7.5,bild.t);
        if(bild.t>ganz+7.6){bild.n++;bild.seite=1-bild.seite;bild.t=-zw(1.5,4)}
        else if(bild.t>0){var P=F[0].map(function(q){return[ox+q[0]*g,oy+q[1]*g*.86]}),da=[];x.lineCap='round';
          L.forEach(function(l,i){var u=klemm((bild.t-i*dauer)/dauer,0,1);if(u<=0)return;u=u*u*(3-2*u);var a=P[+l[0]],b=P[+l[1]],lx=b[0]-a[0],ly=b[1]-a[1],n=Math.hypot(lx,ly),r=7/n;da[+l[0]]=1;if(u>.96)da[+l[1]]=Math.max(da[+l[1]]||0,klemm((bild.t-(i+1)*dauer)/.3+.4,0,1));if(u<r*2)return;
            var ex=a[0]+lx*Math.min(u,1-r),ey=a[1]+ly*Math.min(u,1-r);x.strokeStyle='rgb(242,207,152)';x.lineWidth=1.5;x.globalAlpha=.62*aus;x.beginPath();x.moveTo(a[0]+lx*r,a[1]+ly*r);x.lineTo(ex,ey);x.stroke();x.lineWidth=5;x.globalAlpha=.1*aus;x.stroke();if(u<1)stern(ex,ey,15,.9*aus)});
          P.forEach(function(q,i){var a=da[i]||0;stern(q[0],q[1],9+13*a+1.6*Math.sin(t*1.7+i),(.35+.65*a)*aus*Math.min(1,bild.t*2))})}
      }
      if((fall.t-=dt)<=0){if(!fall.l){var li=Math.random()<.5;fall.l=.95;fall.u=0;fall.x=breit?(li?zw(.02,.12):zw(.76,.86)):zw(-.05,.3);fall.y=breit?zw(.05,.16):zw(.01,.03);fall.dx=breit?zw(.13,.18):.7;fall.dy=breit?zw(.1,.16):.05}
        fall.u+=dt/fall.l;var u=fall.u;if(u>=1){fall.l=0;fall.t=zw(9,22)}else{var a=Math.sin(Math.PI*Math.min(1,u*1.05)),q=1-Math.pow(1-u,1.7),e=Math.max(0,q-.34),X=(fall.x+fall.dx*q)*w,Y=(fall.y+fall.dy*q)*h,X0=(fall.x+fall.dx*e)*w,Y0=(fall.y+fall.dy*e)*h,v=x.createLinearGradient(X0,Y0,X,Y);v.addColorStop(0,'rgba(255,240,212,0)');v.addColorStop(1,'rgba(255,246,228,.95)');x.strokeStyle=v;x.lineWidth=2;x.lineCap='round';x.globalAlpha=a;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X,Y);x.stroke();stern(X,Y,17,a)}}
    },.027);
    addEventListener('resize',function(){w=0;los()});
  })();
})();
