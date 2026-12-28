import sys;sys.path.insert(0,'/home/claude/bau/stimme');from sprech import *
import glob,os,csv,subprocess
from scipy.linalg import solveh_banded
from scipy.fft import dct,idct
from numba import njit
K='/home/claude/quellen/tts/rhasspy_dataset-voice-kerstin/';NF=1024;HOP=110;NB=48;NC=25
_f=np.fft.rfftfreq(NF,1/SR);_m=lambda f:2595*np.log10(1+f/700);_e=np.linspace(_m(40),_m(10800),NB+2);_h=700*(10**(_e/2595)-1)
FB=np.maximum(0,np.minimum((_f[None]-_h[:-2,None])/(_h[1:-1]-_h[:-2])[:,None],(_h[2:,None]-_f[None])/(_h[2:]-_h[1:-1])[:,None]));FB/=FB.sum(1,keepdims=True)
def lies(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).astype(np.float64);return a*(.08/np.sqrt(np.mean(a[np.abs(a)>.01]**2)+1e-9))
def cep(x,F,hop=HOP):
    """glatte Huellkurve als Mel-Cepstrum, F0-angepasstes Fenster"""
    n=len(F);o=np.zeros((n,NC));off=int(.015*SR);X=np.pad(x,(NF,NF))
    for i in range(n):
        f=F[i] if F[i]>0 else 200.;L=int(1.6*SR/f);c=i*hop+off+NF;s=X[c-L:c+L]*np.hanning(2*L);P=np.abs(np.fft.rfft(s,NF))**2/(np.hanning(2*L)**2).sum()+1e-9
        w=max(1,int(round(f/(SR/NF))));cs=np.cumsum(np.pad(P,(w,w),'reflect'));P=(cs[w:]-np.concatenate([[0],cs])[:len(cs)-w])[:len(P)]/w
        o[i]=dct(np.log(FB@P+1e-9),norm='ortho')[:NC]
    return o
@njit(cache=True)
def dtw(A,B):
    n,m=len(A),len(B);D=np.full((n+1,m+1),1e18);D[0,0]=0;W=np.zeros((n+1,m+1),np.int8)
    for i in range(1,n+1):
        for j in range(max(1,int(i*m/n)-160),min(m,int(i*m/n)+160)+1):
            d=0.
            for k in range(A.shape[1]):d+=(A[i-1,k]-B[j-1,k])**2
            d=d**.5;a,b,c=D[i-1,j-1]+d,D[i-1,j]+d*1.1,D[i,j-1]+d*1.1
            if a<=b and a<=c:D[i,j]=D[i-1,j-1]+d;W[i,j]=0
            elif b<=c:D[i,j]=b;W[i,j]=1
            else:D[i,j]=c;W[i,j]=2
    P=[];i,j=n,m
    while i>0 and j>0:
        P.append((i-1,j-1));w=W[i,j]
        if w==0:i-=1;j-=1
        elif w==1:i-=1
        else:j-=1
    return np.array(P[::-1])
def delta(c):p=np.pad(c,((1,1),(0,0)),'edge');return np.concatenate([c,(p[2:]-p[:-2])/2],1)
def paar(fid,text):
    k=trim(lies(K+f'verified/{fid}.flac'));t=np.concatenate([np.concatenate([trim(syn(p)),np.zeros(int(SR*.12))]) for p,_ in saetze(text)]);t*=.08/np.sqrt(np.mean(t[np.abs(t)>.01]**2));return t,k
