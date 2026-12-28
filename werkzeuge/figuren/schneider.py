import sys;sys.path.insert(0,'/home/claude/bau')
from karte import *;import cv2,struct
Z='/home/claude/quellen/z/'
S=1024
FACE=['EyeBlinkLeft','EyeBlinkRight','JawOpen','MouthSmileLeft','MouthSmileRight','BrowInnerUp','BrowDownLeft','BrowDownRight','MouthFunnel','MouthPucker','MouthFrownLeft','MouthFrownRight','EyeSquintLeft','EyeSquintRight','01_PP','02_FF','10_aa','11_E','13_O','MouthClose']
MERGE=dict(blink=['EyeBlinkLeft','EyeBlinkRight'],jaw=['JawOpen'],smile=['MouthSmileLeft','MouthSmileRight'],browUp=['BrowInnerUp'],browDown=['BrowDownLeft','BrowDownRight'],frown=['MouthFrownLeft','MouthFrownRight'],squint=['EyeSquintLeft','EyeSquintRight'],PP=['01_PP'],FF=['02_FF'],aa=['10_aa'],EE=['11_E'],OO=['13_O'],pucker=['MouthPucker'])
def stoffe():
    r={}
    def t(repo,n,s=256):
        im=cv2.imread(f'{Z}{repo}/{n}/1k/{n}_diff_1k.jpg').astype(np.float32);g=im.mean(2);g=g/cv2.GaussianBlur(g,(0,0),60);g=cv2.resize(g,(s,s),interpolation=cv2.INTER_AREA);return np.tile(g/g.mean(),(S//s,S//s))
    r['wolle']=t('polyhaven-textures-textiles-and-leather','caban',512);r['leinen']=t('polyhaven-textures-textiles-and-leather-2','rough_linen',512);r['grob']=t('polyhaven-textures-textiles-and-leather-2','hessian_230',256);r['leder']=t('polyhaven-textures-textiles-and-leather','fabric_leather_02',512)
    return r
ST=stoffe()
def lin(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in(4,2,0)],np.float32)   # BGR
def med(r,t):
    pass
def klassen(r,tex):
    """Klasse je Dreieck aus Insel-Farbe und Knochen"""
    l=inseln(r,True);d=dom(r);F=r['F'];b=r['mn'].index('body');K=np.full(len(F),'',object);n=r['name']
    uv=r['U'][F].mean(1);px=tex[np.clip(((1-uv[:,1]%1)*S).astype(int),0,S-1),np.clip((uv[:,0]%1*S).astype(int),0,S-1)].astype(float)
    P=r['P'][F].mean(1);bone=d[F[:,0]]
    for i in np.unique(l[r['mat']==b]):
        t=l==i;c=np.median(px[t],0);p=P[t];bb=set(bone[t]);br=c.mean();y=p[:,1]
        hand=np.mean([('Hand' in q or 'Finger' in q) for q in bone[t]])>.5;foot=np.mean([('Foot' in q or 'Toe' in q) for q in bone[t]])>.5
        leg=np.mean([('Thigh' in q or 'Calf' in q) for q in bone[t]])>.5
        skin=c[2]>c[0]*1.35 and c[2]>120 and c[2]-c[1]>25
        if hand:k='haut' if n!='Gardener_Male_01' else 'handschuh'
        elif foot and y.max()<.35:k='schuh'
        elif n=='Medical_Male_03':
            k='rock' if br>135 and c[0]<c[2]*1.12 else('hemd' if br>100 and c[0]>c[2]*1.1 else 'hose' if br<75 else 'innen')
        elif n=='Business_Male_04':
            arm=np.mean([('Arm' in q or 'arm' in q or 'Clav' in q) for q in bone[t]]);k='hose' if leg else 'hemd' if arm>.45 or (np.abs(p[:,0]).max()<.075 and br>62) else 'weste'
        elif n=='Gardener_Male_01':
            k='schuh' if c[2]>c[0]*2 and br>90 and y.max()<.6 else 'hemd' if br>140 else 'hose' if leg else 'rock'
        elif n=='Male_Adult_06':k='haut' if skin and c[2]-c[1]>25 and c[1]>90 else 'hose' if leg else 'hemd' if c[2]>c[1]*1.8 else 'weg'
        elif n[:6]=='Female' or 'Female' in n:
            arm=np.mean([('Arm' in q or 'arm' in q) for q in bone[t]]);k=('brust' if y.mean()>1.25 else 'haut') if skin and c[1]>95 else 'hose' if leg else 'aermel' if arm>.5 and n!='Female_Adult_02' else 'brust' if n=='Female_Adult_02' and c[0]>c[2]*1.03 and y.mean()>1.2 else 'ober'
        else:k='ober'
        K[t]=k
    K[r['mat']!=b]=np.array([r['mn'][m] for m in r['mat'][r['mat']!=b]],object)
    return K,bone

NAMES=None
def glatt(P,F,N,mask):
    k=np.round(P*20000).astype(np.int64);_,v=np.unique(k,axis=0,return_inverse=True);v=v.ravel();a=P[F];fn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);o=np.zeros((v.max()+1,3))
    for i in range(3):np.add.at(o,v[F[:,i]],fn)
    o/=np.linalg.norm(o,axis=1,keepdims=True)+1e-12;N=N.copy();N[mask]=o[v][mask];return N
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
class Extra:
    def __init__(s,names):s.P=[];s.C=[];s.U=[];s.I=[];s.W=[];s.F=[];s.n=0;s.names=names
    def add(s,P,F,col,w,uv=None):
        P=np.asarray(P,float);n=len(P);s.P.append(P);s.F.append(np.asarray(F,int)+s.n);c=np.asarray(col,float);s.C.append(np.broadcast_to(c,(n,3)).copy());s.U.append(np.zeros((n,2)) if uv is None else np.asarray(uv,float))
        I=np.zeros((n,4),int);W=np.zeros((n,4))
        if isinstance(w,dict):
            for j,(k,v) in enumerate(list(w.items())[:4]):I[:,j]=s.names.index(k);W[:,j]=v
        else:I,W=w
        W=W/np.maximum(W.sum(1,keepdims=True),1e-9);s.I.append(I);s.W.append(W);s.n+=n
    def grid(s,P,col,w,uv,closed=False):
        a,b=P.shape[:2];q=[]
        for i in range(a-1):
            for j in range(b if closed else b-1):
                k=(j+1)%b;q+=[[i*b+j,i*b+k,(i+1)*b+j],[i*b+k,(i+1)*b+k,(i+1)*b+j]]
        c=np.asarray(col,float);c=c.reshape(-1,3) if c.ndim==3 else c
        s.add(P.reshape(-1,3),q,c,w,uv.reshape(-1,2))
    def fertig(s):
        P=np.concatenate(s.P);F=np.concatenate(s.F);N=glatt(P,F,np.zeros_like(P),np.ones(len(P),bool));return dict(P=P,N=N,U=np.concatenate(s.U),C=np.concatenate(s.C),I=np.concatenate(s.I),W=np.concatenate(s.W),F=F)
