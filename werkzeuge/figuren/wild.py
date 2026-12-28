import sys;sys.path.insert(0,'/home/claude/bau');from haut import *;import struct,cv2
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter
from PIL import Image
O='/home/claude/spiel/leute/';RB='/home/claude/quellen/rb/Assets/Animals/'
def tex(n,g):return np.array(Image.open(glob.glob(RB+n+'/Textures/*color*.tga')[0]).convert('RGB').resize((g,g),1)).astype(np.float32)/255
def speicher(name,P,N,U,F,PO):
    B=bytearray()
    def pk(a):
        while len(B)%4:B.append(0)
        o=len(B);B.extend(a.tobytes());return[o,int(a.size),a.dtype.str]
    H=dict(pos=pk(P.astype('<f4')),nor=pk(np.round(N*127).clip(-127,127).astype('i1')),uv=pk(U.astype('<f4')),idx=pk(F.astype('<u2').ravel()),mo={k:pk(((q-P)*10000).round().clip(-32767,32767).astype('<i2')) for k,q in PO.items()})
    j=json.dumps(H).encode();j+=b' '*(-len(j)%4);open(O+name+'.bin','wb').write(struct.pack('<I',len(j))+j+B);return len(B)
def bild(name,t,q=84):Image.fromarray((t.clip(0,1)*255).astype(np.uint8)).save(O+name+'.jpg',quality=q)
def schau(name,P,F,U,t,PO,sc,keys=None,hh=300,ww=420,oy=265):
    tx=(t[...,::-1].clip(0,1)*255);th,tw=tx.shape[:2];uv=U[F].mean(1);I=[]
    for k in keys or list(PO):
        q=PO.get(k,P);im=np.full((hh,ww,3),(120,128,120),np.uint8);nn=np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
        a=.5;R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);v=q@R.T;o=np.argsort(v[F].mean(1)[:,0])
        for f in o:
            p=(v[F[f]][:,[2,1]]*[-sc,-sc]+[ww*.5,oy]).astype(np.int32);u=uv[f];c=tx[int(np.clip((1-u[1]%1)*(th-1),0,th-1)),int(u[0]%1*(tw-1))]*(.62+.5*max(0,nn[f][1]*.7+abs(nn[f][0])*.5));cv2.fillConvexPoly(im,p,c.clip(0,255).tolist())
        cv2.putText(im,name+' '+k,(8,20),0,.55,(255,255,255),1);I.append(im)
    while len(I)%5:I.append(I[0]*0+90)
    return np.vstack([np.hstack(I[i:i+5]) for i in range(0,len(I),5)])
class Tier:
    def __init__(s,roh,pre,form=None):
        r=lade(roh);s.r=r;s.bn=[b.replace(pre,'') for b in r['bones']];s.K={b:i for i,b in enumerate(s.bn)};s.bp=r['bp'].copy();s.P=r['P'].copy();s.N=r['N'];s.U=r['U'];s.F=r['F'];s.dom=np.array(s.bn)[r['I'][np.arange(len(s.P)),r['W'].argmax(1)]]
        if form:form(s)
        bn=s.bn;kopf=[b for b in bn if b.startswith(('Neck','Head','Ear','Xtra','Mouth'))];hk=sorted([b for b in kopf if b.startswith('Neck')])+['Head'];s.hk=hk;s.CH={}
        for i,b in enumerate(hk):s.CH[b]=hk[i:]+[k for k in kopf if k not in hk]
        for b in kopf:
            if b not in s.CH:s.CH[b]=[b]
        s.tl=sorted([b for b in bn if b.startswith('Tail')])
        for i,b in enumerate(s.tl):s.CH[b]=s.tl[i:]
        for z in'LR':
            for c in([z+'_UpperArm',z+'_Forearm',z+'_Hand',z+'_Finger0'],[z+'_Thigh',z+'_Calf',z+'_Foot',z+'_Toe0']):
                for i,b in enumerate(c):s.CH[b]=[q for q in c[i:] if q in s.K]
        s.CH['*']=bn
    def pose(s,w,hoch=0,nick=0,py=.5,P=None):
        M=np.tile(np.eye(4),(len(s.bn),1,1))
        for b,a in w.items():
            if b not in s.K:continue
            ax,a=a if isinstance(a,tuple) else ('x',a);R=np.eye(4);R[:3,:3]=Ro.from_euler(ax,a,degrees=True).as_matrix();i=s.K[b];c=(M[i]@np.append(s.bp[i],1))[:3];T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;G=T@R@U
            for k in s.CH[b]:M[s.K[k]]=G@M[s.K[k]]
        if nick:
            R=np.eye(4);R[:3,:3]=Ro.from_euler('x',nick,degrees=True).as_matrix();c=np.array([0,py,0]);T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;M=(T@R@U)[None]@M
        M[:,1,3]+=hoch;r=s.r;X=np.c_[s.P if P is None else P,np.ones(len(s.P))];Q=np.zeros_like(s.P)
        for j in range(4):Q+=r['W'][:,j:j+1]*np.einsum('nij,nj->ni',M[r['I'][:,j]],X)[:,:3]
        return Q/np.maximum(r['W'].sum(1,keepdims=True),1e-6)
    def gang(s,ph,off,sv,sh,bv,bh):
        d={}
        for z in'LR':
            for v,(u,f,h) in((1,('_UpperArm','_Forearm','_Hand')),(0,('_Thigh','_Calf','_Foot'))):
                q=ph+off[z+('v' if v else 'h')]*2*np.pi;sw=np.sin(q);beu=max(0,np.cos(q))**1.3
                if v:d[z+u]=-sv*sw;d[z+f]=-bv*.75*beu;d[z+h]=bv*1.2*beu
                else:d[z+u]=-sh*sw-bh*.35*beu;d[z+f]=bh*.8*beu;d[z+h]=-bh*.9*beu
        return d
