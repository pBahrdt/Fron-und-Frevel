from saeuger import *
# ---- Marderartige: langer Rumpf, kurze Beine
def marder(n,L,F,kehle,mask=None,schwanz=(.24,.022,.03,-.25,.2),h=.115,kopf=None,rb=None,busch=1,bein=.19,pf=1.1,unten=None,**x):
    s=L/.30;K=dict(l=.085*s,w=.027*s,h=.026*s,schnauze=.22,neig=.18,ohr=(.022*s,.013*s,.30,.12),backe=1,ox=.70);K.update(kopf or {});S=dict(L=L,h=h,rb=rb or (.036*s,.038*s),kurve=.018*s,hals=(.42,.085*s),rhals=(.030*s,.025*s),kopf=K,bein=bein,platt=.5,pfote=pf,schwanz=tuple(np.array(schwanz)*np.array([s,s,s,1,1])),busch=busch,keule=1.35,spur=.72)
    def m(t,P,N):
        Q=np.tile(F,(len(P),1));b=bauch(P,N,h,S['rb'][1]);Q=mix(Q,unten if unten is not None else F*.8,b);
        if kehle is not None:d=st(.0,.6,(-(N[:,1])+.15))*st(t.c[2]-K['l']*.1,t.c[2]-K['l']*.35,P[:,2])*st(L*.30,L*.44,P[:,2])*st(h*.5,h*.75,P[:,1]);Q=mix(Q,kehle,np.clip(d*1.6,0,1))
        if mask:Q=mask(t,P,N,Q)
        be=st(h*.62,h*.35,P[:,1])*(1-b*.3);Q=Q*(1-.35*be)[:,None];sch=st(-L*.62,-L*.95,P[:,2]);Q=Q*(1-.28*sch)[:,None];return fell(P,Q,L)
    fertig(n,S,m,(.62,.22,.20,.20),ziel=1700,friss=.95,wach=.5,A=.6,lauf=.95,extra=dict(maennchen={'w':(-1.0,0,0),'h1':(.95,0,0),'h1_':(.95,0,0),'v1':(.6,0,0),'v1_':(.6,0,0),'hals':(.55,0,0),'kopf':(.35,0,0),'s0':(.95,0,0)}),**x)
marder('baummarder',.31,rgb(98,66,42),rgb(222,186,118));marder('steinmarder',.30,rgb(118,100,82),rgb(232,228,218))
def iltm(t,P,N,Q):
    K=t.S['kopf'];z=(P[:,2]-t.c[2])/K['l'];Q=mix(Q,rgb(214,200,176),st(.42,.55,z)*.9);Q=mix(Q,rgb(200,186,160),st(-.02,-.10,z)*st(-.35,-.2,z)*.75);Q=mix(Q,rgb(40,28,22),st(.05,.14,z)*st(.44,.34,z)*(P[:,1]>t.c[1]-K['h']*.5));return Q
marder('iltis',.26,rgb(82,58,42),None,iltm,(.17,.018,.02,-.35,.1),.095)
marder('hermelin',.16,rgb(134,88,50),rgb(240,232,208),None,(.17,.010,.010,-.2,.1),.052,dict(ohr=(.014,.011,.5,.1)),busch=0,unten=rgb(242,234,212))
marder('mauswiesel',.115,rgb(142,90,50),rgb(240,234,220),None,(.12,.009,.006,-.3,0),.036,dict(ohr=(.012,.010,.5,.1)),busch=0,unten=rgb(242,236,222))
# ---- Dachs
def dachsm(t,P,N):
    S=t.S;K=S['kopf'];h=S['h'];z=(P[:,2]-t.c[2])/K['l'];x=np.abs(P[:,0])/K['w'];Q=np.tile(rgb(128,122,112),(len(P),1));Q=Q*(.72+.56*rau(P*[1,1,.4],70))[:,None];Q=mix(Q,rgb(38,32,29),np.clip(bauch(P,N,h,S['rb'][1])*1.6+st(h*.72,h*.52,P[:,1]),0,1));k=st(-.42,-.28,z);Q=mix(Q,rgb(232,228,218),k);Q=mix(Q,rgb(30,25,23),k*st(.28,.40,x)*st(1.0,.86,x)*(P[:,1]>t.c[1]-K['h']*.55)*st(.75,.6,z));Q=mix(Q,rgb(40,34,30),k*st(t.c[1]-K['h']*.45,t.c[1]-K['h']*.8,P[:,1])*st(.4,.2,z));return fell(P,Q,.6,.12)
