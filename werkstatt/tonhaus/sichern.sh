#!/bin/bash
# sichern.sh  legt die Werkzeuge der Tonhäuser ins Repo, ohne Pfade dieses Rechners
Q=~/.cache/jenaisystems-welt; Z=~/Work/jenaisystems-ki-angebote/werkstatt; mkdir -p $Z/tonhaus; cd $Q
cp strasse_neu.sh tonhaus.py th_film.py th_atlas.py tal.py th_teile6.py stapel.sh kacheln.sh streifen.sh filmbogen.sh tal_reihe.sh kontrast.py tonstrasse.py $Z/tonhaus/
cp ent/{seiten.py,stil.py,daten.py,haeuser_kern.css,bild.mjs,film.mjs,schuss.mjs,sichern.sh} $Z/tonhaus/
for f in lib rend runde5 stadt szene schnee5; do cmp -s $f.py $Z/$f.py || { echo "geändert $f"; cp $f.py $Z/; }; done
sed -i "s#createRequire(./home/[^)]*)#createRequire(process.env.PW||import.meta.url)#;s#$HOME#~#g;s#/tmp/th#out/probe#g;s#/tmp/#out/#g" $(ls $Z/tonhaus/* | grep -v sichern)
grep -rnE "$HOME|/tm[p]" $Z/tonhaus $Z/*.py; true
