#!/bin/bash
# los.sh <szene> [klein]
f=${3:-szene.py}
blender -b --factory-startup --python-exit-code 1 -P $f -- $2 $1 > out/$1.log 2>&1; grep -E "Error|line [0-9]|ZEIT" out/$1.log
