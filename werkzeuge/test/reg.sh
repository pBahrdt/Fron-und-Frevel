cd /home/claude/test
for x in "perf.js" "perf.js t" "akte/a1.js" "speicher.js" "szflow.js" "v36.js" "intro.js" "akte/a2.js"; do echo "== $x"; timeout 900 node $x 2>&1 | grep -v "SZENE\|Driver" | tail -12 | cut -c1-260; done; echo "== alt"; ROOT=/home/claude/bau/spiel_v37 node perf.js; ROOT=/home/claude/bau/spiel_v37 node perf.js t; echo FERTIG
