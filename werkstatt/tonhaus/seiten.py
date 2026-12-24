"""Baut die Angebote aller Seiten auf das Tonhaus-Bausteinsystem um. Grundlage ist immer der Stand 598f35c, damit der Umbau wiederholbar bleibt.
Texte, Preise, Links und Anker kommen unverändert aus den Seiten."""
import re,subprocess,sys,os
R=os.path.expanduser('~/Work/jenaisystems-ki-angebote/'); BASIS='598f35c'; V=sys.argv[1] if len(sys.argv)>1 else '20261224d1'
hol=lambda f:subprocess.check_output(['git','-C',R,'show',f'{BASIS}:site/{f}'],text=True)
W=s=''
def bl(a,b,t=None): t=t or W; i=t.index(a); return t[i:t.index(b,i)+len(b)]
def innen(t,tag='p',kl=None): return re.search(rf'<{tag}[^>]*{"class=.%s.[^>]*"%kl if kl else ""}>.*?</{tag}>',t,re.S).group(0)
FIG=dict(web=('p1',-2.1,'p4',3.05),chat=('p5',-2.3,'p2',2.45),ki=('p3',-2.2),start=('p6',2.4),pflege=('p7',-2.2),wachs=('p8',2.4),assi=('p5',-2.6,'p9',3),poten=('p10',2.3),umset=('p14',-3.0,'p4',3.6),betreu=('p11',-2.2),schul=('p12',3.1,'p13',-2.7),startb=('p6',-3.1,'p4',3.7),potenb=('p10',-2.6,'p2',3.2))
EF=dict(chat=(1,-3.72),pflege=(2,-3.7),poten=(1,-3.72),betreu=(2,-3.72),schul=(1,8.95),startb=(2,8.95),assi=(2,-9.0))
def haus(n,schild,zeilen,kl='',tag='article',id_='',hn='h3',skl=''):
    f=FIG[n]; e=EF.get(n); b=18.6 if n in('assi','umset','schul','startb','potenb') and 'eng1' not in kl else 8
    x=''.join(f'<i class="fig {f[k]}" style="--x:{f[k+1]}"></i>' for k in range(0,len(f),2))
    if e: x=f'<i class="ef{" e2" if e[0]==2 else ""}" style="--x:{e[1] if b>8 or abs(e[1])<5 else (3.72 if e[1]>0 else -3.72)}"></i>'+x
    return f'<{tag} class="th t-{n} {kl}"{id_} data-h="{n}"><i class="th-w"></i><i class="th-d"></i><i class="th-u"></i><{hn} class="th-s{skl}">{schild}</{hn}>{x}{zeilen}</{tag}>'
