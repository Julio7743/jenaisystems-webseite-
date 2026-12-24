"Orte der Gesten in site/leben.js eintragen"
import json,os
G={}
for k,q in(('q','quer'),('h','hoch')):
    f=f'out/r10/gesten-{q}-abend.json'; G[k]=json.load(open(f)) if os.path.exists(f) else {}
p='../site/leben.js'; s=open(p).read(); a,b=s.index('// GESTEN_ANFANG'),s.index('    // GESTEN_ENDE')
s=s[:a]+'// GESTEN_ANFANG  (Figur: x, y, Breite, Höhe in Prozent des Bildes; dann Zeile, Breite, Höhe im Bogen und Anzahl. Aus werkstatt/gesten_ein.py)\n    var GESTEN={q:'+json.dumps(G['q'],separators=(',',':')).replace('"','')+',h:'+json.dumps(G['h'],separators=(',',':')).replace('"','')+'};\n'+s[b:]; open(p,'w').write(s)
