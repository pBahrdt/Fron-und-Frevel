# Heimische Pflanzen als Netze: Straeucher, Wiesenkraeuter. Masse in Metern. Farben: Punktfarbe mal Kachel
import sys,json;sys.path[:0]=['/home/claude/bau/flora','/home/claude/bau/baum'];import numpy as np,cv2
UV=json.load(open('/home/claude/bau/flora/uv.json'));rng=np.random.default_rng(4);nm=lambda v:np.array(v,float)/max(1e-9,np.linalg.norm(v));Y=np.array([0,1.,0]);V=lambda *a:np.array(a,float);rgb=lambda *v:np.array(v)/255
ST=rgb(104,128,62);HOLZ=rgb(104,86,64);U=rng.uniform
class Netz:
    def __init__(s):s.T=[[],[],[],[],[]]
    def add(s,P,N,Uv,C,I):b=sum(len(p) for p in s.T[0]);[s.T[k].append(np.asarray(x,float)) for k,x in enumerate((P,N,Uv,C))];s.T[4].append(np.asarray(I)+b)
    def aus(s):return[np.concatenate(x) for x in s.T]
    def __len__(s):return len(s.T[0])
def quer(d):a=np.cross(d,Y);return nm(a if np.linalg.norm(a)>.05 else V(1,0,0))
def rohr(M,P,r0,r1,f,seg=4,f1=None):
    P=[np.asarray(p,float) for p in P];n=len(P);u=UV['weiss'];uv=[(u[0]+u[2])/2,(u[1]+u[3])/2];Q=[];N=[];C=[];I=[];f1=f if f1 is None else f1
    for i,p in enumerate(P):
        d=nm(P[min(n-1,i+1)]-P[max(0,i-1)]);a=quer(d);b=np.cross(d,a);t=i/(n-1);r=r0+(r1-r0)*t
        for k in range(seg):w=k/seg*6.2832;e=a*np.cos(w)+b*np.sin(w);Q.append(p+e*r);N.append(e);C.append(np.array(f)*(1-t)+np.array(f1)*t)
    for i in range(n-1):
        for k in range(seg):a,b=i*seg+k,i*seg+(k+1)%seg;I+=[a,b,a+seg,b,b+seg,a+seg]
    M.add(Q,N,[uv]*len(Q),C,I)
def karte(M,p,d,L,B,kach,biege=.15,hell=1.,oben=None,n=2,ton=None,anker=.5,auf=.7,schieb=0.,spieg=None,falt=0.):
    """Blattkarte ab p in Richtung d, unterer Rand = Ansatz; biege: Durchhang"""
    d=nm(d);s=quer(d) if oben is None else nm(np.cross(d,oben));up=nm(np.cross(s,d));u=UV[kach];fl=(rng.random()<.5) if spieg is None else spieg;P=[];N=[];Uv=[];C=[];I=[];ton=np.ones(3) if ton is None else np.array(ton);k=3 if falt else 2
    for i in range(n+1):
        t=i/n;q=p+d*L*(t-schieb)-Y*L*biege*t*t
        for c in range(k):e=c/(k-1)-(1-anker if fl else anker);P.append(q+s*B*e+up*falt*B*abs(e)*2);N.append(nm(up*(1-auf)+Y*auf+s*e*.5+d*(t-.3)*.35));v=c/(k-1);Uv.append([u[0]+(u[2]-u[0])*(1-v if fl else v),u[3]+(u[1]-u[3])*t]);C.append(ton*hell)
    for i in range(n):
        for c in range(k-1):a=i*k+c;I+=[a,a+1,a+k,a+1,a+k+1,a+k]
    M.add(P,N,Uv,C,I)
def zweigkarte(M,p,d,L,B,kach,fuss,**k):
    """Kachel mit liegendem Zweig: links der Ansatz in Hoehe fuss"""
    d=nm(d);s=quer(d);s=nm(s*np.cos(k.get('roll',0))+np.cross(d,s)*np.sin(k.get('roll',0)));up=np.cross(s,d);up=up if up[1]>0 else -up;u=UV[kach];fl=rng.random()<.5;P=[];N=[];Uv=[];C=[];n=2;h=k.get('hell',1.);b=k.get('biege',.14)
    for i in range(n+1):
        t=i/n;q=p+d*L*t-Y*L*b*t*t
        for v in(0,1):e=(v-(1-fuss))*(1 if fl else -1);P.append(q+s*B*e);N.append(nm(up*.4+Y*.7+s*e*.5+d*(t-.3)*.4));Uv.append([u[0]+(u[2]-u[0])*t,u[3]+(u[1]-u[3])*v]);C.append(np.array(k.get('ton',(1,1,1)))*h)
    M.add(P,N,Uv,C,[0,1,2,1,3,2,2,3,4,3,5,4])
def scheibe(M,p,n,R,kach,kegel=.12,ton=(1,1,1),k=6,roll=None):
    n=nm(n);a=quer(n);b=np.cross(n,a);u=UV[kach];c=[(u[0]+u[2])/2,(u[1]+u[3])/2];hu=(u[2]-u[0])/2;hv=(u[3]-u[1])/2;ro=U(0,6.28) if roll is None else roll;P=[p-n*R*kegel];N=[n];Uv=[c];I=[];f=1/np.cos(np.pi/k)
    for i in range(k):w=i/k*6.2832;ff=f if k<8 else 1.02;P.append(p+(a*np.cos(w+ro)+b*np.sin(w+ro))*R*ff);N.append(nm(n+(a*np.cos(w+ro)+b*np.sin(w+ro))*.45));Uv.append([c[0]+hu*np.clip(np.cos(w)*ff,-1,1),c[1]+hv*np.clip(np.sin(w)*ff,-1,1)]);I+=[0,1+i,1+(i+1)%k]
    M.add(P,N,Uv,[np.array(ton)]*len(P),I)