tf=lambda t,k='':f'<div class="tf{" "+k if k else ""}">{t}</div>'
tb=lambda t,a='',k='':f'<div class="tb{k}"{a}><i class="th-u"></i>{t}</div>'+('' if k else '<i class="weich" aria-hidden="true"></i>')
uz=lambda t:f'<p class="unterzeile">{t}</p>'
tick=lambda t:re.search(r'<ul class="ticks">.*?</ul>',t,re.S).group(0); btn=lambda t:re.search(r'<a class="btn.*?</a>',t).group(0); det=lambda t:re.search(r'<details class="bed">.*?</details>',t,re.S).group(0)
mehr=lambda t:re.search(r'<a class="mehr-l.*?</a>',t).group(0); absatz=lambda t:re.findall(r'<p>.*?</p>',t,re.S); zwei=lambda t:re.search(r'<dl class="zwei.*?</dl>',t,re.S).group(0)
def start():
    global W,s; W=s=hol('index.html')
    ul=bl('<ul class="h-reihe">','</ul>'); li=re.findall(r'<li class="haus (h-\w+)">(.*?)</li>',ul,re.S); o=''
    for (k,t),n in zip(li,('web','chat','ki')): o+=haus(n,re.search('<h3>(.*?)</h3>',t).group(1),innen(t,'p','h-pr')+innen(t,'p','h-ein')+btn(t)+tf(innen(t,'p','h-da')),'drei w'+n,'li')
    s=s.replace(ul,f'<div class="th-c land jena"><ul class="th-reihe">{o}</ul><i class="leine" style="--x:9.3"></i><i class="leine zwei" style="--x:19.9"></i><a class="planet" href="#selbsttest" aria-label="Zum Planetarium: Welcher Einstieg passt?"></a></div>').replace('class="haeuser" aria-labelledby="ue-h"','class="thx eins" aria-labelledby="ue-h"')
    pl=bl('<div id="preise"','</article>\n    </div>'); ar=re.findall(r'<article class="plan[^"]*">(.*?)</article>',pl,re.S); o=''
    for t,n in zip(ar,('start','pflege','wachs')):
        h=re.search('<h3>(.*?)</h3>',t).group(1); emp='<span class="tag">Empfohlen</span>' if 'tag' in h else ''; h=re.sub(' ?<span.*','',h)
        o+=haus(n,h,innen(t,'p','p-nutz').replace('<p class="p-nutz">','<p class="p-nutz">'+emp)+tick(t)+tf(innen(t,'p','price')+innen(t,'p','p-dann')+re.search(r'<a class="(?:btn|mehr-l).*?</a>',t).group(0).replace('mehr-l','btn btn-amber')),'drei')
    check=bl('<div id="check"','</a>\n    </div>'); ci=re.sub(r'<picture.*?</picture>|<img[^>]*>','',check[check.index('>')+1:-6],flags=re.S); ci=re.sub(r'<span class="figur"[^>]*>\s*</span>','',ci)
    s=s.replace(pl,f'<div class="th-c land huegel"><div id="preise" class="th-reihe" role="group" aria-label="Preise für Website und Sichtbarkeit">{o}</div></div>').replace(check,'<div class="th-c brett">'+tb(ci,' id="check"')+'</div>').replace('<section class="preisteil">','<section class="preisteil thx">')
    i=W.index('<div class="tafel" id="assistent">'); j=W.index('<details class="tel"',i); ta=W[i:j]; fig=re.search(r'<figure.*?</figure>',ta,re.S).group(0); tt=ta[ta.index('<div class="ta-t">'):]; ps=absatz(tt)
    s=s.replace(ta,'<div class="th-c land saale"><div class="th-zwei">'+haus('assi','KI-Assistent',tf('<p class="tf-k">Danach, wenn Sie möchten</p>'+zwei(tt)+btn(tt))+'<div class="th-t">'+uz('Für Ihre Website')+ps[0]+tick(tt)+innen(tt,'p','p-dann')+mehr(tt)+'</div>','breit',id_=' id="assistent"')+fig.replace('handy ta-h','handy th-handy')+'</div></div>')
    i=W.index('<div class="frei-band">',W.index('id="entlastung"')); j=W.index('<ol class="stufen"',i); f2=W[i:j]; s=s.replace(f2,'<div class="th-c brett">'+tb(f2[f2.index('>')+1:f2.rindex('</div>')])+'</div>')
    i=j; j=W.index('</ol>\n',W.index('stufe drei',i))+5; ol=W[i:j]; p1,p2,p3=re.split(r'<li class="stufe',ol)[1:]; nr=lambda t:innen(t,'p','st-nr')
    h1=haus('poten','KI&#8209;Potenzial&shy;analyse',tf(nr(p1).replace('st-nr','tf-k')+innen(p1,'p','price')+innen(p1,'p','p-dann')+btn(p1)+det(p1))+'<div class="th-m">'+innen(p1,'p','unterzeile')+absatz(p1)[0]+tick(p1)+innen(p1,'p','muster-l')+'</div>','eng','li',' id="ki-potenzialanalyse"')
    fo=re.findall(r'<div>(<h4>.*?)</div></li>',p2,re.S); fe=re.search(r'<div class="festpreis">(.*)</div>\s*</li>',p2,re.S).group(1)
    h1=h1.replace('data-h="poten">','data-h="poten"><span class="alt-ziel" id="k-check-angebot"></span>')
    h2=haus('umset','Umsetzung','<div class="um-k">'+uz('Die Lösung, die zu Ihrem Betrieb passt')+absatz(p2)[0]+'</div>'+''.join(f'<div class="fo f{k}">{x}</div>' for k,x in enumerate(fo))+tf(nr(p2).replace('st-nr','tf-k')+fe,'quer'),'breit umset','li',' id="umsetzung"')
    q=absatz(p3)[0]; k_=q.index('Der Monatspreis'); h3=haus('betreu','KI-Betreuung','<div class="th-m">'+nr(p3)+uz('Damit es zuverlässig bleibt')+q[:k_].strip()+'</p></div>'+tf('<p class="p-gr">'+q[k_:-4]+'</p>'+mehr(p3)),'halb')
    i=W.index('<article class="ergaenzung"'); j=W.index('</article>',i)+10; e=W[i:j]
    h4=haus('schul','KI-Schulung','<div class="th-t">'+nr(e)+uz('Alle auf demselben Stand')+absatz(e)[0]+tick(e)+'</div>'+tf(innen(e,'p','price')+btn(e).replace('btn-ghost','btn-amber')+det(e)),'breit schul',id_=' id="schulung"')
    s=s.replace(ol,f'<div class="th-c land daecher"><ol class="th-zwei">{h1}{h2}</ol></div>').replace(e,f'<div class="th-c land wiese"><div class="th-zwei">{h3}{h4}</div></div>'); fertig('index.html')
