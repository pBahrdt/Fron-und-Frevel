cd /home/claude/test
r(){ echo "== $*"; timeout 1200 node "$@" 2>&1 | grep -v "SZENE\|Driver" | tail -14 | cut -c1-260; }
r speicher.js; r akte/a1.js; r szflow.js; r v36.js; r gags.js d gag_tuer,gag_schluss,gag_baum; r akte/a3.js; r akte/a4.js; r akte/a5.js; r akte/a2.js; r natur_t.js; r fa2.js; r mod.js t; r absp.js; echo FERTIG
