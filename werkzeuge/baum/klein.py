import sys;sys.path.insert(0,'/home/claude/bau/baum');from astwerk import *
from PIL import Image
R=json.load(open('baeume.json'))
for n,r,art,K in(('shrub_03','-5','busch3',14),('shrub_02','-5','busch2',12)):
    M=gltf(r,n);k=list(M[0])[0];j=0 if n=='shrub_03' else 2;q=M[j]
    t=tex(q[k]['tex'],art) if art!='busch2' else None
    if art=='busch2':c=cv2.imread(q[k]['tex']);arm=cv2.imread(q[k]['tex'].replace('_diff_','_arm_'));print('sh2',len(q[k]['P']))
    P=q[k]['P'];P-=[(P[:,0].min()+P[:,0].max())/2,0,(P[:,2].min()+P[:,2].max())/2]
    import astwerk
    if art=='busch2':
        old=astwerk.tex;astwerk.tex=lambda p,a:np.dstack([cv2.imread(p),np.full((1024,1024),255,np.uint8)])
    c_,h,rr=astwerk.baum('busch_'+n[-1],q,k,art,K,1024,512,256,64 if K==0 else 128,(192,192))
    if art=='busch2':astwerk.tex=old
    R['busch_'+n[-1]]=dict(karten=[dict(c=x['c'].round(3).tolist(),a=x['e1'].round(3).tolist(),b=x['e2'].round(3).tolist(),u=np.round(x['uv'],5).tolist()) for x in c_],h=h,r=rr)
# Halme, Farn, Nessel als Einzelkarten
A=np.zeros((512,2048,3),np.float32);AL=np.zeros((512,2048),np.float32);T=[]
L_=[('-2','grass_medium_01','gras',0),('-2','grass_medium_01','gras',1),('-2','grass_medium_02','gras',1),('-2','grass_medium_02','gras',3),('','fern_02','farn',0),('','fern_02','farn',1),('-3','nettle_plant','laub',0),('','dry_branches_medium_01','',0)]
for i,(r,n,art,m) in enumerate(L_):
    M=gltf(r,n);m=min(m,len(M)-1);q=M[m];te=[]
    for e in q.values():e['T']=np.ascontiguousarray(tex(e['tex'],art));te.append(e)
    P=np.concatenate([e['P'] for e in te]);lo,hi=P.min(0),P.max(0);print(n,m,len(M),lo.round(2),hi.round(2))
    c=(lo+hi)/2;hw=max(hi[0]-lo[0],hi[2]-lo[2])/2*1.02;hh=(hi[1]-max(lo[1],-.02))/2;c[1]=max(lo[1],-.02)+hh
    pm,al=kachel(te,c,((1,0,0),(0,1,0),(0,0,1)),hw,hh,252,508,rmax=.001);A[2:510,i*256+2:i*256+254]=pm;AL[2:510,i*256+2:i*256+254]=al;T.append([float(hw),float(2*hh)])
cv2.imwrite('halme.png',np.dstack([fuellen(A,AL),np.clip(AL*1.6,0,1)*255]).astype(np.uint8));R['halme']=T;json.dump(R,open('../../spiel/tex/baeume.json','w'),separators=(',',':'))
O='/home/claude/spiel/tex/'
def aus(n,al=1.7,s=None,herbst=False,q=78,br=1.):
    a=cv2.imread(n+'.png',-1).astype(np.float32);b,g,r_,al_=[a[...,i] for i in range(4)]
    if herbst:
        l=(.25*b+.6*g+.15*r_);gr=np.clip((g-np.maximum(b,r_))/12,0,1);nr=l*2.15+10;r_=r_*(1-gr)+nr*gr;g=g*(1-gr)+nr*.80*gr;b=b*(1-gr)+nr*.42*gr
    o=np.stack([r_*br,g*br,b*br,np.clip(al_*al,0,255)],-1).clip(0,255).astype(np.uint8);im=Image.fromarray(o,'RGBA')
    if s:im=im.resize(s,Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,alpha_quality=70,method=4)
aus('fichte_a',2.4,(1536,1536));aus('fichte_b',2.4,(1536,1536));aus('buche',1.7,(1536,1536),True)
for n in('fichte_a','fichte_b'):aus(n+'_fern',1.9)
aus('buche_fern',1.7,None,True);aus('busch_3',1.6,None,True,br=1);aus('busch_2',1.6);aus('halme',1.5)
