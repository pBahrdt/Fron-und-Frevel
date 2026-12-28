import sys;sys.path.insert(0,'/home/claude/bau/flora');from mal import *
S=2048;A=Bild(S,S);NM=np.zeros((S,S,3),np.float32);NM[...,2]=1;UV={};frei=[]
def rgb(*v):return [x/255 for x in v]
def ab(n,b,x,y,w,h,st=1.):
    b.c=b.c.astype(np.float32);b.a=b.a.astype(np.float32);r=min((w-6)/b.a.shape[1],(h-6)/b.a.shape[0]);N=normal(b,st);W,H=w-6,h-6;f=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA);al=f(b.a);A.c[y+3:y+3+H,x+3:x+3+W]=f(b.c*b.a[...,None]);A.a[y+3:y+3+H,x+3:x+3+W]=al;NM[y+3:y+3+H,x+3:x+3+W]=f(N);UV[n]=[(x+3)/S,(y+3)/S,(x+3+W)/S,(y+3+H)/S]
SS=2
def neu(w,h):return Bild((w-6)*SS,(h-6)*SS)
# ---------- Hasel: rundlich, doppelt gesaegt, kurze Spitze, 9 cm
def haselblatt(s,L=430):return blatt(L,L*.90,lambda t:np.where(t<.88,ei(.40,.36)(t),ei(.40,.36)(.88)*np.clip((1-t)/.12,0,1)**1.5),rgb(86,118,44),rgb(108,130,50),rgb(134,158,84),8,48,(15,.10),2,s=s)
H_=[haselblatt(i) for i in range(3)]
b=neu(512,512);w,h=b.a.shape[::-1];linie(b,[(w*.5,h-4),(w*.51,h*.93)],7,6,rgb(110,92,62));setz(b,H_[0],w*.5,h*.94,0,2.0);ab('hasel1',b,0,0,512,512)
b=neu(768,512);w,h=b.a.shape[::-1];P=[(4,h*.60),(w*.25,h*.56),(w*.5,h*.50),(w*.72,h*.47),(w*.86,h*.46)];linie(b,P,9,4,rgb(112,90,66))
for i,(t,wi,g) in enumerate(((.10,32,.72),(.22,148,.85),(.36,28,.98),(.50,150,1.0),(.64,40,.98),(.76,138,.92),(.86,86,.95))):
    x=np.interp(t,[0,.29,.58,.84,1],[p[0] for p in P]);y=np.interp(t,[0,.29,.58,.84,1],[p[1] for p in P]);a=np.radians(wi);l=34;x2,y2=x+np.sin(a)*l,y-np.cos(a)*l;linie(b,[(x,y),(x2,y2)],3.4,3,rgb(120,112,70));setz(b,H_[i%3],x2,y2,wi,g*.92,1+rng.normal(0,.07),rng.uniform(.82,1.))
ab('haselzweig',b,512,0,768,512)
# ---------- Hundsrose: unpaarig gefiedert, 7 Blaettchen, scharf gesaegt
R_=[blatt(230,142,ei(.62,.72),rgb(70,104,52),rgb(92,112,56),rgb(128,152,92),7,42,(17,.11),0,s=20+i) for i in range(3)]
def gefiedert(b,x,y,wi,L,n,bl,f,sk,dr=68,rd=.0):
    a=np.radians(wi);d=np.array([np.sin(a),-np.cos(a)]);e=np.array([x,y])+d*L;linie(b,[(x,y),tuple((np.array([x,y])+e)/2+np.array([-d[1],d[0]])*L*rd),tuple(e)],4.2*max(.5,sk),2.2*max(.5,sk),f)
    for i in range(n):
        t=.34+.60*i/n;p=np.array([x,y])+d*L*t
        for s in(-1,1):setz(b,bl[(i*2+s)%len(bl)],*p,wi+s*(dr-9*i),sk*(.80+.20*np.sin(np.pi*(i+1)/(n+1))),1+rng.normal(0,.06),spiegel=s<0)
    setz(b,bl[0],*e,wi,sk*1.05,1.03)