fertig('dachs',dict(L=.42,h=.20,rb=(.115,.115),kurve=.015,hals=(.05,.12),rhals=(.085,.066),kopf=dict(l=.17,w=.052,h=.050,schnauze=.38,neig=.22,ohr=(.022,.018,.7,.15),backe=1,ox=.85),bein=.24,platt=.8,pfote=1.05,schwanz=(.16,.026,.014,-.5,.0),busch=1,keule=1.2,hinten=1.06,spur=.66),dachsm,(.60,.18,.22,.12),friss=.65,wach=.25,A=.45,lauf=.7)
# ---- Fischotter, Biber
def otterm(t,P,N):
    h=t.S['h'];Q=np.tile(rgb(92,68,48),(len(P),1));d=np.clip(bauch(P,N,h,.075)+st(-.1,-.6,N[:,1])*st(.24,.32,P[:,2]),0,1);return fell(P,mix(Q,rgb(176,154,124),d*.85),.8,.16)
fertig('otter',dict(L=.46,h=.155,rb=(.080,.078),kurve=.025,hals=(.30,.13),rhals=(.066,.056),kopf=dict(l=.13,w=.050,h=.040,schnauze=.14,neig=.12,rs=(.036,.026),ohr=(.014,.012,.8,.3),backe=1,ox=.9),bein=.24,platt=.7,pfote=1.3,schwanz=(.40,.048,.012,-.35,.25),keule=1.3,spur=.72),otterm,(.52,.45,.25,.14),friss=.6,wach=.6,A=.5,lauf=.9)
def biberm(t,P,N):
    Q=np.tile(rgb(112,76,46),(len(P),1));Q=Q*(1-.2*bauch(P,N,.18,.16))[:,None];s=st(-.40,-.45,P[:,2]);k=((np.floor(P[:,2]*70)+np.floor(P[:,0]*70+.5*(np.floor(P[:,2]*70)%2)))%2)*.10;return mix(fell(P,Q,.8,.22),np.tile(rgb(58,50,44),(len(P),1))*(1+k)[:,None],s)
fertig('biber',dict(L=.44,h=.20,rb=(.140,.140),kurve=.05,hinten=1.12,hals=(.10,.11),rhals=(.105,.085),kopf=dict(l=.17,w=.066,h=.062,schnauze=.12,neig=.25,rs=(.050,.040),ohr=(.022,.018,.7,.25),backe=1,ox=.85),bein=.22,platt=.9,pfote=1.2,schwanz=(.30,.030,.022,-.55,.45),sflach=2.6,keule=1.3,spur=.66),biberm,(.62,.32,.20,.10),friss=.45,wach=.3,A=.4,lauf=.6)
# ---- Luchs, Wildkatze
def katzm(F,un,fl,s):
    def m(t,P,N):
        h=t.S['h'];Q=np.tile(F,(len(P),1));Q=mix(Q,un,np.clip(bauch(P,N,h,t.S['rb'][1])*1.2,0,1));k=t.S['kopf'];z=(P[:,2]-t.c[2])/k['l'];Q=mix(Q,un,st(.18,.4,z)*st(t.c[1],t.c[1]-k['h']*.5,P[:,1]));return fell(P,fl(t,P,N,Q),s)
    return m
def luchsfl(t,P,N,Q):
    f=rau(P*[1,1,1]+1,1/.026);Q=mix(Q,rgb(62,42,28),st(.72,.80,f)*(P[:,2]<t.c[2]-.02)*(N[:,1]>-.4)*.85);Q=mix(Q,rgb(24,20,18),st(-.52,-.57,P[:,2]));p,l=t.ohr;Q=mix(Q,rgb(26,22,20),st(p[1]+l*.55,p[1]+l*.8,P[:,1])*(P[:,2]<p[2]+.04));return Q
def pinsel(t):p,l=t.ohr;t.kap(p+R(l*.32,l*.92,-.01),p+R(l*.42,l*1.75,-.02),.0055,.0022,'kopf',.004,sp=True)
fertig('luchs',dict(L=.60,h=.50,rb=(.110,.130),kurve=.0,hinten=1.02,hals=(.55,.17),rhals=(.085,.075),kopf=dict(l=.18,w=.072,h=.070,schnauze=.10,neig=.18,rs=(.045,.032),ohr=(.055,.030,.22,.10),backe=1,nase=rgb(120,72,60)),bein=.125,platt=.15,pfote=1.55,schwanz=(.17,.030,.026,-.5,.2),keule=1.45,spur=.62),katzm(rgb(168,122,78),rgb(226,214,194),luchsfl,1.),(.55,.18,.30,.13,rgb(190,150,60)),ziel=2400,friss=1.05,wach=.2,A=.42,lauf=.9,nachher=(pinsel,))
def wkfl(t,P,N,Q):
    s=np.sin(P[:,2]*62+rau(P,14)*3)*.5+.5;Q=mix(Q,rgb(70,58,46),st(.62,.9,s)*(N[:,1]>-.3)*.5*(P[:,2]<t.c[2]));Q=mix(Q,rgb(34,28,24),st(.012,.004,np.abs(P[:,0]))*(N[:,1]>.6)*(P[:,2]<.2));z=-P[:,2]-.24;r=(np.sin(z*85)>.0)&(z>.10);Q=mix(Q,rgb(28,24,22),(r|(z>.27))*(z>.09)*.95);return Q
