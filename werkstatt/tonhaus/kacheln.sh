#!/bin/bash
# kacheln.sh [suffix…]  schneidet alle fertigen Einzelbilder für die Website zu (parallel). Suffixe: "" _s _aus _s_aus
ZIEL_=$(dirname "$(readlink -f "$0")")/../../site/img/haus; PY_=${PY:-$HOME/.cache/jenaisystems-welt/.venv/bin/python}
cd "${BAU:-$HOME/.cache/jenaisystems-damenviertel}"; Z=$ZIEL_; P=$PY_
for S in "${@:-}"; do
 T=(); da(){ [ -f out/th/$1$S.png ] && [ out/th/$1$S.png -nt $Z/$2${S//_/-}.avif ]; }
 for n in web chat ki start pflege wachs poten umset umsetn betreu assi assin schul schuln startb potenb; do da $n d-$n && T+=(d:$n); done
 for p in web=rot chat=blau ki=gruenr pflege=honig wachs=pflaume poten=gruen assi=blau2 umset=petrol2 umsetn=petrol potenb=gruen2 schul=honig2 startb=rot2; do da ${p%=*} w-${p#*=} && T+=(f:$p); done
 for n in quer tafel brett brettn brettm; do da $n $n-u && T+=($n); done
 for n in luecke weg leine efeu efeu2 p1 p2 p4 p6 p7 p8 p9 p10 p11 p12 p13 p14 tal-jena tal-huegel tal-saale tal-daecher tal-wiese; do da $n $n && T+=($n); done
 printf '%s\n' "${T[@]}" | grep . | SUF=$S xargs -P 5 -n 3 $P th_teile6.py $Z
done
