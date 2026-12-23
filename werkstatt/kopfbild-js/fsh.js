  /* Kopfbild: eigener Schattierer. Texturen: A Licht, B dunkel, T Tiefe, G0/G1 Tag im Schatten/in der Sonne, MA/MB Schattenmasken, SN Schnee */
  var FSH='#version 300 es\nprecision highp float;in vec2 u;in float t;uniform sampler2D A,B,T,G0,G1,MA,MB,SN;uniform float M,Z,a,ti;uniform vec3 C;uniform vec2 R,K,Q;uniform vec4 hz,sl;uniform vec3 ka,kb,h0,h1,h2,so;uniform vec4 zr[9];uniform float zt[9];uniform vec3 lt[5];uniform vec2 fo;out vec4 o;\n'+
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
  'vec3 b=max(l-d,0.),c=mix(d,l,g);vec4 sn=texture(SN,v)*hz.w;c=c*(1.-sn.a)+min(sn.rgb*vec3(1.24,1.15,1.05),sn.a)*mix(.62,1.,g);\n'+
  'if(hz.x+hz.y>0.){vec4 s0=texture(G0,v),s1=texture(G1,v);\n'+
  'if(hz.x>0.){float m=mix(dot(texture(MA,v).rgb,ka),dot(texture(MB,v).rgb,kb),hz.z);vec3 q=s0.rgb+max(s1.rgb-s0.rgb,-.1)*m*so;q=q*(1.-sn.a)+vec3(.9,.94,1.)*(.6+.42*m*so)*sn.a;'+
  'c=mix(c,q+him(x)*(1.-s0.a),hz.x);}\n'+
  'if(hz.y>0.){vec3 q=(d-sn.a*d)*vec3(.4,.49,.74)*s0.a+sn.rgb*vec3(.36,.44,.68)+b*1.02*s0.a*(1.-sn.a*.8)+nacht(x)*(1.-s0.a);c=mix(c,q,hz.y);}}\n'+
  'o=vec4(c,1.)*a;}';