def rgb(h):b=lin(h)[::-1]/255;return b**2.2
rng=np.random.default_rng(7)
def nahgewicht(r,Q,sel=None):
    from scipy.spatial import cKDTree
    idx=np.arange(len(r['P'])) if sel is None else np.where(sel)[0];_,i=cKDTree(r['P'][idx]).query(Q);i=idx[i];return r['I'][i],r['W'][i]
def stuetze(P,c,dirs,p=60):
    """weiche Stuetzfunktion: groesste Ausdehnung der Punkte in Richtung"""
    q=P-c;l=np.linalg.norm(q,axis=1);u=q/l[:,None];o=np.zeros(len(dirs))
    for i,d in enumerate(dirs):
        a=u@d;w=a>.94;o[i]=(l[w]*np.exp((a[w]-1)*20)).max() if w.any() else np.nan
    return o
def hut(X,r,kopf,art,farbe,rand=None,band=None,neig=0):
    H=r['P'][kopf];top=H[:,1].max();c=np.array([0,0,0.]);b=H[(H[:,1]>top-.115)&(H[:,1]<top-.055)];zc=(b[:,2].max()+b[:,2].min())/2;rx=max(abs(b[:,0]).max(),.078)+.009;rz=(b[:,2].max()-b[:,2].min())/2+.011;y0=top-.085
    n=48;th=np.arange(n)/n*2*np.pi;d=np.stack([np.sin(th),np.cos(th)],1)  # th=0 vorn
    f=rgb(farbe);k=np.cos(1.5*th)**2;W={'Head':1.}
    hk={'dreispitz':.088,'rund':.10,'schlapp':.105}[art]+.012
    # Krempe
    R=[];U=[];C=[]
    m=9
    for i in range(m):
        s=i/(m-1)
        if art=='dreispitz':L=.070+.055*k**1.5;ph=np.radians(8+74*(1-k)**.8);h=np.sin(ph)*s*L*1.05;o=np.cos(ph)*s*L+.004*np.sin(s*3)
        elif art=='rund':L=.082+0*th;o=L*s;h=.012*s*np.cos(2*th)**2-.012*s*np.sin(th*1)**2*0+.006*np.sin(3*th+1)*s**2
        else:L=.098+.008*np.sin(2*th+.6);o=L*s*.98;h=-.030*s**1.6+.018*np.sin(2*th+.4)*s**2+.010*np.sin(5*th)*s**2+.012*np.abs(np.sin(th))*s
        P=np.stack([d[:,0]*(rx+o),y0+h,zc+d[:,1]*(rz+o)],1);R.append(P);U.append(np.stack([th*.12,np.full(n,s*.1)],1));C.append(np.broadcast_to(rgb(rand) if rand and i>=m-2 else f*(.92 if i<2 else 1),(n,3)))
    X.grid(np.array(R),np.array(C),W,np.array(U),True)
    X.grid(np.array(R)[::-1]+np.array([0,-.0035,0]),np.array(C)[::-1]*.8,W,np.array(U),True)
    # Kopfteil
    R=[];U=[];C=[]
    for i in range(12):
        s=i/11;a=s*np.pi/2;q=np.cos(a)**(.55 if art!='rund' else .32);h=np.sin(a)**(1.15)*hk
        if i==0:q=1.0
        w=1+.012*np.sin(2*th+s*3)+.008*np.sin(5*th)*s;dz=(.0 if art=='dreispitz' else -.004)*s;de=-.012*np.exp(-(d[:,0]/.35)**2)*(s>.6)*(art!='rund')*sm(.6,1,s)
        R.append(np.stack([d[:,0]*rx*q*w,y0+h+de,zc+dz+d[:,1]*rz*q*w],1));U.append(np.stack([th*.12,np.full(n,s*.14)],1));C.append(np.broadcast_to(rgb(band) if band and i in(1,2) else f,(n,3)))
    X.grid(np.array(R),np.array(C),W,np.array(U),True)
