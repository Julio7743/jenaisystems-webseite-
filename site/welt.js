/* JenAiSystems – die Miniaturwelt: leiser Schnee im Kopfbild und die kurze Kamerafahrt vor das Firmenhaus.
   Das Kopfbild selbst ist ein fertiges Bild je Tageszeit, ausgewählt in start.js.
   Kamerafahrt: selbst geschrieben, ohne Bibliothek. Aus Farbbild und Tiefenkarte wird ein Gitter mit rund 25.000 Punkten; die Kamera bewegt sich
   wirklich durch das Bild. Ohne WebGL, ohne JavaScript, auf dem Handy oder bei reduzierter Bewegung bleibt das fertige Standbild stehen. */
(function(){
  var H=document.documentElement,ruhig=!H.classList.contains('bewegt');
  function $(s,r){return(r||document).querySelector(s)}
  function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
  function klemm(x,a,b){return x<a?a:x>b?b:x}

  var VS='#version 300 es\nin vec2 p;uniform sampler2D T;uniform vec3 C;uniform vec2 V,K,Q,S,O;uniform float M;out vec2 u;out float t;\n'+
  'void main(){u=p;float m=textureLod(T,vec2(p.x,1.-p.y),0.).r;t=m;float q=m*Q.x+Q.y*step(.02,m);vec2 n=p*2.-1.-V;float w=max(1.-C.z*q,.02);\n'+
  'vec2 r=(V*w+n-C.xy*q*K*step(M,.5))*S+O*w;gl_Position=vec4(r,(.98-m*1.9)*w,w);}';
  var FS='#version 300 es\nprecision highp float;in vec2 u;in float t;uniform sampler2D A,B,T;uniform float M,Z,a,E,D;uniform vec3 L,W,C;uniform vec2 R,K,Q;uniform vec4 N[3];uniform vec3 F;out vec4 o;\n'+
  // Kopfbild: Verschiebung je Bildpunkt gesucht statt über das Gitter, damit Dachkanten glatt bleiben
  'float tief(vec2 p){float m=textureLod(T,vec2(p.x,1.-p.y),0.).r;return m*Q.x+Q.y*step(.02,m);}\n'+
  'vec2 suche(vec2 p){vec2 c=C.xy*K*.5;if(M<.5||dot(c,c)<1e-7)return p;float h=Q.x+Q.y,d=h/16.,q=h;for(int i=0;i<16;i++){if(tief(p+c*q)>=q)break;q-=d;}q=max(q,0.);float a=q,b=min(q+d,h);for(int i=0;i<5;i++){float e=(a+b)*.5;if(tief(p+c*e)>=e)a=e;else b=e;}return p+c*a;}\n'+
  'void main(){vec2 x=suche(u),v=vec2(x.x,1.-x.y);vec3 l=texture(A,v).rgb;float s=a;\n'+
  'if(M>.5){vec3 d=texture(B,v).rgb;float f=texture(T,v).g;float g=smoothstep(f,f+.09,Z);float k=fract(sin(dot(floor(v*vec2(90.,54.)),vec2(12.99,78.23)))*43758.5);\n'+
  'g*=1.-.55*step(.86,k)*(1.-smoothstep(f+.09,f+.2,Z));vec2 e=(x-L.xy)*R;float n=exp(-dot(e,e)*22.)*L.z;e=(x-W.xy)*R;float h=length(e)-W.z*1.5;g*=1.-.9*exp(-h*h*160.)*step(0.,W.z)*(1.-smoothstep(.5,1.,W.z));\n'+
  'for(int i=0;i<3;i++){vec2 q=abs(v-N[i].xy)-N[i].zw;g*=1.-F[i]*smoothstep(.0012,0.,max(q.x,q.y));}\n'+
  'vec3 b=max(l-d,0.);l=mix(d,l,g)+b*n*.55*g;}\n'+
  'if(E>.5){vec2 c=smoothstep(vec2(0.),vec2(.12),v)*smoothstep(vec2(0.),vec2(.12),1.-v);s*=c.x*c.y;}\n'+
  'if(D>.5){float x=max(length(dFdx(u)*R),length(dFdy(u)*R));float y=min(length(dFdx(u)*R),length(dFdy(u)*R));s*=smoothstep(.1,.32,y/x);}\n'+
  'o=vec4(l*s,s);}';

  function Bild(canvas){
    var g=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});if(!g)return null;
    function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x}
    var P=g.createProgram();try{g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS))}catch(e){return null}
    g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);
    var nx=200,ny=124,v=new Float32Array((nx+1)*(ny+1)*2),ix=new Uint16Array(nx*ny*6),i=0,x,y;
    for(y=0;y<=ny;y++)for(x=0;x<=nx;x++){v[i++]=x/nx;v[i++]=y/ny}
    for(i=0,y=0;y<ny;y++)for(x=0;x<nx;x++){var k=y*(nx+1)+x;ix[i++]=k;ix[i++]=k+1;ix[i++]=k+nx+1;ix[i++]=k+1;ix[i++]=k+nx+2;ix[i++]=k+nx+1}
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.vertexAttribPointer(g.getAttribLocation(P,'p'),2,g.FLOAT,false,0,0);
    g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    var U={};['O','T','C','V','K','Q','S','A','B','M','Z','a','E','D','L','W','R','N','F'].forEach(function(n){U[n]=g.getUniformLocation(P,n)});g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.uniform1i(U.T,2);
    return{g:g,U:U,n:ix.length,verloren:function(){return g.isContextLost()},
      textur:function(b){var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t},
      an:function(n,t){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)},
      groesse:function(av,px,py,max){ // füllt die Fläche wie object-fit:cover
        var r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d),f=Math.min(1,max/w);w=Math.round(w*f);h=Math.round(h*f);
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}g.viewport(0,0,w,h);
        var a=w/h,sx=a>av?1:av/a,sy=a>av?a/av:1;this.s=[sx,sy];this.o=[(1-2*px)*(sx-1),(2*py-1)*(sy-1)];this.r=[a>1?a:1,a>1?1:1/a]},
      zeichne:function(){g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_SHORT,0)}}
  }
  function lade(src){return fetch(src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b,{colorSpaceConversion:'none'})})}

  /* Kopfbild: Im Winter fällt leiser Schnee, sonst raucht nur der Schornstein (style.css). Beides hält der Pausenknopf an, der Schnee ruht auch
     außerhalb des Bildes und bei verdeckter Seite. */
  var held=$('.start');
  if(held&&!ruhig)(function(){
    var sicht=true,halt=false,k=document.createElement('button'),fall=function(){};
    function stand(){held.classList.toggle('lebt',sicht&&!halt);fall()}
    k.type='button';k.className='halt';k.innerHTML='<i aria-hidden="true"></i>';
    // Die Wahl gilt nur für diesen Besuch und wird nicht gespeichert
    function t(){k.setAttribute('aria-label',halt?'Bewegungen fortsetzen':'Bewegungen anhalten');k.title=k.getAttribute('aria-label');H.classList.toggle('still',halt)}
    k.addEventListener('click',function(){halt=!halt;t();stand()});t();held.appendChild(k);
    if(window.Himmel&&Himmel.winter)schnee();
    if('IntersectionObserver'in window)new IntersectionObserver(function(e){sicht=e[0].isIntersecting;stand()}).observe(held);
    document.addEventListener('visibilitychange',stand);stand();
    function schnee(){
      var e=document.createElement('canvas'),x=e.getContext('2d'),F=[],w,h,z=0,an=false,zaeh=0;e.className='flocken';$('.b-bild',held).appendChild(e);
      function lebt(){return sicht&&!halt&&!document.hidden&&e.isConnected}
      function mass(){var r=e.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);w=e.width=Math.round(r.width*d);h=e.height=Math.round(r.height*d);x.fillStyle='#fff';if(F.length)return;for(var i=0,n=innerWidth<700?16:34;i<n;i++){var t=Math.random();F.push([Math.random(),Math.random(),(.8+1.7*t*t)*d,.02+.03*t,Math.random()*6.3,.3+.5*t])}}
      function bild(j){if(!lebt()){an=false;return}var dt=(j-z)/1000;z=j;zaeh=Math.max(0,zaeh+(dt>.04?1:-.3));if(zaeh>60){e.remove();an=false;return}dt=Math.min(.05,dt);x.clearRect(0,0,w,h);
        F.forEach(function(f){f[1]+=f[3]*dt;f[0]+=Math.sin(j/2600+f[4])*.00025+.00004;if(f[1]>1.02){f[1]=-.02;f[0]=Math.random()}if(f[0]>1.01)f[0]=-.01;x.globalAlpha=f[5]*Math.min(1,(1-f[1])*5);x.beginPath();x.arc(f[0]*w,f[1]*h,f[2],0,6.3);x.fill()});requestAnimationFrame(bild)}
      fall=function(){if(!an&&lebt()){an=true;z=performance.now();requestAnimationFrame(bild)}};mass();addEventListener('resize',mass);
    }
  })();

  /* Kamerafahrt durch die Gasse bis vor das Firmenhaus. Zwischen den gerenderten Standorten rechnet die Grafikkarte die Bewegung aus den Tiefenkarten. */
  var fahrt=$('.fahrt');
  if(fahrt&&!ruhig&&matchMedia('(min-width: 901px)').matches)(function(){
    var c=$('.f-licht',fahrt),b=c&&Bild(c);if(!b)return;
    var klebt=$('.f-klebt',fahrt),ui=$('.haus-ui',fahrt),g=b.g,U=b.U,hoch=matchMedia('(max-aspect-ratio: 4/5)'),W=JSON.parse(c.dataset.weg),S=[],p=0,z=0,laeuft=false,sicht=false,geladen=false,av=1.6,ruhe=0,gescrollt=0;
    fahrt.classList.add('faehrt');
    function laden(){
      if(geladen)return;geladen=true;var art=hoch.matches?'p':'';S=[];
      var folge=[0,W.length-1];for(var i=1;i<W.length-1;i++)folge.push(i);
      folge.reduce(function(v,i){return v.then(function(){return Promise.all([lade(c.dataset.pfad+art+i+'.avif'),lade(c.dataset.pfad+art+i+'-t.avif')]).then(function(x){if((hoch.matches?'p':'')!==art)return;av=x[0].width/x[0].height;S[i]=x.map(b.textur);H.classList.add('fahrt-da');los()})})},Promise.resolve()).catch(function(){})
    }
    // Die Fahrt läuft, während das Haus ins Bild kommt, und ist fertig, sobald es ganz zu sehen ist. Sie braucht keinen eigenen Platz auf der Seite.
    function lage(){var r=klebt.getBoundingClientRect(),a=innerHeight*.85,e=Math.max(innerHeight*.06,innerHeight-r.height-10);return klemm((a-r.top)/(a-e),0,1)}
    function male(){
      laeuft=false;if(b.verloren()){fahrt.classList.remove('faehrt');c.remove();return}
      z=lage();p+=(z-p)*.16;if(Math.abs(z-p)<.0004)p=z;
      var e=p*p*(3-2*p)*.35+p*.65,n=W.length-1,y0=W[0][0],y1=W[n][0],y=y0+(y1-y0)*(1-Math.pow(1-e,1.35)),i=0;while(i<n-1&&W[i+1][0]<=y)i++;
      // Steht der Finger still, gleitet die Kamera an den nächsten gerenderten Standort. Dort ist das Bild gestochen scharf.
      var still=performance.now()-gescrollt>160;ruhe+=((still?1:0)-ruhe)*(still?.07:.22);if(still&&ruhe>.995)ruhe=1;
      var nah=y-W[i][0]<W[i+1][0]-y?i:i+1;if(S[nah])y+=(W[nah][0]-y)*ruhe;if(y>=W[i+1][0]&&i<n-1)i++;
      var a=i,d=i+1;while(a>0&&!S[a])a--;while(d<n&&!S[d])d++;
      var u=(y-W[i][0])/(W[i+1][0]-W[i][0]),zz=W[i][1]+(W[i+1][1]-W[i][1])*u,hp=hoch.matches,cam=hp?c.dataset.hoch:c.dataset.quer;cam=cam.split(',').map(Number);
      b.groesse(av,cam[5],cam[6],2200);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform2f(U.O,b.o[0],b.o[1]);
      var kx=av>1?cam[2]/18:cam[2]/18/av;g.uniform2f(U.V,-2*cam[0]*(av>1?1:1/av),-2*cam[1]*(av>1?av:1));g.uniform2f(U.K,kx,kx*av);g.uniform2f(U.Q,1/cam[3]-1/cam[4],1/cam[4]);g.uniform2f(U.S,b.s[0],b.s[1]);g.uniform1f(U.M,0);g.uniform2f(U.R,av,1);
      function schicht(k,alpha,feder,scharf){if(!S[k])return;g.clear(g.DEPTH_BUFFER_BIT);g.uniform3f(U.C,0,zz-W[k][1],y-W[k][0]);g.uniform1f(U.a,alpha);g.uniform1f(U.E,feder);g.uniform1f(U.D,scharf);b.an(0,S[k][0]);b.an(1,S[k][0]);b.an(2,S[k][1]);b.zeichne()}
      var m=klemm((y-W[a][0])/(W[d][0]-W[a][0]),0,1);
      if(!S[a]){schicht(d,1,0,0)}else{schicht(a,1,0,0);if(S[d]&&m>.001){var f=m*m*(3-2*m);schicht(d,klemm(f*1.6,0,1),m>.96?0:1,0);if(m<.8)schicht(a,1-klemm(f*1.3,0,1),0,1)}}
      var auf=p>.93;if(auf!==ui.classList.contains('auf')){ui.classList.toggle('auf',auf);heran()}
      if(p!==z||ruhe<1)los();
    }
    // Vor dem Haus rückt die Kamera ein kleines Stück an das gewählte Zimmer heran
    function heran(){var r=$('.zi.an',ui),t='',k=.05;if(r&&ui.classList.contains('auf')){var x=0,y=0,e=r;while(e&&e!==ui){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}x+=r.offsetWidth/2;y+=r.offsetHeight/2;t='translate('+(-x*k).toFixed(1)+'px,'+(-y*k).toFixed(1)+'px) scale('+(1+k)+')'}
      [c,ui].forEach(function(e){e.classList.add('ran');e.style.transform=t})}
    fahrt.addEventListener('zimmer',heran);
    function los(){if(!laeuft&&sicht){laeuft=true;requestAnimationFrame(male)}}
    new IntersectionObserver(function(e){if(e[0].isIntersecting)laden()},{rootMargin:'120% 0px'}).observe(fahrt);
    new IntersectionObserver(function(e){sicht=e[0].isIntersecting;if(sicht&&!laeuft){p=lage();los()}}).observe(fahrt);
    addEventListener('scroll',function(){gescrollt=performance.now();los()},{passive:true});addEventListener('resize',function(){var a=hoch.matches;if(a!==fahrt.p){fahrt.p=a;geladen=false;S.forEach(function(s){s&&s.forEach(function(t){g.deleteTexture(t)})});S=[];if(sicht)laden()}los()});fahrt.p=hoch.matches;
  })();
})();

