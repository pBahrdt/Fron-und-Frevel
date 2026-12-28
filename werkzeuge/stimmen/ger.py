import subprocess,numpy as np,glob,os,json
from scipy.signal import butter,sosfilt,sosfiltfilt
Q='/home/claude/quellen/ton/';O='/home/claude/spiel/ton/';SR=32000
def lies(p,t0=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(t0)]+(['-t',str(t)] if t else [])+['-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'];return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).astype(np.float64)
def fil(a,lo=None,hi=None):
    if lo:a=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),a)
    if hi:a=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),a)
    return a
def schnitt(a,th=.03,vor=.004,nach=.05):
    e=np.convolve(np.abs(a),np.ones(64)/64,'same');i=np.where(e>th*e.max())[0];a=a[max(0,i[0]-int(vor*SR)):i[-1]+int(nach*SR)].copy();n=min(len(a)//4,int(.04*SR));a[-n:]*=np.linspace(1,0,n);m=min(40,len(a));a[:m]*=np.linspace(0,1,m);return a
def norm(a,pk=None,rms=None):
    if rms:a=a*(10**(rms/20)/np.sqrt((a**2).mean()+1e-12))
    p=np.abs(a).max();return a*(pk/p) if pk else (a if p<.95 else np.tanh(a/.95)*.95)
def schleife(a,x=1.5):
    n=int(x*SR);w=np.linspace(0,1,n);b=a[:-n].copy();b[:n]=a[:n]*np.sqrt(w)+a[-n:]*np.sqrt(1-w);return b
P={}
def schl(n,a,kb):P[n]=round(len(a)/SR,5);raus(n,np.concatenate([a,a[:int(.4*SR)]]),kb)
def raus(n,a,kb=56):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-ar',str(SR),O+n+'.mp3'],input=a.astype(np.float32).tobytes(),check=True)
# Einzelgeraeusche in EINE Datei mit Marken, spart Anfragen
B=[];M={};pos=0
def eins(n,a,pk=.8):
    global pos;a=norm(a,pk);M.setdefault(n,[]).append([round(pos/SR,4),round(len(a)/SR,4)]);z=np.concatenate([a,np.zeros(int(.12*SR))]);B.append(z);pos+=len(z)
D=Q+'s-11/different-steps-on-wood-stone-leaves-gravel-and-mud/[kdd]DifferentSteps_0/'
for f in('leaves01','leaves02'):eins('laub',schnitt(lies(D+f+'.ogg')))
for i in(2,5,9,10,12,17):eins('laub',schnitt(lies(Q+f's-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{i:02d}.flac'))[:int(.42*SR)]*np.linspace(1,.0,int(.42*SR))[:len(schnitt(lies(Q+f's-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{i:02d}.flac'))[:int(.42*SR)])],.55)
for f in sorted(glob.glob(Q+'s-11/fantozzis*/**/ogg/*Sand*.ogg',recursive=True)):eins('weg',schnitt(lies(f)))
for f in('gravel','mud02'):eins('weg',schnitt(lies(D+f+'.ogg')))
W=sorted(glob.glob(Q+'s-12/35-wooden*/**/impactwood*.flac',recursive=True));C=sorted(glob.glob(Q+'s-12/35-wooden*/**/crack*.flac',recursive=True));H=sorted(glob.glob(Q+'s-12/37-hits*/**/hit*.flac',recursive=True))
def erst(a,t):a=schnitt(a);a=a[:int(t*SR)];a=a*np.minimum(1,np.linspace(4,0,len(a)));return a
def teile(a,t,mx):
    e=np.convolve(np.abs(a),np.ones(96)/96,'same');th=e.max()*.22;o=[];i=0
    while i<len(a)and len(o)<mx:
        if e[i]>th:o.append(a[max(0,i-90):i+int(t*SR)].copy());i+=int(.3*SR)
        else:i+=16
    for x in o:x*=np.minimum(1,np.linspace(5,0,len(x)));x[:30]*=np.linspace(0,1,30)
    return o
for f in glob.glob(Q+'s-8/medieval*/*/*Haft on Haft.wav'):
    for x in teile(fil(lies(f),90),.34,4):eins('holz',x,.8)
for f in sorted(glob.glob(Q+'s-9/100*/*/*wood_hit*'))+sorted(glob.glob(Q+'s-10/100-cc0-m*/*/wood_hit_0[24]*')):
    a=erst(lies(f),.45);g=erst(lies(H[1]),.3);g=fil(g,None,300)*.8;n=max(len(a),len(g));o=np.zeros(n);o[:len(a)]+=a/np.abs(a).max();o[:len(g)]+=g/np.abs(g).max()*.5;eins('axt',o,.9)
for i in(1,2,5):eins('treffer',erst(lies(H[i]),.3)*np.exp(-np.arange(len(erst(lies(H[i]),.3)))/SR/.10),.85)
for i in(2,4,5,9,13,16):eins('schwung',fil(lies(Q+f's-12/swish-bamboo-stick-weapon-swhoshes/swoshes/swosh-{i:02d}.flac'),140),.75)
for i in(3,5,9,13):eins('ach',schnitt(lies(Q+f's-12/15-vocal-male-strainhurtpainjump-sounds/slightscreams/slightscream-{i:02d}.flac')),.7)
for i in(1,4,7):eins('blatt',schnitt(lies(Q+f's-9/10-book-page-flips/book_flips_-_starninjas/book_flip.{i}.ogg')),.55)
eins('truhe',schnitt(lies(Q+'s-10/open-chest-sfx/open chest_0.wav')),.7)
c=lies(Q+'s-11/coin-sounds/coinsounds011015.wav');e=np.convolve(np.abs(c),np.ones(800)/800,'same');on=np.where((e[1:]>.02*0+e.max()*.12)&(e[:-1]<=e.max()*.12))[0];k=[];
for x in on:
    if not k or x-k[-1]>SR*.5:k.append(x)
for x in k[1:5]:eins('geld',schnitt(c[max(0,x-200):x+int(.9*SR)]),.55)
for i in(3,7,13):eins('rascheln',schnitt(lies(Q+f's-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{i:02d}.flac')),.6)
kr=fil(lies(Q+'s-11/crows-singing/Crows.ogg'),350);eins('kraehen',schnitt(kr[:int(4.4*SR)]),.7);eins('kraehen',schnitt(kr[int(4.4*SR):]),.7);eins('kraehen',schnitt(fil(lies(Q+'s-10/crow-caw/crow_caw.wav'),250)),.7)
for f in range(1,11):eins('vogel',schnitt(fil(lies(Q+f's-11/forest-bird-sounds/forest_birds/Forest Birds/Forest Birds {f}.wav'),1500)),.6)
eins('ziege',schnitt(fil(lies(Q+'s-8/baby-animals-sounds-pack/baby-animals_0/Bleat.ogg'),200,7000)),.6);m=lies(Q+'s-8/baby-animals-sounds-pack/baby-animals_0/Moo.ogg');eins('kuh',schnitt(fil(np.interp(np.arange(0,len(m),.72),np.arange(len(m)),m),60,2600)),.6)
t=lies(Q+'s-9/tree-creaking/tree_creak_0.ogg');eins('knarren',schnitt(fil(t,100))[:int(3.2*SR)],.55)
V=Q+'s-8/various-sound-effects/sounds_8/'
eins('tuer_auf',schnitt(lies(V+'door_creak_open.wav'))[:int(2.6*SR)],.6);eins('tuer_zu',schnitt(lies(V+'door_creak_close.wav'))[-int(2.2*SR):],.6)
for i in(1,2,3):
    a=erst(lies(Q+f's-9/25-cc0-bang-firework-sfx/25-CC0-bang-sfx/shot_0{i}.ogg'),1.3);n=int(2.6*SR);h=np.random.default_rng(i).standard_normal(n)*np.exp(-np.arange(n)/SR/.55);h[0]=0;w=fil(np.convolve(a,fil(h,90,1500))[:n],80);o=w/np.abs(w).max()*.35;o[:len(a)]+=a/np.abs(a).max();eins('schuss',o,.95)
N_=int(4.2*SR);o=np.zeros(N_);kn=fil(lies(Q+'s-9/tree-creaking/tree_creak_0.ogg'),100)[:int(1.7*SR)];o[:len(kn)]+=kn/np.abs(kn).max()*.45
ra=lies(Q+'s-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle03.flac')[:int(2.*SR)];ra=ra/np.abs(ra).max()*np.linspace(0,1,len(ra))**2*.6;o[int(.35*SR):int(.35*SR)+len(ra)]+=ra
for f,t0,g in((W[0],2.0,1.),(W[3],2.12,.6),(C[2],2.02,.5),(C[5],2.35,.3)):
    y=schnitt(lies(f))[:int(1.7*SR)];y=y/np.abs(y).max()*g*np.exp(-np.arange(len(y))/SR/.6);i=int(t0*SR);n=min(len(y),N_-i);o[i:i+n]+=y[:n]
t_=np.arange(int(.7*SR))/SR;o[int(2.0*SR):int(2.0*SR)+len(t_)]+=np.sin(2*np.pi*(58*t_-14*t_**2))*np.exp(-t_/.16)*.9;eins('baumfall',o,.95)
for i in(1,3,5):eins('essen',schnitt(lies(Q+f's-9/7-eating-crunches/crunch_-_tito/crunch.{i}.ogg')),.5)
for v in(1.,1.12,.92):
    a=erst(fil(lies(Q+'s-10/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_rock_hit_01.ogg'),1400),.16);eins('funke',np.interp(np.arange(0,len(a),v*1.5),np.arange(len(a)),a),.6)
eins('zisch',schnitt(lies(V+'match.wav')),.5)
w_=fil(lies(Q+'s-9/large-wings-flap/wings_flap_large/wings_flap_large.ogg'),180)
fl=np.concatenate([erst(x,.11)*g for x,g in zip([w_[int(k*.4*SR)%max(1,len(w_)-SR//2):][:SR//2] for k in range(7)],(1,.9,1,.8,.9,.6,.4))]);eins('fluegel',np.interp(np.arange(0,len(fl),1.35),np.arange(len(fl)),fl),.6)
eins('sprung',schnitt(lies(Q+'s-11/fantasy-sound-effects-tinysized-sfx/tinysized/sfx-cc0/boots-leather-jump-01.wav')),.5)
for f in('wood01','wood02','wood03'):eins('diele',schnitt(lies(D+f+'.ogg')),.6)
tr=fil(lies(Q+'s-10/horse-trotting/Trot.ogg'),90);tt=teile(tr,.16,40);tt=[x for x in tt if np.abs(x).max()>.3*np.abs(tr).max()][:8]
print('Hufe',len(tt))
for x in tt:eins('huf',x,.7)
eins('wiehern',schnitt(fil(lies(Q+'s-8/baby-animals-sounds-pack/baby-animals_0/Whinny.ogg'),150)),.6)
for i in(1,3,5):eins('platsch',schnitt(lies(Q+f's-12/6-short-water-splashes/ezwa-water_splash/ezwa-water_splash/water_splash-0{i}.flac'))[:int(1.2*SR)],.6)
eins('guss',schnitt(lies(Q+'s-11/fantasy-sound-effects-tinysized-sfx/tinysized/sfx-cc0/water-pour-01.wav'))[:int(2.*SR)],.6)
for i,j in((13,3),(16,7),(5,13)):
    a=fil(lies(Q+f's-12/swish-bamboo-stick-weapon-swhoshes/swoshes/swosh-{i:02d}.flac'),500);b=fil(lies(Q+f's-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{j:02d}.flac'),1200)[:int(.5*SR)];n=int(.5*SR);o=np.zeros(n);o[:min(n,len(a))]+=a[:n]/np.abs(a).max()*.6;w=np.sin(np.linspace(0,np.pi,len(b)))**1.5;o[:len(b)]+=b/np.abs(b).max()*w*.8;eins('sense',o,.65)
for i in(0,2,4):
    a=erst(lies(H[i]),.16);b=fil(lies(Q+f's-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{3+i:02d}.flac'),1500)[:int(.3*SR)];o=np.zeros(int(.34*SR));a=fil(a,None,700);o[:len(a)]+=a/np.abs(a).max();b=b*np.linspace(1,0,len(b));o[:len(b)]+=b/np.abs(b).max()*.4;eins('dreschen',o,.8)
G_=Q+'s-10/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/'
for i in(1,3,5):eins('klirr',schnitt(lies(G_+f'bfh1_glass_breaking_0{i}.ogg'))[:int(1.3*SR)],.7)
for i in(1,2):eins('glas',schnitt(lies(G_+f'bfh1_glass_hit_0{i}.ogg'))[:int(.7*SR)],.45)
rg=np.random.default_rng(9);nn=int(1.1*SR);hh=np.sin(np.linspace(0,np.pi,nn))**.7;eins('puste',fil(rg.standard_normal(nn),350,1500)*hh,.35)
for q_ in(3,8):
    x_=fil(rg.standard_normal(int(.34*SR)),500,3800)*np.exp(-np.linspace(0,5,int(.34*SR)))*np.minimum(1,np.linspace(0,12,int(.34*SR)));eins('schaufel',x_,.45)
for i_,(fn,g_) in enumerate((('metal_hit_01',1.),('metal_hit_03',1.04),('metal_hit_05',.97))):
    x_=fil(erst(lies(G_+'bfh1_'+fn+'.ogg'),.12),700);n=int(.75*SR);t=np.arange(n)/SR;o=sum(a_*np.sin(2*np.pi*f_*g_*t)*np.exp(-t*d_) for f_,a_,d_ in((2140,.5,7),(3370,.42,9),(5230,.30,13),(7010,.16,20),(980,.25,22)));o[:len(x_)]+=x_/np.abs(x_).max()*.9;o[:20]*=np.linspace(0,1,20);eins('amboss',o,.8)
n=int(1.5*SR);t=np.arange(n)/SR;x_=fil(rg.standard_normal(n),1200,9000)*np.minimum(1,t*30)*np.exp(-t*2.6);eins('loeschen',x_,.6)
n=int(1.0*SR);x_=fil(rg.standard_normal(n),120,900)*np.sin(np.linspace(0,np.pi,n))**1.3;eins('balg',x_,.55)
n=int(1.1*SR);t=np.arange(n)/SR;x_=fil(rg.standard_normal(n),1800,7000)*(.7+.3*np.sin(2*np.pi*9*t))*np.sin(np.linspace(0,np.pi,n))**.5;eins('schleifen',x_,.35)
raus('kurz',np.concatenate(B),80)
# Umgebung als Schleifen
v=fil(lies(Q+'s-10/ambient-bird-sounds/birds-isaiah658_0.ogg'),900);w=fil(lies(Q+'s-11/forest-bird-sounds/forest_birds/Forest Birds/Raw/Forest 2.wav',8,34),180);n=min(len(v),len(w));schl('tag',norm(schleife(w[:n]*10**(10/20)*.9+v[:n]*.55),rms=-27),56)
schl('wind',norm(schleife(fil(lies(Q+'s-3/windy-ambient-noise/windy_ambiance_0.ogg',0,26),70,2200)),rms=-22),48)
f=lies(Q+'s-9/fireplace-sound-loop/fire.wav',0,20);f=fil(f,160);schl('feuer',norm(schleife(f,1.),rms=-22),64)
g=fil(lies(Q+'s-9/crickets-ambient-noise-loopable/crickets_1.mp3'),1800,9000);schl('nacht',norm(schleife(g,.8),rms=-30),48)
b=fil(lies(Q+'s-9/waterflow-sound/waterflow.mp3',0,14),200,6000);schl('bach',norm(schleife(b,1.),rms=-24),48)
rng=np.random.default_rng(4);n=int(8*SR);t=np.arange(n)/SR
ru=fil(rng.standard_normal(n),40,240);ru*=1+.5*np.sin(2*np.pi*1.0*t);ru/=np.abs(ru).max();gr=fil(rng.standard_normal(n),700,2600);gr*=(.6+.4*np.sin(2*np.pi*1.*t+1));gr/=np.abs(gr).max();o=ru*.7+gr*.12
kl=[teile(fil(lies(f),200),.12,2) for f in glob.glob(Q+'s-8/medieval*/*/*Haft on Haft.wav')][0]
for i in range(32):
    x=kl[i%len(kl)]*(.5+.2*(i%4==0));p_=int(i*.25*SR);o[p_:p_+len(x)]+=x[:n-p_]
schl('muehle',norm(o,rms=-23),56)
n=int(6*SR);t=np.arange(n)/SR;ro=fil(rng.standard_normal(n),50,420);ro*=.7+.3*np.sin(2*np.pi*1.5*t)*np.sin(2*np.pi*.5*t);ro/=np.abs(ro).max();cr=fil(lies(Q+'s-9/tree-creaking/tree_creak_0.ogg'),300)[:n];cr=np.interp(np.arange(0,len(cr),1.4),np.arange(len(cr)),cr);o=ro*.6;o[:len(cr)]+=cr/np.abs(cr).max()*.35
for i in range(12):
    x=fil(kl[i%len(kl)],None,900)*.35*rng.random();p_=int(rng.random()*(n-len(x)));o[p_:p_+len(x)]+=x
schl('wagen',norm(o,rms=-23),48)
f=fil(lies(Q+'s-9/fireplace-sound-loop/fire.wav',0,14),40,900);n=len(f);r_=fil(np.random.default_rng(5).standard_normal(n),35,260);o=f/np.abs(f).max()*.35+r_/np.abs(r_).max()*.8;schl('ofen',norm(schleife(o,1.),rms=-22),56)
n=int(5*SR);o=np.zeros(n);rq=np.random.default_rng(6)
for i in range(150):
    L_=int(rq.uniform(.03,.09)*SR);t=np.arange(L_)/SR;f_=rq.uniform(180,620);x_=np.sin(2*np.pi*(f_*t+f_*2.2*t*t))*np.exp(-t*45)*rq.uniform(.2,1);p_=rq.integers(0,n-L_);o[p_:p_+L_]+=x_
schl('kessel',norm(o+fil(rq.standard_normal(n),200,1200)*.03,rms=-26),48)
json.dump({'k':M,'s':P},open(O+'kurz.json','w'));print({k:len(v) for k,v in M.items()},pos/SR);print({k:round(sum(x[1] for x in v)/len(v),2) for k,v in M.items()})
