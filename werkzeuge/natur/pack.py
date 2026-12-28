import sys,os,json,struct,ctypes,numpy as np,cv2;sys.path.insert(0,'/home/claude/bau/baum');from astwerk import gltf,tex,baum
from PIL import Image
O='/home/claude/spiel/natur/';os.makedirs(O,exist_ok=True);Q=ctypes.CDLL('/home/claude/bau/natur/qem.so');Q.verein.restype=ctypes.c_long;cp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
MOD={};BIN=bytearray();ZR=[]
def klein(q,ziel):
    P,N,U,F=q['P'].astype(np.float64),q['N'],q['U'],q['F'].reshape(-1,3)
    k=np.concatenate([np.round(P/2e-5),np.round(U*16384)],1);_,i0,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();F=inv[F];P,U=P[i0],U[i0]
    n=np.zeros((len(P),3));np.add.at(n,inv,N);N=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    _,j0,wp=np.unique(np.round(P/2e-5),axis=0,return_index=True,return_inverse=True);pos=np.ascontiguousarray(P[j0]);wp=np.ascontiguousarray(wp.ravel(),np.int32);T=np.ascontiguousarray(F,np.int32).copy()
    m=Q.verein(ctypes.c_long(len(pos)),cp(pos),ctypes.c_long(len(P)),cp(wp),ctypes.c_long(len(T)),cp(T),ctypes.c_long(ziel),ctypes.c_double(1e9));T=T[:m]
    b,F=np.unique(T,return_inverse=True);return dict(P=P[b],N=N[b],U=U[b],F=F.reshape(-1))