def kugel(M,p,r,h,f,f2=None,k=5,ach=Y,fl=0.):
    a=quer(ach);b=np.cross(ach,a);u=UV['weiss'];uv=[(u[0]+u[2])/2,(u[1]+u[3])/2];P=[p-ach*h];N=[-ach];C=[np.array(f)];I=[];R=[(-.45,.88),(.45,.88)] if k>3 else [(0,1.)];f2=f if f2 is None else f2
    for j,(y,q) in enumerate(R):
        for i in range(k):w=(i+.5*j)/k*6.2832;e=a*np.cos(w)+b*np.sin(w);P.append(p+ach*y*h+e*r*q*(1+fl*(-1)**i));N.append(nm(e*q+ach*y));C.append(np.array(f2)*(.9+.2*rng.random()))
    P.append(p+ach*h);N.append(ach);C.append(np.array(f));z=len(P)-1;I=[]
    for i in range(k):I+=[0,1+(i+1)%k,1+i]
    if len(R)>1:
        for i in range(k):a_,b_=1+i,1+(i+1)%k;I+=[a_,b_,a_+k,b_,b_+k,a_+k]
    o=1+(len(R)-1)*k
    for i in range(k):I+=[o+i,o+(i+1)%k,z]
    M.add(P,N,[uv]*len(P),C,I)
def bogen(p,d,L,fall,n=6,wank=.05):
    P=[np.array(p,float)];d=nm(d)
    for i in range(n):d=nm(d-Y*fall/n+rng.normal(0,wank,3));P.append(P[-1]+d*L/n)
    return P
def auf(P,t):f=t*(len(P)-1);i=min(len(P)-2,int(f));return P[i]+(P[i+1]-P[i])*(f-i),nm(P[i+1]-P[i])
rad=lambda w,h=0.:V(np.cos(w),h,np.sin(w))
def neu(q):return{k:Netz() for k in'hlbfk'}
# ---------- Straeucher; q=1 nah, sonst Anteil fuer die ferne Stufe
def hasel(q):
    G=neu(q);sk=1/np.sqrt(q)**1.1
    for i in range(int(12*max(q,.8))):
        w=i*2.4+U(-.3,.3);L=U(2.1,3.3);P=bogen(rad(w)*U(.05,.22),rad(w,U(2.0,4.4)),L,U(.35,.95),7,.05);rohr(G['h'],P,U(.016,.028),.006,rgb(112,98,78),4 if q==1 else 3,rgb(98,80,56));n=int(19*q)
        for j in range(n):
            t=.24+.76*(j+U(0,.6))/n;p,d=auf(P,min(.995,t));a=w+U(-1.9,1.9)+(3.14 if rng.random()<.3 else 0);dd=nm(rad(a,U(.05,.6))+d*.35);l=U(.12,.42)*(1.15-t*.5);e=p+dd*l
            if q==1:rohr(G['h'],[p,e],.0045,.0028,rgb(110,92,66),3)
            he=.62+.42*min(1,np.hypot(e[0],e[2])/.9)*U(.85,1.1)
            for k in range(2 if q==1 else 1):zweigkarte(G['l'],p+dd*l*(.35+.6*k),nm(dd+V(*rng.normal(0,.35,3))),U(.30,.42)*sk,U(.21,.29)*sk,'haselzweig',.40,roll=U(-1.2,1.2),hell=he,ton=(U(.92,1.08),U(.95,1.05),U(.9,1.1)))
            if j%4==1 and(q==1 or j%8==1):
                g=1 if q==1 else 1.5
                for k in range(1 if q<1 else rng.integers(1,4)):o=e+V(*rng.normal(0,.013,3))-Y*.015;kugel(G['f'],o,.0085*g,.0092*g,rgb(168,116,62),rgb(158,104,52),4 if q==1 else 3);karte(G['f'],o+Y*.016,-Y+V(*rng.normal(0,.3,3)),.030*g,.034*g,'huelle',0,n=1)
            if j%3==0:
                for k in range(3 if q==1 else 1):karte(G['k'],e-V(*rng.normal(0,.012,3)),-Y+V(*rng.normal(0,.08,3)),.058*(1 if q==1 else 1.5),.015*(1 if q==1 else 2.4),'kaetzchen',0,n=1)
    return G