b=neu(384,384);w,h=b.a.shape[::-1];gefiedert(b,w*.5,h-6,0,h*.60,3,R_,rgb(112,120,66),1.18);ab('rose1',b,1280,0,384,384)
b=neu(768,384);w,h=b.a.shape[::-1];P=[(3,h*.66),(w*.3,h*.58),(w*.62,h*.50),(w*.90,h*.50)];linie(b,P,8,4,rgb(104,108,58))
for i,(t,wi) in enumerate(((.10,24),(.24,152),(.38,34),(.53,146),(.68,42),(.82,128),(.90,84))):
    x=np.interp(t,[0,.33,.69,1],[p[0] for p in P]);y=np.interp(t,[0,.33,.69,1],[p[1] for p in P]);gefiedert(b,x,y,wi,175,3,R_,rgb(112,120,66),.62)
for t in np.linspace(.05,.9,15):x=np.interp(t,[0,.33,.69,1],[p[0] for p in P]);y=np.interp(t,[0,.33,.69,1],[p[1] for p in P]);s=rng.choice([-1,1]);linie(b,[(x,y),(x-9,y+s*17)],3.5,.6,rgb(150,84,58))
ab('rosenzweig',b,1280,384,768,384)
# ---------- Brombeere: fuenf handfoermige, derbe Blaettchen
B_=[blatt(330,232,ei(.52,.66),rgb(74,106,46),rgb(100,112,52),rgb(118,142,80),9,46,(19,.12),2,s=30+i) for i in range(3)]
b=neu(512,512);w,h=b.a.shape[::-1];o=(w*.5,h*.60);linie(b,[(w*.5,h-4),o],7,5.5,rgb(116,104,62))
for wi,g,l in((-128,.82,22),(128,.82,22),(-64,1.12,58),(64,1.12,58),(0,1.42,95)):
    a=np.radians(wi);p=(o[0]+np.sin(a)*l,o[1]-np.cos(a)*l);linie(b,[o,p],4,3.4,rgb(116,120,66));setz(b,B_[abs(wi)%3],*p,wi,g,1+rng.normal(0,.05))
ab('brombeer1',b,0,512,512,512)
# ---------- Himbeere: 3 bis 5 Blaettchen gefiedert, hellgruen, runzlig
M_=[blatt(330,218,ei(.50,.76),rgb(98,134,54),rgb(120,146,62),rgb(152,176,98),9,44,(18,.12),2,s=40+i) for i in range(3)]
b=neu(512,512);w,h=b.a.shape[::-1];gefiedert(b,w*.5,h-6,0,h*.50,2,M_,rgb(132,142,80),1.12,66);ab('himbeer1',b,512,512,512,512)
# ---------- Klee, Wegerich, Schafgarbe, allgemeines Blatt
K_=blatt(210,190,lambda t:np.sqrt(np.clip(1-(2*t**.9-1)**2,0,1))*(.96),rgb(88,116,46),None,rgb(118,142,72),9,40,s=50)
yy,xx=np.mgrid[0:K_.a.shape[0],0:K_.a.shape[1]];t=1-yy/210;v=np.abs((t-.46)+.55*np.abs(xx/K_.a.shape[1]-.5)-.12);K_.c=np.clip(K_.c+np.exp(-(v/.045)**2)[...,None]*np.array([.20,.24,.18])*.8,0,1)
b=neu(256,256);w,h=b.a.shape[::-1]
for wi in(0,122,238):setz(b,K_,w*.5,h*.54,wi,1.12,1+rng.normal(0,.04),1.)
ab('klee1',b,1664,0,192,192)
b=neu(128,512);w,h=b.a.shape[::-1];l=blatt(h*.93,w*.72,ei(.85,.8),rgb(80,110,48),None,rgb(128,150,84),0,s=52)
for k in(-.55,-.28,.28,.55):l.c*=1
setz(b,l,w*.5,h-6,0);[linie(b,[(w*(.5+k*.06),h*.96),(w*(.5+k*.52),h*.5),(w*(.5+k*.10),h*.08)],1.6,1.0,rgb(118,142,76)) for k in(-1,-.5,.5,1)];ab('wegerich1',b,1856,0,96,384)
def feder(b,x,y,wi,L,n,tief,f,dick=2.2,sp=.5):
    a=np.radians(wi);d=np.array([np.sin(a),-np.cos(a)]);q=np.array([-d[1],d[0]]);p=np.array([x,y]);linie(b,[tuple(p),tuple(p+d*L)],dick,dick*.5,f)
    for i in range(n):
        t=.12+.86*i/n;l=L*sp*np.sin(np.pi*min(1,t*.85+.16))**.8*(.5+.5*(1-t))
        for s in(-1,1):
            e=p+d*L*t;g=q*s*.86+d*.5
            if tief>0:feder(b,*e,np.degrees(np.arctan2(g[0],-g[1])),l,max(3,int(n*.6)),tief-1,f,dick*.7,.42)
            else:linie(b,[tuple(e),tuple(e+g*l)],dick*.8,dick*.4,np.array(f)*rng.uniform(.85,1.15))
