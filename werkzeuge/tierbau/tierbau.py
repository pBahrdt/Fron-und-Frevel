# Tiere aus Rechenformen: weich verschmolzene Koerper, Knochen je Teil, daraus Haltungen als Verformung. Vorn = +z, oben = +y, Meter.
import numpy as np,base64,json
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter,map_coordinates
R=lambda *a:np.array(a,float)
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def dreh(ax=0,ay=0,az=0):
    c,s=np.cos,np.sin;X=R([1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]);Y=R([c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]);Z=R([c(az),-s(az),0],[s(az),c(az),0],[0,0,1]);return Y@X@Z
_n=np.random.default_rng(5).random((24,24,24))
def rau(P,f):
    q=(P*f)%24;return map_coordinates(_n,q.T,order=1,mode='grid-wrap')
class Tier:
    def __init__(s):s.T=[];s.B={'w':(None,R(0,0,0))};s.extra=[];s.farben=[]
    def bein(s,n,vater,punkt):s.B[n]=(vater,np.array(punkt,float));return n
    def f(s,c):s.farben.append(np.array(c,float));return len(s.farben)-1
    def ell(s,c,r,b='w',rot=(0,0,0),k=.02,f=-1,sp=False):
        for v in((1,-1) if sp else (1,)):s.T.append(('e',R(c[0]*v,c[1],c[2]),np.array(r,float),dreh(rot[0],rot[1]*v,rot[2]*v),k,s.bn(b,v),f))
    def bn(s,b,v):return b if v>0 or b+'_' not in s.B else b+'_'
    def kap(s,a,b_,r0,r1,b='w',k=.01,f=-1,sp=False,q=1.):
        for v in((1,-1) if sp else (1,)):s.T.append(('k',R(a[0]*v,a[1],a[2]),R(b_[0]*v,b_[1],b_[2]),(r0,r1,q),k,s.bn(b,v),f))
    def paar(s,n,vater,punkt):
        s.B[n]=(vater,R(*punkt));vv=vater+'_' if vater+'_' in s.B else vater;s.B[n+'_']=(vv,R(-punkt[0],punkt[1],punkt[2]))
    def netz(s,h,ziel=2200,boden=0.,glatt=.55):
        lo=np.min([np.minimum(t[1],t[2]) - max(t[3][:2]) if t[0]=='k' else t[1]-t[2].max() for t in s.T],0)-3*h;hi=np.max([np.maximum(t[1],t[2])+max(t[3][:2]) if t[0]=='k' else t[1]+t[2].max() for t in s.T],0)+3*h
        if boden is not None:lo[1]=max(lo[1],-3*h)
        n=((hi-lo)/h).astype(int)+1;ax=[(lo[i]+np.arange(n[i])*h).astype(np.float32) for i in range(3)];D=np.full(n,9.,np.float32)
        for t in s.T:
            k=t[4]
            if t[0]=='e':a,b=t[1]-t[2].max()-4*k,t[1]+t[2].max()+4*k
            else:r=max(t[3][:2]);a,b=np.minimum(t[1],t[2])-r-4*k,np.maximum(t[1],t[2])+r+4*k
            I=[slice(max(0,int((a[i]-lo[i])/h)),min(n[i],int((b[i]-lo[i])/h)+2)) for i in range(3)];g=np.stack(np.meshgrid(*[ax[i][I[i]] for i in range(3)],indexing='ij'),-1)
            if not g.size:continue
            d=s.sdf(t,g);E=D[tuple(I)];q=np.clip(.5+.5*(E-d)/k,0,1);D[tuple(I)]=E*(1-q)+d*q-k*q*(1-q)
        D=gaussian_filter(D,glatt)
        if boden is not None:
            y=ax[1][None,:,None];D=np.maximum(D,-(y-boden-.0002))
        v,F,_,_=marching_cubes(D,0);V=v*h+lo;F=F[:,::-1]
        def zu(z):
            a=np.floor(V/z).astype(int);_,inv=np.unique(a,axis=0,return_inverse=True);return inv.ravel()
        z=h*1.05;inv=zu(z)
        while inv.max()+1>ziel:z*=1.06;inv=zu(z)
        m=inv.max()+1;w=np.bincount(inv,minlength=m);P=np.stack([np.bincount(inv,V[:,i],m)/w for i in range(3)],1);G=inv[F];G=G[(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2])];G=G[np.unique(np.sort(G,1),axis=0,return_index=True)[1]]
        N=np.zeros_like(P);t=np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]]);[np.add.at(N,G[:,i],t) for i in range(3)];N=nrm(N)
        # Richtung pruefen: aussen liegt der Abstand groesser
        e=np.stack([s.dist(P+N*h),s.dist(P-N*h)]);
        if (e[0]<e[1]).mean()>.5:G=G[:,::-1];N=-N
        s.P,s.F,s.N=P,G,N;namen=list(s.B);W=np.zeros((len(P),len(namen)));C=np.zeros((len(P),len(s.farben)+1));sc=h*2.2
        for t in s.T:
            d=s.sdf(t,P.astype(np.float32));w=np.exp(-np.maximum(d,0)/sc*1.0);W[:,namen.index(t[5])]=np.maximum(W[:,namen.index(t[5])],w);C[:,t[6]]=np.maximum(C[:,t[6]],np.exp(-np.maximum(d,0)/(h*.8)))
        s.W=W**2/((W**2).sum(1,keepdims=True)+1e-9);s.C=C/(C.sum(1,keepdims=True)+1e-9);s.namen=namen;s.L=np.zeros(len(P));return s
    def dist(s,P):return np.min([s.sdf(t,P.astype(np.float32)) for t in s.T],0)
    def sdf(s,t,g):
        if t[0]=='e':
            p=(g-t[1].astype(np.float32))@t[3].astype(np.float32);r=t[2];q=np.linalg.norm(p/r,axis=-1);l=np.linalg.norm(p/(r*r),axis=-1)+1e-6;return q*(q-1)/l
        a,b=t[1].astype(np.float32),t[2].astype(np.float32);ba=b-a;pa=g-a;h=np.clip((pa@ba)/(ba@ba+1e-12),0,1);d=pa-h[...,None]*ba
        if t[3][2]!=1:d=d*np.array([1/t[3][2],1,1],np.float32)
        return np.linalg.norm(d,axis=-1)-(t[3][0]+(t[3][1]-t[3][0])*h)
    def male(s,fn):
        Q=fn(s.P,s.N);k=s.C[:,-1:] if len(s.farben) else 1.;Q=Q*k
        for i,c in enumerate(s.farben):Q=Q+s.C[:,i:i+1]*c
        s.Q=np.clip(Q,0,1);return s
    def dazu(s,P,F,N,Q,b,L=0):
        o=len(s.P);P=np.asarray(P,float);s.P=np.vstack([s.P,P]);s.F=np.vstack([s.F,np.asarray(F)+o]);s.N=np.vstack([s.N,nrm(np.asarray(N,float))]);Q=np.asarray(Q,float);s.Q=np.vstack([s.Q,np.tile(Q,(len(P),1)) if Q.ndim==1 else Q]);w=np.zeros((len(P),len(s.namen)));w[:,s.namen.index(b)]=1;s.W=np.vstack([s.W,w]);s.L=np.r_[s.L,np.full(len(P),L)]
    def auge(s,c,r,b='kopf',fa=(.03,.02,.015),a=5,n=8,iris=None):
        for v in(1,-1):
            P,N,Q=[],[],[]
            for i in range(a+1):
                for j in range(n):t,u=i/a*np.pi,j/n*2*np.pi;d=R(np.cos(t)*v,np.sin(t)*np.cos(u),np.sin(t)*np.sin(u));P.append(R(c[0]*v,c[1],c[2])+d*r);N.append(d);Q.append(fa if iris is None or i<=1 else iris)
            F=[]
            for i in range(a):
                for j in range(n):A,B=i*n+j,i*n+(j+1)%n;q=[[A,B,A+n],[B,B+n,A+n]];F+=q if v<0 else [x[::-1] for x in q]
            s.dazu(P,F,N,np.array(Q),b,1)
    def pose(s,q):
        """q: Knochen -> (nick, dreh, roll) oder dazu Verschiebung (…, dx,dy,dz)"""
        M={}
        def mat(n):
            if n in M:return M[n]
            v,p=s.B[n];Mv=mat(v) if v else np.eye(4);w=q.get(n);A=np.eye(4)
            if w is not None:
                A[:3,:3]=dreh(*w[:3]);A[:3,3]=p-A[:3,:3]@p
                if len(w)>3:A[:3,3]+=w[3:]
            M[n]=Mv@A;return M[n]
        H=np.c_[s.P,np.ones(len(s.P))];o=np.zeros_like(s.P)
        for i,n in enumerate(s.namen):o+=s.W[:,i:i+1]*(H@mat(n).T)[:,:3]
        return o-s.P