fertig('wildkatze',dict(L=.36,h=.27,rb=(.080,.090),kurve=0,hinten=1.05,hals=(.5,.11),rhals=(.060,.054),kopf=dict(l=.125,w=.054,h=.051,schnauze=.09,neig=.18,rs=(.032,.022),ohr=(.036,.022,.28,.10),backe=1,nase=rgb(170,110,100)),bein=.15,platt=.15,pfote=1.35,schwanz=(.32,.024,.030,-.75,.5),keule=1.45,spur=.64),katzm(rgb(142,122,96),rgb(204,184,152),wkfl,.6),(.55,.18,.30,.14,rgb(170,170,80)),friss=1.0,wach=.25,A=.45,lauf=.95)
# ---- Eichhoernchen, Siebenschlaefer, Haselmaus: sitzend als eigene Haltung
def nager(n,L,F,un,schwanz,busch,ohr,h,puschel=0,dunkel=None,auge=.20):
    s=L/.115;S=dict(L=L,h=h,rb=(.034*s,.036*s),kurve=.010*s,hinten=1.18,hals=(.45,.045*s),rhals=(.026*s,.023*s),kopf=dict(l=.052*s,w=.0195*s,h=.021*s,schnauze=.16,neig=.35,ohr=ohr,backe=1,ox=.55),bein=.20,platt=.9,pfote=1.05,schwanz=schwanz,busch=busch,keule=1.5,spur=.75)
    def m(t,P,N):
        Q=mix(np.tile(F,(len(P),1)),un,np.clip(bauch(P,N,h,S['rb'][1])*1.7+st(.0,-.6,N[:,1])*st(L*.3,L*.45,P[:,2])*st(t.c[2]+.2*s*.05,t.c[2],P[:,2]),0,1))
        if dunkel:Q=mix(Q,rgb(40,34,30),dunkel(t,P,N))
        return fell(P,Q,L*2)
    def p(t):
        if puschel:
            q,l=t.ohr;t.kap(q+R(l*.25,l*.8,-l*.05),q+R(l*.35,l*1.7,-l*.2),l*.16,l*.05,'kopf',l*.1,sp=True)
    fertig(n,S,m,(.68,.20,.20,auge),ziel=1500,friss=.6,wach=.3,A=.55,lauf=1.0,nachher=(p,),extra=dict(sitzt={'w':(-.85,0,0,0,-h*.12,0),'h1':(.80,0,0),'h1_':(.80,0,0),'v1':(-.15,0,0),'v1_':(-.15,0,0),'v2':(-1.2,0,0),'v2_':(-1.2,0,0),'hals':(.55,0,0),'kopf':(.35,0,0),'s0':(-.55,0,0),'s1':(-.35,0,0),'s2':(.4,0,0),'s3':(.6,0,0)}))