b=neu(192,512);w,h=b.a.shape[::-1];feder(b,w*.5,h-6,0,h*.95,17,1,rgb(92,118,64),2.6,.42);ab('feder1',b,1952,0,96,384)
b=neu(128,512);w,h=b.a.shape[::-1];setz(b,blatt(h*.93,w*.55,ei(.55,.95),rgb(86,116,52),None,rgb(124,150,86),8,30,s=54),w*.5,h-6,0);ab('lanzett1',b,1664,192,96,192)
# ---------- Bluetenkoepfe von oben
def kopf(w,n,L,B,prof,f,sp=None,lagen=1,mitte=None,mr=.22,mf=None,fr=0.,ader=0,basis=0.,gr=None):
    b=neu(w,w);c=b.a.shape[0]/2;R=c*.97
    for g in range(lagen):
        for i in range(n):
            p=blatt(R*L*(1-.16*g),R*B,prof,f,sp,np.array(f)*.86,ader,16,s=60+i%7+g*9,basis=basis,rippe=.35);a=i*360/n+g*180/n+rng.normal(0,2.5);d=R*.06;setz(b,p,c+np.sin(np.radians(a))*d,c-np.cos(np.radians(a))*d,a,rng.uniform(.93,1.),1+rng.normal(0,.045),1.,.22)
    if mitte is not None:
        yy,xx=np.mgrid[0:b.a.shape[0],0:b.a.shape[0]].astype(np.float32);d=np.hypot(xx-c,yy-c)/(R*mr);al=np.clip((1-d)*R*mr/1.5,0,1)
        k=int(mf or 160);ph=np.arange(k)*2.39996;rr=np.sqrt((np.arange(k)+.5)/k)*R*mr;px,py=c+np.cos(ph)*rr,c+np.sin(ph)*rr;C=np.ones(b.c.shape,np.float32)*np.array(mitte)*.62;Z=np.sqrt(np.clip(1-d*d,0,1))*R*mr*.6;rad=R*mr/np.sqrt(k)*1.05
        for x,y in zip(px,py):e=np.exp(-((xx-x)**2+(yy-y)**2)/(rad*rad*.42));C+=e[...,None]*np.array(mitte)*.62;Z+=e*rad*.5
        b.c=b.c*(1-al[...,None])+np.clip(C,0,1)*al[...,None];b.a=np.maximum(b.a,al);b.z=np.where(al>.5,Z+6,b.z)
    return b
