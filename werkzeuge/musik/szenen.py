# Musik und Ton fuer die Zwischenszenen: duester, abschied, folter (Schreie und Gelaechter hinter einer Tuer, ohne Worte)
import re,sys
src=open('/home/claude/bau/musik/abspann.py').read();exec(src[:src.index("A=[('D4'")])
from scipy.signal import lfilter
def leg(Z,t,y,v=1):
    i=max(0,int(t*R));e=min(len(Z),i+len(y))
    if e>i: Z[i:e]+=y[:e-i]*v
def lp(x,h,o=2): return sosfilt(butter(o,h/(R/2),output='sos'),x)
def hp(x,h,o=2): return sosfilt(butter(o,h/(R/2),'high',output='sos'),x)
def raum(x,d,hz): 
    n=int(R*d*1.6);ir=rng.normal(0,1,(2,n))*np.exp(-np.arange(n)/R*(6.9/d));ir=np.stack([lp(i,hz,1) for i in ir]);ir/=np.sqrt((ir**2).sum(1,keepdims=True));return np.stack([fftconvolve(x,i)[:len(x)] for i in ir])
def glatt(n,hz): return lp(rng.normal(0,1,n+R),hz,2)[R:]*np.sqrt(R/2/hz)
def kehle(f0,vok,hauch=.12,rauh=0.):
    # Stimmlippen (Obertoene bis 5 kHz) durch vier Formanten
    n=len(f0);f0=f0*(1+.012*glatt(n,18)+.006*glatt(n,60));ph=2*np.pi*np.cumsum(f0)/R;y=np.zeros(n)
    for k in range(1,26): y+=np.sin(k*ph+k*.7)/k**.85*np.clip((5200-k*f0)/900,0,1)
    if rauh: y*=1-rauh*.5*(1+np.sin(ph*.5+.8*glatt(n,30)))*.9;y*=1+rauh*.5*glatt(n,75)
    y+=hauch*hp(rng.normal(0,1,n),900)*3;o=np.zeros(n)
    for fr,bw,a in vok:
        r=np.exp(-np.pi*bw/R);b=[1-r];a_=[1,-2*r*np.cos(2*np.pi*fr/R),r*r];o+=a*lfilter(b,a_,y)
    return o/np.abs(o).max()
AA=[(820,130,1),(1330,160,.75),(2700,240,.45),(3500,300,.25)];AE=[(700,120,1),(1650,170,.6),(2600,240,.42),(3600,300,.2)];OH=[(520,110,1),(920,130,.6),(2500,260,.18),(3300,300,.1)]
def schrei(d,hoch,vok=AA,rauh=.5):
    n=int(d*R);u=np.arange(n)/n;f=np.interp(u,[0,.08,.3,.62,.85,1],[.48,.86,1,.93,.70,.42])*hoch;f*=1+.02*np.sin(2*np.pi*6.3*u*d)*np.clip(u*3-.6,0,1)
    e=np.interp(u,[0,.05,.35,.7,1],[0,.85,1,.75,0])**1.2;return kehle(f,vok,.16,rauh)*e
def stoehnen(d,ho=150): n=int(d*R);u=np.arange(n)/n;return kehle(np.interp(u,[0,.2,1],[.9,1.1,.72])*ho,OH,.3,.35)*np.sin(np.pi*u)**.7
def lachen(k,f0,tempo=5.4,vok=AA):
    T=k/tempo+.4;y=np.zeros(int(T*R))
    for i in range(k):
        d=.105+rng.uniform(-.012,.02);n=int(d*R);u=np.arange(n)/n;s=kehle(np.linspace(1.14,.88,n)*f0*(1.18-.05*i+rng.uniform(-.03,.03)),vok,.35,.12)*np.sin(np.pi*u)**.6
        h=hp(rng.normal(0,1,int(.05*R)),1100)*np.hanning(int(.05*R))*.12;t=i/tempo+rng.uniform(-.008,.012);leg(y,t,h,1-.06*i);leg(y,t+.035,s,1-.075*i)
    return y
def drohn(L,tief,v=1):
    t=np.arange(L)/R;y=np.zeros(L)
    for fr,a in tief: 
        for k in range(1,8): y+=a*np.sin(2*np.pi*fr*k*t*(1+.0006*np.sin(t*.13*k))+k*1.3)/k**1.5*(.75+.25*np.sin(2*np.pi*(.05+.013*k)*t+k))
    return lp(y,900)*v
def pauke(hz=52,d=1.6): n=int(d*R);t=np.arange(n)/R;return np.sin(2*np.pi*np.cumsum(hz*(1+.7*np.exp(-t*26)))/R)*np.exp(-t*3.4)+lp(rng.normal(0,1,n),300)*np.exp(-t*30)*2
def schreib(name,S,ziel=.72,aus=4,kb='96k'):
    S/=np.abs(S).max()/ziel;e=int(R*aus);S[:,-e:]*=np.linspace(1,0,e)**1.5;e=int(R*1.2);S[:,:e]*=np.linspace(0,1,e)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',kb,'/home/claude/spiel/ton/'+name],input=S.T.astype(np.float32).tobytes(),check=True)
    print(name,round(S.shape[1]/R,1),'RMS',[round(float(np.sqrt((S[0,int(i*S.shape[1]/8):int((i+1)*S.shape[1]/8)]**2).mean())),3) for i in range(8)])
