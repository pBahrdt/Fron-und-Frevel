import time;from kit import *
from scipy.io import wavfile
import sprech
T=['Jakob! Du bist spät. Der Vogt war hier, und er hat nach dir gefragt.','Zwölf Gulden bis Martini, sonst nehmen sie uns die Kuh. Verstehst du das?']
print(laut(T[0]));print(laut('Gehst du heute noch in den Mainhardter Wald, oder hast du Angst? … Euch hab ich doch schon mal gesehen, zweihundert Schritt weiter.'))
from scipy.signal import resample_poly
for n,m in dict(anna={'anna':1},mia={'mia':1},lukas={'lukas':1},paul={'paul':1},lp={'lukas':.5,'paul':.5},am={'anna':.5,'mia':.5},ptief={'paul':1.5,'lukas':-.5},ltief={'lukas':1.5,'paul':-.5},pm=({'paul':1},{'lukas':1}),pa={'paul':.75,'anna':.25},lm=({'lukas':.7,'mia':.3},{'lukas':1})).items():
    t=time.time();y=np.concatenate([syn(laut(s),m) for s in T]);dt=time.time()-t;F,_=sprech.f0(y.astype(float)[::1],sr=SR,hop=120,hi=520);v=F[F>0];print(n,'%.1fs in %.1f'%(len(y)/SR,dt),'F0 %.0f sd %.1f'%(np.median(v),np.std(12*np.log2(v/np.median(v)))),'rms %.3f'%np.sqrt((y**2).mean()),'pk %.2f'%abs(y).max());wavfile.write(f'p_{n}.wav',SR,(y*32767).astype(np.int16))