zunge=lambda t:np.clip(np.minimum(t*5+.35,1),0,1)*np.sqrt(np.clip((1-t)*7,0,1))*.95
X=[('gaense',kopf(192,34,1.,.13,zunge,rgb(238,238,232),rgb(226,190,200),2,rgb(228,176,28),.30)),('margerite',kopf(256,23,1.,.21,zunge,rgb(240,240,234),None,1,rgb(226,168,20),.27,ader=0,mf=240)),
('hahnenfuss',kopf(192,5,.98,.82,ei(.62,.32),rgb(240,200,18),None,1,rgb(206,186,40),.24,60,ader=0,basis=.18)),('mohn',kopf(256,4,1.,1.25,ei(.60,.26),rgb(206,36,22),None,1,rgb(38,34,40),.20,90,ader=0,basis=.85)),
('anemone',kopf(192,6,.98,.54,ei(.62,.45),rgb(242,240,240),rgb(236,214,226),1,rgb(214,196,70),.20,60)),('wildrose',kopf(256,5,.98,.98,lambda t:ei(.68,.24)(t)*(1-.20*np.exp(-((t-1)/.08)**2)),rgb(238,190,200),rgb(226,140,168),1,rgb(224,186,60),.24,90,basis=-.12)),
('brombluete',kopf(192,5,.96,.68,ei(.62,.40),rgb(240,228,234),None,1,rgb(196,196,120),.30,90)),('schaum',kopf(128,4,.96,.72,ei(.60,.34),rgb(214,196,226),None,1,rgb(206,204,90),.16,30))]
x=0
for n,q in X:g=q.a.shape[0]//SS+6;ab(n,q,x,1024,g,g);x+=g+0
# Kornblume und Flockenblume: ausgefranste Randblueten
def franse(w,f,f2,n=11,inn=26):
    b=neu(w,w);c=b.a.shape[0]/2;R=c*.96
    for i in range(n):
        a=np.radians(i*360/n+rng.normal(0,5));
        for k in range(-3,4):
            e=a+k*.105;l=R*(1-.05*abs(k))*rng.uniform(.88,1.);linie(b,[(c+np.sin(a)*R*.18,c-np.cos(a)*R*.18),(c+np.sin(a+k*.05)*R*.58,c-np.cos(a+k*.05)*R*.58),(c+np.sin(e)*l,c-np.cos(e)*l)],R*.030,R*.013,np.array(f)*rng.uniform(.82,1.12))
    for i in range(inn):a=rng.random()*6.28;l=R*rng.uniform(.12,.42);linie(b,[(c,c),(c+np.sin(a)*l,c-np.cos(a)*l)],R*.035,R*.022,np.array(f2)*rng.uniform(.8,1.2))
    return b
ab('kornblume',franse(192,rgb(62,86,202),rgb(110,52,150)),0,1280,192,192);ab('flocken',franse(192,rgb(176,72,152),rgb(150,56,132),16,40),192,1280,192,192)
# Dolden von oben und Nest der Wilden Moehre
def dolde(w,f,n,r1,k,g,st=None):
    b=neu(w,w);c=b.a.shape[0]/2;R=c*.95
    for i in range(n):
        a=i*2.39996;d=R*np.sqrt((i+.4)/n)*.86
        if st:linie(b,[(c,c),(c+np.sin(a)*d,c-np.cos(a)*d)],2.2,1.6,st)
    for i in range(n):
        a=i*2.39996;d=R*np.sqrt((i+.4)/n)*.86;px,py=c+np.sin(a)*d,c-np.cos(a)*d
        for j in range(k):
            e=j*2.4+i;q=r1*R*np.sqrt((j+.3)/k);x,y=px+np.sin(e)*q,py+np.cos(e)*q;h=rng.uniform(.86,1.06)
            for z in range(5):t=z*1.2566+j;linie(b,[(x,y),(x+np.cos(t)*g*R,y+np.sin(t)*g*R)],g*R*.62,g*R*.5,np.array(f)*h)
            linie(b,[(x,y),(x+.1,y)],g*R*.34,g*R*.34,np.array(f)*np.array([.92,.88,.62]))
    return b
ab('schafgarbe',dolde(256,rgb(232,228,216),46,.115,7,.026,rgb(120,132,84)),384,1280,256,256);ab('moehre',dolde(256,rgb(238,238,228),34,.13,13,.017,rgb(116,138,80)),640,1280,256,256)
b=neu(192,192);w=b.a.shape[0]
for i in range(26):
    f=i/25*2-1;P=[(w*.5,w*.96),(w*.5+f*w*.36,w*.62),(w*.5+f*w*.42,w*.36),(w*.5+f*w*.26,w*.10+abs(f)*w*.08)];linie(b,P,2.6,1.8,np.array(rgb(136,112,72))*rng.uniform(.75,1.15));x,y=P[-1]
    for j in range(9):a=rng.random()*6.28;linie(b,[(x,y),(x+np.cos(a)*15,y+np.sin(a)*15)],2.4,1.4,np.array(rgb(120,96,62))*rng.uniform(.7,1.2))