nager('eichhorn',.115,rgb(134,72,42),rgb(232,226,214),(.19,.023,.010,.95,1.3),1,(.022,.0085,.18,.10),.062,1)
nager('siebenschlaefer',.095,rgb(134,128,120),rgb(226,220,208),(.13,.018,.014,-.2,.3),1,(.013,.011,.7,.10),.045,0,lambda t,P,N:np.exp(-(((np.abs(P[:,0])-t.c[0]-.013)/.006)**2+((P[:,1]-t.c[1]-.004)/.005)**2+((P[:,2]-t.c[2]-.008)/.007)**2))*.8,.26)
nager('haselmaus',.052,rgb(178,120,66),rgb(240,206,150),(.065,.0055,.005,-.2,.3),1,(.0075,.0065,.6,.10),.024,0,None,.27)
# ---- Spitzmaus, Maulwurf, Igel
def einfach(n,S,F,un,auge,ziel=1100,nach=None,am=.2,**g):fertig(n,S,lambda t,P,N:fell(P,mix(np.tile(F,(len(P),1)),un,np.clip(bauch(P,N,S['h'],S['rb'][1])*1.4,0,1)),S['L']*2,am),auge,ziel=ziel,nachher=nach,**g)
einfach('spitzmaus',dict(L=.048,h=.017,rb=(.0125,.0125),kurve=.003,hals=(.1,.012),rhals=(.010,.009),kopf=dict(l=.024,w=.0075,h=.0072,schnauze=.55,neig=.12,rs=(.0055,.0016),ohr=(.0045,.0045,.8,.2),ox=.8,nase=rgb(190,120,110)),bein=.20,platt=.8,schwanz=(.042,.0017,.0008,-.2,.2),spur=.7),rgb(92,76,64),rgb(168,152,134),(.66,.28,.18,.09),900,friss=.3,A=.6)
def schaufel(t):h=t.S['h'];t.ell((.036,.012,.052),(.011,.009,.006),'v3',(0,.7,0),.004,f=t.f(rgb(206,150,130)),sp=True)
einfach('maulwurf',dict(L=.095,h=.024,rb=(.029,.026),hals=(0,.02),rhals=(.026,.022),kopf=dict(l=.045,w=.016,h=.015,schnauze=.40,neig=.05,rs=(.011,.0032),nase=rgb(214,150,140)),bein=.26,platt=.9,pfote=1.0,schwanz=(.024,.0035,.002,.5,0.),spur=.9,spreiz=.006),rgb(48,46,50),rgb(58,55,58),(.6,.4,.3,.03),1100,(schaufel,),friss=.1,A=.4)
def stachel(t):
    r=np.random.default_rng(2);P,N=t.P,t.N;ok=np.where((N[:,1]>-.12)&(P[:,2]<.062)&(P[:,2]>-.115)&(P[:,1]>.040)&(t.L<.5))[0];S,F,M,Q=[],[],[],[]
    for i in range(900):
        k=ok[r.integers(len(ok))];p=P[k]+r.normal(0,.0035,3)*[1,.3,1];n=nrm(N[k]+r.normal(0,.28,3)+R(0,.1,-.35));a=nrm(np.cross(n,R(.3,.2,1)));b=np.cross(n,a);l=.021*r.uniform(.8,1.1);o=len(S);q=[p+a*.0010,p-a*.0005+b*.0009,p-a*.0005-b*.0009,p+n*l]
        S+=q;M+=[a,-a+b,-a-b,n];c=rgb(150,128,98)*r.uniform(.6,1.15);Q+=[c*.5,c*.5,c*.5,rgb(226,210,176)];F+=[[o,o+1,o+3],[o+1,o+2,o+3],[o+2,o,o+3]]
    t.dazu(S,F,M,np.array(Q),'brust')
def igelm(t,P,N):Q=np.tile(rgb(150,122,92),(len(P),1));r=st(.035,.050,P[:,1])*st(.075,.055,P[:,2])*(N[:,1]>-.3);return fell(P,mix(Q,rgb(66,50,38),np.clip(r,0,1)),.3)
fertig('igel',dict(L=.125,h=.058,rb=(.056,.052),kurve=.012,hals=(.0,.035),rhals=(.044,.028),kopf=dict(l=.074,w=.023,h=.021,schnauze=.48,neig=.20,rs=(.014,.0045),ohr=(.013,.011,.6,.12),ox=.9),bein=.20,platt=.9,schwanz=(.015,.004,.002,-.4,0),spur=.62),igelm,(.72,.34,.26,.17),ziel=1300,friss=.3,wach=.15,A=.5,lauf=.6,nachher=(lambda t:0,stachel))
# ---- Rothirsch mit Geweih, Tier
def geweih(t):
    c,kh,kw=t.c,t.S['kopf']['h'],t.S['kopf']['w'];p=c+R(kw*.45,kh*.70,-.03);br,sp=rgb(104,78,52),rgb(222,206,170)
    for v in(1,-1):
        q=lambda *x:R(*x)*R(v,1,1);p0=p*R(v,1,1);Z=[p0,p0+q(.05,.07,-.06),p0+q(.13,.17,-.11),p0+q(.21,.31,-.12),p0+q(.25,.45,-.09),p0+q(.25,.58,-.02)];rohr(t,Z,[.030,.024,.021,.019,.017,.013],[br]*6,'kopf',7)
        for i,d,r in((0,q(.02,.05,.20),.015),(1,q(.05,.06,.17),.012),(3,q(.05,.06,.18),.014),(4,q(.10,.13,.02),.013),(5,q(-.05,.13,.05),.013),(5,q(.05,.14,.00),.013),(5,q(-.02,.12,-.07),.012)):a=Z[i];rohr(t,[a,a+d*.45+R(0,-.012,0),a+d*.8,a+d*R(1,1.1,1)],[r,r*.85,r*.55,r*.12],[br,br,mix(br[None],sp[None],R([.6]).ravel())[0],sp],'kopf',6)
