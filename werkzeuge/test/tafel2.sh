timeout 595 node w1.js $1 2>&1 | grep -v "ok" | grep -v " [0-3] \["; echo; shift
