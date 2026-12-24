import sys,numpy as np,math; from PIL import Image
C=math.cos(math.radians(11)); lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
L=lambda c:(lin(np.asarray(c)/255.)*[.2126,.7152,.0722]).sum(-1)
for n in sys.argv[1:]:
    a=np.asarray(Image.open(f'out/th/{n}.png').convert('RGB')).astype(float); u=a.shape[1]/10.6; y=lambda z:int((20.6-z*C)*u); x=lambda v:int((v+5.3)*u)
    w=L(a[y(8.6):y(4.4),x(-3.4):x(3.4)]); k=lambda f,p:(L(np.array(f))+.05)/(np.percentile(w,p)+.05)
    print(n,'Creme',round(k((253,247,234),97),2),'Gold',round(k((255,227,176),97),2),'Mitte',round(k((253,247,234),50),2))
