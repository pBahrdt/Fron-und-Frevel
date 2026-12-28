import json,glob,numpy as np,ctypes,cv2,struct,sys
from scipy.cluster.vq import kmeans2
from scipy.spatial import cKDTree
L=ctypes.CDLL('/home/claude/bau/baum/zweig.so');cp=lambda a:a.ctypes.data_as(ctypes.c_void_p);Z='/home/claude/quellen/z/polyhaven-models-nature'
def gltf(r,n):
    d=f'{Z}{r}/{n}/1k/';j=json.load(open(glob.glob(d+'*.gltf')[0]));B=[np.memmap(d+b['uri'],np.uint8,'r') for b in j['buffers']]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']];n_={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(B[v['buffer']],t,a['count']*n_,o);return x.reshape(-1,n_) if n_>1 else x
    out=[]
    for m in j['meshes']:
        q={}
        for p in m['primitives']:
            mt=j['materials'][p['material']];bt=mt.get('pbrMetallicRoughness',{}).get('baseColorTexture');
            if bt is None or 'TEXCOORD_%d'%bt.get('texCoord',0) not in p['attributes']:continue
            uv=np.array(acc(p['attributes']['TEXCOORD_%d'%bt.get('texCoord',0)]),np.float32);tr=mt['pbrMetallicRoughness']['baseColorTexture'].get('extensions',{}).get('KHR_texture_transform')
            if tr:uv=uv*np.array(tr.get('scale',[1,1]),np.float32)+np.array(tr.get('offset',[0,0]),np.float32)
            t=j['images'][j['textures'][mt['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']
            q[mt['name'].replace(n+'_','')]=dict(P=np.array(acc(p['attributes']['POSITION'])),N=np.array(acc(p['attributes']['NORMAL'])),U=uv,F=np.array(acc(p['indices']),np.uint32),tex=d+t)
        out.append(q)
    return out
def tex(p,art):
    c=cv2.imread(p);a=np.full(c.shape[:2],255,np.uint8);arm=cv2.imread(p.replace('_diff_','_arm_'))   # BGR: M,R,AO
    if art=='fir':a=((arm[...,1]>178)).astype(np.uint8)*255
    if art=='laub':a=((c.max(2)>26)).astype(np.uint8)*255
    if art=='farn':a=((arm[...,1]<235)).astype(np.uint8)*255
    if art=='gras':a=((c.max(2)>20)).astype(np.uint8)*255
    if art=='busch3':a=((arm[...,2]>170)).astype(np.uint8)*255
    if art=='busch2':a=None
    return np.dstack([c,a])
def kachel(teile,c,E,hx,hy,W,H,k=-1,lab=None,rmax=3.,SS=4):
    w,h=W*SS,H*SS;zb=np.full(w*h,-1e9,np.float32);o=np.zeros((w*h,4),np.float32);f=lambda a:np.ascontiguousarray(a,np.float32)
    c,e1,e2,e3=[f(x) for x in(c,*E)]
    for i,t in enumerate(teile):
        l=None if lab is None else lab[i];L.zeichne(ctypes.c_long(len(t['F'])//3),cp(t['F']),cp(t['P']),cp(t['U']),None if l is None else cp(l),k,cp(t['T']),t['T'].shape[0],cp(c),cp(e1),cp(e2),cp(e3),ctypes.c_float(hx),ctypes.c_float(hy),w,h,cp(zb),cp(o),ctypes.c_float(rmax))
    o=o.reshape(h,w,4);a=o[...,3:]/255;pm=cv2.resize(o[...,:3]*a,(W,H),interpolation=cv2.INTER_AREA);al=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA);return pm,al
def fuellen(pm,al):
    rgb=pm/np.maximum(al[...,None],1e-4);m=al>.02;acc=pm.copy();wt=al.copy()
    for s in(1,2,4,8,16):
        b=cv2.GaussianBlur(pm,(0,0),s);w=cv2.GaussianBlur(al,(0,0),s);n=(~m)&(w>1e-4);rgb[n]=(b/np.maximum(w[...,None],1e-6))[n];m|=n
    return np.clip(rgb,0,255)
def baum(name,q,laubname,art,K,AW=2048,AH=2048,TW=256,TH=128,far=(256,512),hoehe=None,extra=()):
    rng=np.random.default_rng(3);t=q[laubname];t['T']=np.ascontiguousarray(tex(t['tex'],art));teile=[t]
    for e in extra:q[e]['T']=np.ascontiguousarray(tex(q[e]['tex'],''));teile.append(q[e])
    ce=t['P'][t['F'].reshape(-1,3)[:,0]];sub=ce[rng.choice(len(ce),60000)];r=np.hypot(sub[:,0],sub[:,2]);rm=np.percentile(r,97)
    ax=np.array([1,1.35 if art=='fir' else 1,1]);km,_=kmeans2(sub*ax,K,minit='++',seed=2,iter=25);T_=cKDTree(km);lab=[]
    for e in teile:cc=e['P'][e['F'].reshape(-1,3)[:,0]];lab.append(T_.query(cc*ax,workers=2)[1].astype(np.int32))
    A=np.zeros((AH,AW,3),np.float32);AL=np.zeros((AH,AW),np.float32);cards=[];nx=AW//TW;i=0
    for k in range(K):
        p=ce[lab[0]==k]
        if len(p)<200:continue
        p=p[rng.choice(len(p),min(4000,len(p)))];c=p.mean(0);w,v=np.linalg.eigh(np.cov((p-c).T));e1,e2,e3=v[:,2],v[:,1],v[:,0]
        if e1@[c[0],0,c[2]]<0:e1=-e1
        if e2[1]<0:e2=-e2
        e3=np.cross(e1,e2)
        for E in((e1,e2,e3),(e1,e3 if e3[1]>0 else -e3,None)):
            if E[2] is None:E=(E[0],E[1],np.cross(E[0],E[1]))
            lo=np.percentile((p-c)@np.stack(E[:2],1),.6,axis=0)-.05;hi=np.percentile((p-c)@np.stack(E[:2],1),99.4,axis=0)+.05;m=(lo+hi)/2;cc=c+E[0]*m[0]+E[1]*m[1];hx,hy=(hi-lo)/2
            if i>=nx*(AH//TH):break
            pm,al=kachel(teile,cc,E,hx,hy,TW-4,TH-4,k,lab,rm);x,y=i%nx*TW+2,i//nx*TH+2;A[y:y+TH-4,x:x+TW-4]=pm;AL[y:y+TH-4,x:x+TW-4]=al;i+=1
            cards.append(dict(c=cc,e1=E[0]*hx,e2=E[1]*hy,uv=[(x)/AW,(y)/AH,(x+TW-4)/AW,(y+TH-4)/AH]))
    rgb=fuellen(A,AL);cv2.imwrite(f'{name}.png',np.dstack([rgb,np.clip(AL*1.25,0,1)*255]).astype(np.uint8))
    # Fernansicht (vier Seiten)
    ys=t['P'][:,1].max();st=[e for e in q.values()]
    for e in st:
        if 'T' not in e:e['T']=np.ascontiguousarray(tex(e['tex'],''))
    R=np.abs(t['P'][:,[0,2]]).max()*1.02;F=[]
    for a in range(4):
        w=a*np.pi/2;e1=np.array([np.cos(w),0,-np.sin(w)]);e2=np.array([0,1.,0]);pm,al=kachel(st,np.array([0,ys/2,0]),(e1,e2,np.cross(e1,e2)),R,ys/2,far[0],far[1],-1,None,rm);F.append((pm,al))
    pm=np.hstack([f[0] for f in F]);al=np.hstack([f[1] for f in F]);cv2.imwrite(f'{name}_fern.png',np.dstack([fuellen(pm,al),np.clip(al*1.35,0,1)*255]).astype(np.uint8))
    print(name,len(cards),'Karten',ys,R,flush=True);return cards,float(ys),float(R)
def stamm(q,namen,ringe,seg):
    """Stamm als Rohr entlang des gescannten Stammes"""
    P=np.concatenate([q[n]['P'] for n in namen]);ys=np.array(ringe);C=[]
    for y in ys:
        s=P[np.abs(P[:,1]-y)<.12];
        if len(s)<6:C.append(C[-1]*[1,1,.6] if C else np.array([0,0,.1]));continue
        c=np.median(s[:,[0,2]],0);C.append(np.array([*c,np.median(np.linalg.norm(s[:,[0,2]]-c,axis=1))]))
    return ys,np.array(C)
