  /* Kopfbild: Die Lichter gehen an. Tageszeit und Schnee entstehen in derselben Szene:
     Tag = Bild im Schatten + Bild in der Sonne, gemischt über gerenderte Schattenmasken für 24 Sonnenstände. */
  var held=$('.buehne:not(.sub)');
  if(held)(function(){
    var c=$('.b-licht',held),hell=$('.b-hell',held),dunkel=$('.b-dunkel',held),hoch=matchMedia('(max-width: 700px)'),b=null,laedt=null,fertig=false,not;
    var winter=[11,0,1].indexOf(new Date().getMonth())>=0,ABEND=.755,leiste=$('.b-leiste',held),regler=$('.tageszeit',held);
    // Wann welches Licht angeht: Laternen [x, y, Zeit], dann Schild, Schaufenster, Büro, Eingang, Automatisierung, Bibliothek, KI-Check, Schulung, Dach [links, oben, rechts, unten, Zeit]
    var LAMPEN={q:[[.222,.73,.02],[.437,.73,.06],[.5,.73,.1],[.746,.73,.14],[.928,.73,.18]],h:[[.475,.685,.02],[.015,.685,.07],[.992,.685,.12],[.05,.525,.16],[.43,.525,.2]]};
    var ZIMMER={q:[[.255,.63,.413,.692,.2],[.26,.7,.355,.81,.28],[.515,.728,.612,.827,.38],[.617,.728,.722,.827,.44],[.515,.607,.612,.714,.52],[.617,.607,.722,.714,.57],[.515,.493,.612,.597,.65],[.617,.493,.722,.597,.7],[.565,.395,.675,.48,.8]],
      h:[[.065,.632,.428,.668,.2],[.09,.695,.285,.745,.28],[.53,.696,.728,.756,.38],[.735,.696,.94,.756,.44],[.53,.63,.728,.688,.52],[.735,.63,.94,.688,.57],[.53,.563,.728,.622,.65],[.735,.563,.94,.622,.7],[.632,.51,.844,.557,.8]]};
    var naehe=0,anflug=null; // Kamerafahrt auf die Kuppel zu
    function szene(p){return JSON.parse(c.getAttribute(p?'data-hoch':'data-quer'))}
    function ende(){clearTimeout(not);H.classList.remove('abend','taghell','daemmer');H.classList.add('an');b=null;if(c)c.hidden=true;if(regler)regler.hidden=true}
    function anfang(){b=c&&Bild(c,true);if(b)return true;ende();return false}
    var B,g,U,Z=0,t0=0,ziel=[0,0],ist=[0,0],laeuft=false,sicht=true;
    var mit=$$('.leben',held),zuvor=0,zaeh=0,traege=0; // Schwache Grafikkarte: weniger Bildpunkte, dann Ruhe
    var zeit=ABEND,zeitZiel=ABEND,schnee=0,zug=false;

    function start(){
      var p=hoch.matches,s=szene(p),d=s.lage;
      return Promise.all([quelle(hell).then(lade),quelle(dunkel).then(lade),lade(s.karte)]).then(function(x){return{s:s,t:x.map(b.textur),av:x[0].width/x[0].height,v:[-2*d[0],-2*d[1]*(x[0].width>x[0].height?x[0].width/x[0].height:1)],k:d[2],q:[1/d[3]-1/d[4],1/d[4]],pos:[d[5],d[6]],p:p,b:x[0],m:[],tag:null}});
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
      return X.tag=Promise.all([lade(z+'0.avif'),lade(z+'1.avif'),lade(z+'-s4.avif')]).then(function(x){if(X!==B)return;X.g0=b.textur(x[0]);X.g1=b.textur(x[1]);X.m[4]=b.textur(x[2]);regler.classList.remove('laedt');los();
        return [6,2,7,1,3,5,0].reduce(function(v,i){return v.then(function(){return lade(z+'-s'+i+'.avif').then(function(q){if(X===B&&b){X.m[i]=b.textur(q);los()}})})},Promise.resolve())}).catch(function(){regler.classList.remove('laedt');X.tag=null});
    }
    function stelleZeit(t,sofort){zeitZiel=klemm(t,0,1);if(sofort||ruhig||!sicht)zeit=zeitZiel;if(!sicht&&B)zeigeZeit();los()}
    function zeigeZeit(){
      ri.value=Math.round((zug?zeitZiel:zeit)*1000);
      var n=NAME.filter(function(x){return zeitZiel<x[0]})[0][1],u=6.5+zeitZiel*17;if(wort.textContent!==n)wort.textContent=n;ri.setAttribute('aria-valuetext',n+', etwa '+Math.floor(u)+' Uhr');
      var tw=B&&B.g0?1-weich(.6,.74,zeit):0,hellT=tw>.86;if(held.hellT!==hellT){held.hellT=hellT;H.classList.toggle('taghell',hellT)}var dm=tw>.02&&!hellT;if(held.dm!==dm){held.dm=dm;H.classList.toggle('daemmer',dm)}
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
      if(!t0)t0=jetzt;var z=ruhig?1:(jetzt-t0)/3800;Z=z>=1?1.3:z*1.12;var f=ruhig?1:.045;
      ist[0]+=(ziel[0]-ist[0])*f;ist[1]+=(ziel[1]-ist[1])*f;
      zeit+=(zeitZiel-zeit)*(ruhig?1:zug?.3:.09);if(Math.abs(zeitZiel-zeit)<.0006)zeit=zeitZiel;
      var sn=B.sn?1:0;schnee+=(sn-schnee)*(ruhig?1:.03);if(Math.abs(sn-schnee)<.01)schnee=sn;
      b.groesse(B.av,B.pos[0],B.pos[1],traege?traege>1?800:1200:2400);var s=b.s,o=b.o;
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      if(anflug){var af=klemm((jetzt-anflug[0])/anflug[1],0,1);naehe=anflug[2]*af*af*(1.9-.9*af)}
      var ku=B.s.kuppel;g.uniform2f(U.fo,ku[0]/100,1-ku[1]/100);var la=B.p?'h':'q';if(Z<1.29){g.uniform3fv(U.lt,LAMPEN[la].flat());g.uniform4fv(U.zr,ZIMMER[la].map(function(r){return r.slice(0,4)}).flat());g.uniform1fv(U.zt,ZIMMER[la].map(function(r){return r[4]}))}
      g.uniform3f(U.C,ist[0],ist[1],naehe);g.uniform2f(U.V,B.v[0],B.v[1]);var kx=B.av>1?B.k/18:B.k/18/B.av;g.uniform2f(U.K,kx,kx*B.av);g.uniform2f(U.Q,B.q[0],B.q[1]);
      g.uniform2f(U.S,s[0]*1.012,s[1]*1.012);g.uniform2f(U.O,o[0],o[1]);
      var mv=(-2.15*ist[0]).toFixed(3)+'% '+(2.15*B.av*ist[1]).toFixed(3)+'%';if(mv!==mit.v){mit.v=mv;mit.forEach(function(e){e.style.translate=mv})} // Der Rauch geht mit dem Haus mit
      g.uniform1f(U.M,1);g.uniform1f(U.Z,Z);g.uniform1f(U.a,1);g.uniform2f(U.R,B.av>1?B.av:1,B.av>1?1:1/B.av);
      // Tageszeit
      var tw=ri?zeigeZeit():0,nw=B.g0?weich(.79,.95,zeit):0,hi=himmel(zeit),fm=klemm(zeit/.74,0,1)*23,m0=Math.floor(fm),m1=Math.min(23,m0+1);
      function maske(n){var k=Math.floor(n/3);if(B.m[k])return[k,n%3];for(var q=1;q<8;q++){if(B.m[k-q])return[k-q,2];if(B.m[k+q])return[k+q,0]}return[4,1]}
      if(tw>0){var A=maske(m0),E=maske(m1),K=[[1,0,0],[0,1,0],[0,0,1]];b.an(6,B.m[A[0]]);b.an(7,B.m[E[0]]);g.uniform3fv(U.ka,K[A[1]]);g.uniform3fv(U.kb,K[E[1]])}
      if(B.g0){b.an(4,B.g0);b.an(5,B.g1)}
      g.uniform4f(U.hz,tw,nw,fm-m0,schnee);hi.slice(0,3).forEach(function(q,i){g.uniform3f(U['h'+i],q[0]/255,q[1]/255,q[2]/255)});g.uniform3fv(U.so,hi[3]);
      var gs=gestirn();g.uniform4f(U.sl,gs[0],gs[1],weich(0,.05,zeit)*(1-weich(.7,.735,zeit)),weich(.775,.84,zeit));g.uniform1f(U.ti,zeit*3);
      if(B.sn)b.an(8,B.sn);
      b.an(0,B.t[0]);b.an(1,B.t[1]);b.an(2,B.t[2]);b.zeichne();
      if(z<1||(anflug&&jetzt-anflug[0]<anflug[1])||zeit!==zeitZiel||schnee!==sn||Math.abs(ziel[0]-ist[0])+Math.abs(ziel[1]-ist[1])>.004)los();else zuvor=0;
    }
    // Sonne und Mond ziehen im freien Himmel zwischen Überschrift und Turm ihren Bogen, hinter den Häusern
    function gestirn(){var q=B.p,x=q?.1+zeit*.8:innerWidth<innerHeight*1.05?.72+zeit*.12:.5+zeit*.27,y=q?.605+.05*pfad(zeit):.69+.15*pfad(zeit);return[((x*2-1-b.o[0])/b.s[0]+1)/2,((y*2-1-b.o[1])/b.s[1]+1)/2]}
    function los(){if(!laeuft&&sicht&&B&&b){laeuft=true;requestAnimationFrame(male)}}
    function ort(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;return[((x*2-1-b.o[0])/b.s[0]+1)/2,((y*2-1-b.o[1])/b.s[1]+1)/2,x,y]}

    // Wer Bewegung reduziert hat, sieht das Standbild. Erst wenn er selbst etwas verstellt, wird die Szene lebendig, ohne Eigenbewegung.
    function wecke(){
      if(laedt)return laedt;if(!anfang())return laedt=Promise.resolve();g=b.g;U=b.U;b.s=[1,1];b.o=[0,0];
      return laedt=start().then(function(x){if(!b||(fertig&&!ruhig))return;fertig=true;clearTimeout(not);B=x;H.classList.add(ruhig?'wach':'faengt-an');los();
        new IntersectionObserver(function(e){sicht=e[0].isIntersecting;stand();los()}).observe(held);
        addEventListener('resize',function(){if(!b)return;if(hoch.matches!==B.p){var alt=B;start().then(function(n){alt.t.concat(alt.m,[alt.g0,alt.g1,alt.sn]).forEach(function(t){t&&g.deleteTexture(t)});B=n;figuren();if(winter)schneeLaden();if(zeitZiel!==ABEND)tagLaden();los()})}else los()});
        if(winter)setTimeout(schneeLaden,ruhig?0:350);if(!ruhig)beginne()});
    }
    function schneeLaden(){var X=B;lade(X.s.schnee).then(function(q){if(X===B&&b){X.sn=b.textur(q);los()}}).catch(function(){})}
    // Leiser Schneefall auf einer eigenen kleinen Zeichenfläche. Pausenknopf, Notbremse und verdeckte Seite halten ihn an.
    function flocken(){
      var e=document.createElement('canvas'),x=e.getContext('2d'),F=[],w,h,z=0,an=false;e.className='flocken';$('.b-bild',held).appendChild(e);
      function mass(){var r=e.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);w=e.width=Math.round(r.width*d);h=e.height=Math.round(r.height*d);x.fillStyle='#fff';if(F.length)return;for(var i=0,n=innerWidth<700?22:36;i<n;i++){var t=Math.random();F.push([Math.random(),Math.random(),(.8+1.7*t*t)*d,.02+.03*t,Math.random()*6.3,.3+.5*t])}}
      function bild(j){if(!lebt()||traege){an=false;if(traege)e.remove();return}var dt=Math.min(.05,(j-z)/1000);z=j;x.clearRect(0,0,w,h);
        F.forEach(function(f){f[1]+=f[3]*dt;f[0]+=Math.sin(j/2600+f[4])*.00025+.00004;if(f[1]>1.02){f[1]=-.02;f[0]=Math.random()}if(f[0]>1.01)f[0]=-.01;x.globalAlpha=f[5]*Math.min(1,(1.0-f[1])*5);x.beginPath();x.arc(f[0]*w,f[1]*h,f[2],0,6.3);x.fill()});requestAnimationFrame(bild)}
      flocken.los=function(){if(!an&&!traege&&lebt()){an=true;z=performance.now();requestAnimationFrame(bild)}};mass();addEventListener('resize',mass);flocken.los();
    }
    function beginne(){
      knopf();
      if(winter)setTimeout(flocken,2600);
      setTimeout(function(){H.classList.add('an')},1500);setTimeout(leben,4200);
      if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        held.addEventListener('pointermove',function(e){if(traege)return;var q=ort(e);ziel=[(q[2]-.5)*.34,(q[3]-.5)*.14];los()},{passive:true});
        held.addEventListener('pointerleave',function(){ziel=[0,0];los()})}
      held.addEventListener('click',function(e){if(e.target.closest('a,button,input,label'))return;var q=ort(e);if(!kuppel(q))tippt(q)});
    }
    held.anflug=function(ms){if(!b||!B||traege)return;anflug=[performance.now(),ms,B.p?8:6];los()};held.zurueck=function(){anflug=null;naehe=0;los()};
    function kuppel(q){var k=B.s.kuppel;if(Math.pow((q[0]*100-k[0])/k[2],2)+Math.pow(((1-q[1])*100-k[1])/k[3],2)>1)return false;var a=$('.k-auf',held);if(a)a.click();return true}

    /* Leben in der Stadt: Die Figur winkt ab und zu, die Katze blinzelt, der Schornstein raucht.
       Winken und Katze sind kleine gerenderte Ausschnitte, die in die Bildtextur geschrieben werden. */
    var T,Q,jetztBild={f:0,k:0},c2=document.createElement('canvas'),x2=c2.getContext('2d'),lauf={},halt=false;
    function lebt(){return sicht&&!halt&&!document.hidden}
    function stand(){if(flocken.los)flocken.los();held.classList.toggle('lebt',sicht&&!halt)}
    // Wer Ruhe möchte, hält die kleinen Bewegungen an. Die Wahl gilt nur für diesen Besuch und wird nicht gespeichert.
    function knopf(){var k=document.createElement('button');k.type='button';k.className='halt';k.innerHTML='<i aria-hidden="true"></i>';
      function t(){k.setAttribute('aria-label',halt?'Bewegungen fortsetzen':'Bewegungen anhalten');k.title=k.getAttribute('aria-label');H.classList.toggle('still',halt)}
      k.addEventListener('click',function(){halt=!halt;t();stand()});t();leiste.appendChild(k)}
    function figuren(){Q=null;jetztBild={f:0,k:0};var d=B.s.teile;if(!d)return Promise.resolve();return lade(d.s).then(function(b){T=b;Q=d}).catch(function(){})}
    function zeig(t,i){
      if(!Q||jetztBild[t]===i||b.verloren())return;jetztBild[t]=i;
      var l=Q[t],W=B.b.width,Hh=B.b.height,X=Math.round(l[0]*W/100),Y=Math.round(l[1]*Hh/100),w=Math.round(l[2]*W/100),h=Math.round(l[3]*Hh/100),m=Q.m;
      c2.width=w;c2.height=h;x2.drawImage(B.b,X,Y,w,h,0,0,w,h);
      if(i)x2.drawImage(T,t==='f'?i*m[0]:Q.nf*m[0]+i*m[2],0,t==='f'?m[0]:m[2],t==='f'?m[1]:m[3],0,0,w,h);
      b.an(0,B.t[0]);g.texSubImage2D(g.TEXTURE_2D,0,X,Y,g.RGBA,g.UNSIGNED_BYTE,c2);los();
    }
    function folge(t,liste,ms){clearInterval(lauf[t]);var i=0;lauf[t]=setInterval(function(){if(i>=liste.length){clearInterval(lauf[t]);lauf[t]=0;return}zeig(t,liste[i++])},ms)}
    function winke(){if(!lauf.f)folge('f',[3,4,3,0,1,2,1,0,3,4,3,0],110)}
    function tippt(q){if(!Q)return;var y=1-q[1],n=function(t){var l=Q[t],p=B.p?2:.8;return q[0]*100>l[0]-p&&q[0]*100<l[0]+l[2]+p&&y*100>l[1]-p&&y*100<l[1]+l[3]+p*(t==='f'?4:1)};
      if(n('k')){lauf.k||folge('k',[5,4,5,4,5,0,6,0],170)}else if(n('f'))winke()}
    function leben(){
      figuren().then(function(){setTimeout(winke,700);setInterval(function(){if(lebt())winke()},28000);setInterval(function(){if(lebt()&&!lauf.k&&!jetztBild.k)folge('k',[6,0],150)},9000)});
    }

    if(regler)regler.hidden=false;
    if(ruhig){H.classList.add('an');if(winter)wecke().catch(function(){})}else{not=setTimeout(function(){if(!fertig){fertig=true;ende()}},4500);wecke().catch(function(){if(!fertig){fertig=true;ende()}})}
  })();
  else H.classList.add('an');
