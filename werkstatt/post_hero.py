from post import *
n=sys.argv[1]
for art in sys.argv[2:]: 
    p=n=='herop'
    o=zusammen(n,art,ABEND,.60 if p else .58,sterne=150 if p else 260,kz=(.33,.0),wolken=.42,glut=(.3,.35) if p else (.8,.45)); bild(o).save(f'out/{n}_{art}_f.png')
