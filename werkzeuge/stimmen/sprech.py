import numpy as np,json,re,subprocess,unicodedata,onnxruntime as ort
from scipy.io import wavfile
M='/home/claude/quellen/tts/Hernichtocles_Touchspeak/TouchSpeak/Piper/de_DE-thorsten-medium.onnx'
CFG=json.load(open(M+'.json'));PM=CFG['phoneme_id_map'];SR=22050
so=ort.SessionOptions();so.intra_op_num_threads=1;S=ort.InferenceSession(M,so)
def laute(segs):
    segs=[s.strip() for s in segs];r=subprocess.run(['/home/claude/bau/espk/src/espeak-ng','--path=/home/claude/bau','-v','de','-q','--ipa','--stdin','-b','1'],input='\n\n'.join(segs)+'\n',capture_output=True,text=True)
    return r.stdout
def laut1(s):
    r=subprocess.run(['/home/claude/bau/espk/src/espeak-ng','--path=/home/claude/bau','-v','de','-q','--ipa',s],capture_output=True,text=True);t=' '.join(r.stdout.split());return re.sub(r'\([a-z-]+\)','',t)
def saeubern(t):
    t=t.replace('„','').replace('“','').replace('’','').replace('–',',').replace('…',' … ');return re.sub(r'\s+',' ',t).strip()
def saetze(t):
    """[(Phoneme, Pause danach)]"""
    out=[]
    for s in re.findall(r'[^.!?…]+[.!?…]*|…',saeubern(t)):
        s=s.strip()
        if not s:continue
        if not re.search(r'\w',s):
            if out:out[-1]=(out[-1][0],.55)
            continue
        end=re.search(r'[.!?…]+$',s);e=end[0] if end else '.';ph=''
        for c in re.findall(r'[^,;:]+[,;:]?',re.sub(r'[.!?…]+$','',s)):
            p=re.search(r'[,;:]$',c);ph+=laut1(re.sub(r'[,;:]$','',c))+((p[0]+' ') if p else '')
        ph=ph.strip()+('...' if '…' in e else '?' if '?' in e else '!' if '!' in e else '.');out.append((ph,.42 if '…' in e else .26))
    return out
def syn(ph,laenge=1.,ns=.667,nw=.8,seed=0):
    ids=[1,0]
    for c in unicodedata.normalize('NFD',ph):
        if c in PM:ids+=PM[c]+[0]
    ids.append(2);a=S.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([ns,laenge,nw],np.float32)})[0].ravel();return a.astype(np.float64)
def trim(a,th=.012):
    e=np.convolve(np.abs(a),np.ones(220)/220,'same');i=np.where(e>th*max(.3,np.abs(a).max()))[0];return a if len(i)==0 else a[max(0,i[0]-400):i[-1]+900]
