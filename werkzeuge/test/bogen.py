import cv2,numpy as np,sys,re
N=re.findall(r"'(k_\w+)'",open('gesten.js').read().split("||[")[1].split("];")[0])
if len(sys.argv)>1:N=sys.argv[1].split(',')
o=[]
for c in N:
    r=np.hstack([cv2.imread(f'ges/{c}_{i}.jpg')[40:,40:210] for i in range(3)]);cv2.putText(r,c,(4,14),0,.45,(0,0,255),1);o.append(r)
while len(o)%4:o.append(np.zeros_like(o[0]))
cv2.imwrite('g.jpg',np.vstack([np.hstack(o[i:i+4]) for i in range(0,len(o),4)]))
