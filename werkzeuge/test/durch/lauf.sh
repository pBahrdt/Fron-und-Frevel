#!/bin/bash
# lauf.sh Name Vorstand Skript Args…  → läuft auf einer Kopie des Vorstands, schreibt st/Name.json
n=$1; v=$2; s=$3; shift 3; cp st/$v.json arbeit_$n.json; STAND=$PWD/arbeit_$n.json DNAME=$n timeout ${ZEIT:-560} node $s "$@" > log_$n.txt 2>&1; echo "Ende $?" >> log_$n.txt; mv arbeit_$n.json st/$n.json
