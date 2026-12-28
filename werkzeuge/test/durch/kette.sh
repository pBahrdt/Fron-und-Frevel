#!/bin/bash
# kette.sh vor name:skript:args …  nacheinander
v=$1; shift; for q in "$@"; do IFS=: read n s a <<< "$q"; ./lauf.sh $n $v $s ${a//_/ }; grep -q "^Ende 0" log_$n.txt || { echo "$n ABBRUCH" >> kette.log; break; }; v=$n; echo "$n fertig $(date +%T) $(tail -1 log_$n.txt)" >> kette.log; done; echo KETTE_ENDE >> kette.log
