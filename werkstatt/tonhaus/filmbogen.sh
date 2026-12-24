#!/bin/bash
# filmbogen.sh  packt alle fertig gerenderten Filme, die noch keinen Bogen haben
cd ~/.cache/jenaisystems-welt; Z=~/Work/jenaisystems-ki-angebote/site/img/haus
for j in w s; do s=; [ $j = s ] && s=-s; L=(); for d in out/tfilm/$j/[fs]_*; do [ -d $d ] || continue; n=$(basename $d); [ -f $Z/$n$s.avif ] && [ $Z/$n$s.avif -nt $d/film.json ] && continue
 S=$([ $j = w ] && echo SCHNEE=1 || echo SCHNEE=0); grep -q "^0 .*$S FILM=${n%%-*} .*c_${n##*-}\$" out/liste.txt.fertig && L+=($n); done
 [ ${#L[@]} -gt 0 ] && Q=48 .venv/bin/python th_atlas.py $Z $j "${L[@]}"; done; true
