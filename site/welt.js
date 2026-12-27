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

  /* Kopfbild: eigener Schattierer. Texturen: A Licht, B dunkel, T Tiefe, G0/G1 Tag im Schatten/in der Sonne, MA/MB Schattenmasken, SN Schnee */
  var FSH='#version 300 es\nprecision highp float;in vec2 u;in float t;uniform sampler2D A,B,T,G0,G1,MA,MB,SN;uniform float M,Z,a,ti,wa;uniform vec3 C;uniform vec2 R,K,Q;uniform vec4 hz,sl;uniform vec3 ka,kb,h0,h1,h2,so;uniform vec4 zr[9];uniform float zt[9];uniform vec3 lt[5];uniform vec2 fo;uniform vec4 fe[4];uniform float fw[4];uniform vec2 pf;out vec4 o;\n'+
  'float tief(vec2 p){float m=textureLod(T,vec2(p.x,1.-p.y),0.).r;return m*Q.x+Q.y*step(.02,m);}\n'+
  'vec2 suche(vec2 p){vec2 c=C.xy*K*.5+(fo-p)*C.z;if(dot(c,c)<1e-7)return p;float h=Q.x+Q.y,d=h/16.,q=h;for(int i=0;i<16;i++){if(tief(p+c*q)>=q)break;q-=d;}q=max(q,0.);float a=q,b=min(q+d,h);for(int i=0;i<5;i++){float e=(a+b)*.5;if(tief(p+c*e)>=e)a=e;else b=e;}return p+c*a;}\n'+
  'float zu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+
  'float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zu(i),zu(i+vec2(1,0)),f.x),mix(zu(i+vec2(0,1)),zu(i+vec2(1,1)),f.x),f.y);}\n'+
  'float wo(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*ra(p);p=p*2.03+vec2(17.,9.);w*=.5;}return s;}\n'+
  // Himmel: y von oben, 0 oben bis 1 am Horizont
  'vec3 him(vec2 x){float y=clamp((1.-x.y)/.6,0.,1.);vec3 c=mix(h0,h1,smoothstep(0.,.62,y));c=mix(c,h2,smoothstep(.5,1.,y));vec2 e=(x-sl.xy)*R;float d=length(e);c+=so*vec3(1.,.84,.6)*(exp(-d*d*26.)*.3+exp(-d*5.)*.14)*sl.z;c=mix(c,max(c,vec3(1.22,1.13,.96)*mix(vec3(1.),so,.75)),(smoothstep(.0285,.0262,d)+exp(-max(d-.027,0.)*46.)*.42)*sl.z);'+
  'vec2 p=x*R*vec2(2.1,4.6)+vec2(ti*.35,0.);float n=wo(p+wo(p*1.7)*.6);float k=smoothstep(.47,.78,n)*smoothstep(1.02,.55,y)*smoothstep(-.1,.3,y);vec3 w=mix(vec3(1.),so*vec3(1.,.9,.82),.55)*(.86+.22*smoothstep(.5,.7,wo(p+vec2(-.12,.2))));return mix(c,w,k*.72);}\n'+
  'vec3 nacht(vec2 x){float y=clamp((1.-x.y)/.6,0.,1.);vec3 c=mix(vec3(.022,.04,.09),vec3(.075,.13,.25),y*y);vec2 g=x*R*70.,i=floor(g);float s=zu(i);vec2 f=fract(g)-.5-(vec2(zu(i+3.),zu(i+7.))-.5)*.7;c+=vec3(1.,.94,.82)*step(.955,s)*exp(-dot(f,f)*mix(260.,90.,zu(i+5.)))*(.35+.65*zu(i+9.))*(1.-y*.8);'+
  'float m=wo(x*R*3.+4.),b=(x.x*.8+x.y-1.15);c+=vec3(.16,.17,.26)*exp(-b*b*26.)*m*m*1.3*(1.-y);vec2 e=(x-sl.xy)*R;float d=length(e);c+=vec3(.55,.6,.72)*(exp(-d*d*60.)*.26+exp(-d*6.)*.12)*sl.w;float mo=.93-.16*smoothstep(.4,.62,wo(e*70.+3.));c=mix(c,vec3(.97,.95,.9)*mo,smoothstep(.0245,.0225,d)*sl.w);return c;}\n'+
  'void main(){vec2 x=suche(u),v=vec2(x.x,1.-x.y);vec3 l=texture(A,v).rgb,d=texture(B,v).rgb;\n'+
  'float f=texture(T,v).g,g=smoothstep(f,f+.09,Z),k=fract(sin(dot(floor(v*vec2(90.,54.)),vec2(12.99,78.23)))*43758.5);\n'+
  'g*=1.-.55*step(.86,k)*(1.-smoothstep(f+.09,f+.2,Z));\n'+
  // Nacheinander: Laternen mit Lichthof, Schild, Schaufenster, dann Zimmer für Zimmer. Jede Lampe glimmt kurz über und beruhigt sich.
  'if(Z<1.28){for(int i=0;i<9;i++){vec4 r=zr[i];vec2 q=smoothstep(r.xy-.0015,r.xy+.0015,v)*smoothstep(r.zw+.0015,r.zw-.0015,v);float w=Z-zt[i];g=mix(g,smoothstep(0.,.045,w)*(1.+.3*exp(-max(w-.03,0.)*22.)),q.x*q.y);}\n'+
  'for(int i=0;i<5;i++){float w=Z-lt[i].z,e=length((v-lt[i].xy)*R.xy*vec2(1.,-1.));g=max(g,smoothstep(0.,.05,w)*(1.+.35*exp(-max(w,0.)*16.))*exp(-e*e*(180.+900.*exp(-max(w,0.)*9.))));}}\n'+
  // Wohnt da jemand? Einzelne Fenster gehen aus und wieder an (leben.js)
  'for(int i=0;i<4;i++){vec2 q=abs(v-fe[i].xy)-fe[i].zw;g*=1.-fw[i]*smoothstep(.0012,0.,max(q.x,q.y));}\n'+
  // Warmes Laternenlicht auf dem Pflaster: heller Fleck unter jeder Laterne und eine schmale Spiegelung zum Betrachter hin
  'vec3 la=vec3(0.);if(v.y>pf.x-.004&&hz.x<1.){for(int i=0;i<5;i++){vec2 e=(v-vec2(lt[i].x,pf.x))*R/pf.y;float w=step(.6,lt[i].y)*smoothstep(0.,.05,Z-lt[i].z);la+=w*(exp(-e.x*e.x*130.-e.y*e.y*1500.)+.5*exp(-e.x*e.x*2600.-max(e.y,0.)*17.));}la*=smoothstep(pf.x-.004,pf.x+.014,v.y)*vec3(1.,.6,.3)*(dot(d,vec3(.4,.4,.2))*2.7+.035);}\n'+
  'vec3 b=max(l-d,0.),c=mix(d,l,g)+la;vec4 sn=texture(SN,v)*hz.w;c=c*(1.-sn.a)+min(sn.rgb*vec3(1.24,1.15,1.05),sn.a)*mix(.62,1.,g);\n'+
  'if(hz.x+hz.y>0.){vec4 s0=texture(G0,v),s1=texture(G1,v);\n'+
  'if(hz.x>0.){float m=mix(dot(texture(MA,v).rgb,ka),dot(texture(MB,v).rgb,kb),hz.z);float w=smoothstep(f*.7,f*.7+.42,wa);m*=w;vec3 q=s0.rgb+max(s1.rgb-s0.rgb,-.1)*m*so;q=q*(1.-sn.a)+vec3(.9,.94,1.)*(.6+.42*m*so)*sn.a;'+
  'q*=mix(vec3(.66,.74,.9),vec3(1.),w);c=mix(c,q+him(x)*mix(vec3(.72,.79,.92),vec3(1.),smoothstep(0.,1.05,wa))*(1.-s0.a),hz.x);}\n'+
  'if(hz.y>0.){vec3 q=(d-sn.a*d)*vec3(.4,.49,.74)*s0.a+sn.rgb*vec3(.36,.44,.68)+(b*g*1.02+la*.9)*s0.a*(1.-sn.a*.8)+nacht(x)*(1.-s0.a);c=mix(c,q,hz.y);}}\n'+
  'o=vec4(c,1.)*a;}';

  function Bild(canvas,held){
    var g=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});if(!g)return null;
    // Die Grafikkarte übersetzt die Schattierer nebenher. Erst nachfragen, wenn sie fertig ist, sonst steht die Seite so lange still.
    var P=g.createProgram(),U={},neben=g.getExtension('KHR_parallel_shader_compile');
    [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,held?FSH:FS]].forEach(function(q){var x=g.createShader(q[0]);g.shaderSource(x,q[1]);g.compileShader(x);g.attachShader(P,x)});
    g.bindAttribLocation(P,0,'p');g.linkProgram(P);
    var da=new Promise(function(ja){(function frag(){if(neben&&!g.isContextLost()&&!g.getProgramParameter(P,neben.COMPLETION_STATUS_KHR))return setTimeout(frag,12);var gut=!!g.getProgramParameter(P,g.LINK_STATUS);if(gut)richte();ja(gut)})()});
    function richte(){
      g.useProgram(P);
      ['O','T','C','V','K','Q','S','A','B','M','Z','a','E','D','L','W','R','N','F','hz','sl','ka','kb','h0','h1','h2','so','ti','zr','zt','lt','fo','wa','fe','fw','pf'].forEach(function(n){U[n]=g.getUniformLocation(P,n)});g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.uniform1i(U.T,2);
      if(held)['G0','G1','MA','MB','SN'].forEach(function(n,i){g.uniform1i(g.getUniformLocation(P,n),4+i)});
    }
    var nx=200,ny=124,v=new Float32Array((nx+1)*(ny+1)*2),ix=new Uint16Array(nx*ny*6),i=0,x,y;
    for(y=0;y<=ny;y++)for(x=0;x<=nx;x++){v[i++]=x/nx;v[i++]=y/ny}
    for(i=0,y=0;y<ny;y++)for(x=0;x<nx;x++){var k=y*(nx+1)+x;ix[i++]=k;ix[i++]=k+1;ix[i++]=k+nx+1;ix[i++]=k+1;ix[i++]=k+nx+2;ix[i++]=k+nx+1}
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    if(held){var leer=g.createTexture();g.bindTexture(g.TEXTURE_2D,leer);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));for(i=0;i<5;i++){g.activeTexture(g.TEXTURE4+i);g.bindTexture(g.TEXTURE_2D,leer)}}
    return{g:g,U:U,da:da,n:ix.length,verloren:function(){return g.isContextLost()},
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
  // Bilder einzeln an die Grafikkarte geben, je Bildwechsel eines. Im verdeckten Tab gibt es keinen Bildwechsel, dann geht es nach kurzer Zeit weiter.
  function nacheinander(b,l){var r=[];return l.reduce(function(v,x,i){return v.then(function(){if(!x)return;r[i]=b.textur(x);return new Promise(function(f){var u=setTimeout(f,60);requestAnimationFrame(function(){clearTimeout(u);f()})})})},Promise.resolve()).then(function(){return r})}
  function quelle(i){if(i.loading==='lazy')i.loading='eager';return i.currentSrc?Promise.resolve(i.currentSrc):i.decode().then(function(){return i.currentSrc})}

  /* Kopfbild: Die Lichter gehen an. Tageszeit und Schnee entstehen in derselben Szene:
     Tag = Bild im Schatten + Bild in der Sonne, gemischt über gerenderte Schattenmasken für 24 Sonnenstände. */
  var geholt=false;
  function holeLeben(){if(geholt)return;geholt=true;var x=document.createElement('script');x.src='leben.js'+($('script[src*="welt.js"]').src.match(/\?.*$/)||[''])[0];document.head.appendChild(x)}
  var held=$('.buehne:not(.sub)');
  if(held)(function(){
    var c=$('.b-licht',held),hell=$('.b-hell',held),dunkel=$('.b-dunkel',held),hoch=matchMedia('(max-width: 700px)'),b=null,laedt=null,fertig=false,not;
    var winter=Himmel.winter,ABEND=.755,leiste=$('.b-leiste',held),regler=$('.tageszeit');
    var DAUER=2200; // So lange gehen die Lichter an oder die Sonne auf. Zum Schluss leuchten die zwei Angebote (style.css).
    // Wann welches Licht angeht: Laternen [x, y, Zeit], dann Schild, Schaufenster, Büro, Eingang, Automatisierung, Bibliothek, KI-Check, Schulung, Dach [links, oben, rechts, unten, Zeit]
    var LAMPEN={q:[[.222,.73,.02],[.437,.73,.06],[.5,.73,.1],[.746,.73,.14],[.928,.73,.18]],h:[[.475,.685,.02],[.015,.685,.07],[.992,.685,.12],[.05,.525,.16],[.43,.525,.2]]};
    var ZIMMER={q:[[.255,.63,.413,.692,.2],[.26,.7,.355,.81,.28],[.515,.728,.612,.827,.38],[.617,.728,.722,.827,.44],[.515,.607,.612,.714,.52],[.617,.607,.722,.714,.57],[.515,.493,.612,.597,.65],[.617,.493,.722,.597,.7],[.565,.395,.675,.48,.8]],
      h:[[.065,.632,.428,.668,.2],[.09,.695,.285,.745,.28],[.53,.696,.728,.756,.38],[.735,.696,.94,.756,.44],[.53,.63,.728,.688,.52],[.735,.63,.94,.688,.57],[.53,.563,.728,.622,.65],[.735,.563,.94,.622,.7],[.632,.51,.844,.557,.8]]};
    var naehe=0,anflug=null; // Kamerafahrt auf die Kuppel zu
    function szene(p){return JSON.parse(c.getAttribute(p?'data-hoch':'data-quer'))}
    function ende(){clearTimeout(not);H.classList.remove('abend');H.classList.add('an');b=null;if(c)c.hidden=true;var u=$('.uhr');if(u)u.hidden=true}
    function anfang(){b=c&&Bild(c,true);if(b)return true;ende();return false}
    var B,g,U,Z=0,t0=0,ziel=[0,0],ist=[0,0],laeuft=false,sicht=true;
    var mit=$$('.leben',held),zuvor=0,zaeh=0,traege=0; // Schwache Grafikkarte: weniger Bildpunkte, dann Ruhe
    var zeit=Himmel.wert[Himmel.jetzt],zeitZiel=zeit,zeitV=0,zeitT=0,zug=false,FE=new Float32Array(16),FW=new Float32Array(4);

    function start(){
      var p=hoch.matches,s=szene(p),d=s.lage,z=s.zeit,t=zeitZiel,k=Math.floor(Math.round(klemm(t/.74,0,1)*230)/30),nichts=Promise.resolve();
      // Alles, was das erste Bild zur aktuellen Tageszeit braucht, kommt vor dem ersten Strich
      return Promise.all([quelle(hell).then(lade),quelle(dunkel).then(lade),lade(s.karte),winter?lade(s.schnee):nichts,t!==ABEND?lade(z+'0.avif?v=h1'):nichts,t<.74?lade(z+'1.avif?v=h1'):nichts,t<.74?lade(z+'-s'+k+'.avif?v=h1'):nichts]).then(function(y){return nacheinander(b,y).then(function(q){var x=y.slice(0,3),m=[];if(q[6])m[k]=q[6];return{sn:q[3],g0:q[4],g1:q[5],s:s,t:q.slice(0,3),b0:y[4],b1:y[5],av:x[0].width/x[0].height,v:[-2*d[0],-2*d[1]*(x[0].width>x[0].height?x[0].width/x[0].height:1)],k:d[2],q:[1/d[3]-1/d[4],1/d[4]],pos:[d[5],d[6]],p:p,b:x[0],d:x[1],m:m,tag:null}})});
    }
    /* ---- Tageszeit ---- */
    // [Zeitpunkt, Himmel oben, Mitte, Horizont, Sonnenfarbe]
    var HIM=[[0,[142,164,194],[222,200,188],[250,214,172],[1.1,.88,.68]],[.09,[128,168,200],[192,212,218],[250,228,196],[1.08,.96,.83]],[.24,[104,154,194],[162,198,216],[220,230,230],[1.04,.99,.93]],[.42,[98,150,194],[156,194,214],[216,228,230],[1.04,.99,.94]],[.57,[104,142,182],[184,196,202],[244,216,180],[1.12,.93,.73]],[.67,[70,92,134],[168,154,164],[240,184,142],[1.16,.77,.55]],[.74,[32,46,78],[92,100,134],[222,172,146],[1.06,.66,.5]]];
    function misch(a,b_,u){return a.map(function(x,i){return x+(b_[i]-x)*u})}
    function himmel(t){var i=0;while(i<HIM.length-2&&HIM[i+1][0]<t)i++;var a=HIM[i],e=HIM[i+1],u=klemm((t-a[0])/(e[0]-a[0]),0,1);return[1,2,3,4].map(function(k){return misch(a[k],e[k],u)})}
    function weich(a,e,x){x=klemm((x-a)/(e-a),0,1);return x*x*(3-2*x)}
    function pfad(t){return t<.74?Math.sin(Math.PI*Math.pow(t/.74,.94)):.78*Math.sin(Math.PI*.62*(t-.74)/.26)}
    var NAME=[[.13,'Morgen'],[.34,'Vormittag'],[.44,'Mittag'],[.62,'Nachmittag'],[.84,'Abend'],[2,'Nacht']],ri=regler&&$('input',regler),wort=regler&&$('.zeitwort',regler);
    function tagLaden(){
      var X=B;if(!X||X.tag)return X&&X.tag;var s=X.s,z=s.zeit;regler.classList.add('laedt');
      function nur(da,n){return da?0:lade(z+n+'.avif?v=h1')}
      return X.tag=Promise.all([nur(X.g0,'0'),nur(X.g1,'1'),nur(X.m[4],'-s4')]).then(function(x){if(X!==B)return;if(x[0]){X.g0=b.textur(x[0]);X.b0=x[0]}if(x[1]){X.g1=b.textur(x[1]);X.b1=x[1]}if(x[2])X.m[4]=b.textur(x[2]);regler.classList.remove('laedt');los();
        return [6,2,7,1,3,5,0].reduce(function(v,i){return v.then(function(){return X.m[i]?0: lade(z+'-s'+i+'.avif?v=h1').then(function(q){if(X===B&&b){X.m[i]=b.textur(q);los()}})})},Promise.resolve())}).catch(function(){regler.classList.remove('laedt');X.tag=null});
    }
    function stelleZeit(t,sofort){zeitZiel=klemm(t,0,1);if(sofort||ruhig||!sicht)zeit=zeitZiel;if(!sicht&&B)zeigeZeit();los()}
    function zeigeZeit(){
      ri.value=Math.round((zug?zeitZiel:zeit)*1000);
      var n=NAME.filter(function(x){return zeitZiel<x[0]})[0][1],u=6.5+zeitZiel*17;if(wort.textContent!==n)wort.textContent=n;ri.setAttribute('aria-valuetext',n+', etwa '+Math.floor(u)+' Uhr');
      var tw=B&&B.g0&&B.g1?1-weich(.6,.74,zeit):0,hellT=tw>.86;if(B&&held.hellT!==hellT){held.hellT=hellT;H.classList.toggle('taghell',hellT)}var dm=tw>.02&&!hellT;if(B&&held.dm!==dm){held.dm=dm;H.classList.toggle('daemmer',dm)}
      return tw;
    }
    if(ri){
      ri.addEventListener('pointerdown',function(){zug=true;wecke()});addEventListener('pointerup',function(){if(!zug)return;zug=false;raste()});addEventListener('pointercancel',function(){zug=false});
      ['pointerenter','focus'].forEach(function(e){ri.addEventListener(e,function(){wecke().then(tagLaden)})});
      ri.addEventListener('input',function(){var w=ri.value/1000;zug=zug||!B;zeitZiel=w;wecke().then(function(){tagLaden();stelleZeit(w)})});
      ri.addEventListener('keydown',function(e){var k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-4,PageUp:4,Home:-99,End:99}[e.key];if(!k)return;e.preventDefault();var n=zeitZiel+k*.74/23;wecke().then(function(){tagLaden();stelleZeit(n);if(zeitZiel<.7)raste()})});
      // Nach dem Loslassen gleitet die Sonne an den nächsten gerenderten Stand, dort sind die Schatten gestochen scharf
      var raste=function(){if(zeitZiel<.7){var f=Math.round(zeitZiel/.74*23);stelleZeit(f/23*.74)}else los()};
    }

    function male(jetzt){
      laeuft=false;if(!b)return;if(b.verloren())return ende();
      if(zuvor&&jetzt-zuvor<400){var dt=jetzt-zuvor;zaeh=Math.max(0,zaeh+(dt>40?2:dt>26?1:-.5))}zuvor=jetzt;
      if(zaeh>24){zaeh=0;traege++;ziel=[0,0];H.classList.toggle('sparsam',traege>0)}
      if(!t0)t0=jetzt;var z=ruhig?1:(jetzt-t0)/DAUER;Z=z>=1?1.3:z*1.12;var wa=z>=1?1.4:1.15*(1-Math.pow(1-z,1.6));var f=ruhig?1:.045;
      ist[0]+=(ziel[0]-ist[0])*f;ist[1]+=(ziel[1]-ist[1])*f;
      if(ruhig)zeit=zeitZiel;else if(zeit!==zeitZiel){ // Feder ohne Überschwingen: Der Tag läuft weich an und kommt weich zur Ruhe
        var zd=zeitT?Math.min(.05,(jetzt-zeitT)/1000):.016,zk=zug?15:3.8;zeitV+=(zk*zk*(zeitZiel-zeit)-2*zk*zeitV)*zd;zeit+=zeitV*zd;if(Math.abs(zeitZiel-zeit)<.0005&&Math.abs(zeitV)<.004){zeit=zeitZiel;zeitV=0}zeitT=zeit===zeitZiel?0:jetzt}
      b.groesse(B.av,B.pos[0],B.pos[1],traege?traege>1?800:1200:2400);var s=b.s,o=b.o;
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      if(anflug){var af=klemm((jetzt-anflug[0])/anflug[1],0,1);naehe=anflug[2]*af*af*(1.9-.9*af)}
      var ku=B.s.kuppel;g.uniform2f(U.fo,ku[0]/100,1-ku[1]/100);var la=B.p?'h':'q';g.uniform3fv(U.lt,LAMPEN[la].flat());g.uniform4fv(U.fe,FE);g.uniform1fv(U.fw,FW);g.uniform2f(U.pf,B.p?.775:.851,B.p?1.4:1);if(Z<1.29){g.uniform4fv(U.zr,ZIMMER[la].map(function(r){return r.slice(0,4)}).flat());g.uniform1fv(U.zt,ZIMMER[la].map(function(r){return r[4]}))}
      g.uniform3f(U.C,ist[0],ist[1],naehe);g.uniform2f(U.V,B.v[0],B.v[1]);var kx=B.av>1?B.k/18:B.k/18/B.av;g.uniform2f(U.K,kx,kx*B.av);g.uniform2f(U.Q,B.q[0],B.q[1]);
      g.uniform2f(U.S,s[0]*1.012,s[1]*1.012);g.uniform2f(U.O,o[0],o[1]);
      var mv=(-2.15*ist[0]).toFixed(3)+'% '+(2.15*B.av*ist[1]).toFixed(3)+'%';if(mv!==mit.v){mit.v=mv;mit.forEach(function(e){e.style.translate=mv})} // Der Rauch geht mit dem Haus mit
      g.uniform1f(U.M,1);g.uniform1f(U.Z,Z);g.uniform1f(U.wa,wa);g.uniform1f(U.a,1);g.uniform2f(U.R,B.av>1?B.av:1,B.av>1?1:1/B.av);
      // Tageszeit
      var tw=ri?zeigeZeit():0,nw=B.g0?weich(.79,.95,zeit):0,hi=himmel(zeit),fm=klemm(zeit/.74,0,1)*23,m0=Math.floor(fm),m1=Math.min(23,m0+1);
      function maske(n){var k=Math.floor(n/3);if(B.m[k])return[k,n%3];for(var q=1;q<8;q++){if(B.m[k-q])return[k-q,2];if(B.m[k+q])return[k+q,0]}return[4,1]}
      if(tw>0){var A=maske(m0),E=maske(m1),K=[[1,0,0],[0,1,0],[0,0,1]];b.an(6,B.m[A[0]]);b.an(7,B.m[E[0]]);g.uniform3fv(U.ka,K[A[1]]);g.uniform3fv(U.kb,K[E[1]])}
      if(B.g0){b.an(4,B.g0);b.an(5,B.g1)}
      g.uniform4f(U.hz,tw,nw,fm-m0,B.sn?1:0);hi.slice(0,3).forEach(function(q,i){g.uniform3f(U['h'+i],q[0]/255,q[1]/255,q[2]/255)});g.uniform3fv(U.so,hi[3]);
      var gs=gestirn();g.uniform4f(U.sl,gs[0],gs[1],weich(0,.05,zeit)*(1-weich(.7,.735,zeit))*weich(.1,.75,wa),weich(.775,.84,zeit));g.uniform1f(U.ti,zeit*3);
      if(B.sn)b.an(8,B.sn);
      b.an(0,B.t[0]);b.an(1,B.t[1]);b.an(2,B.t[2]);b.zeichne();
      if(z<1||(anflug&&jetzt-anflug[0]<anflug[1])||zeit!==zeitZiel||Math.abs(ziel[0]-ist[0])+Math.abs(ziel[1]-ist[1])>.004)los();else zuvor=0;
    }
    // Sonne und Mond ziehen im freien Himmel zwischen Überschrift und Turm ihren Bogen, hinter den Häusern
    function gestirn(){var q=B.p,m=q?weich(.775,.84,zeit):0,x=q?.1+zeit*.8+.08*m:innerWidth<innerHeight*1.05?.72+zeit*.12:.5+zeit*.27,y=q?.605+.05*pfad(zeit)-.055*m:.69+.15*pfad(zeit);return[((x*2-1-b.o[0])/b.s[0]+1)/2,((y*2-1-b.o[1])/b.s[1]+1)/2]}
    function los(){if(!laeuft&&sicht&&B&&b){laeuft=true;requestAnimationFrame(male)}}
    function ort(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;return[((x*2-1-b.o[0])/b.s[0]+1)/2,((y*2-1-b.o[1])/b.s[1]+1)/2,x,y]}

    // Wer Bewegung reduziert hat, sieht das Standbild. Erst wenn er selbst etwas verstellt, wird die Szene lebendig, ohne Eigenbewegung.
    function wecke(){
      if(laedt)return laedt;if(!anfang())return laedt=Promise.resolve();g=b.g;U=b.U;b.s=[1,1];b.o=[0,0];
      var st=start();st.catch(function(){});
      return laedt=b.da.then(function(gut){if(!gut){fertig=true;ende()}return st}).then(function(x){return b&&!ruhig&&held.vorab?held.vorab().then(function(){return x}):x}).then(function(x){if(!b||(fertig&&!ruhig))return;fertig=true;clearTimeout(not);B=x;H.classList.add(ruhig?'wach':'faengt-an');los();
        new IntersectionObserver(function(e){sicht=e[0].isIntersecting;stand();los()}).observe(held);
        addEventListener('resize',function(){if(!b)return;if(hoch.matches!==B.p){var alt=B;start().then(function(n){alt.t.concat(alt.m,[alt.g0,alt.g1,alt.sn]).forEach(function(t){t&&g.deleteTexture(t)});B=n;if(stadt.neu)stadt.neu();los()})}else los()});
        if(!ruhig)beginne()});
    }
    function beginne(){
      knopf();
      setTimeout(function(){H.classList.add('an')},1500);setTimeout(leben,1700);
      if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        held.addEventListener('pointermove',function(e){if(traege)return;var q=ort(e);ziel=[(q[2]-.5)*.44,(q[3]-.5)*.18];los()},{passive:true});
        held.addEventListener('pointerleave',function(){ziel=[0,0];los()})}
      held.addEventListener('click',function(e){if(e.target.closest('a,button,input,label'))return;var q=ort(e);if(!kuppel(q))tippt(q)});
    }
    held.anflug=function(ms){if(!b||!B||traege)return;anflug=[performance.now(),ms,B.p?8:6];los()};held.zurueck=function(){anflug=null;naehe=0;los()};
    function kuppel(q){var k=B.s.kuppel;if(Math.pow((q[0]*100-k[0])/k[2],2)+Math.pow(((1-q[1])*100-k[1])/k[3],2)>1)return false;var a=$('.k-auf',held);if(a)a.click();return true}

    /* Leben in der Stadt: Rauch, Schnee, Passanten, Fenster und kleine Gesten der Figuren stehen in leben.js. Das wird erst geholt,
       wenn die Lichter an sind, und bekommt hier Zugang zur Szene. */
    var halt=false,stadt=held.stadt={winter:winter,FE:FE,FW:FW,LAMPEN:LAMPEN,lebt:lebt,los:los,ist:ist,traege:function(){return traege},szene:function(){return B},zeit:function(){return zeit},
      schreibe:function(t,x,y,bild){if(!b||b.verloren())return;b.an(0,t);g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,bild)}};
    function lebt(){return sicht&&!halt&&!document.hidden}
    function stand(){held.classList.toggle('lebt',sicht&&!halt)}
    // Wer Ruhe möchte, hält die kleinen Bewegungen an. Die Wahl gilt nur für diesen Besuch und wird nicht gespeichert.
    function knopf(){var k=document.createElement('button');k.type='button';k.className='halt';k.innerHTML='<i aria-hidden="true"></i>';
      function t(){k.setAttribute('aria-label',halt?'Bewegungen fortsetzen':'Bewegungen anhalten');k.title=k.getAttribute('aria-label');H.classList.toggle('still',halt)}
      k.addEventListener('click',function(){halt=!halt;t();stand();document.dispatchEvent(new Event('ruhe'))});t();leiste.appendChild(k)}
    function tippt(q){if(stadt.tippt)stadt.tippt(q)}
    function leben(){stand();holeLeben()}

    if(ri)zeigeZeit();
    if(ruhig)H.classList.add('an');else{not=setTimeout(function(){if(!fertig){fertig=true;ende()}},4500);wecke().catch(function(){if(!fertig){fertig=true;ende()}})}
  })();
  else{H.classList.add('an');if(!ruhig&&$('.post'))addEventListener('load',function(){setTimeout(holeLeben,600)})}

  /* Kamerafahrt durch die Gasse bis vor das Firmenhaus. Zwischen den gerenderten Standorten rechnet die Grafikkarte die Bewegung aus den Tiefenkarten. */
  var fahrt=$('.fahrt');
  if(fahrt&&!ruhig)(function(){
    var c=$('.f-licht',fahrt),b,g,U;if(!c)return;
    var klebt=$('.f-klebt',fahrt),titel=$('.f-titel',fahrt),ui=$('.haus-ui',fahrt),hoch=matchMedia('(max-aspect-ratio: 4/5)'),W=JSON.parse(c.dataset.weg),S=[],p=0,z=0,laeuft=false,sicht=false,geladen=false,bereit=false,av=1.6,ruhe=0,gescrollt=0;
    fahrt.classList.add('faehrt');
    // Die zweite Zeichenfläche entsteht nach der ersten, solange das Kopfbild noch stillsteht (höchstens 0,6 s), oder wenn jemand in die Nähe scrollt.
    function weg(){fahrt.classList.remove('faehrt');c.remove()}
    function bau(){if(b!==undefined)return b;b=Bild(c);if(!b){weg();return b}g=b.g;U=b.U;b.da.then(function(gut){if(gut){bereit=true;los()}else weg()});return b}
    if(!held||!H.classList.contains('abend')){if(!bau())return} // Kopfbild ohne WebGL: gleich klären, ob es hier geht
    else held.vorab=function(){return Promise.race([bau()&&b.da,new Promise(function(f){setTimeout(f,600)})])};
    function laden(){
      if(geladen||!bau())return;geladen=true;var art=hoch.matches?'p':'';S=[];
      var folge=[0,W.length-1];for(var i=1;i<W.length-1;i++)folge.push(i);
      folge.reduce(function(v,i){return v.then(function(){return Promise.all([lade(c.dataset.pfad+art+i+'.avif?v=h1'),lade(c.dataset.pfad+art+i+'-t.avif?v=h1')]).then(function(x){if((hoch.matches?'p':'')!==art)return;av=x[0].width/x[0].height;S[i]=x.map(b.textur);H.classList.add('fahrt-da');los()})})},Promise.resolve()).catch(function(){})
    }
    function lage(){var w=$('.f-weg',fahrt).offsetHeight;return klemm(-fahrt.getBoundingClientRect().top/(w*(innerWidth>900?.72:.78)),0,1)}
    function male(){
      laeuft=false;if(b.verloren())return weg();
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
    function los(){if(!laeuft&&sicht&&bereit){laeuft=true;requestAnimationFrame(male)}}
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
      i.onload=function(){i.onload=null;if(nr!==p.spielt)return URL.revokeObjectURL(u);p.appendChild(w);if(alt)alt.remove();setTimeout(function(){w.classList.add('aus');setTimeout(function(){w.remove();URL.revokeObjectURL(u)},400)},+p.getAttribute('data-dauer')||2900)};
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
  if(bewegt&&'IntersectionObserver'in window){var bio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){bio.unobserve(e.target);film(e.target)}})},{threshold:.65});$$('.band>picture[data-film],.raeume picture[data-film],.sub .s-bild[data-film]').forEach(function(p){bio.observe(p)});
    if(matchMedia('(hover: hover) and (pointer: fine)').matches)$$('.raeume li').forEach(function(l){var p=$('picture[data-film]',l);l.addEventListener('pointerenter',function(){if(p.spielt&&!$('.film',p))film(p)})});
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

  // Planetarium: Erst beim Betreten wird geladen. Aus dem Kopfbild fährt die Kamera auf die Kuppel zu.
  (function(){
    var tor=$('.k-auf'),b1=$('.k-test'),b2=$('.k-auf2'),lauf;if(!b1||!window.HTMLDialogElement)return;$('.st-auf').hidden=false;
    // Zuerst nur das kleine Skript und die Schattierer, die Bilder erst bei echtem Interesse
    var voll=false;function hol(alles){if(alles&&!voll){voll=true;if(window.Kuppel)Kuppel.warm(true)}return window.Kuppel?Promise.resolve():lauf||(lauf=new Promise(function(j,n){var x=document.createElement('script');x.src='kuppel.js'+($('script[src*="welt.js"]').src.match(/\?.*$/)||[''])[0];x.onload=function(){j();setTimeout(function(){Kuppel.warm(voll)},0)};x.onerror=function(){lauf=0;n()};document.head.appendChild(x)}))}
    var DAUER=1350;function klemm(x,a,b){return x<a?a:x>b?b:x}
    function rein(e,test,von){
      e.preventDefault();var held=$('.buehne'),stern=von!==tor&&$('.stern-bild'),bild=bewegt&&(stern||$('.b-bild',held)),fahrt=Promise.resolve(),an=[];
      if(bild&&bild.animate){
        var r=bild.getBoundingClientRect(),st=r,ku=[50,innerWidth>900?75:77],vorn='';
        if(stern)vorn='translateX(-50%) ';else{ku=JSON.parse($('.b-licht').getAttribute(matchMedia('(max-width: 700px)').matches?'data-hoch':'data-quer')).kuppel;st=$('.b-stand',bild).getBoundingClientRect();held.anflug&&held.anflug(DAUER)}
        var x=st.left-r.left+st.width*ku[0]/100,y=st.top-r.top+st.height*(ku[1]-1)/100;
        // Dunkle Blende: Die Streben der Kuppel ziehen am Blick vorbei. Läuft auf dem Compositor weiter, auch während das Planetarium lädt.
        // Das Netz wird einmal in ein Bild gezeichnet und dreifach verwendet, das hält die Grafikkarte frei.
        var vor=el('div','k-blende'),netz=el('div'),vorlage=0;vor.appendChild(netz);document.body.appendChild(vor);bild.style.transformOrigin=x+'px '+y+'px';
        [0,1,2].forEach(function(i){var v=el('canvas'),k=v.getContext('2d',{willReadFrequently:true}),q,w;v.width=v.height=1000;
          if(vorlage)k.drawImage(vorlage,0,0);else{k.translate(500,500);k.strokeStyle='#8fa9a2';k.lineWidth=2.8;k.beginPath();for(q=0;q<20;q++){w=q*Math.PI/10;k.moveTo(45*Math.cos(w),45*Math.sin(w));k.lineTo(496*Math.cos(w),496*Math.sin(w))}[45,105,190,310,480].forEach(function(r){k.moveTo(r,0);k.arc(0,0,r,0,6.2832)});k.stroke();vorlage=v}
          netz.appendChild(v);
          v.animate([{transform:'scale('+[1,.48,.2][i]+') rotate('+(i*13-10)+'deg)',opacity:[.75,.5,0][i]},{opacity:[.75,.5,.5][i],offset:.8},{transform:'scale('+[6.4,4.4,3][i]+') rotate('+(i*13+14)+'deg)',opacity:[.2,.4,.5][i]}],{duration:2700,delay:560,easing:'cubic-bezier(.4,.1,.7,.7)',fill:'both'})});
        // Gleichmäßiger Flug auf die Kuppel zu: Sie rückt in die Mitte und wächst wie beim echten Näherkommen. Der Bildrand bleibt dabei immer außerhalb.
        var B=[],N_=[],V=[],cx=innerWidth/2,cy=innerHeight*.5,X=x+r.left,Y=y+r.top;
        for(var q=0;q<=24;q++){var u=q/24,e_=u*u*(1.9-.9*u),s_=1/(1-.875*e_),m=u*u*(3-2*u),px=X+(cx-X)*m,py=Y+(cy-Y)*m;
          if(!stern){px=Math.min(px,r.left+x*s_);px=Math.max(px,r.right-(r.width-x)*s_);}py=Math.max(py,r.bottom-(r.height-y)*s_);
          B.push({transform:vorn+'translate('+(px-X).toFixed(1)+'px,'+(py-Y).toFixed(1)+'px) scale('+s_.toFixed(3)+')'});N_.push({transform:'translate('+(px-cx).toFixed(1)+'px,'+(py-innerHeight/2).toFixed(1)+'px)'});V.push({opacity:klemm((u-.62)/.32,0,1)})}
        an=[bild.animate(B,{duration:DAUER,fill:'forwards'}),netz.animate(N_,{duration:DAUER,fill:'both'})];
        $$(stern?'.st-in>*':'.b-text>*,.b-leiste,.wege').forEach(function(t){an.push(t.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}))});
an.push(vor.animate(V,{duration:DAUER,fill:'forwards'}));fahrt=an[0].finished.catch(function(){});
      }
      Promise.all([hol(true),fahrt]).then(function(){return Kuppel.auf({test:test,von:von,flug:!!bild})},function(){location.hash='#selbsttest'}).then(function(){setTimeout(function(){an.forEach(function(a){a.cancel()});bild&&(bild.style.transformOrigin='');held.zurueck&&held.zurueck();var v=$('.k-blende');if(v)v.remove()},bild?620:0)});
    }
    if(tor)tor.addEventListener('click',function(e){rein(e,false,tor)});
    b1.addEventListener('click',function(e){rein(e,true,b1)});b2.addEventListener('click',function(e){rein(e,false,b2)});
    if('IntersectionObserver'in window&&bewegt){var na=new IntersectionObserver(function(e){if(e[0].isIntersecting){na.disconnect();hol(true).catch(function(){})}},{rootMargin:'30% 0px'});na.observe($('.st-auf'))}
    [tor,b1,b2].forEach(function(b){b&&['pointerenter','pointerdown','focus'].forEach(function(n){b.addEventListener(n,function(){hol(true).catch(function(){})},{once:true})})});
    if(tor&&bewegt){var gerollt=0;addEventListener('scroll',function(){gerollt=performance.now()},{passive:true});setTimeout(function warte(){if(window.Kuppel||lauf)return;if(document.hidden||performance.now()-gerollt<900)return setTimeout(warte,900);(window.requestIdleCallback||setTimeout)(function(){hol().catch(function(){})})},5600)}
  })();


  // Zeitrechner (KI-Seite): nur eigene Eingaben, keine Einsparversprechen
  var re=$('details#rechner');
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

  // Übersicht und „So arbeiten wir“: Die Zimmer beginnen dunkel, das Licht geht nacheinander an, sobald sie im Bild sind
  if(bewegt&&'IntersectionObserver'in window)$$('.h-reihe,.raeume').forEach(function(g){
    if(g.getBoundingClientRect().top<innerHeight*.8)return;g.classList.add('dunkel');
    var io=new IntersectionObserver(function(es){es.filter(function(e){return e.isIntersecting}).forEach(function(e,i){io.unobserve(e.target);e.target.style.setProperty('--nach',(i*(g.matches('.raeume')?.16:.07)).toFixed(2)+'s');e.target.classList.add('hell-an')})},{rootMargin:'0px 0px -18%',threshold:.25});
    $$('li',g).forEach(function(e){io.observe(e)})});

  // Kontaktleiste auf dem Handy: erscheint nach dem Kopfbild, macht am Formular Platz
  var l=$('.leiste'),oben=$('#top')||$('#oben'),unten=$('#kontakt'),chat;
  if(l&&oben&&unten&&'IntersectionObserver'in window){var z={o:true,u:false},io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===unten)z.u=e.isIntersecting||e.boundingClientRect.top<0;else z.o=e.isIntersecting});var da=!z.o&&!z.u;l.classList.toggle('da',da);if(chat)chat.toggleAttribute('data-leiste',da)});io.observe(oben);io.observe(unten)}
  // Chat-Knopf: gleiche Farbe wie die Seite, auf dem Handy fester Platz in der Kontaktleiste, am Computer unterhalb des Kopfbilds nur das Symbol im freien Seitenrand. Das Chatfenster selbst bleibt, wie es ist.
  addEventListener('DOMContentLoaded',function(){
    chat=$('[data-jenaisystems]');if(!chat||!chat.shadowRoot||!l)return;l.classList.add('mit-chat');chat.toggleAttribute('data-leiste',l.classList.contains('da'));if(oben&&'IntersectionObserver'in window)new IntersectionObserver(function(es){chat.toggleAttribute('data-rand',!es[es.length-1].isIntersecting)},{rootMargin:'-88% 0px 0px 0px'}).observe(oben);
    try{var f=new CSSStyleSheet();f.replaceSync(':host([data-theme="night"]) :is(.fab,.btn,.send){background:#e9b872;color:#241a0a}:host([data-theme="night"]) .av{background:rgba(233,184,114,.2);color:#e9b872}.fab{-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.23,1,.32,1),background-color .16s!important}.fab:active{transform:scale(.95)!important;background:#f2cf98!important}'+
      '@media (max-width:900px){textarea{font-size:16px}:host([data-compact]) .fab{box-shadow:none!important;opacity:1!important}:host([data-compact]:not([data-leiste])) .fab{visibility:hidden;transform:translateY(90px)!important;transition:transform .28s cubic-bezier(.23,1,.32,1),visibility 0s .28s!important}:host([data-compact][data-leiste]) .fab{transition:transform .36s cubic-bezier(.23,1,.32,1)!important}.wrap{right:12px;bottom:calc(9px + env(safe-area-inset-bottom,0px))}}@media (min-width:901px){:host([data-rand]) .fab{width:44px;height:44px;padding:0;justify-content:center;margin-right:calc((min(72px,5vw) - 44px)/2 - 20px)}:host([data-rand]) .fl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}@media (prefers-reduced-motion:reduce){.fab{transition:none!important}}');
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