def hirschm(t,P,N):
    S=t.S;h=S['h'];Q=np.tile(rgb(116,82,56),(len(P),1));Q=mix(Q,rgb(96,80,64),bauch(P,N,h,S['rb'][1])*.7);sp=np.exp(-((P[:,0]/.10)**2+((P[:,1]-h-.04)/.12)**2+((P[:,2]+S['L']/2+.04)/.07)**2)*1.2);Q=mix(Q,rgb(206,170,118),np.clip(sp*1.4,0,1));k=S['kopf'];z=(P[:,2]-t.c[2])/k['l'];Q=mix(Q,rgb(150,128,102),st(.3,.55,z)*.6);Q=Q*(1-.30*st(h*.55,h*.2,P[:,1]))[:,None];return fell(P,Q,1.8,.14)
def hirsch(n,s,g):
    S=dict(L=1.05*s,h=1.02*s,rb=(.20*s,.27*s),kurve=.0,schulter=1.03,hinten=.95,hals=(.95,.54*s),rhals=(.150*s,.098*s) if g else (.115*s,.076*s),kopf=dict(l=.34*s,w=.075*s,h=.088*s,schnauze=.42,neig=.45,rs=(.060*s,.036*s),ohr=(.105*s,.036*s,1.05,.12),ox=.7),bein=.098,platt=0,pfote=.72,schwanz=(.13*s,.030*s,.02*s,-1.2,0),keule=1.55,spur=.60)
    if g:S['maehne']=(.135*s,.30*s,.17*s)
    fertig(n,S,hirschm,(.78,.24,.16,.12),h=.0125*s,ziel=2900 if g else 2400,friss=1.75,wach=.12,A=.36,lauf=.8,nachher=(lambda t:0,geweih) if g else None)
# Rotwild kommt in wild.js aus dem Rehkoerper (rotwild)
# ---- Feldhase: lange Laeufe und Loeffel; Sasse geduckt
def hasem(t,P,N):
    h=t.S['h'];Q=np.tile(rgb(150,114,76),(len(P),1))*(.70+.6*rau(P*[1,1,.5],110))[:,None];Q=mix(Q,rgb(236,228,212),np.clip(bauch(P,N,h,t.S['rb'][1])*1.5,0,1));p,l=t.ohr;Q=mix(Q,rgb(24,20,18),st(p[1]+l*.70,p[1]+l*.95,P[:,1]));Q=mix(Q,rgb(240,236,228),st(-.235,-.255,P[:,2])*st(.1,-.4,N[:,1]));return Q
fertig('feldhase',dict(L=.33,h=.21,rb=(.066,.074),kurve=.022,hinten=1.18,hals=(.75,.10),rhals=(.045,.038),kopf=dict(l=.105,w=.034,h=.038,schnauze=.20,neig=.40,rs=(.026,.018),ohr=(.125,.020,.14,.18),backe=1,ox=.45,nase=rgb(120,86,76)),bein=.135,platt=.35,pfote=1.05,schwanz=(.065,.017,.012,.3,.3),keule=1.7,spur=.62),hasem,(.80,.24,.12,.16,rgb(150,96,34)),ziel=1900,friss=1.35,wach=.2,A=.35,lauf=1.05,
 extra=dict(sasse={'w':(0,0,0,0,-.115,0),'v1':(-1.0,0,0),'v1_':(-1.0,0,0),'v2':(1.55,0,0),'v2_':(1.55,0,0),'v3':(-.6,0,0),'v3_':(-.6,0,0),'h1':(-1.05,0,0),'h1_':(-1.05,0,0),'h2':(1.75,0,0),'h2_':(1.75,0,0),'h3':(-.75,0,0),'h3_':(-.75,0,0),'hals':(.35,0,0),'kopf':(-.15,0,0)},maennchen={'w':(-1.05,0,0,0,-.06,0),'h1':(-.05,0,0),'h1_':(-.05,0,0),'h2':(1.6,0,0),'h2_':(1.6,0,0),'h3':(-.55,0,0),'h3_':(-.55,0,0),'v1':(.6,0,0),'v1_':(.6,0,0),'hals':(.45,0,0),'kopf':(.45,0,0)}))
zeige(B,'/tmp/s.jpg',lambda p:['g1','r0','friss',next(k for k in('sitzt','sasse','maennchen','wach') if k in p)])
import os;os.makedirs('/home/claude/spiel/fauna',exist_ok=True);OUT.raus('/home/claude/spiel/fauna/saeuger.json')
