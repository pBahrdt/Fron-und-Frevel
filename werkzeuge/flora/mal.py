# Blaetter, Blueten, Rispen: gemalt aus Wuchsregeln (Umriss, Zaehnung, Aderung, Woelbung), mit Hoehe fuer die Normalkarte
import numpy as np,cv2
rng=np.random.default_rng(11)
def rausch(h,w,f,s=0):
    r=np.random.default_rng(s);o=np.zeros((h,w),np.float32);a=1.
    for k in range(4):
        n=max(2,int(f*2**k));g=r.random((n+1,n+1)).astype(np.float32);o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);a*=.5
    return (o-o.min())/(np.ptp(o)+1e-6)
class Bild:
    def __init__(s,w,h):s.c=np.zeros((h,w,3),np.float32);s.a=np.zeros((h,w),np.float32);s.z=np.zeros((h,w),np.float32)
def blatt(L,B,prof,farbe,rand=None,ader=None,na=7,wi=50,zahn=(0,0),zz=0,tief=.5,s=0,basis=0.,glanz=0.,rippe=1.,falt=0.):
    """L,B Pixel; prof(t) halbe Breite 0..1; zahn=(Anzahl je Seite, Tiefe); wi Aderwinkel"""
    H,W=int(L*1.04)+4,int(B*1.16)+6;y,x=np.mgrid[0:H,0:W].astype(np.float32);t=1-(y-2)/L;u=(x-W/2)/(B/2);au=np.abs(u);tt=np.clip(t,0,1);p=np.maximum(prof(tt),0)
    if zahn[0]:
        q=tt*zahn[0]+au*.5;sg=q-np.floor(q);p=p*(1-zahn[1]*(1-sg)**1.3)
        if zz:q=tt*zahn[0]*zz+au*.7;sg=q-np.floor(q);p=p*(1-zahn[1]*.42*(1-sg))
    d=(p-au)*B/2;al=np.clip(d/1.6+.5,0,1)*(t>0)*(t<1.0);f=np.array(farbe,np.float32);n=rausch(H,W,3,s);n2=rausch(H,W,22,s+1);C=f*(.80+.34*n[...,None])*(.92+.16*n2[...,None])
    if rand is not None:e=np.exp(-np.maximum(d,0)/(B*.10))*(.35+.8*n);C=C*(1-e[...,None])+np.array(rand,np.float32)*e[...,None]
    ae=np.array(ader if ader is not None else f*1.45,np.float32);z=np.sqrt(np.clip(1-(au/np.maximum(p,.02))**2,0,1))*B*.10
    m=np.exp(-(au*B/2/(1.1+B*.012*(1.25-tt)))**2)*rippe;V=m.copy()
    if na:
        k=np.tan(np.radians(90-wi));q=tt*na-au*B/2/L*na*k;fr=q-np.round(q);V=np.maximum(V,np.exp(-(fr*L/na/(1.0+B*.004))**2)*.62*np.clip(1.15-au/np.maximum(p,.02),0,1)*(tt>.02));z+=np.cos(fr*2*np.pi)*-B*.012
        q3=q*3.3+np.sin(au*40)*.1;fr=q3-np.round(q3);V=np.maximum(V,np.exp(-(fr*L/na/3.3/.9)**2)*.14)
    C=C*(1-.75*V[...,None])+ae*.75*V[...,None];z-=V*B*.022;C*=(.78+.22*np.clip(1-au/np.maximum(p,.02)*.5,0,1))[...,None]*(1+.10*np.sign(u)*(1-V))[...,None]
    if basis:C*=(1-basis*np.exp(-tt*5))[...,None]
    o=Bild(W,H);o.c=np.clip(C,0,1);o.a=al;o.z=z*(al>0);o.fuss=(W/2,L+2);return o
def linie(b,P,r0,r1,f,z=1.):
    P=np.array(P,np.float32);n=len(P);h,w=b.a.shape
    for i in range(n-1):
        a,c=P[i],P[i+1];ra=r0+(r1-r0)*i/(n-1);x0,y0=np.floor(np.minimum(a,c)-ra-2).astype(int);x1,y1=np.ceil(np.maximum(a,c)+ra+2).astype(int);x0,y0,x1,y1=max(0,x0),max(0,y0),min(w,x1),min(h,y1)
        if x1<=x0 or y1<=y0:continue
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);d=c-a;l=max(1e-6,d@d);t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/l,0,1);e=np.hypot(xx-a[0]-t*d[0],yy-a[1]-t*d[1]);al=np.clip(ra-e+.5,0,1);S=(slice(y0,y1),slice(x0,x1));sh=(.72+.5*np.clip(1-e/max(ra,.5),0,1))
        b.c[S]=b.c[S]*(1-al[...,None])+np.array(f)*sh[...,None]*al[...,None];b.a[S]=np.maximum(b.a[S],al);b.z[S]=np.where(al>.5,np.sqrt(np.clip(ra*ra-e*e,0,None))*z+3,b.z[S])
def setz(b,o,x,y,win,sk=1.,hell=1.,qs=1.,schatten=.35,spiegel=False):
    """o mit Fusspunkt auf (x,y), Winkel 0 = nach oben, im Uhrzeigersinn; qs staucht quer"""
    a=np.radians(win);c,s=np.cos(a),np.sin(a);fx,fy=o.fuss;sx=sk*qs*(-1 if spiegel else 1);M=np.array([[c*sx,-s*sk,0],[s*sx,c*sk,0]],np.float32);M[:,2]=np.array([x,y])-M[:,:2]@np.array([fx,fy]);h,w=b.a.shape;fl=cv2.INTER_AREA if sk<.6 else cv2.INTER_LINEAR
    pm=cv2.warpAffine(o.c*o.a[...,None],M,(w,h),flags=fl);al=cv2.warpAffine(o.a,M,(w,h),flags=fl);z=cv2.warpAffine(o.z,M,(w,h),flags=fl)*sk
    if schatten:sh=cv2.GaussianBlur(np.roll(al,(3,2),(0,1)),(0,0),3.5);b.c*=(1-schatten*sh*(b.a>0))[...,None]
    b.c=b.c*(1-al[...,None])+pm*hell;b.z=np.where(al>.5,z+cv2.GaussianBlur(b.z,(0,0),2)*.5+1,b.z);b.a=np.maximum(b.a,al)
def normal(b,st=1.):
    z=cv2.GaussianBlur(b.z.astype(np.float32),(0,0),.8);dx=cv2.Sobel(z,cv2.CV_32F,1,0,scale=.125)*st;dy=cv2.Sobel(z,cv2.CV_32F,0,1,scale=.125)*st;dx,dy=np.clip(dx,-1.4,1.4),np.clip(dy,-1.4,1.4);n=np.dstack([-dx,dy,np.ones_like(dx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);n[b.a<.05]=(0,0,1);return n
ei=lambda a,b_,k=1.:(lambda t:(np.clip(t,0,1)**a*np.clip(1-t,0,1)**b_)/((a/(a+b_))**a*(b_/(a+b_))**b_)*k)
