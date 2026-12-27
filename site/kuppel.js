/* Planetarium von innen. Wird erst geladen, wenn jemand die Kuppel betritt.
   Selbst geschrieben: Sterne und Staub in echter Tiefe, Milchstraße, Projektorstrahl, Leistungen als Sternbilder, dazu der Selbsttest.
   Speichert und sendet nichts. Ohne WebGL bleiben Standbild, Liste und Selbsttest nutzbar. */
window.Kuppel=(function(){
  var ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,R=Math.PI/180,schnuppe={t:5,i:0};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function klemm(x,a,b){return x<a?a:x>b?b:x}
  function weich(a,e,x){x=klemm((x-a)/(e-a),0,1);return x*x*(3-2*x)}
  // Sternbilder: Punkte auf einem Zeichenblatt 300×170, Linien als Punktpaare
  var FORM={
    haus:['Haus',[[108,138],[108,78],[150,34],[192,78],[192,138]],'01 12 23 34 40 13'],
    schirm:['Schirm',[[70,88],[96,48],[150,28],[204,48],[230,88],[150,88],[150,136],[174,130]],'01 12 23 34 45 50 25 56 67'],
    keimling:['Keimling',[[150,142],[150,92],[104,82],[92,42],[186,70],[210,30]],'01 12 23 31 14 45 51'],
    lupe:['Lupe',[[114,88],[126,46],[166,32],[198,60],[188,102],[146,112],[232,142]],'01 12 23 34 45 50 46'],
    hut:['Doktorhut',[[150,34],[232,66],[150,98],[68,66],[106,82],[106,118],[194,118],[194,82],[232,112]],'01 12 23 30 45 56 67 18'],
    blase:['Sprechblase',[[88,36],[212,36],[212,102],[152,102],[120,138],[120,102],[88,102]],'01 12 23 34 45 56 60'],
    brief:['Brief',[[84,44],[216,44],[216,128],[84,128],[150,92]],'01 12 23 30 04 41'],
    buch:['Buch',[[150,58],[80,40],[80,118],[150,136],[220,118],[220,40]],'01 12 23 34 45 50 03'],
    kran:['Kran',[[118,140],[118,34],[76,48],[226,34],[196,34],[196,80],[180,106],[212,106]],'01 12 14 43 45 56 67 75'],
    turm:['Leuchtturm',[[130,140],[170,140],[162,62],[138,62],[150,34],[86,26],[214,26]],'01 12 23 30 34 42 45 46'],
    rohr:['Fernrohr',[[84,66],[206,28],[218,62],[96,100],[150,82],[112,142],[188,142]],'01 12 23 30 45 46'],
    tasse:['Tasse',[[96,52],[110,132],[170,132],[184,52],[220,66],[212,102],[177,96]],'01 12 23 30 34 45 56']};
  var WEG=[[52,122],[118,58],[182,104],[248,40]];
  function richtung(az,h){az*=R;h*=R;return[Math.sin(az)*Math.cos(h),Math.sin(h),-Math.cos(az)*Math.cos(h)]}
  function platz(p,b){var y=(86-p[1])/60*9.2;return richtung(b.az+(p[0]-150)/60*9.2/Math.cos((b.h+y)*R),b.h+y)}

  /* ---- Selbsttest: vier Fragen, ehrliche Empfehlung ---- */
  var F={
    wo:['Was kostet Sie gerade die meisten Nerven?',[['web','Online findet uns kaum jemand'],['auto','Im Büro wiederholt sich dauernd dasselbe'],['wissen','Wissen steckt in Ordnern und Köpfen'],['chat','Kundschaft fragt immer das Gleiche'],['neu','Nichts Bestimmtes, ich bin neugierig']]],
    seite:['Haben Sie schon eine Website?',[['ja','Ja'],['alt','Ja, aber sie ist alt'],['nein','Nein']]],
    oft:['Wie oft kommt das vor?',[['tag','Jeden Tag'],['woche','Ein paar Mal pro Woche'],['selten','Eher selten']]],
    team:['Wie viele Leute arbeiten bei Ihnen?',[['klein','1 bis 4'],['mittel','5 bis 20'],['gross','Mehr als 20']]],
    ki:['Arbeitet Ihr Team schon mit KI?',[['ja','Ja, regelmäßig'],['probiert','Ausprobiert, mehr nicht'],['nein','Noch gar nicht']]]
  };
  var T={erst:'Kostenloses Erstgespräch',check:'KI-Potenzialanalyse',wcheck:'Kostenloser Website-Check',web:'Neue Website',schul:'KI-Schulung fürs Team',chat:'KI-Assistent für die Website'};
  function wegF(a){return a.wo==='web'?['wo','seite','team','ki']:a.wo==='neu'?['wo','team','ki']:['wo','oft','team','ki']}
  // [Überschrift, Begründung, Knopf, Thema, Link, Linktext]
  function rat(a){
    if(a.wo==='web')return a.seite==='nein'
      ?['Erst die Website, dann der Rest.','Solange Sie online niemand findet, hilft auch der beste KI-Assistent nicht. Mit einer kleinen, schnellen Seite und einem gepflegten Google-Profil fangen Sie an der richtigen Stelle an. Das erste Gespräch dazu ist kostenlos.','Website anfragen',T.web,'#preise','Was dabei ist']
      :['Lassen Sie uns erst draufschauen.','Vielleicht brauchen Sie gar keine neue Website, sondern fünf Verbesserungen an der alten. Nach dem kostenlosen Website-Check wissen Sie, woran es liegt.','Kostenlos anfordern',T.wcheck,'#check','Was wir uns ansehen'];
    if(a.wo==='neu')return a.team==='klein'
      ?['Kaufen Sie erst mal nichts.','Ohne konkrete Aufgabe lohnt sich KI eher nicht. Erzählen Sie uns am Telefon, wie Ihr Tag aussieht. Fällt uns dabei nichts ein, war es ein nettes Gespräch.','Erstgespräch vereinbaren',T.erst,'#faq','Häufige Fragen']
      :a.ki==='ja'?['Ein Blick auf Ihre Abläufe.','Ihr Team kann schon mit KI umgehen, es fehlt die passende Aufgabe. Genau dafür ist die KI\u2011Potenzial\u00adanalyse da: bis zu drei Abläufe, danach eine Liste mit Prioritäten.','KI\u2011Potenzial\u00adanalyse anfragen',T.check,'#ki-potenzialanalyse','Was Sie bekommen']
      :['Fangen Sie mit den Leuten an.','Bevor Sie Technik kaufen, sollte Ihr Team wissen, was KI kann und was nicht. An einem halben Tag üben alle an eigenen Aufgaben. Oft kommen die besten Ideen dabei von selbst.','Schulung anfragen',T.schul,'#schulung','Was geübt wird'];
    if(a.oft==='selten')return['KI lohnt sich hier eher nicht.','Was nur selten vorkommt, rechtfertigt keine eigene Lösung. Eine gute Vorlage oder eine Checkliste bringt Ihnen mehr und kostet fast nichts. Wenn Sie unsicher sind, fragen Sie uns trotzdem.','Kurz nachfragen',T.erst,'#faq','Häufige Fragen',1];
    if(a.wo==='chat')return a.oft==='tag'
      ?['Ein KI-Assistent für Ihre Website.','Fragen, die täglich kommen, kann er mit Ihren freigegebenen Angaben beantworten. Alles andere leitet er an Sie weiter. Ihre Website muss dafür nicht neu gebaut werden.','Assistent anfragen',T.chat,'#demo','Demo ausprobieren']
      :['Schreiben Sie die Antworten erst auf.','Bei ein paar Fragen pro Woche reicht oft eine gute Fragen-Seite auf Ihrer Website. Wir schauen uns kostenlos an, was dort fehlt. Den Assistenten können Sie später immer noch ergänzen.','Kostenlos anfordern',T.wcheck,'#demo','Assistent trotzdem testen'];
    if(a.wo==='wissen')return a.team==='klein'
      ?['Räumen Sie zuerst den Ordner auf.','Bei bis zu vier Leuten ist ein eigener Wissensassistent meistens zu viel. Eine klare Ablage bringt mehr. Wenn es dann noch hakt, reden wir.','Erstgespräch vereinbaren',T.erst,'ki-fuer-unternehmen.html#wissensassistent','So arbeitet der Assistent',1]
      :['Erst prüfen, dann bauen.','Ein Wissensassistent könnte passen. Ob Ihre Unterlagen dafür taugen, zeigt die KI\u2011Potenzial\u00adanalyse. Ihr Preis wird 6 Monate lang auf die Umsetzung angerechnet.','KI\u2011Potenzial\u00adanalyse anfragen',T.check,'ki-fuer-unternehmen.html#wissensassistent','Mehr zum Wissensassistenten'];
    return a.team==='klein'
      ?['Erst telefonieren, dann rechnen.','Bei kleinen Teams reicht manchmal eine Einstellung in Programmen, die Sie schon haben. Das finden wir am Telefon heraus. Die KI\u2011Potenzial\u00adanalyse empfehlen wir nur, wenn mehr dahintersteckt.','Erstgespräch vereinbaren',T.erst,'#ki-potenzialanalyse','Was Sie bekommen']
      :['Die KI\u2011Potenzial\u00adanalyse passt.','Wiederkehrende Arbeit in einem Team Ihrer Größe ist genau der Fall, den wir uns ansehen. Sie bekommen schriftlich, was sich lohnt und was Sie besser lassen.'+(a.ki==='nein'?' Eine kurze Schulung vorher kann helfen, damit alle mitreden.':''),'KI\u2011Potenzial\u00adanalyse anfragen',T.check,'#ki-potenzialanalyse','Was Sie bekommen'];
  }
  var ZIEL={};ZIEL[T.erst]='tasse';ZIEL[T.check]='lupe';ZIEL[T.wcheck]='rohr';ZIEL[T.web]='haus';ZIEL[T.schul]='hut';ZIEL[T.chat]='blase';

  /* ---- Zeichnen ---- */
  var KOPF='#version 300 es\nprecision highp float;\n',PROJ='uniform vec3 auge;uniform mat3 dreh;uniform vec2 opt;vec4 pr(vec3 p){vec3 q=dreh*p;return vec4(q.xy*opt,-q.z*.5,-q.z);}\n';
  var HV=KOPF+'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.9999,1.);}',HF=KOPF+'in vec2 u;uniform mat3 dreh;uniform vec2 opt;uniform float hell,zeit,wk;uniform vec4 strahl,ziel;uniform sampler2D stadt;out vec4 o;\n'+
    'float zu(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+
    'float ra(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(zu(i),zu(i+vec3(1,0,0)),f.x),mix(zu(i+vec3(0,1,0)),zu(i+vec3(1,1,0)),f.x),f.y),mix(mix(zu(i+vec3(0,0,1)),zu(i+vec3(1,0,1)),f.x),mix(zu(i+vec3(0,1,1)),zu(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
    'float wo(vec3 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*ra(p);p=p*2.1+7.;w*=.5;}return s;}\n'+
    'void main(){vec3 d=normalize(transpose(dreh)*vec3(u/opt,-1.));float h=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z);\n'+
    'vec3 c=mix(vec3(.05,.105,.22),vec3(.012,.022,.062),smoothstep(-.05,.75,h));c+=vec3(.16,.12,.13)*exp(-max(h,0.)*7.)*.55;\n'+
    // Milchstraße
    'vec3 n=normalize(vec3(.52,.62,.36));float b=dot(d,n);float w=wo(d*3.2+3.),v=wo(d*8.+w*2.);float m=exp(-pow(b+(w-.5)*.22,2.)*15.);float k=smoothstep(.36,.66,wo(d*6.5+vec3(9.,2.,4.)))*exp(-pow(b+.02,2.)*52.);\n'+
    'c+=(vec3(.23,.25,.42)*m*(.35+v*1.25)+vec3(.62,.44,.38)*pow(m,3.)*v*v*.95)*(1.-k*.78);c+=vec3(.2,.07,.17)*pow(max(wo(d*2.6+12.)-.45,0.),1.4)*2.1;c*=1.-hell*.9;\n'+
    // Kuppel bei Licht: Segmente und warmer Schein vom Rand
    'if(hell>0.){float s1=abs(fract(a/6.28319*28.)-.5),z=h/1.5708*8.,s2=abs(fract(z)-.5);float f=smoothstep(.485,.47,s1)*smoothstep(.475,.45,s2);vec3 q=vec3(.075,.12,.20)*(.55+.75*exp(-max(h,0.)*1.6))+vec3(.34,.17,.06)*exp(-max(h,0.)*3.4);q*=.86+.14*zu(vec3(floor(a/6.28319*28.),floor(z),1.));q=mix(vec3(.30,.27,.22)*(.45+.75*exp(-max(h,0.)*1.5)),q,f);c+=q*hell;}\n'+
    // Stadtsilhouette rundum
    'vec2 sv=vec2(a/3.14159+.5,1.-(h/.0174533*2.+9.)/45.);if(sv.y>0.&&sv.y<1.){vec4 s=textureLod(stadt,sv,0.);c=c*(1.-s.a)+s.rgb*(1.+hell*.35);}\n'+
    'float bo=smoothstep(-.02,-.075,h);c=mix(c,vec3(.018,.032,.07)*(1.+hell*2.),bo);\n'+
    // Strahl vom Projektor zum Sternbild, darin tanzt Staub
    'if(strahl.z>0.){vec2 e=vec2(opt.y/opt.x,1.),A=strahl.xy*e,B=ziel.xy*e,P=u*e,g=B-A;float l=length(g),t=dot(P-A,g)/(l*l),q=abs(dot(P-A,vec2(-g.y,g.x)/l)),br=mix(.018,ziel.z,clamp(t,0.,1.));float i=(1.-smoothstep(br*.15,br,q))*smoothstep(0.,.02,t)*(1.-smoothstep(.62,1.08,t));'+
    'float st=wo(vec3(P*5.,zeit*.13));i*=(.3+1.1*st*st*1.6)*(1.2-.8*t);c+=vec3(.52,.74,1.)*i*.62*strahl.z;}\n'+
    'c+=(zu(vec3(gl_FragCoord.xy,1.))-.5)/160.;o=vec4(c,1.);}';
  var SV=KOPF+PROJ+'in vec3 p;in vec4 e;uniform float zeit,gross,hell,kraft,art;out vec4 f;out float k;void main(){vec3 q=p-auge;gl_Position=pr(q);float d=length(q),s=e.x*gross;k=art;'+
    'float fl=1.-.32*e.w*(.5+.5*sin(zeit*(1.2+e.z*3.)+e.z*40.));float an=smoothstep(e.z*.8+.16,e.z*.8,hell);if(art>1.5){vec3 r=p;s=e.x*gross/d;an*=smoothstep(1.4,3.,d);fl=.62;}'+
    'gl_PointSize=max(s,1.6);vec3 c=mix(vec3(1.,.82,.62),vec3(.72,.84,1.),e.z);f=vec4(c,e.y*fl*an*kraft*min(1.,s/1.6));}',
    SF=KOPF+'in vec4 f;in float k;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=k>1.5?exp(-r*4.)*.5:exp(-r*7.)+.55*exp(-r*38.);if(k>.5&&k<1.5){float x=abs(q.x*q.y);a=exp(-r*22.)*1.5+exp(-r*3.2)*.3+exp(-x*190.)*exp(-r*4.5)*.75;}a*=1.-r;o=vec4(f.rgb*a*f.a,0.);}';
  var LV=KOPF+PROJ+'in vec3 p,r;in vec3 e;uniform float dick,zug;uniform vec2 mass;out vec2 u;out float t;void main(){vec4 a=pr(p-auge),b=pr(r-auge);vec2 A=a.xy/max(a.w,.01),B=b.xy/max(b.w,.01),g=normalize((B-A)*mass+1e-5);vec4 q=mix(a,b,e.x);q.xy+=vec2(-g.y,g.x)*e.y*dick/mass*q.w;gl_Position=min(a.w,b.w)<.05?vec4(2.):q;u=vec2(e.x,e.y);t=zug*8.-e.z*6.7;}',
    LF=KOPF+'in vec2 u;in float t;uniform float kraft;out vec4 o;void main(){float a=smoothstep(t+.02,t-.02,u.x);float q=abs(u.y);float g=exp(-q*q*7.)*.42+(1.-smoothstep(.06,.2,q))*1.1;g*=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x);float k=exp(-pow((u.x-t)*9.,2.))*step(t,1.05);o=vec4(vec3(1.,.74,.40)*g*a*kraft+vec3(1.,.95,.85)*k*g*1.3*kraft,0.);}';

  // Übersetzt die Schattierer nebenher und meldet sich, wenn alles bereit ist. So stockt die Fahrt in die Kuppel nicht.
  function Buehne(c,fertig){
    var g=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return fertig(null);var par=g.getExtension('KHR_parallel_shader_compile'),alle=[],schlange=[];
    function P(v,f,namen){var p=g.createProgram(),x={p:p,U:{}};schlange.push(function(){[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);g.attachShader(p,s)});g.linkProgram(p)});alle.push(function(){if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);namen.split(' ').forEach(function(n){x.U[n]=g.getUniformLocation(p,n)})});alle.push(p);return x}
    function netz(p,d,l){var a=g.createVertexArray(),n=0;g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);var w=l.reduce(function(s,x){return s+x[1]},0);l.forEach(function(x){var i=g.getAttribLocation(p.p,x[0]);if(i>=0){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,x[1],g.FLOAT,false,w*4,n*4)}n+=x[1]});return{a:a,n:d.length/w}}
    var b={g:g,himmel:P(HV,HF,'dreh opt hell zeit wk strahl ziel stadt'),stern:P(SV,SF,'auge dreh opt zeit gross hell kraft art'),linie:P(LV,LF,'auge dreh opt dick zug mass kraft'),netz:netz};
    // Ein Schattierer nach dem anderen, dazwischen kommt der Browser zum Zeichnen
    setTimeout(function warte(n){
      if(schlange.length){schlange.shift()();g.flush();return setTimeout(warte,eilig?50:260,0)}
      if(par&&n<240&&alle.some(function(p,i){return i%2&&!g.getProgramParameter(p,par.COMPLETION_STATUS_KHR)}))return setTimeout(warte,16,n+1);
      try{alle.forEach(function(f,i){if(!(i%2))f()})}catch(e){if(window.console)console.warn(e);b=null}fertig(b)},eilig?0:260,0);
  }

  var eilig=false,D,offen=false,B,Z={},SB=[],karte,liste,zurueck,opener,yaw=0,pitch=26,yz=0,pz=26,vy=0,fov=62,hell=0,wahl=-1,alt=-1,zieht=null,laeuft=false,zeit=0,vor=0,test=null,weg={n:0,z:0,b:{az:0,h:40}},eigen=true,zaeh=0,fein=1,bereit,pub,pro,pn=-1,mass=[1,1],zeigt=0;

  function bau(){
    D=document.createElement('dialog');D.className='kuppel';D.setAttribute('aria-labelledby','ku-h');
    var c=el('canvas','ku-himmel');c.setAttribute('aria-hidden','true');D.appendChild(c);
    var bo=el('div','ku-boden');bo.setAttribute('aria-hidden','true');pro=el('i','ku-projektor');pub=el('i','ku-publikum');bo.appendChild(pro);bo.appendChild(pub);D.appendChild(bo);
    liste=el('div','ku-namen');liste.setAttribute('role','group');liste.setAttribute('aria-label','Leistungen als Sternbilder');D.appendChild(liste);
    var k=el('div','ku-kopf'),h=el('h2','','Planetarium');h.id='ku-h';h.tabIndex=-1;k.appendChild(h);k.appendChild(el('p','','Ziehen Sie den Himmel. Jedes Sternbild ist eine Leistung.'));D.appendChild(k);
    var zu=el('button','ku-zu');zu.type='button';zu.setAttribute('aria-label','Planetarium verlassen');zu.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span aria-hidden="true">Verlassen</span>';zu.addEventListener('click',schliessen);D.appendChild(zu);
    karte=el('div','ku-karte');karte.setAttribute('aria-live','polite');karte.hidden=true;D.appendChild(karte);
    var fu=fuss=el('div','ku-fuss'),l=el('button','ku-pfeil'),t=el('button','btn btn-line ku-frage','Welcher Einstieg passt?'),r=el('button','ku-pfeil');[l,t,r].forEach(function(b){b.type='button';fu.appendChild(b)});
    [[l,'Vorheriges Sternbild','M15 5l-7 7 7 7',-1],[r,'Nächstes Sternbild','M9 5l7 7-7 7',1]].forEach(function(x){x[0].setAttribute('aria-label',x[1]);x[0].innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+x[2]+'"/></svg>';x[0].addEventListener('click',function(){waehle(((wahl<0?naechstes(x[3]):wahl+x[3])+SB.length)%SB.length)})});
    t.addEventListener('click',function(){frage(true)});D.appendChild(fu);
    [].forEach.call(document.getElementById('kuppel-daten').content.querySelectorAll('li'),function(li,i){
      var f=FORM[li.dataset.b],s={form:li.dataset.b,f:f,az:i*30,h:[37,24,43,30][i%4],li:li,z:0,k:.3,name:li.querySelector('b').textContent};
      var b=el('button','ku-name');b.type='button';b.appendChild(el('b','',s.name));b.appendChild(el('small','',f[0]));b.addEventListener('click',function(){if(!gezogen)waehle(i)});b.addEventListener('focus',function(){if(b.matches(':focus-visible')&&wahl<0)drehe(s.az,s.h-8)});liste.appendChild(b);s.b=b;SB.push(s)});
    document.body.appendChild(D);
    D.addEventListener('cancel',function(e){e.preventDefault();schliessen()});
    D.addEventListener('keydown',function(e){if(e.target.closest('.ku-karte'))return;var x={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!x)return;e.preventDefault();eigen=false;yz+=x[0];pz=klemm(pz+x[1],8,72);if(ruhig){yaw=yz;pitch=pz}los()});
    var gezogen=false,sx=0,sy=0,lx=0,lt=0;
    D.addEventListener('pointerdown',function(e){if(e.button||zieht||e.target.closest('.ku-karte,.ku-fuss,.ku-zu'))return;zieht=e.pointerId;gezogen=false;sx=lx=e.clientX;sy=e.clientY;lt=e.timeStamp;vy=0;eigen=false});
    D.addEventListener('pointermove',function(e){if(e.pointerId!==zieht)return;if(!gezogen){if(Math.hypot(e.clientX-sx,e.clientY-sy)<7)return;gezogen=true;D.classList.add('zieht');try{D.setPointerCapture(zieht)}catch(x){}}
      var g=fov/D.clientHeight,dt=Math.max(1,e.timeStamp-lt),dx=e.clientX-lx;lx=e.clientX;lt=e.timeStamp;yz-=dx*g*1.15;pz=klemm(pz+(e.clientY-sy)*g,6,76);sy=e.clientY;yaw=yz;pitch=pz;vy=.7*vy+.3*(-dx*g*1.15/dt*16);los()});
    function lass(e){if(e.pointerId!==zieht)return;zieht=null;D.classList.remove('zieht');if(e.timeStamp-lt>90||ruhig)vy=0;setTimeout(function(){gezogen=false},0);los()}
    D.addEventListener('pointerup',lass);D.addEventListener('pointercancel',lass);
    addEventListener('resize',function(){if(offen)los()});document.addEventListener('visibilitychange',function(){if(offen)los()});
    D.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)!=='#')return;e.preventDefault();schliessen(true);var z=document.querySelector(h);if(z)requestAnimationFrame(function(){z.scrollIntoView();if(h==='#kontakt'){var n=document.getElementById('f-name');if(n&&matchMedia('(pointer:fine)').matches)n.focus({preventScroll:true})}})});
    bereit=new Promise(function(j){Buehne(c,function(x){B=x;if(!B){D.classList.add('karg');c.remove();return j()}welt().then(j)})});
  }
  function lade(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b,{colorSpaceConversion:'none'})})}
  function welt(){
    var g=B.g,s=1,i,d=[],zu=function(){s=(s*16807)%2147483647;return s/2147483647};
    B.quad=B.netz(B.himmel,[-1,-1,3,-1,-1,3],[['p',2]]);
    var n=normal([.52,.62,.36]);
    for(i=0;i<4200;i++){var a=zu()*6.283,y=zu()*1.08-.08,q=Math.sqrt(1-y*y),v=[q*Math.sin(a),y,q*Math.cos(a)];
      if(i%5<2){var k=(v[0]*n[0]+v[1]*n[1]+v[2]*n[2])*(1-.16*zu()*zu());v=normal([v[0]-n[0]*k*.86,v[1]-n[1]*k*.86,v[2]-n[2]*k*.86]);if(v[1]<-.02)v[1]*=-1}
      var hl=Math.pow(zu(),7),r=26+zu()*18;d.push(v[0]*r,v[1]*r,v[2]*r,1.5+hl*6.5,.34+.6*hl+.2*zu(),zu(),zu())}
    B.sterne=B.netz(B.stern,d,[['p',3],['e',4]]);d=[];
    for(i=0;i<520;i++){var w=zu()*6.283,rr=3.2+zu()*15,hh=-1+zu()*9;d.push(Math.sin(w)*rr,hh,Math.cos(w)*rr,26+zu()*46,.10+.3*zu(),zu(),1)}
    B.staub=B.netz(B.stern,d,[['p',3],['e',4]]);
    function linien(b,f,l){var o=[];l.forEach(function(e,j){var p=platz(f[e[0]],b),q=platz(f[e[1]],b),m=function(v){return v.map(function(x){return x*30})};p=m(p);q=m(q);[[0,-1],[1,-1],[0,1],[0,1],[1,-1],[1,1]].forEach(function(x){o=o.concat(p,q,x,l.length>1?j/(l.length-1):0)})});return B.netz(B.linie,o,[['p',3],['r',3],['e',3]])}
    function punkte(b,f){var o=[];f.forEach(function(p,j){o=o.concat(platz(p,b).map(function(x){return x*30}),34+(j*37%13),1,.35+(j*29%10)/20,.3)});return B.netz(B.stern,o,[['p',3],['e',4]])}
    SB.forEach(function(b){b.l=linien(b,b.f[1],b.f[2].split(' '));b.p=punkte(b,b.f[1])});
    B.schnuppen=[0,1,2,3,4,5,6,7].map(function(i){return linien({az:i*45-22+zu()*18,h:44+zu()*16},i%2?[[40,10],[262,128]]:[[268,16],[60,120]],[[0,1]])});
    B.weg=function(){weg.l=[0,1,2].map(function(j){return linien(weg.b,WEG,[[j,j+1]])});weg.p=WEG.map(function(p){return punkte(weg.b,[p])})};
    var t=g.createTexture();B.stadt=t;g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));
    if(test)B.weg();return probe();
  }
  // Himmel, Projektor und Publikum werden erst geladen, wenn jemand wirklich hineinmöchte
  function bilder(){
    return bilder.p||(bilder.p=bereit.then(function(){return Promise.all([B&&lade('img/welt/rundum.avif?v=h1').then(stadt).catch(function(){})].concat([pro,pub].map(function(e){var m=(getComputedStyle(e).backgroundImage.match(/url\("?([^")]+)/)||[])[1],i=new Image();if(!m||!i.decode)return 0;i.src=m;bilder.halt=(bilder.halt||[]).concat(i);return i.decode().catch(function(){})})))}));
  }
  // Das Rundumbild kommt in Streifen auf die Grafikkarte, sonst stockt die laufende Kamerafahrt
  function stadt(q){
    var g=B.g,n=8,h=Math.ceil(q.height/n),t=g.createTexture();
    g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,q.width,q.height);
    [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(e){g.texParameteri(g.TEXTURE_2D,e[0],e[1])});
    return new Promise(function(fertig){(function streifen(i){
      if(i===n||!B||g.isContextLost()){if(B)B.stadt=t;return fertig()}
      var y=i*h,z=Math.min(h,q.height-y);if(z<=0)return streifen(n);
      createImageBitmap(q,0,y,q.width,z,{premultiplyAlpha:'premultiply',colorSpaceConversion:'none'}).then(function(k){g.bindTexture(g.TEXTURE_2D,t);g.texSubImage2D(g.TEXTURE_2D,0,0,y,g.RGBA,g.UNSIGNED_BYTE,k);g.flush();setTimeout(streifen,24,i+1)},fertig)})(0)});
  }
  // Alles einmal unsichtbar zeichnen, damit die Grafikkarte beim Betreten nichts mehr vorbereiten muss
  function probe(){
    var g=B.g,c=g.canvas,gr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.5);c.width=Math.round(innerWidth*gr);c.height=Math.round(innerHeight*gr);g.viewport(0,0,1,1);
    var l=[[B.himmel,B.quad,g.TRIANGLES],[B.linie,SB[0].l,g.TRIANGLES],[B.stern,B.sterne,g.POINTS]];
    return new Promise(function(j){(function eins(i){if(!l[i]||offen)return j();if(i){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE)}g.useProgram(l[i][0].p);g.bindVertexArray(l[i][1].a);g.drawArrays(l[i][2],0,3);g.flush();setTimeout(eins,eilig?30:200,i+1)})(0)});
  }
  function normal(v){var l=Math.hypot(v[0],v[1],v[2]);return v.map(function(x){return x/l})}
  function naechstes(r){var b=0,d=999;SB.forEach(function(s,i){var x=Math.abs(((s.az-yaw)%360+540)%360-180);if(x<d){d=x;b=i}});return b}
  function drehe(az,h){yz=yaw+(((az-yaw)%360+540)%360-180);pz=klemm(h,6,76);vy=0;if(ruhig){yaw=yz;pitch=pz}los()}
  function projiziere(v){ // Richtung -> Bildpunkte, Tiefe
    var m=Z.m,q=[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];if(q[2]>-.05)return null;return[(q[0]*Z.opt[0]/-q[2]*.5+.5)*mass[0],(.5-q[1]*Z.opt[1]/-q[2]*.5)*mass[1]]}
  function los(){if(!laeuft&&offen&&!document.hidden){laeuft=true;requestAnimationFrame(male)}}
  function male(j){
    laeuft=false;if(!offen)return;var dt=Math.min(.05,(j-vor)/1000||.016);if(vor&&j-vor<400){zaeh=Math.max(0,zaeh+(j-vor>40?2:j-vor>27?1:-.5));if(zaeh>30){zaeh=0;fein=Math.max(.45,fein*.7);if(fein<.5)eigen=false}}vor=j;
    var pause=document.documentElement.classList.contains('still');if(!ruhig&&!pause)zeit+=dt;var w=D.clientWidth,h=D.clientHeight;mass=[w,h];
    var u=ruhig?1:klemm((performance.now()-zeigt)/2600,0,1);hell=1-weich(.18,.9,u);var rein=ruhig?1:1-Math.pow(1-weich(0,1,u),2);
    if(!zieht){if(Math.abs(vy)>.01){yz+=vy;vy*=Math.pow(.94,dt*60)}else vy=0;if(eigen&&u>=1&&!ruhig&&!pause&&wahl<0&&!test)yz+=dt*1.1}
    var f=ruhig?1:1-Math.pow(.0016,dt);yaw+=(yz-yaw)*(zieht?1:f);pitch+=(pz-pitch)*(zieht?1:f);
    fov=(w<h?74:60)+(1-rein)*46;var P=(pitch+(1-rein)*34)*R,Y=(yaw-(1-rein)*46)*R,cy=Math.cos(Y),sy=Math.sin(Y),cp=Math.cos(P),sp=Math.sin(P),t=1/Math.tan(fov*R/2);
    Z.m=[cy,-sy*sp*1,-sy*cp,0,cp,-sp,sy,cy*sp,cy*cp];Z.opt=[t*h/w,t];
    // m: Spalten der Drehmatrix; Zeile 0 rechts, Zeile 1 oben, Zeile 2 nach hinten
    Z.m=[cy,-sy*sp,-sy*cp, 0,cp,-sp, sy,cy*sp,cy*cp];
    if(B&&B.g.isContextLost()){D.classList.add('karg');B=null}
    var bodenY=projiziere(richtung(yaw-(1-rein)*46,5.5)),pubY=projiziere(richtung(yaw-(1-rein)*46,D.clientWidth<700?0:1.5));
    // Der Projektor bleibt frei: Liegt Bedienung oder Karte in seiner Bahn, steht er darüber
    proH=pro?pro.offsetHeight||300:300;if(bodenY){var frY=h;[fuss,karte].forEach(function(e){if(e.hidden)return;var r=e.getBoundingClientRect();if(r.height&&getComputedStyle(e).visibility!=='hidden'&&r.left<w/2+proH*.33&&r.right>w/2-proH*.33&&r.top>h*.3)frY=Math.min(frY,r.top)});var pz_=Math.min(bodenY[1],frY-proH*.25-6);proY=proY&&u>=1&&!ruhig?proY+(pz_-proY)*f:pz_}
    if(B){
      var gr=Math.min(devicePixelRatio||1,w<700?2:1.5)*fein,W=Math.round(w*gr),H_=Math.round(h*gr),c=B.g.canvas,g=B.g;if(c.width!==W||c.height!==H_){c.width=W;c.height=H_}g.viewport(0,0,W,H_);
      var auge=[-Math.sin(Y)*2.4,.0,Math.cos(Y)*2.4];
      g.disable(g.BLEND);g.useProgram(B.himmel.p);var U=B.himmel.U;g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform1f(U.hell,hell);g.uniform1f(U.zeit,zeit);
      var zs=wahl>=0?SB[wahl]:null,zi=zs&&projiziere(richtung(zs.az,zs.h)),st=0;if(zs&&zi&&bodenY){st=weich(0,.35,zs.z);g.uniform4f(U.strahl,bodenY[0]/w*2-1,1-(proY-proH*.13)/h*2,st,0);g.uniform4f(U.ziel,zi[0]/w*2-1,1-zi[1]/h*2,.23*t/1.7,0)}else g.uniform4f(U.strahl,0,0,0,0);
      g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,B.stadt);g.uniform1i(U.stadt,0);g.bindVertexArray(B.quad.a);g.drawArrays(g.TRIANGLES,0,3);
      g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
      g.useProgram(B.linie.p);U=B.linie.U;g.uniform3fv(U.auge,[0,0,0]);g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform2f(U.mass,W,H_);
      SB.forEach(function(b,i){var an=i===wahl;b.z=ruhig?(an?1:0):an?Math.min(1,b.z+dt/2.5):b.z*(1-Math.min(1,dt*6));var gz=u>=1||ruhig?1:weich(.7,1,u);b.k+=((an?1:wahl>=0||test?.2:.78)-b.k)*(ruhig?1:Math.min(1,dt*5));
        g.uniform1f(U.dick,(an?9.5:5)*gr);
        if(an){g.uniform1f(U.zug,1);g.uniform1f(U.kraft,.16);g.bindVertexArray(b.l.a);g.drawArrays(g.TRIANGLES,0,b.l.n);g.uniform1f(U.zug,b.z);g.uniform1f(U.kraft,1)}else{g.uniform1f(U.zug,gz);g.uniform1f(U.kraft,b.k*gz*.85)}
        g.bindVertexArray(b.l.a);g.drawArrays(g.TRIANGLES,0,b.l.n)});
      if(test&&weg.l){weg.z+=(weg.n-weg.z)*(ruhig?1:Math.min(1,dt*5));g.uniform1f(U.dick,4.6*gr);weg.l.forEach(function(l,i){var z=klemm(weg.z-1-i,0,1);if(z<=0)return;g.uniform1f(U.zug,z*.1625);g.uniform1f(U.kraft,.9);g.bindVertexArray(l.a);g.drawArrays(g.TRIANGLES,0,l.n)})}
      // Selten eine Sternschnuppe, dort wo man gerade hinsieht
      if(!ruhig&&!pause&&!test&&u>=1){schnuppe.t-=dt;if(schnuppe.t<-1.1){schnuppe.t=9+Math.random()*13;schnuppe.i=((Math.round(yaw/45)+(Math.random()<.5?0:1))%8+8)%8}
        if(schnuppe.t<0){var sq=-schnuppe.t,sl=B.schnuppen[schnuppe.i];g.uniform1f(U.dick,4.2*gr);g.uniform1f(U.zug,Math.min(1,sq/.5)*.1625);g.uniform1f(U.kraft,1-weich(.35,1.05,sq));g.bindVertexArray(sl.a);g.drawArrays(g.TRIANGLES,0,sl.n)}}
      g.useProgram(B.stern.p);U=B.stern.U;g.uniform3fv(U.auge,auge);g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform1f(U.zeit,zeit);g.uniform1f(U.gross,gr);g.uniform1f(U.hell,hell);g.uniform1f(U.kraft,1);g.uniform1f(U.art,0);g.bindVertexArray(B.sterne.a);g.drawArrays(g.POINTS,0,B.sterne.n);
      g.uniform1f(U.art,2);g.uniform1f(U.gross,gr*t);g.bindVertexArray(B.staub.a);g.drawArrays(g.POINTS,0,B.staub.n);
      g.uniform3fv(U.auge,[0,0,0]);g.uniform1f(U.art,1);g.uniform1f(U.gross,gr*(w<700?.72:.9));SB.forEach(function(b,i){g.uniform1f(U.kraft,.3+.9*b.k);g.uniform1f(U.gross,gr*(w<700?.72:.9)*(.62+.5*b.z));g.bindVertexArray(b.p.a);g.drawArrays(g.POINTS,0,b.p.n)});
      if(test&&weg.p)weg.p.forEach(function(p,i){g.uniform1f(U.kraft,i<weg.n?1.1:.22);g.uniform1f(U.gross,gr*(i<weg.n?1:.5));g.bindVertexArray(p.a);g.drawArrays(g.POINTS,0,1)});
      // Namen an den Sternbildern
      SB.forEach(function(b,i){var p=projiziere(richtung(b.az,b.h-10.6)),s=p&&p[0]>-90&&p[0]<(wahl>=0&&w>=900?w-560:w+90)&&p[1]>60&&p[1]<h-40&&u>.75&&!test&&(wahl<0||wahl===i||w>=700)&&wahl!==i;b.b.classList.toggle('da',!!s);if(p)b.b.style.transform='translate(-50%,0) translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px)'});
      // Projektor dreht sich mit, Publikum bleibt als Rahmen vorn
      var n=((Math.round(yaw/5)%9)+9)%9;if(n!==pn){pn=n;pro.style.backgroundPosition=n/8*100+'% 0'}
      if(proY)pro.style.transform='translate(-50%,-25%) translate('+(w/2)+'px,'+proY.toFixed(1)+'px)';if(pubY)pub.style.transform='translate(-50%,0) translate('+(w/2-(yz-yaw)*3).toFixed(1)+'px,'+pubY[1].toFixed(1)+'px)';
    }
    var ruht=ruhig&&u>=1&&Math.abs(yz-yaw)+Math.abs(pz-pitch)<.01;if(!ruht||SB.some(function(b,i){return Math.abs(b.z-(i===wahl?1:0))>.01}))los();else vor=0;
  }
  var proH=300,proY=0,fuss;

  function kopie(q,ziel){[].forEach.call(q.childNodes,function(n){ziel.appendChild(document.importNode(n,true))});return ziel}
  function knoepfe(thema,text,mehr,mt){var b=el('div','btns'),k=el('a','btn btn-amber',text),l=el('a','mehr-l',mt);k.href='#kontakt';k.setAttribute('data-thema',thema);l.href=mehr;b.appendChild(k);b.appendChild(l);return b}
  function blick(s){var hoch=D.clientWidth<D.clientHeight;drehe(s.az+(hoch||D.clientWidth<900?0:9),s.h-(hoch?(D.clientHeight<700?19:15):11))}
  function zeigeKarte(){karte.hidden=false;D.classList.add('mit-karte');karte.scrollTop=0}
  function waehle(i,rat){
    var s=SB[i];wahl=i;s.z=0;eigen=false;if(!rat)test=null;SB.forEach(function(b,k){b.b.setAttribute('aria-pressed',k===i)});blick(s);
    karte.textContent='';karte.className='ku-karte'+(rat?' ergebnis':'');var h=el('h3','',rat?rat[0]:s.name);h.tabIndex=-1;karte.appendChild(h);
    karte.appendChild(rat?el('p','',rat[1]):kopie(s.li.querySelector('p'),el('p')));
    var pr=el('p','price');if(rat){pr.appendChild(el('span','ku-bild',s.name+': '))}kopie(s.li.querySelector('span.pr'),pr);karte.appendChild(pr);
    var a=s.li.querySelector('a');karte.appendChild(rat?knoepfe(rat[3],rat[2],rat[4],rat[5]):knoepfe(s.li.dataset.t,'Anfragen',a.getAttribute('href'),a.textContent));
    var z=el('button','zurueck',rat?'Noch einmal':'Ganzer Himmel');z.type='button';z.addEventListener('click',function(){if(rat)frage(true);else frei(true)});karte.appendChild(z);
    zeigeKarte();h.focus({preventScroll:true});los();
  }
  function frei(fokus){var s=SB[wahl];wahl=-1;test=null;karte.hidden=true;D.classList.remove('mit-karte','mit-frage');SB.forEach(function(b){b.b.removeAttribute('aria-pressed')});if(s){drehe(s.az,Math.max(20,s.h-10));if(fokus)s.b.focus({preventScroll:true})}los()}
  /* Selbsttest: Jede Antwort entzündet einen Stern. Die nächste Frage steht sofort und ohne Verschieben da, deshalb geht auch schnelles Tippen nicht verloren. */
  function frage(neu,fokus){
    if(neu){test={a:{},n:0};wahl=-1;weg.b={az:yaw,h:42};if(B)B.weg();weg.z=0;pz=D.clientWidth<D.clientHeight?26:32;if(ruhig)pitch=pz;eigen=false}
    var a=test.a,w=wegF(a),n=weg.n=test.n;D.classList.add('mit-frage');
    if(n>=w.length){var r=rat(a),i=0,f=r[6]?'tasse':ZIEL[r[3]]||'tasse';SB.forEach(function(s,k){if(s.form===f)i=k});setTimeout(function(){if(test&&test.a===a&&test.n===n){test=null;D.classList.remove('mit-frage');waehle(i,r)}},ruhig?0:650);
      karte.textContent='';karte.appendChild(el('h3','','Die Sterne ordnen sich …'));los();return}
    var q=F[w[n]],fs=el('fieldset','frage'),g=el('legend','',q[0]),o=el('div','antworten');g.tabIndex=-1;fs.appendChild(g);
    q[1].forEach(function(x){var b=el('button','antwort',x[1]);b.type='button';b.addEventListener('click',function(){if(test.n!==n)return;a[w[n]]=x[0];test.n++;frage(false)});o.appendChild(b)});fs.appendChild(o);
    var u=el('p','schritt','Frage '+(n+1)+' von '+(a.wo?w.length:4)),z=el('button','zurueck',n?'Zurück':'Abbrechen');z.type='button';z.addEventListener('click',function(){if(n){test.n--;delete a[w[n-1]];frage(false)}else frei()});u.appendChild(z);
    karte.textContent='';karte.className='ku-karte';karte.appendChild(fs);karte.appendChild(u);zeigeKarte();if(g.offsetWidth>=0)g.focus({preventScroll:true});los();
  }

  function auf(o){
    o=o||{};if(offen)return;eilig=true;if(!D)bau();opener=o.von||document.activeElement;offen=true;var H=document.documentElement;zurueck=[scrollX,scrollY];H.classList.add('in-kuppel');
    frei();yaw=yz=0;pitch=pz=innerWidth<innerHeight?27:25;eigen=!ruhig;vor=0;zaeh=0;weg.n=0;D.classList.remove('geht');
    var zeig=function(){if(!offen)return;zeigt=performance.now();D.classList.toggle('flug',!!o.flug);D.showModal();D.querySelector('h2').focus({preventScroll:true});if(o.test)frage(true);los();da&&da()};var da,p=new Promise(function(j){da=j});
    if(!o.warte)Promise.race([bilder(),new Promise(function(j){setTimeout(j,900)})]).then(zeig);else zeig();return p;
  }
  function schliessen(ohne){
    if(!offen)return;var weg_=ohne===true;function fertig(){offen=false;D.close();document.documentElement.classList.remove('in-kuppel');D.classList.remove('geht');test=null;if(!weg_){scrollTo({left:zurueck[0],top:zurueck[1],behavior:'instant'});if(opener&&opener.focus)opener.focus({preventScroll:true})}}
    if(weg_||ruhig)return fertig();D.classList.add('geht');setTimeout(fertig,260);
  }
  return{auf:auf,warm:function(voll){if(voll)eilig=true;if(!D)bau();return voll?bilder():bereit},zustand:function(){return{offen:offen,wahl:wahl,yaw:yaw,pitch:pitch,fein:fein,webgl:!!B,sterne:weg.n}}};
})();