def laeufer(t,g=(20,36),l=(40,56),schwanz=0,hals=0,heb=38):
    PO={}
    for i in range(6):
        ph=2*np.pi*i/6;w=t.gang(ph,dict(Lh=0,Lv=.25,Rh=.5,Rv=.75),g[0],g[0]*.95,g[1],g[1]);w[t.hk[0]]=hals+3*np.sin(2*ph)
        if t.tl:w[t.tl[0]]=schwanz;w[t.tl[min(1,len(t.tl)-1)]]=('y',10*np.sin(ph))
        PO[f'g{i}']=t.pose(w,.008*np.cos(2*ph))
    h=t.P[:,1].max()
    for i in range(6):
        ph=2*np.pi*i/6;w=t.gang(ph,dict(Lh=0,Rh=.12,Lv=.52,Rv=.66),l[0],l[0]*.9,l[1],l[1]);w[t.hk[0]]=hals+9*np.sin(ph+.6)+8
        if t.tl:w[t.tl[0]]=schwanz+heb
        PO[f'r{i}']=t.pose(w,(.06+.06*np.sin(ph+1.2))*h,5*np.sin(ph),h*.6)
    return PO
rng=np.random.default_rng(3)
def fell(g,lx=9,ly=2):n=gaussian_filter(rng.standard_normal((g,g)),(ly,lx),mode='wrap');n/=n.std();return n[...,None]
V=[]
# ---------- Hund (Gelbbacke, alter Huetehund), Wolf, Fuchs ----------
def hund():
    t=Tier('Dog_GermanShepard_01','dog_');PO=laeufer(t,(20,34),(42,52),schwanz=14,hals=-4)
    sitz={'L_Thigh':-62,'R_Thigh':-62,'L_Calf':64,'R_Calf':64,'L_Foot':-34,'R_Foot':-34,'L_UpperArm':32,'R_UpperArm':32,'Neck':18,'Head':6}
    s=t.pose({**sitz,'Tail':62},0,-34,.42);s[:,1]-=np.percentile(s[:,1],.6);PO['sitz']=s
    PO['schnueff']=t.pose({'Neck':44,'Neck1':18,'Neck2':8,'Head':-30,'Tail':24});PO['droht']=t.pose({'Neck':22,'Neck1':6,'Head':-22,'Tail':-8,'L_UpperArm':-6,'R_UpperArm':8});PO['wedel']=t.pose({'Tail':46,'Tail1':('y',34)});w={}
    for z in'LR':w.update({z+'_UpperArm':-26,z+'_Forearm':-6,z+'_Thigh':26,z+'_Calf':-6})
    PO['liegt']=t.pose({'Neck':10,'Tail':10,**w})
    n=speicher('hund',t.P,t.N,t.U,t.F,PO);T=tex('Dog_GermanShepard_01',1024);l=T.mean(2,keepdims=True)
    H=T*np.array([1.05,.98,.88])*1.04;bild('hund',H)
    g=l**.9;W=(g*np.array([.98,.93,.84])*.95+.05)*(1+.10*fell(1024,3,3));bild('wolf',W);V.append(schau('hund',t.P,t.F,t.U,H,PO,190,['g0','g2','r0','r2','r4','sitz','schnueff','droht','wedel','liegt']));print('hund',n)