ab('nest',b,896,1280,192,192)
# ---------- Seitenansichten
def aehre(w,h,fn):b=neu(w,h);fn(b,*b.a.shape[::-1]);return b
def f_klee(b,w,h):
    c=(w*.5,h*.52);R=w*.40;linie(b,[c,(c[0]+.1,c[1])],R*.5,R*.5,rgb(168,84,124))
    for i in range(90):t=rng.random();a=(rng.random()*2-1)*2.5;y=np.cos(a);p=(c[0]+np.sin(a)*R*.35,c[1]-y*R*.35);l=R*rng.uniform(.55,.98);f=np.array(rgb(188,92,140))*rng.uniform(.75,1.2)+np.array([.16,.14,.12])*(1-t)*.5;linie(b,[p,(c[0]+np.sin(a)*l,c[1]-y*l*1.08)],w*.030,w*.018,np.clip(f,0,1))
    for s in(-1,1):setz(b,blatt(w*.5,w*.26,ei(.5,.7),rgb(84,120,54),None,None,5,s=70),w*.5,h*.93,s*52,1)
ab('kleekopf',aehre(160,160,f_klee),1088,1280,160,160)
def f_flock(b,w,h):
    linie(b,[(w*.5,h-3),(w*.5,h*.80)],w*.03,w*.03,rgb(96,112,64));yy,xx=np.mgrid[0:h,0:w].astype(np.float32);d=((xx-w*.5)/(w*.17))**2+((yy-h*.68)/(h*.17))**2;al=np.clip((1-d)*18,0,1);sch=(np.sin(xx*.42+np.floor(yy/9)*1.5)*.5+.5);b.c=b.c*(1-al[...,None])+np.array(rgb(92,70,44))*(.55+.7*sch[...,None])*al[...,None];b.a=np.maximum(b.a,al)
    for i in range(70):f=rng.random()*2-1;l=rng.uniform(.7,1.);linie(b,[(w*.5+f*w*.09,h*.54),(w*.5+f*w*.30,h*.34),(w*.5+f*w*.46*l,h*(.10+.24*abs(f)+.12*(1-l)))],w*.017,w*.010,np.array(rgb(178,74,154))*rng.uniform(.75,1.2))
ab('flockseite',aehre(192,192,f_flock),1248,1280,192,192)
def f_salbei(b,w,h):
    linie(b,[(w*.5,h-3),(w*.5,h*.04)],w*.022,w*.012,rgb(92,88,72))
    for i in range(13):
        y=h*(.93-i*.069);g=1-.55*i/13
        for s in(-1,1,0):
            if s==0:linie(b,[(w*.5,y),(w*.5+w*.02,y-h*.034*g)],w*.055*g,w*.04*g,rgb(86,66,120));continue
            x=w*.5;linie(b,[(x,y),(x+s*w*.13*g,y-h*.022*g),(x+s*w*.27*g,y-h*.030*g),(x+s*w*.36*g,y+h*.004)],w*.042*g,w*.026*g,np.array(rgb(104,76,160))*rng.uniform(.85,1.2));linie(b,[(x+s*w*.14*g,y-h*.018*g),(x+s*w*.33*g,y+h*.022*g)],w*.034*g,w*.03*g,np.array(rgb(124,96,178))*rng.uniform(.85,1.15))
