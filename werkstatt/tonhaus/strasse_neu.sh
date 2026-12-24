#!/bin/bash
# strasse_neu.sh  nur Erdgeschosse, Tafelfüße und Straße zuschneiden; Dach, Wand und Tafelflächen bleiben unberührt
cd ~/.cache/jenaisystems-welt; Z=~/Work/jenaisystems-ki-angebote/site/img/haus; N=out/strasse_neu; rm -rf $N; mkdir -p $N
H="f:chat=blau f:ki=gruenr f:web=rot"; A="$H f:pflege=honig f:wachs=pflaume f:poten=gruen f:assi=blau2 f:umset=petrol2 f:umsetn=petrol f:potenb=gruen2 f:schul=honig2 f:startb=rot2"
z(){ export Q=${Q:-62}; printf '%s\n' ${@:2} | SUF=$1 xargs -P 4 -n 3 .venv/bin/python th_teile6.py $N; }
z "" $A brett brettn brettm; z _s $A brett brettn brettm; z _aus $H; z _s_aus $H; Q=62 z "" weg; Q=62 z _aus weg; Q=46 z _s weg; Q=46 z _s_aus weg
cp $N/e-*.avif $N/weg*.avif $N/brett*-u*.avif $Z/