def fuchs():
    def form(s):
        k=.50
        for X in(s.P,s.bp):X[:]=X*np.array([.44,.45,.5])
        z=s.P[:,2];y=s.P[:,1]
        kopf=np.isin(s.dom,['Head','Xtra_Mouth','Ear_L','Ear_R','Xtra_Eye_L','Xtra_Eye_R']);hz=s.bp[s.K['Head']]
        f=np.clip((z-hz[2]-.02)/.1,0,1)*kopf;s.P[:,0]*=1-.34*f;s.P[:,1]=hz[1]+(y-hz[1])*np.where(kopf,1-.18*f,1)
        o=np.isin(s.dom,['Ear_L','Ear_R']);s.P[o,1]=hz[1]+(s.P[o,1]-hz[1])*1.25;s.P[o,0]*=1.15
        tl=['Tail','Tail1','Tail2','Tail3'];A=np.array([s.bp[s.K[b]] for b in tl]);e=A[-1]+(A[-1]-A[-2])*1.4;A=np.vstack([A,e]);m=np.isin(s.dom,tl[0:])&(z<A[0,2]+.005);Q=s.P[m];best=None;bd=np.full(len(Q),9.);C=np.zeros_like(Q);T=np.zeros(len(Q))
        for i in range(len(A)-1):
            d=A[i+1]-A[i];u=np.clip(((Q-A[i])@d)/(d@d),0,1);c=A[i]+u[:,None]*d;q=np.linalg.norm(Q-c,axis=1);j=q<bd;bd[j]=q[j];C[j]=c[j];T[j]=(i+u[j])/(len(A)-1)
        dick=1+1.75*np.sin(np.pi*np.clip(T*.92+.06,0,1))**.8;s.P[m]=C+(Q-C)*dick[:,None]
    t=Tier('Dog_GermanShepard_01','dog_',form);PO=laeufer(t,(20,36),(44,56),schwanz=40,hals=0,heb=4);w={}
    for z in'LR':w.update({z+'_UpperArm':-26,z+'_Forearm':-6,z+'_Thigh':26})
    PO['liegt']=t.pose({'Neck':10,'Tail':10,**w});PO['schnueff']=t.pose({'Neck':44,'Neck1':18,'Neck2':8,'Head':-30,'Tail':30});base=t.pose({'Tail':30})
    # Faerbung nach Lage am Koerper: in die UV-Karte malen
    g=1024;T=tex('Dog_GermanShepard_01',g);l=T.mean(2,keepdims=True);M=np.zeros((g,g,3),np.float32);G=np.zeros((g,g),np.float32);P=t.P;ro=np.array([.58,.31,.155]);we=np.array([.90,.86,.80]);sw=np.array([.10,.08,.07]);c=np.tile(ro,(len(P),1));y=P[:,1];z=P[:,2];hz=t.bp[t.K['Head']]
    bein=np.isin(t.dom,[a+b for a in'LR' for b in('_Forearm','_Hand','_Finger0','_Calf','_Foot','_Toe0')]);q=np.clip((.13-y)/.05,0,1)[:,None]*bein[:,None];c=c*(1-q)+sw*q
    bau=np.clip((-t.N[:,1]-.25)*2.2,0,1)[:,None]*(~bein)[:,None]*(z>-.16)[:,None];c=c*(1-bau)+we*bau;tl=np.isin(t.dom,['Tail3']);c[tl]=we;ohr=np.isin(t.dom,['Ear_L','Ear_R'])&(t.N[:,2]<.2);c[ohr]=sw*1.4;mk=np.isin(t.dom,['Xtra_Mouth'])|((z>hz[2]+.06)&(y<hz[1]-.004)&(z<hz[2]+.115));c[mk]=we
    for f in t.F:
        p=(np.c_[t.U[f][:,0]%1,1-t.U[f][:,1]%1]*g).astype(np.int32)
        if (p.max(0)-p.min(0)).max()>g/2:continue
        cv2.fillConvexPoly(M,p,c[f].mean(0).tolist());cv2.fillConvexPoly(G,p,1.)
    M=cv2.GaussianBlur(M,(0,0),7);G=cv2.GaussianBlur(G,(0,0),7);M/=np.maximum(G,.02)[...,None];det=l/np.maximum(cv2.GaussianBlur(l,(0,0),12),.05)[...,None] if l.ndim==2 else l/np.maximum(cv2.GaussianBlur(l[...,0],(0,0),12),.05)[...,None]
    aug=(l<.09)&(cv2.GaussianBlur(l[...,0],(0,0),20)[...,None]>.16);X=M*np.clip(det,.45,1.5)**.8*(1+.05*fell(g,3,3));X=np.where(aug,l*.8,X)
    n=speicher('fuchs',base,t.N,t.U,t.F,PO);bild('fuchs',X);V.append(schau('fuchs',base,t.F,t.U,X,PO,380,['ruhe','g1','r0','r3','schnueff']));print('fuchs',n)
