#!/bin/bash
# Alle Innenräume rechnen: kette_innen.sh <karte> <szene:schnee> …   (Standbild und Film)
cd "$(dirname "$0")"; export KARTE=$1; shift
for j in "$@"; do IFS=: read s w <<<"$j"; export SCHNEE=$w; B="blender -b --factory-startup --python-exit-code 1 -P innen.py --"
  env -u FILM $B $s > out/i-$s-$w.log 2>&1 && FILM=1 $B $s >> out/i-$s-$w.log 2>&1 && echo "$(date +%T) $s:$w" >> out/innen.txt || echo "FEHLER $s:$w" >> out/innen.txt; done