def rose(q):
    G=neu(q);sk=1/np.sqrt(q)**1.1
    for i in range(int(17*max(q,.75))):
        w=i*2.4+U(-.3,.3);P=bogen(rad(w)*U(.03,.16),rad(w,U(2.2,4.2)),U(1.6,2.7),U(1.5,2.6),9,.05);rohr(G['h'],P,.011,.0035,rgb(110,92,58),4 if q==1 else 3,rgb(112,120,66));n=int(23*q)
        for j in range(n):
            t=.12+.88*(j+U(0,.6))/n;p,d=auf(P,min(.995,t));a=np.arctan2(d[2],d[0])+rng.choice([-1,1])*U(.5,1.5);dd=nm(rad(a,U(.15,.9))+d*.3);l=U(.10,.30);e=p+dd*l
            if q==1:rohr(G['h'],[p,e],.0032,.0018,rgb(112,118,62),3)
            he=.66+.36*min(1,(np.hypot(e[0],e[2])+max(0,e[1]-.8)*.5)/1.0)
            zweigkarte(G['l'],p+dd*l*.2,nm(dd+V(*rng.normal(0,.25,3))),U(.30,.40)*sk,U(.15,.20)*sk,'rosenzweig',.40,roll=U(-1.3,1.3),hell=he)
            if rng.random()<.50:
                g=1 if q==1 else 1.55
                for k in range(rng.integers(1,4) if q==1 else 1):
                    o=e+V(*rng.normal(0,.020,3));ax=nm(V(*rng.normal(0,.5,3))+(-Y*.7));rohr(G['h'],[e,o],.0013,.0012,rgb(116,96,54),3) if q==1 else None;f=rgb(186,30,16)*U(.78,1.12);kugel(G['f'],o+ax*.010,.0066*g,.0112*g,f,f*V(1.05,1.25,1.1),4 if q==1 else 3,ax);kugel(G['f'],o+ax*.0225*g,.0022*g,.003*g,rgb(46,34,24),None,3)
            if rng.random()<.32:o=e+dd*.03+Y*.02;scheibe(G['b'],o,nm(dd*.6+Y),.024*(1 if q==1 else 1.5),'wildrose',.25)
    return G
def himbeere(q):
    G=neu(q);sk=1/np.sqrt(q)**1.1
    for i in range(int(25*max(q,.7))):
        w=i*2.4+U(-.4,.4);r=.62*np.sqrt((i+.5)/25);P=bogen(rad(w)*r,rad(w+U(-1,1),U(4,9)),U(.95,1.6),U(.25,.75),6,.05);rohr(G['h'],P,.0052,.0026,rgb(134,108,72),4 if q==1 else 3,rgb(120,128,72));n=max(3,int(14*q))
        for j in range(n):
            t=.18+.82*(j+U(0,.5))/n;p,d=auf(P,min(.995,t));a=j*2.4+w;dd=nm(rad(a,U(.1,1.0)));L=U(.15,.20)*sk*(1-.35*max(0,t-.7)/.3);karte(G['l'],p,dd,L,L*.92,'himbeer1',U(.18,.42),.66+.36*min(1,t*.9+.2),ton=(U(.94,1.06),1,U(.9,1.08)))
            if t>.55 and rng.random()<.5:
                g=1 if q==1 else 1.6
                for k in range(rng.integers(1,4) if q==1 else 1):o=p+dd*U(.03,.09)-Y*U(.0,.045)+V(*rng.normal(0,.012,3));reif=rng.random();f=rgb(196,34,58) if reif>.28 else rgb(214,120,92) if reif>.12 else rgb(176,186,120);rohr(G['h'],[p,o+Y*.008],.0010,.0009,ST,3) if q==1 else None;kugel(G['f'],o,.0076*g,.0086*g,f*U(.85,1.08),f*V(.82,.70,.78),5 if q==1 else 3,Y,.10)
                if rng.random()<.5:scheibe(G['b'],p+dd*.05+Y*.01,dd+Y*.4,.0085*(1 if q==1 else 1.7),'brombluete',.2)
    return G
def brombeere(q):
    G=neu(q);sk=1/np.sqrt(q)**1.1
    for i in range(int(18*max(q,.75))):
        w=i*2.4+U(-.4,.4);P=bogen(rad(w)*U(.0,.35),rad(w,U(1.1,2.6)),U(1.5,2.5),U(1.9,3.1),9,.06);P=[V(p[0],max(p[1],.025),p[2]) for p in P];rohr(G['h'],P,.0072,.0030,rgb(116,70,58),4 if q==1 else 3,rgb(106,112,60));n=max(3,int(24*q))
        for j in range(n):
            t=.10+.90*(j+U(0,.5))/n;p,d=auf(P,min(.995,t));a=np.arctan2(d[2],d[0])+(-1)**j*U(.7,1.7);dd=nm(rad(a,U(.2,1.6)));L=U(.15,.205)*sk;karte(G['l'],p,dd,L,L*.98,'brombeer1',U(.12,.34),.66+.36*min(1,p[1]*.7+.35),ton=(U(.92,1.1),1,U(.9,1.05)))
            if t>.42 and rng.random()<.34:
                g=1 if q==1 else 1.6;b=p+nm(dd+Y*.8)*U(.05,.10);rohr(G['h'],[p,b],.0015,.0012,ST,3) if q==1 else None
                for k in range(rng.integers(2,6) if q==1 else 1):reif=rng.random();f=rgb(26,16,30) if reif>.38 else rgb(142,26,34) if reif>.14 else rgb(126,142,72);o=b+V(*rng.normal(0,.014,3));kugel(G['f'],o,.0078*g,.0092*g,f,f*V(1.7,1.4,1.7) if reif>.38 else f*.8,5 if q==1 else 3,Y,.12)
                if rng.random()<.6:scheibe(G['b'],b,dd*.5+Y,.0125*(1 if q==1 else 1.6),'brombluete',.2)
    return G
# ---------- Wiesenkraeuter: kleine Trupps
def rosette(M,p,n,L,B,kach,st=.5,ton=(1,1,1),anf=.0):
    for i in range(n):w=i*2.4+U(-.3,.3);karte(M,p+rad(w)*.004,rad(w,U(st*.6,st*1.5)),L*U(.75,1.1),B*U(.85,1.1),kach,U(.25,.6),U(.8,1.04),ton=ton)
def hoch(M,p,h,r=.0012,neig=.10,f=ST,n=3,fall=.0):P=bogen(p,Y+V(rng.normal(0,neig),0,rng.normal(0,neig)),h,fall,n,.03);rohr(M,P,r,r*.7,f,3);return P
def trupp(n,r,fn):
    M=Netz()
    for i in range(n):w=i*2.4+U(-.5,.5);d=r*np.sqrt((i+.3)/n);fn(M,rad(w)*d,i)
    return M