def f0(x,sr=SR,hop=110,lo=60,hi=420):
    """YIN mit Viterbi; hop 5 ms"""
    W=int(sr*.030);tm=int(sr/lo);n=max(1,(len(x)-W-tm)//hop);L=np.arange(int(sr/hi),tm);C=np.zeros((n,len(L)),np.float32);rms=np.zeros(n)
    N=1<<int(np.ceil(np.log2(2*W+tm)));cs=np.concatenate([[0],np.cumsum(x**2)])
    for i in range(n):
        s=i*hop;a=x[s:s+W];b=x[s:s+W+tm];ac=np.fft.irfft(np.conj(np.fft.rfft(a,N))*np.fft.rfft(b,N),N)[:tm];e0=cs[s+W]-cs[s];ek=cs[s+W:s+W+tm]-cs[s:s+tm];d=e0+ek-2*ac;cm=d[1:]*np.arange(1,tm)/np.maximum(np.cumsum(d[1:]),1e-9);C[i]=cm[L-1];rms[i]=np.sqrt(e0/W)
    # Viterbi: stimmlos als eigener Zustand
    K=6;cand=[];cost=[]
    for i in range(n):
        c=C[i];m=np.where((c[1:-1]<c[:-2])&(c[1:-1]<=c[2:]))[0]+1;m=m[np.argsort(c[m])[:K]];cand.append(np.append(sr/L[m],0));cost.append(np.append(c[m]+.02*np.log2(L[m]/L[0]),.30 if rms[i]>.004 else -.5))
    D=[cost[0]];B=[]
    for i in range(1,n):
        a,b=cand[i-1],cand[i];t=np.where((a[:,None]>0)&(b[None]>0),1.1*np.abs(np.log2(np.maximum(a[:,None],1)/np.maximum(b[None],1))),np.where((a[:,None]>0)!=(b[None]>0),.12,0));q=D[-1][:,None]+t;j=q.argmin(0);B.append(j);D.append(q[j,np.arange(len(b))]+cost[i])
    k=D[-1].argmin();o=np.zeros(n);o[-1]=cand[-1][k]
    for i in range(n-2,-1,-1):k=B[i][k];o[i]=cand[i][k]
    return o,hop
def marken(x,F,hop,sr=SR):
    """Grundperioden-Marken: Energiespitzen, stimmlos alle 6 ms"""
    m=[];t=0.;last=0;off=int(.015*sr)
    y=np.convolve(x,np.hanning(15)/np.hanning(15).sum(),'same');sgn=1 if (y**3).sum()>0 else -1;y=y*sgn;p=0;v0=False
    while p<len(x):
        i=min(len(F)-1,max(0,(p-off)//hop));f=F[i]
        if f>0:
            T=sr/f
            if not v0:a,b=int(p),int(p+T)
            else:a,b=int(p+T*.80),int(p+T*1.20)
            a=min(a,len(x)-1);b=min(max(b,a+1),len(x));q=a+int(np.argmax(y[a:b]*(1-.25*np.abs(np.linspace(-1,1,b-a))) if v0 else y[a:b]));q=max(q,(m[-1]+2 if m else 0));m.append(q);p=q;v0=True
            if b>=len(x):break
        else:p=int(p+.006*sr);m.append(p) if p<len(x) else 0;v0=False
    return np.unique(np.array(m,int))
def psola(x,F,hop,f0neu,dehn=1.,sr=SR):
    """f0neu: Funktion (F0-Array)->neues F0; dehn: Zeitfaktor"""
    m=marken(x,F,hop,sr)
    if len(m)<4:return x
    G=f0neu(F);off=int(.015*sr);P=np.diff(m,prepend=m[0]-(m[1]-m[0]));N=int(len(x)*dehn)+2000;o=np.zeros(N);w=np.zeros(N);t=float(m[0]*dehn);vf=lambda p:F[min(len(F)-1,max(0,int(p-off)//hop))];gf=lambda p:G[min(len(G)-1,max(0,int(p-off)//hop))]
    while t<m[-1]*dehn:
        s=t/dehn;k=int(np.clip(np.searchsorted(m,s),1,len(m)-1));k=k if abs(m[k]-s)<abs(m[k-1]-s) else k-1;f=vf(m[k]);T0=int(min(sr/50,P[k] if f<=0 else sr/f));g=gf(m[k]);T1=sr/g if f>0 and g>0 else P[k]*1.
        L=int(min(T0,1.25*T1)) if f>0 else T0;L=max(L,16);a=m[k]-L;b=m[k]+L;seg=np.zeros(2*L);aa,bb=max(0,a),min(len(x),b);seg[aa-a:bb-a]=x[aa:bb];h=np.hanning(2*L+1)[:-1];u=int(t)-L
        if u>=0 and u+2*L<N:o[u:u+2*L]+=seg*h;w[u:u+2*L]+=h
        t+=max(16,T1)
    return (o/np.maximum(w,.35))[:int(len(x)*dehn)]
def formant(x,r,sr=SR):
    """Formanten um r verschieben (Umtasten); Tonhoehe und Dauer danach per PSOLA ausgleichen"""
    from scipy.signal import resample_poly
    from fractions import Fraction
    q=Fraction(1/r).limit_denominator(100);return resample_poly(x,q.numerator,q.denominator)
def wandle(x,form=1.,tonlage=1.,spanne=1.,dehn=1.,extra=None):
    F,h=f0(x);med=np.exp(np.median(np.log(F[F>0]))) if (F>0).any() else 110
    y=formant(x,form) if abs(form-1)>.004 else x
    F2,h2=f0(y,hi=560) if y is not x else (F,h)
    ziel=med*tonlage
    def neu(f):
        o=np.zeros_like(f);v=f>0;o[v]=ziel*np.exp(np.log(f[v]/(med*form))*spanne);
        if extra is not None:o=extra(o)
        return o
    return psola(y,F2,h2,neu,dehn*len(x)/len(y))
def sichern(n,a,sr=SR):wavfile.write(n,sr,(np.clip(a,-1,1)*32767).astype(np.int16))
