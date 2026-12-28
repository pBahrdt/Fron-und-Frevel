import cv2,sys,numpy as np
n=sys.argv[2:];I=[cv2.resize(cv2.imread(f'{k}.jpg'),(800,498)) for k in n]
if len(I)%2:I.append(I[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(I[i:i+2]) for i in range(0,len(I),2)]))
