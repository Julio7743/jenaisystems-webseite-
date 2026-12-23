import sys; from post import *; import export_teile as X
if 'rundum' in sys.argv: X.avif(Image.open('out/rundum.png').convert('RGBA'),'rundum.avif',50)
if 'projektor' in sys.argv:
    L=[Image.open(f'out/film/proj_{i}.png').convert('RGBA').resize((336,540),Image.LANCZOS) for i in range(9)]; B=Image.new('RGBA',(336*9,540)); [B.paste(i,(k*336,0)) for k,i in enumerate(L)]; X.avif(B,'projektor.avif',50)
if 'publikum' in sys.argv: X.avif(Image.open('out/publikum.png').convert('RGBA'),'publikum.avif',48)
