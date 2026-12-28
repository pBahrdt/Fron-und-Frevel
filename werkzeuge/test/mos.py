import cv2,numpy as np,sys
I=[]
for n in sys.argv[1:]:
    i=cv2.imread(f'/home/claude/test/n_{n}.jpg')
    if i is None:continue
    if i.shape[0]>i.shape[1]:i=cv2.copyMakeBorder(i,0,0,0,844-i.shape[1],cv2.BORDER_CONSTANT)
    if i.shape[0]<600 and any('hoch' in q for q in sys.argv):i=cv2.copyMakeBorder(i,0,780-i.shape[0],0,0,cv2.BORDER_CONSTANT)
    cv2.putText(i,n,(380,30),0,.8,(0,255,255),2);I.append(i)
while len(I)%2:I.append(I[0]*0)
cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([np.hstack(I[i:i+2]) for i in range(0,len(I),2)]))