# ---------- Wildschwein, Hausschwein, Schaf ----------
def sau():
    for wild in(0,1):
        def form(s):
            if not wild:return
            for X in(s.P,s.bp):
                z=X[:,2].copy();y=X[:,1].copy();vor=1/(1+np.exp(-(z-.02)*9));hin=1-vor
                X[:,1]=y*(1+.13*vor*np.clip((y-.3)/.3,0,1)-.10*hin*np.clip((y-.35)/.3,0,1));X[:,0]*=.86+.04*vor-.10*hin*np.clip((y-.25)/.2,0,1)
                f=np.clip((z-.52)/.2,0,1);X[:,2]=z+.09*f;X[:,1]-=.02*f;X[:,0]*=1-.18*f;X[:,1]+=.05*np.clip((.35-y)/.35,0,1)*0
            # Ruecken als Borstenkamm
            m=(s.N[:,1]>.55)&(np.abs(s.P[:,0])<.05)&(s.P[:,2]>-.35)&(s.P[:,2]<.42);s.P[m,1]+=.045*(1-np.abs(s.P[m,0])/.05)*np.sin(np.pi*np.clip((s.P[m,2]+.35)/.77,0,1));tl=s.dom=='Tail';c=s.bp[s.K['Tail']];Q=s.P[tl]-c;Q[:,0]*=.5;Q[:,1]=-np.abs(Q[:,1])*1.6-np.abs(Q[:,2])*.4;Q[:,2]*=.4;s.P[tl]=Q+c
        t=Tier('Pig_Pink_01','pig_',form);PO=laeufer(t,(17,28),(36,44),hals=4 if wild else 0);w={}
        for z in'LR':w.update({z+'_UpperArm':-22,z+'_Thigh':22})
        PO['liegt']=t.pose({'Neck':8,**w});PO['wuehlt']=t.pose({'Neck':17,'Neck1':12,'Head':10});PO['droht']=t.pose({'Neck':9,'Neck1':6,'Head':-6})
        T=tex('Pig_Pink_01',1024);l=T.mean(2,keepdims=True)
        if wild:
            d=l/np.maximum(cv2.GaussianBlur(l[...,0],(0,0),16),.05)[...,None];br=np.array([.215,.170,.128]);T=br*np.clip(d,.35,1.6)**1.2*(1+.13*fell(1024,1.2,4)+.10*fell(1024,4,1.2));T=T.clip(.02,.6)
            # Hauer: kleine helle Kegel, Farbe aus einer Ecke der Karte
            T[-24:,-24:]=[.86,.80,.66];P=[t.P];U=[t.U];N=[t.N];F=[t.F];o=len(t.P);h=t.bp[t.K['Head']];E={k:[v] for k,v in PO.items()};zm=t.P[:,2].max()
            for sx in(-1,1):
                a=np.array([sx*.052,h[1]-.095,zm-.13]);b=np.array([sx*.085,h[1]-.030,zm-.095]);ring=[a+np.array([np.cos(q)*.011,0,np.sin(q)*.011]) for q in np.linspace(0,2*np.pi,6)[:-1]];X=np.array(ring+[b]);i0=np.linalg.norm(t.P-a,axis=1).argmin()
                P.append(X);U.append(np.tile([.992,.008],(6,1)));N.append(np.tile([sx,.2,.2],(6,1))/1.04);F.append(np.array([[o+i,o+(i+1)%5,o+5] for i in range(5)]+[[o+(i+1)%5,o+i,o+5] for i in range(5)]));o+=6
                for k in E:E[k].append(X+(PO[k][i0]-t.P[i0]))
            t.P=np.vstack(P);t.U=np.vstack(U);t.N=np.vstack(N);t.F=np.vstack(F);PO={k:np.vstack(v) for k,v in E.items()}
        else:T=T*np.array([1,.97,.93])
        n='sau' if wild else 'schwein';print(n,speicher(n,t.P,t.N,t.U,t.F,PO));bild(n,T);V.append(schau(n,t.P,t.F,t.U,T,PO,200,['ruhe','g1','r2','wuehlt','liegt']))
