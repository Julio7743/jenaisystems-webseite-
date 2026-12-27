#!/bin/bash
# stapel.sh <karte> <liste>  arbeitet Zeilen "SCHNEE=1 FILM=x GR=1 SP=40 c_web tonhaus.py" nacheinander ab, bereits Fertiges wird übersprungen
ZIEL_=$(dirname "$(readlink -f "$0")")/../../site/img/haus; PY_=${PY:-$HOME/.cache/jenaisystems-welt/.venv/bin/python}
cd "${BAU:-$HOME/.cache/jenaisystems-damenviertel}"; export KARTE=$1; k=$1
while true; do
  z=$(flock $2.schloss bash -c "head -1 $2; sed -i 1d $2"); [ -z "$z" ] && break
  set -- $z "$2"; l="${@: -1}"; n=$#; skr="${@: -2:1}"; sz="${@: -3:1}"; um="${@:1:$((n-3))}"
  t0=$SECONDS; env $um blender -b --factory-startup --python-exit-code 1 -P $skr -- $sz > "out/log/$(echo $um $sz | tr ' =/' '___').log" 2>&1; echo "$? $((SECONDS-t0))s $um $sz" >> $l.fertig
  set -- $k "$l"
done
