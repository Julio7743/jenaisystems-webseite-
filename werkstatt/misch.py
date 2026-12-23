import sys
from post import *
o='out/'
def m16(p,wh): im=Image.open(p); a=np.asarray(im,float); a=a/(65535 if a.max()>255 else 255); a=a[...,0] if a.ndim==3 else a; return np.asarray(Image.fromarray(a.astype('float32')).resize(wh,Image.BILINEAR))
def misch(i,p='',tint='#fff'):
    a,b=lade(o+f'tag0{p}.png'),lade(o+f'tag1{p}.png'); h,w=a.shape[:2]; m=np.clip(m16(o+f'sonne/{p or "q"}{i:02d}.png',(w,h)),0,1)**.55
    c=a[...,:3]+(b[...,:3]-a[...,:3])*m[...,None]; s=verlauf(w,h,MORGEN if i<5 else [(0,'#3f86c4'),(.45,'#8fc4e6'),(.75,'#dcecec'),(1,'#e6efe8')],.6); al=a[...,3:]; return bild(c*al+s*(1-al))
if __name__=='__main__':
    t=Image.new('RGB',(1812,1068)); 
    for n,im in enumerate([misch(2),misch(8),misch(15),Image.alpha_composite(Image.open(o+'h5_lit.png').convert('RGBA'),Image.open(o+'schnee.png').convert('RGBA')).convert('RGB')]): t.paste(im.convert('RGB').resize((904,530),Image.LANCZOS),((n%2)*908,(n//2)*534))
    t.save('out/t.png')
