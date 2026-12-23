#!/bin/bash
# Runde 6: alles mit der beruhigten Palette neu. kette6.sh <liste>
cd "$(dirname "$0")"
j(){ echo "$(date +%T) $1" >> out/lauf6.txt; ./los.sh "$1" "" "$2" | grep "Error\|line" >> out/lauf6.txt; }
while [ $# -gt 0 ]; do j "${1%%:*}" "${1##*:}.py"; shift; done; echo "$(date +%T) FERTIG" >> out/lauf6.txt
