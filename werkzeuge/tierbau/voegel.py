from tierbau import *
rgb=lambda *v:np.array(v)/255.
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mx=lambda a,b,t:np.asarray(a)*(1-np.asarray(t)[...,None])+np.asarray(b)*np.asarray(t)[...,None]
OUT=Lager();B={}
def vogel(n,l,span,F,auf=.45,rund=1.,kopf=1.,hals=0.,bein=.20,schnabel=(.16,.035,0),schwanz=(.42,.10,0.),fl='rund',eule=0,ohr=0,haube=None,maske=None,kfn=None,schw=None,flq=None,flu=None,auge=(.02,.015,.01),beinf=rgb(150,120,70),schnf=rgb(60,54,50),ziel=900,finger=0):
    """l Rumpflaenge ohne Schwanz und Schnabel. Rechnet im Flug (waagrecht), Grundform ist das Sitzen."""
    ru,ba,ko,fg=[np.array(x) for x in F];t=Tier();bw,bh=l*.205*rund,l*.22*rund;hz=l*.36
    t.bein('hals','w',(0,l*.06,l*.26));kr=l*.125*kopf;H0=R(0,l*.10,l*.36)+R(0,.25,1)*hals*l;t.bein('kopf','hals',H0-R(0,0,kr*.4))
    t.ell((0,0,0),(bw,bh,l*.40),'w',(.0,0,0),bh*.3);t.ell((0,-bh*.10,l*.12),(bw*.98,bh*.95,l*.26),'w',k=bh*.3);t.ell((0,bh*.12,-l*.26),(bw*.55,bh*.50,l*.24),'w',k=bh*.3)
    if hals:t.kap((0,l*.06,l*.24),H0-R(0,0,kr*.3),l*.085,l*.05,'hals',l*.05)
    else:t.kap((0,l*.04,l*.20),H0,l*.15*min(1,rund),kr*.85,'hals',l*.06)
    t.ell(H0,(kr*(1.12 if eule else .9),kr*(1.1 if eule else .95),kr*(.95 if eule else 1.15)),'kopf',k=kr*.4)
    t.netz(l/46,ziel,None)
    P,N=t.P,t.N;Q=np.tile(ru,(len(P),1));Q=mx(Q,ba,st(.10,-.35,N[:,1]+.25*(rau(P,20/l)-.5)-.5*st(.05,-.2,P[:,1]/bh)));hk=st(H0[2]-kr*1.35,H0[2]-kr*.7,P[:,2]) if not hals else st(l*.33,l*.45,P[:,2]);Q=mx(Q,ko,hk)
    if maske:Q=maske(P,N,Q,(P-H0)/kr,l,hk)
    Q=Q*(.86+.28*rau(P*[1,1,.5]+3,26/l))[:,None];t.Q=np.clip(Q,0,1)
    if eule:t.auge(H0+R(kr*.40,kr*.14,kr*.80),kr*.27,iris=auge,a=5,n=9)
    else:t.auge(H0+R(kr*.76,kr*.18,kr*.42),kr*.17,iris=None if auge[0]<.1 else auge)
    sl,sr,sh=schnabel;s0=H0+R(0,-kr*.12,kr*(.80 if eule else .95));rohr(t,[s0,s0+R(0,-sh*sl*l*.25,sl*l*.5),s0+R(0,-sh*sl*l,sl*l)],[sr*l,sr*l*.72,sr*l*.10],schnf,'kopf',6,1.15)
    if ohr:
        for v in(1,-1):rohr(t,[H0+R(v*kr*.6,kr*.75,kr*.2),H0+R(v*kr*.85,kr*1.35,kr*.1),H0+R(v*kr*1.0,kr*1.9,-.1*kr)],[kr*.22,kr*.17,kr*.03],ko*.7,'kopf',5)
    if haube:
        for i in range(5):a=.35+i*.28;d=R(0,np.sin(a+.6),np.cos(a+.6));rohr(t,[H0+d*kr*.8,H0+d*kr*1.7,H0+d*kr*2.5],[kr*.16,kr*.18,kr*.05],[haube[0],haube[0],haube[1]],'kopf',4)
    nK=len(t.P)
    # Schwanz: Gitter 7 breit, 4 lang; offen und geschlossen
    al,ab,gabel=schwanz;u=np.linspace(-1,1,9);v=np.linspace(0,1,6);U,V=np.meshgrid(u,v,indexing='ij');le=al*l*(1-(gabel*-1 if gabel<0 else 0)*np.abs(U)-(gabel if gabel>0 else 0)*(1-np.abs(U)));T=np.stack([U*l*(.035+ab*1.9*V),l*.03+.0*U-.05*l*V+.012*l*(1-U*U),-l*.40-le*V],-1);Tz=T*R(.42,1,1)+np.stack([U*0,-.02*l*np.abs(U)*V,U*0],-1)
    sq=np.tile(fg,(9,6,1));sq=schw(U,V,sq) if schw else sq;sq=sq*(.80+.2*np.cos(U*12))[...,None];oS=len(t.P);flaeche(t,T,sq,'w',np.clip(sq*1.15+.05,0,1),l*.004)
    # Fluegel
    nu,nv=13,6;a=np.linspace(0,1,nu);b=np.linspace(0,1,nv);A,V=np.meshgrid(a,b,indexing='ij');hs=span/2-bw*.7;ch={'rund':.34,'breit':.40,'spitz':.27,'lang':.32}[fl]*span/2*1.05;vor=np.where(A<.42,.10*A,.042-.32*(A-.42)**1.6*(1.9 if fl=='spitz' else 1.))*span/2
    tief=ch*np.where(A<.5,1,1-(A-.5)**(1.6 if fl!='breit' else 2.6)*(2.6 if fl=='spitz' else 2.0 if fl!='breit' else 1.6))
    if finger:tief=tief*np.where(A>.72,1-.20*(np.arange(nu)%2)[:,None],1.)
    fq=np.tile(fg,(nu,nv,1));fq=mx(fq,ru,st(.55,.15,V)*st(.85,.45,A));qo=flq(A,V,fq) if flq else mx(fq,fq*.55,st(.72,.95,A));qu=np.tile(ba*.9+.05,(nu,nv,1));qu=flu(A,V,qu) if flu else mx(qu,fg*.8,st(.5,.95,V));qo=qo*(.88+.16*np.cos(A*nu*3.1))[...,None]
    W={}
    for v in(1,-1):
        G={}
        for k,(d1,d2,z0) in dict(f0=(.75,.35,.0),f1=(-.45,-.75,.02),gleit=(.13,.22,0)).items():
            y=hs*(np.minimum(A,.45)*np.sin(d1)+np.maximum(0,A-.45)*np.sin(d2));x=hs*(np.minimum(A,.45)*np.cos(d1)+np.maximum(0,A-.45)*np.cos(d2));G[k]=np.stack([v*(bw*.62+x),bh*.42+y-.10*V*tief,l*.17+vor-V*tief+z0*l],-1)
        z=l*.24-A*l*.86-V*l*.14*(1-A);th=.45+(1-V)*1.50*(1-.62*A);r=(1-.62*st(.35,1.,A));G['sitz']=np.stack([v*np.sin(th)*bw*1.09*r,np.cos(th)*bh*1.09*r+bh*.06,z],-1);W[v]=(len(t.P),G);flaeche(t,G['gleit'],qo,'w',qu,l*.003)
    # Beine
    be=bein*l;oB=len(t.P)
    for v in(1,-1):
        p=R(v*bw*.45,-bh*.75,-l*.02);rohr(t,[p,p+R(0,-be*.35,-l*.03),p+R(0,-be,.0)],[l*.045,l*.020,l*.013],[ba,beinf,beinf],'w',5);q=p+R(0,-be,0)
        for w in(-.45,0,.45,np.pi):rohr(t,[q,q+R(np.sin(w)*l*.09,-l*.008,np.cos(w)*l*.09)],[l*.013,l*.005],beinf,'w',4)
    # Haltungen
    O=t.P.copy();fuss=bh*.75+be+l*.008
    def fertig_(w,k,hr,flug,hx=0.):
        d=t.pose({'hals':(hr*.5-hx,0,0),'kopf':(hr*.5+hx,0,0)});X=O+d;s2=9*6
        if not flug:X[oS:oS+2*s2]=np.vstack([Tz.reshape(-1,3)]*2)+(O[oS:oS+2*s2]-np.vstack([T.reshape(-1,3)]*2))
        for v in(1,-1):
            o,G=W[v];g=G[k].reshape(-1,3);m=len(g);off=O[o:o+2*m]-np.vstack([G['gleit'].reshape(-1,3)]*2);
            if k=='sitz':e=nrm(np.c_[g[:,0]/bw**2,(g[:,1]-bh*.06)/bh**2,g[:,2]*0])*l*.006;off=np.vstack([e,-e*.2])
            X[o:o+2*m]=np.vstack([g]*2)+off
        Mr=dreh(-w,0,0);hip=R(0,-bh*.5,0);Y=(X-hip)@Mr.T+hip
        if flug:
            Y[oB:]=O[oB:];Y[oB:,1]=-bh*.72-(-bh*.72-O[oB:,1])*.12;Y[oB:,2]-=(-bh*.75-O[oB:,1])*(1.0 if bein>.5 else .7)
        else:Y[oB:]=O[oB:]
        Y[:,1]+=fuss;return Y
    base=fertig_(auf,'sitz',auf*(1.0),0,hals and .9);t.P=base;p={}
    for k in('f0','f1','gleit'):p[k]=fertig_(.04,k,0,1,hals and .0)-base
    if hals:
        for k in('f0','f1','gleit'):
            t.P=O;X=t.pose({'hals':(-1.5,0,0,0,0,-l*.05),'kopf':(1.5,0,0)});t.P=base;M_=nK;p[k][:M_]=(O+X)[:M_]+R(0,fuss,0)-base[:M_]
    p['friss']=(fertig_(max(auf-.62,-.28),'sitz',max(auf-.62,-.28)-.38,0) if not hals or hals<.3 else fertig_(auf-.45,'sitz',auf-.2,0,.35))-base;p['liegt']=p['gleit']*.0+(fertig_(.1,'sitz',.6,0)-base)
    # Normalen der Grundhaltung neu
    t.N=t.N*1.;D=np.zeros_like(base);q=np.cross(base[t.F[:,1]]-base[t.F[:,0]],base[t.F[:,2]]-base[t.F[:,0]]);[np.add.at(D,t.F[:,i],q) for i in range(3)];t.N=np.where(np.linalg.norm(D,axis=1,keepdims=True)>1e-12,nrm(D),t.N)
    OUT.tier(n,t,p,feder=1,mitte=float(fuss));B[n]=(t,p)
