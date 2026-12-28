import numpy as np,glob,json,subprocess
from scipy.signal import welch
from alles import f0,SR
def lad(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32)
B=[(60,125),(125,250),(250,500),(500,1000),(1000,2000),(2000,3000),(3000,4500),(4500,6500),(6500,9000),(9000,10800)]
def mass(ys):
    y=np.concatenate(ys);n=2048;F=np.lib.stride_tricks.sliding_window_view(y,n)[::512]*np.hanning(n);S=np.abs(np.fft.rfft(F))**2;e=S.sum(1);S=S[e>np.percentile(e,35)].mean(0);f=np.fft.rfftfreq(n,1/SR);L=np.array([10*np.log10(S[(f>=a)&(f<b)].sum()+1e-12) for a,b in B]);L-=10*np.log10(S.sum())
    sd=[];
    for q in ys[:14]:
        F_,_=f0(q,hi=520);v=F_[F_>0]
        if len(v)>20:sd.append(np.std(12*np.log2(v/np.median(v))))
    ee=np.sqrt(np.convolve(y**2,np.ones(1100)/1100,'same'));a=ee[ee>ee.max()*.05];return L.round(1),round(float(np.mean(sd)),2),round(float(20*np.log10(np.percentile(a,95)/np.percentile(a,30))),1)
if __name__=='__main__':
    print(SR,B)
    k=[p for p in sorted(glob.glob('/home/claude/quellen/tts/rhasspy_dataset-voice-kerstin/**/*.*',recursive=True)) if p.endswith(('.wav','.webm','.flac','.ogg','.mp3'))][:40]
    print('Kerstin echt',*mass([lad(p) for p in k]))
    for w in ['anna','frey','mutter','markt','df1','df2','jakob','haas','noller','urban','kolb','schmied','vogt','veltin','dm1','dm2','dm3']:
        print(w,*mass([np.load(p) for p in sorted(glob.glob(f'aus/{w}_*.npy'))[:30]]))
