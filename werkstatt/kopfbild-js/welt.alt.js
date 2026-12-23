/* JenAiSystems – die Miniaturwelt: Lichter, Tiefe und Kamerafahrt.
   Selbst geschrieben, ohne Bibliothek. Aus Farbbild und Tiefenkarte wird ein Gitter mit rund 25.000 Punkten; die Kamera bewegt sich wirklich
   durch das Bild. Ohne WebGL, ohne JavaScript oder bei reduzierter Bewegung bleibt das fertige Standbild stehen. */
(function(){
  var H=document.documentElement,ruhig=!H.classList.contains('abend');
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
  function quelle(i){if(i.loading==='lazy')i.loading='eager';return i.currentSrc?Promise.resolve(i.currentSrc):i.decode().then(function(){return i.currentSrc})}

  /* Kopfbild: Die Lichter gehen an. Danach folgt ein warmer Lichtschein dem Zeiger, ein Tippen schickt eine Welle durch die Stadt. */
  var held=$('.buehne:not(.sub)');
  if(held&&!ruhig)(function(){
    var c=$('.b-licht',held),b=c&&Bild(c),hell=$('.b-hell',held),dunkel=$('.b-dunkel',held),hoch=matchMedia('(max-aspect-ratio: 3/5)');
    function ende(){H.classList.remove('abend');H.classList.add('an');if(c)c.remove()}
    if(!b)return ende();
    var fertig=false,not=setTimeout(function(){if(!fertig){fertig=true;ende()}},4500);
    function start(){
      var p=hoch.matches,d=(p?c.dataset.hoch:c.dataset.quer).split(',').map(Number);
      return Promise.all([quelle(hell).then(lade),quelle(dunkel).then(lade),lade(p?c.dataset.karteHoch:c.dataset.karteQuer)]).then(function(x){return{t:x.map(b.textur),av:x[0].width/x[0].height,v:[-2*d[0],-2*d[1]*(x[0].width>x[0].height?x[0].width/x[0].height:1)],k:d[2],q:[1/d[3]-1/d[4],1/d[4]],pos:[d[5],d[6]],p:p,g:x[0].width,b:x[0]}});
    }
    var B,g=b.g,U=b.U,Z=0,t0=0,ziel=[0,0],ist=[0,0],licht=[.5,.5,0],lz=0,welle=[0,0,-1],wt=0,laeuft=false,sicht=true,fl=new Float32Array(12),fi=[0,0,0],fz=[0,0,0];
    var mit=$$('.leben,.sternbild',held);
    var zuvor=0,zaeh=0; // Schwache Grafikkarte: Nach vielen langsamen Bildern bleibt die Stadt stehen, statt zu ruckeln
    function male(jetzt){
      if(zuvor&&jetzt-zuvor<120)zaeh=Math.max(0,zaeh+(jetzt-zuvor>26?1:-.5));zuvor=jetzt;if(zaeh>24)ziel=[0,0];
      laeuft=false;if(b.verloren())return ende();
      if(!t0)t0=jetzt;var z=(jetzt-t0)/3400;Z=z>=1?1.3:z*1.12;
      ist[0]+=(ziel[0]-ist[0])*.07;ist[1]+=(ziel[1]-ist[1])*.07;licht[2]+=(lz-licht[2])*.08;if(wt)welle[2]=(jetzt-wt)/1100;if(welle[2]>1){welle[2]=-1;wt=0}
      var glimmt=false;for(var i=0;i<3;i++){var u=fz[i]-fi[i];if(Math.abs(u)>.01){fi[i]+=klemm(u,-.045,.045);glimmt=true}else fi[i]=fz[i]}
      g.uniform4fv(U.N,fl);g.uniform3fv(U.F,fi);
      b.groesse(B.av,B.pos[0],B.pos[1],2400);var s=b.s,o=b.o;
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.uniform3f(U.C,ist[0],ist[1],0);g.uniform2f(U.V,B.v[0],B.v[1]);var kx=B.av>1?B.k/18:B.k/18/B.av;g.uniform2f(U.K,kx,kx*B.av);g.uniform2f(U.Q,B.q[0],B.q[1]);
      g.uniform2f(U.S,s[0]*1.012,s[1]*1.012);g.uniform2f(U.O,o[0],o[1]);
      var mv=(-2.15*ist[0]).toFixed(3)+'% '+(2.15*B.av*ist[1]).toFixed(3)+'%';if(mv!==mit.v){mit.v=mv;mit.forEach(function(e){e.style.translate=mv})} // Rauch, Bahn und Sternbild gehen mit dem Haus mit
      g.uniform1f(U.M,1);g.uniform1f(U.Z,Z);g.uniform1f(U.a,1);g.uniform1f(U.E,0);g.uniform1f(U.D,0);g.uniform3fv(U.L,licht);g.uniform3fv(U.W,welle);g.uniform2f(U.R,B.av>1?B.av:1,B.av>1?1:1/B.av);
      b.an(0,B.t[0]);b.an(1,B.t[1]);b.an(2,B.t[2]);b.zeichne();
      if(z<1||wt||glimmt||Math.abs(ziel[0]-ist[0])+Math.abs(ziel[1]-ist[1])>.004||Math.abs(lz-licht[2])>.01)los();
    }
    function los(){if(!laeuft&&sicht&&B){laeuft=true;requestAnimationFrame(male)}}
    start().then(function(x){if(fertig)return;fertig=true;clearTimeout(not);B=x;H.classList.add('faengt-an');los();
      setTimeout(function(){H.classList.add('an')},1500);setTimeout(leben,3600);
      new IntersectionObserver(function(e){sicht=e[0].isIntersecting;stand();los()}).observe(held);
      addEventListener('resize',function(){if(hoch.matches!==B.p){var alt=B;start().then(function(n){alt.t.forEach(function(t){g.deleteTexture(t)});B=n;fi=[0,0,0];fz=[0,0,0];figuren();los()})}else los()});
      function ort(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;return[((x*2-1-b.o[0])/b.s[0]+1)/2,((y*2-1-b.o[1])/b.s[1]+1)/2,x,y]}
      if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        held.addEventListener('pointermove',function(e){var q=ort(e);licht[0]=q[0];licht[1]=q[1];lz=1;ziel=[(q[2]-.5)*.72,(q[3]-.5)*.3];schau(q);los()},{passive:true});
        held.addEventListener('pointerleave',function(){lz=0;ziel=[0,0];zeig('k',0);los()})}
      held.addEventListener('click',function(e){if(e.target.closest('a,button'))return;var q=ort(e);welle=[q[0],q[1],0];wt=performance.now();if(!tippt(q))schau(q);los()});

      /* Leben in der Stadt: Die Figur winkt, die Katze schaut hin, Fenster gehen aus und an, die Bahn kommt vorbei.
         Winken und Katze sind kleine gerenderte Ausschnitte, die in die Bildtextur geschrieben werden. */
      var T,Q,jetztBild={f:0,k:0},c2=document.createElement('canvas'),x2=c2.getContext('2d'),faehrt,lauf={},liest=false,halt=false;
      function lebt(){return sicht&&!halt&&!document.hidden}
      function stand(){held.classList.toggle('lebt',sicht&&!halt);if(faehrt)faehrt[sicht&&!halt?'play':'pause']()}
      // Wer Ruhe möchte, hält die kleinen Bewegungen an. Die Wahl gilt nur für diesen Besuch und wird nicht gespeichert.
      function knopf(){var k=document.createElement('button');k.type='button';k.className='halt';k.innerHTML='<i aria-hidden="true"></i>';
        function t(){k.setAttribute('aria-label',halt?'Bewegungen fortsetzen':'Bewegungen anhalten');k.title=k.getAttribute('aria-label');H.classList.toggle('still',halt)}
        k.addEventListener('click',function(){halt=!halt;t();stand()});t();$('.b-text p',held).insertAdjacentElement('afterend',k)}

      function figuren(){Q=null;jetztBild={f:0,k:0};var d=JSON.parse(c.getAttribute(B.p?'data-teile-hoch':'data-teile-quer'));return lade(d.s).then(function(b){T=b;Q=d}).catch(function(){})}
      function zeig(t,i){
        if(!Q||jetztBild[t]===i||b.verloren())return;jetztBild[t]=i;
        var l=Q[t],W=B.b.width,Hh=B.b.height,X=Math.round(l[0]*W/100),Y=Math.round(l[1]*Hh/100),w=Math.round(l[2]*W/100),h=Math.round(l[3]*Hh/100),m=Q.m;
        c2.width=w;c2.height=h;x2.drawImage(B.b,X,Y,w,h,0,0,w,h);
        if(i)x2.drawImage(T,t==='f'?i*m[0]:Q.nf*m[0]+i*m[2],0,t==='f'?m[0]:m[2],t==='f'?m[1]:m[3],0,0,w,h);
        b.an(0,B.t[0]);g.texSubImage2D(g.TEXTURE_2D,0,X,Y,g.RGBA,g.UNSIGNED_BYTE,c2);los();
      }
      function folge(t,liste,ms){clearInterval(lauf[t]);var i=0;lauf[t]=setInterval(function(){if(i>=liste.length){clearInterval(lauf[t]);lauf[t]=0;return}zeig(t,liste[i++])},ms)}
      function mitte(t){var l=Q[t];return[(l[0]+l[2]/2)/100,(l[1]+l[3]/2)/100]}
      function winke(){if(!lauf.f)folge('f',[3,4,3,0,1,2,1,0,3,4,3,0,1,2,1,0],95)}
      function schau(q){if(!Q||lauf.k)return;var m=mitte('k'),dx=(q[0]-m[0])*B.av,dy=m[1]-(1-q[1]);zeig('k',Math.abs(dx)<.16&&dy>.06?3:dx<0?1:2)}
      function tippt(q){if(!Q)return false;var y=1-q[1],n=function(t){var l=Q[t],p=B.p?2:.8;return q[0]*100>l[0]-p&&q[0]*100<l[0]+l[2]+p&&y*100>l[1]-p&&y*100<l[1]+l[3]+p*(t==='f'?4:1)};
        if(n('k')){lauf.k||folge('k',[5,4,5,4,5,4,5,0,6,0],170);return true}if(n('f')){winke();return true}return false}
      function fenster(){
        if(lebt()&&Q&&Q.fen.length){var i=fz.indexOf(1),k=fz.indexOf(0);
          if(i>=0&&(k<0||Math.random()<.5))fz[i]=0;
          else if(k>=0&&fi[k]===0){var w=Q.fen[Math.floor(Math.random()*Q.fen.length)];for(var j=0;j<3;j++)if(j!==k&&fl[j*4]===w[0]&&fl[j*4+1]===w[1])return;fl.set(w,k*4);fz[k]=1}los()}
      }
      function bahn(kommt){ // Endhaltestelle: Sie kommt von rechts, hält und fährt nach rechts zurück, nie hinter der Schrift durch
        var e=$('.bahn',held);if(!e||!e.animate||!e.offsetWidth)return;
        if(!lebt()||liest)return setTimeout(function(){bahn(kommt)},2500);
        held.classList.add('bahn-da');
        faehrt=e.animate(kommt?[{transform:'translateX(64%)'},{transform:'none'}]:[{transform:'none'},{transform:'translateX(64%)'}],{duration:kommt?4600:5200,easing:kommt?'cubic-bezier(.22,.7,.3,1)':'cubic-bezier(.6,.04,.7,.6)',fill:'forwards'});
        faehrt.onfinish=function(){faehrt=null;setTimeout(function(){bahn(!kommt)},kommt?14000:18000)};
      }
      function leben(){
        knopf();
        figuren().then(function(){setTimeout(winke,500);setInterval(function(){if(lebt())winke()},16000);setInterval(function(){if(lebt()&&!lauf.k&&!jetztBild.k)folge('k',[6,0],150)},7300);setInterval(fenster,2600)});
        $$('.wege,.b-text',held).forEach(function(t){t.addEventListener('pointerenter',function(){liest=true});t.addEventListener('pointerleave',function(){liest=false})});
        setTimeout(function(){bahn(true)},1500);
      }
    }).catch(function(){if(!fertig){fertig=true;clearTimeout(not);ende()}});
  })();
  else H.classList.add('an');

  /* Kamerafahrt durch die Gasse bis vor das Firmenhaus. Zwischen den gerenderten Standorten rechnet die Grafikkarte die Bewegung aus den Tiefenkarten. */
  var fahrt=$('.fahrt');
  if(fahrt&&!ruhig)(function(){
    var c=$('.f-licht',fahrt),b=c&&Bild(c);if(!b)return;
    var klebt=$('.f-klebt',fahrt),titel=$('.f-titel',fahrt),ui=$('.haus-ui',fahrt),g=b.g,U=b.U,hoch=matchMedia('(max-aspect-ratio: 4/5)'),W=JSON.parse(c.dataset.weg),S=[],p=0,z=0,laeuft=false,sicht=false,geladen=false,av=1.6,ruhe=0,gescrollt=0;
    fahrt.classList.add('faehrt');
    function laden(){
      if(geladen)return;geladen=true;var art=hoch.matches?'p':'';S=[];
      var folge=[0,W.length-1];for(var i=1;i<W.length-1;i++)folge.push(i);
      folge.reduce(function(v,i){return v.then(function(){return Promise.all([lade(c.dataset.pfad+art+i+'.avif'),lade(c.dataset.pfad+art+i+'-t.avif')]).then(function(x){if((hoch.matches?'p':'')!==art)return;av=x[0].width/x[0].height;S[i]=x.map(b.textur);H.classList.add('fahrt-da');los()})})},Promise.resolve()).catch(function(){})
    }
    function lage(){var w=$('.f-weg',fahrt).offsetHeight;return klemm(-fahrt.getBoundingClientRect().top/(w*(innerWidth>900?.72:.78)),0,1)}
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
      titel.style.opacity=klemm(1-p*3.2,0,1);titel.style.transform='translateY('+(-p*60).toFixed(1)+'px)';titel.style.visibility=p>.32?'hidden':'';
      var auf=p>.93;if(auf!==ui.classList.contains('auf')){ui.classList.toggle('auf',auf);heran()}
      if(p!==z||ruhe<1)los();
    }
    // Vor dem Haus rückt die Kamera ein kleines Stück an das gewählte Zimmer heran
    function heran(){var r=$('input:checked+.zi',ui),t='',k=.05;if(r&&ui.classList.contains('auf')){var x=0,y=0,e=r;while(e&&e!==ui){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}x+=r.offsetWidth/2;y+=r.offsetHeight/2;t='translate('+(-x*k).toFixed(1)+'px,'+(-y*k).toFixed(1)+'px) scale('+(1+k)+')'}
      [c,ui].forEach(function(e){e.classList.add('ran');e.style.transform=t})}
    ui.addEventListener('change',heran);fahrt.addEventListener('zimmer',heran);
    function los(){if(!laeuft&&sicht){laeuft=true;requestAnimationFrame(male)}}
    new IntersectionObserver(function(e){if(e[0].isIntersecting)laden()},{rootMargin:'120% 0px'}).observe(fahrt);
    new IntersectionObserver(function(e){sicht=e[0].isIntersecting;if(sicht&&!laeuft){p=lage();los()}}).observe(fahrt);
    addEventListener('scroll',function(){gescrollt=performance.now();los()},{passive:true});addEventListener('resize',function(){var a=hoch.matches;if(a!==fahrt.p){fahrt.p=a;geladen=false;S.forEach(function(s){s&&s.forEach(function(t){g.deleteTexture(t)})});S=[];if(sicht)laden()}los()});fahrt.p=hoch.matches;
    // Tastatur: Wer ins Haus tabt, landet am Ende der Fahrt
    ui.addEventListener('focusin',function(){if(!ui.classList.contains('auf')){var r=fahrt.getBoundingClientRect();scrollTo({top:scrollY+r.top+$('.f-weg',fahrt).offsetHeight*.8,behavior:'instant'})}});
  })();
})();