def duester(L,sek):
    # tiefer Bordun d-es, langsamer Paukenschlag, einzelne Striche mit kleiner Sekunde
    x=drohn(L,[(f('D2'),1),(f('A2')*.997,.45),(f('D#2')*1.002,.22)],.30)
    for i,t in enumerate(np.arange(2,sek-5,3.6)): leg(x,t,pauke(),.42);leg(x,t+.42,pauke(48,1.2),.22)
    M_=[('D3',4.2),('D#3',3.4),('D3',4.6),('C#3',3.2),('D3',5),('F3',3.4),('E3',3),('D#3',5)];t=4;i=0
    while t<sek-7: n,d=M_[i%8];leg(x,t,strich(f(n),d),.20);leg(x,t+.15,strich(f(n)/2*1.003,d),.16);t+=d*.92;i+=1
    return x
wer=sys.argv[1:] or ['duester','abschied','folter']
if 'duester' in wer: s=44;L=int(s*R);x=duester(L,s);schreib('sz_duester.mp3',np.stack([x,x])*.8+raum(x,3.2,2200)*.30)
if 'abschied' in wer:
    s=46;L=int(s*R);x=np.zeros(L);q=60/63;W=[('A4',1.5),('G4',.5),('F4',1),('E4',2),('D4',1),('F4',1.5),('E4',.5),('D4',1),('C4',2),('A3',1),('D4',1.5),('E4',.5),('F4',1),('G4',2),('F4',1),('E4',1.5),('D4',.5),('C#4',1),('D4',3)]
    HR=['D3','A2','F3','C3','D3','G3','A2','D3'];DR_={'D3':('A3','D4','F4'),'A2':('E3','A3','C4'),'F3':('C4','F4','A4'),'C3':('G3','C4','E4'),'G3':('D4','G4','B4')}
    for dg in(0,1):
        t=1.2+dg*24*q
        for n,d in W:
            if t<s-3: leg(x,t+rng.uniform(-.01,.02),zupf(f(n),min(4,d*q+2),.45) if dg==0 else strich(f(n)/2,d*q*1.03),.36 if dg==0 else .30)
            t+=d*q
        for i,h_ in enumerate(HR):
            b=1.2+dg*24*q+i*3*q;leg(x,b,zupf(f(h_),4,.22),.42)
            for k in range(3): leg(x,b+(1+k*.66)*q,zupf(f(DR_[h_][k]),2.4,.3),.13)
    x+=drohn(L,[(f('D2'),.6),(f('A2'),.4)],.05);schreib('sz_abschied.mp3',np.stack([x,x])*.8+raum(x,2.6,3000)*.26)
if 'folter' in wer:
    s=34;L=int(s*R);m=duester(L,s);w=np.zeros(L)
    # hinter der Tuer
    leg(w,5.2,stoehnen(1.5,170),.5);leg(w,7.4,schrei(1.5,430,AA,.45),.8);leg(w,9.6,schrei(2.3,520,AA,.6),1.0);leg(w,12.6,stoehnen(1.7,150),.5)
    leg(w,13.6,lachen(7,150,5.2),.62);leg(w,14.1,lachen(5,196,5.9,AE),.40)
    leg(w,17.0,schrei(1.1,470,AE,.5),.8);leg(w,18.5,schrei(2.6,560,AA,.7),1.0);leg(w,21.6,stoehnen(2.0,140),.55)
    leg(w,22.6,lachen(9,138,5.0),.60);leg(w,25.2,schrei(1.7,400,AE,.5),.7);leg(w,27.4,stoehnen(2.2,130),.45)
    for t in(6.6,11.9,16.4,24.6): n=int(1.4*R);k=np.exp(-np.arange(n)/R*5)*sum(np.sin(2*np.pi*h_*np.arange(n)/R) for h_ in(613,1130,1717))*.12;leg(w,t,k*rng.uniform(.7,1.1))  # Kette, Eisen
    nah=lp(w,1500,2)*.75+lp(w,3200,1)*.16;S=np.stack([nah,nah*.86])*.55+raum(nah,2.9,1900)*.62
    S=S/np.abs(S).max()*.9+(np.stack([m,m])*.8+raum(m,3.2,2200)*.3)*.62;schreib('sz_folter.mp3',S,.8,5)
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as p;fig,a=p.subplots(2,1,figsize=(14,7));a[0].specgram(w[:],2048,R,noverlap=1024,vmin=-120);a[0].set_ylim(0,5000);a[1].specgram(S[0],2048,R,noverlap=1024,vmin=-130);a[1].set_ylim(0,5000);p.savefig('/home/claude/test/spek.png',dpi=60)
