#!/bin/bash
ZIEL_=$(dirname "$(readlink -f "$0")")/../../site/img/haus; PY_=${PY:-$HOME/.cache/jenaisystems-welt/.venv/bin/python}
cd "${BAU:-$HOME/.cache/jenaisystems-damenviertel}"; Z=$ZIEL_
(for q in p5=1 p3=1 vogel=.8 gang1=.6 gang2=.6 gang3=.6; do [ -f out/tfilm/w/x_${q%=*}-${q%=*}/film.json ] && echo "x:$q"; done) | SUF= xargs -P 4 -n 2 $PY_ th_teile6.py $Z
(for q in p5=1 p3=1 vogel=.8 gang1=.6 gang2=.6 gang3=.6 falter=.8 falter2=.8; do [ -f out/tfilm/s/x_${q%=*}-${q%=*}/film.json ] && echo "x:$q"; done) | SUF=_s xargs -P 4 -n 2 $PY_ th_teile6.py $Z
