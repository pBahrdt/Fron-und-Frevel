import sys;sys.path.insert(0,'/home/claude/bau')
from schneider import *
OUT='/home/claude/spiel/leute/';os.makedirs(OUT,exist_ok=True)
Mhd='Medical_Male_03';B4='Business_Male_04';GA='Gardener_Male_01';M6='Male_Adult_06'
CAST=dict(
 jakob=dict(kopf='Medical_Male_01',leib=B4,weste='#5b4a33',hemd='#b0a690',hose='#4b3d2c',strumpf='#a59b86',schuh='#33271d',tuch='#7a3b2c',stoff='wolle'),
 haas=dict(kopf=M6,leib=M6,hemd='#8f8a77',hose='#5c4a30',strumpf='#8d8672',schuh='#3a2c20',tuch='#8c2f26',hut=('schlapp','#4a3c2c'),dreck=1.),
 noller=dict(kopf='Male_Adult_13',leib=B4,weste='#6d2f28',hemd='#b5ac97',hose='#3a3227',strumpf='#a39b88',schuh='#241c16',tuch='#26231f',hut=('rund','#1f1c1a')),
 weiss=dict(kopf='Male_Adult_14',leib=Mhd,rock='#4c5239',weste='#8d6f3c',hemd='#bfb6a1',hose='#3b3428',strumpf='#aaa28f',schuh='#1c1713',tuch='#bfb7a3',hut=('dreispitz','#1b1816','#7d6a3a'),knopf='#b08d45',breit=1.10),
 caspar=dict(kopf='Male_Adult_05',leib=Mhd,rock='#53483a',weste='#3f3a34',hemd='#b9ae97',hose='#4a3c2b',strumpf='#7d745f',schuh='#2b211a',tuch='#5c5142',hut=('rund','#352c24'),knopf='#7c756a',dreck=.7),
 veltin=dict(kopf='Police_Male_07',leib=GA,rock='#463527',hemd='#b3a88f',hose='#38302a',schuh='#2a1f17',tuch='#5b2420',hut=('schlapp','#241f1b'),dreck=.8),
 wache=dict(kopf='Male_Adult_08',leib=GA,rock='#3a4030',hemd='#9c927b',hose='#40372c',schuh='#2a1f17',tuch='#4b4436',hut=('schlapp','#3b3025'),dreck=1.),
 kolb=dict(kopf='Medical_Male_03',leib=Mhd,rock='#2f3f55',weste='#a4873f',hemd='#bfb6a1',hose='#6b5638',strumpf='#b2aa97',schuh='#1c1713',tuch='#b9b09b',hut=('dreispitz','#171514','#b3a37a'),knopf='#c09a4a',breit=1.05),
 urban=dict(kopf='Delivery_Male_01',leib=M6,hemd='#55493a',hose='#3a322a',strumpf='#4c463b',schuh='#221a14',tuch='#3d342a',dreck=1.6),
 schoell=dict(kopf='Male_Adult_03',leib=Mhd,rock='#28344e',weste='#c9c0a6',hemd='#bfb6a1',hose='#c2b89c',strumpf='#b6ae9b',schuh='#15110f',tuch='#1d1a19',hut=('dreispitz','#121110','#d5cdb8'),knopf='#c3a254',aufschlag='#8a2a24'),
 bopp=dict(kopf='Sports_Male_01',leib=Mhd,rock='#2b3750',weste='#b9b095',hemd='#b9b09a',hose='#b5ab8f',strumpf='#aaa28e',schuh='#15110f',tuch='#1d1a19',hut=('dreispitz','#141211','#d5cdb8'),knopf='#c3a254',aufschlag='#8a2a24'),
 mueller=dict(kopf='Male_Adult_15',leib=M6,hemd='#c9c3b2',hose='#8b8069',strumpf='#a8a08c',schuh='#4a3d30',tuch='#8a9099',hut=('schlapp','#b5ad99'),dreck=.3),
 meister=dict(kopf='Business_Male_04',leib=B4,weste='#33443c',hemd='#c2b9a2',hose='#4a3f30',strumpf='#a39b88',schuh='#241c16',tuch='#6a2f28',hut=('rund','#2b2420'),dreck=.5),
 endres=dict(kopf='Gardener_Male_01',leib=M6,hemd='#6d675b',hose='#453d32',strumpf='#5d574b',schuh='#2a221b',tuch='#4b4841',hut=('schlapp','#4c463c'),dreck=1.7),
 blaeser=dict(kopf='Male_Adult_16',leib=M6,hemd='#bdb39b',hose='#54432e',strumpf='#8d8672',schuh='#33271d',tuch='#3f5a63',dreck=.7),
 schmied=dict(kopf='Male_Adult_07',leib=M6,hemd='#8a7f6a',hose='#3d352b',strumpf='#5a5347',schuh='#241c16',tuch='#4d2a22',dreck=1.5,breit=1.12),
 vogt=dict(kopf='Male_Adult_11',leib=Mhd,rock='#2f4a34',weste='#a08a4e',hemd='#c4bca8',hose='#5c4c34',strumpf='#b0a895',schuh='#17130f',tuch='#c9c2b0',hut=('dreispitz','#17150f','#8f7a3e'),knopf='#c0a050',aufschlag='#6a2a22',breit=1.06),
 sieder=dict(kopf='Male_Adult_01',leib=M6,hemd='#c8c1af',hose='#5a4a35',strumpf='#8d8672',schuh='#2e241b',tuch='#2f4668',dreck=.6),
 kraemer=dict(kopf='Business_Male_01',leib=Mhd,rock='#5b2a30',weste='#b59a58',hemd='#cac3b2',hose='#3b302c',strumpf='#c0b9a6',schuh='#15110f',tuch='#cfc9b8',knopf='#c9a857',breit=1.03),
 buerger=dict(kopf='Male_Adult_02',leib=Mhd,rock='#5d5648',weste='#6b4a32',hemd='#c2bba8',hose='#443a2f',strumpf='#a9a18e',schuh='#1c1713',tuch='#b9b2a0',hut=('dreispitz','#1d1a18','#1d1a18'),knopf='#8b857a'),
 geselle=dict(kopf='Sports_Male_02',leib=M6,hemd='#a59b84',hose='#48412f',strumpf='#7b7460',schuh='#2b2119',tuch='#7a4a2c',hut=('schlapp','#5a4a36'),dreck=.8),
 bauer=dict(kopf='Male_Adult_20',leib=B4,weste='#4b3a52',hemd='#b8af9a',hose='#5a4c36',strumpf='#98907c',schuh='#2a2119',tuch='#3a3a35',hut=('rund','#28231d'),dreck=.7),
 markt=dict(kopf='Female_Adult_15',leib='Female_Adult_07',ober='#7a3a2a',aermel='#c6beac',brust='#c6beac',rockf='#45503a',schuerze='#b7ae9a',strumpf='#8d8672',schuh='#2a2019',haube='#d2cbb9',tuch='#c0b49a'),
 magd=dict(kopf='Female_Adult_12',leib='Female_Adult_09',ober='#3f4a5c',aermel='#3f4a5c',brust='#b9b09a',rockf='#5a4434',schuerze='#8c8672',strumpf='#8d8672',schuh='#2a2019',haube='#c8c0ac',tuch='#8a4a3a'),
 buergerin=dict(kopf='Female_Adult_17',leib='Female_Adult_02',ober='#2f3a34',brust='#c4bca6',rockf='#6a3034',schuerze='#cac2ae',strumpf='#a9a18e',schuh='#17130f',haube='#d8d1bf',tuch='#d0c8b2'),
 anna=dict(kopf='Female_Adult_07',leib='Female_Adult_07',ober='#5d2b26',aermel='#5d2b26',brust='#b9b09a',rockf='#3a4a55',schuerze='#9c927b',strumpf='#8d8672',schuh='#2a2019',haube='#c2b9a4',tuch='#a89d84'),
 mutter=dict(kopf='Female_Adult_02',leib='Female_Adult_02',ober='#4a4238',brust='#b0a690',rockf='#4b3a2f',schuerze='#8f8a77',strumpf='#8d8672',schuh='#2a2019',haube='#b0a792',tuch='#8b8068'),
 frey=dict(kopf='Female_Adult_09',leib='Female_Adult_09',ober='#2b2b2d',aermel='#2b2b2d',brust='#b5ac97',rockf='#23242a',schuerze='#5b6470',strumpf='#55504a',schuh='#1c1713',haube='#bdb49f',tuch='#bbb29d'),
)
KN=None
def verform(r,K,sp,mann):
    """Schnitt aendern: Struempfe, Rockschoesse, Hemd"""
    P=r['P'].copy();nm=r['bones'];F=r['F'];vk=np.full(len(P),'',object);vk[F.ravel()]=np.repeat(K,3)
    ch=np.zeros(len(P),bool);dm=dom(r)
    # Oberteile verlaengern
    L={'rock':{Mhd:(1.00,.685,.505,.075),GA:(1.02,.905,.80,.03)}.get(r['name']),'weste':(1.04,.88,.785,.022) if r['name']==B4 else None,'hemd':(1.02,.90,.735,.035) if r['name']==M6 else None}
    for k,v in L.items():
        if not v:continue
        a,lo,neu,fl=v;t=(vk==k)&(P[:,1]<a)&(np.abs(P[:,0])<.32);s=(a-P[t,1])/(a-lo);P[t,1]=a-(a-neu)*s
        c=np.array([0,-.01]);q=P[t][:,[0,2]]-c;l=np.linalg.norm(q,axis=1);an=np.arctan2(q[:,0],q[:,1]);w=fl*np.clip(s,0,1.1)**1.3*(1+.35*np.sin(an*9))*(1+.5*(np.cos(an)<-.3));P[t,0]+=q[:,0]/l*w;P[t,2]+=q[:,1]/l*w;ch|=t
    if mann and r['name']!=GA:
        for sd in 'LR':
            kn=r['bp'][nm.index(sd+'_Calf')];fu=r['bp'][nm.index(sd+'_Foot')];t=(vk=='hose')&(P[:,1]<.475)&(np.sign(P[:,0])==np.sign(kn[0]));s=np.clip((kn[1]-P[t,1])/(kn[1]-fu[1]),-.1,1.15)
            ax=kn+(fu-kn)*s[:,None];ax[:,2]+=-.006;q=P[t]-ax;q[:,1]=0;l=np.linalg.norm(q,axis=1)+1e-9;back=np.clip(-q[:,2]/l,0,1)
            z=.050+.004*np.sin(np.clip(s,0,1)*np.pi)-.019*sm(.45,1,s)+.022*back*np.exp(-((s-.30)/.24)**2)
            e=sm(-.02,.05,s);neu=l*(1-e)+(z+.10*(l-z))*e
            P[t]=np.where(True,np.stack([ax[:,0]+q[:,0]/l*neu,P[t,1],ax[:,2]+q[:,2]/l*neu],1),0);ch|=t
            t=(vk=='hose')&(P[:,1]>=.465)&(P[:,1]<.62)&(np.sign(P[:,0])==np.sign(kn[0]));q=P[t]-kn;q[:,1]=0;l=np.linalg.norm(q,axis=1)+1e-9;f=.010*np.exp(-((P[t,1]-.535)/.04)**2)-.012*np.exp(-((P[t,1]-.478)/.012)**2);P[t]+=q/l[:,None]*f[:,None];ch|=t
    r=dict(r);r['P']=P;r['N']=glatt(P,F,r['N'],ch);return r,vk