def bin(c,f,s=.0,m=.5):return lambda A,V,q:mx(q,c,(np.sin((V if f>0 else A)*abs(f)+s)>1-2*m)*1.)
def kombi(*fs):
    def g(A,V,q):
        for f in fs:q=f(A,V,q)
        return q
    return g
feld=lambda c,a0,a1,v0,v1:(lambda A,V,q:mx(q,c,((A>=a0)&(A<=a1)&(V>=v0)&(V<=v1))*1.))
strei=lambda c,f,am=.8,un=1:(lambda P,N,Q,k,l,h:mx(Q,c,(np.sin(P[:,2]/l*f+rau(P,18/l)*2)>.35)*am*((N[:,1]<.15) if un else 1)*(1-h)))
W_=rgb(236,232,224);S_=rgb(24,22,24)
# Huehnervoegel, Schnepfe
def auer(P,N,Q,k,l,h):
    Q=mx(Q,rgb(28,70,62),st(l*.24,l*.32,P[:,2])*st(0,-.4,N[:,1])*(1-h));Q=mx(Q,rgb(190,40,30),((np.hypot(k[:,1]-.52,k[:,2]-.35)<.40)&(np.abs(k[:,0])>.40))*1.);return Q
vogel('auerhahn',.52,.92,(rgb(46,42,42),rgb(32,32,36),rgb(38,38,44),rgb(84,56,36)),auf=.55,rund=1.12,kopf=.92,hals=.12,bein=.24,schnabel=(.10,.032,.5),schwanz=(.62,.22,0),schw=lambda U,V,q:mx(q*0+S_,W_,(rau(np.c_[U.ravel(),V.ravel(),V.ravel()*0],3).reshape(U.shape)>.78)*.8),maske=auer,schnf=rgb(214,204,170),beinf=rgb(110,96,80))
vogel('haselhuhn',.27,.50,(rgb(132,110,88),rgb(196,178,150),rgb(120,98,78),rgb(126,96,70)),auf=.4,rund=1.15,bein=.20,schnabel=(.08,.028,.4),schwanz=(.38,.18,0),schw=lambda U,V,q:mx(rgb(140,130,118)*np.ones_like(q),S_,(np.abs(V-.8)<.1)*1.),maske=strei(rgb(84,56,38),70,.8),flq=bin(rgb(80,58,40),24,0,.35))
vogel('schnepfe',.26,.58,(rgb(122,84,52),rgb(196,166,126),rgb(150,116,80),rgb(116,76,46)),auf=.2,rund=1.12,kopf=1.15,bein=.18,schnabel=(.30,.022,.22),schwanz=(.24,.16,0),maske=lambda P,N,Q,k,l,h:mx(strei(rgb(70,46,30),80,.7,0)(P,N,Q,k,l,h),rgb(60,40,28),(np.sin(k[:,2]*5)>.55)*(k[:,1]>.4)*.8),flq=bin(rgb(62,42,28),26,0,.4),schnf=rgb(170,130,110))
# Tauben, Haeher, Rabe
tau=lambda gr:(lambda P,N,Q,k,l,h:mx(Q,rgb(150,112,124),st(l*.10,l*.24,P[:,2])*st(.3,-.3,N[:,1])*(1-h)*.8))
vogel('ringeltaube',.30,.76,(rgb(128,134,146),rgb(176,164,170),rgb(120,130,146),rgb(116,122,134)),auf=.35,rund=1.05,kopf=.82,bein=.13,schnabel=(.07,.022,.3),schwanz=(.48,.15,0),schw=lambda U,V,q:mx(q,S_*2,(V>.7)*1.),maske=lambda P,N,Q,k,l,h:mx(tau(0)(P,N,Q,k,l,h),W_,((np.abs(P[:,2]/l-.27)<.05)&(np.abs(P[:,0])>l*.075)&(P[:,1]>0))*1.),flq=kombi(feld(W_,.40,.58,.0,.45),feld(S_*2.5,.72,1,0,1)),schnf=rgb(214,150,80),auge=(.75,.7,.3),beinf=rgb(190,80,80))
vogel('hohltaube',.25,.66,(rgb(112,124,142),rgb(140,146,160),rgb(100,114,136),rgb(116,126,144)),auf=.35,rund=1.05,kopf=.85,bein=.13,schnabel=(.07,.022,.3),schwanz=(.42,.14,0),schw=lambda U,V,q:mx(q,S_*2,(V>.7)*1.),maske=lambda P,N,Q,k,l,h:mx(tau(0)(P,N,Q,k,l,h),rgb(50,120,96),((np.abs(P[:,2]/l-.27)<.05)&(P[:,1]>-l*.02))*.8),flq=feld(S_*2,.72,1,0,1),schnf=rgb(210,170,100),beinf=rgb(190,80,80))
vogel('haeher',.22,.54,(rgb(170,130,112),rgb(190,152,134),rgb(176,142,124),rgb(44,40,42)),auf=.4,kopf=1.1,bein=.20,schnabel=(.13,.036,.15),schwanz=(.60,.11,0),schw=lambda U,V,q:q*0+S_,maske=lambda P,N,Q,k,l,h:mx(mx(Q,W_,(P[:,2]<-l*.33)*1.),S_,((k[:,1]<-.15)&(k[:,1]>-.7)&(k[:,2]>.1)&(np.abs(k[:,0])>.35))*1.),flq=kombi(feld(rgb(70,130,200),.38,.60,0,.35),feld(W_,.38,.55,.55,1)))
vogel('rabe',.36,1.20,(rgb(26,26,32),)*4,auf=.35,kopf=1.1,bein=.20,schnabel=(.20,.050,.22),schwanz=(.60,.12,-.25),finger=1,fl='breit',schnf=S_,beinf=S_)
# Greife
gr=dict(auf=.95,kopf=.92,schnabel=(.085,.034,1.4),beinf=rgb(214,180,70),schnf=rgb(70,70,76),auge=(.80,.60,.10))
band=lambda c,m:(lambda U,V,q:mx(q,c,(np.sin(V*m)>.3)*.8))
vogel('habicht',.40,1.10,(rgb(98,98,104),rgb(214,210,204),rgb(74,76,84),rgb(92,90,94)),schwanz=(.62,.11,0),bein=.26,maske=lambda P,N,Q,k,l,h:mx(strei(rgb(110,104,100),95,.7)(P,N,Q,k,l,h),W_,((np.abs(k[:,1]-.52)<.16)&(np.abs(k[:,0])>.3))*1.),schw=band(rgb(56,54,58),19),flu=bin(rgb(120,114,108),22,0,.4),fl='breit',**gr)
vogel('sperber',.25,.68,(rgb(104,112,126),rgb(220,204,186),rgb(96,104,118),rgb(98,104,116)),schwanz=(.72,.11,0),bein=.34,maske=strei(rgb(176,104,66),95,.8),schw=band(rgb(60,60,68),19),flu=bin(rgb(140,120,104),22,0,.4),fl='breit',**gr)
vogel('bussard',.38,1.22,(rgb(98,72,50),rgb(170,144,112),rgb(92,68,48),rgb(88,64,44)),schwanz=(.46,.18,0),bein=.18,rund=1.08,maske=strei(rgb(86,60,42),60,.75),schw=band(rgb(64,48,36),30),flu=kombi(lambda A,V,q:mx(q,W_*.85,((A>.55)&(V>.25)&(V<.8))*1.),feld(S_*1.6,.85,1,0,1),feld(S_*1.8,0,1,.92,1)),fl='breit',finger=1,**gr)
vogel('rotmilan',.40,1.60,(rgb(132,76,44),rgb(164,88,48),rgb(204,196,184),rgb(100,66,44)),schwanz=(.74,.13,.42),bein=.16,maske=strei(rgb(70,42,28),50,.5),schw=lambda U,V,q:q*0+rgb(182,92,46),flq=kombi(feld(S_*1.6,.74,1,0,1),feld(rgb(168,128,92),.1,.7,.15,.45)),flu=kombi(feld(rgb(150,86,50),0,.55,0,.5),feld(W_*.92,.55,.78,.1,.9),feld(S_*1.4,.80,1,0,1),feld(rgb(64,46,38),0,.54,.55,1)),fl='lang',finger=1,**gr)
vogel('schwarzmilan',.37,1.45,(rgb(82,62,48),rgb(98,72,54),rgb(140,126,112),rgb(74,56,44)),schwanz=(.62,.14,.16),bein=.16,maske=strei(rgb(52,38,30),50,.5),flq=feld(S_*1.8,.76,1,0,1),fl='lang',finger=1,**gr)
# Eulen
eu=dict(eule=1,auf=1.15,kopf=1.55,schwanz=(.34,.14,0),bein=.10,fl='breit',beinf=rgb(150,130,100),schnabel=(.075,.030,1.6))
def gesicht(c,r,rand):
    def f(P,N,Q,k,l,h):d=np.hypot(np.abs(k[:,0])-.42,k[:,1]-.08);g=(k[:,2]>.25)*st(.72,.55,d);Q=mx(Q,rand,(k[:,2]>.15)*st(.95,.75,d));return mx(Q,c,g)
    return f
