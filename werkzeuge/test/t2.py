import sys,cv2,numpy as np
o=sys.argv[1];w=int(sys.argv[2]);n=int(sys.argv[3]);L=[]
for f in sys.argv[4:]:
    a=cv2.imread(f'/home/claude/test/{f}.jpg')
    if a is None: a=np.zeros((430,760,3),np.uint8)
    L.append(cv2.resize(a,(w,int(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA))
while len(L)%n:L.append(np.zeros_like(L[0]))
cv2.imwrite(o,np.vstack([np.hstack(L[i:i+n]) for i in range(0,len(L),n)]),[1,86])
