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

# Quader: grosse behauene Sandsteinbloecke, versetzte Lagen
RZ=6;H=np.zeros((N,N),np.float32);idn=np.zeros((N,N),int);y0=0;rng=np.random.default_rng(12);hs=np.array([.17,.155,.18,.16,.175,.16]);hs/=hs.sum();n0=0
wx=(xx+(fbm(10,3,41)-.5)*.006)%1;wy=(yy+(fbm(10,3,42)-.5)*.006)%1
for r in range(RZ):
    k=int(rng.integers(3,5));b=rng.uniform(.8,1.3,k);b/=b.sum();x0=rng.uniform(0,1)
    for c in range(k):
        dx=np.abs((wx-(x0+b[c]/2)+.5)%1-.5);dy=np.abs((wy-(y0+hs[r]/2)+.5)%1-.5);d=np.minimum(b[c]/2-dx,hs[r]/2-dy);m=d>0
        H=np.where(m,np.clip((d-.0035)/.007,0,1),H);idn=np.where(m,n0,idn);n0+=1;x0=(x0+b[c])%1
    y0+=hs[r]
f=fbm(70,4,43);g=fbm(9,4,44);sch=fbm(6,2,45);streif=cv2.resize(fbm(24,4,46)[:, :96],(N,N));lag=(yy*46+(g-.5)*7+idn*3.7)%1;lag=np.abs(lag-.5)*2
pal=np.array([[168,148,116],[158,138,104],[176,158,128],[150,128,98],[164,140,102],[154,142,120]],np.float32);c=pal[rng.integers(0,6,n0)]*rng.uniform(.88,1.08,(n0,1));c=c[idn]*(.70+.36*f+.22*g+.06*lag)[...,None]
fu=np.array([150,138,116],np.float32)*(.60+.5*f)[...,None];c=fu*(1-H[...,None])+c*H[...,None];ru=np.clip((g-.50)*3.2,0,.45)[...,None];c=c*(1-ru)+np.array([84,78,66],np.float32)*ru
loch=np.clip((fbm(90,3,47)-.70)*6,0,1);h=H*.55+f*.22*H+lag*.04*H-loch*.25*H;sp('quader',c*(1-.22*loch)[...,None],norm(cv2.GaussianBlur(h.astype(np.float32),(0,0),.8),7))
# Fels: geschichteter Keupersandstein, gebrochen
r=np.random.default_rng(31);P=r.random((150,2)).astype(np.float32);wx=xx+(fbm(7,4,51)-.5)*.10;wy=yy+(fbm(7,4,52)-.5)*.05;d1=np.full((N,N),9,np.float32);d2=d1.copy();i1=np.zeros((N,N),int)
for i,(px,py) in enumerate(P):
    dx=np.abs((wx-px+.5)%1-.5)*.72;dy=np.abs((wy-py+.5)%1-.5)*1.5;d=np.hypot(dx,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));i1=np.where(m,i,i1);d1=np.where(m,d,d1)
spalt=np.clip((d2-d1)/.014+np.clip((fbm(6,4,57)-.44)*7,0,1),0,1);f=fbm(60,4,53);g=fbm(8,5,54);st=cv2.resize(fbm(40,3,55)[:,:60],(N,N));kipp=r.uniform(-1,1,(150,2));h=(r.random(150)[i1]*.5+(((wx-P[i1,0]+.5)%1-.5)*kipp[i1,0]+((wy-P[i1,1]+.5)%1-.5)*kipp[i1,1])*3.5)*.55+f*.45+st*.65+fbm(14,4,58)*.7;h=h*(.45+.55*spalt)
c=np.array([172,156,128],np.float32)*(.52+.34*f+.30*g+.22*st)[...,None]*r.uniform(.95,1.05,150)[i1][...,None]*(.55+.45*spalt)[...,None];sp('fels',c,norm(cv2.GaussianBlur(h.astype(np.float32),(0,0),1.),9))
a=cv2.imread(T+'quader.jpg');b=cv2.imread(T+'fels.jpg');k=cv2.imread(T+'halme.webp',-1);k=(k[:,:,:3]*(k[:,:,3:]/255.)).astype(np.uint8);cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([np.hstack([a,b]),k]))
