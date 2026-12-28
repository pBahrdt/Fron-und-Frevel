# Nahe Kronen: hochaufgeloeste Zweige aus den gescannten Modellen, vielfach auf das echte Astgeruest gesetzt
import sys;sys.path.insert(0,'/home/claude/bau/baum');from astwerk import *
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
from PIL import Image
sys.path.insert(0,'/home/claude/bau/natur');O='/home/claude/spiel/natur/'
def komp(q):
    P=q['P'];_,inv=np.unique(np.round(P/1e-4),axis=0,return_inverse=True);inv=inv.ravel();F=inv[q['F'].reshape(-1,3)];n=inv.max()+1
    g=coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(n,n));k,l=connected_components(g,False);return k,l[inv]
nm=lambda v:v/np.linalg.norm(v)
def teil(q,maske):
    F=q['F'].reshape(-1,3);F=F[maske[F[:,0]]];return dict(P=q['P'],U=q['U'],N=q['N'],F=np.ascontiguousarray(F.reshape(-1),np.uint32),T=q['T'])
def bake(teile,c,E,hx,hy,W,H):
    """Farbe, Deckung und Normale einer Karte"""
    pm,al=kachel(teile,c,E,hx,hy,W,H,rmax=1e-4)
    nt=[]
    for t in teile:
        F=t['F'].reshape(-1,3);n=t['N'][F].mean(1);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);L_=np.stack([n@E[0],n@E[1],n@E[2]],1);L_*=np.where(L_[:,2:]<0,-1,1);m=int(np.ceil(np.sqrt(len(F))));T=np.full((m,m,4),255,np.uint8);T.reshape(-1,4)[:len(F),:3]=np.clip(L_[:,::-1]*127.5+127.5,0,255)
        i=np.arange(len(F));u=np.stack([(i%m+.5)/m,(i//m+.5)/m],1).astype(np.float32);nt.append(dict(P=np.ascontiguousarray(t['P'][F].reshape(-1,3)),U=np.ascontiguousarray(np.repeat(u,3,0)),F=np.arange(len(F)*3,dtype=np.uint32),T=T))
    nn,na=kachel(nt,c,E,hx,hy,W,H,rmax=1e-4,SS=2);return pm,al,nn/np.maximum(na[...,None],1e-4),na
def spiel(teile,labs,c,E,hx,hy,W,H,rng,W0,H0):
    """Jedes Blatt etwas anders gefaerbt, tiefer liegende dunkler"""
    nt=[]
    for t,l in zip(teile,labs):
        F=t['F'].reshape(-1,3);n=l.max()+1 if len(l) else 1;v=rng.normal(1,.17,(n,1));w=rng.random((n,1));f=np.where(w<.62,[1.,1.,1.],np.where(w<.80,[.86,1.10,.95],np.where(w<.92,[1.10,.80,.72],[.72,.62,.66])))*v
        z=(t['P'][F].mean(1)-c)@E[2];z=(z-z.mean())/(z.std()+1e-6);f=f[l]*(1+.17*np.clip(z,-1.8,1.4))[:,None];m=int(np.ceil(np.sqrt(len(F))));T=np.full((m,m,4),255,np.uint8);T.reshape(-1,4)[:len(F),:3]=np.clip(f[:,::-1]*127,20,255);i=np.arange(len(F));u=np.stack([(i%m+.5)/m,(i//m+.5)/m],1).astype(np.float32)
        nt.append(dict(P=np.ascontiguousarray(t['P'][F].reshape(-1,3)),U=np.ascontiguousarray(np.repeat(u,3,0)),F=np.arange(len(F)*3,dtype=np.uint32),T=T))
    nn,na=kachel(nt,c,E,hx,hy,W,H,rmax=1e-4,SS=3);return np.where(na[...,None]>.02,nn/np.maximum(na[...,None],1e-4)/127,1.)
def tafel(name,L,TW,TH,nx,ny,al_f,farbe=None):
    AW,AH=TW*nx,TH*ny;A=np.zeros((AH,AW,3),np.float32);AL=np.zeros((AH,AW),np.float32);NN=np.full((AH,AW,3),(255,128,128),np.float32);UV=[]
    for i,(pm,al,n,na) in enumerate(L):
        x,y=i%nx*TW+4,i//nx*TH+4;A[y:y+TH-8,x:x+TW-8]=pm;AL[y:y+TH-8,x:x+TW-8]=al;m=np.clip(na*3,0,1)[...,None];NN[y:y+TH-8,x:x+TW-8]=n*m+np.array([255,128,128])*(1-m);UV.append((x/AW,y/AH,(x+TW-8)/AW,(y+TH-8)/AH))
    rgb=fuellen(A,AL)
    if farbe:rgb=farbe(rgb)
    a=np.clip(AL*al_f,0,1)*255;print(name,'Mittel RGB',(rgb[a>128].mean(0)[::-1]).round(1),'Deckung',(a>90).mean().round(2))
    Image.fromarray(np.dstack([rgb[...,::-1],a]).clip(0,255).astype(np.uint8),'RGBA').save(O+name+'.webp',quality=80,alpha_quality=80,method=5)
    Image.fromarray(cv2.resize(NN,(AW//2,AH//2),interpolation=cv2.INTER_AREA)[...,::-1].clip(0,255).astype(np.uint8)).save(O+name+'_n.jpg',quality=84);cv2.imwrite(f'/tmp/{name}.jpg',cv2.resize(rgb*(a[...,None]/255)+60*(1-a[...,None]/255),(1024,1024*AH//AW),interpolation=cv2.INTER_AREA));return UV
class Netz:
    def __init__(s):s.P=[];s.N=[];s.U=[];s.C=[];s.I=[]
    def add(s,P,N,U,C,I):b=sum(len(p) for p in s.P);s.P.append(P);s.N.append(N);s.U.append(U);s.C.append(C);s.I.append(np.array(I)+b)
    def aus(s):return[np.concatenate(x) for x in(s.P,s.N,s.U,s.C,s.I)]
BIN=bytearray();J={}
def raus(n,X,skal=(1,1)):
    P,N,U,C,I=X;assert len(P)<65536;P=P*np.array([skal[0],skal[1],skal[0]]);N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);r={'n':len(P),'i':len(I)}
    for k,a in(('p',P.astype(np.float32)),('q',np.concatenate([N*127,np.zeros((len(N),1))],1).astype(np.int8)),('u',np.clip(U*65535,0,65535).astype(np.uint16) if U.max()<=1.0001 and U.min()>=0 else U.astype(np.float32)),('c',np.concatenate([np.clip(C*127,0,255),np.full((len(C),1),255)],1).astype(np.uint8)),('f',I.astype(np.uint16))):
        while len(BIN)%4:BIN.append(0)
        r[k]=len(BIN);BIN.extend(a.tobytes());
        if k=='u':r['uf']=int(a.dtype==np.float32)
    J[n]=r;print(n,len(P),'Punkte',len(I)//3,'Dreiecke',len(BIN)//1024,'KB')
rng=np.random.default_rng(5)

def laubwerk():
    q=gltf('-5','tree_small_02')[0];t,b,tr=q['leaves'],q['branches'],q['trunk'];t['T']=np.ascontiguousarray(tex(t['tex'],'laub'));b['T']=np.ascontiguousarray(tex(b['tex'],''))
    k,l=komp(t);kb,lb=komp(b);cnt=np.bincount(l,minlength=k);cen=np.stack([np.bincount(l,t['P'][:,i],k)/cnt for i in range(3)],1);cb=np.bincount(lb);cenb=np.stack([np.bincount(lb,b['P'][:,i],kb)/cb for i in range(3)],1);lo=np.full((kb,3),1e9);hi=-lo;np.minimum.at(lo,lb,b['P']);np.maximum.at(hi,lb,b['P']);lb_l=(hi-lo).max(1)
    # Zweigbilder: Stellen mit dichtem, flachem Laub
    T_=cKDTree(cen);R=.27;B=[];cand=[]
    for i in rng.choice(k,900,replace=False):
        j=T_.query_ball_point(cen[i],R)
        if len(j)<60:continue
        p=cen[j];c=p.mean(0);w,v=np.linalg.eigh(np.cov((p-c).T));cand.append((len(j)*(1-w[0]/w[1]*.7),i,c,v,len(j)))
    cand.sort(key=lambda a:-a[0]);wahl=[]
    for s_,i,c,v,n in cand:
        if n>330 or any(np.linalg.norm(c-w[2])<.36 for w in wahl):continue
        wahl.append((s_,i,c,v,n))
        if len(wahl)==16:break
    print('Zweige',len(wahl),[w[4] for w in wahl])
    for _,i,c,v,n in wahl:
        e1,e2,e3=v[:,2],v[:,1],v[:,0]
        if e3[1]<0:e3=-e3
        if e1@np.array([c[0],0,c[2]-.7])<0:e1=-e1
        e2=np.cross(e3,e1);d=cen-c;m=(np.hypot(d@e1,(d@e2)*1.1)<R*(.86+.16*rng.random(k)))&(np.abs(d@e3)<.13);mb=(np.linalg.norm(cenb-c,axis=1)<R*1.0)&(lb_l<.42)&(np.abs((cenb-c)@e3)<.14)
        P=np.concatenate([t['P'][m[l]],b['P'][mb[lb]]]) if mb.any() else t['P'][m[l]];h=R*1.13;TT=[teil(t,m[l]),teil(b,mb[lb])];x_=bake(TT,c,(e1,e2,e3),h,h,504,504);lf=l[TT[0]['F'][::3]];B.append((x_[0]*spiel(TT[:1],[lf],c,(e1,e2,e3),h,h,504,504,rng,0,0),)+x_[1:])
    def herbst(x):
        b_,g,r_=x[...,0],x[...,1],x[...,2];L_=.25*b_+.6*g+.15*r_;gr=np.clip((g-np.maximum(b_,r_))/12,0,1);nr=L_*1.62+34;return np.stack([b_*(1-gr)+nr*.42*gr,g*(1-gr)+nr*.80*gr,r_*(1-gr)+nr*gr],-1)
    UV=tafel('laubwerk',B,512,512,4,4,1.2,herbst);mittel(t,b,tr,l,lb,herbst)
    # Krone: Haufen des echten Laubs, je drei gewoelbte Karten. Masse schon in Baumgroesse
    S=np.array([2.5,2.55,2.5]);X=cen*S;K=210;km,la=kmeans2(X[rng.choice(k,16000)],K,minit='++',seed=2,iter=25);la=cKDTree(km).query(X)[1];M=Netz();mitte=X.mean(0);rm=np.percentile(np.hypot(X[:,0],X[:,2]),97);z=0
    for i in range(K):
        p=X[la==i]
        if len(p)<25:continue
        c=p.mean(0);w,v=np.linalg.eigh(np.cov((p-c).T));e3=v[:,0]*(1 if v[1,0]>0 else -1);e3=nm(e3+np.array([0,.55,0]));aus=nm((c-mitte)*[1,.4,1]);e1=nm(aus-e3*(aus@e3));sp=np.sqrt(w)*2.0;gr=np.clip((sp[2]+sp[1])/2*1.05,.45,.95)
        n_=3 if len(p)>70 else 2
        for j in range(n_):
            dr=rng.uniform(-.7,.7);a=e1*np.cos(dr)+np.cross(e3,e1)*np.sin(dr);ki=[rng.uniform(-.25,.25),rng.uniform(.7,1.15),-rng.uniform(.7,1.15)][j];n=nm(e3*np.cos(ki)+np.cross(a,e3)*np.sin(ki));bb=np.cross(n,a);h=gr*rng.uniform(.88,1.12)*[1,.9,.9][j];cc=c+rng.normal(0,.10,3)*sp+n*0;u=UV[z%16];z+=1 if rng.random()<.7 else 2
            W=h*.20;V=[(-1,-1,-W),(1,-1,-W),(1,1,-W),(-1,1,-W),(0,0,W*.6)];P=np.array([cc+a*h*x+bb*h*y+n*q_ for x,y,q_ in V]);fl=rng.random()<.5
            U=np.array([[u[0] if (x<0)!=fl else u[2],u[3] if y<0 else u[1]] if x or y else [(u[0]+u[2])/2,(u[1]+u[3])/2] for x,y,_ in V]);kr=(P-mitte)*[1,.8,1]+[0,1.2,0];N=np.array([nm(nm(v_)+n*.35*np.sign(n@v_)) for v_ in kr])
            sh=.50+.50*np.clip(np.hypot(P[:,0],P[:,2])/rm,0,1);sh*=.80+.24*np.clip((P[:,1]-4)/6,0,1);f=np.array([1+rng.normal(0,.09),1+rng.normal(0,.07),1+rng.normal(0,.10)]);M.add(P,N,U,sh[:,None]*f,[0,1,4,1,2,4,2,3,4,3,0,4])
    raus('buche',M.aus())
    # sichtbares Astwerk
    from pack_klein import klein
    lang=np.where(lb_l>.33)[0];m=np.isin(lb,lang);tb=teil(b,m);print('Aeste',len(lang),len(tb['F'])//3);g=klein(tb,1500);raus('buche_ast',(g['P'],g['N'],g['U'],np.ones((len(g['P']),3))*.9,g['F']),(2.5,2.55))

def mittel(t,b,tr,l,lb,herbst):
    """mittlere und ferne Stufe der Buche neu gerechnet, Lage der Karten wie bisher"""
    J_=json.load(open('/home/claude/spiel/tex/baeume.json'))['buche'];S_=2048;X='/home/claude/bau/baum/';alt=cv2.resize(cv2.imread(X+'buche_alt.png',-1),(S_,S_),interpolation=cv2.INTER_CUBIC).astype(np.float32);A=np.zeros((S_,S_,3),np.float32);AL=np.zeros((S_,S_),np.float32);ce=t['P'][t['F'].reshape(-1,3)[:,0]];cb=b['P'][b['F'].reshape(-1,3)[:,0]];G=[];tr['T']=np.ascontiguousarray(tex(tr['tex'],''));rm=np.percentile(np.hypot(ce[::50,0],ce[::50,2]),97)
    for k in J_['karten']:
        x0,y0,x1,y1=[int(round(v*S_)) for v in k['u']];
        if k.get('g'):G.append((x0,y0,x1,y1));continue
        c=np.array(k['c']);a=np.array(k['a']);bb=np.array(k['b']);hx,hy=np.linalg.norm(a),np.linalg.norm(bb);e1,e2=a/hx,bb/hy;e3=np.cross(e1,e2);TT=[];LL=[]
        for q,ce_,l_ in((t,ce,l),(b,cb,lb)):
            d=ce_-c;m=(np.abs(d@e3)<.17)&((d@e1/hx)**2+(d@e2/hy)**2<1.02);F=q['F'].reshape(-1,3)[m];TT.append(dict(P=q['P'],U=q['U'],N=q['N'],T=q['T'],F=np.ascontiguousarray(F.reshape(-1),np.uint32)));LL.append(l_[F[:,0]])
        if not len(TT[0]['F']):continue
        pm,al=kachel(TT,c,(e1,e2,e3),hx,hy,x1-x0,y1-y0,rmax=rm,SS=4);A[y0:y1,x0:x1]=pm*spiel(TT[:1],LL[:1],c,(e1,e2,e3),hx,hy,x1-x0,y1-y0,rng,0,0);AL[y0:y1,x0:x1]=al
    rgb=herbst(fuellen(A,AL))*1.13;al=np.clip(AL*1.25,0,1)*255
    for x0,y0,x1,y1 in G:rgb[y0:y1,x0:x1]=alt[y0:y1,x0:x1,:3];al[y0:y1,x0:x1]=alt[y0:y1,x0:x1,3]
    print('buche mittel',rgb[al>128].mean(0)[::-1].round(1));Image.fromarray(np.dstack([rgb[...,::-1],al]).clip(0,255).astype(np.uint8),'RGBA').save('/home/claude/spiel/tex/buche.webp',quality=80,alpha_quality=75,method=4)
    ys=t['P'][:,1].max();R=np.abs(t['P'][:,[0,2]]).max()*1.02;F=[]
    for a in range(4):
        w=a*np.pi/2;E=(np.array([np.cos(w),0,-np.sin(w)]),np.array([0,1.,0]));E=E+(np.cross(*E),);c=np.array([0,ys/2,0]);pm,al=kachel([t,b,tr],c,E,R,ys/2,512,1024,rmax=rm,SS=2);F.append((pm*spiel([t],[l[t['F'][::3]]],c,E,R,ys/2,512,1024,rng,0,0),al))
    pm=np.hstack([f[0] for f in F]);al=np.hstack([f[1] for f in F]);rgb=herbst(fuellen(pm,al))*1.1;Image.fromarray(np.dstack([rgb[...,::-1],np.clip(al*1.25,0,1)*255]).clip(0,255).astype(np.uint8),'RGBA').save('/home/claude/spiel/tex/buche_fern.webp',quality=80,alpha_quality=75,method=4)
def nadelwerk():
    M_=gltf('-2','fir_tree_01');B=[];ZW={}
    for bi,(name,sk) in enumerate((('fichte_a',(.92,.92)),('fichte_b',(1.08,1.05)))):
        q=M_[bi];t,b=q['twig'],q['bark'];t['T']=np.ascontiguousarray(tex(t['tex'],'fir'));b['T']=np.ascontiguousarray(tex(b['tex'],''));k,l=komp(b);P=b['P'];r=np.hypot(P[:,0],P[:,2]);rmi=np.full(k,1e9);np.minimum.at(rmi,l,r);rma=np.zeros(k);np.maximum.at(rma,l,r)
        haupt=np.where((rmi<.32)&(rma-rmi>.45))[0];gr={h:i for i,h in enumerate(haupt)};bel=np.full(k,-1);bel[haupt]=np.arange(len(haupt))
        for _ in range(6):
            off=np.where(bel<0)[0]
            if not len(off):break
            fest=bel[l]>=0;T_=cKDTree(P[fest]);fl=bel[l][fest]
            for o in off:
                p=P[l==o];d,j=T_.query(p);m=d.argmin()
                if d[m]<.05+.03*_:bel[o]=fl[j[m]]
        ok=bel[l]>=0;T_=cKDTree(P[ok]);Pt=t['P'];ce=Pt[t['F'].reshape(-1,3)[:,0]];lt=bel[l][ok][T_.query(ce,workers=2)[1]];lab=bel[l];print(name,'Aeste',len(haupt),'zugeordnet',(bel>=0).mean().round(2));H=[]
        for i in range(len(haupt)):
            p=ce[lt==i]
            if len(p)<4000:continue
            s=P[(l==haupt[i])];rs=np.hypot(s[:,0],s[:,2]);ba=s[rs<rs.min()+.06].mean(0);ps=p[rng.choice(len(p),4000)];aus=ps.mean(0)-ba;aus[1]=0;e1=nm(aus);x=(ps-ba)@e1;L_=np.percentile(x,99);lin=np.polyfit(x,ps[:,1]-ba[1],1);e=nm(e1+np.array([0,lin[0],0]));e2=nm(np.cross(np.array([0,1.,0]),e));e3=np.cross(e,e2);y=(ps-ba)@e2;y0,y1=np.percentile(y,[.7,99.3])*1.03;B_=(y1-y0)/2
            st=np.linspace(0,1,5);kur=np.array([np.median((ps[np.abs(x/L_-a)<.14]-ba)@e3) if (np.abs(x/L_-a)<.14).sum()>30 else 0. for a in st]);kur[0]=0;tief=np.std((ps-ba)@e3-np.interp(x/L_,st,kur));H.append(dict(y0=y0,y1=y1,i=i,ba=ba,e=e,e2=e2,e3=e3,L=L_,B=B_,kur=kur,n=len(p),tief=tief))
        ZW[name]=(H,sk,q);print(len(H),'Laenge',np.percentile([h['L'] for h in H],[5,50,95]).round(2),'Breite',np.percentile([h['B'] for h in H],[5,50,95]).round(2),'dick',np.median([h['tief'] for h in H]).round(2))
        if bi==0:
            H2=sorted(H,key=lambda h:-h['n']/(h['L']*h['B']));H2=[h for h in H2 if 1.45<h['L']<2.95 and .26<h['B']/h['L']<.62 and h['y1']>.12 and h['y0']<-.12];w=[]
            for h in H2:
                if len(w)<8:w.append(h)
            F=t['F'].reshape(-1,3)
            for h in w:
                tt=dict(P=Pt,U=t['U'],N=t['N'],T=t['T'],F=np.ascontiguousarray(F[lt==h['i']].reshape(-1),np.uint32));bb=teil(b,lab==h['i']);c=h['ba']+h['e']*h['L']*.5+h['e2']*(h['y0']+h['y1'])/2;B.append(bake([tt,bb],c,(h['e'],h['e2'],h['e3']),h['L']*.515,h['B'],1016,504));h['kachel']=len(B)-1
            BB=[(h['L'],h['B']/h['L'],h['y0']/h['L'],h['y1']/h['L']) for h in w];print('Zweigbilder',[tuple(round(float(x),2) for x in b_) for b_ in BB])
    UV=tafel('nadelwerk',B,1024,512,2,4,2.3)
    for name,(H,sk,q) in ZW.items():
        M=Netz();ymax=max(h['ba'][1] for h in H);ymin=min(h['ba'][1] for h in H);rm=np.percentile([h['L'] for h in H],90)
        for h in H:
            f=rng.permutation(8);j=min(f[:4],key=lambda j:abs(BB[j][1]-h['B']/h['L']));u=UV[j];br=np.clip(h['B']/h['L']/BB[j][1],.75,1.35)*h['L']
            for lage,(roll,sc,vs) in enumerate(((rng.uniform(-.16,.16),1.,0.),(rng.choice([-1,1])*rng.uniform(.75,1.05),.82,-.06))):
                e2=h['e2']*np.cos(roll)+h['e3']*np.sin(roll);e3=np.cross(h['e'],e2);fl=rng.random()<.5;P=[];U=[];N=[];C=[];nx=5
                for a in range(nx):
                    s=a/(nx-1);m=h['ba']+h['e']*h['L']*sc*(s*1.03-.015)+h['e3']*np.interp(s*sc,np.linspace(0,1,5),h['kur'])+np.array([0,vs,0])
                    for c in(-1,0,1):
                        q_=[BB[j][2],0,BB[j][3]][c+1]*br*sc*(-1 if fl else 1);v=m+e2*q_-(np.array([0,1,0]) if lage==0 else e3)*abs(q_)*.20;P.append(v);vv=[0,-BB[j][2]/(BB[j][3]-BB[j][2]),1][c+1];U.append([u[0]+(u[2]-u[0])*s,u[3]+(u[1]-u[3])*vv]);n=nm(np.array([v[0],0,v[2]])+1e-6);N.append(nm(n*.6+np.array([0,.75,0])+e2*np.sign(q_)*.35));C.append((.50+.50*min(1,np.hypot(v[0],v[2])/rm))*np.array([1,1,1]))
                I=[]
                for a in range(nx-1):
                    for c in range(2):o=a*3+c;I+=[o,o+3,o+1,o+1,o+3,o+4]
                fa=np.array([1+rng.normal(0,.06),1+rng.normal(0,.05),1+rng.normal(0,.08)]);M.add(np.array(P),np.array(N),np.array(U),np.array(C)*fa,I)
        # Wipfel: zwei gekreuzte Zweige am Stammende
        top=q['twig']['P'][:,1].max();yo=ymax-.15
        for w in(0,1.2,2.4):
            a=np.array([np.cos(w),0,np.sin(w)]);u=UV[3];b=(top-yo)*.34;P=[];U=[];N=[]
            c0=q['twig']['P'][q['twig']['P'][:,1]>top-.6].mean(0)
            for s in(0,1):
                for c in(-1,1):P.append(np.array([c0[0],yo+(top+.05-yo)*s,c0[2]])+a*c*b*(1-.0*s));U.append([u[0]+(u[2]-u[0])*(.12+.88*s),u[1] if c<0 else u[3]]);N.append(nm(np.array([a[0]*c,1.2,a[2]*c])))
            M.add(np.array(P),np.array(N),np.array(U),np.ones((4,3))*.98,[0,1,2,1,3,2])
        raus(name,M.aus(),sk)
    return UV,BB
def jungtanne(UV,BB):
    """Jungtanne aus denselben Zweigen, 14 Einheiten hoch wie das alte Netz"""
    M=Netz();H=14.;y=1.2;w=0
    while y<H-1.0:
        s=y/H;L_=4.3*(1-s)**.85+.5;n=5 if s<.75 else 4
        for k in range(n):
            a=w+k*2*np.pi/n+rng.normal(0,.16);l=L_*rng.uniform(.82,1.12);u=UV[(j:=int(rng.integers(8)))];e=nm(np.array([np.cos(a),.10+.55*s+rng.normal(0,.05),np.sin(a)]));e2=nm(np.cross([0,1.,0],e));P=[];U=[];N=[];C=[]
            for m in range(4):
                t=m/3;p=np.array([0,y,0])+e*l*t-np.array([0,.30*l*t*t*(1-s),0])
                for c in(-1,0,1):q_=[BB[j][2],0,BB[j][3]][c+1]*l*1.25;v=p+e2*q_-np.array([0,abs(q_)*.25,0]);P.append(v);U.append([u[0]+(u[2]-u[0])*(.12+.88*t),u[3]+(u[1]-u[3])*[0,-BB[j][2]/(BB[j][3]-BB[j][2]),1][c+1]]);N.append(nm(np.array([v[0],0,v[2]])/max(1e-3,np.hypot(v[0],v[2]))*.6+[0,.8,0]+e2*np.sign(c)*.3));C.append(np.ones(3)*(.62+.40*t))
            I=[]
            for m in range(3):
                for c in range(2):o=m*3+c;I+=[o,o+3,o+1,o+1,o+3,o+4]
            M.add(np.array(P),np.array(N),np.array(U),np.array(C)*(1+rng.normal(0,.06)),I)
        y+=1.05*(1-s*.45);w+=1.1
    for w in(0,1.05,2.1):
        a=np.array([np.cos(w),0,np.sin(w)]);u=UV[2];P=[];U=[];N=[]
        for t in(0,1):
            for c in(-1,1):P.append(np.array([0,H-2.2+2.3*t,0])+a*c*.75);U.append([u[0]+(u[2]-u[0])*(.1+.9*t),u[1] if c<0 else u[3]]);N.append(nm(np.array([a[0]*c,1.2,a[2]*c])))
        M.add(np.array(P),np.array(N),np.array(U),np.ones((4,3)),[0,1,2,1,3,2])
    raus('jung',M.aus())
def kiesel():
    from pack_klein import klein
    G=gltf('-5','rock_moss_set_02')
    for n,i in enumerate((0,1,2,4,5)):
        q=list(G[i].values())[0]
        for stufe,z,rund in(('stein_%d'%n,520,.35),('kiesel_%d'%n,84,.62)):
            g=klein(q,z);P=g['P'].astype(float);c=(P.min(0)+P.max(0))/2;P=P-c;h=(P.max(0)-P.min(0))/2;r=np.linalg.norm(P/h,axis=1,keepdims=True);E=P/np.maximum(r,.2);P=P*(1-rund)+E*rund;P/=np.abs(P[:,[0,2]]).max();N=np.zeros_like(P);F=g['F'].reshape(-1,3);k=np.round(P/1e-4);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);S=np.zeros((inv.max()+1,3))
            for a in range(3):np.add.at(S,inv[F[:,a]],f)
            raus(stufe,(P,S[inv],g['U'],np.ones((len(P),3))/1.,g['F']))
if __name__=='__main__':
    laubwerk();UV,BB=nadelwerk();jungtanne(UV,BB);kiesel();open(O+'kronen.bin','wb').write(BIN);json.dump(J,open(O+'kronen.json','w'),separators=(',',':'))
