#!/bin/bash
# Runde 4: alle neuen und geänderten Bilder nacheinander
cd "$(dirname "$0")"
j(){ echo "$(date +%T) $1" >> out/lauf8.txt; ./los.sh "$1" "" "$2" | grep -v "HIP\|ZEIT" >> out/lauf8.txt; }
: > out/lauf8.txt
for s in p1 p2 p3 demo demop erde frage jtag bus heldl heldlp; do j $s leben.py; done
j hero szene.py; j herop szene.py; j morgen mehr.py; j morgenp mehr.py
for r in auto wissen projekt check schulung chat eingang; do j z-$r leben.py; done
j fahrtp mehr.py; j fahrt mehr.py; echo "$(date +%T) FERTIG" >> out/lauf8.txt
