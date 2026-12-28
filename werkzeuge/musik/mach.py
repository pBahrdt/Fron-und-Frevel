import numpy as np,subprocess,json,glob
from scipy.signal import resample_poly,butter,sosfilt,sosfiltfilt,iirpeak,lfilter
SR=44100;Q='/home/claude/quellen/ton/';rng=np.random.default_rng(5)
def lad(p,v=1.,a=0,b=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    x=x[int(a*SR):int(b*SR) if b else None]
    if v!=1:x=np.interp(np.arange(0,len(x)-1,v),np.arange(len(x)),x)
    e=np.convolve(np.abs(x),np.ones(400)/400,'same');i=np.where(e>.03*e.max())[0];return x[max(0,i[0]-200):i[-1]+600]
def fertig(x,pk=.7):n=min(200,len(x)//6);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-n*3:]*=np.linspace(1,0,n*3);return x*pk/np.abs(x).max()
def stimme(f,form,rau=.02,hauch=.03):
    """f: Grundton je Abtastwert; Pulszug mit Schwankung durch Resonanzen"""
    n=len(f);j=np.convolve(rng.standard_normal(n),np.ones(300)/300**.5/17.3,'same');ph=np.cumsum(f*(1+rau*j)/SR);w=ph%1;p=np.where(w<.35,np.sin(np.pi*w/.35)**2,0);p=np.diff(p,prepend=0)*SR/8000;p+=hauch*rng.standard_normal(n);o=np.zeros(n)
    for c,b,g in form:
        r=np.exp(-np.pi*b/SR);t=2*np.pi*c/SR;y=lfilter([1-r],[1,-2*r*np.cos(t),r*r],p);o+=g*y/np.sqrt((y**2).mean()+1e-9)
    return o
def huelle(n,an=.01,ab=.05):t=np.arange(n)/SR;return np.clip(t/an,0,1)*np.clip((n/SR-t)/ab,0,1)
def quak(f0,d):
    n=int(d*SR);t=np.linspace(0,1,n);f=f0*(1.10-.22*t);return stimme(f,[(1150,160,1.),(2350,260,.75),(3400,420,.28),(700,180,.4)],.05,.05)*huelle(n,.012,.06)*(1-.35*t)
def quaken(k):
    o=[];f=215+rng.random()*40
    for i in range(k):o+=[quak(f*(1-.03*i),.17-.012*i)*(1-.12*i),np.zeros(int(SR*(.055+.02*rng.random())))]
    return np.concatenate(o)
def ruf(f0,d,k):
    o=[]
    for i in range(k):
        n=int(d*SR);t=np.linspace(0,1,n);s=1/(1+np.exp(-(t-.32)*26));f=f0*(.78+.34*s-.12*t**3)*(1+.03*rng.standard_normal());o+=[stimme(f,[(1050,170,1.),(1750,240,.8),(2900,380,.35),(520,150,.5)],.035,.04)*huelle(n,.014,.07),np.zeros(int(SR*(.09+.12*rng.random())))]
    return np.concatenate(o)
def geheul(f0,d):
    n=int(d*SR);t=np.linspace(0,1,n);f=f0*np.interp(t,[0,.10,.22,.6,.85,1],[.62,.86,1.05,1.0,.93,.72])*(1+.006*np.sin(2*np.pi*5*t*d));ph=2*np.pi*np.cumsum(f)/SR;y=sum(a*np.sin(k*ph) for k,a in((1,1.),(2,.34),(3,.13),(4,.05)))+.02*rng.standard_normal(n);y*=huelle(n,.25,.7)*(1-.2*t);h=np.exp(-np.arange(int(1.6*SR))/SR*3.2)*rng.standard_normal(int(1.6*SR));h=sosfilt(butter(2,1800,fs=SR,output='sos'),h)
    from scipy.signal import fftconvolve;w=fftconvolve(y,h);y=np.pad(y,(0,len(w)-len(y)));return y+.55*w*np.abs(y).max()/np.abs(w).max()
c=glob.glob(Q+'s-10/80*/80*')[0]+'/';B=glob.glob(Q+'s-8/baby*/*')[0]+'/';D=glob.glob(Q+'s-11/dog*/*/dog')[0]+'/'
b=lad(B+'Bark.ogg',.80);w=lad(B+'Bark.ogg',.72)
K=dict(bellen=[b,np.concatenate([b,np.zeros(int(.13*SR)),w]),np.concatenate([w,np.zeros(int(.10*SR)),b*.9,np.zeros(int(.16*SR)),w])],knurren=[lad(D+'dog-growl.flac'),lad(D+'dog-snarl.flac'),lad(D+'dog-grumble.flac'),lad(Q+'s-8/dog-growl/dog-growl.ogg')],
 heulen=[geheul(430,4.2),geheul(375,5.0)],quaken=[quaken(5),quaken(3),quaken(1)],gansruf=[ruf(520,.24,2),ruf(470,.27,3),ruf(560,.20,1)],grunzen=[lad(c+f'grunt_0{i}.ogg',.9) for i in(1,2,3,4)],quieken=[lad(B+'Squeal.ogg',.85),lad(B+'Squeal.ogg',1.05)],schaf=[lad(B+'Baa.ogg',.82),lad(B+'Bleat.ogg',.78)],schwarm=[lad(Q+'s-9/large-wings-flap/wings_flap_large/wings_flap_large.ogg',1.25)],winseln=[lad(B+'Bark.ogg',.8)[:10]])
def winsel(f):n=int(.55*SR);t=np.linspace(0,1,n);g=f*(1+.22*np.sin(np.pi*t)+.02*np.sin(2*np.pi*13*t));p=2*np.pi*np.cumsum(g)/SR;return (np.sin(p)+.3*np.sin(2*p)+.12*np.sin(3*p)+.03*rng.standard_normal(n))*huelle(n,.06,.16)
K['winseln']=[winsel(820),np.concatenate([winsel(740),np.zeros(4000),winsel(900)])]
o=[np.zeros(int(.05*SR))];pos=len(o[0]);M={}
for k,L in K.items():
    M[k]=[]
    for x in L:x=fertig(x);M[k].append([round(pos/SR,3),round(len(x)/SR,3),1]);z=np.zeros(int(.09*SR));o+=[x,z];pos+=len(x)+len(z)
y=np.concatenate(o).astype(np.float32);O='/home/claude/spiel/ton/';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','80k',O+'tier.mp3'],input=y.tobytes(),check=True)
json.dump(M,open(O+'tier.json','w'));print(round(len(y)/SR,1),'s',{k:[x[1] for x in v] for k,v in M.items()})