ab('salbei',aehre(128,384,f_salbei),1440,1280,128,384)
def f_glocke(b,w,h):
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);t=(yy-h*.12)/(h*.80);hw=np.where(t<.6,.24+.16*np.sin(np.clip(t,0,.6)/.6*1.5),.40+.10*(t-.6)/.4)*w;zip_=np.abs(((xx-w*.5)/np.maximum(hw,1))*2.5%1-.5)*2;un=.78+.22*zip_**.7;al=np.clip((hw-np.abs(xx-w*.5))/1.5,0,1)*(t>0)*(t<un);f=np.array(rgb(136,116,196))*(.72+.45*np.clip(1-np.abs(xx-w*.5)/np.maximum(hw,1),0,1)[...,None])*(1-.20*np.exp(-((zip_-1)/.10)**2)[...,None]);b.c=np.clip(f,0,1)*al[...,None];b.a=al;b.z=np.sqrt(np.clip(1-((xx-w*.5)/np.maximum(hw,1))**2,0,1))*w*.2*(al>0);linie(b,[(w*.5,2),(w*.5,h*.15)],w*.03,w*.05,rgb(92,116,64))
    for s in(-1,1):linie(b,[(w*.5,h*.14),(w*(.5+s*.34),h*.06)],w*.03,w*.01,rgb(92,116,64))
ab('glocke',aehre(128,160,f_glocke),1568,1280,128,160)
def f_zeitlose(b,w,h):
    L=[(-34,.92,.90),(34,.92,.90),(-16,1.,.80),(17,1.,.80),(0,.98,1.)]
    linie(b,[(w*.5,h-2),(w*.5,h*.60)],w*.045,w*.055,rgb(232,222,236))
    for a,g,hl in L:setz(b,blatt(h*.56,w*.30,ei(.72,.55),rgb(226,166,206),rgb(238,200,224),rgb(204,132,184),0,12,s=80+int(a)%5,basis=-.10,rippe=.5),w*.5,h*.62,a,g,hl,1.,.25)
ab('zeitlose',aehre(192,256,f_zeitlose),1696,1280,192,256)
def f_primel(b,w,h):
    for i,(x,y,a) in enumerate(((.5,.34,0),(.24,.46,-38),(.76,.46,38),(.36,.36,-18),(.64,.36,18),(.14,.62,-66),(.86,.62,66))):
        X_,Y_=w*x,h*y;linie(b,[(w*.5,h*.98),(w*.5+(X_-w*.5)*.6,h*.66),(X_,Y_)],w*.014,w*.012,rgb(150,166,104));a_=np.radians(180-a*.5);d=np.array([np.sin(a_),-np.cos(a_)]);p=np.array([X_,Y_]);linie(b,[tuple(p),tuple(p+d*h*.10)],w*.055,w*.050,rgb(196,206,140))
        for k in range(5):e=np.radians(k*72);q=p+d*h*.13;linie(b,[tuple(q),(q[0]+np.sin(e)*w*.055,q[1]-np.cos(e)*w*.050)],w*.034,w*.036,np.array(rgb(236,204,46))*rng.uniform(.9,1.08))
ab('primel',aehre(192,192,f_primel),1888,1280,160,192)
def f_ampfer(b,w,h):
    linie(b,[(w*.5,h-2),(w*.5,h*.02)],w*.03,w*.014,rgb(132,72,50))
    for i in range(170):t=rng.random();y=h*(.05+.9*t);s=rng.choice([-1,1]);l=w*.40*np.sin(np.pi*min(1,t*.8+.12))*rng.random();x=w*.5+s*l;linie(b,[(x,y-l*.5),(x+3,y-l*.5+5)],w*.034,w*.03,np.array(rgb(168,78,52))*rng.uniform(.65,1.25))
ab('ampfer',aehre(128,384,f_ampfer),1888,1472,128,384)
def f_wegkopf(b,w,h):
    linie(b,[(w*.5,h-2),(w*.5,h*.5)],w*.05,w*.05,rgb(108,124,72));yy,xx=np.mgrid[0:h,0:w].astype(np.float32);d=((xx-w*.5)/(w*.17))**2+((yy-h*.36)/(h*.27))**2;al=np.clip((1-d)*14,0,1);k=np.sin(xx*.9+np.floor(yy/7)*1.6)*.5+.5;b.c=b.c*(1-al[...,None])+np.array(rgb(82,60,38))*(.5+.8*k[...,None])*al[...,None];b.a=np.maximum(b.a,al)
    for i in range(46):a=i/46*6.283;y=h*.44+np.sin(a)*h*.05;x=w*.5+np.cos(a)*w*.16;linie(b,[(x,y),(x+np.cos(a)*w*.22,y-h*.02)],1.4,1.2,rgb(206,196,150));linie(b,[(x+np.cos(a)*w*.22,y-h*.02),(x+np.cos(a)*w*.24,y-h*.02)],4.,4.,rgb(226,214,160))