G_=V(.92,1.0,.86)
def k_gaense(M,p,i):rosette(M,p,6,.032,.012,'lanzett1',.35);[scheibe(M,hoch(M,p+rad(k*2.1)*.006,U(.05,.095),.0008)[-1],Y+rad(U(0,6.28))*U(.1,.5),U(.009,.0115),'gaense',.16) for k in range(1+i%2)]
def k_loewen(M,p,i):
    rosette(M,p,8,U(.13,.18),.040,'loewenblatt',.35)
    for k in range(2):
        e=hoch(M,p,U(.10,.20),.0018,.16,rgb(150,128,84))[-1]
        if i%3==2 and k:[karte(M,e-Y*.022+rad(w)*0,Y,.044,.044,'puste',0,n=1,oben=rad(w)) for w in(0,1.05,2.1)]
        else:scheibe(M,e+Y*.004,Y+rad(U(0,6))*.25,U(.016,.021),'loewen',.05);scheibe(M,e-Y*.002,-Y,.009,'weiss',.6,rgb(92,112,56),5)
def k_scharbock(M,p,i):
    for k in range(6):w=k*2.4;e=p+rad(w)*U(.03,.06)+Y*U(.03,.06);rohr(M,[p,e],.0010,.0009,ST,3);karte(M,e,rad(w,.25),.036,.036,'herzblatt',.1,U(.85,1.05),n=1)
    for k in range(2):scheibe(M,hoch(M,p,U(.07,.12),.0009,.2)[-1],Y+rad(U(0,6))*.4,.0135,'scharbock',.15)
def k_schaum(M,p,i):
    rosette(M,p,4,.06,.022,'feder1',.4);e=hoch(M,p,U(.22,.34),.0013,.07);o=e[-1]
    for k in range(9):a=k*2.4;q=o-Y*.012*(k*.5)+rad(a,.3)*(.008+.0035*k);scheibe(M,q,rad(a,.9),.0088,'schaum',.15,k=4)
def k_primel(M,p,i):rosette(M,p,7,.10,.040,'lanzett1',.5,(1.02,1.05,.9));e=hoch(M,p,U(.12,.20),.0017,.08,rgb(140,152,96))[-1];[karte(M,e-Y*.012,Y+rad(w)*.05,.046,.050,'primel',0,n=1,oben=rad(w)) for w in(0,1.57)]
def k_hahnenfuss(M,p,i):
    rosette(M,p,4,.10,.09,'feder1',.8,(.85,1.05,.75));P=hoch(M,p,U(.32,.52),.0013,.10);
    for k in range(4):q,d=auf(P,.45+.18*k);e=q+nm(rad(k*2.4+i,1.6))*U(.05,.12);rohr(M,[q,e],.0009,.0007,ST,3);scheibe(M,e,Y+rad(k*2.4)*.45,U(.0095,.0125),'hahnenfuss',.45,k=5)
def k_marg(M,p,i):
    rosette(M,p,4,.07,.020,'lanzett1',.5);P=hoch(M,p,U(.34,.52),.0015,.07)
    for k in range(5):q,d=auf(P,.12+.14*k);karte(M,q,rad(k*2.4,.9),.045,.012,'lanzett1',.2,n=1)
    scheibe(M,P[-1],Y+rad(U(0,6))*U(.1,.6),U(.021,.026),'margerite',.10,k=8)
def k_klee(M,p,i):
    P=hoch(M,p,U(.14,.26),.0012,.16)
    for k in range(6):q,d=auf(P,.15+.13*k);w=k*2.4;e=q+nm(rad(w,.5))*U(.02,.05);rohr(M,[q,e],.0008,.0007,ST,3);scheibe(M,e,Y+rad(w)*.35,U(.017,.024),'klee1',.12,k=6)
    o=P[-1];[karte(M,o-Y*.012,Y+rad(w)*.06,.032,.031,'kleekopf',0,n=1,oben=rad(w)) for w in(.3,1.35,2.4)]
def k_salbei(M,p,i):
    rosette(M,p,6,.13,.055,'lanzett1',.35,(.9,.98,.9));
    for k in range(1+i%2):e=hoch(M,p,U(.20,.32),.0017,.10,rgb(104,108,72))[-1];[karte(M,e-Y*.02,Y,.145,.044,'salbei',0,n=1,oben=rad(w)) for w in(0,1.05,2.1)]
def k_glocke(M,p,i):
    P=hoch(M,p,U(.28,.44),.0010,.12)
    for k in range(5):q,d=auf(P,.42+.145*k);w=k*2.4+i;e=q+nm(rad(w,.8))*U(.025,.055);rohr(M,[q,e],.0008,.0006,ST,3);[karte(M,e+Y*.002,-Y*.8+rad(w)*.45,.024,.020,'glocke',0,n=1,oben=rad(z),spieg=False) for z in(w,w+1.57)]
def k_mohn(M,p,i):
    rosette(M,p,5,.12,.035,'feder1',.8,(.95,1.02,1.));[scheibe(M,hoch(M,p,U(.34,.55),.0011,.16,rgb(112,128,76))[-1],Y+rad(U(0,6))*U(.2,.7),U(.028,.036),'mohn',.42,k=8) for k in range(1+i%2)]
