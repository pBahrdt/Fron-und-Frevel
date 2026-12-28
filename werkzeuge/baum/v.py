import cv2,numpy as np
o=[]
for n in('fichte_a','buche'):
    a=cv2.imread(n+'.png',-1).astype(float);b=cv2.resize(a[...,:3]*a[...,3:]/255+90*(1-a[...,3:]/255),(750,750));o.append(b)
    a=cv2.imread(n+'_fern.png',-1).astype(float);b=(a[...,:3]*a[...,3:]/255+90*(1-a[...,3:]/255));o.append(cv2.resize(b,(750,375)))
cv2.imwrite('v.jpg',np.vstack([np.hstack([o[0],o[2]]),np.hstack([o[1],o[3]])]))