def haube(X,r,kopf,farbe='#d9d2c0',tuch=False):
    H=r['P'][kopf];top=H[:,1].max();c=np.array([0,top-.115,H[H[:,1]>top-.12][:,2].mean()-.004])
    n,m=44,14;R=[];U=[]
    # Pol hinten-oben; Oeffnung zum Gesicht
    ax=np.array([0,.42,-.91]);ax/=np.linalg.norm(ax);u=np.array([1,0,0]);v=np.cross(ax,u)
    dirs=[];
    for i in range(m):
        a=i/(m-1)
        for j in range(n):
            t=j/n*2*np.pi;am=np.radians(104+8*np.sin(t)*(-1)) ;b=a*am;dirs.append(ax*np.cos(b)+np.sin(b)*(u*np.cos(t)+v*np.sin(t)))
    dirs=np.array(dirs);rr=stuetze(H[H[:,1]>top-.24],c,dirs);rr=np.where(np.isnan(rr),.09,rr).reshape(m,n);rr=np.clip(rr,.085,.15)
    for _ in range(3):rr=np.maximum(rr,(np.roll(rr,1,1)+np.roll(rr,-1,1)+np.vstack([rr[:1],rr[:-1]])+np.vstack([rr[1:],rr[-1:]]))/4)
    t=np.arange(n)/n*2*np.pi;s=np.linspace(0,1,m)[:,None]
    rr=rr+.010+.012*(1-s)**1.2+.0035*np.sin(t*17)*sm(.55,.9,s)*(1-sm(.9,.97,s))+.004*np.sin(t*7+s*4)*(1-s)
    P=c+dirs.reshape(m,n,3)*rr[...,None];col=np.ones((m,n,3))*rgb(farbe);col[m-2]*=.82
    # Ruesche
    e=P[-1]-P[-2];e/=np.linalg.norm(e,axis=1)[:,None];rad=dirs.reshape(m,n,3)[-1]
    P2=np.concatenate([P,[P[-1]+e*.012+rad*(.004+.005*np.sin(t*22))[:,None]]]);col2=np.concatenate([col,col[-1:]*1.03])
    uv=np.stack([np.broadcast_to(t*.1,(m+1,n)),np.broadcast_to(np.linspace(0,.25,m+1)[:,None],(m+1,n))],-1)
    X.grid(P2,col2,{'Head':1.},uv,True)
