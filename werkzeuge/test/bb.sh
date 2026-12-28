cd /home/claude/test; pkill -f "node gfx.js" ; timeout 580 node gfx.js $1 ${2:--} $3 > gfx/$1.log 2>&1; cat gfx/$1.log | cut -c1-300; python3 - $1 ${2:-uebersicht,boden,stamm,figur,nacht,morgen,regen} <<'P'
import cv2,numpy as np,sys,os
I=[cv2.imread(f'gfx/{sys.argv[1]}_{n}.png') for n in sys.argv[2].split(',')];I=[i for i in I if i is not None]
if len(I)>1 and len(I)%2:I.append(I[0]*0)
cv2.imwrite('t5.jpg',np.vstack([np.hstack(I[k:k+2]) for k in range(0,len(I),2)]) if len(I)>1 else I[0])
P