/* Bedienung: Zimmer, vier Fragen, Zeitrechner, Regler, Kontaktleiste. Läuft ohne WebGL, speichert und sendet nichts. */
(function(){
  function $(s,r){return(r||document).querySelector(s)}
  function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  var sanft=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';

  // Zimmer im Haus: Ein Klick öffnet die passende Zeile in der Liste. Es ist immer höchstens eine offen.
  var haus=$('.fahrt');
  if(haus)(function(){
    var zeilen=$$('.ki-p',haus);
    function licht(){zeilen.forEach(function(d){$('.zi[data-z="'+d.id.slice(2)+'"]',haus).classList.toggle('an',d.open)});haus.dispatchEvent(new Event('zimmer'))}
    zeilen.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)zeilen.forEach(function(x){if(x!==d)x.open=false});licht()})});
    $$('.zi',haus).forEach(function(z){z.addEventListener('click',function(){zeilen.forEach(function(x){x.open=x.id==='d-'+z.dataset.z})})});
    if(innerWidth<=900)zeilen[0].open=false; // Handy: erst die Liste, Einzelheiten auf Wunsch
    licht();
  })();

  // Welcher Einstieg passt? Vier Fragen, ehrliche Empfehlung. Nichts wird gespeichert oder gesendet.
  var hilfe=$('.hilfe');
  if(hilfe)(function(){
    var F={
      wo:['Was kostet Sie gerade die meisten Nerven?',[['web','Online findet uns kaum jemand'],['auto','Im Büro wiederholt sich dauernd dasselbe'],['wissen','Wissen steckt in Ordnern und Köpfen'],['chat','Kundschaft fragt immer das Gleiche'],['neu','Nichts Bestimmtes, ich bin neugierig']]],
      seite:['Haben Sie schon eine Website?',[['ja','Ja'],['alt','Ja, aber sie ist alt'],['nein','Nein']]],
      oft:['Wie oft kommt das vor?',[['tag','Jeden Tag'],['woche','Ein paar Mal pro Woche'],['selten','Eher selten']]],
      team:['Wie viele Leute arbeiten bei Ihnen?',[['klein','1 bis 4'],['mittel','5 bis 20'],['gross','Mehr als 20']]],
      ki:['Arbeitet Ihr Team schon mit KI?',[['ja','Ja, regelmäßig'],['probiert','Ausprobiert, mehr nicht'],['nein','Noch gar nicht']]]
    };
    var T={erst:'Kostenloses Erstgespräch',check:'KI-Check',wcheck:'Kostenloser Website-Check',web:'Neue Website',schul:'KI-Schulung fürs Team',chat:'KI-Assistent für die Website',auto:'KI-Automatisierung für einen Ablauf',wissen:'Interner Wissensassistent'};
    function wegF(a){return a.wo==='web'?['wo','seite','team','ki']:a.wo==='neu'?['wo','team','ki']:['wo','oft','team','ki']}
    // [Überschrift, Begründung, Knopf, Thema, Link, Linktext]
    function rat(a){
      if(a.wo==='web')return a.seite==='nein'
        ?['Erst die Website, dann der Rest.','Solange Sie online niemand findet, hilft auch der beste KI-Assistent nicht. Mit einer kleinen, schnellen Seite und einem gepflegten Google-Profil fangen Sie an der richtigen Stelle an.','Website anfragen',T.web,'#preise','Preise ansehen']
        :['Lassen Sie mich erst draufschauen.','Vielleicht brauchen Sie gar keine neue Website, sondern fünf Verbesserungen an der alten. Der Check kostet nichts. Danach wissen Sie, woran es liegt.','Website-Check anfordern',T.wcheck,'#check','Was ich mir ansehe'];
      if(a.wo==='neu')return a.team==='klein'
        ?['Kaufen Sie erst mal nichts.','Ohne konkrete Aufgabe lohnt sich KI eher nicht. Erzählen Sie mir am Telefon, wie Ihr Tag aussieht. Fällt uns dabei nichts ein, war es ein nettes Gespräch.','Erstgespräch vereinbaren',T.erst,'#faq','Häufige Fragen']
        :a.ki==='ja'?['Ein Blick auf Ihre Abläufe.','Ihr Team kann schon mit KI umgehen, es fehlt die passende Aufgabe. Genau dafür ist der KI-Check da: bis zu drei Abläufe, danach eine Liste mit Prioritäten.','KI-Check anfragen',T.check,'ki-fuer-unternehmen.html#ki-check','Mehr zum KI-Check']
        :['Fangen Sie mit den Leuten an.','Bevor Sie Technik kaufen, sollte Ihr Team wissen, was KI kann und was nicht. An einem halben Tag üben alle an eigenen Aufgaben. Oft kommen die besten Ideen dabei von selbst.','Schulung anfragen',T.schul,'ki-fuer-unternehmen.html#schulung','Mehr zur Schulung'];
      if(a.oft==='selten')return['KI lohnt sich hier eher nicht.','Was nur selten vorkommt, rechtfertigt keine eigene Lösung. Eine gute Vorlage oder eine Checkliste bringt Ihnen mehr und kostet fast nichts. Wenn Sie unsicher sind, fragen Sie mich trotzdem.','Kurz nachfragen',T.erst,'#faq','Häufige Fragen',1];
      if(a.wo==='chat')return a.oft==='tag'
        ?['Ein KI-Assistent für Ihre Website.','Fragen, die täglich kommen, kann er mit Ihren freigegebenen Angaben beantworten. Alles andere leitet er an Sie weiter. Ihre Website muss dafür nicht neu gebaut werden.','Assistent anfragen',T.chat,'#demo','Demo ausprobieren']
        :['Schreiben Sie die Antworten erst auf.','Bei ein paar Fragen pro Woche reicht oft eine gute Fragen-Seite auf Ihrer Website. Ich schaue mir kostenlos an, was dort fehlt. Den Assistenten können Sie später immer noch ergänzen.','Website-Check anfordern',T.wcheck,'#demo','Assistent trotzdem testen'];
      if(a.wo==='wissen')return a.team==='klein'
        ?['Räumen Sie zuerst den Ordner auf.','Bei bis zu vier Leuten ist ein eigener Wissensassistent meistens zu viel. Eine klare Ablage bringt mehr. Wenn es dann noch hakt, reden wir.','Erstgespräch vereinbaren',T.erst,'ki-fuer-unternehmen.html#wissensassistent','So arbeitet der Assistent',1]
        :['Erst prüfen, dann bauen.','Ein Wissensassistent könnte passen. Ob Ihre Unterlagen dafür taugen, zeigt der KI-Check. Sein Preis wird 6 Monate lang auf die Umsetzung angerechnet.','KI-Check anfragen',T.check,'ki-fuer-unternehmen.html#wissensassistent','Mehr zum Wissensassistenten'];
      return a.team==='klein'
        ?['Erst telefonieren, dann rechnen.','Bei kleinen Teams reicht manchmal eine Einstellung in Programmen, die Sie schon haben. Das finden wir am Telefon heraus. Den KI-Check empfehle ich nur, wenn mehr dahintersteckt.','Erstgespräch vereinbaren',T.erst,'ki-fuer-unternehmen.html#ki-check','Mehr zum KI-Check']
        :['Der KI-Check passt.','Wiederkehrende Arbeit in einem Team Ihrer Größe ist genau der Fall, den ich mir ansehe. Sie bekommen schriftlich, was sich lohnt und was Sie besser lassen.'+(a.ki==='nein'?' Eine kurze Schulung vorher kann helfen, damit alle mitreden.':''),'KI-Check anfragen',T.check,'ki-fuer-unternehmen.html#ki-check','Mehr zum KI-Check'];
    }
    var feld=$('.h-inhalt',hilfe),anfang=[].slice.call(feld.childNodes),los=$('.h-los',hilfe),a={},n=0;los.hidden=false;hilfe.classList.add('geht');
    function setze(e,ziel){feld.textContent='';[].concat(e).forEach(function(x){feld.appendChild(x)});if(ziel)ziel.focus({preventScroll:true})}
    function zurueck(text,f){var z=el('button','zurueck',text);z.type='button';z.addEventListener('click',f);return z}
    function heim(){setze(anfang,los)}
    function neu(){a={};n=0;frage()}
    function frage(){
      var w=wegF(a);if(n>=w.length)return antwort();
      var q=F[w[n]],fs=el('fieldset','frage'),g=el('legend','',q[0]),o=el('div','antworten'),u=el('p','schritt','Frage '+(n+1)+' von 4');g.tabIndex=-1;fs.appendChild(g);
      q[1].forEach(function(x){var b=el('button','antwort',x[1]);b.type='button';b.addEventListener('click',function(){a[w[n]]=x[0];n++;frage()});o.appendChild(b)});fs.appendChild(o);
      u.appendChild(zurueck(n?'Zurück':'Abbrechen',function(){if(!n)return heim();n--;delete a[w[n]];frage()}));setze([fs,u],g);
    }
    function antwort(){
      var r=rat(a),h=el('h4','',r[0]),b=el('div','btns'),k=el('a','btn btn-amber',r[2]),m=el('a','mehr-l',r[5]);h.tabIndex=-1;k.href='#kontakt';k.setAttribute('data-thema',r[3]);m.href=r[4];b.appendChild(k);b.appendChild(m);
      setze([h,el('p','',r[1]),b,zurueck('Noch einmal',neu)],h);
    }
    los.addEventListener('click',neu);
  })();

  // Zimmerfilme: Beim Öffnen passiert die Aufgabe einmal, danach steht wieder das scharfe Bild
  var bewegt=document.documentElement.classList.contains('bewegt'),spule={};
  function hole(n){return spule[n]||(spule[n]=fetch('img/welt/film-'+n+'.avif').then(function(r){if(!r.ok)throw 0;return r.blob()}))}
  function film(p){
    if(!bewegt||!p)return;var n=p.getAttribute('data-film');p.spielt=(p.spielt||0)+1;var nr=p.spielt;
    hole(n).then(function(b){
      if(nr!==p.spielt)return;var u=URL.createObjectURL(b),i=new Image(),w=document.createElement('span'),alt=$('.film',p);w.className='film';i.alt='';w.appendChild(i);
      // Hülle um das Bild: Direkt in <picture> würde der Browser wieder das Standbild laden
      i.onload=function(){i.onload=null;if(nr!==p.spielt)return URL.revokeObjectURL(u);p.appendChild(w);if(alt)alt.remove();setTimeout(function(){w.classList.add('aus');setTimeout(function(){w.remove();URL.revokeObjectURL(u)},400)},2900)};
      i.onerror=function(){URL.revokeObjectURL(u)};i.src=u}).catch(function(){});
  }
  if(bewegt&&'IntersectionObserver'in window){var bio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){bio.unobserve(e.target);film(e.target)}})},{threshold:.65});$$('.band>picture[data-film]').forEach(function(p){bio.observe(p)});
    // Rauch und Dampf nur, solange der Abschnitt zu sehen ist
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('lebt',e.isIntersecting)})});$$('.ladenteil').forEach(function(p){rio.observe(p)})}

  // Demo: Der Bildschirm im Zimmer zeigt Frage und vorbereitete Antwort
  var schirm=$('#demo .schirm');
  if(schirm)(function(){
    var bild=$('#demo-bild'),knoepfe=$$('.try-chip'),chat=$('.weiter'),uhr,f=$('.fr',schirm),a=$('.an-t',schirm),k=$('.s-kopf b',schirm);
    knoepfe.forEach(function(b){b.addEventListener('click',function(){
      knoepfe.forEach(function(x){x.setAttribute('aria-pressed',x===b)});clearTimeout(uhr);var frage=$('b',b).textContent,ant=$('template',b).content;
      k.textContent=b.dataset.art==='demo'?'Bäckerei-Demo':'JenAiSystems';schirm.classList.toggle('haus',b.dataset.art!=='demo');f.textContent=frage;
      function antwort(){a.classList.remove('tippt');a.textContent='';a.appendChild(document.importNode(ant,true))}
      if(bewegt){a.textContent='';a.classList.add('tippt');a.appendChild(el('i'));a.appendChild(el('i'));a.appendChild(el('i'));[f,a].forEach(function(e){e.getAnimations&&e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'})});uhr=setTimeout(antwort,750)}else antwort();
      chat.setAttribute('data-jenaisystems-open',b.dataset.art);chat.setAttribute('data-jenaisystems-ask',frage);
      var r=schirm.getBoundingClientRect();if(r.top<74)scrollBy({top:r.top-96,behavior:sanft});
    })});
  })();

  // Planetarium: ein kleines Extra weiter unten. Geladen wird es erst, wenn jemand hineinmöchte.
  (function(){
    var tor=$('.k-auf'),lauf;if(!tor||!window.HTMLDialogElement)return;$('.k-tor').hidden=false;
    function hol(){return window.Kuppel?Promise.resolve():lauf||(lauf=new Promise(function(j,n){var x=document.createElement('script');x.src='kuppel.js'+($('script[src*="welt.js"]').src.match(/\?.*$/)||[''])[0];x.onload=function(){j();Kuppel.warm(true)};x.onerror=function(){lauf=0;n()};document.head.appendChild(x)}))}
    tor.addEventListener('click',function(){hol().then(function(){return Kuppel.auf({von:tor})},function(){})});
    ['pointerenter','pointerdown'].forEach(function(n){tor.addEventListener(n,function(){hol().catch(function(){})},{once:true})});
  })();

  // Tageszeit ausprobieren: derselbe Rechenweg wie beim Kopfbild (start.js), Bilder erst nach dem Aufklappen
  var uhr=$('.uhr');
  if(uhr&&window.Himmel)(function(){
    var i=$('#zeit'),wort=$('#zeitwort'),b=$('.u-bild'),jetzt=new Date(),s=Himmel.sonne(jetzt),da='',lauf=0,voll=false;
    function zz(n){return(n<10?'0':'')+n}
    function zeig(){
      var m=+i.value,n=Himmel.bild(m,s),u=Math.floor(m/60)+':'+zz(m%60)+' Uhr';wort.textContent=u;i.setAttribute('aria-valuetext',u);if(n===da)return;da=n;
      var e=new Image(),nr=++lauf;e.alt='';e.onload=function(){if(nr!==lauf)return;b.appendChild(e);if(bewegt&&e.animate&&b.children.length>1)e.animate([{opacity:0},{opacity:1}],{duration:450,easing:'ease-out'}).finished.then(function(){while(b.firstChild!==e)b.firstChild.remove()},function(){});else while(b.firstChild!==e)b.firstChild.remove()};e.src=Himmel.datei(n,'1600');
    }
    i.value=Math.round((jetzt.getHours()*60+jetzt.getMinutes())/15)*15;i.addEventListener('input',zeig);
    uhr.addEventListener('toggle',function(){if(!uhr.open)return;zeig();if(!voll){voll=true;['nacht','abend','morgen','vormittag','mittag','nachmittag','gold'].forEach(function(n){new Image().src=Himmel.datei(n,'1600')})}});
  })();

  // Zeitrechner (KI-Seite): nur eigene Eingaben, keine Einsparversprechen
  var re=$('#rechner');
  if(re){re.hidden=false;if(innerWidth>900)re.open=true;var mi=$('[name=minuten]',re),wi=$('[name=mal]',re),out=$('output',re);
    var rechne=function(){var m=Math.max(0,Math.min(480,+mi.value||0)),x=Math.max(0,Math.min(500,+wi.value||0)),h=m*x*46/60;
      out.textContent=h<10?h.toLocaleString('de-DE',{maximumFractionDigits:1}):Math.round(h).toLocaleString('de-DE')};
    re.addEventListener('input',rechne);re.addEventListener('submit',function(e){e.preventDefault()});rechne()}

  // Regler: Griff und Trennlinie sind dasselbe. Links der Rohbau, rechts das fertige Bild
  $$('.regler').forEach(function(r){var i=$('input[type=range]',r),roh=$$('.roh',r),k=$('.kante',r),m=$('.r-marke.l',r),re=$('.r-marke.re',r),name='Drahtgitter',von;
    function s(v){v=typeof v==='number'?v:+i.value;roh.forEach(function(e){e.style.clipPath='inset(0 '+(100-v)+'% 0 0)'});k.style.left=v+'%';m.style.opacity=v<24?0:1;re.style.opacity=v>82?0:1;i.setAttribute('aria-valuetext',v+' Prozent '+name+', Rest fertiges Bild')}
    i.addEventListener('input',function(){von=1;s()});
    $$('[name=rohbau]',r).forEach(function(o){o.addEventListener('change',function(){name=o.value==='ton'?'Tonmodell':'Drahtgitter';m.textContent=name;r.classList.toggle('ton',o.value==='ton');s()})});s();
    // Einmal kurz anstoßen, damit klar ist, dass man ziehen kann
    if(bewegt&&'IntersectionObserver'in window){var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();var t0;requestAnimationFrame(function z(t){if(von)return;t0=t0||t;var u=(t-t0)/1500;if(u>=1)return s();s(Math.round((+i.value+16*Math.sin(u*Math.PI*2)*(1-u))*10)/10);requestAnimationFrame(z)})},{threshold:.7});io.observe($('.r-bild',r))}});

  // Website-Pakete: Auf dem Handy klappt der Inhalt auf
  $$('.plan').forEach(function(p,i){var b=el('button','p-auf','Was dabei ist'),t=$('.p-in',p);if(!t)return;t.id='p-in'+i;b.type='button';b.setAttribute('aria-controls',t.id);
    function s(auf){p.classList.toggle('zu',!auf);b.setAttribute('aria-expanded',auf)}b.addEventListener('click',function(){s(p.classList.contains('zu'))});p.insertBefore(b,t);s(false)});

  // Preishäuser und Schritte bauen sich einmal auf, sobald sie ins Bild kommen
  if(bewegt&&'IntersectionObserver'in window)$$('.plans,.steps').forEach(function(g){
    var teile=[].slice.call(g.children),reihe=g.matches('.plans')||g.scrollWidth>g.clientWidth+4||(teile[1]&&teile[1].offsetTop===teile[0].offsetTop);
    if(g.getBoundingClientRect().top<innerHeight)return;
    teile.forEach(function(e,i){e.classList.add('baut');if(reihe)e.style.setProperty('--nach',[0,.1,.18,.24][i%4]+'s')});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;(reihe?teile:[e.target]).forEach(function(x){x.classList.add('steht');var b=$('picture img',x);b&&b.addEventListener('transitionend',function(){x.classList.remove('baut','steht')},{once:true})});if(reihe)io.disconnect();else io.unobserve(e.target)})},{rootMargin:'0px 0px -20%'});
    (reihe?[$('picture',teile[0])||g]:teile).forEach(function(e){io.observe(e)});
  });

  // Kontaktleiste auf dem Handy: erscheint nach dem Kopfbild, macht am Formular Platz
  var l=$('.leiste'),oben=$('#top')||$('#oben'),unten=$('#kontakt'),chat;
  if(l&&oben&&unten&&'IntersectionObserver'in window){var z={o:true,u:false},io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===unten)z.u=e.isIntersecting||e.boundingClientRect.top<0;else z.o=e.isIntersecting});var da=!z.o&&!z.u;l.classList.toggle('da',da);if(chat)chat.toggleAttribute('data-leiste',da)});io.observe(oben);io.observe(unten)}
  // Chat-Knopf: gleiche Farbe wie die Seite, auf dem Handy fester Platz in der Kontaktleiste. Das Chatfenster selbst bleibt, wie es ist.
  addEventListener('DOMContentLoaded',function(){
    chat=$('[data-jenaisystems]');if(!chat||!chat.shadowRoot||!l)return;l.classList.add('mit-chat');chat.toggleAttribute('data-leiste',l.classList.contains('da'));
    try{var f=new CSSStyleSheet();f.replaceSync(':host([data-theme="night"]) :is(.fab,.btn,.send){background:#e9b872;color:#241a0a}:host([data-theme="night"]) .av{background:rgba(233,184,114,.2);color:#e9b872}.fab{-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.23,1,.32,1),background-color .16s!important}.fab:active{transform:scale(.95)!important;background:#f2cf98!important}'+
      '@media (min-width:901px){:host([data-klein]) .fab{width:48px;height:48px;padding:0;justify-content:center}:host([data-klein]) .fl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}:host([data-klein]) .wrap:not(:has(.panel:not([hidden]))){right:6px;bottom:14px}}@media (min-width:901px) and (max-width:1240px){:host([data-klein]) .fab{width:40px;height:40px}:host([data-klein]) .wrap:not(:has(.panel:not([hidden]))){right:3px}}'+
      '@media (max-width:900px){textarea{font-size:16px}:host([data-compact]) .fab{box-shadow:none!important;opacity:1!important}:host([data-compact]:not([data-leiste])) .fab{visibility:hidden;transform:translateY(90px)!important;transition:transform .28s cubic-bezier(.23,1,.32,1),visibility 0s .28s!important}:host([data-compact][data-leiste]) .fab{transition:transform .36s cubic-bezier(.23,1,.32,1)!important}.wrap{right:12px;bottom:calc(9px + env(safe-area-inset-bottom,0px))}}@media (prefers-reduced-motion:reduce){.fab{transition:none!important}}');
      chat.shadowRoot.adoptedStyleSheets=[f]}catch(e){}
    // Am Rechner schrumpft der Knopf nach dem Kopfbild zum runden Symbol am Rand, damit er keine Preise verdeckt
    var klein=function(){chat.toggleAttribute('data-klein',scrollY>40)};addEventListener('scroll',klein,{passive:true});klein();
  });

  // Kopfzeile: oben scrollt sie mit der Seite weg und kann nichts überlagern. Danach fest und deckend:
  // geht beim Runterscrollen, kommt beim Hochscrollen. Bleibt bei offenem Menü und bei Tastaturfokus stehen.
  var kopf=$('header'),menue=$('#menu');
  if(kopf&&oben){
    var zuletzt=0,weg=0,art='',setze=function(a){if(a!==art){art=a;kopf.classList.toggle('fest',a!=='');kopf.classList.toggle('fort',a==='weg')}};
    var ks=function(){
      var y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight)),d=y-zuletzt,h=kopf.offsetHeight;zuletzt=y;
      if(menue.classList.contains('open')||kopf.querySelector(':focus-visible')){if(y||art)setze('da');weg=0;if(!y)setze('');return}
      if(y<1){weg=0;return setze('')}
      if(art===''){if(y>h+8)setze('weg');return}
      weg=d*weg<0?d:weg+d;if(weg>6)setze('weg');else if(weg<-6)setze('da');
    };
    addEventListener('scroll',ks,{passive:true});kopf.addEventListener('focusin',ks);new MutationObserver(ks).observe(menue,{attributes:true,attributeFilter:['class']});
    zuletzt=scrollY;if(scrollY>0)setze('da');
  }
})();