def k_korn(M,p,i):
    P=hoch(M,p,U(.38,.60),.0011,.08,rgb(120,136,104));[karte(M,auf(P,.1+.13*k)[0],rad(k*2.4,1.3),.075,.009,'lanzett1',.2,n=1,ton=(.9,1.,1.05)) for k in range(6)]
    o=P[-1];kugel(M,o,.0055,.008,rgb(104,112,78),None,5);scheibe(M,o+Y*.010,Y+rad(U(0,6))*.35,U(.017,.021),'kornblume',.25,k=8)
def k_flocken(M,p,i):
    P=hoch(M,p,U(.30,.52),.0015,.09,rgb(108,118,72));[karte(M,auf(P,.08+.14*k)[0],rad(k*2.4,.9),.075,.020,'lanzett1',.25,n=1,ton=(.86,.92,.9)) for k in range(5)]
    for t,h in((.62,.10),(1.,0)):
        q,d=auf(P,t);o=q+(nm(rad(i*1.7,2.2))*h if h else 0);h and rohr(M,[q,o],.0011,.0009,ST,3);[karte(M,o-Y*.008,Y+rad(w)*.05,.036,.037,'flockseite',0,n=1,oben=rad(w)) for w in(.2,1.25,2.3)];scheibe(M,o+Y*.022,Y,.016,'flocken',.2,k=8)
def k_garbe(M,p,i):
    P=hoch(M,p,U(.28,.52),.0017,.06,rgb(112,118,82));[karte(M,auf(P,.05+.14*k)[0],rad(k*2.4,.9),.085,.021,'feder1',.25,n=1,ton=(.95,1.,.95)) for k in range(6)];o=P[-1]
    for k in range(5):e=o+rad(k*1.26,.0)*.022+Y*U(.010,.016);rohr(M,[o-Y*.03,e],.0008,.0007,rgb(120,124,88),3)
    scheibe(M,o+Y*.014,Y,U(.034,.044),'schafgarbe',-.12,k=8)
def k_moehre(M,p,i,nest=0):
    P=hoch(M,p,U(.38,.66),.0019,.07,rgb(116,130,78) if not nest else rgb(142,122,84));[karte(M,auf(P,.03+.13*k)[0],rad(k*2.4,.9),.12,.055,'feder1',.3,n=1,ton=(1,1,.95) if not nest else (1.4,1.0,.6)) for k in range(5)]
    for t,h in((.6,.13),(1.,0)):
        q,d=auf(P,t);o=q+(nm(rad(i*1.9,2.))*h if h else 0);h and rohr(M,[q,o],.0013,.001,ST,3)
        if nest:[karte(M,o-Y*.010,Y,.050,.048,'nest',0,n=1,oben=rad(w)) for w in(0,1.05,2.1)]
        else:
            for k in range(6):rohr(M,[o-Y*.022,o+rad(k*1.05)*.026],.0007,.0006,ST,3)
            scheibe(M,o,Y,U(.036,.050),'moehre',-.05,k=8)
def k_zeitlose(M,p,i):
    for k in range(1+i%3):o=p+rad(k*2.2)*.014;[karte(M,o-Y*.01+V(0,0,0),Y+rad(U(0,6))*.14,U(.10,.13),.066,'zeitlose',0,n=1,auf=1.,oben=rad(w+i)) for w in(0,1.05,2.1)]
def k_wegerich(M,p,i):rosette(M,p,8,.13,.024,'wegerich1',1.1);[karte(M,hoch(M,p,U(.14,.28),.0008,.14)[-1]-Y*.012,Y,.036,.022,'wegkopf',0,n=1,oben=rad(k)) for k in range(3)]
def k_ampfer(M,p,i):rosette(M,p,5,.09,.026,'lanzett1',.8);e=hoch(M,p,U(.24,.36),.0016,.05,rgb(136,92,62))[-1];[karte(M,e-Y*.03,Y,.20,.066,'ampfer',0,n=1,oben=rad(w)) for w in(0,1.57)]
def k_anemone(M,p,i):
    e=hoch(M,p,U(.08,.12),.0009,.1,rgb(132,110,78))[-1];[karte(M,e,rad(k*2.09+i,.25),.052,.046,'feder1',.2,n=1,ton=(.8,1.05,.8)) for k in range(3)];scheibe(M,hoch(M,e,.035,.0007,.15)[-1],Y+rad(i)*.45,U(.014,.018),'anemone',.18)
def k_kleeblatt(M,p,i):
    for k in range(3):e=hoch(M,p,U(.04,.09),.0007,.35)[-1];scheibe(M,e,Y+rad(U(0,6))*.35,U(.014,.021),'klee1',.10,k=6)