def male(r,K,sp,mann,P0):
    n=r['name'];tex=cv2.imread(f'png/{n}_body_color.png').astype(np.float32);nor=cv2.imread(f'png/{n}_body_normal.png');b=r['mat']==r['mn'].index('body');F=r['F'][b]
    i,P=karte(r['U'],F,P0);kk=np.append(K[b],'');M=kk[i-1];M[i==0]='';y=P[...,1];x=P[...,0]
    if n==Mhd:   # moderne Brusttasche durch gespiegelte rechte Seite ersetzen
        t=(i>0)&(P[...,0]>.02)&(y>1.02)&(y<1.40)&(P[...,2]>.0)&(np.abs(P[...,0])<.2);t&=t[:,::-1]|(i[:,::-1]>0);t=cv2.GaussianBlur(t.astype(np.float32),(0,0),2)[...,None];mn=nor[:,::-1].copy();mn[...,2]=255-mn[...,2];tex=tex*(1-t)+tex[:,::-1]*t;nor=(nor*(1-t)+mn*t).astype(np.uint8)
    g=tex.mean(2);out=tex.copy();on=i>0;aus=np.zeros((S,S),np.float32);R={}
    if n==Mhd:
        v=(M=='hemd')|(M=='innen');M[v&(y<1.385)]='weste';M[(M=='innen')]='hemd'
    if n[:6]=='Female'and n!='Female_Adult_02':pass
    if mann and n!=GA:M[(M=='hose')&(y<.468)]='strumpf'
    if not mann:M[(M=='hose')]='strumpf';M[(M=='haut')&(y<.55)]='strumpf'
    if n==GA:fah='#5a4530'
    if n==M6:M[(M=='haut')&(y>.0)&(np.abs(x)<.575)]='hemdnackt'
    fa={'hemdnackt':sp.get('hemd'),'handschuh':'#4f3b28'};fa.update(sp)
    gk=g.copy()
    for k in np.unique(M):
        if k in('','haut','weg') or k not in fa:continue
        m=(M==k);mf=m.astype(np.float32);sig=26 if k!='strumpf' else 12
        bl=cv2.GaussianBlur(g*mf,(0,0),sig)/(cv2.GaussianBlur(mf,(0,0),sig)+1e-4);f=np.clip(g/(bl+4),.45,1.28)
        gain=dict(rock=1.25,hose=1.0,strumpf=.12,schuh=.8,weste=1.1,hemd=1.0,hemdnackt=.5).get(k,1.);
        if n==Mhd and k=='rock':gain=1.7
        gl=cv2.GaussianBlur(g*mf,(0,0),90)/(cv2.GaussianBlur(mf,(0,0),90)+1e-4);gr=np.clip(bl/(gl+4),.75,1.25)
        if n==Mhd and k in('weste',):f=f*0+1;gr=gr*0+1
        t=ST['leder' if k in('schuh','handschuh') else 'leinen' if k in('hemd','hemdnackt','brust','aermel') and mann else 'wolle'];c=lin(fa[k])
        col=c[None,None]*(f**gain*gr**.6*t**.7)[...,None];out[m]=col[m]
    # Schmutz und Verschattung
    d=sp.get('dreck',.45);nz=cv2.GaussianBlur(rng.random((S,S)).astype(np.float32),(0,0),14);nz=(nz-nz.min())/(nz.max()-nz.min());nz2=cv2.GaussianBlur(rng.random((S,S)).astype(np.float32),(0,0),3);nz2=(nz2-nz2.min())/(nz2.max()-nz2.min())
    a=np.clip(((.42-y)/.42)*1.1+(nz-.5)*1.2,0,1)*.62*min(1.2,d+.35)*on*(M!='haut');a=np.where(M=='schuh',np.maximum(a,.35*nz+.1),a);dr=lin('#6d5b45')*(.75+.5*nz2[...,None]);out=out*(1-a[...,None])+dr*a[...,None]
    a=(np.clip(nz*nz2*1.7-.42,0,1)*d*.55*on*(M!='haut'))[...,None];out=out*(1-a)+lin('#3b3024')*a
    a=np.where(M=='haut',.20+.35*d*nz,0)[...,None];out=out*(1-a)+out*lin('#b08c70')/200*a
    if mann and n!=GA:
        kb=on&(M=='hose')&(y<.497);out[kb]*=.72;out[on&(np.abs(y-.468)<.004)&((M=='strumpf')|(M=='hose'))]*=.45
        for sg in(-1,1):   # Knieschnalle aussen
            kp=r['bp'][r['bones'].index('L_Calf')];q=on&(M=='hose')&(np.abs(y-.482)<.011)&(np.abs(np.abs(x)-(kp[0]+.062))<.02)&(P[...,2]<.05)&(P[...,2]>-.01)
        if sp.get('rock'):pass
    if n==Mhd:   # Hosenlatz und Westenknoepfe unter dem Rock
        for yy in np.arange(1.0,1.38,.055):
            q=on&(M=='weste')&((x**2+(y-yy)**2)<.0062**2);out[q]=lin(sp.get('knopf','#888070'))*.9
        q=on&(M=='weste')&(np.abs(np.abs(x)-.0)<.0016);out[q]*=.5
    if n==B4 and sp.get('weste'):
        pass
    # Unterschnitt: dunkler unter dem Saum
    if mann:
        h={Mhd:.70,B4:.87,GA:.90,M6:.90}[n];u=on&(M=='hose');out[u]*=(1-.45*np.exp(-np.clip(h-y[u],0,9)/.05)*(y[u]<h+.05))[:,None]
    f0=(i>0).astype(np.uint8);out=np.clip(out,0,255).astype(np.uint8)
    # Raender ausdehnen
    lab=cv2.distanceTransformWithLabels(1-f0,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ds,lb=lab;ys,xs=np.where(f0);mp=np.zeros(lb.max()+1,np.int64);mp[lb[ys,xs]]=ys*S+xs;ix=mp[lb];o2=out.reshape(-1,3)[ix];o2[ds>14]=(40,45,50);nor2=nor.copy()
    if n==Mhd:nor2[np.isin(M,['weste','hemd'])]=(255,128,128)
    return o2,nor2,M
def bau(name,sp):
    mann='rockf' not in sp;morph=set(sum(MERGE.values(),[]));rk=lade(sp['kopf'],morph);rl=rk if sp['kopf']==sp['leib'] else lade(sp['leib'])
    global KN;nm=rk['bones']
    if rl is not rk:
        z=np.array([nm.index(b) if b in nm else 0 for b in rl['bones']]);rl=dict(rl,I=z[rl['I']],bones=nm,bp=rk['bp'])
    nm=rk['bones'];face=[i for i,b in enumerate(nm)]
    tex=cv2.imread(f'png/{rl["name"]}_body_color.png');K,bone=klassen(rl,tex);P0=rl['P'];r2,vk=verform(rl,K,sp,mann)
    b=rl['mat']==rl['mn'].index('body');weg=np.zeros(len(b),bool);l3=inseln(rl);cen=rl['P'][rl['F']].mean(1)
    if rl['name']==Mhd:
        for i in np.unique(l3[b]):
            if (l3==i).sum()<100:weg|=l3==i      # Stifte, Ausweis
    if not mann:
        for i in np.unique(l3):
            if (l3==i).sum()<60 and cen[l3==i][:,1].mean()<1.58:weg|=l3==i
        weg|=b&(np.abs(cen[:,0])<.30)&(cen[:,1]<.93)&(cen[:,1]>.55)&(K=='hose')
        weg|=b&(cen[:,1]<.965)&(cen[:,1]>.5)&(np.abs(cen[:,0])<.3)
    weg|=(K=='weg')
    if rl['name']==M6:weg|=b&(l3!=np.bincount(l3[b]).argmax())&(cen[:,1]<1.15)&(np.abs(cen[:,0])>.5)&(cen[:,1]>1.03)&np.array(['Forearm' in q for q in bone])
    body=np.where(b&~weg)[0];hm=np.isin(rk['mat'],[rk['mn'].index('head')]);om=np.isin(rk['mat'],[rk['mn'].index('opacity')]) if 'opacity' in rk['mn'] else hm*0>1
    ck=rk['P'][rk['F']].mean(1);l3k=inseln(rk);kl=np.array([ (l3k==i).sum() for i in range(l3k.max()+1)])[l3k]
    if rk is not rl:
        hm&=~(ck[:,1]<1.455)
    if sp.get('haube'):hm&=~(ck[:,2]<-.135)
    hm&=~((kl<60)&(ck[:,1]<1.58)&(not mann))
    col,nor,M=male(rl,K,sp,mann,P0)
    kopfv=np.zeros(len(rk['P']),bool);kopfv[np.unique(rk['F'][hm|om])]=True
    X=Extra(nm);rr=dict(r2)
    if sp.get('tuch') and mann:halstuch(X,rk if rk is rl else dict(rl,P=np.concatenate([rl['P'],rk['P']]),I=np.concatenate([rl['I'],rk['I']]),W=np.concatenate([rl['W'],rk['W']])),np.concatenate([np.zeros(len(rl['P']),bool),kopfv]) if rk is not rl else kopfv,sp['tuch'],True,.11)
    if sp.get('hut'):h=sp['hut'];hut(X,rk,kopfv,h[0],h[1],h[2] if len(h)>2 else None,'#15120f')
    if sp.get('haube'):haube(X,rk,kopfv,sp['haube'])
    if rl['name']==Mhd:
        for sd in 'LR':
            zylinder(X,r2,vk=='rock',r2['bp'][nm.index(sd+'_Forearm')],r2['bp'][nm.index(sd+'_Hand')],.66,.93,sp.get('aufschlag',sp['rock']),.010,.010)
        m=(vk=='rock')&(r2['P'][:,2]>.02)&(np.abs(r2['P'][:,0])<.14)
        Q=r2['P'][m];Nn=r2['N'][m];pts=[];nn=[]
        for sg in(-1,1):
            for yy in np.arange(.93,1.33,.066):
                t=np.where((np.abs(Q[:,1]-yy)<.05)&(Q[:,0]*sg>.02))[0]
                if len(t)<3:continue
                xx=np.min(Q[t,0]*sg)+.022;xx=.052+.02*abs(yy-1.1);dd=np.hypot(Q[t,0]-sg*xx,(Q[t,1]-yy));o=np.argsort(dd)[:3];w=1/(dd[o]+1e-3);w/=w.sum();p=(Q[t[o]]*w[:,None]).sum(0);p[0]=sg*xx;p[1]=yy;pts.append(p+np.array([0,0,.003]));nn.append((Nn[t[o]]*w[:,None]).sum(0))
        knoepfe(X,r2,pts,nn,sp.get('knopf','#888070'),.0095)
    if mann:   # Schuhschnallen
        t=vk=='schuh'
    if not mann:rockfrau(X,r2,sp['rockf'],sp.get('schuerze'))
    # zusammenfuehren
    bl=json.load(open(f'/home/claude/bau/skel_{"m" if mann else "f"}.json'))['bones'];ix={b['n']:i for i,b in enumerate(bl)}
    def rb(nm_):return np.array([ix[q] if q in ix else ix['Head'] for q in nm_])
    parts=[]
    def teil(r,F,art,morph=False):
        v,inv=np.unique(r['F'][F],return_inverse=True);inv=inv.reshape(-1,3);ey=0
        d=dict(art=art,P=r['P'][v],N=r['N'][v],U=r['U'][v],I=rb(r['bones'])[r['I'][v]],W=r['W'][v],F=inv)
        if morph:d['M']={k:sum(r['mo'][q][v] for q in q_ if q in r['mo'])*(1 if len(q_)>1 or k not in() else 1) for k,q_ in MERGE.items()}
        parts.append(d)
    teil(r2,body,'leib');teil(rk,np.where(hm)[0],'kopf',True)
    if sp.get('haube'):om&=~((ck[:,2]<-.035)|(ck[:,1]>1.655))
    if om.any():teil(rk,np.where(om)[0],'haar',True)
    if X.n:
        e=X.fertig();parts.append(dict(art='stoff',P=e['P'],N=e['N'],U=e['U'],C=e['C'],I=rb(nm)[e['I']],W=e['W'],F=e['F']))
    au=[(rk['bp'][nm.index(k)]).tolist() for k in('LEye','REye')]
    schreib(name,parts,dict(mann=mann,breit=sp.get('breit',1),augen=au))
    q=[cv2.IMWRITE_JPEG_QUALITY,84]
    cv2.imwrite(OUT+name+'_leib.jpg',col,q);h=cv2.imread(f'png/{rk["name"]}_head_color.png')
    if sp.get('dreck',0)>.6:pass
    cv2.imwrite(OUT+name+'_kopf.jpg',h,q)
    nf=OUT+'n_'+rl['name']+'.jpg';cv2.imwrite(nf,nor,[1,86]);nk=OUT+'nk_'+name+'.jpg';cv2.imwrite(nk,cv2.resize(cv2.imread(f'png/{rk["name"]}_head_normal.png'),(512,512),interpolation=3),[1,86])
    if om.any():cv2.imwrite(OUT+name+'_haar.png',cv2.resize(cv2.imread(f'png/{rk["name"]}_opacity_color.png',-1),(512,512),interpolation=3)) 
    print(name,[(p['art'],len(p['P']),len(p['F'])) for p in parts],flush=True);return rl['name'],bool(om.any())
def schreib(name,parts,info):
    B=bytearray();H=dict(info,teile=[])
    def pack(a):
        while len(B)%4:B.append(0)
        o=len(B);B.extend(a.tobytes());return[o,int(a.size),a.dtype.str]
    for p in parts:
        # vier Gewichte, normiert auf 255
        w=np.round(p['W']/np.maximum(p['W'].sum(1,keepdims=True),1e-9)*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1)
        t=dict(art=p['art'],n=len(p['P']),pos=pack(np.round(p['P']*10000).astype('<i2')) if np.abs(p['P']).max()<3.2 else 0,nor=pack(np.round(p['N']*127).clip(-127,127).astype('i1')),uv=pack(np.round((p['U']%1.0000001 if p['art']!='stoff' else p['U'])*(16384 if p['art']!='stoff' else 4096)).clip(-32767,32767).astype('<i2')),ji=pack(p['I'].astype('u1')),jw=pack(w.astype('u1')),idx=pack(p['F'].astype('<u2').ravel()))
        if 'C' in p:t['col']=pack(np.round((p['C']**(1/2.2)).clip(0,1)*255).astype('u1'))
        if 'M' in p:
            t['mo']={}
            for k,m in p['M'].items():
                nz=np.where(np.abs(m).max(1)>1e-4)[0]
                if len(nz):t['mo'][k]=[pack(nz.astype('<u2')),pack(np.round(m[nz]*200000).clip(-32767,32767).astype('<i2'))]
        H['teile'].append(t)
    j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(OUT+name+'.bin','wb').write(struct.pack('<I',len(j))+j+B)
if __name__=='__main__':
    # Skelette
    for g,n in(('m','Male_Adult_05'),('f','Female_Adult_07')):
        d=json.load(open(f'roh/{n}.json'));N=d['nodes'];keep=[i for i,x in enumerate(N) if x['t']=='Bone' and (x['p']<0 or not('Bip01_Head' in N[x['p']]['n'] or 'MJaw' in N[x['p']]['n']) or x['n'] in('Bip01_REye','Bip01_LEye'))]
        json.dump(dict(bones=[dict(n=N[i]['n'].replace('Bip01_','').replace('Bip01','Root'),p=keep.index(N[i]['p']) if N[i]['p'] in keep else -1,m=N[i]['m'],w=N[i]['w']) for i in keep]),open(f'skel_{g}.json','w'))
    w=sys.argv[1:] or list(CAST);info={}
    pf=OUT+'leute.json'
    if os.path.exists(pf):info=json.load(open(pf))
    for k in w:l,h=bau(k,CAST[k]);info[k]=dict(n=l,haar=h)
    json.dump(info,open(pf,'w'))
