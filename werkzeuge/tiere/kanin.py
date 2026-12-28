# Hauskaninchen, sitzend: Koerper aus verschmolzenen Ellipsoiden, danach vereinfacht. Vorn = +z, Meter.
import numpy as np,json,base64,sys
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
R=np.array
def dreh(ax,ay,az):
    c,s=np.cos,np.sin;X=R([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]);Y=R([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]);Z=R([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]]);return Y@X@Z
T=[]  # Mitte, Halbachsen, Drehung, Farbe, Verschmelzung
def e(c,r,rot=(0,0,0),f=0,k=.018,sp=False):
    for s in((1,-1) if sp else (1,)):T.append((R([c[0]*s,c[1],c[2]]),R(r),dreh(rot[0],rot[1]*s,rot[2]*s),f,k))
e((0,.098,-.055),(.074,.078,.098),(-.10,0,0),0,.03)      # Hinterleib, runder Ruecken
e((0,.082,.050),(.058,.062,.080),(.12,0,0),0,.03)        # Brust
e((.052,.066,-.070),(.034,.058,.066),(.25,.12,0),0,.022,True) # Keulen
e((0,.036,.0),(.056,.026,.125),(0,0,0),1,.025)           # Bauch, hell
e((0,.106,.116),(.036,.038,.046),(-.3,0,0),0,.028)       # Hals
e((0,.128,.150),(.0375,.036,.044),(.22,0,0),0,.018)      # Schaedel
e((0,.113,.186),(.0245,.0235,.030),(.30,0,0),0,.016)     # Schnauze
e((.013,.106,.198),(.0135,.0125,.015),(0,0,0),1,.007,True) # Lefzen
e((.026,.112,.158),(.017,.019,.024),(0,0,0),0,.012,True) # Backen
e((.021,.186,.108),(.0135,.052,.0062),(-.62,.34,-.16),2,.007,True) # Ohren
e((.026,.030,.108),(.0135,.040,.0145),(.12,0,0),0,.010,True)  # Vorderlaeufe
e((.027,.009,.126),(.0135,.0095,.024),(0,0,0),1,.007,True)    # Pfoten
e((.053,.011,-.012),(.0165,.011,.056),(0,.06,0),1,.010,True)  # Hinterfuesse
e((0,.090,-.158),(.022,.026,.020),(0,0,0),1,.012)        # Blume
h=.0033;lo=R([-.115,-.004,-.20]);hi=R([.115,.262,.235]);n=((hi-lo)/h).astype(int)+1
g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).astype(np.float32)
D=np.full(n,1.,np.float32);C=np.zeros((*n,3),np.float32)
FA=R([[.55,.43,.31],[.93,.90,.85],[.62,.47,.38]])
for c,r,M,f,k in T:
    p=(g-c.astype(np.float32))@M.astype(np.float32);q=np.linalg.norm(p/r,axis=-1);l=np.linalg.norm(p/(r*r),axis=-1)+1e-6;d=q*(q-1)/l;h_=np.clip(.5+.5*(D-d)/k,0,1);D=D*(1-h_)+d*h_-k*h_*(1-h_);C=C*(1-h_[...,None])+FA[f]*h_[...,None]
D=gaussian_filter(D,.6);D=np.maximum(D,-(g[...,1]-.0005)*1)
v,f,_,_=marching_cubes(D,0);ix=np.clip(np.round(v).astype(int),0,n-1);col=C[ix[:,0],ix[:,1],ix[:,2]];V=v*h+lo;f=f[:,::-1]
sys.path.insert(0,'/home/claude/bau/natur');sys.path.insert(0,'/home/claude/bau/baum')
# Haeufung: Punkte zu Zellen zusammenfassen (feiner am Kopf)
def haufen(V,f,col):
    z=np.where((V[:,2]>.09)|(V[:,1]>.14),.0066,.0142)
    a=np.c_[np.floor(V/z[:,None]).astype(int),(z<.008).astype(int)];_,inv=np.unique(a,axis=0,return_inverse=True);inv=inv.ravel();m=inv.max()+1;w=np.bincount(inv,minlength=m)
    P=np.stack([np.bincount(inv,V[:,i],m)/w for i in range(3)],1);Q=np.stack([np.bincount(inv,col[:,i],m)/w for i in range(3)],1);F=inv[f];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];F=F[np.unique(np.sort(F,1),axis=0,return_index=True)[1]];return P,F,Q
P,F,Q=haufen(V,f,col)
N=np.zeros_like(P);t=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);[np.add.at(N,F[:,i],t) for i in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
if (N*(P-P.mean(0))).sum()<0:F=F[:,::-1];N=-N
# Ohrinnenseite rosa, Schattierung am Bauch, dunkler Aalstrich
ohr=(P[:,1]>.158)&(P[:,2]<.135)&(P[:,2]>.055);inn=ohr&(N[:,2]>.25);Q[inn]=Q[inn]*.35+R([.80,.55,.50])*.65
rk=np.clip((N[:,1]-.3)/.7,0,1)*(P[:,1]>.10)*(~ohr);Q*=(1-.22*rk)[:,None]
nase=(P[:,2]>.206)&(P[:,1]>.107)&(np.abs(P[:,0])<.010);Q[nase]=R([.62,.40,.38])
Q*=(1-.35*np.clip(1-P[:,1]/.03,0,1))[:,None]
# Augen
from math import cos,sin,pi
def kugel(c,r,fa,a=7,b=10):
    global P,F,N,Q
    o=len(P);p=[];q=[]
    for i in range(a+1):
        for j in range(b):t_=i/a*pi;u=j/b*2*pi;d=R([sin(t_)*cos(u),cos(t_),sin(t_)*sin(u)]);p.append(R(c)+d*r);q.append(d)
    k=[]
    for i in range(a):
        for j in range(b):A,B_=o+i*b+j,o+i*b+(j+1)%b;k+=[[A,B_,A+b],[B_,B_+b,A+b]]
    P=np.vstack([P,p]);N=np.vstack([N,q]);Q=np.vstack([Q,np.tile(fa,(len(p),1))]);F=np.vstack([F,k])
for s in(1,-1):kugel((.0325*s,.134,.160),.0078,R([.035,.022,.018]))
lum=np.zeros(len(P));lum[-2*80:]=1
uv=np.c_[P[:,2]*7+P[:,0]*2,P[:,1]*7+np.abs(P[:,0])*3]
print(len(P),len(F));assert len(P)<65536
q=dict(n=len(P),i=int(F.size));b=b''.join([P.astype('<f4').tobytes(),np.c_[N*127,np.zeros(len(N))].astype('i1').tobytes(),uv.astype('<f4').tobytes(),np.c_[np.clip(Q*255,0,255),lum*255].astype('u1').tobytes(),F.astype('<u2').tobytes()])
json.dump(dict(**q,d=base64.b64encode(b).decode()),open('/home/claude/spiel/leute/kanin.json','w'))