def halstuch(X,r,kopf,farbe,mann=True,lang=.15):
    P=r['P'];nb=r['bp'][r['bones'].index('Neck')];hb=r['bp'][r['bones'].index('Head')]
    y0,y1=(1.482,1.566) if mann else (1.41,1.475);H=P[kopf];b=H[(H[:,1]>y0)&(H[:,1]<y1-.01)]
    zc=(b[:,2].max()+b[:,2].min())/2 if len(b) else nb[2];n=40;th=np.arange(n)/n*2*np.pi;d=np.stack([np.sin(th),np.cos(th)],1);f=rgb(farbe);R=[];U=[]
    q=b[:,[0,2]]-[0,zc];l=np.linalg.norm(q,axis=1);base=np.array([np.max(l[(q@e)/l>.93]) if ((q@e)/l>.93).any() else .062 for e in d]);base=np.clip(base,.054,.075);base=(base+np.roll(base,1)+np.roll(base,-1)+np.roll(base,2)+np.roll(base,-2))/5
    m=12
    for i in range(m):
        s=i/(m-1);bul=np.sin(s*np.pi)**.6*.008+.002;rip=.0032*np.sin(s*21+np.sin(th*2)*1.6+th)*np.sin(s*np.pi);y=y0+(y1-y0)*s-.022*sm(-.2,1,np.cos(th))*(1.1-s)-.012*np.maximum(0,np.cos(th))*s
        rad=base+bul+rip+.020*(1-s)**2;R.append(np.stack([d[:,0]*rad,y,zc+d[:,1]*rad],1));U.append(np.stack([th*.07,np.full(n,s*.08)],1))
    w=(np.tile([[r['bones'].index('Neck'),r['bones'].index('Spine2'),0,0]],(n*m,1)),np.concatenate([np.tile([[.35+.5*i/(m-1),.65-.5*i/(m-1),0,0]],(n,1)) for i in range(m)]))
    CC=np.array(R)*0+f;CC*=np.array([[.72+.28*np.clip(.5+.5*np.sin(i/(m-1)*21+np.sin(t*2)*1.6+t)+.35,0,1) for t in th] for i in range(m)])[...,None];X.grid(np.array(R),CC,w,np.array(U),True)
    # Knoten + Enden
    front=np.array(R)[3,0];k=front+[0,-.006,.008];uu,vv=np.meshgrid(np.linspace(0,np.pi,7),np.linspace(0,2*np.pi,10));S_=np.stack([np.sin(uu)*np.cos(vv)*.017,np.cos(uu)*.015,np.sin(uu)*np.sin(vv)*.012],-1)*(1+.12*np.sin(vv*3+uu*4))[...,None]+k
    X.grid(S_[:,::-1],f*.95,{'Spine2':.6,'Neck':.4},np.stack([uu,vv],-1)*.02)
    B=P[(np.abs(P[:,0])<.05)&(P[:,2]>.02)&(P[:,1]>1.2)&(P[:,1]<1.56)]
    for sg in(-1,1):
        R=[];U=[]
        for i in range(8):
            s=i/7;y=k[1]-.008-lang*s;wd=.009+.016*np.sin(min(1,s*1.25)*np.pi*.62);zz=B[np.argsort(np.abs(B[:,1]-y))[:14]][:,2].max() if len(B) else k[2];xs=np.linspace(-1,1,6);x=sg*(.007+.016*s)+xs*wd+.003*np.sin(s*6+sg);R.append(np.stack([x,y+.010*np.abs(xs)*s*0-.02*s*xs*sg,np.maximum(zz+.010,k[2]-.012*s)+.006*np.sin(xs*5+s*4)*(.3+s)],1));U.append(np.stack([x,np.full(6,y)],1))
        X.grid(np.array(R)[::-1],np.array(R)*0+f*(.8+.2*np.sin(np.linspace(-1,1,6)*5+1))[None,:,None],{'Spine2':1.},np.array(U))
