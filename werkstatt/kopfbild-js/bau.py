import re,json
R='../../site/'
s=open('welt.alt.js').read(); h=open('held.js').read(); fs=open('fsh.js').read()
s=s.replace("  function Bild(canvas){",fs+"\n  function Bild(canvas,held){")
s=s.replace("sh(g.FRAGMENT_SHADER,FS)","sh(g.FRAGMENT_SHADER,held?FSH:FS)")
s=s.replace("'R','N','F'].forEach","'R','N','F','hz','sl','ka','kb','h0','h1','h2','so','ti','zr','zt','lt','fo'].forEach")
s=s.replace("g.uniform1i(U.T,2);\n","g.uniform1i(U.T,2);\n    if(held){var leer=g.createTexture();g.bindTexture(g.TEXTURE_2D,leer);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));['G0','G1','MA','MB','SN'].forEach(function(n,i){g.uniform1i(g.getUniformLocation(P,n),4+i);g.activeTexture(g.TEXTURE4+i);g.bindTexture(g.TEXTURE_2D,leer)})}\n")
i=s.index("  /* Kopfbild: Die Lichter gehen an."); j=s.index("  /* Kamerafahrt durch")
s=s[:i]+h.rstrip()+"\n\n"+s[j:]
# TESTTEIL
i=s.index("  // Selbsttest: vier Fragen"); j=s.index("  // Zeitrechner (KI-Seite)")
s=s[:i]+open('kuppel_tor.js').read()+"\n"+s[j:]
open(R+'welt.js','w').write(s)
