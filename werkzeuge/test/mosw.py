import cv2,numpy as np,sys
I=[]
for n in sys.argv[1:]:
    i=cv2.imread(f'/home/claude/test/w_{n}.jpg');cv2.putText(i,n,(380,30),0,.8,(0,255,255),2);I.append(i)
while len(I)%2:I.append(I[0]*0)
cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([np.hstack(I[i:i+2]) for i in range(0,len(I),2)]))
