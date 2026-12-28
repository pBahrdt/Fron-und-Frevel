import cv2,sys,numpy as np
ids=sys.argv[2].split(',');R=[]
for i in ids:
    R.append(np.hstack([cv2.imread(f'gfx/gg_{i}_{j}.png')[72:760] for j in range(4)]))
im=np.hstack(R) if len(R)==2 and R[0].shape[1]<2000 else np.vstack(R)
s=2000/max(im.shape[:2]);im=cv2.resize(im,None,fx=min(1,s),fy=min(1,s),interpolation=cv2.INTER_AREA);cv2.imwrite(sys.argv[1],im)