def euf(c,r,rand,un):
    g=gesicht(c,r,rand)
    def f(P,N,Q,k,l,h):f_=rau(P*[1.6,1.,.5]+5,60/l);Q=mx(Q,un,(f_>.62)*.75);return g(P,N,Q,k,l,h)
    return f
vogel('waldkauz',.30,.94,(rgb(116,84,56),rgb(190,164,130),rgb(120,90,62),rgb(104,76,52)),rund=1.18,maske=euf(rgb(176,152,122),1,rgb(74,54,38),rgb(64,44,30)),flq=bin(rgb(66,46,32),30,0,.4),flu=bin(rgb(110,84,60),24,0,.35),auge=(.02,.015,.01),schnf=rgb(190,176,120),**eu)
vogel('uhu',.50,1.62,(rgb(120,88,54),rgb(186,146,96),rgb(126,92,58),rgb(106,78,48)),rund=1.15,ohr=1,maske=euf(rgb(168,140,104),1,rgb(60,42,28),rgb(42,30,22)),flq=bin(rgb(52,38,28),30,0,.4),flu=bin(rgb(110,80,52),24,0,.35),auge=(.92,.45,.04),schnf=S_*1.5,finger=1,**eu)
vogel('steinkauz',.18,.56,(rgb(112,92,70),rgb(208,194,170),rgb(110,90,70),rgb(102,82,62)),rund=1.15,maske=euf(rgb(200,190,170),1,rgb(120,100,78),rgb(226,216,196)),flq=bin(rgb(210,196,170),26,0,.25),auge=(.92,.80,.16),schnf=rgb(196,186,120),**{**eu,'bein':.20,'schwanz':(.26,.13,0)})
def schl(P,N,Q,k,l,h):Q=mx(Q,rgb(150,150,156),(rau(P,60/l)>.66)*(N[:,1]>0)*.6);return gesicht(W_,1,rgb(176,130,80))(P,N,Q,k,l,h)
vogel('schleiereule',.27,.90,(rgb(208,160,96),rgb(240,232,216),rgb(212,170,110),rgb(212,166,104)),rund=.98,maske=schl,flq=bin(rgb(150,122,90),24,0,.3),flu=lambda A,V,q:q*0+W_,schnf=rgb(230,210,190),**{**eu,'bein':.26})
# Spechte, Kleinvoegel
rk=lambda c,v:(lambda k:((k[:,1]>.35)&(k[:,2]<v))*1.)
sp=dict(auf=1.2,kopf=1.15,bein=.12,schnf=rgb(90,90,96),beinf=rgb(100,100,104))
vogel('schwarzspecht',.31,.70,(rgb(28,27,31),)*4,schnabel=(.20,.034,0),schwanz=(.48,.10,-.5),maske=lambda P,N,Q,k,l,h:mx(Q,rgb(196,34,26),((k[:,1]>.42))*1.),auge=(.9,.88,.75),**{**sp,'schnf':rgb(216,206,180)})
vogel('buntspecht',.155,.37,(rgb(28,27,30),rgb(228,216,198),rgb(236,230,216),rgb(30,28,32)),schnabel=(.15,.034,0),schwanz=(.50,.10,-.5),maske=lambda P,N,Q,k,l,h:mx(mx(mx(Q,rgb(200,40,34),((P[:,2]<-l*.16)&(N[:,1]<.2))*1.),S_,((k[:,1]>.45)|((np.abs(k[:,1]+.45)<.18)&(k[:,2]<.8)))*h),rgb(200,40,34),((k[:,1]>.2)&(k[:,2]<-.5)&(k[:,2]>-1.0))*1.),flq=kombi(feld(W_,.05,.32,.0,.6),lambda A,V,q:mx(q,W_,(np.sin(V*24)>.5)*(A>.4)*.9)),**sp)
vogel('gruenspecht',.23,.51,(rgb(96,122,56),rgb(178,186,146),rgb(150,160,120),rgb(92,112,56)),schnabel=(.18,.032,0),schwanz=(.42,.10,-.5),maske=lambda P,N,Q,k,l,h:mx(mx(mx(Q,rgb(200,190,60),((P[:,2]<-l*.24)&(N[:,1]>.1))*1.),S_,((np.abs(k[:,1]-.05)<.38)&(k[:,2]>.05)&(np.abs(k[:,0])>.3))*1.),rgb(198,42,32),(k[:,1]>.45)*1.),auge=(.9,.88,.8),**sp)
vogel('wiedehopf',.19,.45,(rgb(214,150,110),rgb(226,180,146),rgb(216,152,110),S_*1.4),kopf=.85,bein=.13,schnabel=(.27,.020,.28),schwanz=(.52,.12,0),schw=lambda U,V,q:mx(q*0+S_,W_,(np.abs(V-.45)<.12)*1.),haube=(rgb(216,146,100),S_),flq=lambda A,V,q:mx(q*0+S_*1.3,W_,(np.sin(V*20+1)>.2)*1.),schnf=rgb(80,70,66))
vogel('neuntoeter',.115,.26,(rgb(150,84,56),rgb(234,208,200),rgb(142,152,172),rgb(118,76,56)),auf=.75,kopf=1.15,bein=.24,schnabel=(.12,.036,.5),schwanz=(.62,.10,0),schw=lambda U,V,q:mx(q*0+S_,W_,((np.abs(U)>.6)&(V<.5))*1.),maske=lambda P,N,Q,k,l,h:mx(Q,S_,((np.abs(k[:,1]-.15)<.25)&(k[:,2]>-.7)&(np.abs(k[:,0])>.3))*1.),schnf=S_)
vogel('eisvogel',.115,.25,(rgb(20,128,170),rgb(222,116,40),rgb(22,112,160),rgb(18,108,140)),auf=1.0,rund=1.1,kopf=1.55,bein=.09,schnabel=(.36,.036,0),schwanz=(.26,.10,0),maske=lambda P,N,Q,k,l,h:mx(mx(mx(Q,rgb(60,200,226),((np.abs(P[:,0])<l*.06)&(P[:,2]<l*.1)&(N[:,1]>.2))*1.),W_,((k[:,1]<-.35)&(k[:,2]>-.5))*h),rgb(222,116,40),((np.abs(k[:,1]+.05)<.22)&(np.abs(k[:,0])>.4))*1.),schnf=S_,beinf=rgb(210,70,40))
vogel('wasseramsel',.13,.28,(rgb(66,54,48),rgb(110,62,42),rgb(84,64,52),rgb(60,50,44)),auf=.55,rund=1.2,bein=.26,schnabel=(.11,.028,0),schwanz=(.30,.11,0),maske=lambda P,N,Q,k,l,h:mx(Q,W_,st(l*.06,l*.10,P[:,2])*st(.30,.05,N[:,1])*(k[:,1]<-.25)),schnf=S_*1.5)
vogel('gebirgsstelze',.105,.26,(rgb(118,124,132),rgb(222,204,60),rgb(120,126,136),rgb(50,48,50)),auf=.25,rund=.92,bein=.30,schnabel=(.12,.022,0),schwanz=(1.05,.07,0),schw=lambda U,V,q:mx(q*0+S_,W_,(np.abs(U)>.7)*1.),maske=lambda P,N,Q,k,l,h:mx(mx(Q,S_,((k[:,1]<-.35)&(P[:,2]>l*.22)&(N[:,1]<0))*1.),W_,(np.abs(k[:,1]-.55)<.12)*(np.abs(k[:,0])>.4)*1.))
vogel('reiher',.46,1.80,(rgb(140,148,160),rgb(214,214,214),rgb(232,232,232),rgb(118,126,140)),auf=.75,rund=.78,kopf=.62,hals=.62,bein=.95,schnabel=(.30,.026,0),schwanz=(.24,.12,0),maske=lambda P,N,Q,k,l,h:mx(Q,S_,((np.abs(k[:,1]-.45)<.28)&(k[:,2]<.7)&(k[:,2]>-1.3)&(np.abs(k[:,0])>.3))*1.),flq=lambda A,V,q:mx(q,S_*2,(((V>.55)|(A>.7)))*1.),fl='breit',finger=1,schnf=rgb(206,160,70),auge=(.9,.8,.2),beinf=rgb(120,110,90))
zeige(B,'/tmp/v.jpg',lambda p:['f0','gleit','f1','friss']);OUT.raus('/home/claude/spiel/fauna/voegel.json')