def schaf():
    t=Tier('Sheep_White_01','sheep_');PO=laeufer(t,(20,32),(38,48));w={}
    for z in'LR':w.update({z+'_UpperArm':-24,z+'_Thigh':24})
    PO['liegt']=t.pose({'Neck':10,**w});PO['wuehlt']=t.pose({'Neck':56,'Neck1':30,'Head':-40});T=tex('Sheep_White_01',1024)*np.array([.96,.92,.84]);print('schaf',speicher('schaf',t.P,t.N,t.U,t.F,PO));bild('schaf',T);V.append(schau('schaf',t.P,t.F,t.U,T,PO,170,['ruhe','g1','r2','wuehlt','liegt']))
# ---------- Enten und Gaense mit Fluegeln ----------
def vogel(roh,pre,name,sp,farb):
    t=Tier(roh,pre);g=768;T=tex(roh,g);K_=t.bp;h=t.P[:,1].max();fw={'L_Calf':74,'R_Calf':74,'L_Foot':24,'R_Foot':24} if 'L_Calf' in t.K else {}
    hals0=t.hk[0];n=len(t.hk)-1;leg=t.bp[t.K['L_Foot']]
    streck={hals0:52,**{b:(16 if n>3 else 14) for b in t.hk[1:-1]},'Head':-62 if n<=3 else -70};PO={}
    for i,(a,b) in enumerate(((16,-14),(-14,16))):PO[f'g{i}']=t.pose({'L_Thigh':a*.6,'L_Calf':a,'R_Thigh':b*.6,'R_Calf':b,hals0:4 if i else -4})
    PO['fress']=t.pose({hals0:62,**{b:22 for b in t.hk[1:-1]},'Head':-10});PO['gruend']=t.pose({hals0:50,'Head':10},-h*.10,62,h*.42);PO['liegt']=t.pose({hals0:70,**{b:14 for b in t.hk[1:-1]}});fl=t.pose({**streck,**fw},0,-4,h*.45);PO['ruhegef']=t.pose({hals0:-30,**{b:-6 for b in t.hk[1:-1]},'Head':40})
    # Fluegelflaechen: 2 Seiten x (7 x 3) Punkte, in Ruhe im Rumpf versteckt
    sch=np.array([0,h*.0+t.bp[t.K['Pelvis']][1]*1.12,t.bp[t.K['Pelvis']][2]+.62*(t.P[:,2].max()-t.bp[t.K['Pelvis']][2])*.42]);nx,nz=9,4;tiefe=sp*.30;P=[t.P];N=[t.N];U=[t.U*[1,.8]+[0,.2]];F=[t.F];o=len(t.P);E={k:[v] for k,v in PO.items()};E['f0']=[fl.copy()];E['f1']=[fl.copy()];E['f2']=[fl.copy()];rb=t.P[np.abs(t.P[:,2]-sch[2])<.05][:,0].max()*.7
    def fluegel(w1,w2,sx):
        Q=[]
        for i in range(nx):
            u=i/(nx-1);s=u*sp;k=.42*sp;y=np.sin(w1)*min(s,k)+np.sin(w2)*max(0,s-k);x=np.cos(w1)*min(s,k)+np.cos(w2)*max(0,s-k);ti=tiefe*(1-.10*u-.72*u**4);vk=.05*sp*np.sin(u*np.pi)-.16*sp*max(0,u-.45)*1.2
            for j in range(nz):q=j/(nz-1);Q.append([sx*(rb+x),sch[1]+y+.018*sp*4*q*(1-q)*(1-u*.5),sch[2]+vk-ti*q])
        return np.array(Q)
    for sx in(-1,1):
        R=np.tile(sch+[sx*.01,-.01,0],(nx*nz,1));P.append(R);N.append(np.tile([0,1.,0],(nx*nz,1)));U.append(np.array([[.02+.96*i/(nx-1),.2-.005-.19*j/(nz-1)] for i in range(nx) for j in range(nz)]));f=[]
        for i in range(nx-1):
            for j in range(nz-1):a=o+i*nz+j;f+=[[a,a+1,a+nz],[a+1,a+nz+1,a+nz]]
        f=np.array(f);F.append(np.vstack([f,f[:,::-1]]));o+=nx*nz
        for k in E:E[k].append(fluegel(*dict(f0=(.78,.50),f1=(.05,.02),f2=(-.42,-.80)).get(k),sx) if k in('f0','f1','f2') else R)
    P=np.vstack(P);PO={k:np.vstack(v) for k,v in E.items()}
    S=np.zeros((192,768,3),np.float32);yy,xx=np.mgrid[0:192,0:768];u=xx/767;v=yy/191;a,b,c,sp_,sw=farb
    S[:]=np.array(a);S[v>.38]=b;S[(v>.62)]=c;fe=(np.abs(((u*(26 if True else 1)+v*.8*u)%1)-.5)<.06)&(v>.36);S[fe]*=.55;S*=(1+.10*np.sin(v*60+4*np.sin(u*40)))[...,None]
    if sp_ is not None:m=(v>.55)&(v<.80)&(u>.14)&(u<.44);S[m]=sp_;m=((v>.50)&(v<=.55)|(v>=.80)&(v<.85))&(u>.12)&(u<.46);S[m]=[.9,.9,.88]
    S[(u>.62)&(v>.3)]*=sw;S=cv2.GaussianBlur(S,(0,0),1.1);T2=np.vstack([T*1.0,S]);nn=np.vstack(N);F=np.vstack(F);U=np.vstack(U)
    print(name,speicher(name,P,nn,U,F,PO));bild(name,T2);V.append(schau(name,P,F,U,T2,PO,230 if sp<.6 else 150,['ruhe','g0','fress','gruend','ruhegef','f0','f1','f2','liegt'],oy=205))
