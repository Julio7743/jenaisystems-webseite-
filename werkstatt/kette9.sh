#!/bin/bash
# Runde 9: Szenen mit neuen Figuren. kette9.sh <datei:szene[:klein]> …
cd "$(dirname "$0")"
for j in "$@"; do IFS=: read f s k <<<"$j"; echo "$(date +%T) $s" >> out/lauf9.txt; blender -b --factory-startup --python-exit-code 1 -P $f.py -- $k $s > out/$s.log 2>&1 || echo "FEHLER $s" >> out/lauf9.txt; done; echo "$(date +%T) FERTIG $1" >> out/lauf9.txt