/* Bedienung: Zimmer, Selbsttest, Zeitrechner, Regler, Kontaktleiste. Läuft ohne WebGL, speichert und sendet nichts. */
(function(){
  function $(s,r){return(r||document).querySelector(s)}
  function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  var sanft=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';

  // Zimmer im Haus: Radio-Knöpfe und Karten gehören zusammen. Auf dem Handy ist die Kartenreihe wischbar.
  var haus=$('.fahrt');
  if(haus){
    var schiene=$('.karten',haus),radios=$$('input[name=zimmer]',haus),still=0;
    var schmal=matchMedia('(max-width: 900px)');
    radios.forEach(function(r,i){
      r.addEventListener('change',function(){
        if(!schmal.matches)return;still=Date.now();
        var k=schiene.children[i];schiene.scrollTo({left:k.offsetLeft-schiene.children[0].offsetLeft,behavior:sanft});
      });
      $('label[for="'+r.id+'"]',haus).addEventListener('click',function(){ // Tippen zeigt die Karte unter dem Haus
        if(schmal.matches)setTimeout(function(){var b=schiene.getBoundingClientRect();scrollBy({top:Math.min(b.bottom-innerHeight+84,b.top-74),behavior:sanft})},60)});
    });
    var t;schiene.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){
      if(!schmal.matches||Date.now()-still<700)return;var m=schiene.scrollLeft+schiene.clientWidth/2,n=0,d=1e9;
      [].forEach.call(schiene.children,function(k,i){var x=Math.abs(k.offsetLeft-schiene.offsetLeft+k.offsetWidth/2-m);if(x<d){d=x;n=i}});if(!radios[n].checked){radios[n].checked=true;haus.dispatchEvent(new Event('zimmer'))}},90)},{passive:true});
    $('.haus-ui',haus).addEventListener('submit',function(e){e.preventDefault()});
  }

  // Zimmerfilme: Beim Öffnen passiert die Aufgabe einmal, danach steht wieder das scharfe Bild
  var bewegt=document.documentElement.classList.contains('abend')||(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection||{}).saveData),spule={};
  function hole(n){return spule[n]||(spule[n]=fetch('img/welt/film-'+n+'.avif').then(function(r){if(!r.ok)throw 0;return r.blob()}))}
  function film(p){
    if(!bewegt||!p)return;var n=p.getAttribute('data-film');p.spielt=(p.spielt||0)+1;var nr=p.spielt;
    hole(n).then(function(b){
      if(nr!==p.spielt)return;var u=URL.createObjectURL(b),i=new Image(),w=document.createElement('span'),alt=$('.film',p);w.className='film';i.alt='';w.appendChild(i);
      // Hülle um das Bild: Direkt in <picture> würde der Browser wieder das Standbild laden
      i.onload=function(){i.onload=null;if(nr!==p.spielt)return URL.revokeObjectURL(u);p.appendChild(w);if(alt)alt.remove();setTimeout(function(){w.classList.add('aus');setTimeout(function(){w.remove();URL.revokeObjectURL(u)},400)},2900)};
      i.onerror=function(){URL.revokeObjectURL(u)};i.src=u}).catch(function(){});
  }
  if(haus)(function(){
    var ui=$('.haus-ui',haus),erst=false;
    function offen(){var r=$('input:checked',haus);return $('#k-'+r.id.slice(2)+' picture',haus)}
    function los(){erst=true;film(offen())}
    radios.forEach(function(r){r.addEventListener('change',los);if(bewegt)$('label[for="'+r.id+'"]',haus).addEventListener('pointerenter',function(){hole(r.id.slice(2)).catch(function(){})})});
    haus.addEventListener('zimmer',los);
    if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;hole('check').catch(function(){});if(schmal.matches||!haus.classList.contains('faehrt')){if(!erst)los();io.disconnect()}},{threshold:.7});if(bewegt)io.observe($('#k-check picture',haus))}
    new MutationObserver(function(){if(ui.classList.contains('auf')&&!erst&&!schmal.matches)los()}).observe(ui,{attributes:true,attributeFilter:['class']});
  })();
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

  // Selbsttest: vier Fragen, ehrliche Empfehlung
  var test=$('#test');
  if(test)(function(){
    var F={
      wo:['Was kostet Sie gerade die meisten Nerven?',[['web','Online findet uns kaum jemand'],['auto','Im Büro wiederholt sich dauernd dasselbe'],['wissen','Wissen steckt in Ordnern und Köpfen'],['chat','Kundschaft fragt immer das Gleiche'],['neu','Nichts Bestimmtes, ich bin neugierig']]],
      seite:['Haben Sie schon eine Website?',[['ja','Ja'],['alt','Ja, aber sie ist alt'],['nein','Nein']]],
      oft:['Wie oft kommt das vor?',[['tag','Jeden Tag'],['woche','Ein paar Mal pro Woche'],['selten','Eher selten']]],
      team:['Wie viele Leute arbeiten bei Ihnen?',[['klein','1 bis 4'],['mittel','5 bis 20'],['gross','Mehr als 20']]],
      ki:['Arbeitet Ihr Team schon mit KI?',[['ja','Ja, regelmäßig'],['probiert','Ausprobiert, mehr nicht'],['nein','Noch gar nicht']]]
    };
    var T={erst:'Kostenloses Erstgespräch',check:'KI-Check',wcheck:'Kostenloser Website-Check',web:'Neue Website',schul:'KI-Schulung fürs Team',chat:'KI-Assistent für die Website',auto:'KI-Automatisierung für einen Ablauf',wissen:'Interner Wissensassistent'};
    function weg(a){return a.wo==='web'?['wo','seite','team','ki']:a.wo==='neu'?['wo','team','ki']:['wo','oft','team','ki']}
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
    var a={},n=0,sterne=test.closest('.sterne');
    /* Sternbild: Jede Antwort setzt einen Stern über das Planetarium. Mit dem Ergebnis ordnen sie sich zu einer Figur. */
    var himmel=$('.figurbild',sterne),NS='http://www.w3.org/2000/svg',WEG=[[52,112],[118,58],[182,98],[248,40]],G={
      haus:['Haus',[[108,138],[108,78],[150,34],[192,78],[192,138]],'01 12 23 34 40 13'],
      lupe:['Lupe',[[114,88],[126,46],[166,32],[198,60],[188,102],[146,112],[232,142]],'01 12 23 34 45 50 46'],
      blase:['Sprechblase',[[88,36],[212,36],[212,102],[152,102],[120,138],[120,102],[88,102]],'01 12 23 34 45 56 60'],
      buch:['Buch',[[150,58],[80,40],[80,118],[150,136],[220,118],[220,40]],'01 12 23 34 45 50 03'],
      tasse:['Tasse',[[96,52],[110,132],[170,132],[184,52],[220,66],[212,102],[177,96]],'01 12 23 30 34 45 56'],
      zettel:['Notizzettel',[[108,24],[108,138],[192,138],[192,54],[162,24],[128,92],[146,110],[174,72]],'01 12 23 34 40 56 67']};
    function sv(t,o,p){var e=document.createElementNS(NS,t);for(var k in o)e.setAttribute(k,o[k]);p.appendChild(e);return e}
    function linie(p,q,n,k){return sv('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],pathLength:1,'class':k||'',style:'--n:'+n},himmel)}
    function stern(p,n,k){var u=sv('g',{'class':'st '+(k||''),style:'--n:'+n+';transform:translate('+p[0]+'px,'+p[1]+'px)'},himmel);sv('circle',{r:9,'class':'hof'},u);sv('path',{d:'M0-6.5 1.5-1.5 6.5 0 1.5 1.5 0 6.5-1.5 1.5-6.5 0-1.5-1.5Z'},u);return u}
    function bildAus(i,fertig){
      sterne.setAttribute('data-n',fertig?4:i);if(!himmel)return;himmel.textContent='';himmel.classList.toggle('fertig',!!fertig);
      var k;for(k=1;k<i&&!fertig;k++)linie(WEG[k-1],WEG[k],0,k===i-1?'neu':'da');
      if(!fertig){for(k=0;k<4;k++)k<i?stern(WEG[k],0,k===i-1?'neu':'da'):sv('circle',{cx:WEG[k][0],cy:WEG[k][1],r:2.2,'class':'leer'},himmel);return}
      var f=G[fertig],o=[];f[2].split(' ').forEach(function(e,n){linie(f[1][+e[0]],f[1][+e[1]],n,'zieh')});
      f[1].forEach(function(p,n){o.push([stern(n<i?WEG[n]:p,n,n<i?'da wandert':'spaet'),p])});
      sv('text',{x:150,y:166,'text-anchor':'middle'},himmel).textContent='Ihr Sternbild: '+f[0];
      himmel.getBoundingClientRect();o.forEach(function(x){x[0].style.transform='translate('+x[1][0]+'px,'+x[1][1]+'px)'});
    }
    function figur(a,r){return r[3]===T.web?'haus':r[3]===T.check?'lupe':r[3]===T.schul?'buch':r[3]===T.chat?'blase':r[6]||a.wo==='chat'?'zettel':r[3]===T.wcheck?'lupe':'tasse'}
    // Nach einer Antwort gehört das Sternbild mit ins Bild, die Frage bleibt dabei immer sichtbar
    function insBild(){if(!himmel)return;var d=Math.min(himmel.getBoundingClientRect().bottom-innerHeight+(innerWidth<901?84:28),test.getBoundingClientRect().top-92);if(d>8)scrollBy({top:d,behavior:sanft})}
    function zeige(fokus){
      var w=weg(a);test.textContent='';
      if(n>=w.length){
        var r=rat(a),e=el('div','ergebnis'+(r[6]?' nein':''));bildAus(w.length,figur(a,r));
        var h=el('h3','',r[0]);h.tabIndex=-1;e.appendChild(h);e.appendChild(el('p','',r[1]));
        var b=el('div','btns'),k=el('a','btn btn-amber',r[2]),l=el('a','mehr-l',r[5]);k.href='#kontakt';k.setAttribute('data-thema',r[3]);l.href=r[4];b.appendChild(k);b.appendChild(l);e.appendChild(b);
        var z=el('button','zurueck','Noch einmal');z.type='button';z.addEventListener('click',function(){a={};n=0;zeige(true)});e.appendChild(z);test.appendChild(e);if(fokus){h.focus({preventScroll:true});insBild()}return}
      var q=F[w[n]],f=el('fieldset','frage'),g=el('legend','',q[0]);g.tabIndex=-1;f.appendChild(g);var o=el('div','antworten');
      q[1].forEach(function(x){var b=el('button','antwort',x[1]);b.type='button';b.addEventListener('click',function(){a[w[n]]=x[0];n++;zeige(true)});o.appendChild(b)});f.appendChild(o);
      bildAus(n);test.appendChild(f);
      var u=el('p','schritt','Frage '+(n+1)+' von '+(a.wo?w.length:4));if(n){var z2=el('button','zurueck','Zurück');z2.type='button';z2.addEventListener('click',function(){n--;delete a[w[n]];zeige(true)});u.appendChild(z2)}test.appendChild(u);
      // Firefox fokussiert eine <legend> erst, wenn sie schon ein Layout hat.
      if(fokus&&g.offsetWidth>=0){g.focus({preventScroll:true});insBild()}
    }
    zeige(false);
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
      '@media (max-width:900px){textarea{font-size:16px}:host([data-compact]) .fab{box-shadow:none!important;opacity:1!important}:host([data-compact]:not([data-leiste])) .fab{visibility:hidden;transform:translateY(90px)!important;transition:transform .28s cubic-bezier(.23,1,.32,1),visibility 0s .28s!important}:host([data-compact][data-leiste]) .fab{transition:transform .36s cubic-bezier(.23,1,.32,1)!important}.wrap{right:12px;bottom:calc(9px + env(safe-area-inset-bottom,0px))}}@media (prefers-reduced-motion:reduce){.fab{transition:none!important}}');
      chat.shadowRoot.adoptedStyleSheets=[f]}catch(e){}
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
