# Eigene kleine Musik zum Abspann: gezupfte Laute, tiefer Bordun, Geige-artiger Strich. D-dorisch, 3/4.
import numpy as np, subprocess
from scipy.signal import fftconvolve, butter, sosfilt
R=44100; rng=np.random.default_rng(1773); BPM=84; Q=60/BPM
N={n:i for i,n in enumerate('C C# D D# E F F# G G# A B H'.split())}
def f(n): return 440*2**((N[n[:-1]]+12*(int(n[-1])-4)-9)/12)
def zupf(fr,d,hell=.5):
    n=int(R*d); p=int(R/fr-.5); b=rng.uniform(-1,1,p); b=sosfilt(butter(1,min(.95,(1800+hell*3800)/(R/2)),output='sos'),b); b-=b.mean()
    y=np.zeros(n); y[:p]=b[:n][:p]; g=.5**(1/(fr*(1.5 if fr<200 else 1.05)))   # Abklingen
    from scipy.signal import lfilter
    x=np.zeros(n); x[:p]=b[:min(p,n)]; a=np.zeros(p+2); a[0]=1; a[p]=-g*.5; a[p+1]=-g*.5
    y=lfilter([1],a,x); k=int(.003*R); y[:k]*=np.linspace(0,1,k); e=int(.05*R); y[-e:]*=np.linspace(1,0,e); return y/np.abs(y).max()
def strich(fr,d,st=.5):
    n=int(R*d); t=np.arange(n)/R; vib=1+.0035*np.sin(2*np.pi*5.1*t)*np.clip(t/.5-.4,0,1); ph=2*np.pi*np.cumsum(fr*vib)/R
    y=sum(np.sin(k*ph)/k**1.45*(1 if k%2 else .75) for k in range(1,11)); env=np.clip(t/.16,0,1)*np.clip((d-t)/.22,0,1); return y*env*st*.5
A=[('D4',1.5),('E4',.5),('F4',1),('A4',2),('G4',1),('F4',1.5),('E4',.5),('D4',1),('E4',3),('F4',1.5),('G4',.5),('A4',1),('C5',2),('A4',1),('G4',1),('F4',1),('E4',1),('D4',3)]
B=[('A4',1.5),('H4',.5),('C5',1),('D5',2),('C5',1),('H4',1),('A4',1),('G4',1),('A4',3),('F4',1.5),('G4',.5),('A4',1),('G4',2),('E4',1),('F4',1),('E4',1),('C4',1),('D4',3)]
HA=['D3','F3','C3','A2','D3','F3','C3','D3']; HB=['D3','G3','G3','A2','F3','C3','C3','D3']
DR={'D3':('A3','D4','F4'),'F3':('C4','F4','A4'),'C3':('G3','C4','E4'),'A2':('E3','A3','C4'),'G3':('D4','G4','H4')}
L=int(R*Q*3*8*6+R*7); M=np.zeros(L); G=np.zeros(L); D=np.zeros(L)
def leg(Z,t,y,v): i=int(t*R); e=min(L,i+len(y)); Z[i:e]+=y[:e-i]*v
def teil(t0,mel,har,art):
    t=t0
    for n,d in mel:
        z=t+rng.uniform(-.008,.012)
        if art!='strich': leg(M,z,zupf(f(n),min(4,d*Q+1.6),.75),.42)
        if art in('strich','beide'): leg(G,z,strich(f(n) if art=='strich' else f(n)/2,d*Q*1.02),.34 if art=='strich' else .20)
        t+=d*Q
    for i,h in enumerate(har):
        b=t0+i*3*Q; leg(M,b,zupf(f(h),3.2,.3),.46); a=DR[h]
        for k,o in enumerate([0,1,2,1]): leg(M,b+(1+k*.5)*Q+rng.uniform(-.006,.01),zupf(f(a[o]),1.8,.45),.17)
T=Q*3*8
for i,(m,h,a) in enumerate([(A,HA,'laute'),(B,HB,'laute'),(A,HA,'beide'),(B,HB,'strich'),(A,HA,'beide'),(A,HA,'laute')]): teil(1+i*T,m,h,a)
def bordun(t0,t1,v):
    n=int((t1-t0)*R); t=np.arange(n)/R; y=sum(np.sin(2*np.pi*fr*k*t+k)/k**1.7 for fr in(f('D2'),f('A2')*1.001,f('D3')*.999) for k in range(1,7)); e=np.clip(t/3,0,1)*np.clip((t1-t0-t)/4,0,1)*(.85+.15*np.sin(2*np.pi*.7*t)); leg(D,t0,y*e,v)
bordun(1+T*1.5,1+T*5.2,.055)
leg(M,1+6*T,zupf(f('D3'),5,.3),.4)
for k,n in enumerate(['A3','D4','F4','A4','D5']): leg(M,1+6*T+.10*k,zupf(f(n),5,.5),.26)
x=M+G+D; n=int(R*2.1); ir=rng.normal(0,1,(2,n))*np.exp(-np.arange(n)/R*2.9); ir=sosfilt(butter(1,3800/(R/2),output='sos'),ir); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
S=np.stack([x*.8+.22*fftconvolve(x,ir[c])[:L] for c in(0,1)]); S+=np.stack([M*.06,-M*.06])+np.stack([-G*.08,G*.08]); S/=np.abs(S).max()/.8
e=int(R*3); S[:,-e:]*=np.linspace(1,0,e)**2
print('Laenge',L/R,'RMS',[round(float(np.sqrt((S[0,int(i*L/8):int((i+1)*L/8)]**2).mean())),3) for i in range(8)])
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k','/home/claude/spiel/ton/abspann.mp3'],input=S.T.astype(np.float32).tobytes(),check=True)
