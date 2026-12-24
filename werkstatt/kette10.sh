#!/bin/bash
# Runde 10: kette10.sh <Karte> <szene …>
cd "$(dirname "$0")"; export KARTE=$1; shift
for s in "$@"; do ./los.sh "$s" "" runde10.py | grep -E "Error|, line" | grep -v HIP >> out/lauf10.txt; echo "$(date +%T) $s" >> out/lauf10.txt; done
