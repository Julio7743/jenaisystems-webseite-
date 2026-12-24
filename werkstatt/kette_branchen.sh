#!/bin/bash
# Bilder der Branchenseiten: kette_branchen.sh <Karte> <szene | film:szene …>
cd "$(dirname "$0")"; export KARTE=$1; shift
for s in "$@"; do if [[ $s == film:* ]]; then FILM=1 ./los.sh "${s#film:}" "" branchen.py; else ./los.sh "$s" "" branchen.py; fi | grep -E "Error|, line" | grep -v HIP >> out/lauf_br.txt; echo "$(date +%T) $s" >> out/lauf_br.txt; done