# ---------- Feldhase: modelliert, da es kein passendes Modell gibt ----------
def hase():
    from skimage.measure import marching_cubes
    h=.0062;G=np.mgrid[-.10:.10:h,-.02:.46:h,-.30:.30:h].astype(np.float32);S=np.full(G.shape[1:],9.,np.float32);prim=[]
    def ell(b,c,r,rx=0,k=.022):
        q=G-np.array(c,np.float32)[:,None,None,None]
        if rx:a=np.radians(rx);y=q[1]*np.cos(a)-q[2]*np.sin(a);z=q[1]*np.sin(a)+q[2]*np.cos(a);q=np.stack([q[0],y,z])
        r=np.array(r,np.float32);e=np.sqrt(((q/r[:,None,None,None])**2).sum(0));d=(e-1)*r.min();mi(b,d,k)
    def kap(b,a,c,r0,r1,k=.016,fl=None):
        a=np.array(a,np.float32);c=np.array(c,np.float32);q=G-a[:,None,None,None];d=c-a;u=np.clip((q*d[:,None,None,None]).sum(0)/(d@d),0,1);v=q-u[None]*d[:,None,None,None]
        if fl is not None:n=np.array(fl,np.float32);n/=np.linalg.norm(n);w=(v*n[:,None,None,None]).sum(0);v=v+(w*1.7)[None]*n[:,None,None,None]
        mi(b,np.sqrt((v**2).sum(0))-(r0+(r1-r0)*u),k)
    def mi(b,d,k):
        nonlocal S
        prim.append((b,d));hh=np.clip(.5+.5*(S-d)/k,0,1);S=S*(1-hh)+d*hh-k*hh*(1-hh)
    ell('leib',(0,.165,-.10),(.066,.072,.105),-8,.03);ell('leib',(0,.158,.02),(.052,.060,.115),4,.03);ell('leib',(0,.165,.10),(.044,.056,.062),20,.03);kap('hals',(0,.19,.125),(0,.255,.185),.034,.027,.03)
    ell('kopf',(0,.278,.205),(.029,.034,.044),16,.02);ell('kopf',(0,.264,.242),(.020,.021,.030),14,.02);ell('kopf',(0,.243,.222),(.017,.013,.03),14,.014);ell('schw',(0,.185,-.215),(.017,.026,.020),0,.012)
    for s in(-1,1):
        n='L' if s>0 else 'R';kap('ohr'+n,(s*.013,.302,.188),(s*.030,.415,.150),.0125,.0065,.006,(s*.55,.1,.83));ell('sch'+n,(s*.043,.140,-.118),(.030,.066,.072),14,.016);kap('wad'+n,(s*.050,.085,-.085),(s*.050,.040,-.165),.024,.013,.012);kap('fus'+n,(s*.050,.022,-.170),(s*.053,.014,-.060),.0125,.0125,.010)
        kap('arm'+n,(s*.030,.140,.105),(s*.031,.075,.098),.020,.0125,.014);kap('pfo'+n,(s*.031,.075,.098),(s*.031,.016,.112),.0115,.0105,.010);ell('pfo'+n,(s*.031,.011,.122),(.011,.010,.018),0,.008)
    P,F,N,_=marching_cubes(S,0,spacing=(h,)*3);P=P+[-.10,-.02,-.30]
    ix=np.round((P-[-.10,-.02,-.30])/h).astype(int);nam=sorted({b for b,_ in prim});W=np.zeros((len(P),len(nam)))
    for b,d in prim:W[:,nam.index(b)]=np.maximum(W[:,nam.index(b)],np.exp(-np.maximum(0,d[ix[:,0],ix[:,1],ix[:,2]])/.010))
    W=W**1.5;W/=W.sum(1,keepdims=True)
    # Dreiecke verringern: Punkte auf Gitter zusammenziehen
    def grob(P,F,W,N,z):
        zz=np.where((P[:,1]>.235)|(P[:,1]<.05),z*.62,z);k=np.round(P/zz[:,None]).astype(int);k=np.c_[k,(zz*1e5).astype(int)];_,i=np.unique(k,axis=0,return_inverse=True);i=i.ravel();n=i.max()+1;c=np.bincount(i,minlength=n)[:,None];A=lambda X:np.stack([np.bincount(i,X[:,j],n) for j in range(X.shape[1])],1)/c;f=i[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];return A(P),f,A(W),A(N)
    P,F,W,N=grob(P,F,W,N,.0165);N=-N if (N*(P-P.mean(0))).sum()<0 else N;N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
    nn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);fl=(nn*N[F].mean(1)).sum(1)<0;F[fl]=F[fl][:,::-1]
    J=dict(leib=None,hals=('leib',(0,.19,.12)),kopf=('hals',(0,.262,.185)),schw=('leib',(0,.18,-.20)))
    for s,n in((1,'L'),(-1,'R')):J.update({'ohr'+n:('kopf',(s*.013,.30,.188)),'sch'+n:('leib',(s*.043,.165,-.125)),'wad'+n:('sch'+n,(s*.05,.085,-.085)),'fus'+n:('wad'+n,(s*.05,.03,-.165)),'arm'+n:('leib',(s*.03,.15,.105)),'pfo'+n:('arm'+n,(s*.031,.075,.098))})
    def pose(w,hoch=0,nick=0,boden=False):
        M={}
        for b in J:
            v,c=J[b] if J[b] else (None,(0,.16,-.02));R=np.eye(4);R[:3,:3]=Ro.from_euler('x',nick if b=='leib' else w.get(b,0),degrees=True).as_matrix();T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-np.array(c);G_=T@R@U;M[b]=(M[v] if v else np.eye(4))@G_
        X=np.c_[P,np.ones(len(P))];Q=sum(W[:,i:i+1]*(X@M[b].T)[:,:3] for i,b in enumerate(nam))
        if boden:Q[:,1]-=np.percentile(Q[:,1],1)
        Q[:,1]+=hoch;return Q
    b2=lambda **k:{a+n:v for a,v in k.items() for n in'LR'}
    PO=dict(sasse=pose({'hals':26,'kopf':-10,**b2(ohr=-62,arm=-28,pfo=62,sch=6)},0,0,True),maennchen=pose({'hals':22,'kopf':28,**b2(sch=52,wad=0,fus=2,arm=26,pfo=20)},0,-54,True),
      streck=pose({'hals':28,'kopf':-22,**b2(ohr=-46,sch=66,wad=-46,fus=48,arm=-68,pfo=-6)},.09,-6),sammel=pose({'hals':16,'kopf':-18,**b2(ohr=-30,sch=-62,wad=18,fus=16,arm=42,pfo=-26)},.03,10),hoppel=pose({'hals':8,'kopf':-4,**b2(sch=26,wad=-22,fus=22,arm=-24)},.025,8),fress=pose({'hals':54,'kopf':16,**b2(ohr=-20)},0,0),liegt=pose({'hals':18,**b2(sch=40,wad=-30,fus=36,arm=-34,ohr=-30)}))
    x0,x1,y0,y1=-.30,.30,-.02,.46;U=np.c_[(P[:,2]-x0)/(x1-x0),(P[:,1]-y0)/(y1-y0)];g=512;v,u=np.mgrid[0:g,0:g]/(g-1);z=x0+u*(x1-x0);y=y1-v*(y1-y0);T=np.zeros((g,g,3));gr=np.array([.37,.30,.22]);T[:]=gr
    sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));we=np.array([.80,.76,.68]);bk=(sm(.135,.10,y)*(z>-.10)*(z<.10))[...,None];T=T*(1-bk)+we*bk;rk=sm(.19,.25,y)*(z<.12);T*=(1-.30*rk)[...,None];br=(sm(.05,.10,z)*sm(.23,.16,y))[...,None];T=T*(1-br*.5)+np.array([.44,.31,.20])*br*.5
    T*=(1+.075*fell(g,4,1.2)+.09*fell(g,1.5,1.5));sw=(sm(.388,.402,y)*(z>.1))[...,None];T=T*(1-sw)+np.array([.05,.04,.04])*sw;sz=((z<-.205)&(y>.19))[...,None];T=np.where(sz,[.10,.08,.07],T);T=np.where(((z<-.205)&(y<=.19))[...,None],we,T)
    e=np.hypot(z-.222,y-.287);ri=np.exp(-((e-.0105)/.003)**2)[...,None];T=T*(1-.7*ri)+np.array([.85,.76,.60])*.7*ri;T=np.where((e<.0085)[...,None],[.06,.035,.015],T);T=np.where((np.hypot(z-.225,y-.290)<.0018)[...,None],[.9,.9,.9],T);na=np.hypot((z-.272)/1.0,y-.262)<.007;T=np.where(na[...,None],[.16,.10,.09],T)
    print('hase',len(P),len(F),speicher('hase',P,N,U,F,PO));bild('hase',T,88);V.append(schau('hase',P,F,U,T,PO,560,['ruhe']+list(PO)))
if __name__=='__main__':
    w=sys.argv[1:]
    if 'hund' in w:hund()
    if 'fuchs' in w:fuchs()
    if 'sau' in w:sau();schaf()
    if 'vogel' in w:
        vogel('Bird_Duck_Male_01','duck_','erpel',.42,([.42,.38,.33],[.34,.30,.26],[.24,.21,.19],[.10,.16,.42],.75));vogel('Bird_Duck_Female_01','duck_','ente',.40,([.42,.32,.21],[.33,.25,.17],[.25,.19,.13],[.10,.16,.42],.75));vogel('Bird_Goose_Grey_01','goose_','gans',.80,([.50,.50,.50],[.36,.36,.36],[.20,.20,.20],None,.6));vogel('Bird_Goose_White_01','goose_','hausgans',.72,([.88,.88,.87],[.84,.84,.83],[.80,.80,.79],None,.97))
    if 'hase' in w:hase()
    w_=max(v.shape[1] for v in V);cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([np.pad(v,((0,0),(0,w_-v.shape[1]),(0,0))) for v in V]))