KR=dict(gaense=(k_gaense,9,.22),loewen=(k_loewen,3,.26),scharbock=(k_scharbock,6,.22),schaum=(k_schaum,6,.24),primel=(k_primel,4,.24),hahnenfuss=(k_hahnenfuss,5,.26),margerite=(k_marg,6,.24),klee=(k_klee,7,.22),salbei=(k_salbei,4,.24),glocke=(k_glocke,5,.22),mohn=(k_mohn,4,.28),kornblume=(k_korn,5,.24),flocken=(k_flocken,4,.24),garbe=(k_garbe,5,.24),moehre=(k_moehre,4,.26),nest=(lambda M,p,i:k_moehre(M,p,i,1),3,.24),zeitlose=(k_zeitlose,5,.26),wegerich=(k_wegerich,3,.22),ampfer=(k_ampfer,4,.24),anemone=(k_anemone,10,.28),kleeblatt=(k_kleeblatt,16,.24))
# ---------- Graeser: Horste aus einzelnen Halmen, Hoehe 1 (im Spiel skaliert)
def halm(M,p,w,L,b,f,f2,fall,st=1.6,seg=3,knick=0):
    d=nm(rad(w,st));s=nm(np.cross(d,Y));u=UV['halm'];P=[];N=[];Uv=[];C=[];I=[];q=np.array(p,float)
    for i in range(seg+1):
        t=i/seg;br=b*(1-t**2.6)*(.8+.4*min(1,t*3));n=nm(np.cross(s,d));n=n if n[1]>0 else -n;c=np.array(f)*(1-t)+np.array(f2)*t;c=c*(.70+.38*min(1,t*2.))
        for v in((-1,1) if i<seg else (0,)):P.append(q+s*br*v*.5);N.append(nm(n*.45+Y+s*v*.35));Uv.append([(u[0]+u[2])/2+(u[2]-u[0])/2*v,u[3]+(u[1]-u[3])*t]);C.append(c)
        if i<seg:q=q+d*L/seg;d=nm(d-Y*fall*(.4+t*1.4)/seg-(Y*knick if i==1 else 0));s=nm(np.cross(d,Y)) if abs(d[1])<.99 else s
    for i in range(seg-1):a=i*2;I+=[a,a+1,a+2,a+1,a+3,a+2]
    a=(seg-1)*2;I+=[a,a+1,a+2];M.add(P,N,Uv,C,I)
GR1,GR2,GR3=rgb(74,92,34),rgb(92,108,44),rgb(66,84,40);DU1,DU2=rgb(166,146,104),rgb(140,134,86)
def horst(art,viel=1.):
    M=Netz();n,br,Lm,st,fa=dict(fein=(52,.015,1.02,2.7,1.5),breit=(42,.026,1.05,1.7,2.3),stroh=(40,.014,1.05,2.2,1.7),stroh2=(44,.012,1.06,3.0,1.4),aehre=(34,.017,.66,1.8,1.7),klee=(18,.016,.62,1.6,1.8))[art];n=int(n*viel)
    for i in range(n):
        w=i*2.4+U(-.4,.4);t=np.sqrt((i+.5)/n);L=Lm*U(.62,1.08)*(1-.42*t);dr=art in('stroh','stroh2');f=[GR1,GR2,GR3][i%3]*U(.85,1.15);f2=f*V(1.18,1.12,.95)
        if dr and i%4:f=[DU1,DU2][i%2]*U(.8,1.1);f2=f*1.06
        elif rng.random()<.13:f,f2=DU2*.9,DU1*U(.8,1.)
        halm(M,rad(w)*t*.13,w+U(-.5,.5),L,br*U(.75,1.2),f,f2,fa*(.35+t*1.2)*U(.6,1.3),st*(1.5-t)+.25,knick=.8 if dr and rng.random()<.3 else 0)
    if art in('aehre','stroh2'):
        for i in range(6 if art=='aehre' else 3):
            w=i*2.4;c=rgb(128,126,72) if art=='aehre' else rgb(168,148,104);P=bogen(rad(w)*.04,rad(w,U(5,9)),.72*U(.85,1.1),.12,3,.02);rohr(M,P,.0055,.004,c,3);k=['rispe1','rispe2','rispe3'][i%3];[karte(M,P[-1]-Y*.10+nm(P[-1]-P[-2])*0,nm(P[-1]-P[-2]),.34,.12,k,.05,n=1,oben=rad(z),ton=(1,1,.95)) for z in(w,w+1.57)]
    if art=='klee':
        for i in range(12):w=i*2.4;q=rad(w)*.30*np.sqrt((i+.5)/12)+Y*U(.12,.34);rohr(M,[V(q[0]*.6,0,q[2]*.6),q],.004,.003,ST,3);scheibe(M,q,Y+rad(w)*.3,U(.075,.105),'klee1',.10,k=6)
    return M
BIN=bytearray();J={}
def raus(M,m,t='l'):
    P,N,Uv,C,I=M.aus();assert len(P)<65536;N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);r={'m':m,'n':len(P),'i':len(I)}
    for k,a in(('p',P.astype(np.float32)),('q',np.c_[N*127,np.zeros(len(N))].astype(np.int8)),('u',np.clip(Uv*65535,0,65535).astype(np.uint16)),('c',np.c_[np.clip(C*127,0,255),np.full(len(C),dict(l=0,h=1,b=1,k=1,f=2)[t])].astype(np.uint8)),('f',I.astype(np.uint16))):
        while len(BIN)%4:BIN.append(0)
        r[k]=len(BIN);BIN.extend(a.tobytes())
    return r
