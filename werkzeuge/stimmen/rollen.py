import sys,os,re,json,subprocess,numpy as np
from kit import *
import kit
from scipy.signal import resample_poly,sosfilt,butter,firwin2,fftconvolve
import sprech
from sprech import f0,wandle
R=22050
A,M,L,P='anna','mia','lukas','paul'
# st: Stilmischung · t: Tempo · fo/ton/sp: leichte Formung (1 = unberuehrt) · pau: Pausen · alt: Zittern
D=dict(
 schneiderh=dict(st={L:.7,M:.2,P:.1},t=1.02,fo=1.015,ton=1.10,sp=1.05,pau=1.05),
 schneidero=dict(st={P:.6,L:.4},t=.96,fo=.98,ton=1.03,sp=1.1,pau=1.1),
 baderh=dict(st={P:.8,L:.2},t=1.0,fo=.95,ton=.93,sp=1.15),
 badero=dict(st={L:.85,P:.15},t=1.05,fo=.99,ton=.99,sp=1.1,pau=.95),
 baecker=dict(st={P:.7,L:.3},t=1.0,fo=.965,ton=.97,sp=1.15),
 korber=dict(st={P:.5,L:.35,A:.15},t=.95,fo=1.0,ton=1.1,sp=1.15,pau=1.1),
 stuhlf=dict(st={M:.7,A:.3},t=.96,fo=.975,ton=.95,sp=1.1),
 drechs=dict(st={L:.6,P:.4},t=1.02,fo=.97,ton=.95,sp=1.),
 rechner=dict(st={P:.9,L:.1},t=.93,fo=.98,ton=1.02,sp=1.05,pau=1.15),
 wagner=dict(st={P:1.1,L:-.1},t=.98,fo=.945,ton=.9,sp=1.05),
 lehmer=dict(st={L:.7,A:.15,P:.15},t=1.08,fo=1.02,ton=1.14,sp=1.25,pau=.9),
 saegm=dict(st={P:1.2,L:-.2},t=.96,fo=.93,ton=.96,sp=1.2),
 schuster=dict(st={L:.45,P:.55},t=.97,fo=1.0,ton=1.05,sp=.95,pau=1.1),
 weberin=dict(st={M:.9,A:.1},t=1.06,fo=1.0,ton=1.02,sp=1.15),
 spinnerin=dict(st={A:.35,M:.65},t=.88,fo=.95,ton=.89,sp=1.,pau=1.25),
 naeherin=dict(st={A:1.1,M:-.1},t=1.0,fo=1.0,ton=1.0,sp=.9),
 buchb=dict(st={L:.95,P:.05},t=.94,fo=.985,ton=.96,sp=.85,pau=1.15),
 imker=dict(st={P:.75,L:.25},t=.86,fo=.955,ton=.92,sp=.9,pau=1.35),
 wengert=dict(st={P:.6,L:.4},t=1.04,fo=.955,ton=1.0,sp=1.2),
 zuckerb=dict(st={L:.8,A:.2},t=1.04,fo=1.01,ton=1.08,sp=1.15),
 kraeuter=dict(st={M:.75,A:.25},t=.90,fo=.96,ton=.92,sp=1.,pau=1.25),
 leier=dict(st={M:1.15,A:-.15},t=1.0,fo=.97,ton=.95,sp=1.2,pau=1.1),
 erzaehler=dict(st={P:.8,L:.2},t=.90,fo=.955,ton=.92,sp=.95,pau=1.3),
 jakob =dict(st={L:1},t=1.02),
 anna  =dict(st={A:1},t=1.0),
 frey  =dict(st={M:1},t=.95),
 mutter=dict(st={A:.45,M:.55},t=.90,fo=.965,ton=.90,sp=1.,pau=1.2),
 markt =dict(st={M:.7,A:.3},t=1.08,fo=1.03,ton=1.08,sp=1.1),
 df1   =dict(st={M:1.25,A:-.25},t=1.04,fo=1.03,ton=1.05,sp=1.),
 df2   =dict(st={A:1.2,M:-.2},t=.93,fo=.97,ton=.93,sp=1.),
 noller=dict(st={P:1},t=.94,fo=.975,ton=.95,sp=.95,pau=1.1),
 haas  =dict(st={L:.75,M:.25},t=1.08,fo=1.07,ton=1.22,sp=1.05,pau=.85),
 weiss =dict(st={P:.7,L:.3},t=.93,fo=.96,ton=.93,sp=1.05,pau=1.15),
 kolb  =dict(st={L:.65,P:.35},t=1.13,fo=1.035,ton=1.16,sp=1.2,pau=.75),
 urban =dict(st={P:1.25,L:-.25},t=.90,fo=.935,ton=.84,sp=.8,pau=1.25),
 caspar=dict(st={P:.55,L:.3,A:.15},t=.84,fo=.985,ton=1.03,sp=.95,pau=1.35,alt=1),
 veltin=dict(st={P:.85,L:.15},t=1.02,fo=.95,ton=.90,sp=1.1),
 schoell=dict(st={L:1.2,P:-.2},t=1.03,fo=1.0,ton=.97,sp=.85),
 bopp  =dict(st={P:.5,L:.5},t=.98,fo=.98,ton=1.05,sp=1.),
 mueller=dict(st={P:.6,L:.4},t=1.0,fo=.965,ton=.97,sp=1.15),
 schmied=dict(st={P:1.15,L:-.15},t=.97,fo=.93,ton=.88,sp=1.),
 meister=dict(st={P:.4,L:.6},t=.94,fo=.95,ton=.92,sp=1.,pau=1.1),
 endres=dict(st={L:.5,P:.5},t=.97,fo=1.015,ton=1.06,sp=.95,pau=1.1),
 blaeser=dict(st={L:.85,P:.15},t=1.05,fo=.985,ton=1.0,sp=1.),
 vogt  =dict(st={L:.55,P:.45},t=.95,fo=.955,ton=.90,sp=1.1,pau=1.1),
 sieder=dict(st={L:.4,P:.6},t=1.05,fo=1.0,ton=1.02,sp=1.),
 kraemer=dict(st={L:.9,A:.1},t=1.06,fo=1.01,ton=1.06,sp=1.),
 bauer =dict(st={P:.95,L:.05},t=.92,fo=.965,ton=.98,sp=.95,pau=1.1),
 wache =dict(st={P:.75,L:.25},t=1.02,fo=.96,ton=1.0,sp=1.),
 feucht=dict(st={P:.55,L:.45},t=1.08,fo=.985,ton=1.08,sp=1.15,pau=.85),
 zoller=dict(st={L:.35,P:.65},t=.96,fo=.945,ton=.94,sp=.9),
 rhaupt=dict(st={P:1.1,L:-.1},t=.98,fo=.96,ton=.93,sp=1.05,pau=1.1),
 wirtin=dict(st={M:.85,A:.15},t=1.02,fo=.98,ton=.97,sp=1.1),
 wirtm =dict(st={P:.8,L:.2},t=.98,fo=.975,ton=.97,sp=1.1,pau=1.05),
 pfarrer=dict(st={L:.5,P:.5},t=.90,fo=.965,ton=.92,sp=1.05,pau=1.25),
 knecht=dict(st={L:.95,P:.05},t=.97,fo=.985,ton=1.0,sp=.95),
 eichel=dict(st={L:.5,P:.35,A:.15},t=1.1,fo=1.045,ton=1.2,sp=1.3,pau=.85),
 strobele=dict(st={P:1.3,L:-.3},t=.93,fo=.94,ton=.84,sp=.85,pau=1.2),
 lena  =dict(st={M:.8,A:.2},t=.96,fo=.955,ton=.88,sp=.95,pau=1.1),
 lenz  =dict(st={L:.8,P:.2},t=1.04,fo=.995,ton=1.1,sp=1.25),
 joerg =dict(st={P:.65,L:.35},t=.98,fo=.98,ton=1.07,sp=1.1),
 stoffel=dict(st={L:.9,A:.1},t=.95,fo=1.03,ton=1.06,sp=.9,pau=1.2),
 reichenbach=dict(st={L:.7,P:.3},t=.90,fo=.96,ton=.88,sp=.95,pau=1.25),
 salztr=dict(st={L:.6,P:.4},t=1.05,fo=1.02,ton=1.16,sp=1.1),
 stecher=dict(st={P:.7,L:.3},t=1.1,fo=.985,ton=1.14,sp=1.2,pau=.8),
 roesch=dict(st={M:1.1,A:-.1},t=.97,fo=.99,ton=.98,sp=1.05,pau=1.1),
 rau   =dict(st={P:.85,L:.25,A:-.1},t=.93,fo=.965,ton=.95,sp=1.1,pau=1.2),
 rauin =dict(st={M:.95,A:.05},t=.95,fo=.965,ton=.93,sp=1.1,pau=1.15),
 liese =dict(st={A:.75,M:.25},t=1.05,fo=1.045,ton=1.06,sp=1.1,pau=.95),
 nwaechter=dict(st={P:.9,A:.1},t=.92,fo=.945,ton=1.05,sp=1.2,pau=1.1,alt=1),
 matthias=dict(st={L:.6,P:.4},t=.92,fo=.985,ton=.97,sp=.9,pau=1.25),
 weber =dict(st={P:.6,L:.5,A:-.1},t=.93,fo=.955,ton=.90,sp=1.0,pau=1.2),
 turmw =dict(st={P:1.0,A:.1,L:-.1},t=.98,fo=.965,ton=1.04,sp=1.2,pau=1.05),
 bote  =dict(st={L:.75,A:.15,P:.1},t=1.12,fo=1.03,ton=1.10,sp=1.15,pau=.85),
 korporal=dict(st={P:1.25,L:-.25},t=1.05,fo=.965,ton=.94,sp=1.1,pau=.95),
 buettel=dict(st={P:1.05,A:.05,L:-.1},t=.95,fo=.95,ton=.97,sp=1.15,pau=1.15),
 michel=dict(st={L:.7,P:.2,A:.1},t=1.04,fo=1.025,ton=1.07,sp=1.1,pau=.95),
 lorenz=dict(st={L:.95,A:.05},t=1.03,fo=1.045,ton=1.03,sp=1.0),
 konrad=dict(st={L:.6,P:.35,A:.05},t=.95,fo=.99,ton=.98,sp=1.05,pau=1.15),
 prediger=dict(st={P:.75,L:.3,A:-.05},t=.88,fo=.95,ton=.90,sp=1.05,pau=1.35),
 kilian=dict(st={L:.85,A:.15},t=1.05,fo=1.05,ton=1.08,sp=.95,pau=.95),
 hannes=dict(st={P:.8,L:.1,A:.1},t=.86,fo=.95,ton=.96,sp=1.25,pau=1.3,alt=1),
 wuestb=dict(st={P:.85,L:.15},t=.97,fo=.985,ton=1.0,sp=1.05,pau=1.05),
 wuestf=dict(st={M:.6,A:.4},t=1.03,fo=.99,ton=1.0,sp=1.1),
 ahn   =dict(st={P:.7,L:.2,A:.1},t=.82,fo=.965,ton=.92,sp=.95,pau=1.4,alt=1),
 ursel=dict(st={A:.55,M:.45},t=1.02,fo=1.04,ton=1.03,sp=1.0,pau=1.0),
 anselm=dict(st={P:.5,L:.5},t=1.06,fo=1.0,ton=1.05,sp=1.12,pau=.9),
 simon=dict(st={P:.35,L:.65},t=1.03,fo=1.035,ton=1.02,sp=1.04,pau=1.0),
 traubin=dict(st={M:.8,A:.2},t=.96,fo=1.0,ton=1.0,sp=1.0,pau=1.05),
 traub=dict(st={P:.7,L:.3},t=.95,fo=.985,ton=.99,sp=.95,pau=1.15),
 kuebler=dict(st={P:.95,L:.05},t=.96,fo=.96,ton=.93,sp=.97,pau=1.15),
 schreiber=dict(st={L:.95,P:.05},t=1.02,fo=1.02,ton=1.03,sp=.8),
 dm1   =dict(st={L:.7,P:.3},t=1.0,fo=.97,ton=.95,sp=1.),
 dm2   =dict(st={P:1.1,L:-.1},t=.90,fo=.95,ton=.87,sp=.95,pau=1.15),
 dm3   =dict(st={L:1.1,M:-.1},t=1.08,fo=1.04,ton=1.14,sp=1.05,pau=.85))