def zylinder(X,r,sel,a,b,t0,t1,farbe,dick=.012,flare=.02,rand=None,w=None,n=22):
    ax=b-a;L=np.linalg.norm(ax);ax/=L;u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);v=np.cross(ax,u);Q=r['P'][sel]-a;t=Q@ax/L;R=[];U=[];C=[]
    th=np.arange(n)/n*2*np.pi;D_=np.cos(th)[:,None]*u+np.sin(th)[:,None]*v;dr=np.linalg.norm(Q-(Q@ax)[:,None]*ax,axis=1);q=Q[(t>t0-.12)&(t<t1+.05)&(dr<.10)];cen=(q-(q@ax)[:,None]*ax).mean(0);q=q-cen;q=q-(q@ax)[:,None]*ax;l=np.linalg.norm(q,axis=1)+1e-9
    rad=np.array([np.percentile(l[(q@e)/l>.85],92) if ((q@e)/l>.85).any() else np.median(l) for e in D_]);rad=(rad*2+np.roll(rad,1)+np.roll(rad,-1))/4
    for i in range(6):
        s=[0,0,.05,.5,.95,1][i];o=[.0,dick,dick*1.15,dick*1.1,dick,-.004][i]+flare*(1-s)*(i>0);tt=t0+(t1-t0)*s
        R.append(a+cen+ax*L*tt+D_*(rad+o)[:,None]);U.append(np.stack([th*.06,np.full(n,tt*L)],1));C.append(np.broadcast_to(rgb(rand) if rand and i in(1,2) else rgb(farbe),(n,3)))
    R=np.array(R);X.grid(R,np.array(C),nahgewicht(r,R.reshape(-1,3),sel) if w is None else w,np.array(U),True)
