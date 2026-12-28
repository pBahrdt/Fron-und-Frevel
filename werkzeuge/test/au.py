import cv2,numpy as np,sys
L=[cv2.resize(cv2.imread(f'/home/claude/test/a_{i}.jpg'),(700,327),interpolation=cv2.INTER_AREA) for i in sys.argv[2:]]
if len(L)%2:L.append(L[-1])
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,85])