def nur(w,t):return (t.replace('[','').replace(']','') if w=='veltin' else re.sub(r'\[.*?\]','',t)).strip()
def stumm(y):  # Pausen an den Raendern kuerzen
    e=np.convolve(np.abs(y),np.ones(240)/240,'same');i=np.where(e>.015*e.max())[0];return y[max(0,i[0]-1300):i[-1]+2200]
def sprich(w,text):
    p=D[w];teile=[];cur=''
    for s in re.findall(r'[^.!?…]+[.!?…]*[“"]?|…',text):   # kurze Saetze zusammen lassen: natuerlicher Bogen
        if cur and len(cur)+len(s)>170:teile.append(cur);cur=''
        cur+=s
    if cur.strip():teile.append(cur)
    Y=[]
    for s in teile:
        ph=laut(s)
        if not re.search(r'[^\s.,!?…;:]',ph):continue
        y=stumm(syn(ph,p['st'],p['t']));y=resample_poly(y,147,160).astype(np.float64)   # 24000 -> 22050
        if p.get('fo',1)!=1 or p.get('ton',1)!=1 or p.get('sp',1)!=1:
            ex=None
            if p.get('alt'):
                def ex(o):t=np.arange(len(o))*.005;return o*(1+.016*np.sin(2*np.pi*4.9*t))
            y=wandle(y,p['fo'],p['ton'],p['sp'],1.,ex)
        Y+=[y,np.zeros(int(R*.22*p.get('pau',1)))]
    y=np.concatenate(Y[:-1]+[np.zeros(1200)]);y=sosfilt(butter(2,70,'high',fs=R,output='sos'),y)
    return y.astype(np.float32)
def fein(y):
    e=np.sqrt(np.convolve(y**2,np.ones(1100)/1100,'same'));a=e>e.max()*.12;y=y*.12/np.sqrt((y[a]**2).mean());return (np.tanh(y/.85)*.85).astype(np.float32)
def mp3(y):return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=y.tobytes(),capture_output=True,check=True).stdout
