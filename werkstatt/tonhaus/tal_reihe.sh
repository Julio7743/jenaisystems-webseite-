#!/bin/bash
cd ~/.cache/jenaisystems-welt; k=$1; shift; for n in "$@"; do KARTE=$k ./los.sh c_$n "" tal.py | grep -v HIPEW; done
