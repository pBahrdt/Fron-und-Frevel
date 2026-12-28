import numpy as np,cv2
T='/home/claude/spiel/tex/';N=1024;rng=np.random.default_rng(5)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
def fbm(f,o=5,s=0):
    r=np.random.default_rng(s+99);a=np.zeros((N,N),np.float32);w=1;t=0
    for i in range(o):
        g=r.random((f,f)).astype(np.float32);g=np.pad(g,3,mode='wrap');k=N/f
        b=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);p=int(3*k);a+=w*b[p:p+N,p:p+N];t+=w;w*=.55;f*=2
    return a/t
def norm(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return n
def sp(n,rgb,nm):
    cv2.imwrite(T+n+'.jpg',np.clip(rgb[:,:,::-1],0,255).astype(np.uint8),[1,88]);cv2.imwrite(T+n+'_n.jpg',((nm*.5+.5)*255)[:,:,::-1].astype(np.uint8),[1,90]);print(n,rgb.mean((0,1)))
# Pflaster: gereihte Katzenkoepfe
R=22;C=20;P=[]
for r in range(R):
    for c in range(C):P.append(((c+.5*(r%2)+rng.uniform(-.2,.2))/C%1,(r+.5+rng.uniform(-.16,.16))/R))
P=np.array(P,np.float32);wx=xx+(fbm(8,3,1)-.5)*.018;wy=yy+(fbm(8,3,2)-.5)*.018
d1=np.full((N,N),9,np.float32);d2=d1.copy();i1=np.zeros((N,N),int);asp=R/C
for i,(px,py) in enumerate(P):
    dx=np.abs((wx-px+.5)%1-.5);dy=np.abs((wy-py+.5)%1-.5);d=((dx*C)**2.6+(dy*R)**2.6)**(1/2.6)
    m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));i1=np.where(m,i,i1);d1=np.where(m,d,d1)
k=d2-d1;st=np.clip((k-.10)/.12,0,1);st=st*st*(3-2*st);dom=np.clip(k/.75,0,1)**.45
kipp=rng.uniform(-1,1,(len(P),2));lx=((wx-P[i1,0]+.5)%1-.5)*C;ly=((wy-P[i1,1]+.5)%1-.5)*R
fein=fbm(48,4,3);grob=fbm(14,4,4);h=st*(dom*.9+(rng.random(len(P))[i1]-.5)*.22+(lx*kipp[i1,0]+ly*kipp[i1,1])*.16+fein*.22)+(1-st)*fbm(64,3,7)*.16
h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.9);pal=np.array([[132,124,112],[118,114,108],[146,132,112],[104,100,97],[140,118,98],[122,120,118]],np.float32)
c=pal[rng.integers(0,6,len(P))]*rng.uniform(.86,1.08,(len(P),1));c=c[i1]*(.62+.42*fein+.34*grob)[...,None];c*=(.70+.36*dom)[...,None]
fu=np.array([74,64,48],np.float32)*(.7+.7*fbm(90,3,8))[...,None];mo=np.array([66,74,38],np.float32)*(.7+.6*fein)[...,None];mk=np.clip((fbm(5,3,9)-.48)*6,0,1)[...,None];fu=fu*(1-mk*.8)+mo*mk*.8;col=fu*(1-st[...,None])+c*st[...,None]
col=col*.62+col.mean(2,keepdims=True)*np.array([1.04,.99,.92],np.float32)*.38;sp('pflaster',col*1.02,norm(h,7.5))
# Biberschwanzdeckung
CZ=8;RZ=10;o=np.zeros((N,N),np.float32);idn=np.zeros((N,N),int);nah=np.full((N,N),9,np.float32);H=np.zeros((N,N),np.float32)
ver=rng.uniform(-.035,.035,(RZ+3,CZ+2));nei=rng.uniform(-.03,.03,(RZ+3,CZ+2))
for r in range(-1,RZ+1):       # obere Reihen liegen ueber den unteren
    y0=r/RZ
    sh=.5*(r%2);u=(xx*CZ-sh)%CZ;ci=np.floor(u).astype(int);fx=u-ci-.5;rr=r%RZ;v=(yy-y0)*RZ+ver[rr,ci]+fx*nei[rr,ci]   # 0 oben..; Ziegel deckt bis v=1+Bogen
    end=1.0+.30*np.sqrt(np.clip(1-(fx/.5)**2*.96,0,1))
    m=(v>0)&(v<end)&(np.abs(fx)<.475)
    # untere Reihe zuerst zeichnen: Reihenfolge von unten nach oben
    nah_=m
    if r==-1:lag=[]
    lag.append((nah_,v,fx,end,rr*CZ+ci))
for m,v,fx,end,i in reversed(lag):
    e=np.clip((end-v)/.07,0,1);s=np.clip((.475-np.abs(fx))/.05,0,1);hh=.35+.5*np.clip(v,0,1.3)/1.3;hh=hh*np.minimum(e**.4,s**.5*.5+.5)
    H=np.where(m,hh,H);idn=np.where(m,i,idn);o=np.where(m,np.minimum(e,s*.6+.4),o)
f=fbm(60,4,21);g=fbm(7,4,22);pal=np.array([[156,82,56],[140,72,50],[168,96,64],[124,66,50],[150,88,62],[112,70,56]],np.float32);cz=pal[rng.integers(0,6,RZ*CZ)]*rng.uniform(.82,1.12,(RZ*CZ,1))
sch=np.ones((N,N),np.float32)
for m,v,fx,end,i in lag:pass
c=cz[idn]*(.70+.55*f)[...,None]*(.45+.55*o)[...,None];c=c*.8+c.mean(2,keepdims=True)*.2;fl=np.clip((g-.52)*5,0,1)*np.clip((f-.42)*5,0,1);c=c*(1-.55*fl[...,None])+np.array([104,104,72],np.float32)*.55*fl[...,None]
H=cv2.GaussianBlur((H+f*.10).astype(np.float32),(0,0),1.);dun=np.clip((cv2.GaussianBlur(H,(0,0),7)-H)*2.4,0,.6);c*=(1-dun)[...,None]
sp('ziegel',c,norm(H,8))
a=cv2.imread(T+'pflaster.jpg');b=cv2.imread(T+'ziegel.jpg');cv2.imwrite('/home/claude/bau/h.jpg',np.hstack([a,b]))
