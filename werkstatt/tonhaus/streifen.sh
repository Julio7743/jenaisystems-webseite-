#!/bin/bash
cd ~/.cache/jenaisystems-welt; Z=~/Work/jenaisystems-ki-angebote/site/img/haus
(for q in p5=1 p3=1 vogel=.8 gang1=.6 gang2=.6 gang3=.6; do [ -f out/tfilm/w/x_${q%=*}-${q%=*}/film.json ] && echo "x:$q"; done) | SUF= xargs -P 4 -n 2 .venv/bin/python th_teile6.py $Z
(for q in p5=1 p3=1 vogel=.8 gang1=.6 gang2=.6 gang3=.6 falter=.8 falter2=.8; do [ -f out/tfilm/s/x_${q%=*}-${q%=*}/film.json ] && echo "x:$q"; done) | SUF=_s xargs -P 4 -n 2 .venv/bin/python th_teile6.py $Z