def knoepfe(X,r,pts,nrm,farbe,rad=.0085):
    for p,nn in zip(pts,nrm):
        nn=nn/np.linalg.norm(nn);u=np.cross(nn,[0,1,0.]);u/=np.linalg.norm(u);v=np.cross(nn,u);Q=[p+nn*.006]
        for rr,h in((.7,.005),(1,.0015),(1,-.003)):
            for j in range(9):a=j/9*2*np.pi;Q.append(p+nn*h+(u*np.cos(a)+v*np.sin(a))*rad*rr)
        F=[[0,1+j,1+(j+1)%9] for j in range(9)]
        for k in range(2):
            for j in range(9):A,B,C_,D2=1+k*9+j,1+k*9+(j+1)%9,1+(k+1)*9+j,1+(k+1)*9+(j+1)%9;F+=[[A,C_,B],[B,C_,D2]]
        Q=np.array(Q);i,w=nahgewicht(r,p[None]);X.add(Q,F,rgb(farbe),(np.repeat(i,len(Q),0),np.repeat(w,len(Q),0)))
def rockfrau(X,r,farbe,schuerze=None,saum=.10,weit=1.):
    nm=r['bones'];n,m=72,20;th=np.arange(n)/n*2*np.pi;d=np.stack([np.sin(th),np.cos(th)],1);R=[];U=[];W=[];I=[]
    pz=r['bp'][nm.index('Pelvis')][2];fa=rng.random(8)*6
    def ring(s,off=0,lo=saum):
        y=1.045-(1.045-lo)*s;ex=.142+.040*sm(0,.22,s)+.135*s**1.05*weit;ez=.112+.052*sm(0,.2,s)+.150*s**1.05*weit;pl=sm(.02,.5,s)*(.006+.016*s)
        w=np.sin(th*17+.7*np.sin(th*3+fa[0])+s*1.2*np.sin(th*2+fa[1]))+.45*np.sin(th*9+fa[2]+s*2);rr=1+0*th;o=pl*w+off+.105*s*np.clip(-np.cos(th),0,1)
        return np.stack([d[:,0]*(ex+o),np.full(n,y)+.006*np.sin(th*5+fa[3])*(s>.95),pz+.004-.012*s+d[:,1]*(ez+o)],1)
    LT,RT,LC,RC,PE=[nm.index(k) for k in('L_Thigh','R_Thigh','L_Calf','R_Calf','Pelvis')]
    def gew(P,s):
        x=P[:,0];l=sm(-.13,.13,x);t=.74*sm(.02,.45,s);b=np.clip(-(P[:,2]-pz)/.25,0,1);c=(.10+.42*b)*sm(.45,1,s);L_=x>0;i=np.stack([0*x+PE,0*x+LT,0*x+RT,np.where(L_,LC,RC)],1).astype(int);w=np.stack([np.maximum(.05,1-t-c),t*l*(1-c),t*(1-l)*(1-c),c*np.abs(l*2-1)],1);return i,w
    for i in range(m):
        s=i/(m-1);p=ring(s);R.append(p);U.append(np.stack([th*(.14+.2*s),np.full(n,p[0,1])],1));a,b=gew(p,s);I.append(a);W.append(b)
    X.grid(np.array(R),np.array(R)*0+rgb(farbe)*(np.linspace(1,.78,m)[:,None,None]),(np.concatenate(I),np.concatenate(W)),np.array(U),True)
    if schuerze:
        s0=.012;R=[];U=[];W=[];I=[];sel=np.where(np.cos(th)>.38)[0];sel=np.concatenate([sel[sel>n//2],sel[sel<=n//2]])
        for i in range(15):
            s=s0+(.86-s0)*i/14;p=ring(s,.0075+.002*np.sin(th*11))[sel];R.append(p);U.append(np.stack([p[:,0],p[:,1]],1));a,b=gew(p,s);I.append(a);W.append(b)
        X.grid(np.array(R),rgb(schuerze),(np.concatenate(I),np.concatenate(W)),np.array(U))
        q=ring(0.0,.010);q2=ring(.03,.012);X.grid(np.array([q+[0,.012,0],q,q2]),rgb(schuerze)*.9,{'Pelvis':.6,'Spine':.4},np.array([np.stack([th*.14,np.full(n,j*.02)],1) for j in range(3)]),True)