ab('wegkopf',aehre(128,192,f_wegkopf),1568,1440,96,160)
# Rispen der Graeser: Glatthafer, Knaeuelgras, Honiggras
def rispe(b,w,h,n,sp,l,f,st,dick=1.):
    linie(b,[(w*.5,h-2),(w*.51,h*.4),(w*.5,h*.03)],2.6,1.4,st)
    for i in range(n):
        t=i/n;y=h*(.92-.86*t);s=(-1)**i;q=w*sp*(1-t)**.7*rng.uniform(.6,1.);e=(w*.5+s*q,y-h*.10*rng.uniform(.6,1.1));linie(b,[(w*.5,y),e],1.3,.9,st)
        for j in range(5):u=(j+1)/5;x=w*.5+(e[0]-w*.5)*u;yy=y+(e[1]-y)*u;a=rng.normal(0,.5);linie(b,[(x,yy),(x+np.sin(a)*l*.5+s*3,yy-l*np.cos(a))],2.6*dick,1.2*dick,np.array(f)*rng.uniform(.75,1.25))
ab('rispe1',aehre(128,512,lambda b,w,h:rispe(b,w,h,22,.36,26,rgb(168,152,96),rgb(140,134,82))),0,1536,128,512)
def knaeuel(b,w,h):
    linie(b,[(w*.5,h-2),(w*.5,h*.06)],2.8,2,rgb(132,136,78))
    for x,y,r in((.5,.08,.13),(.44,.15,.14),(.56,.20,.13),(.42,.27,.12),(.72,.36,.13),(.30,.50,.12)):
        linie(b,[(w*.5,h*(y+.12)),(w*x,h*y)],2,1.6,rgb(132,136,78))
        for i in range(60):a=rng.random()*6.28;d=np.sqrt(rng.random())*w*r;p=(w*x+np.cos(a)*d,h*y+np.sin(a)*d*1.3);linie(b,[p,(p[0]+3*np.cos(a),p[1]-13)],2.8,1.2,np.array(rgb(152,142,98))*rng.uniform(.65,1.25))
ab('rispe2',aehre(128,512,knaeuel),128,1536,128,512);ab('rispe3',aehre(128,512,lambda b,w,h:rispe(b,w,h,46,.16,17,rgb(176,154,126),rgb(142,132,92),1.25)),256,1536,128,512)
# Haselnuss in der Huelle, Kaetzchen, Beerenstand als Fruchtbilder nicht noetig: Fruechte sind Koerper
b=neu(192,192);w=b.a.shape[0];[setz(b,blatt(w*.52,w*.26,lambda t:ei(.5,.35)(t)*(.8+.2*np.sin(t*30)),rgb(126,146,72),rgb(150,140,80),rgb(170,184,116),4,26,(5,.3),s=90+i),w*.5,w*.54,a,1.,1) for i,a in enumerate((-150,150,-100,100,-55,55,-20,20))];ab('huelle',b,384,1536,160,160)
b=neu(96,384);w,h=b.a.shape[::-1]
for i in range(420):y=h*(.03+.94*rng.random());x=w*.5+rng.normal(0,.11)*w;linie(b,[(x,y),(x+rng.normal(0,4),y+7)],4.2,2.6,np.array(rgb(206,184,86))*rng.uniform(.6,1.2))
ab('kaetzchen',b,544,1536,64,256)
ab('loewen',kopf(192,42,1.,.10,lambda t:np.minimum(t*6+.4,1)*np.where(t>.97,.0,.95),rgb(246,196,18),rgb(236,164,10),3,rgb(236,170,14),.16,60),640,1536,192,192)
b=neu(192,192);w=b.a.shape[0]
for i in range(130):
    a=i*2.39996;d=np.sqrt((i+.5)/130)*w*.40;p=(w*.5+np.cos(a)*d,w*.5+np.sin(a)*d);linie(b,[(w*.5,w*.5),p],.9,.8,rgb(196,192,180))
    for k in range(9):e=k*.698;linie(b,[p,(p[0]+np.cos(e)*w*.055,p[1]+np.sin(e)*w*.055)],.8,.6,rgb(240,234,212))
