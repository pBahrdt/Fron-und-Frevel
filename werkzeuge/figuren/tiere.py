import sys;sys.path.insert(0,'/home/claude/bau');from haut import *;import struct,cv2
from scipy.spatial.transform import Rotation as Ro
O='/home/claude/spiel/leute/'
for n,z in(('Goat_Brown_01','ziege'),('Horse_Brown_01','pferd'),('Bird_Chicken_Brown_01','huhn'),('Cow_Brown_01','kuh')):
    r=lade(n);P=r['P'];print(z,P.min(0).round(2),P.max(0).round(2),[b for b in r['bones']][:40])
    B=bytearray();H={}
    def pk(a):
        while len(B)%4:B.append(0)
        o=len(B);B.extend(a.tobytes());return[o,int(a.size),a.dtype.str]
    H=dict(pos=pk(P.astype('<f4')),nor=pk(np.round(r['N']*127).clip(-127,127).astype('i1')),uv=pk((r['U']).astype('<f4')),idx=pk(r['F'].astype('<u2').ravel()));j=json.dumps(H).encode();j+=b' '*(-len(j)%4);open(O+z+'.bin','wb').write(struct.pack('<I',len(j))+j+B)
    f=glob.glob(f'/home/claude/quellen/rb/Assets/Animals/{n}/Textures/*color*.tga')[0]
    from PIL import Image;Image.open(f).convert('RGB').resize((1024,1024) if z!='huhn' else (512,512),1).save(O+z+'.jpg',quality=82)
