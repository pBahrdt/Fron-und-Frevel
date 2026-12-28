from tierbau import *
rgb=lambda *v:np.array(v)/255.
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mx=lambda a,b,t:np.asarray(a)*(1-np.asarray(t)[...,None])+np.asarray(b)*np.asarray(t)[...,None]
OUT=Lager();B={};W_=rgb(236,232,224);S_=rgb(24,22,24)
def ringe(t,Z,Y,RX,RY,fn,b,n=12):
    """Leib aus Ringen: Z laengs, Y Mitte, halbe Breite/Hoehe; fn(s 0..1, phi) -> Farbe"""
    P,N,Q,F=[],[],[],[];m=len(Z)
    for i in range(m):
        for j in range(n):a=j/n*2*np.pi;P.append([np.cos(a)*RX[i],Y[i]+np.sin(a)*RY[i],Z[i]]);N.append([np.cos(a)/max(RX[i],1e-5),np.sin(a)/max(RY[i],1e-5),0]);Q.append(fn(i/(m-1),a))
    for i in range(m-1):
        for j in range(n):A,C=i*n+j,i*n+(j+1)%n;F+=[[A,A+n,C],[C,A+n,C+n]]
    P=np.array(P);N=nrm(np.array(N));F=np.array(F);w=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    if (w*N[F[:,0]]).sum()<0:F=F[:,::-1]
    t.dazu(P,F,N,np.clip(np.array(Q),0,1),b)
def ab(n,t,p,**x):OUT.tier(n,t,p,**x);B[n]=(t,p)
def welle(P,L,am,ph,k=1.3,kopf=.25):
    s=(P[:,2].max()-P[:,2])/L;D=np.zeros_like(P);D[:,0]=am*L*(kopf*.3+np.clip(s,0,1)**1.4)*np.sin(ph-s*k*np.pi);return D
rng=np.random.default_rng(3)
# ---- Fische: L Laenge, hoch halbe Hoehe/L, breit, Farben oben Seite Bauch, Muster
def fisch(n,L,hoch,breit,F,muster=None,rk=(.62,.34,.18,.17),dick=None,fett=0,fc=None,maul=.18,barteln=0,vorn=.36,fleck=None):
    t=leer(Tier());m=26;s=np.linspace(0,1,m);ky=np.interp(s,[0,.03,.10,.22,vorn,.60,.80,.90,1],[maul*.45,maul,.52,.82,1,.80,.36,.28,.30]);kx=np.interp(s,[0,.03,.10,.22,.40,.65,.85,1],[maul*.5,maul*1.1,.66,.92,1,.62,.22,.05])
    if dick is not None:ky=np.interp(s,*dick)
    Z=L*(.5-s*.86);Y=np.zeros(m)-L*hoch*.05*np.sin(s*np.pi);o,se,ba=F
    def fn(q,a):
        y=np.sin(a);c=mx(se,o,st(.25,.75,y));c=mx(c,ba,st(-.2,-.75,y));f=1+.10*np.sin(a*40)*np.sin(q*160)
        c=c*f
        if muster:c=muster(q,y,c,a)
        return c
    ringe(t,Z,Y,kx*L*breit,ky*L*hoch,fn,'w',16);fc=fc if fc is not None else se*.8;H=L*hoch;ry=lambda q:np.interp(q,s,ky)*H
    def flosse(q0,q1,h,oben=1,spitz=.5,zack=0,c=None):
        a=np.linspace(0,1,9);b=np.linspace(0,1,3);G=np.array([[[0,(oben*(ry(q0+(q1-q0)*u)*.92+v*h*L*np.interp(u,[0,spitz*.5,1],[.55,1,.45])*(1-zack*.35*(i%2)*v))),L*(.5-(q0+(q1-q0)*u+v*.05)*.86)] for v in b] for i,u in enumerate(a)]);flaeche(t,G,c if c is not None else fc,'w',d=L*.0015)
    r0,r1,rh,ra=rk;flosse(r1,r0,rh*.6 if 0 else hoch*rh*3.2,1,.3,fett==2 and 1 or 0);flosse(.68,.80,hoch*ra*3.0,-1,.3);flosse(.48,.56,hoch*.35,-1,.3)
    if fett==1:flosse(.79,.83,.022,1,.6)
    a=np.linspace(-1,1,11);b=np.linspace(0,1,4);sw=.16;G=np.array([[[0,u*L*(hoch*.30+v*(.09+hoch*.16)),-L*(.355+v*(sw*(.62+.38*abs(u))))] for v in b] for u in a]);flaeche(t,G,fc,'w',d=L*.0015)
    for v in(1,-1):
        G=np.array([[[v*(np.interp(.25,s,kx)*L*breit*.92+q*L*.045),-ry(.25)*.45-u*L*.022-q*L*.02,L*(.5-.235*.86)-q*L*.085-u*L*.01] for q in(0,.5,1)] for u in(-.6,0,.6)]);flaeche(t,G,fc,'w',d=L*.0012)
        if barteln:rohr(t,[[v*L*breit*.35,-ry(.02)*.5,L*.485],[v*L*breit*.6,-ry(.02)*1.6,L*.475]],[L*.004,L*.001],se,'w',4)
    q=.085;t.auge(R(np.interp(q,s,kx)*L*breit*.86,ry(q)*.32,L*(.5-q*.86)),L*max(.011,hoch*.075),'w',a=4,n=8,iris=(.70,.58,.25))
    P=t.P;p={f's{i}':welle(P,L,.085,i*np.pi/2) for i in range(4)};p['maul']=np.zeros_like(P);p['krumm']=np.c_[.22*L*(1-np.cos((P[:,2]/L)*2.2))*np.sign(1),np.zeros((len(P),2))];ab(n,t,p,nass=1)