def teil(a): i=W.index(a); i=W.rindex('<section',0,i+9); return W[i:W.index('</section>',i)+10]
def kopf(t,neu): return re.sub(r'<section class="[^"]*"',f'<section class="{neu}"',t,count=1)
def ersetz(alt,neu):
    global s; assert alt in s,alt[:80]; s=s.replace(alt,neu)
def laden():
    global W,s; W=s=hol('website-laden-cafe-salon.html'); t=teil('id="einstieg"'); fb=bl('<div class="frei-band">','</a>\n    </div>',t) if '</a>\n    </div>' in t else re.search(r'<div class="frei-band">.*?</a>\s*</div>',t,re.S).group(0)
    kc=re.findall(r'<div class="kachel (?:dunkel|warm)">(.*?</div>)\s*</div>',t,re.S); pf=re.search(r'<div class="pflege">(.*?)</div>',t,re.S).group(1); K=re.search(r'<div class="kacheln einstiege">.*?(?=<div class="pflege">)',t,re.S).group(0)
    a,b=kc; bp=lambda x:innen(x,'p','bigprice').replace('bigprice','price').replace('</b><span>','</b> <span>'); passt=lambda x:[p for p in absatz(x) if 'Passt zu Ihnen' in p][0]
    o=haus('start','Website Start',passt(a).replace('<p>','<p class="p-nutz">')+tick(a)+tf(bp(a)+btn(a)),'drei')+haus('assi','KI-Assistent','<div>'+uz('Für Ihre Website')+passt(b)+'</div>'+tick(b)+tf(zwei(b)+btn(b).replace('btn-dunkel','btn-amber')),'drei eng1')
    h=re.search('<h3>(.*?)</h3>',pf).group(1); p=absatz(pf)[0]; k=p.index('In „Rundum betreut“'); m=p.index('Zwei Google-Beiträge'); o+=haus('pflege','Rundum betreut','<div>'+uz(h)+p[:k].strip()+'</p></div><span></span>'+tf('<p class="p-gr">'+p[k:]),'drei')
    n=t.replace(fb,'<div class="th-c brett">'+tb(fb[fb.index('>')+1:fb.rindex('</div>')])+'</div>').replace(K,f'<div class="th-c land huegel"><div class="th-reihe">{o}</div></div>'); n=re.sub(r'<div class="pflege">.*?</div>','',n,flags=re.S); ersetz(t,kopf(n,'thx sub-th teil dicht')); fertig('website-laden-cafe-salon.html')
def karte(datei,marke,n,schild,uzl):
    global W,s; W=s=hol(datei); t=teil(marke); K=re.search(r'<div class="nachtkarte">.*?</picture>\s*</div>',t,re.S).group(0); h2=re.search('<h2>(.*?)</h2>',K).group(1); ps=absatz(K)
    pr=innen(K,'p','bigprice').replace('bigprice','price').replace('</b><span>','</b> <span>') if 'bigprice' in K else zwei(K)
    h=haus(n,schild,tf(pr+btn(K))+f'<div class="th-t"><h2 class="unterzeile">{h2}</h2>'+''.join(ps)+innen(K,'p','klein')+mehr(K)+'</div>','breit','div',hn='p')
    ersetz(t,kopf(t.replace(K,f'<div class="th-c land {uzl}"><div class="th-allein">{h}</div></div>'),'thx sub-th teil dicht')); fertig(datei)
def poten(t,extra=''):
    P=[p for p in re.findall(r'<p class="lead">.*?</p>',t,re.S)][0].replace(' class="lead"',''); m=re.search(r'<a class="muster".*?</a>',t,re.S); kond=re.search(r'</div>\s*(<p class="kond">.*?</p>)\s*<details',t,re.S)
    return haus('potenb','KI&#8209;Potenzial&shy;analyse',tf(innen(t,'p','bigprice').replace('bigprice','price').replace('</b><span>','</b> <span>')+innen(t,'p','p-dann')+btn(t)+(kond.group(1) if kond else '')+det(t))+'<div class="th-t">'+innen(t,'p','unterzeile')+P+tick(t)+(m.group(0) if m else '')+'</div>','breit','div',hn='h2')
def metall():
    global W,s; W=s=hol('ki-metall-fertigung.html'); f=teil('Kostenloser erster Schritt'); fb=re.search(r'<div class="frei-band">.*?</a>\s*</div>',f,re.S).group(0); ersetz(f,kopf(f.replace(fb,'<div class="th-c brett">'+tb(fb[fb.index('>')+1:fb.rindex('</div>')])+'</div>'),'thx sub-th frei-teil'))
    t=teil('id="ki-potenzialanalyse"'); ersetz(t,'<section class="thx sub-th teil" id="ki-potenzialanalyse">\n  <div class="wrap">\n    <div class="th-c land daecher"><div class="th-allein">'+poten(t)+'</div></div>\n  </div>\n</section>'); fertig('ki-metall-fertigung.html')
