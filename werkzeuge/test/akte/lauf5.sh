cd /home/claude/test/akte; export VP=1024x576 OUT=/home/claude/test/enden NUR=a5_14_verrat,a5_14_stell,a5_14_wirt,a5_14_schutz,a5_15_verrat,a5_15_stell,a5_15_wirt,a5_15_schutz,a5_16_verrat,a5_16_stell,a5_16_wirt,a5_16_schutz
for v in 2 1 0; do node a5.js $v b > ../enden/v$v.log 2>&1; echo "v$v $?"; done
