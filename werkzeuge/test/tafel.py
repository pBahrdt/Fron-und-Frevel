import sys,cv2,numpy as np
o=sys.argv[1];rows=[]
for i in sys.argv[2:]:
    r=[]
    for k in range(4):
        a=cv2.imread(f'/home/claude/test/w_{i}_{k}.jpg');h,w=a.shape[:2];s=520/h if h>w else 300/h;r.append(cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA))
    rows.append(np.hstack(r))
cv2.imwrite(o,np.vstack(rows),[1,86])