linie(b,[(w*.5,w*.5),(w*.5+.1,w*.5)],w*.05,w*.05,rgb(120,104,76));b.a=np.clip(cv2.GaussianBlur(b.a.astype(np.float32),(0,0),1.2)*1.25,0,1);ab('puste',b,832,1536,192,192)
ab('scharbock',kopf(128,9,1.,.36,ei(.7,.4),rgb(244,206,20),None,1,rgb(214,180,30),.22,50,basis=.12),1024,1536,128,128)
b=neu(96,256);w,h=b.a.shape[::-1];setz(b,blatt(h*.95,w*.98,lambda t:ei(.72,.30)(t)*(.44+.56*np.abs(((t*6.5)%1)-.0)**.8),rgb(84,116,44),None,rgb(170,164,110),6,60,s=101,rippe=1.6),w*.5,h-4,0);ab('loewenblatt',b,1152,1536,96,256)
b=neu(128,128);w=b.a.shape[0];l=blatt(w*.80,w*.92,lambda t:np.sqrt(np.clip(1-(2*t**1.25-1)**2,0,1))**.8,rgb(66,112,40),None,rgb(120,150,78),5,42,s=103);setz(b,l,w*.5,w*.86,0);linie(b,[(w*.5,w*.99),(w*.5,w*.80)],4,4,rgb(110,136,70));ab('herzblatt',b,1248,1536,128,128)
yy,xx=np.mgrid[0:256,0:48].astype(np.float32);u_=np.abs(xx-23.5)/24;A.c[1536:1792,1720:1768]=np.clip(.80+.16*np.cos(xx*1.15)*.5-.22*np.exp(-(u_/.10)**2)+.10*u_+.10*(rausch(256,48,3,7)-.5),0,1)[...,None];A.a[1536:1792,1720:1768]=1;UV['halm']=[1724/S,1540/S,1764/S,1788/S]
A.c[1536:1568,1392:1424]=1;A.a[1536:1568,1392:1424]=1;UV['weiss']=[1404/S,1548/S,1412/S,1556/S]
if __name__=='__main__':
    from PIL import Image;import json
    a=A.a;rg=A.c/np.maximum(a[...,None],1e-3);m=a>.4;acc=A.c.copy();out=np.where(m[...,None],rg,0)
    for g in(1,2,4,8):
        P=cv2.GaussianBlur(A.c,(0,0),g);q=cv2.GaussianBlur(a,(0,0),g);n=(~m)&(q>1e-3);out[n]=(P/np.maximum(q[...,None],1e-6))[n];m|=n
    O='/home/claude/spiel/natur/';Image.fromarray(np.dstack([out*255,np.clip(a*1.1,0,1)*255]).clip(0,255).astype(np.uint8),'RGBA').save(O+'flor.webp',quality=84,alpha_quality=85,method=5)
    N=NM/np.maximum(np.linalg.norm(NM,axis=2,keepdims=True),1e-6);Image.fromarray(cv2.resize((N*127.5+127.5),(1024,1024),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)).save(O+'flor_n.jpg',quality=84);json.dump(UV,open('/home/claude/bau/flora/uv.json','w'))
    np.savez_compressed('/tmp/atlas.npz',rgb=(out*255).clip(0,255).astype(np.uint8),a=(np.clip(a*1.1,0,1)*255).astype(np.uint8));cv2.imwrite('/tmp/flor.jpg',cv2.resize((out[...,::-1]*a[...,None]+.28*(1-a[...,None]))*255,(1500,1500),interpolation=cv2.INTER_AREA))
