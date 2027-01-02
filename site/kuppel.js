/* Planetarium von innen. Wird erst geladen, wenn jemand die Kuppel betritt.
   Selbst geschrieben: Sterne und Staub in echter Tiefe, Milchstraße, Projektorstrahl, Leistungen als Sternbilder, dazu der Selbsttest.
   Speichert und sendet nichts. Ohne WebGL bleiben Standbild, Liste und Selbsttest nutzbar. */
window.Kuppel=(function(){
  var ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,R=Math.PI/180,schnuppe={t:5,i:0};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function klemm(x,a,b){return x<a?a:x>b?b:x}
  function weich(a,e,x){x=klemm((x-a)/(e-a),0,1);return x*x*(3-2*x)}
  // Punkte auf der Tangentialebene des Himmels (300×170). +1 steht für
  // einen goldenen, -1 für einen blauen Hauptstern. Die Linienzüge enthalten
  // vollständige Punktnummern, auch bei mehr als zehn Sternen.
  var FORM={
    haus:['Haus',[
      [84,83,-1],[111,58],[147,25,1],[174,48],[174,32],[189,32],[189,61],[214,83,-1],
      [194,82],[194,139,1],[160,139],[160,108],[138,108],[138,139],[102,139,-1],[102,82],[147,66]
    ],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0],[15,16,8]]],
    schirm:['Schirm',[
      [73,85,1],[80,64],[97,47],[120,36],[149,32,-1],[178,36],[201,47],[217,64],[225,85,1],
      [207,78],[187,84],[169,78],[149,85,-1],[130,78],[111,84],[92,78],
      [149,118],[153,131],[163,137,1],[174,132],[177,123],[149,22],[172,50],[184,69]
    ],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0],[21,4,22,23,10],[12,16,17,18,19,20]]],
    keimling:['Keimling',[
      [98,135],[126,128],[150,125,1],[176,128],[204,135],[146,98],[137,76,-1],[124,58],[102,49],[84,48,1],
      [90,66],[104,80],[123,85],[153,77],[163,54],[186,36],[215,27,-1],[210,54],[199,71],[177,81,1],[160,83]
    ],[[0,1,2,3,4],[2,5,6,7,8,9,10,11,12,5,13,14,15,16,17,18,19,20,5],[13,16]]],
    lupe:['Lupe',[
      [134,28,1],[157,34],[173,49],[178,71,-1],[173,93],[155,110],[133,116,1],[111,110],[96,94],[90,72,-1],
      [95,50],[111,34],[169,101],[185,110],[211,134,-1],[218,127],[190,104],[179,95],[111,63],[119,53],[134,47]
    ],[[0,1,2,3,4,12,5,6,7,8,9,10,11,0],[12,13,14,15,16,17,4],[18,19,20]]],
    hut:['Doktorhut',[
      [72,61,-1],[110,44],[151,30,1],[190,44],[228,61,-1],[188,78],[151,94,1],[111,78],
      [111,111],[131,119],[153,122,-1],[178,118],[188,111],[151,61],[213,72],[213,113],[208,131,1],[218,131]
    ],[[0,1,2,3,4,5,6,7,0],[7,8,9,10,11,12,5],[13,14,15,16,17,15]]],
    blase:['Sprechblase',[
      [116,34],[185,34,1],[208,42],[219,60],[219,87,-1],[209,106],[189,114],[148,114],[112,138,1],
      [119,114],[99,110],[85,94],[82,61,-1],[94,43],[124,74],[150,74,1],[176,74]
    ],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,0],[14,15,16]]],
    brief:['Brief',[
      [81,49,-1],[150,45],[216,49,1],[219,93],[217,132,-1],[151,135],[83,132,1],[81,94],
      [124,83],[149,100,1],[175,83],[117,35],[152,25],[186,35]
    ],[[0,1,2,3,4,5,6,7,0],[0,8,9,10,2],[6,8],[4,10],[0,11,12,13,2]]],
    buch:['Buch',[
      [150,59,1],[126,46],[102,41],[78,42,-1],[77,118],[104,116],[131,124],[150,137,1],
      [171,124],[196,116],[222,118,-1],[221,42],[196,41],[171,46],[95,65],[114,66],[131,74],[171,96],[189,88],[206,87]
    ],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,0],[0,7],[14,15,16],[17,18,19]]],
    stift:['Stift',[
      [88,138,1],[92,129],[101,110],[138,76],[176,42,-1],[191,29],[207,46,1],[192,60],[154,94],[117,128,-1],[97,135],
      [109,119],[184,51],[134,139],[156,133],[178,139],[206,134,-1]
    ],[[0,1,2,3,4,5,6,7,8,9,10,0],[1,10],[2,11,9],[11,12],[4,12,7],[13,14,15,16]]],
    kran:['Kran',[
      [91,138],[108,138,1],[109,61],[119,29,-1],[129,61],[130,138],[149,138],[75,61,1],[77,46],[119,43],
      [176,51],[222,61,-1],[197,61],[197,108],[202,119],[197,127,1],[188,126],[184,119],[109,110],[129,86]
    ],[[0,1,2,3,4,5,6],[2,7,8,9,10,11,12,4,2],[1,18,19,2],[12,13,14,15,16,17]]],
    turm:['Leuchtturm',[
      [106,137],[128,132,-1],[136,78],[127,74],[138,69],[138,50],[127,49],[150,26,1],[173,49],[162,50],
      [162,69],[173,74],[164,78],[172,132,-1],[193,137],[150,60,1],[82,39],[81,75],[218,39],[219,75],[133,100],[168,110]
    ],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],[1,13],[3,11],[6,8],[20,21],[16,15,17],[18,15,19]]],
    rohr:['Fernrohr',[
      [84,83,-1],[100,76],[94,64],[179,31,1],[193,26],[210,63,-1],[195,70],[112,102],[106,91],[90,98],
      [143,90],[148,100,1],[118,141],[149,132],[185,141,-1],[229,21],[216,13],[223,32]
    ],[[0,1,2,3,4,5,6,7,8,9,0],[3,6],[10,11,12],[13,11,14],[16,15,17]]],
    tasse:['Tasse',[
      [92,72,1],[134,76],[188,72,-1],[185,90],[176,114],[157,129,1],[119,129],[102,114],[95,94],
      [205,71],[216,80],[215,95,1],[202,108],[181,111],[84,133,-1],[139,138],[196,133],
      [119,58],[111,45],[123,31,-1],[150,58],[160,45],[148,31],[155,20,1]
    ],[[0,1,2,3,4,5,6,7,8,0],[2,9,10,11,12,13,4],[14,15,16],[17,18,19],[20,21,22,23]]]
  };
  var WEG=[[52,122,1],[118,58,-1],[182,104,1],[248,40,-1]];
  function richtung(az,h){az*=R;h*=R;return[Math.sin(az)*Math.cos(h),Math.sin(h),-Math.cos(az)*Math.cos(h)]}
  function platz(p,b){
    var mitte=richtung(b.az,b.h),rechts=richtung(b.az+90,0),oben=richtung(b.az,b.h+90);
    var x=(p[0]-150)*.00255,y=(86-p[1])*.00255;
    return normal(mitte.map(function(v,i){return v+rechts[i]*x+oben[i]*y}));
  }

  /* ---- Selbsttest: vier Fragen, eine Empfehlung ---- */
  var F={
    wo:['Wobei brauchen Sie Hilfe?',[['web','Website: Online findet uns kaum jemand'],['chat','Website: Kundschaft stellt oft dieselben Fragen'],['auto','Büroarbeit mit KI: Im Büro wiederholt sich viel Arbeit'],['team','Schulung: Unser Team soll KI sicher nutzen'],['neu','Das weiß ich noch nicht']]],
    seite:['Haben Sie schon eine Website?',[['ja','Ja'],['alt','Ja, aber sie ist alt'],['nein','Nein']]],
    profil:['Wie steht es um Ihr Google-Profil?',[['gut','Es ist vollständig und aktuell'],['alt','Es ist unvollständig oder veraltet'],['nein','Wir haben keins oder wissen es nicht']]],
    aufgabe:['Um welche Arbeit geht es vor allem?',[['erechnung','E-Rechnungen ausstellen und empfangen'],['eingang','Eingangsrechnungen erfassen'],['angebot','Anfragen beantworten und Angebote schreiben'],['suche','In eigenen Unterlagen suchen'],['offen','Etwas anderes oder noch offen']]],
    oft:['Wie oft kommt das vor?',[['tag','Jeden Tag'],['woche','Ein paar Mal pro Woche'],['selten','Eher selten']]],
    team:['Wie viele Leute arbeiten bei Ihnen?',[['klein','1 bis 4'],['mittel','5 bis 20'],['gross','Mehr als 20']]],
    ki:['Arbeitet Ihr Team schon mit KI?',[['ja','Ja, regelmäßig'],['probiert','Einzelne haben es ausprobiert'],['nein','Noch gar nicht']]]
  };
  var T={erst:'Kostenloses Erstgespräch',check:'KI-Potenzialanalyse',wcheck:'Kostenloser Website-Check',web:'Neue Website',schul:'KI-Schulung fürs Team',chat:'KI-Assistent für die Website',google:'Google-Profil einrichten',erech:'E-Rechnung einrichten',eing:'Eingangsrechnungen',anfr:'Anfragen und Angebote',proj:'Größeres Projekt in Stufen'};
  function wegF(a){return a.wo==='web'?['wo','seite','profil','team']:a.wo==='neu'||a.wo==='team'?['wo','team','ki']:a.wo==='auto'?['wo','aufgabe','oft','team']:['wo','oft','team','ki']}
  // [Überschrift, Begründung, Knopf, Thema, Link, Linktext]
  function rat(a){
    if(a.wo==='web')return a.seite==='nein'
      ?['Beginnen Sie mit einer Website','Auf bis zu drei einfachen Seiten ist Platz für Leistungen, Kontakt und Angaben zu Ihrem Betrieb. Google-Profil und KI-Assistent können später dazukommen.','Website anfragen',T.web,'#preise','Was dabei ist']
      :a.seite==='ja'&&a.profil!=='gut'
      ?['Google-Profil einrichten','Ihre Website steht schon, beim Google-Profil fehlt etwas. Wir bringen Adresse, Öffnungszeiten, Leistungen und Fotos dort in Ordnung.','Google-Profil anfragen',T.google,'#google-profil','Was dabei ist']
      :['Kostenloser Website-Check','Wir sehen uns Ihre Website und Ihren Google-Eintrag an und schicken Ihnen die fünf wichtigsten Verbesserungen. Vielleicht brauchen Sie keine neue Seite.','Kostenlos anfordern',T.wcheck,'#check','Was wir uns ansehen'];
    if(a.wo==='team')return['KI-Schulung für Ihr Team',(a.ki==='ja'?'Ihr Team nutzt KI schon. Dann geht es vor allem um Datenschutz und das Prüfen der Ergebnisse.':'Ihr Team übt vier Stunden an Aufgaben aus dem eigenen Alltag.')+(a.team==='gross'?' Mehr als zehn Personen teilen wir in Gruppen auf.':''),'Schulung anfragen',T.schul,'#schulung','Was geübt wird'];
    if(a.wo==='neu')return a.team==='klein'
      ?['Kostenloses Erstgespräch','Ohne konkrete Aufgabe lohnt sich KI eher nicht. Erzählen Sie uns am Telefon, welche Arbeit bei Ihnen anfällt. Wir sagen Ihnen, ob wir helfen können.','Erstgespräch vereinbaren',T.erst,'#faq','Häufige Fragen']
      :a.ki==='ja'?['KI\u2011Potenzial\u00adanalyse','Ihr Team nutzt KI schon, es fehlt noch die passende Aufgabe. Wir gehen mit Ihnen bis zu drei Arbeitsabläufe durch. Danach bekommen Sie einen schriftlichen Bericht.','KI\u2011Potenzial\u00adanalyse anfragen',T.check,'#ki-potenzialanalyse','Was Sie bekommen']
      :['Beginnen Sie mit einer Schulung','Ihr Team übt vier Stunden an Aufgaben aus dem eigenen Alltag. Danach lässt sich besser entscheiden, wofür Sie KI einsetzen möchten.','Schulung anfragen',T.schul,'#schulung','Was geübt wird'];
    if(a.aufgabe==='erechnung')return['E-Rechnung einrichten','Wir richten Ihr Rechnungsprogramm so ein, dass es E-Rechnungen ausstellt, und testen das mit Ihnen. Ob Ihr Programm das kann, klären wir vorher im kostenlosen Erstgespräch.','E-Rechnung anfragen',T.erech,'#e-rechnung','Was dabei ist'];
    if(a.oft==='selten')return['KI lohnt sich hier eher nicht','Für Arbeit, die selten vorkommt, reicht oft eine gute Vorlage oder eine Checkliste. Wenn Sie unsicher sind, fragen Sie uns.','Kurz nachfragen',T.erst,'#faq','Häufige Fragen',1];
    if(a.wo==='chat')return a.oft==='tag'
      ?['Ein KI-Assistent für Ihre Website','Der Chat beantwortet häufige Fragen mit Angaben, die Sie freigeben. Weiß er etwas nicht, sagt er das und nennt Ihre Kontaktdaten.','Assistent anfragen',T.chat,'#demo','Demo ausprobieren']
      :['Kostenloser Website-Check','Bei ein paar Fragen pro Woche reicht es oft, wenn die Antworten gut sichtbar auf Ihrer Website stehen. Wir sehen uns kostenlos an, was dort fehlt.','Kostenlos anfordern',T.wcheck,'#demo','Assistent trotzdem testen'];
    if(a.aufgabe==='eingang')return['Eingangsrechnungen','Die KI liest Lieferfirma, Nummer, Datum und Betrag aus. Ihre Leute prüfen und geben frei. Bei einfachen Rechnungen reicht oft fertige Software, dann sagen wir Ihnen das.','Eingangsrechnungen anfragen',T.eing,'#eingangsrechnungen','Was dabei ist'];
    if(a.aufgabe==='angebot')return['Anfragen und Angebote','Die KI stellt die Angaben aus einer Anfrage zusammen und bereitet einen Entwurf nach Ihrer Vorlage vor. Preise legen Sie fest, verschickt wird erst nach Ihrer Freigabe.','Aufgabe besprechen',T.anfr,'#anfragen-angebote','Was dabei ist'];
    if(a.aufgabe==='suche')return a.team==='klein'
      ?['Beginnen Sie mit einer klaren Ablage','Bei bis zu vier Leuten ist eine eigene Suche mit KI meistens zu viel. Wenn die Suche trotz guter Ablage zu lange dauert, sprechen Sie uns an.','Erstgespräch vereinbaren',T.erst,'ki-fuer-unternehmen.html#wissensassistent','So arbeitet die Suche',1]
      :['Größeres Projekt in Stufen','Ihr Team fragt, die KI sucht die Antwort in Ihren Unterlagen und nennt die Fundstelle. Wir beginnen mit einer kleinen Stufe, danach entscheiden Sie, ob es weitergeht.','Projekt besprechen',T.proj,'ki-fuer-unternehmen.html#wissensassistent','So arbeitet die Suche'];
    return a.team==='klein'
      ?['Kostenloses Erstgespräch','Bei kleinen Teams reicht manchmal eine Einstellung in Programmen, die Sie schon haben. Das klären wir am Telefon. Die KI\u2011Potenzial\u00adanalyse empfehlen wir erst, wenn das nicht reicht.','Erstgespräch vereinbaren',T.erst,'#ki-potenzialanalyse','Was Sie bekommen']
      :['KI\u2011Potenzial\u00adanalyse','Wir gehen mit Ihnen und Ihren Leuten bis zu drei Arbeitsabläufe durch. Danach steht in einem schriftlichen Bericht, was sich lohnt und wovon wir abraten.','KI\u2011Potenzial\u00adanalyse anfragen',T.check,'#ki-potenzialanalyse','Was Sie bekommen'];
  }
  var ZIEL={};ZIEL[T.erst]='tasse';ZIEL[T.check]='lupe';ZIEL[T.wcheck]='rohr';ZIEL[T.web]='haus';ZIEL[T.schul]='hut';ZIEL[T.chat]='blase';ZIEL[T.google]='keimling';ZIEL[T.erech]='brief';ZIEL[T.eing]='buch';ZIEL[T.anfr]='stift';ZIEL[T.proj]='kran';

  /* ---- Zeichnen ---- */
  var KOPF='#version 300 es\nprecision highp float;\n',PROJ='uniform vec3 auge;uniform mat3 dreh;uniform vec2 opt,versatz;vec4 pr(vec3 p){vec3 q=dreh*p;return vec4(q.xy*opt-q.z*versatz,-q.z*.5,-q.z);}\n';
  var HV=KOPF+'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.9999,1.);}',HF=KOPF+'in vec2 u;uniform mat3 dreh;uniform vec2 opt,versatz;uniform float hell,zeit;uniform vec4 saal;uniform vec4 strahl,ziel;uniform sampler2D stadt;out vec4 o;\n'+
    'float zu(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+
    'float ra(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(zu(i),zu(i+vec3(1,0,0)),f.x),mix(zu(i+vec3(0,1,0)),zu(i+vec3(1,1,0)),f.x),f.y),mix(mix(zu(i+vec3(0,0,1)),zu(i+vec3(1,0,1)),f.x),mix(zu(i+vec3(0,1,1)),zu(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
    'float wo(vec3 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*ra(p);p=p*2.1+7.;w*=.5;}return s;}\n'+
    'void main(){vec3 d=normalize(transpose(dreh)*vec3((u-versatz)/opt,-1.));float h=asin(clamp(d.y,-1.,1.)),a=atan(d.x,-d.z);\n'+
    'vec3 c=mix(vec3(.05,.105,.22),vec3(.012,.022,.062),smoothstep(-.05,.75,h));c+=vec3(.16,.12,.13)*exp(-max(h,0.)*7.)*.55;\n'+
    // Milchstraße
    'vec3 n=normalize(vec3(.52,.62,.36));float b=dot(d,n);float w=wo(d*3.2+3.),v=wo(d*8.+w*2.);float m=exp(-pow(abs(b+(w-.5)*.22),2.)*18.);float k=smoothstep(.36,.66,wo(d*6.5+vec3(9.,2.,4.)))*exp(-pow(abs(b+.02),2.)*52.);\n'+
    'c+=(vec3(.15,.24,.42)*m*(.35+v*1.25)+vec3(.62,.32,.49)*pow(m,3.)*v*v*.77)*(1.-k*.78);c+=vec3(.2,.07,.17)*pow(max(wo(d*2.6+12.)-.45,0.),1.4)*2.1;c*=1.-hell*.29;\n'+
    // Gewölbe und umlaufende Jena-Projektion über der Voute. Der Raum bleibt
    // stehen, die Projektion dreht sich mit dem Blick. Eine Umdrehung = 2π.
    'float x=u.x*u.x,rand=saal.x-saal.y*x*(.64+.36*x),hoehe=rand-(1.-u.y)*.5;\n'+
    'vec2 vektor=vec2(u.x/opt.x,1.42-u.y);float winkel=atan(vektor.x,vektor.y);float z=length(vektor)*2.1;\n'+
    'vec2 fuge=abs(fract(vec2(winkel*4.8+.5,z*.8))-.5);float steg=smoothstep(.484,.499,max(fuge.x,fuge.y));\n'+
    'float licht=exp(-max(0.,hoehe)*9.);vec3 warm=vec3(1.,.51,.19);float auf=hell+.06;\n'+
    'c+=vec3(.044,.075,.132)*auf+warm*(.23*hell+.078)*licht; c+=steg*(.029+hell*.095)*(.35+licht)*vec3(.94,.8,.69);\n'+
    'c*=1.-.24*x-.12*smoothstep(.6,1.,u.y)-saal.w*.11;\n'+
    'float sy=.79-hoehe/(.135+.016*x);if(sy>0.&&sy<1.){vec4 s=textureLod(stadt,vec2(winkel*.255+a/6.2831853+.5,sy),0.);c=mix(c,c*(1.-s.a)+s.rgb*vec3(.72,.76,.9),.77-hell*.24);}\n'+
    'float oben=length(vec2(u.x*.75,(u.y+.48)*.53));c*=1.-.55*smoothstep(.86,1.06,oben);'+
    'c+=warm*(.12+hell*.34)*exp(-abs(oben-.985)*110.);'+
    'c+=warm*(.17+.24*hell)*exp(-abs(hoehe)*52.);\n'+
    // Strahl vom Projektor zum Sternbild, darin tanzt Staub
    'if(strahl.z>0.){vec2 e=vec2(opt.y/opt.x,1.),A=strahl.xy*e,B=ziel.xy*e,P=u*e,g=B-A;float l=max(.001,length(g)),t=dot(P-A,g)/(l*l),q=abs(dot(P-A,vec2(-g.y,g.x)/l)),br=mix(.004,ziel.z,clamp(t,0.,1.));float i=(1.-smoothstep(br*.15,br,q))*smoothstep(0.,.02,t)*(1.-smoothstep(.62,1.08,t));'+
    'float st=wo(vec3(P*5.,zeit*.13));i*=(.3+1.1*st*st*1.1)*(1.2-.8*t);c+=vec3(.52,.74,1.)*i*.46*strahl.z;}\n'+
    'c+=(zu(vec3(gl_FragCoord.xy,1.))-.5)/160.;o=vec4(c,1.);}';
  var SV=KOPF+PROJ+`
    in vec3 p;in vec4 e;uniform float zeit,gross,hell,kraft,art;
    out vec4 f;out float k;
    void main(){
      vec3 q=p-auge;gl_Position=pr(q);float d=length(q),s=e.x*gross;k=art;
      float fl=1.-.32*e.w*(.5+.5*sin(zeit*(1.2+e.z*3.)+e.z*40.));
      float an=1.-smoothstep(e.z*.8,e.z*.8+.16,hell);
      if(art>1.5){s=e.x*gross/d;an*=smoothstep(1.4,3.,d);fl=.62;}
      gl_PointSize=max(s,1.6);
      vec3 c=art==1.?mix(vec3(1.,.72,.35),vec3(.53,.78,1.),e.z):mix(vec3(1.,.82,.62),vec3(.72,.84,1.),e.z);
      f=vec4(c,e.y*fl*an*kraft*min(1.,s/1.6));
    }`,
    SF=KOPF+`
    in vec4 f;in float k;out vec4 o;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;
      vec3 c=f.rgb*(k>1.5?exp(-r*4.)*.5:exp(-r*7.)+.55*exp(-r*38.));
      if(k>.5&&k<1.5){
        float strahl=exp(-abs(q.x*q.y)*218.)*exp(-r*5.);
        c=f.rgb*(exp(-r*5.)*.26+exp(-r*42.)*.88+strahl*.72)+vec3(1.)*exp(-r*172.);
      }
      o=vec4(c*(1.-r)*f.a,0.);
    }`;
  var LV=KOPF+PROJ+`
    in vec3 p,r;in vec4 e;uniform float dick,zug;uniform vec2 mass;
    out vec2 u;out float t;
    void main(){
      vec4 a=pr(p-auge),b=pr(r-auge);
      vec2 A=a.xy/max(a.w,.01),B=b.xy/max(b.w,.01),g=normalize((B-A)*mass+1e-5);
      vec4 q=mix(a,b,e.x);q.xy+=vec2(-g.y,g.x)*e.y*dick/mass*q.w;
      gl_Position=min(a.w,b.w)<.05?vec4(3.,3.,1.,1.):q;
      u=e.xy;t=(zug*1.022-e.z)/max(.0001,e.w);
    }`,
    LF=KOPF+`
    in vec2 u;in float t;uniform float kraft;out vec4 o;
    void main(){
      float a=1.-smoothstep(t-.03,t+.03,u.x),q=abs(u.y);
      float g=exp(-q*q*7.)*.28+exp(-q*q*39.)*.76;
      g*=smoothstep(0.,.04,u.x)*(1.-smoothstep(.96,1.,u.x));
      float licht=exp(-pow(abs(u.x-t)*5.,2.))*step(t,1.03);
      o=vec4((vec3(1.,.78,.53)*g*a+vec3(1.,.94,.76)*licht*g*1.72)*kraft,0.);
    }`;

  // Übersetzt die Schattierer nebenher und meldet sich, wenn alles bereit ist. So stockt die Fahrt in die Kuppel nicht.
  function Buehne(c,fertig){
    var g=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return fertig(null);var par=g.getExtension('KHR_parallel_shader_compile'),alle=[],schlange=[];
    function P(v,f,namen){var p=g.createProgram(),x={p:p,U:{}};schlange.push(function(){[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);g.attachShader(p,s)});g.linkProgram(p)});alle.push(function(){if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);namen.split(' ').forEach(function(n){x.U[n]=g.getUniformLocation(p,n)})});alle.push(p);return x}
    function netz(p,d,l){var a=g.createVertexArray(),n=0;g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);var w=l.reduce(function(s,x){return s+x[1]},0);l.forEach(function(x){var i=g.getAttribLocation(p.p,x[0]);if(i>=0){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,x[1],g.FLOAT,false,w*4,n*4)}n+=x[1]});return{a:a,n:d.length/w}}
    var b={g:g,himmel:P(HV,HF,'dreh opt versatz hell zeit saal strahl ziel stadt'),stern:P(SV,SF,'auge dreh opt versatz zeit gross hell kraft art'),linie:P(LV,LF,'auge dreh opt versatz dick zug mass kraft'),netz:netz};
    // Ein Schattierer nach dem anderen, dazwischen kommt der Browser zum Zeichnen
    setTimeout(function warte(n){
      if(schlange.length){schlange.shift()();g.flush();return setTimeout(warte,eilig?50:260,0)}
      if(par&&n<240&&alle.some(function(p,i){return i%2&&!g.getProgramParameter(p,par.COMPLETION_STATUS_KHR)}))return setTimeout(warte,16,n+1);
      try{alle.forEach(function(f,i){if(!(i%2))f()})}catch(e){if(window.console)console.warn(e);b=null}fertig(b)},eilig?0:260,0);
  }

  var eilig=false,D,offen=false,B,Z={},SB=[],karte,liste,zurueck,opener,yaw=0,pitch=26,yz=0,pz=26,vy=0,fov=62,hell=0,wahl=-1,alt=-1,zieht=null,laeuft=false,zeit=0,vor=0,test=null,weg={n:0,z:0,b:{az:0,h:0}},eigen=true,zaeh=0,fein=1,bereit,pub,pro,pn=-1,mass=[1,1],zeigt=0;

  function bau(){
    D=document.createElement('dialog');D.className='kuppel';D.setAttribute('aria-labelledby','ku-h');
    saal=el('div','ku-saal');saal.setAttribute('aria-hidden','true');D.appendChild(saal);
    var c=el('canvas','ku-himmel');saal.appendChild(c);
    rand=el('canvas','ku-rand');saal.appendChild(rand);
    podest=el('i','ku-podest');saal.appendChild(podest);
    pro=el('i','ku-projektor');pub=el('i','ku-publikum');saal.appendChild(pro);saal.appendChild(pub);
    portal=el('canvas','ku-portal');portal.setAttribute('aria-hidden','true');D.appendChild(portal);
    funke=el('i','ku-funke');funke.setAttribute('aria-hidden','true');D.appendChild(funke);
    liste=el('div','ku-namen');liste.setAttribute('role','group');liste.setAttribute('aria-label','Leistungen als Sternbilder');D.appendChild(liste);
    var k=el('div','ku-kopf'),h=el('h2','','Planetarium');h.id='ku-h';h.tabIndex=-1;k.appendChild(h);k.appendChild(el('p','','Ziehen Sie den Himmel. Jedes Sternbild ist eine Leistung.'));D.appendChild(k);
    var zu=el('button','ku-zu');zu.type='button';zu.setAttribute('aria-label','Planetarium verlassen');zu.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span aria-hidden="true">Verlassen</span>';zu.addEventListener('click',schliessen);D.appendChild(zu);
    karte=el('div','ku-karte');karte.setAttribute('aria-live','polite');karte.hidden=true;D.appendChild(karte);
    var fu=fuss=el('div','ku-fuss'),l=el('button','ku-pfeil'),t=el('button','btn btn-line ku-frage','Welcher Einstieg passt?'),r=el('button','ku-pfeil');[l,t,r].forEach(function(b){b.type='button';fu.appendChild(b)});
    [[l,'Vorheriges Sternbild','M15 5l-7 7 7 7',-1],[r,'Nächstes Sternbild','M9 5l7 7-7 7',1]].forEach(function(x){x[0].setAttribute('aria-label',x[1]);x[0].innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+x[2]+'"/></svg>';x[0].addEventListener('click',function(){waehle(((wahl<0?naechstes(x[3]):wahl+x[3])+SB.length)%SB.length)})});
    t.addEventListener('click',function(){frage(true)});D.appendChild(fu);
    var liste_=document.getElementById('kuppel-daten').content.querySelectorAll('li'),anzahl=liste_.length;
    [].forEach.call(liste_,function(li,i){
      var f=FORM[li.dataset.b],s={form:li.dataset.b,f:f,az:i*360/anzahl,h:[37,24,43,30][i%4],li:li,z:0,k:.3,name:li.querySelector('b').textContent};
      var b=el('button','ku-name');b.type='button';b.appendChild(el('b','',s.name));b.appendChild(el('small','',f[0]));b.addEventListener('click',function(){if(!gezogen)waehle(i)});b.addEventListener('focus',function(){if(B&&b.matches(':focus-visible')&&wahl<0){eigen=false;drehe(s.az,s.h-8)}});liste.appendChild(b);s.b=b;SB.push(s)});
    document.body.appendChild(D);
    D.addEventListener('click',function(e){
      if(e.target.closest('.ku-zu,.ku-karte,.ku-fuss,.ku-name'))return;
      if(!ziel)fertig();else if(!angekommen){reise=1;los()}
    });
    D.addEventListener('cancel',function(e){e.preventDefault();schliessen()});
    D.addEventListener('keydown',function(e){if(!B||!angekommen||e.target.closest('.ku-karte'))return;var x={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!x)return;e.preventDefault();eigen=false;yz+=x[0];pz=klemm(pz+x[1],8,72);if(ruhig){yaw=yz;pitch=pz}los()});
    var gezogen=false,sx=0,sy=0,lx=0,lt=0;
    D.addEventListener('pointerdown',function(e){if(!B||!angekommen||!ziel||e.button||zieht||e.target.closest('.ku-karte,.ku-fuss,.ku-zu'))return;zieht=e.pointerId;gezogen=false;sx=lx=e.clientX;sy=e.clientY;lt=e.timeStamp;vy=0;eigen=false});
    D.addEventListener('pointermove',function(e){if(e.pointerId!==zieht)return;if(!gezogen){if(Math.hypot(e.clientX-sx,e.clientY-sy)<7)return;gezogen=true;D.classList.add('zieht');try{D.setPointerCapture(zieht)}catch(x){}}
      var g=fov/D.clientHeight,dt=Math.max(1,e.timeStamp-lt),dx=e.clientX-lx;lx=e.clientX;lt=e.timeStamp;yz-=dx*g*1.15;pz=klemm(pz+(e.clientY-sy)*g,6,76);sy=e.clientY;yaw=yz;pitch=pz;vy=.7*vy+.3*(-dx*g*1.15/dt*16);los()});
    function lass(e){if(e.pointerId!==zieht)return;zieht=null;D.classList.remove('zieht');if(e.timeStamp-lt>90||ruhig)vy=0;setTimeout(function(){gezogen=false},0);los()}
    D.addEventListener('pointerup',lass);D.addEventListener('pointercancel',lass);
    addEventListener('resize',function(){if(!offen)return;if(wahl>=0)blick(SB[wahl]);los()});document.addEventListener('visibilitychange',function(){if(offen)los()});
    D.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)!=='#')return;e.preventDefault();schliessen(true);var z=document.querySelector(h);if(z)requestAnimationFrame(function(){z.scrollIntoView();if(h==='#kontakt'){var n=document.getElementById('f-name');if(n&&matchMedia('(pointer:fine)').matches)n.focus({preventScroll:true})}})});
    bereit=new Promise(function(j){Buehne(c,function(x){B=x;if(!B){ersatz(c);return j()}welt().then(j)})});
  }
  function ersatz(c){
    B=null;D.classList.add('karg');c.remove();
    SB.forEach(function(s){s.b.tabIndex=0;s.b.style.transform=''});
  }
  function lade(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b,{colorSpaceConversion:'none'})})}
  function welt(){
    var g=B.g,s=1,i,d=[],zu=function(){s=(s*16807)%2147483647;return s/2147483647};
    B.quad=B.netz(B.himmel,[-1,-1,3,-1,-1,3],[['p',2]]);
    var n=normal([.52,.62,.36]);
    for(i=0;i<7200;i++){var a=zu()*6.283,y=zu()*1.08-.08,q=Math.sqrt(1-y*y),v=[q*Math.sin(a),y,q*Math.cos(a)];
      if(i%5<2){var k=(v[0]*n[0]+v[1]*n[1]+v[2]*n[2])*(1-.16*zu()*zu());v=normal([v[0]-n[0]*k*.86,v[1]-n[1]*k*.86,v[2]-n[2]*k*.86]);if(v[1]<-.02)v[1]*=-1}
      var hl=Math.pow(zu(),7),r=26+zu()*18;d.push(v[0]*r,v[1]*r,v[2]*r,1.65+hl*5.7,.4+.58*hl+.2*zu(),zu(),zu())}
    B.sterne=B.netz(B.stern,d,[['p',3],['e',4]]);d=[];
    for(i=0;i<520;i++){var w=zu()*6.283,rr=3.2+zu()*15,hh=-1+zu()*9;d.push(Math.sin(w)*rr,hh,Math.cos(w)*rr,26+zu()*46,.10+.3*zu(),zu(),1)}
    B.staub=B.netz(B.stern,d,[['p',3],['e',4]]);
    // Die Laufzeit jedes Abschnitts richtet sich nach seiner Bogenlänge.
    // So bleibt die Lichtspitze auch auf den engen Bögen der Tasse ruhig.
    function linien(b,f,l){
      var o=[],laenge=0,stuecke=[],punkte=f.map(function(p){
        return platz(p,b).map(function(x){return x*30});
      });
      l.forEach(function(zug){
        for(var i=1;i<zug.length;i++){
          var p=punkte[zug[i-1]],q=punkte[zug[i]],lang=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
          stuecke.push([p,q,laenge,lang]);laenge+=lang;
        }
      });
      stuecke.forEach(function(s){
        [[0,-1],[1,-1],[0,1],[0,1],[1,-1],[1,1]].forEach(function(e){
          o.push.apply(o,s[0]);o.push.apply(o,s[1]);o.push(e[0],e[1],s[2]/laenge,s[3]/laenge);
        });
      });
      return B.netz(B.linie,o,[['p',3],['r',3],['e',4]]);
    }
    function punkte(b,f){
      var o=[];f.forEach(function(p,j){
        var haupt=p[2],farbe=haupt?(haupt>0?.02:.98):.29+(j*13%9)/18;
        var radius=haupt?(haupt>0?51:44):14+(j*37%12);
        var licht=haupt?1.32:.58+(j*17%8)*.04;
        o.push.apply(o,platz(p,b).map(function(x){return x*30}));o.push(radius,licht,farbe,haupt?.23:.54);
      });return B.netz(B.stern,o,[['p',3],['e',4]]);
    }
    SB.forEach(function(b){b.l=linien(b,b.f[1],b.f[2]);b.p=punkte(b,b.f[1])});
    B.schnuppen=[0,1,2,3,4,5,6,7].map(function(i){return linien({az:i*45-22+zu()*18,h:44+zu()*16},i%2?[[40,10],[262,128]]:[[268,16],[60,120]],[[0,1]])});
    weg.l=[0,1,2].map(function(j){return linien(weg.b,WEG,[[j,j+1]])});
    weg.p=WEG.map(function(p){return punkte(weg.b,[p])});
    var t=g.createTexture();B.stadt=t;g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));
    return probe();
  }
  // Himmel, Projektor und Publikum werden erst geladen, wenn jemand wirklich hineinmöchte
  var teile={};
  function torLaden(){
    if(teile.laden)return;
    teile.laden=Promise.all(['fluegel','wand','pfeiler'].map(function(name){
      var i=teile[name]=new Image();
      i.src='img/welt/kuppel-'+name+'.avif?v=saal1';
      return i.decode?i.decode():new Promise(function(ok,nein){i.onload=ok;i.onerror=nein});
    })).then(function(){teile.da=true},function(){teile.fehler=true});
  }
  function bilder(){
    if(!ruhe())torLaden();
    return bilder.p||(bilder.p=bereit.then(function(){if(!B)return;return Promise.all([lade('img/welt/rundum.avif?v=saal1').then(stadt).catch(function(){})].concat([pro,pub].map(function(e){var m=(getComputedStyle(e).backgroundImage.match(/url\("?([^")]+)/)||[])[1],i=new Image();if(!m||!i.decode)return 0;i.src=m;bilder.halt=(bilder.halt||[]).concat(i);return i.decode().catch(function(){})})))}));
  }
  // Das Rundumbild kommt in Streifen auf die Grafikkarte, sonst stockt die laufende Kamerafahrt
  function stadt(q){
    var g=B.g,n=8,h=Math.ceil(q.height/n),t=g.createTexture();
    g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,q.width,q.height);
    [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(e){g.texParameteri(g.TEXTURE_2D,e[0],e[1])});
    return new Promise(function(fertig){(function streifen(i){
      if(i===n||!B||g.isContextLost()){if(B){g.deleteTexture(B.stadt);B.stadt=t;los()}q.close();return fertig()}
      var y=i*h,z=Math.min(h,q.height-y);if(z<=0)return streifen(n);
      createImageBitmap(q,0,y,q.width,z,{premultiplyAlpha:'premultiply',colorSpaceConversion:'none'}).then(function(k){g.bindTexture(g.TEXTURE_2D,t);g.texSubImage2D(g.TEXTURE_2D,0,0,y,g.RGBA,g.UNSIGNED_BYTE,k);k.close();g.flush();setTimeout(streifen,24,i+1)},fertig)})(0)});
  }
  // Alles einmal unsichtbar zeichnen, damit die Grafikkarte beim Betreten nichts mehr vorbereiten muss
  function probe(){
    var g=B.g,c=g.canvas,gr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.5);c.width=Math.round(innerWidth*gr);c.height=Math.round(innerHeight*gr);g.viewport(0,0,1,1);
    var l=[[B.himmel,B.quad,g.TRIANGLES],[B.linie,SB[0].l,g.TRIANGLES],[B.stern,B.sterne,g.POINTS]];
    return new Promise(function(j){(function eins(i){if(!l[i]||offen)return j();if(i){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE)}g.useProgram(l[i][0].p);g.bindVertexArray(l[i][1].a);g.drawArrays(l[i][2],0,3);g.flush();setTimeout(eins,eilig?30:200,i+1)})(0)});
  }
  function normal(v){var l=Math.hypot(v[0],v[1],v[2]);return v.map(function(x){return x/l})}
  function naechstes(r){var b=0,d=999;SB.forEach(function(s,i){var x=Math.abs(((s.az-yaw)%360+540)%360-180);if(x<d){d=x;b=i}});return b}
  function drehe(az,h){yz=yaw+(((az-yaw)%360+540)%360-180);pz=klemm(h,wahl>=0?-40:6,76);vy=0;if(ruhig){yaw=yz;pitch=pz}los()}
  function projiziere(v){ // Richtung -> Bildpunkte, Tiefe
    var m=Z.m,q=[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];if(q[2]>-.05)return null;return[((q[0]*Z.opt[0]/-q[2]+vx)*.5+.5)*mass[0],(.5-(q[1]*Z.opt[1]/-q[2]+vh)*.5)*mass[1]]}
  function los(){if(!laeuft&&offen&&!document.hidden){laeuft=true;requestAnimationFrame(male)}}
  function male(j){
    laeuft=false;if(!offen)return;var dt=vor?klemm((j-vor)/1000,.001,.075):.016;if(vor&&j-vor<400){zaeh=Math.max(0,zaeh+(j-vor>40?2:j-vor>27?1:-.5));if(zaeh>30){zaeh=0;fein=Math.max(.45,fein*.7);if(fein<.5)eigen=false}}vor=j;
    var pause=document.documentElement.classList.contains('still'),w=D.clientWidth,h=D.clientHeight;
    schritt=dt;mass=[w,h];if(!reiseBild(dt,w,h))return;
    if(!ruhig&&!pause)zeit+=dt;
    var u=reise,rein=weich(.43,.99,u);hell=1-weich(.49,.975,u);
    if(u<.335){funke.style.opacity=0;los();return}
    if(!zieht){if(Math.abs(vy)>.01){yz+=vy;vy*=Math.pow(.94,dt*60)}else vy=0;if(eigen&&u>=1&&!ruhig&&!pause&&wahl<0&&!test)yz+=dt*1.1}
    var f=ruhig?1:1-Math.pow(.0016,dt);yaw+=(yz-yaw)*(zieht?1:f);pitch+=(pz-pitch)*(zieht?1:f);
    // Nur ein sanftes Aufrichten im Saal. Über kurzen Karten gewinnt der
    // Himmel Platz, ohne das gewählte Sternbild hinter die Karte zu schieben.
    var blickfeld=rahmen(w,h),weit=w<h?77:63;
    var dx=0,dy=0;
    if(wahl>=0){
      dx=2*blickfeld.x/w-1;dy=1-2*blickfeld.y/h;
      weit=2*Math.atan(.5*h/blickfeld.weite)/R;
    }
    var schub=ruhig||u<1&&ziel?1:f;
    vx+=(dx-vx)*schub;vh+=(dy-vh)*schub;fov+=(weit-fov)*schub;
    var P=(pitch-(1-rein)*14)*R,Y=(yaw-(1-rein)*7)*R,cy=Math.cos(Y),sy=Math.sin(Y),cp=Math.cos(P),sp=Math.sin(P),t=1/Math.tan((fov+(1-rein)*14)*R/2);
    // m: Spalten der Drehmatrix; Zeile 0 rechts, Zeile 1 oben, Zeile 2 nach hinten
    Z.opt=[t*h/w,t];Z.m=[cy,-sy*sp,-sy*cp, 0,cp,-sp, sy,cy*sp,cy*cp];
    if(B&&B.g.isContextLost())ersatz(B.g.canvas);
    // Der Mittelpunkt der Windrose löst sich von den Türen und wird zum Dachstern.
    if(kompass&&bahn&&u<.95){
      var stern=projiziere(platz(SB[0].f[1][2],SB[0])),zug=weich(.418,.709,u);
      if(!stern||stern[0]<0||stern[0]>w||startTest||!ziel)stern=[w*.5,h*.31];
      var fx=kompass[0]+(stern[0]-kompass[0])*zug,fy=kompass[1]+(stern[1]-kompass[1])*zug;
      funke.style.transform='translate(-50%,-50%) translate('+fx+'px,'+fy+'px) scale('+(1-.42*zug)+')';
      funke.style.opacity=weich(.345,.426,u)*(1-weich(.69,.94,u));
    }else funke.style.opacity=0;
    if(B){
      var saalWerte=raum(w,h,u,blickfeld),antwortbild=test&&spur(w,h,blickfeld);
      var gr=Math.min(devicePixelRatio||1,w<700?2:1.5)*fein,W=Math.round(w*gr),H_=Math.round(h*gr),c=B.g.canvas,g=B.g;if(c.width!==W||c.height!==H_){c.width=W;c.height=H_}g.viewport(0,0,W,H_);
      var auge=[-Math.sin(Y)*2.4,.0,Math.cos(Y)*2.4+5*(1-rein)];
      g.disable(g.BLEND);g.useProgram(B.himmel.p);var U=B.himmel.U;g.uniform4fv(U.saal,saalWerte);g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform2f(U.versatz,vx,vh);g.uniform1f(U.hell,hell);g.uniform1f(U.zeit,zeit);
      var zs=wahl>=0?SB[wahl]:null,zi=zs&&projiziere(richtung(zs.az,zs.h)),st=0;if(zs&&zi){st=weich(0,.35,zs.z);g.uniform4f(U.strahl,proX/w*2-1,1-proY/h*2,st,0);g.uniform4f(U.ziel,zi[0]/w*2-1,1-zi[1]/h*2,.155*t/1.7,0)}else g.uniform4f(U.strahl,0,0,0,0);
      g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,B.stadt);g.uniform1i(U.stadt,0);g.bindVertexArray(B.quad.a);g.drawArrays(g.TRIANGLES,0,3);
      g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
      g.useProgram(B.linie.p);U=B.linie.U;g.uniform3fv(U.auge,[0,0,0]);g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform2f(U.versatz,vx,vh);g.uniform2f(U.mass,W,H_);
      SB.forEach(function(b,i){var an=i===wahl;b.z=ruhig?(an?1:0):an?Math.min(1,b.z+dt/1.42):b.z*(1-Math.min(1,dt*6));var gz=u>=1||ruhig?1:weich(.61,.96,u);b.k+=((an?1:wahl>=0||test?.09:.87)-b.k)*(ruhig?1:Math.min(1,dt*5));
        g.uniform1f(U.dick,(an?6.2:4.5)*gr);
        if(an){g.uniform1f(U.zug,1);g.uniform1f(U.kraft,.16);g.bindVertexArray(b.l.a);g.drawArrays(g.TRIANGLES,0,b.l.n);g.uniform1f(U.zug,b.z);g.uniform1f(U.kraft,.74)}else{g.uniform1f(U.zug,gz);g.uniform1f(U.kraft,b.k*gz*.61)}
        g.bindVertexArray(b.l.a);g.drawArrays(g.TRIANGLES,0,b.l.n)});
      if(test&&weg.l){
        g.uniformMatrix3fv(U.dreh,false,antwortbild.m);g.uniform2fv(U.opt,antwortbild.opt);g.uniform2f(U.versatz,0,0);
        weg.z+=(weg.n-weg.z)*(ruhig?1:Math.min(1,dt*5));g.uniform1f(U.dick,8*gr);weg.l.forEach(function(l,i){var z=klemm(weg.z-1-i,0,1);if(z<=0)return;g.uniform1f(U.zug,z);g.uniform1f(U.kraft,.9);g.bindVertexArray(l.a);g.drawArrays(g.TRIANGLES,0,l.n)})}
      // Selten eine Sternschnuppe, dort wo man gerade hinsieht
      if(!ruhig&&!pause&&!test&&u>=1){schnuppe.t-=dt;if(schnuppe.t<-1.1){schnuppe.t=9+Math.random()*13;schnuppe.i=((Math.round(yaw/45)+(Math.random()<.5?0:1))%8+8)%8}
        if(schnuppe.t<0){var sq=-schnuppe.t,sl=B.schnuppen[schnuppe.i];g.uniform1f(U.dick,4.2*gr);g.uniform1f(U.zug,Math.min(1,sq/.5));g.uniform1f(U.kraft,1-weich(.35,1.05,sq));g.bindVertexArray(sl.a);g.drawArrays(g.TRIANGLES,0,sl.n)}}
      g.useProgram(B.stern.p);U=B.stern.U;g.uniform3fv(U.auge,auge);g.uniformMatrix3fv(U.dreh,false,Z.m);g.uniform2fv(U.opt,Z.opt);g.uniform2f(U.versatz,vx,vh);g.uniform1f(U.zeit,zeit);g.uniform1f(U.gross,gr);g.uniform1f(U.hell,hell*.37);g.uniform1f(U.kraft,1);g.uniform1f(U.art,0);g.bindVertexArray(B.sterne.a);g.drawArrays(g.POINTS,0,B.sterne.n);
      g.uniform1f(U.art,2);g.uniform1f(U.gross,gr*t);g.bindVertexArray(B.staub.a);g.drawArrays(g.POINTS,0,B.staub.n);
      g.uniform3fv(U.auge,[0,0,0]);g.uniform1f(U.art,1);g.uniform1f(U.gross,gr*(w<700?.72:.9));SB.forEach(function(b,i){g.uniform1f(U.kraft,(test?.024:.085)+.96*b.k);g.uniform1f(U.gross,gr*(w<700?.78:.97)*(.79+.23*b.z));g.bindVertexArray(b.p.a);g.drawArrays(g.POINTS,0,b.p.n)});
      if(test&&weg.p){
        g.uniformMatrix3fv(U.dreh,false,antwortbild.m);g.uniform2fv(U.opt,antwortbild.opt);g.uniform2f(U.versatz,0,0);
        weg.p.forEach(function(p,i){g.uniform1f(U.kraft,i<weg.n?1.34:.58);g.uniform1f(U.gross,gr*(i<weg.n?1+.7*Math.sin(Math.PI*klemm(weg.z-i,0,1)):.62));g.bindVertexArray(p.a);g.drawArrays(g.POINTS,0,1)});}
      // Nur vollständige, freie Beschriftungen sind mit Tab erreichbar.
      var kopf=D.querySelector('.ku-kopf').getBoundingClientRect();
      SB.forEach(function(b,i){
        var p=projiziere(richtung(b.az,b.h-10.6)),br=b.b.offsetWidth/2+5;
        var an=!!(p&&p[0]>=br&&p[0]<=w-br&&p[1]>(p[0]-br<kopf.right?kopf.bottom+5:78)&&
          p[1]+b.b.offsetHeight<Math.min(h-92,proY+(Math.abs(p[0]-w/2)>br+proH*.2?h*.07:0))&&
          angekommen&&!test&&wahl<0);
        if(b.da!==an){b.da=an;b.b.classList.toggle('da',an);b.b.tabIndex=an?0:-1}
        if(p&&(an||b.b===document.activeElement))b.b.style.transform='translate(-50%,0) translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px)';
      });
    }
    var ruht=(ruhig||!B)&&u>=1&&Math.abs(yz-yaw)+Math.abs(pz-pitch)<.01;if(!ruht||B&&SB.some(function(b,i){return Math.abs(b.z-(i===wahl?1:0))>.01}))los();else vor=0;
  }
  var proH=300,proY=0,proX=0,vx=0,vh=0,fuss;

  function kopie(q,ziel){[].forEach.call(q.childNodes,function(n){ziel.appendChild(document.importNode(n,true))});return ziel}
  function knoepfe(thema,text,mehr,mt){var b=el('div','btns'),k=el('a','btn btn-amber',text),l=el('a','mehr-l',mt);k.href='#kontakt';k.setAttribute('data-thema',thema);l.href=mehr;b.appendChild(k);b.appendChild(l);return b}
  // Der optische Mittelpunkt folgt dem freien Ausschnitt. Die Sterne bleiben
  // in ihrer Tangentialebene, auch wenn am Handy nur wenig Höhe übrig ist.
  function rahmen(w,h){
    var r=!ziel||karte.hidden?null:karte.getBoundingClientRect();
    var quer=h<=520&&w>h,neben=r&&(quer||w>900&&!test);
    var hoch=r&&!neben,platz=hoch?r.top:h;
    var ger=Math.min(h*.405,420,w*.84)*(hoch?(platz<h*.46?.43:.55):1);
    var x=neben?r.left*.52:w*.5,oben=quer?64:w<=900?70:120;
    var unten=hoch?platz-.395*ger-12:h*.605;
    var weite=Math.min(h*.82,(neben?r.left-24:w-(w<=900?96:24))/.411,Math.max(100,(unten-oben)/.331));
    return {x:x-(hoch&&!test?Math.min(14,w*.04):0),y:oben+(unten-oben)*.48,weite:weite,hoehe:ger,
      px:quer&&neben?x:w*.5,py:hoch?platz-.395*ger:h,neben:neben};
  }
  function blick(s){drehe(s.az,s.h)}
  function zeigeKarte(){karte.hidden=false;D.classList.add('mit-karte');karte.scrollTop=0}
  function waehle(i,rat){
    var s=SB[i];wahl=i;s.z=0;eigen=false;if(!rat)test=null;SB.forEach(function(b,k){b.b.setAttribute('aria-pressed',k===i)});
    karte.textContent='';karte.className='ku-karte'+(rat?' ergebnis':'');var h=el('h3','',rat?rat[0]:s.name);h.tabIndex=-1;karte.appendChild(h);
    karte.appendChild(rat?el('p','',rat[1]):kopie(s.li.querySelector('p'),el('p')));
    var pr=el('p','price');if(rat){pr.appendChild(el('span','ku-bild',s.name+': '))}kopie(s.li.querySelector('span.pr'),pr);karte.appendChild(pr);
    var a=s.li.querySelector('a');karte.appendChild(rat?knoepfe(rat[3],rat[2],rat[4],rat[5]):knoepfe(s.li.dataset.t,'Anfragen',a.getAttribute('href'),a.textContent));
    var z=el('button','zurueck',rat?'Noch einmal':'Ganzer Himmel');z.type='button';z.addEventListener('click',function(){if(rat)frage(true);else frei(true)});karte.appendChild(z);
    zeigeKarte();blick(s);h.focus({preventScroll:true});los();
  }
  function frei(fokus){var s=SB[wahl];wahl=-1;test=null;karte.hidden=true;D.classList.remove('mit-karte','mit-frage');SB.forEach(function(b){b.b.removeAttribute('aria-pressed')});if(s){drehe(s.az,Math.max(20,s.h-10));if(fokus)s.b.focus({preventScroll:true})}los()}
  /* Selbsttest: Jede Antwort entzündet einen Stern. Die nächste Frage steht sofort und ohne Verschieben da, deshalb geht auch schnelles Tippen nicht verloren. */
  function frage(neu,fokus){
    if(neu){test={a:{},n:0};wahl=-1;weg.z=0;pz=D.clientWidth<D.clientHeight?26:32;if(ruhig)pitch=pz;eigen=false}
    var a=test.a,w=wegF(a),n=weg.n=test.n;D.classList.add('mit-frage');
    if(n>=w.length){var r=rat(a),i=0,f=r[6]?'tasse':ZIEL[r[3]]||'tasse';SB.forEach(function(s,k){if(s.form===f)i=k});setTimeout(function(){if(test&&test.a===a&&test.n===n){test=null;D.classList.remove('mit-frage');waehle(i,r)}},ruhig?0:650);
      karte.textContent='';karte.appendChild(el('h3','','Die Sterne ordnen sich …'));los();return}
    var q=F[w[n]],fs=el('fieldset','frage'),g=el('legend','',q[0]),o=el('div','antworten');g.tabIndex=-1;fs.appendChild(g);
    q[1].forEach(function(x){var b=el('button','antwort',x[1]);b.type='button';b.addEventListener('click',function(){if(!test||test.n!==n)return;a[w[n]]=x[0];test.n++;frage(false)});o.appendChild(b)});fs.appendChild(o);
    var u=el('p','schritt','Frage '+(n+1)+' von '+(a.wo?w.length:4)),z=el('button','zurueck',n?'Zurück':'Abbrechen');z.type='button';z.addEventListener('click',function(){if(n){test.n--;delete a[w[n-1]];frage(false)}else{frei();fuss.querySelector('.ku-frage').focus({preventScroll:true})}});u.appendChild(z);
    karte.textContent='';karte.className='ku-karte';karte.appendChild(fs);karte.appendChild(u);zeigeKarte();if(g.offsetWidth>=0)g.focus({preventScroll:true});los();
  }

  // Halbrunder Kuppelfuß. Die Krümmung entspricht dem unteren Rand der
  // Stadtprojektion im Schattierer. Nur bei Größenwechsel neu zeichnen.
  function kuppelrand(w,h,krumm){
    var g=rand.getContext('2d'),px=Math.min(devicePixelRatio||1,2,2250/w);
    if(rand.width===Math.round(w*px)&&rand.height===Math.round(h*.58*px))return;
    rand.width=Math.round(w*px);rand.height=Math.round(h*.58*px);
    rand.style.height=h*.58+'px';g.scale(px,px);
    var b=h*.208,q=klemm(Math.min(h,w*1.35)/800,.55,1.65);
    function y(x){var t=x*2/w-1;return b-krumm*h*t*t*(.64+.36*t*t)}
    function pfad(x0,x1,z,u){
      g.beginPath();
      for(var i=0;i<=100;i++){var x=x0+(x1-x0)*i/100;g.lineTo(x,y(x)+z*q)}
      for(var j=100;j>=0;j--){var x=x0+(x1-x0)*j/100;g.lineTo(x,y(x)+u*q)}
      g.closePath();
    }
    function band(z,u,farbe){
      pfad(-1,w+1,z,u);g.fillStyle=farbe;g.fill();
    }
    function glanz(x,v,r,c){
      var l=g.createRadialGradient(x,v,0,x,v,r);l.addColorStop(0,c);l.addColorStop(1,'rgba(255,153,73,0)');
      g.fillStyle=l;g.fillRect(x-r,v-r,r*2,r*2);
    }
    var l=g.createLinearGradient(0,b*.5,0,b+h*.23);
    l.addColorStop(0,'#1c344b');l.addColorStop(.4,'#10233a');l.addColorStop(1,'#050a19');
    pfad(-1,w+1,0,h/q);g.fillStyle=l;g.fill();
    // Akustikpaneele, Messingkante und das Licht aus der umlaufenden Voute
    var anzahl=Math.ceil(w/(92*q))*2+1;
    for(var i=0;i<anzahl;i++){
      var x=w*(.5+.56*Math.sin((i/anzahl-.5)*2.32)),nx=w*(.5+.56*Math.sin(((i+1)/anzahl-.5)*2.32));
      pfad(x+q,nx-q,9,92);g.fillStyle=i%2?'#75453955':'#a35d3944';g.fill();
      if(i%2===0){
        glanz(x,y(x)+18*q,42*q,'#ffa54177');
        g.fillStyle='#ffcb84';g.beginPath();if(g.roundRect)g.roundRect(x-1.6*q,y(x)+13*q,3.2*q,11*q,1.5*q);else g.rect(x-1.6*q,y(x)+13*q,3.2*q,11*q);g.fill();
      }
    }
    band(-4,1,'#342626');band(-3,-1,'#af8060');
    g.shadowColor='#ff9939';g.shadowBlur=14*px;band(0,3.5,'#ffb457');g.shadowBlur=0;
    band(.3,1.5,'#ffedbc');band(4,8,'#251d24');band(7,8,'#a56443');band(35,38,'#0c1829');
    for(var i=0;i<24;i++)glanz(i*w/23,y(i*w/23),q*42,'#ff90352d');
  }

  function raum(w,h,u,feld){
    var v=weich(.43,.98,u),k=klemm(w/h*.098,.078,.164);
    var ring=.753+.116*(1-v)+klemm((pitch-24)*.004,-.05,.26);
    var ps=klemm(Math.min(w*1.55,h*1.38),w,Math.max(w,h*1.3));
    kuppelrand(w,h,k);
    rand.style.transform='translateY('+((ring-.208)*h).toFixed(2)+'px)';
    var nah=.63+.37*weich(.48,1,u);
    pub.style.width=(ps*1.11).toFixed(1)+'px';
    pub.style.transform='translateX(-50%) translate('+klemm((yaw-yz)*1.5,-w*.04,w*.04).toFixed(1)+'px,'+
      (ring*h-3+(1-nah)*h*.135).toFixed(1)+'px) scale('+nah.toFixed(3)+')';
    var zielH=feld.hoehe,zielY=Math.min(ring*h-zielH*.27,feld.py);
    var r=ruhig||u<1&&ziel?1:1-Math.pow(.00001,schritt);
    proX+=(feld.px-proX)*r;proH+=(zielH*(.51+.49*v)-proH)*r;proY+=(zielY-proY)*r;
    podest.style.width=(proH*.76).toFixed(1)+'px';
    podest.style.transform='translate(-50%,-50%) translate('+(proX-w/2).toFixed(1)+'px,'+(proY+proH*.69).toFixed(1)+'px)';
    pro.style.height=proH.toFixed(1)+'px';
    pro.style.transform='translate(-50%,-16.2%) translate('+proX.toFixed(1)+'px,'+proY.toFixed(1)+'px)';
    var n=((Math.round(yaw/5)%9)+9)%9;if(n!==pn){pn=n;pro.style.backgroundPosition=n/8*100+'% 0'}
    saal.style.setProperty('--licht',(1+hell*.84).toFixed(3));
    return [ring,k,v,wahl>=0||test?1:0];
  }

  function spur(w,h,feld){
    // Ruhige Hilfsprojektion vor dem beweglichen Himmel, immer über der Frage.
    var oben=D.querySelector('.ku-kopf').getBoundingClientRect().bottom+12;
    var unten=Math.min(feld.py-12,h*.61);
    var hoehe=klemm(unten-oben,45,h*.28),s=Math.min(feld.x*5.4,hoehe*5.15,1480);
    var opt=[s/w,s/h],y=1-(oben+unten)/h,x=2*feld.x/w-1;
    return {m:[1,0,0,0,1,0,-x/opt[0],-y/opt[1],1],opt:opt};
  }

  // Gleicher Weg in beiden Richtungen. Die Zielpunkte sind die Mitte der Vorhalle
  // und ihre Breite im jeweiligen unbeschnittenen Bild aus der Werkstatt.
  function anreise(von){
    var held=document.querySelector('.buehne'),unten=!von.matches('.k-auf');
    var bild=unten?document.querySelector('.stern-bild'):held.querySelector('.b-bild');
    var abschnitt=unten?bild.parentElement:held;
    var schriften=document.querySelectorAll('header,.leiste,[data-jenaisystems],'+(unten?'.st-in':'.b-text,.b-leiste,.wege'));
    var ort,anfang,breite,hoehe,stand=-1;
    function messen(w,h){
      abschnitt.classList.toggle('anflug',unten||held.getBoundingClientRect().bottom<h-1);
      bild.style.transform='';anfang=bild.getBoundingClientRect();
      var a=unten?anfang:bild.querySelector('.b-stand').getBoundingClientRect();
      var m=unten?(w<=900?[.5,.937,.807]:[.5,.896,.267]):(w<=700?[.249,.550,.35]:[.124,.779,.19]);
      ort=[a.left+m[0]*a.width,a.top+m[1]*a.height,a.width*m[2]];
      bild.style.transformOrigin=(ort[0]-anfang.left)+'px '+(ort[1]-anfang.top)+'px';
      breite=w;hoehe=h;
    }
    function stadt(x,y,z){
      bild.style.transform=(unten?'translateX(-50%) ':'')+'translate3d('+(x-ort[0])+'px,'+(y-ort[1])+'px,0) scale('+z+')';
      if(!unten&&held.anflug)held.anflug(Math.min(1,(z-1)*.35));
    }
    function ende(){
      abschnitt.classList.remove('anflug');abschnitt.style.removeProperty('--anflug');
      bild.style.transform=bild.style.transformOrigin='';
      schriften.forEach(function(e){e.style.opacity=''});
      if(!unten&&held.anflug)held.anflug(0);
    }
    function stelle(u,w,h){
      if(u===stand&&w===breite&&h===hoehe)return;
      if(w!==breite||h!==hoehe)messen(w,h);
      stand=u;
      if(u===1){ende();saal.style.clipPath='';portal.hidden=true;return}
      if(!bild.style.transformOrigin)messen(w,h);
      // Blick über die Dächer, dann Abstieg zur Mittelachse der sechs Säulen.
      var f=Math.max(.71*h,.49*w),d0=9.9*f/ort[2]+1.95;
      var d=d0*Math.pow(2.85/d0,weich(0,.647,u))-2.62*weich(.445,.73,u);
      var z=Math.min(6,(d0-1.95)/Math.max(1,d-1.95));
      var b=weich(0,.428,u),x=ort[0]+(w/2-ort[0])*b,y=ort[1]+(h*.5-ort[1])*b;
      // Vor dem Vorbau muss der Rand der Stadt außerhalb des Bildes bleiben.
      if(!unten&&ort[0]>0)x=Math.min(x,ort[0]*z+(w/2)*weich(.28,.44,u));
      if(!unten)y=Math.max(y,anfang.bottom-(anfang.bottom-ort[1])*z-h*weich(.24,.43,u));
      if(u<.57)stadt(x,y,z);
      var text=1-weich(0,.14,u);
      if(abschnitt.classList.contains('anflug'))abschnitt.style.setProperty('--anflug',1-text);
      schriften.forEach(function(e){e.style.opacity=text});
      var tor=weich(.41,.626,u),s=f/(d+.34),spalt=tor*s*.842;
      kompass=[x,y-.263*s];
      saal.style.clipPath=tor?'inset('+Math.max(0,y-s*1.36)+'px '+Math.max(0,w-x-spalt)+'px '+Math.max(0,h-y-s*1.32)+'px '+Math.max(0,x-spalt)+'px)':'inset(50%)';
      portal.hidden=u>=.73;
      if(!portal.hidden&&teile.da)vorhalle(w,h,x,y,f,d,tor,u);
    }
    return {stelle:stelle,ende:ende};
  }

  // Maßstab in Modellmetern wie in stadt.planetarium. Jede Ebene liegt in
  // ihrer eigenen Entfernung. Beim Durchfahren verlassen zuerst die Säulen,
  // danach die beiden Türflügel und zuletzt die Leibung das Blickfeld.
  function vorhalle(w,h,x,y,f,d,tor,u){
    var g=portal.getContext('2d'),px=Math.min(1.5,devicePixelRatio||1,1700/Math.max(w,h));
    if(portal.width!==Math.round(w*px)||portal.height!==Math.round(h*px)){
      portal.width=Math.round(w*px);portal.height=Math.round(h*px);
    }
    g.setTransform(px,0,0,px,0,0);g.clearRect(0,0,w,h);
    var a=weich(.195,.32,u),s=f/d;
    function band(x,y,b,h,farben,quer){
      var l=g.createLinearGradient(x,y,x+(quer?b:0),y+(quer?0:h));
      farben.forEach(function(c,i){l.addColorStop(i/(farben.length-1),c)});
      g.fillStyle=l;g.fillRect(x,y,b,h);
    }
    function licht(x,y,r,c){
      var l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'#ffb15100');
      g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);
    }
    g.globalAlpha=weich(.09,.34,u)*.68;
    var l=g.createRadialGradient(x,y,s*.7,x,y,Math.max(w,h)*.8);
    l.addColorStop(0,'#ffb37300');l.addColorStop(1,'#061124');g.fillStyle=l;g.fillRect(0,0,w,h);
    if(!a)return;
    g.globalAlpha=a;g.translate(x,y);g.save();g.scale(s,s);
    // Türflügel und Messingprofile sitzen 34 cm hinter der Fassade. Durch den
    // Spalt blickt man schon jetzt auf die laufende Projektion des Saals.
    var tiefe=d/(d+.34);
    g.drawImage(teile.wand,-4.56,-1.69,9.12,3.04);
    g.fillStyle='#351f20';g.fillRect(-.841,-1.329,1.682,2.68);
    for(var k=-1;k<=1;k+=2){
      var x0=k*.84,x1=x0*tiefe;
      g.save();g.beginPath();g.moveTo(x0,-1.329);g.lineTo(x1,-1.326*tiefe);
      g.lineTo(x1,1.35*tiefe);g.lineTo(x0,1.35);g.clip();
      band(x0,-1.33,x1-x0,2.685,['#b07b47','#70442e','#301c1c','#0c192a'],true);g.restore();
    }
    band(-.84*tiefe,1.34*tiefe,1.68*tiefe,1.35*(1-tiefe)+.018,['#172238','#665C58','#946f52']);
    g.save();g.scale(tiefe,tiefe);g.clearRect(-.837,-1.328,1.674,2.68);
    g.beginPath();g.rect(-.84,-1.329,1.68,2.68);g.clip();
    var im=teile.fluegel,haelfte=im.naturalWidth/2;
    for(var i=0;i<2;i++){
      var links=i?.839*tor:-.84-.839*tor;
      g.drawImage(im,i*haelfte,0,haelfte,im.naturalHeight,links,-1.336,.841,2.688);
      if(tor>0)band(links+(i?0:.828),-1.334,.012,2.688,['#a0b7d5','#e3c88a','#704326']);
    }
    g.restore();
    for(var k=-1;k<=1;k+=2){
      licht(k*1.243,-.29,.55,'#ffb74c70');
      licht(k*1.243,-.29,.28,'#fff0b25e');
    }
    g.restore();
    // Boden und Decke der Vorhalle laufen zum gemeinsamen Fluchtpunkt.
    var innen=f/Math.max(d-2.36,.07),vorn=f/Math.max(d-1.95,.07);
    function flaeche(z,c){
      var max=Math.min(innen,h*2),m=g.createLinearGradient(0,z*s,0,z*max);
      c.forEach(function(f,i){m.addColorStop(i/(c.length-1),f)});
      g.fillStyle=m;g.beginPath();g.moveTo(-4.52*s,z*s);g.lineTo(4.52*s,z*s);
      g.lineTo(4.8*max,z*max);g.lineTo(-4.8*max,z*max);g.fill();
    }
    flaeche(1.33,['#412e30','#b4825f','#82706a','#675652']);
    flaeche(-1.65,['#53332b','#b07b52','#7b5448','#473537']);
    g.save();g.beginPath();g.rect(-w,1.344*s,w*2,h);g.clip();
    for(var k=-1;k<=1;k+=2){
      g.save();g.scale(1,.38);licht(k*1.37*s,3.55*s,s*1.56,'#ffa2498a');g.restore();
      for(var i=.82;i<5;i+=1.64){
        g.fillStyle='#2c21317a';g.beginPath();
        g.moveTo(k*(i+.22)*vorn,1.33*vorn);g.lineTo(k*(i-.22)*vorn,1.33*vorn);
        g.lineTo(k*(i-.45)*innen,1.33*innen);g.lineTo(k*(i+.15)*innen,1.33*innen);g.fill();
      }
    }
    g.restore();
    if(d>2.42){
      g.save();g.scale(innen,innen);
      band(-4.94,-1.98,9.88,.41,['#fff0d6','#bfb7a8','#8e7c6d','#f6d29e']);
      band(-4.83,1.32,9.66,.25,['#b2a898','#686171']);g.restore();
      // Stufen und Vorplatz führen bis unter die Kamera, auch wenn am
      // Handy zuvor der Giebel der Bäckerei im Vordergrund stand.
      var unten=1.54*innen;
      band(-w,unten,w*2,h,['#675963','#302e3a','#10182b']);
      for(var j=0;j<3;j++){
        var fl=f/Math.max(.15,d-2.67-j*.33),rand=(1.61+j*.15)*fl;
        if(unten>h)break;
        var halb=(3.42+j*.16)*fl;
        band(-halb,unten,halb*2,rand-unten,['#8d8180','#cab8a2','#dfccad','#69616d','#524c5a']);
        var gl=g.createLinearGradient(-halb,0,halb,0);
        ['#1b142599','#2f20387b','#f2a85464','#472e2645','#f2a85464','#2f20387b','#1b142599'].forEach(function(c,i){gl.addColorStop(i/6,c)});
        g.fillStyle=gl;g.fillRect(-halb,unten,halb*2,rand-unten);
        unten=rand-.5;
      }
    }
    if(d>1.95){
      for(var i=-2.5;i<3;i++){
        var cx=i*1.64,lx=Math.abs(cx)-.18,D=f/(d-1.77);
        if(lx*D>w+Math.abs(x))continue;
        // Die Innenseite verschwindet später als die Vorderkante.
        g.fillStyle='#ad774e';g.beginPath();
        var m=Math.sign(cx)*lx;g.moveTo(m*D,-1.59*D);g.lineTo(m*vorn,-1.59*vorn);
        g.lineTo(m*vorn,1.34*vorn);g.lineTo(m*D,1.34*D);g.fill();
        g.save();g.translate(cx*vorn,0);g.scale(-Math.sign(cx)*vorn,vorn);
        g.drawImage(teile.pfeiler,-.30,-1.61,.60,3);
        g.restore();
      }
    }
    g.globalAlpha*=1-weich(.32,.43,u);licht(0,-s*.34,s*1.8,'#ffb04616');
  }

  // Eine Position für beide Richtungen. Escape, Verlassen und Browser-Zurück
  // dürfen jederzeit umkehren, ein weiterer Tipp kürzt den restlichen Weg ab.
  var portal,saal,rand,podest,funke,kompass,bahn,reise=0,ziel=0,schritt=0,angekommen=false,sofort=false,startTest=false;
  var reduziert=matchMedia('(prefers-reduced-motion: reduce)'),marke='jenaiKuppel';
  function ruhe(){return reduziert.matches||document.documentElement.classList.contains('still')}
  function bedienung(an){
    [fuss,liste,karte].forEach(function(e){e.inert=!an});
    D.classList.toggle('erreicht',an);
  }
  function reiseBild(dt,w,h){
    if(ruhig||sofort)reise=ziel;
    else if(ziel)reise=Math.min(1,reise+dt/2.42);
    else reise=Math.max(0,reise-dt/1.26);
    // Im Fall einer langsamen Verbindung auf der lebendigen Stadt warten.
    if(ziel&&!B&&!D.classList.contains('karg'))reise=Math.min(reise,sofort||ruhig?0:.16);
    if(bahn&&ziel&&!teile.da){
      if(teile.fehler||performance.now()-zeigt>1400){
        bahn.ende();bahn=null;portal.hidden=true;sofort=true;
      }else reise=Math.min(reise,.16);
    }
    if(!ziel&&!reise){fertig();return false}
    if(!bahn&&reise===1)saal.style.clipPath='';
    if(bahn)bahn.stelle(reise,w,h);
    if(ziel&&reise>=.81&&!angekommen){
      angekommen=true;bedienung(true);
      if(startTest)frage(true);
      else if(document.activeElement===D||document.activeElement===D.querySelector('.ku-zu'))D.querySelector('h2').focus({preventScroll:true});
    }
    return true;
  }
  function auf(o){
    o=o||{};if(offen)return;eilig=true;if(!D)bau();
    var H=document.documentElement;
    opener=o.von||document.activeElement;zurueck=[scrollX,scrollY];
    ruhig=ruhe();sofort=ruhig||!o.flug;startTest=!!o.test;
    ziel=1;reise=0;angekommen=false;zieht=null;vy=0;
    bahn=sofort?null:anreise(opener);
    portal.hidden=true;saal.style.clipPath='inset(50%)';kompass=null;funke.style.opacity=0;
    D.classList.remove('geht','zieht');liste.scrollTop=0;bedienung(false);
    frei();yaw=yz=0;pitch=pz=innerWidth<innerHeight?26:22;fov=innerWidth<innerHeight?77:63;proY=innerHeight*.65;proX=innerWidth*.5;vx=vh=0;eigen=!ruhig;vor=0;zaeh=0;weg.n=0;
    SB.forEach(function(b){b.z=0;b.k=.3;b.da=false;b.b.classList.remove('da');b.b.tabIndex=B===null?0:-1});
    offen=true;H.classList.add('in-kuppel');D.showModal();D.querySelector('.ku-zu').focus({preventScroll:true});
    try{
      if(!(history.state||{})[marke])history.pushState({[marke]:true},'');
    }catch(e){}
    zeigt=performance.now();bilder();los();
  }
  function schliessen(ohne){
    if(!offen)return;
    if(!ziel){fertig();return}
    ziel=0;test=null;zieht=null;wahl=-1;vy=0;eigen=false;yz=yaw;pz=innerWidth<innerHeight?26:22;
    bedienung(false);D.classList.add('geht');
    D.querySelector('.ku-zu').focus({preventScroll:true});
    if((history.state||{})[marke])history.back();
    if(ohne===true||ruhig||sofort||!reise)fertig();else los();
  }
  function fertig(){
    if(!offen)return;
    offen=false;reise=0;ziel=0;
    if(bahn)bahn.ende();bahn=null;
    D.close();document.documentElement.classList.remove('in-kuppel');
    scrollTo({left:zurueck[0],top:zurueck[1],behavior:'instant'});
    if(opener&&opener.focus)opener.focus({preventScroll:true});
  }
  addEventListener('popstate',function(e){
    if(offen&&ziel&&!(e.state||{})[marke])schliessen();
    else if(!offen&&(e.state||{})[marke]&&opener)auf({von:opener,test:startTest,flug:false});
  });
  function wechsel(){ruhig=ruhe();if(ruhig)vy=0;los()}
  reduziert.addEventListener('change',wechsel);document.addEventListener('ruhe',wechsel);
  return{auf:auf,warm:function(voll){if(voll)eilig=true;if(!D)bau();return voll?bilder():bereit},zustand:function(){return{offen:offen,reise:reise,wahl:wahl,yaw:yaw,pitch:pitch,fein:fein,webgl:!!B,sterne:weg.n}}};
})();