if __name__=='__main__':
    from astwerk import kachel;from PIL import Image
    MAT=dict(h='zweig',l='flor',b='flor',f='frucht',k='flor')
    for n,f in(('hasel',hasel),('rose',rose),('himbeere',himbeere),('brombeere',brombeere)):
        for v in(0,1):
            nah,fern=f(1),f(.45);J[f'{n}_{v}']=[[{**raus(G[k],MAT[k],k),'t':k} for k in'hlbfk' if len(G[k])] for G in(nah,fern)];print(n,v,[[(g['t'],g['i']//3) for g in st] for st in J[f'{n}_{v}']])
    z=np.load('/tmp/atlas.npz');rg,al=z['rgb'],z['a'];T=np.ascontiguousarray(np.dstack([rg[...,::-1],al]));A=np.zeros((256,2048,4),np.uint8);kar={};x=0;DB=[]
    for n,(fn,k,r) in KR.items():
        M=trupp(k,r,fn);P,N,Uv,C,I=M.aus();g=raus(M,'flor');g['t']='l';h=P[:,1].max()*1.03;b=max(np.abs(P[:,0]).max(),np.abs(P[:,2]).max())*1.02
        # Fernkarte aus dem Netz gerechnet: Farbe je Dreieck vorher in die Textur einrechnen
        F=I.reshape(-1,3).astype(int);pm=None;W=96;zb=[]
        fr=C[F].mean(1);gr={}
        for i,c in enumerate(np.round(fr*8).astype(int)):gr.setdefault(tuple(c),[]).append(i)
        te=[dict(P=np.ascontiguousarray(P,np.float32),U=np.ascontiguousarray(Uv,np.float32),F=np.ascontiguousarray(F[i].reshape(-1),np.uint32),T=np.ascontiguousarray(np.dstack([np.clip(T[...,:3]*(np.array(c)[::-1]/8),0,255).astype(np.uint8),T[...,3]]))) for c,i in gr.items()]
        pm,a=kachel(te,V(0,h/2,0),(V(1,0,0),V(0,.985,-.17),V(0,.17,.985)),b,h/2,W-4,252,rmax=1e-5,SS=4);a_=np.clip(a*1.7,0,1);c_=pm/np.maximum(a[...,None],1e-3)*(a[...,None]>.02);bl=cv2.GaussianBlur(pm,(0,0),3)/np.maximum(cv2.GaussianBlur(a,(0,0),3)[...,None],1e-3);c_=np.where(a[...,None]>.02,c_,bl);A[2:254,x+2:x+W-2]=np.dstack([c_[...,::-1],a_*255]).clip(0,255);u=[(x+2)/2048,1794/2048,(x+W-2)/2048,2046/2048];x+=W
        Q=Netz()
        for w in(.3,1.87):
            s=rad(w)*b;Q.add([-s,s,s+Y*h,-s+Y*h],[nm(Y+rad(w+1.57)*.2)]*4,[[u[0],u[3]],[u[2],u[3]],[u[2],u[1]],[u[0],u[1]]],[np.ones(3)]*4,[0,1,2,0,2,3])
        g2=raus(Q,'flor');g2['t']='l';J['w_'+n]=[[g],[g2]];DB.append((n,g['i']//3))
    print(DB,x);im=np.asarray(Image.open('/home/claude/spiel/natur/flor.webp').convert('RGBA')).copy();im=np.dstack([rg,al]);im[1792:2048]=A;Image.fromarray(im,'RGBA').save('/home/claude/spiel/natur/flor.webp',quality=86,alpha_quality=88,method=5)
    open('/home/claude/spiel/natur/flora.bin','wb').write(BIN);json.dump(J,open('/home/claude/spiel/natur/flora.json','w'),separators=(',',':'));print(len(BIN)//1024,'KB');cv2.imwrite('/tmp/karten.png',(A[...,2::-1]*(A[...,3:]/255.)+90*(1-A[...,3:]/255.)))
    # Graeser: Netze und die daraus gerechneten Karten fuer Mitte und Ferne
    from PIL import Image as I_;alt=I_.open('/home/claude/spiel/tex/halme.webp').convert('RGBA')
    def teile(P,C,Uv,I,q=5):
        F=I.reshape(-1,3).astype(int);u=UV['halm'];w=UV['weiss'];m=Uv[F].mean(1);hh=(m[:,0]>u[0])&(m[:,0]<u[2])&(m[:,1]>u[1])&(m[:,1]<u[3]);hh|=(m[:,0]>w[0]-.01)&(m[:,0]<w[2]+.01)&(m[:,1]>w[1]-.01)&(m[:,1]<w[3]+.01);o=[]
        G=F[hh];n=len(G);k=int(np.ceil(np.sqrt(n)));Z=6;t_=np.zeros((k*Z,k*Z,4),np.uint8);t_[...,3]=255;g=np.clip((np.arange(Z)-1)/(Z-3),0,1);c=np.clip(C[G],0,1)[:,:,::-1]*255*.9;cel=c[:,0,None,None]+(c[:,1]-c[:,0])[:,None,None]*g[None,None,:,None]+(c[:,2]-c[:,0])[:,None,None]*g[None,:,None,None]
        ii=np.arange(n);X=ii%k;Yy=ii//k
        for a_ in range(Z):
            for b_ in range(Z):t_[Yy*Z+a_,X*Z+b_,:3]=np.clip(cel[:,a_,b_],0,255)
        q0=1.5;q1=Z-1.5;U2=np.stack([np.c_[X*Z+q0,Yy*Z+q0],np.c_[X*Z+q1,Yy*Z+q0],np.c_[X*Z+q0,Yy*Z+q1]],1).reshape(-1,2)/(k*Z);o.append(dict(P=np.ascontiguousarray(P[G].reshape(-1,3),np.float32),U=np.ascontiguousarray(U2,np.float32),F=np.arange(n*3,dtype=np.uint32),T=np.ascontiguousarray(t_)))
        F=F[~hh];gr={}
        for i,c in enumerate(np.round(np.clip(C[F].mean(1),0,1.2).mean(1)*q).astype(int) if len(F) else []):gr.setdefault(int(c),[]).append(i)
        for c,i in gr.items():o.append(dict(P=np.ascontiguousarray(P,np.float32),U=np.ascontiguousarray(Uv,np.float32),F=np.ascontiguousarray(F[i].reshape(-1),np.uint32),T=np.ascontiguousarray(np.dstack([np.clip(TH[...,:3]*(c/q),0,255).astype(np.uint8),TH[...,3]]))))
        return o
    # kleine Textur fuer das Rechnen (nur der Bereich mit Halm, Rispen, Klee zaehlt)
    TH=np.ascontiguousarray(cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA));W_=np.zeros((1024,1024,4),np.uint8);HO=[('fein',2),('breit',2),('stroh',2),('stroh2',2),('aehre',2),('klee',2)];HM={}
    for a,z in HO:
        for v in range(z):M=horst(a);HM[a,v]=M.aus();J[f'g_{a}_{v}']=[[{**raus(M,'flor'),'t':'l'}]];
        print(a,len(M),J[f'g_{a}_0'][0][0]['i']//3)
    def legen(pm,a,x,y,ziel=None):
        c=pm/np.maximum(a[...,None],1e-3)
        for g in(1,2,4,9):
            q=cv2.GaussianBlur(a,(0,0),g)[...,None];c=np.where(a[...,None]>.03,c,np.where(q>1e-3,cv2.GaussianBlur(pm,(0,0),g)/np.maximum(q,1e-3),c)) if g==9 else c
        if ziel is not None:m=(c*a[...,None]).sum((0,1))/a.sum();c=c*(np.array(ziel)[::-1]/m)
        h,w=a.shape;W_[y:y+h,x:x+w]=np.dstack([c[...,::-1],np.clip(a*1.45,0,1)*255]).clip(0,255)
    for i,(a,ziel) in enumerate((('fein',(72,82,34)),('breit',(75,84,35)),('stroh',(150,136,104)),('stroh2',(140,133,92)))):
        n=[horst(a,2.2).aus()];pm,al=kachel(teile(*[n[0][k] for k in(0,3,2,4)]),V(0,.5,0),(V(1,0,0),V(0,.99,-.12),V(0,.12,.99)),.62,.5,252,254,rmax=1e-5,SS=4);legen(pm,al,2+i*256,513,ziel)
    im4=alt.crop((1024,0,1536,512)).resize((512,256),I_.LANCZOS);W_[768:1024,0:512]=np.asarray(im4)
    for i,(a,ziel,h) in enumerate((('aehre',(104,104,56),.62),('klee',(72,92,38),.36))):
        n=horst(a,1.8).aus();pm,al=kachel(teile(*[n[k] for k in(0,3,2,4)]),V(0,h,0) if i==0 else V(0,.36,0),(V(1,0,0),V(0,.99,-.12),V(0,.12,.99)),h if i==0 else .42,h if i==0 else .37,252,254,rmax=1e-5,SS=4);legen(pm,al,514+i*256,769,ziel)
    for z in(0,1):
        te=[];B_=2.0
        for i in range(84):
            a=(['stroh','stroh2','stroh'] if z else ['fein','breit','fein','aehre'])[i%(3 if z else 4)];P,N,Uv,C,I=HM[a,i%2];g=U(.42,.86)*(.62 if a=='aehre' else 1);x=U(-B_,B_);w=U(0,6.28);R_=np.array([[np.cos(w),0,np.sin(w)],[0,1,0],[-np.sin(w),0,np.cos(w)]]);Q=(P@R_.T)*V(g*.9,g,g*.9)
            for o in(-2*B_,0,2*B_):
                if abs(x+o)<B_+.7:te+=teile(Q+V(x+o,0,U(-.3,.3)),C*U(.8,1.15),Uv,I,4)
        pm,al=kachel(te,V(0,.49,0),(V(1,0,0),V(0,.995,-.08),V(0,.08,.995)),B_,.5,1024,254,rmax=1e-5,SS=3);legen(pm,al,0,1+256*z,(148,136,98) if z else (80,88,38))
    I_.fromarray(W_,'RGBA').save('/home/claude/spiel/tex/wiese.webp',quality=86,alpha_quality=88,method=5);cv2.imwrite('/tmp/wiese.jpg',(W_[...,2::-1]*(W_[...,3:]/255.)+90*(1-W_[...,3:]/255.)))
    open('/home/claude/spiel/natur/flora.bin','wb').write(BIN);json.dump(J,open('/home/claude/spiel/natur/flora.json','w'),separators=(',',':'))
    # Schautafel
    S=[]
    for n in('hasel_0','rose_0','himbeere_0','brombeere_0'):
        for st in(0,1):
            te=[]
            for g in J[n][st]:
                P=np.frombuffer(BIN,np.float32,g['n']*3,g['p']).reshape(-1,3);C=np.frombuffer(BIN,np.uint8,g['n']*4,g['c']).reshape(-1,4)[:,:3]/127.;Uv=np.frombuffer(BIN,np.uint16,g['n']*2,g['u']).reshape(-1,2)/65535.;F=np.frombuffer(BIN,np.uint16,g['i'],g['f']).reshape(-1,3).astype(np.uint32)
                if g['t'] in'bk':continue
                gr={}
                for i,c in enumerate(np.round(C[F].mean(1)*5).astype(int)):gr.setdefault(tuple(c),[]).append(i)
                te+=[dict(P=np.ascontiguousarray(P),U=np.ascontiguousarray(Uv,np.float32),F=np.ascontiguousarray(F[i].reshape(-1)),T=np.ascontiguousarray(np.dstack([np.clip(T[...,:3]*(np.array(c)[::-1]/5),0,255).astype(np.uint8),T[...,3]]))) for c,i in gr.items()]
            pm,a=kachel(te,V(0,1.45,0),(V(1,0,0),V(0,.99,-.12),V(0,.12,.99)),1.6,1.6,460,460,rmax=1e-5,SS=2);S.append(pm+90*(1-a[...,None]))
    cv2.imwrite('/tmp/busch.jpg',np.vstack([np.hstack(S[::2]),np.hstack(S[1::2])]))
