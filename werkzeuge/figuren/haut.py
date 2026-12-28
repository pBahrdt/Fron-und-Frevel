import json,base64,numpy as np,glob
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D=lambda t:np.frombuffer(base64.b64decode(t),np.float32)
def yup(v):v=np.asarray(v);return np.stack([v[...,0],v[...,2],-v[...,1]],-1)
def lade(n,morph=()):
    d=json.load(open('/home/claude/bau/roh/'+n+'.json'));m=d['meshes'][0]
    P=yup(D(m['attr']['position'][1]).reshape(-1,3))/100;N=yup(D(m['attr']['normal'][1]).reshape(-1,3));U=D(m['attr']['uv'][1]).reshape(-1,2)
    I=D(m['attr']['skinIndex'][1]).reshape(-1,4).astype(int);W=D(m['attr']['skinWeight'][1]).reshape(-1,4)
    mat=np.zeros(len(P)//3,int)
    for g in m['groups'] or [dict(start=0,count=len(P),materialIndex=0)]:mat[g['start']//3:(g['start']+g['count'])//3]=g['materialIndex']
    bn=[d['nodes'][b]['n'].replace('Bip01_','').replace('Bip01','Root') for b in m['bones']]
    bp=np.array([yup(np.array(d['nodes'][b]['w'][12:15]))/100 if abs(d['nodes'][b]['w'][13])<60 and False else np.array(d['nodes'][b]['w'][12:15])/100 for b in m['bones']])
    mn=[x.split('_')[-1] for x in m['mats']]
    mo={}
    if morph:
        for k,b in m['morph']:
            s=k.split('.')[-1].split('_',2)[-1]
            if s in morph and k.split('.')[-1][:2]=='AK':mo[s]=yup(D(b).reshape(-1,3))/100
            if s in morph and s not in mo:mo[s]=yup(D(b).reshape(-1,3))/100
    # Ecken zusammenfassen
    key=np.concatenate([np.round(P*20000),np.round(U*8192),np.round(N*40)],1).astype(np.int64)
    _,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    R=dict(P=P[f],N=N[f],U=U[f],I=I[f],W=W[f],F=inv.reshape(-1,3),mat=mat,mn=mn,bones=bn,bp=bp,mo={k:v[f] for k,v in mo.items()},rel=m.get('morphRel'),name=n,inv=np.array(m['inv']) if 'inv' in m else None)
    return R
def inseln(r,uv=False):
    k=np.round(r['P']*20000).astype(np.int64)
    if uv:k=np.concatenate([k,np.round(r['U']*8192).astype(np.int64)],1)
    _,v=np.unique(k,axis=0,return_inverse=True);v=v.ravel();F=v[r['F']];n=v.max()+1
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]]]);_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)
    return l[F[:,0]]
def dom(r):return np.array(r['bones'])[r['I'][np.arange(len(r['P'])),r['W'].argmax(1)]]