def add(name,teile,ziele,mitte=True,skal=1.,boden=None):
    """teile: Liste (Netz, Materialname, Anteil). ziele: Dreiecke je Stufe"""
    allP=np.concatenate([q['P'] for q,_,_ in teile]);v=np.zeros(3)
    if mitte:v=np.array([(allP[:,0].min()+allP[:,0].max())/2,0 if boden is None else boden,(allP[:,2].min()+allP[:,2].max())/2])
    st=[]
    for z in ziele:
        gr=[]
        for q,mat,a in teile:
            k=klein(q,int(z*a));P=((k['P']-v)*skal).astype(np.float32);lo,hi=P.min(0),P.max(0);s=np.maximum(hi-lo,1e-6);n=len(P);assert n<65536,(name,n)
            while len(BIN)%4:BIN.append(0)
            off=len(BIN);BIN.extend(np.round((P-lo)/s*65535).astype(np.uint16).tobytes())
            while len(BIN)%4:BIN.append(0)
            on=len(BIN);BIN.extend(np.concatenate([np.round(k['N']*127),np.zeros((n,1))],1).astype(np.int8).tobytes());ou=len(BIN);BIN.extend(np.round(np.clip((k['U']+4)/8,0,1)*65535).astype(np.uint16).tobytes())
            oi=len(BIN);BIN.extend(k['F'].astype(np.uint16).tobytes());gr.append(dict(m=mat,n=n,i=len(k['F']),p=off,q=on,u=ou,f=oi,lo=[round(float(x),5) for x in lo],s=[round(float(x),6) for x in s]))
        st.append(gr)
    MOD[name]=st;print(name,[sum(g['i']//3 for g in s_) for s_ in st],'Hoehe',round(float(allP[:,1].max()-allP[:,1].min()),2),flush=True)
def bild(n,pfad,s=1024,art=None,q=84,f=None):
    d=cv2.imread(pfad);h=os.path.dirname(pfad)+'/';b=os.path.basename(pfad);nor=cv2.imread(h+b.replace('_diff_','_nor_gl_'));arm=cv2.imread(h+b.replace('_diff_','_arm_'))
    if arm is None:r=cv2.imread(h+b.replace('_diff_','_rough_'))[...,1];ao=np.full_like(r,255)
    else:r,ao=arm[...,1],arm[...,2]
    x=d.astype(np.float32)*(.45+.55*(ao[...,None]/255.)) if art is None else d.astype(np.float32)
    if f:x=f(x)
    x=cv2.resize(np.clip(x,0,255),(s,s),interpolation=cv2.INTER_AREA);z=cv2.resize(np.dstack([r,nor[...,1],nor[...,2]]),(s,s),interpolation=cv2.INTER_AREA)
    if art:
        a=cv2.resize(tex(pfad,art)[...,3],(s,s),interpolation=cv2.INTER_AREA)
        w=(a>200).astype(np.float32);pm=x*w[...,None];y=x.copy();m=w>0   # Farbe ueber den Rand ziehen
        for g in(1,2,4,8,16):
            A=cv2.GaussianBlur(pm,(0,0),g);B=cv2.GaussianBlur(w,(0,0),g);k=(~m)&(B>1e-3);y[k]=(A/np.maximum(B[...,None],1e-6))[k];m|=k
        Image.fromarray(np.dstack([y[...,::-1],a]).clip(0,255).astype(np.uint8),'RGBA').save(O+n+'.webp',quality=q,alpha_quality=80,method=5)
    else:Image.fromarray(x[...,::-1].astype(np.uint8)).save(O+n+'.webp',quality=q,method=5)
    Image.fromarray(z[...,::-1].astype(np.uint8)).save(O+n+'_n.jpg',quality=86,subsampling=0)

Z='/home/claude/quellen/z/';import glob
def rein(im,s=70,a=.75):
    x=im.astype(np.float32);p=np.pad(x,((256,256),(256,256),(0,0)),'wrap');b=cv2.GaussianBlur(p,(0,0),s)[256:-256,256:-256];return x*(1-a)+x/np.maximum(b,1)*x.mean((0,1))*a
def ton(im,rgb,sat):
    g=im.mean(2,keepdims=True);c=np.array(rgb[::-1],np.float32);return g/g.mean()*c*(1-sat)+im/im.mean((0,1))*c*sat
def boden():
    """Vier Waldboeden: Farbe mit Hoehe im Alphakanal, Normale (xy) + Rauheit"""
    for n,src,c,sat,g in(('b_laub','leaves_forest_ground',(136,106,72),.78,1),('b_streu','forest_leaves_03',(94,76,53),.75,1),('b_erde','mud_forest',(70,56,41),.9,1),('b_moos','leafy_grass',(88,98,44),.45,1)):
        h=glob.glob(f'{Z}polyhaven-textures-*/{src}/1k/')[0]+src;d=cv2.imread(h+'_diff_1k.jpg');nor=cv2.imread(h+'_nor_gl_1k.jpg');arm=cv2.imread(h+'_arm_1k.jpg');ro=arm[...,1] if arm is not None else cv2.imread(h+'_rough_1k.jpg')[...,1];ao=arm[...,2:3]/255. if arm is not None else 1.
        x=ton(rein(d),c,sat)*(.5+.5*ao)
        if n in('b_laub','b_streu'):   # helle, verblichene Blaetter in warmes Braun ziehen, Lichter stauchen
            l=x.mean(2,keepdims=True);w=np.clip((l-90)/90,0,1);x=x*(1-w)+l*np.array([.60,.86,1.16],np.float32)*w;l=x.mean(2,keepdims=True);x=x/np.maximum(l,1)*np.where(l>112,112+(l-112)*.5,l)
        # Hoehe aus den Normalen (Poisson ueber Fourier, kachelbar) plus Verschattung
        nx=(nor[...,2]/127.5-1);ny=-(nor[...,1]/127.5-1);fx=np.fft.fftfreq(1024)[None];fy=np.fft.fftfreq(1024)[:,None];q=fx**2+fy**2;q[0,0]=1;H=np.real(np.fft.ifft2((-1j*2*np.pi*fx*np.fft.fft2(-nx)-1j*2*np.pi*fy*np.fft.fft2(-ny))/(4*np.pi**2*q)*np.where(q<2e-5,0,1)));H=(H-np.percentile(H,2))/(np.percentile(H,98)-np.percentile(H,2));H=np.clip(H,0,1)*255
        Image.fromarray(np.dstack([x[...,::-1],H]).clip(0,255).astype(np.uint8),'RGBA').save(O+n+'.webp',quality=82,alpha_quality=70,method=5,exact=True)
        Image.fromarray(np.dstack([nor[...,2],nor[...,1],ro])).save(O+n+'_n.jpg',quality=76,subsampling=0)
def blatt():
    d=cv2.imread(Z+'polyhaven-models-nature-5/tree_small_02/1k/textures/tree_small_02_leaves_diff_1k.jpg').astype(np.float32);k=1024/480
    M=cv2.getAffineTransform(np.float32([[119*k,218*k],[196*k,222*k],[157*k,201*k]]),np.float32([[4,64],[252,64],[128,6]]));b=cv2.warpAffine(d.astype(np.uint8),M,(256,128),flags=cv2.INTER_CUBIC).astype(np.float32)+1.;g=b.mean(2,keepdims=True);g=g/np.median(g);x=np.clip(g**1.3,0,2)*np.array([64,104,150],np.float32);Image.fromarray(x[...,::-1].clip(0,255).astype(np.uint8)).save(O+'blatt.webp',quality=88)
if __name__=='__main__':
    M=gltf('-2','fir_tree_01')
    for i,k in enumerate('ab'):
        q=M[i];t=[n for n in q if n.startswith('trunk')][0];print(t,q[t]['tex'].split('/')[-1]);TX=q[t]['tex'];mat='stamm_'+('a' if 'trunk_a' in TX else 'b')
        add('fichte_'+k,[(q[t],mat,.68),(q['dead_branches'],'rinde',.32)],(4200,1100),False)
        bild(mat,TX,1024)
    bild('rinde',M[0]['bark']['tex'],512)
    q=gltf('-5','tree_small_02')[0];print({k:len(v['F'])//3 for k,v in q.items()});add('buche',[(q['trunk'],'buche',1.)],(2600,700),False);bild('buche',q['trunk']['tex'],1024)
    for r,n,z in(('-5','rock_moss_set_02',(1100,260)),):
        for i,m in enumerate(gltf(r,n)):
            if i in(0,1,2,4,5):add('fels_%d'%i,[(list(m.values())[0],'fels',1.)],z)
        bild('fels',list(m.values())[0]['tex'],1024)
    for r,n,nm,z in(('-5','tree_stump_01','stumpf',(2600,600)),('','dead_tree_trunk_02','totholz',(3000,700)),('-3','pine_roots','wurzel',(3000,800))):
        g=gltf(r,n)
        for i,m in enumerate(g[:1]):add(nm,[(list(m.values())[0],nm,1.)],z);bild(nm,list(m.values())[0]['tex'],1024)
    for i,m in enumerate(gltf('','dry_branches_medium_01')):add('ast_%d'%i,[(list(m.values())[0],'ast',1.)],(420,120))
    bild('ast',list(m.values())[0]['tex'],512)
    for i,m in enumerate(gltf('','fern_02')):add('farn_%d'%i,[(list(m.values())[0],'farn',1.)],(1500,420),boden=0)
    bild('farn',list(m.values())[0]['tex'],1024,'farn')
    for i,m in enumerate(gltf('-3','nettle_plant')):
        if i in(4,5):add('nessel_%d'%(i-4),[(list(m.values())[0],'nessel',1.)],(1800,400),boden=0,skal=3.2)
    bild('nessel',list(m.values())[0]['tex'],512,'laub')
    for i,m in enumerate(gltf('-2','grass_medium_02')):
        if i in(1,2,3,4):add('halm_%d'%(i-1),[(list(m.values())[0],'halm',1.)],(620,200),boden=0,skal=1.5)
    bild('halm',list(m.values())[0]['tex'],1024,'gras')
    for i,m in enumerate(gltf('-5','shrub_02')):
        if i in(0,1,3):add('strauch_%d'%[0,1,9,2][i],[(list(m.values())[0],'strauch',1.)],(3000,800),boden=0)
    bild('strauch',list(m.values())[0]['tex'],1024)
    # Sitzstamm: Abschnitt aus dem Stamm der Fichte, an beiden Enden glatt geschnitten
    q=dict(gltf('-2','fir_tree_01')[0]['trunk_a']);P=q['P'].copy();F=q['F'].reshape(-1,3);y0,y1=.75,2.25;yy=P[F][...,1];k=(yy.max(1)>y0)&(yy.min(1)<y1);F=F[k];P[:,1]=np.clip(P[:,1],y0,y1)
    kn=P[np.unique(F)];mi=kn.mean(0);u,inv=np.unique(F,return_inverse=True);P=P[u]-mi;print('Sitzstamm r',np.hypot(P[:,0],P[:,2]).mean());P=P[:,[1,0,2]]*np.array([1,-1,1],np.float32);N=q['N'][u][:,[1,0,2]]*np.array([1,-1,1],np.float32)
    add('sitz',[(dict(P=P,N=N,U=q['U'][u],F=inv.reshape(-1).astype(np.uint32)),'stamm_a',1.)],(900,260),False)
    boden();blatt()
    json.dump(MOD,open(O+'modelle.json','w'),separators=(',',':'));open(O+'modelle.bin','wb').write(BIN);print(len(BIN)/1e6)
