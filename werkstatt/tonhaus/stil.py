"""haeuser.css aus haeuser_kern.css: Bilder als Variablen, einmal Sommer, einmal Winter"""
import re,os
R=os.path.dirname(os.path.realpath(__file__))+'/../../site/'; c=open(os.path.dirname(os.path.realpath(__file__))+'/haeuser_kern.css').read(); u=lambda n:f'url(img/th/{n}.avif)'
F=dict(web='rot',start='rot',chat='blau',ki='gruenr',pflege='honig',wachs='pflaume',poten='gruen',betreu='pflaume',assi='blau2',umset='petrol2',schul='honig2',startb='rot2',potenb='gruen2')
for n,f_ in F.items(): c+=f'.t-{n}{{--b:{18.6 if f_[-1]=="2" else 8};--d:{u("d-"+n)};--w:{u("w-"+f_)};--e:{u("e-"+f_)}}}\n'
c+=''.join(f'.{k}{{background-image:{u(("x-" if k in("p3","p5") else "")+k)}}}' for k in [f'p{i}' for i in range(1,15)])+'\n'
eng=dict(assi=('assin','blau'),umset=('umsetn','petrol'),schul=('schuln','honig'),startb=('start','rot'),potenb=('poten','gruen'))
c+='.t-assi.eng1{--b:8;--d:'+u('d-assin')+';--w:'+u('w-blau')+';--e:'+u('e-blau')+'}\n@media (max-width:900px){'+''.join(f'.t-{n}{{--b:8;--d:{u("d-"+d)};--w:{u("w-"+w)};--e:{u("e-"+w)}}}' for n,(d,w) in eng.items())+'}\n'
N=sorted(set(re.findall(r'url\(img/th/([\w-]+)\.avif\)',c))); c=re.sub(r'url\(img/th/([\w-]+)\.avif\)',r'var(--i-\1)',c)
kopf='/* Tonhäuser: ein Bausatz für alle Angebote. Erzeugt aus werkstatt/tonhaus/haeuser_kern.css (stil.py). Bilder: Sommer als Grundfassung, im Winter die verschneite. */\n'
c=kopf+':root{'+''.join(f'--i-{n}:url(img/haus/{n}-s.avif?v=h1);' for n in N)+'}\n.winter{'+''.join(f'--i-{n}:url(img/haus/{n}.avif?v=h1);' for n in N)+'}\n'+c
c=c.replace('/* Tonhaus: ein Bausatz für alle Angebote. 1u = ein Achtel der Hausbreite. */','/* 1u = ein Achtel der Hausbreite */')
open(R+'haeuser.css','w').write(c); fehlt=[n+s for n in N for s in('','-s') if not os.path.exists(R+'img/haus/'+n+s+'.avif')]; print(len(c),'Bytes, fehlen:',len(fehlt),fehlt[:12])
