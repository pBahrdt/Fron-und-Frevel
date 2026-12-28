# Die Tabelle E2M (Lautschrift-Kürzel) folgt der Klasse EspeakG2P aus KittenTTS (KittenML, Apache-2.0),
# Wortlaut der Lizenz: compliance/LICENSES/Apache-2.0.txt. espeak-ng (GPL-3.0) wird nur als getrenntes Programm aufgerufen und liegt nicht bei.
import sys,re,json,subprocess,numpy as np,onnxruntime as ort
sys.path.insert(0,'/home/claude/bau/stimme')
SR=24000;H='/home/claude/bau/kitten/';V=json.load(open(H+'vocab.json'))
so=ort.SessionOptions();so.intra_op_num_threads=1;S=ort.InferenceSession(H+'nano_de.onnx',so)
_z=np.load(H+'voices_de.npz',allow_pickle=False);PACK={k:_z[k] for k in _z.files}
E2M=sorted({'a^ɪ':'I','a^ʊ':'W','d^z':'ʣ','d^ʒ':'ʤ','e^ɪ':'A','o^ʊ':'O','ə^ʊ':'Q','s^s':'S','t^s':'ʦ','t^ʃ':'ʧ','ɔ^ɪ':'Y'}.items())
src=open('/home/claude/bau/stimme/alles.py').read();FIX=eval(re.search(r'^FIX=(\{.*\})$',src,re.M)[1])
def tie(s):
    for a in ('aɪ','aʊ','ts','tʃ','dʒ','ɔɪ'):s=s.replace(a,a[0]+'^'+a[1:])
    return s
_c={}
def espeak(s):
    if s in _c:return _c[s]
    r=subprocess.run(['/home/claude/bau/espk/src/espeak-ng','--path=/home/claude/bau','-v','de','-q','--ipa','--tie=^',s],capture_output=True,text=True);t=re.sub(r'\([a-z-]+\)','',' '.join(r.stdout.split())).replace('??','ʊɾ');o=[]
    for w in t.split(' '):
        k=w.replace('ˈ','').replace('ˌ','').replace('^','');v=FIX.get(k)
        if v:w=tie(v if 'ˈ' in w or k!='ɪks' else v.replace('ˈ',''))
        o.append(w)
    t=' '.join(o)
    for a,b in E2M:t=t.replace(a,b)
    _c[s]=t=t.replace('^','').replace('-','');return t
def laut(text):
    """wie im Training: Satzzeichen bleiben stehen, dazwischen Lautschrift"""
    t=text.replace('„','').replace('“','').replace('’','').replace(' – ',', ').replace('–',',');o=''
    for p in re.findall(r'[^,;:.!?…]+|[,;:.!?…]+',t):
        o+=(p.strip()+' ') if re.match(r'[,;:.!?…]',p.strip() or 'x') else (espeak(p.strip()) if p.strip() else '')
    return re.sub(r'\s+',' ',o).strip()
def stil(m,n):
    """m: {Stimme: Anteil}; getrennt fuer Klangfarbe (0:128) und Sprechweise (128:256) moeglich"""
    a,b=m if isinstance(m,tuple) else (m,m);i=min(n,509);s=np.zeros(256,np.float32)
    for k,v in a.items():s[:128]+=v*PACK[k][i,:128]
    for k,v in b.items():s[128:]+=v*PACK[k][i,128:]
    return s[None]
def syn(ph,m,tempo=1.):
    ids=[0]+[V[c] for c in ph if c in V]+[10,0];w,d=S.run(None,{'input_ids':np.array([ids],np.int64),'style':stil(m,len(ids)-1),'speed':np.array([tempo],np.float32)})
    w=w.astype(np.float32);w/=max(1,abs(w).max());sp=max(1,round(len(w)/max(1,int(d.sum()))));e=max(0,int(d[-1])-1)*sp;w=w[:len(w)-e] if e else w;f=min(120,len(w)//8);w=w.copy();w[:f]*=np.linspace(0,1,f);w[-f:]*=np.linspace(1,0,f);return w