class Lager:
    def __init__(s):s.J={};s.b=bytearray()
    def leg(s,a):
        while len(s.b)%4:s.b.append(0)
        o=len(s.b);s.b+=a.tobytes();return o
    def tier(s,n,t,posen,**x):
        P=t.P;assert len(P)<65536,n;m=np.abs(P).max()/32000;e=dict(n=len(P),i=int(t.F.size),s=float(m),p=s.leg(np.round(P/m).astype('<i2')),q=s.leg(np.c_[t.N*127,np.zeros(len(P))].astype('i1')),c=s.leg(np.c_[np.clip(t.Q*255,0,255),t.L*255].astype('u1')),f=s.leg(t.F.astype('<u2')),m={},**x)
        for k,d in posen.items():
            w=max(1e-6,np.abs(d).max()/127);e['m'][k]=[s.leg(np.round(d/w).astype('i1')),float(w)]
        s.J[n]=e;print(n,len(P),len(t.F),P.min(0).round(2),P.max(0).round(2))
    def raus(s,f):json.dump(dict(j=s.J,d=base64.b64encode(bytes(s.b)).decode()),open(f,'w'),separators=(',',':'));print(f,len(s.b)//1024,'KB')
def bild(t,d=None,yaw=.9,W=300,H=230,z=None,hell=1.):
    """Schnelles Pruefbild mit Tiefenpuffer"""
    P=t.P+(0 if d is None else d);M=dreh(.12,0,0)@dreh(0,yaw,0).T if 0 else dreh(.18,0,0)@dreh(0,-yaw,0);V=P@M.T;N=t.N@M.T;c=(V.max(0)+V.min(0))/2;k=min(W/np.ptp(V[:,0]),H/np.ptp(V[:,1]))*.9 if z is None else z;X=(V[:,0]-c[0])*k+W/2;Y=H/2-(V[:,1]-c[1])*k
    I=np.ones((H,W,3))*.42;Zb=np.full((H,W),-1e9);li=nrm(R(.4,.8,.5));sh=(.35+.75*np.clip(N@li,0,1))[:,None]*t.Q*hell
    for a,b,e in t.F:
        x0,x1=int(max(0,min(X[a],X[b],X[e]))),int(min(W-1,max(X[a],X[b],X[e])+1));y0,y1=int(max(0,min(Y[a],Y[b],Y[e]))),int(min(H-1,max(Y[a],Y[b],Y[e])+1))
        de=(Y[b]-Y[e])*(X[a]-X[e])+(X[e]-X[b])*(Y[a]-Y[e])
        if abs(de)<1e-9 or x1<x0 or y1<y0:continue
        yy,xx=np.mgrid[y0:y1+1,x0:x1+1];u=((Y[b]-Y[e])*(xx-X[e])+(X[e]-X[b])*(yy-Y[e]))/de;v=((Y[e]-Y[a])*(xx-X[e])+(X[a]-X[e])*(yy-Y[e]))/de;w=1-u-v;m=(u>=-.01)&(v>=-.01)&(w>=-.01);zz=u*V[a,2]+v*V[b,2]+w*V[e,2];S=(slice(y0,y1+1),slice(x0,x1+1));m&=zz>Zb[S];Zb[S][m]=zz[m];I[S][m]=(u[...,None]*sh[a]+v[...,None]*sh[b]+w[...,None]*sh[e])[m]
    return (np.clip(I,0,1)**(1/1.1)*255).astype(np.uint8)
def rohr(t,Z,r,Q,b,n=6,flach=1.,zu=True):
    """Schlauch durch Punkte; Farbe je Punkt"""
    Z=np.array(Z,float);r=np.broadcast_to(np.array(r,float),(len(Z),));T=np.gradient(Z,axis=0);T=nrm(T);u=R(0,1,0) if abs(T[0][1])<.9 else R(1,0,0);P,N,C,F=[],[],[],[]
    for i,(z,d) in enumerate(zip(Z,T)):
        a=nrm(np.cross(u,d));b_=np.cross(d,a);u=b_
        for j in range(n):w=j/n*2*np.pi;e=a*np.cos(w)+b_*np.sin(w)*flach;P.append(z+e*r[i]);N.append(a*np.cos(w)*flach+b_*np.sin(w));C.append(Q[i] if len(np.shape(Q))>1 else Q)
    for i in range(len(Z)-1):
        for j in range(n):A,B=i*n+j,i*n+(j+1)%n;F+=[[A,B,A+n],[B,B+n,A+n]]
    m=len(P)
    if zu:
        for e,s in((0,-1),(len(Z)-1,1)):
            P.append(Z[e]);N.append(T[e]*s);C.append(Q[e] if len(np.shape(Q))>1 else Q)
            for j in range(n):A,B=e*n+j,e*n+(j+1)%n;F.append([A,B,len(P)-1] if s>0 else [B,A,len(P)-1])
    t.dazu(P,F,N,np.array(C),b);return len(P)
def leer(t):
    t.P=np.zeros((0,3));t.F=np.zeros((0,3),int);t.N=np.zeros((0,3));t.Q=np.zeros((0,3));t.namen=list(t.B);t.W=np.zeros((0,len(t.namen)));t.L=np.zeros(0);return t
def flaeche(t,G,Q,b,Qu=None,d=0.):
    """Gitter G (a,b,3) als beidseitige Flaeche"""
    G=np.array(G,float);a,c=G.shape[:2];n=nrm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0)));n=-n if n[...,1].mean()<-.12 else n;I=np.arange(a*c).reshape(a,c);f=np.array([[I[i,j],I[i,j+1],I[i+1,j]] for i in range(a-1) for j in range(c-1)]+[[I[i,j+1],I[i+1,j+1],I[i+1,j]] for i in range(a-1) for j in range(c-1)])
    w=np.cross(G.reshape(-1,3)[f[:,1]]-G.reshape(-1,3)[f[:,0]],G.reshape(-1,3)[f[:,2]]-G.reshape(-1,3)[f[:,0]]);
    if (w*n.reshape(-1,3)[f[:,0]]).sum()<0:f=f[:,::-1]
    Q=np.broadcast_to(np.array(Q,float),(a,c,3)).reshape(-1,3);Qu=Q if Qu is None else np.broadcast_to(np.array(Qu,float),(a,c,3)).reshape(-1,3);o=len(t.P);t.dazu((G+n*d).reshape(-1,3),f,n.reshape(-1,3),Q,b);t.dazu((G-n*d).reshape(-1,3),f[:,::-1],-n.reshape(-1,3),Qu,b);return o
def zeige(B,f,wahl,sp=2):
    import cv2;Z=[]
    for n,(t,p) in B.items():
        e=[bild(t,p.get('_'))]+[bild(t,p[k]) if k in p else e0*0 for k in wahl(p) for e0 in [np.zeros((230,300,3),np.uint8)]];cv2.putText(e[0],n,(6,18),0,.55,(255,255,255),1);Z.append(np.hstack(e))
    h=-(-len(Z)//sp);Z+=[Z[0]*0]*(sp*h-len(Z));cv2.imwrite(f,np.hstack([np.vstack(Z[i*h:(i+1)*h]) for i in range(sp)])[...,::-1])
