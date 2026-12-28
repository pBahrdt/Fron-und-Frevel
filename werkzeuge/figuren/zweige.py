import cv2,numpy as np,random,math
random.seed(4);i=cv2.imread('/home/claude/bau/kahl.png',-1);H,W=i.shape[:2];o=i.copy()
c0=np.array([58,60,64])
for q in range(4):
    t=i[:,q*1024:(q+1)*1024];a=t[...,3]>120;lay=np.zeros((H,1024),np.uint8)
    ys,xs=np.nonzero(a[:1250]);
    cx=xs.mean()
    def zw(x,y,w,l,d):
        if d<0 or l<6:return
        x2=x+math.cos(w)*l;y2=y-math.sin(w)*l
        cv2.line(lay,(int(x*8),int(y*8)),(int(x2*8),int(y2*8)),255,max(1,d),cv2.LINE_AA,3)
        for _ in range(3):zw(x2 if _ else x+(x2-x)*.6,y2 if _ else y+(y2-y)*.6,w+random.uniform(-.7,.7)+(1.57-w)*.12,l*random.uniform(.6,.85),d-1)
    for _ in range(46):
        k=random.randrange(len(xs));x,y=xs[k],ys[k];zw(x,y,math.atan2(260+random.random()*260,(x-cx)*2.2+random.uniform(-260,260)),random.uniform(70,150),4)
    m=(lay.astype(float)/255*.9);t2=o[:,q*1024:(q+1)*1024];al=np.maximum(t2[...,3]/255.,m)
    leer=t2[...,3]<120;t2[leer,:3]=c0;t2[...,3]=(al*255).astype(np.uint8)
o=cv2.resize(o,(1024,512),interpolation=cv2.INTER_AREA);A=np.clip(o[...,3].astype(float)*1.5,0,255);o[...,3]=A.astype(np.uint8)
cv2.imwrite('/home/claude/spiel/tex/buche_kahl_fern.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88])
f=o[...,3:]/255.;cv2.imwrite('/home/claude/bau/h.jpg',(o[...,:3]*f+210*(1-f)).astype(np.uint8))