def firma():
    global W,s; W=s=hol('ki-fuer-unternehmen.html'); f=teil('aria-label="Kostenloses Erstgespräch"'); fb=re.search(r'<div class="frei-band">.*?</a>\s*</div>',f,re.S).group(0); ersetz(f,kopf(f.replace(fb,'<div class="th-c brett">'+tb(fb[fb.index('>')+1:fb.rindex('</div>')])+'</div>'),'thx sub-th frei-teil'))
    t=teil('id="ki-potenzialanalyse"'); bw=re.search(r'<div class="blatt-w">.*</div>(?=\s*</div>\s*</section>)',t,re.S).group(0); al=re.search(r'<span class="alt-ziel"[^>]*></span>',t).group(0)
    ersetz(t,f'<section class="thx sub-th teil" id="ki-potenzialanalyse">\n  {al}\n  <div class="wrap">\n    <div class="th-c land saale"><div class="th-allein">'+poten(t)+'</div></div>\n    '+bw.replace('blatt-w','nach-blatt')+'\n  </div>\n</section>')
    t=teil('class="nachtteil"'); fp=re.search(r'<div class="fp-weit" id="festpreis">.*?</div></div></div>',t,re.S).group(0); bt=re.search(r'<div class="betreu" id="betreuung">.*?</a>\s*</div>',t,re.S).group(0)
    d=re.search(r'<div class="festpreis"><div>(.*?)</div>(<ol>.*?</ol>)(<a class="mehr-l.*?</a>)',fp,re.S); P=absatz(bt); h=re.search('<h3>(.*?): (.*?)</h3>',bt)
    hb=haus('betreu',h.group(1),'<div class="th-m">'+uz(h.group(2)[0].upper()+h.group(2)[1:])+P[0]+'</div>'+tf('<p class="p-gr">'+P[1][3:]+btn(bt).replace('btn-line','btn-amber')),'halb',id_=' id="betreuung"')
    n=t.replace(bt,'').replace(fp,'<div class="th-c land wiese"><div class="th-zwei">'+hb+tb('<div class="tb-i">'+d.group(1)+d.group(2)+d.group(3)+'</div>',' id="festpreis"',' mittel')+'</div></div>'); ersetz(t,kopf(n,'thx sub-th teil dicht'))
    t=teil('id="ergaenzung"'); A=re.findall(r'<article class="band" id="([\w-]+)">.*?<div class="band-t">(.*?)</div>\s*</article>',t,re.S); RE=re.search(r'<div class="reihe schiene".*</article>\s*</div>',t,re.S).group(0); sc,wa=A[0][1],A[1][1]; ti=lambda x:re.search('<h3>(.*?): (.*?)</h3>',x); gr=lambda x:x[0].upper()+x[1:]
    o=haus('schul',ti(sc).group(1),'<div class="th-t">'+uz(gr(ti(sc).group(2)))+absatz(sc)[0]+tick(sc)+'</div>'+tf(innen(sc,'p','price')+btn(sc)+det(sc)),'breit schul',id_=' id="schulung"')+haus('assi',ti(wa).group(1),'<div class="th-m">'+uz(gr(ti(wa).group(2)))+absatz(wa)[0]+tick(wa)+'</div>'+tf(zwei(wa)+btn(wa)+mehr(wa)),'eng1 eng',id_=' id="website-assistent"')
    ersetz(t,kopf(t.replace(RE,f'<div class="th-c land huegel"><div class="th-zwei schmalrechts">{o}</div></div>'),'thx sub-th baender-th')); fertig('ki-fuer-unternehmen.html')
def fertig(f):
    global s
    s=s.replace('Suchmaschinenoptimierung</span>','Suchmaschinen&shy;optimierung</span>')
    s=s.replace('<link rel="stylesheet" href="style.css?v=20261224c1">','<link rel="stylesheet" href="style.css?v=20261224c1">\n<link rel="stylesheet" href="haeuser.css?v=20261224c1">').replace('<script src="main.js','<script src="haeuser.js?v=20261224c1" defer></script>\n<script src="main.js',1).replace('v=20261224c1','v='+V)
    open(R+'site/'+f,'w').write(s); print(f,len(s))
start(); laden(); karte('website-handwerker-jena.html','class="nachtkarte"','startb','Website Start','huegel'); karte('ki-chatbot-jena.html','class="nachtkarte"','assi','KI-Assistent','saale'); metall(); firma()
for f in('impressum.html','datenschutz.html'):
    t=hol(f).replace('v=20261224c1','v='+V); open(R+'site/'+f,'w').write(t)