def punkte(l):
    def f(q,y,c,a):
        for (q0,a0,r,co,ho) in l:
            d=np.hypot((q-q0)*7.5,(((a-a0+np.pi)%(2*np.pi))-np.pi));c=mx(c,ho,st(r*1.7,r*1.3,d)) if ho is not None else c;c=mx(c,co,st(r*1.1,r*.8,d))
        return c
    return f
fp=[]
for i in range(26):fp.append((rng.uniform(.10,.86),np.pi/2+rng.choice([-1,1])*rng.uniform(.25,1.45),rng.uniform(.10,.16),S_*1.4,rgb(190,180,140) if i%2 else None))
for i in range(12):fp.append((.20+i//2*.115,np.pi/2+(1 if i%2 else -1)*rng.uniform(1.35,1.75),.11,rgb(204,52,36),rgb(220,210,180)))
fisch('forelle',.30,.115,.062,(rgb(84,82,52),rgb(156,138,84),rgb(220,204,150)),punkte(fp),(.55,.40,.17,.16),fett=1,maul=.24,fc=rgb(140,120,78))
fisch('aesche',.34,.115,.058,(rgb(92,104,108),rgb(158,166,164),rgb(222,222,212)),lambda q,y,c,a:mx(c,rgb(96,104,110),(np.sin(a*26)>.5)*.35),(.56,.28,.38,.16),fett=1,maul=.17,fc=rgb(150,100,110))
fisch('elritze',.08,.095,.062,(rgb(104,100,64),rgb(178,168,116),rgb(230,224,200)),lambda q,y,c,a:mx(c,rgb(66,60,42),(np.sin(q*46)>.1)*(abs(y-.15)<.38)*.8),(.60,.46,.16,.15))
fisch('stichling',.065,.110,.058,(rgb(92,104,80),rgb(170,176,160),rgb(226,220,206)),lambda q,y,c,a:mx(c,rgb(196,60,44),st(.38,.10,q)*(y<-.2)*.7),(.70,.32,.13,.14),fett=2,dick=([0,.05,.2,.4,.6,.8,.9,1],[.12,.35,.85,1,.78,.22,.12,.16]))
fisch('karpfen',.48,.165,.095,(rgb(82,72,42),rgb(156,126,64),rgb(210,178,110)),lambda q,y,c,a:c*(1-.22*((np.sin(a*15+np.floor(q*34)%2*np.pi)>.55) or (np.sin(q*107)>.8))*(q>.2)),(.72,.36,.13,.13),maul=.22,barteln=1,fc=rgb(120,88,54))
fisch('schleie',.36,.145,.090,(rgb(60,72,40),rgb(112,116,54),rgb(184,164,84)),None,(.58,.44,.18,.16),maul=.24,barteln=1,fc=rgb(58,62,44),dick=([0,.04,.12,.25,.42,.62,.82,.92,1],[.12,.26,.55,.84,1,.88,.60,.52,.50]))
fisch('hecht',.62,.085,.056,(rgb(66,78,44),rgb(120,130,70),rgb(214,210,170)),lambda q,y,c,a:mx(c,rgb(198,196,130),((np.sin(q*62+np.sin(a*3)*2)>.45)&(np.sin(a*9)>-.2))*(y>-.55)*.75),(.80,.68,.32,.30),fc=rgb(150,110,60),dick=([0,.06,.14,.24,.36,.62,.80,.90,1],[.16,.30,.55,.88,1,.95,.62,.42,.42]))
fisch('groppe',.11,.090,.095,(rgb(96,80,58),rgb(136,114,82),rgb(206,192,166)),lambda q,y,c,a:mx(c,rgb(54,44,34),(np.sin(q*20+1)>.35)*(y>-.3)*.75),(.78,.32,.22,.24),dick=([0,.05,.12,.24,.45,.7,.88,1],[.30,.55,.90,1,.72,.42,.28,.30]),fc=rgb(150,130,100))
# ---- Krebse: Panzer, Schwanzringe, Scheren, acht Beine, Fuehler
def krebs(n,L,c,cu,schere):
    t=Tier()
    for v in('','_'):pass
    t.paar('sch','w',(L*.14,L*.10,L*.20));t.bein('sw','w',(0,L*.10,-L*.02));t.bein('sw2','sw',(0,L*.09,-L*.24));leer(t);nt=lambda q:lambda s,a:mx(c*(.82+.3*np.sin(a)),c*.55,(np.sin(s*q)>.86)*1.)
    s=np.linspace(0,1,12);ringe(t,L*(.36-s*.40),L*(.10+.012*np.sin(s*np.pi)),L*np.interp(s,[0,.12,.3,.7,1],[.012,.045,.085,.10,.085]),L*np.interp(s,[0,.12,.3,.7,1],[.010,.035,.070,.082,.072]),nt(6),'w',12)
    for i in range(6):q=np.linspace(0,1,4);z0=-L*(.04+i*.062);w=L*(.085-.006*i);ringe(t,z0-q*L*.072,np.full(4,L*.095),w*np.array([.86,1.04,1.04,.90]),w*.72*np.array([.86,1.04,1.04,.86]),lambda s,a:c*(.78+.35*np.sin(a))*(1-.25*(s>.8)),'sw' if i<3 else 'sw2',10)
    for k in(-2,-1,0,1,2):G=[[[L*(k*.042+u*.020+k*.022*v),L*(.085-.02*v),-L*(.41+v*.11*(1-.08*k*k))] for v in(0,.5,1)] for u in(-1,0,1)];flaeche(t,G,c*.85,'sw2',d=L*.003)
    for v in(1,-1):
        b='sch' if v>0 else 'sch_';A=[[v*L*.07,L*.07,L*.22],[v*L*.15,L*.075,L*.27],[v*L*.17,L*.10,L*.36]];rohr(t,A,[L*.016,L*.022,L*.026],c,b,6);e=R(v*L*.165,L*.10,L*.37);g=schere*L
        rohr(t,[e,e+R(v*.02,0,.30)*g,e+R(v*.03,0,.62)*g],[g*.09,g*.20,g*.15],[c,c,c],b,8,.55);rohr(t,[e+R(v*.09,0,.60)*g,e+R(v*.11,0,.85)*g,e+R(v*.03,0,1.12)*g],[g*.085,g*.065,g*.012],[c,c,cu],b,6);rohr(t,[e+R(-v*.06,0,.55)*g,e+R(-v*.10,0,.82)*g,e+R(-v*.01,0,1.06)*g],[g*.07,g*.052,g*.012],[c,cu,cu],b,6)
        for i in range(4):z=L*(.17-i*.055);rohr(t,[[v*L*.07,L*.07,z],[v*L*.15,L*.115,z+L*(.03-.025*i)],[v*L*.21,L*.004,z+L*(.05-.05*i)]],[L*.011,L*.009,L*.003],[c,c*.9,cu],'w',5)
        rohr(t,[[v*L*.02,L*.11,L*.34],[v*L*.08,L*.17,L*.50],[v*L*.20,L*.15,L*.72]],[L*.006,L*.003,L*.001],cu,'w',4)
    t.auge(R(L*.030,L*.128,L*.325),L*.014,'w',a=4,n=7);p={'droht':t.pose({'sch':(-.8,.25,0),'sch_':(-.8,-.25,0)}),'g0':t.pose({'sch':(-.1,.18,0),'sch_':(-.1,.05,0)}),'g1':t.pose({'sch':(-.1,-.05,0),'sch_':(-.1,-.18,0)}),'krumm':t.pose({'sw':(-.9,0,0),'sw2':(-1.3,0,0)})};ab(n,t,p,nass=1)
krebs('edelkrebs',.125,rgb(92,56,42),rgb(172,62,40),.30);krebs('steinkrebs',.080,rgb(134,118,92),rgb(206,190,156),.27)
# ---- Muscheln
def muschel(n,L,c,h):
    t=leer(Tier());m,k=12,14;G=[];q=[]
    for v in(1,-1):
        P,Q=[],[]
        for i in range(m):
            r=i/(m-1);Pz,Qz=[],[]
            for j in range(k+1):a=j/k*2*np.pi;x=np.cos(a)*r;y=np.sin(a)*r;Pz.append([L*.5*x*(1+.10*x),v*L*h*(1-r**2.4)*.5+L*h*.5,L*.29*y*(1-.18*x)]);Qz.append(mx(c*(.75+.3*np.sin(r*34)),rgb(196,176,140),st(.25,.05,np.hypot(x-.35,y+.35))))
            P.append(Pz);Q.append(Qz)
        flaeche(t,P,Q,'w',np.array(Q)*0+rgb(214,206,200))
    ab(n,t,{},nass=1)
muschel('bachmuschel',.065,rgb(74,62,44),.36);muschel('teichmuschel',.13,rgb(112,104,58),.34)
# ---- Schwanzlurche, Eidechsen, Schleiche, Natter
def lurch(n,L,ks,F,bein=.11,schw=.45,h=.055,hoch=0,fn=None,dick=1.):
    t=Tier();x0=L*.055*dick;zz=dict(v=L*.27,h=-L*.02)
    for q in('v','h'):t.paar(q,'w',(x0*.8,L*h*.9,zz[q]))
    leer(t);m=30;s=np.linspace(0,1,m);bx=np.interp(s,[0,.02,.07,.13,.18,.30,.45,1-schw*.95,1-schw*.6,1],[.25,.62,.95,.92,.68,.95,1,.62,.40,.03])*x0;by=np.interp(s,[0,.02,.08,.16,.30,.48,1-schw*.95,1-schw*.6,1],[.2,.42,.70,.66,.82,.85,.62,.42+hoch*1.0,.04])*x0;ringe(t,L*(.5-s),np.maximum(by*1.02,L*h*(1-s*.75)),bx,by,fn,'w',12);be=bein*L
    for q,vz in(('v',.45),('h',-.35)):
        for v in(1,-1):
            b=q if v>0 else q+'_';p=R(v*x0*.7,L*h*.9,zz[q]);e=p+R(v*be*.55,L*.01,vz*be*.35);f=R(p[0]+v*be*.80,L*.006,p[2]+vz*be*1.0);cc=fn(.45 if q=='v' else .5,1.2);rohr(t,[p,e,f],[L*.013*dick,L*.011*dick,L*.008*dick],cc,b,5)
            for w in(-.7,-.2,.3,.8):rohr(t,[f,f+R(v*np.cos(w),0,np.sin(w))*be*.26],[L*.0045,L*.0015],cc*.95,b,3)
    t.auge(R(x0*.68,L*h+x0*.42,L*.445),L*.011*dick**.5,'w',a=3,n=7);p={}
    for i in range(4):
        a=i*np.pi/2;d=t.pose({'v':(0,.55*np.sin(a),0),'v_':(0,.55*np.sin(a),0),'h':(0,-.55*np.sin(a),0),'h_':(0,-.55*np.sin(a),0)});p[f'g{i}']=d+welle(t.P,L,.075,a,1.6,.5)*(1 if 1 else 0)
    ab(n,t,p,nass=n in('feuersalamander','bergmolch','teichmolch'))
fl=[(rng.uniform(.05,.95),np.pi/2+rng.uniform(-1.3,1.3),rng.uniform(.22,.42)) for _ in range(22)]
def sal(s,a):
    c=rgb(26,25,28)
    for q,b,r in fl:c=mx(c,rgb(238,184,30),st(r*1.1,r*.9,np.hypot((s-q)*13,(a-b+np.pi)%(2*np.pi)-np.pi)))
    return c
lurch('feuersalamander',.17,0,0,fn=sal,dick=1.45,schw=.42)
lurch('bergmolch',.095,0,0,fn=lambda s,a:mx(mx(rgb(58,78,104),rgb(228,110,36),st(-.35,-.6,np.sin(a))),S_*1.5,(abs(np.sin(a)+.18)<.14)*(np.sin(s*90)>0)*.8),hoch=1,schw=.5,dick=1.15)
lurch('teichmolch',.09,0,0,fn=lambda s,a:mx(mx(rgb(128,108,66),rgb(224,152,70),st(-.35,-.65,np.sin(a))),S_*1.7,(np.sin(s*70+a*2)*np.sin(a*5)>.55)*.85),hoch=1,schw=.5,dick=1.0)
lurch('zauneidechse',.19,0,0,fn=lambda s,a:mx(mx(mx(rgb(136,110,72),rgb(96,128,58),(abs(np.sin(a)-.05)<.55)*.75),rgb(200,186,140),st(-.5,-.8,np.sin(a))),rgb(70,48,32),((np.sin(s*75)>.35)&(np.sin(a)>.55))*.8),bein=.11,schw=.58,dick=.92)
lurch('waldeidechse',.13,0,0,fn=lambda s,a:mx(mx(rgb(114,84,56),rgb(196,150,90),st(-.45,-.75,np.sin(a))),rgb(56,40,30),((abs(np.sin(a)-.55)<.16)|((np.sin(s*85)>.6)&(np.sin(a)>.2)))*.7),bein=.10,schw=.58,dick=.88)
def schlange(n,L,r,fn,kopf):
    t=leer(Tier());m=54;s=np.linspace(0,1,m);w=np.interp(s,[0,.008,.03,.05,.3,.75,1],[.35,.85*kopf,1.02*kopf,.80,1,.72,.10])*r;ringe(t,L*(.5-s),w*.92,w,w*.9,fn,'w',9);t.auge(R(r*.72*kopf,r*1.25,L*.5-L*.016),r*.17,'w',a=3,n=6);P=t.P.copy();sz=(L*.5-P[:,2])/L;p={}
    def lage(ph):
        q=np.linspace(0,1,240);w=.95*np.sin(q*5.2*np.pi/1.4-ph)*np.interp(q,[0,.08,1],[.35,1,1]);x=np.cumsum(np.sin(w))/240*L;z=-np.cumsum(np.cos(w))/240*L;x-=x.mean();z-=z.mean();X=np.interp(sz,q,x);Z=np.interp(sz,q,z);W=np.interp(sz,q,w);return np.c_[X+P[:,0]*np.cos(W),P[:,1],Z+P[:,0]*np.sin(W)]
    b=lage(0);p={f'g{i}':lage(i*np.pi/2)-b for i in range(4)};t.P=b;ab(n,t,p)
schlange('ringelnatter',.90,.0125,lambda s,a:mx(mx(rgb(96,104,92),rgb(206,204,190),st(-.5,-.75,np.sin(a))),rgb(232,206,80) if s<.043 else S_,1.*(.028<s<.043 and np.sin(a)>-.3) or 1.*(.043<=s<.056) or .7*(np.sin(s*260)>.72 and abs(np.sin(a))<.7)),1.25)
schlange('blindschleiche',.38,.0066,lambda s,a:rgb(150,112,74)*(.80+.3*np.sin(a))*(1-.5*(abs(np.cos(a))<.14 and np.sin(a)>0)),.95)
# ---- Froesche und Kroeten
def frosch(n,L,F,ba,fn=None,warz=0,lang=1.,rund=1.):
    t=Tier();h=L*.34;t.bein('kopf','w',(0,h*1.15,L*.16));w=L*.27*rund
    t.ell((0,h,-L*.04),(w,L*.21,L*.40),'w',(-.42,0,0),L*.05);t.ell((0,h*1.36,L*.30),(w*.92,L*.13,L*.22),'kopf',(.05,0,0),L*.06);t.ell((w*.55,h*1.36+L*.12,L*.32),(L*.055,)*3,'kopf',k=L*.02,sp=True)
    t.paar('v','w',(w*.8,h*1.0,L*.18));t.kap((w*.75,h*.95,L*.18),(w*1.2,h*.55,L*.10),L*.055,L*.045,'v',L*.03,sp=True);t.kap((w*1.2,h*.55,L*.10),(w*1.10,L*.03,L*.26),L*.042,L*.026,'v',L*.02,sp=True)
    for d in(-.4,.1,.6):t.kap((w*1.10,L*.022,L*.26),(w*1.10+np.sin(d)*L*.13,L*.014,L*.26+np.cos(d)*L*.13),L*.016,L*.010,'v',L*.01,sp=True)
    H=[R(w*.45,h*.62,-L*.34),R(w*1.45,h*.80,L*.04),R(w*1.10,L*.05,-L*.36*lang**.3),R(w*1.75,L*.02,-L*.02)];t.paar('h1','w',H[0]);t.paar('h2','h1',H[1]);t.paar('h3','h2',H[2])
    t.kap(H[0],H[1],L*.095,L*.070,'h1',L*.04,sp=True);t.kap(H[1],H[2],L*.066,L*.036,'h2',L*.02,sp=True);t.kap(H[2],H[3],L*.034,L*.020,'h3',L*.015,sp=True)
    for d in(-.3,.15,.6):t.kap(H[3],H[3]+R(np.sin(d)*L*.2,-L*.004,np.cos(d)*L*.2),L*.016,L*.009,'h3',L*.01,sp=True)
    def m(P,N):
        Q=mx(np.tile(F,(len(P),1)),ba,st(-.25,-.65,N[:,1]));Q=fn(P/L,N,Q) if fn else Q;return Q*(.80+.4*rau(P,(22 if warz else 9)/L))[:,None]
    t.netz(L/42,1500);t.male(m);t.auge(R(w*.70,h*1.36+L*.135,L*.345),L*.048,'kopf',iris=(.72,.52,.18));a=R(1,0,0)
    s={'w':(.10,0,0),'v':(1.1,0,0),'v_':(1.1,0,0)}
    for u,v in(('',1),('_',-1)):s['h1'+u]=(1.7,v*1.35,0);s['h2'+u]=(0,-v*2.0,0);s['h3'+u]=(0,v*2.1,0)
    ab(n,t,{'sprung':t.pose(s),'atmet':t.pose({'kopf':(-.12,0,0)})},nass=1)
fk=lambda c,sch,am:(lambda P,N,Q:mx(Q,c,(rau(P+4,5.5)>sch)*(N[:,1]>-.2)*am))
frosch('grasfrosch',.080,rgb(136,104,62),rgb(214,202,166),lambda P,N,Q:mx(fk(rgb(66,46,30),.68,.8)(P,N,Q),rgb(56,38,26),((np.abs(P[:,1]-.47)<.05)&(P[:,2]>.10)&(np.abs(P[:,0])>.16))*.9))
frosch('erdkroete',.100,rgb(116,92,64),rgb(196,182,152),fk(rgb(78,58,40),.62,.5),1,rund=1.25);frosch('laubfrosch',.045,rgb(92,136,52),rgb(230,230,206),lambda P,N,Q:mx(Q,rgb(70,54,40),((np.abs(P[:,1]-.30)<.025)&(np.abs(P[:,0])>.18))*.9),rund=.95)
frosch('unke',.045,rgb(112,104,80),rgb(236,196,40),lambda P,N,Q:mx(Q,rgb(40,50,66),(rau(P+2,8)>.6)*(N[:,1]<-.1)*.9),1,rund=1.1)
# ---- Kerbtiere und Fledermaus
def sechs(t,L,h,c,sp=.42):
    for v in(1,-1):
        for i,(z,d) in enumerate(((.16,.28),(0,.0),(-.14,-.30))):rohr(t,[[v*L*.12,h,z*L],[v*L*(sp*.72),h*1.5,(z+d*.5)*L],[v*L*sp,L*.004,(z+d)*L]],[L*.022,L*.018,L*.007],c,'w',4)
def kaefer(n,L,co,cd,zange=0,rund=1.,fuehler=1):
    t=leer(Tier());h=L*.16*rund;s=np.linspace(0,1,14);r=np.interp(s,[0,.05,.16,.20,.34,.38,.5,.8,1],[.25,.62,.66,.52,.86,.80,1,.86,.10]);ringe(t,L*(.42-s*.92),np.full(14,h),r*L*.23*rund,r*L*.16*rund,lambda q,a:(cd if q<.36 else co)*(.7+.45*np.sin(a))*(1-.5*(q>.38 and abs(np.cos(a))<.13 and np.sin(a)>0)),'w',12);sechs(t,L,h,cd)
    for v in(1,-1):
        if zange:rohr(t,[[v*L*.07,h,L*.40],[v*L*.20,h*1.05,L*.55],[v*L*.17,h*1.1,L*.74],[v*L*.05,h*1.1,L*.84]],[L*.035,L*.030,L*.024,L*.008],rgb(110,40,26),'w',5);rohr(t,[[v*L*.17,h*1.1,L*.68],[v*L*.08,h*1.1,L*.68]],[L*.018,L*.005],rgb(110,40,26),'w',4)
        if fuehler:rohr(t,[[v*L*.09,h,L*.38],[v*L*.20,h*1.3,L*.48],[v*L*.26,h*1.4,L*.50]],[L*.008,L*.008,L*.022],cd,'w',4)
    o=len(t.P)
    for v in(1,-1):G=np.array([[[v*L*(.05+u*.75),h*1.7,L*(.08-w*.34*(1-.4*u)+.1*u)] for w in(0,.5,1)] for u in(0,.5,1)]);flaeche(t,G,rgb(176,156,120),'w')
    P=t.P.copy();b=P.copy();b[o:]=R(0,h,-L*.1);t.P=b;up=P.copy();up[o:,1]+=np.abs(P[o:,0])*.8;dn=P.copy();dn[o:,1]-=np.abs(P[o:,0])*.5;ab(n,t,{'f0':up-b,'f1':dn-b})
kaefer('hirschkaefer',.045,rgb(96,42,28),rgb(34,26,24),1);kaefer('maikaefer',.027,rgb(158,86,42),rgb(50,38,34),0,1.15);kaefer('mistkaefer',.019,rgb(34,38,66),rgb(30,30,48),0,1.3)
def falter(n,L,vo,hi,c,leib=S_*1.6,lang=1.,k=.0):
    t=leer(Tier());rohr(t,[[0,L*.10,L*.30],[0,L*.10,L*.22],[0,L*.10,0],[0,L*.10,-L*.34*lang]],[L*.02,L*.05,L*.055,L*.018],leib,'w',6)
    for v in(1,-1):rohr(t,[[v*L*.02,L*.12,L*.30],[v*L*.16,L*.20,L*.52]],[L*.007,L*.010],leib,'w',3)
    G=[];o=len(t.P);u=np.linspace(0,1,9);w=np.linspace(0,1,8);U,V=np.meshgrid(u,w,indexing='ij')
    for v in(1,-1):
        for (S,z0,z1,a0,a1,q) in((vo,.22,-.02,.34,-.10,1.),(hi,.0,-.22,-.02,-.55,.80)):
            zi=z0+(z1-z0)*V;zo=a0+(a1-a0)*V;ru=1-.28*(2*V-1)**4;X=U*L*.72*q*ru;Z=L*(zi+(zo-zi)*U);flaeche(t,np.stack([v*X,L*.12+0*X,Z],-1),S(U,V),'w',np.clip(S(U,V)*.8+.04,0,1),L*.002)
    P=t.P;p={}
    for nme,a in(('f0',1.35),('f1',-.55)):Q=P.copy();x=P[o:,0];Q[o:,0]=x*np.cos(a);Q[o:,1]=P[o:,1]+np.abs(x)*np.sin(a);p[nme]=Q-P
    ab(n,t,p,duenn=1)
aug=lambda c,cu,cv,r:(lambda q,U,V:mx(q,c,st(r*1.15,r*.9,np.hypot(U-cu,V-cv))))
def pfau(U,V):q=np.tile(rgb(158,52,34),U.shape+(1,));q=mx(q,rgb(70,46,40),(U>.93)*1.);q=aug(rgb(230,190,90),.78,.30,.21)(q,U,V);q=aug(rgb(60,70,130),.79,.34,.13)(q,U,V);return aug(S_,.45,.05,.13)(q,U,V)
def pfauh(U,V):q=np.tile(rgb(146,56,40),U.shape+(1,));q=aug(rgb(210,200,180),.72,.30,.25)(q,U,V);return aug(rgb(50,70,130),.72,.30,.16)(q,U,V)
falter('pfauenauge',.050,pfau,pfauh,0);falter('kohlweissling',.050,lambda U,V:mx(np.tile(W_,U.shape+(1,)),S_*1.5,(U>.80+.35*V)*1.),lambda U,V:np.tile(rgb(236,232,206),U.shape+(1,)),0,rgb(110,106,100));falter('zitronenfalter',.050,lambda U,V:aug(rgb(226,130,40),.55,.45,.06)(np.tile(rgb(228,220,72),U.shape+(1,)),U,V),lambda U,V:np.tile(rgb(226,216,90),U.shape+(1,)),0,rgb(120,116,80));falter('blaeuling',.028,lambda U,V:mx(np.tile(rgb(86,112,196),U.shape+(1,)),W_,(U>.94)*1.),lambda U,V:mx(np.tile(rgb(90,114,192),U.shape+(1,)),W_,(U>.94)*1.),0,rgb(80,90,120))
def fluegler(n,L,leib,lang,fl,paar=2,sp=0):
    t=leer(Tier());c1,c2=leib;s=np.linspace(0,1,14);r=np.interp(s,[0,.06,.12,.18,.32,.40,1] if lang else [0,.08,.2,.26,.42,.48,.75,1],[.5,1,.8,.95,1,.34,.26] if lang else [.4,.75,.7,.5,.95,.55,1,.12]);ringe(t,L*(.5-s),np.full(14,L*.12),r*L*(.065 if lang else .15),r*L*(.065 if lang else .15),lambda q,a:c1 if (np.sin(q*(34 if lang else 44))>0) else c2,'w',8);sechs(t,L*.7,L*.08,S_*1.6,.34);o=len(t.P)
    for v in(1,-1):
        for i in range(paar):z=L*(.26-i*.09);G=np.array([[[v*L*u*fl,L*.17,z+L*(.03-w*.13*np.sin(min(1,u*1.3+.12)*np.pi*.75)-.05*u*(i*2-1))] for w in(0,1)] for u in(0,.35,.7,1.)]);flaeche(t,G,rgb(196,204,206),'w')
    if sp:
        for v in(-1,0,1):rohr(t,[[0,L*.12,-L*.48],[v*L*.3,L*.2,-L*1.2]],[L*.012,L*.003],S_*2,'w',3)
    P=t.P;p={}
    for nme,a in(('f0',.6),('f1',-.5)):Q=P.copy();x=P[o:,0]*(1 if not sp else 1);j=len(P)-o;Q[o:,1]+=np.abs(P[o:,0])*np.sin(a)*(np.abs(P[o:,2])<L*.47);p[nme]=Q-P
    ab(n,t,p,duenn=1)
fluegler('libelle',.070,(rgb(40,110,150),rgb(30,40,46)),1,.62);fluegler('prachtlibelle',.048,(rgb(20,70,120),rgb(16,50,96)),1,.62);fluegler('wildbiene',.014,(rgb(150,100,50),rgb(54,40,32)),0,.75);fluegler('eintagsfliege',.018,(rgb(130,116,80),rgb(90,76,56)),1,.75,1,1)
def ameise():
    t=leer(Tier());L=.0085;s=np.linspace(0,1,12);r=np.interp(s,[0,.1,.22,.28,.45,.55,.6,.8,1],[.4,1,.8,.3,.6,.4,.2,1.15,.1]);ringe(t,L*(.5-s),np.full(12,L*.2),r*L*.13,r*L*.13,lambda q,a:rgb(150,60,34) if .25<q<.6 else rgb(44,28,26),'w',6);sechs(t,L,L*.2,rgb(80,40,28),.5);ab('waldameise',t,{})
ameise()
def fleder(n,L,sp,c,cu,ohr):
    t=Tier();t.bein('kopf','w',(0,0,L*.30));t.ell((0,0,0),(L*.20,L*.19,L*.42),'w',k=L*.05);t.ell((0,L*.05,L*.42),(L*.13,L*.13,L*.17),'kopf',k=L*.06);t.kap((0,L*.02,L*.50),(0,0,L*.62),L*.075,L*.05,'kopf',L*.04);t.ell((L*.11,L*.05+L*ohr*.6,L*.40),(L*.07,L*ohr*.62,L*.03),'kopf',(-.3,.2,-.25),L*.02,sp=True);t.netz(L/40,800,None);t.Q=mx(np.tile(c,(len(t.P),1)),cu,st(.1,-.4,t.N[:,1]));t.auge(R(L*.09,L*.09,L*.53),L*.02,'kopf',a=3,n=6);o=len(t.P);hs=sp/2
    G0={}
    for v in(1,-1):
        u=np.linspace(0,1,13);G=np.array([[[v*(L*.14+x*hs),L*.05-w*L*.05,(L*.22+hs*(.20*np.sin(x*np.pi*.95)))*(1-w)+w*(-L*.42+hs*(.02+.50*x**1.5)-hs*.10*abs(np.sin(x*np.pi*3)))] for w in(0,.33,.66,1)] for x in u]);G[-1,:,2]=G[-1,0,2]-L*.02;q=np.tile(rgb(58,44,38),(13,4,1))*(1-.35*(np.arange(13)%4==0))[:,None,None];flaeche(t,G,q,'w')
    P=t.P.copy();p={}
    for k,a,bb in(('f0',.75,.45),('f1',-.55,-.95),('gleit',.1,.1)):
        Q=P.copy();x=np.abs(P[o:,0])-L*.14;i=np.minimum(x,hs*.42);e=np.maximum(0,x-hs*.42);Q[o:,0]=np.sign(P[o:,0])*(L*.14+i*np.cos(a)+e*np.cos(bb));Q[o:,1]=P[o:,1]+i*np.sin(a)+e*np.sin(bb);p[k]=Q
    b=P.copy();x=(np.abs(P[o:,0])-L*.14)/hs;b[o:,0]=np.sign(P[o:,0])*L*(.18+.06*np.sin(x*np.pi));b[o:,1]=L*(.06-.10*x);b[o:,2]=L*(.30-.75*x)+.12*P[o:,2];t.P=b;ab(n,t,{k:v-b for k,v in p.items()})
fleder('bechsteinfledermaus',.050,.27,rgb(120,88,62),rgb(206,194,176),.42);fleder('abendsegler',.075,.38,rgb(150,88,46),rgb(168,110,66),.20)
zeige(B,'/tmp/k.jpg',lambda p:[k for k in('s1','g1','droht','sprung','f0','krumm','f1','gleit') if k in p][:2]+['-']*max(0,2-len([k for k in('s1','g1','droht','sprung','f0','krumm','f1','gleit') if k in p])),3);OUT.raus('/home/claude/spiel/fauna/kleines.json')
