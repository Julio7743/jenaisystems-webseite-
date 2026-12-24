from post import *
import sys,os
ARG={'gang':(NACHT,.60,dict(sterne=260,wolken=.18,wf='#3f5f8c',glut=(.62,.22),kz=(.075,0),dunst='#3b4f74',glanz=.6)),
'laden':(ABEND,.54,dict(sterne=60,wolken=.45,glut=(.2,.4),kz=(.09,0),dunst='#b99a94')),
'zeile':(ABEND,.56,dict(sterne=90,wolken=.45,glut=(.75,.4),kz=(.09,0),dunst='#b99a94')),
'stern':(NACHT,.66,dict(sterne=700,stern_y=.7,wolken=.1,wf='#3f5f8c',glut=(.5,.12),kz=(.12,0),dunst='#2d4068',glanz=.7)),
'morgen':(MORGEN,.42,dict(wolken=.55,wf='#fff4e0',glut=(.62,.75),kz=(.075,0),dunst='#f3dcc0',glanz=.25)),
'werk':(NACHT,.8,dict(sterne=200,wolken=.1,wf='#3f5f8c',glut=(.7,.2),kz=(.05,0),dunst='#2d4068'))}
def eins(n,art='lit'):
    k=next((k for k in ARG if n.startswith(k)),None)
    if k: st,hor,kw=ARG[k]; o=zusammen(n,art,st,hor,**kw)
    else:
        a=lade(f'out/{n}_{art}.png')
        if n in('tisch','s1','s2','s3','s4') or n[0]=='j': bild(a).save(f'out/{n}_f.png'); return
        h,w=a.shape[:2]; o=a[...,:3]*a[...,3:]+H('#13233f')*(1-a[...,3:]); g=np.clip(o-.66,0,1)*np.array([1,.8,.5]); o=1-(1-np.clip(o,0,1))*(1-unscharf(g*1.4,w/80)*.45)
    bild(o).save(f'out/{n}_{art}_f.png' if art!='lit' else f'out/{n}_f.png')
if __name__=='__main__':
    for n in sys.argv[1:]:
        try: eins(n)
        except FileNotFoundError as e: print('fehlt',n)
