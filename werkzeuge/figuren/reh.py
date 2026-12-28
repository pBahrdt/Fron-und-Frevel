import sys;sys.path.insert(0,'/home/claude/bau');from haut import *;import struct
from scipy.spatial.transform import Rotation as Ro
from PIL import Image
O='/home/claude/spiel/leute/';r=lade('Deer_Roe_Tabby_01');P=r['P'];bn=[b.replace('roe_deer_','') for b in r['bones']];bp=r['bp'];K={b:i for i,b in enumerate(bn)}
CH={'Neck':['Neck','Neck1','Neck2','Head','Ear_R','Ear_L','Xtra_Eye_L','Xtra_Eye_R','Xtra_Mouth']}
for s in'LR':
    CH[s+'_UpperArm']=[s+'_UpperArm',s+'_Forearm',s+'_Hand',s+'_Finger0'];CH[s+'_Forearm']=[s+'_Forearm',s+'_Hand',s+'_Finger0'];CH[s+'_Hand']=[s+'_Hand',s+'_Finger0']
    CH[s+'_Thigh']=[s+'_Thigh',s+'_Calf',s+'_Foot',s+'_Toe0'];CH[s+'_Calf']=[s+'_Calf',s+'_Foot',s+'_Toe0'];CH[s+'_Foot']=[s+'_Foot',s+'_Toe0']
CH['Neck1']=CH['Neck'][1:];CH['Neck2']=CH['Neck'][2:];CH['Head']=CH['Neck'][3:]
AUF={'Spine','Spine1','Spine2','Pelvis'}
def pose(w,hoch=0,nick=0):
    """w: {Knochen: Winkel um x}; Kette in Reihenfolge anwenden (Eltern zuerst)"""
    M=np.tile(np.eye(4),(len(bn),1,1))
    for b,a in w.items():
        R=np.eye(4);R[:3,:3]=Ro.from_euler('x',a,degrees=True).as_matrix();i=K[b];c=(M[i]@np.append(bp[i],1))[:3];T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;G=T@R@U
        for k in CH[b]:M[K[k]]=G@M[K[k]]
    if nick:
        R=np.eye(4);R[:3,:3]=Ro.from_euler('x',nick,degrees=True).as_matrix();c=np.array([0,.6,0]);T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;M=(T@R@U)[None]@M
    M[:,1,3]+=hoch;X=np.c_[P,np.ones(len(P))];Q=np.zeros_like(P);N=np.zeros_like(P)
    for j in range(4):Q+=r['W'][:,j:j+1]*np.einsum('nij,nj->ni',M[r['I'][:,j]],X)[:,:3];N+=r['W'][:,j:j+1]*np.einsum('nij,nj->ni',M[r['I'][:,j]][:,:3,:3],r['N'])
    return Q/np.maximum(r['W'].sum(1,keepdims=True),1e-6),N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
def bein(v,h):  # v vorn, h hinten: Schwung nach vorn positiv (Grad), Beugung
    d={}
    for s,(a,k) in zip('LR',v):d[s+'_UpperArm']=-a;d[s+'_Forearm']=k;d[s+'_Hand']=-k*1.1
    for s,(a,k) in zip('LR',h):d[s+'_Thigh']=-a;d[s+'_Calf']=-k*.6;d[s+'_Foot']=k*1.0
    return d
POSEN=dict(kopfhoch=pose({'Neck':-34,'Neck1':-16,'Head':44}),aesen=pose({'Neck':47,'Neck1':24,'Neck2':2,'Head':-38}),
 lauf0=pose({**bein([(38,8),(30,14)],[(-34,4),(-40,8)]),'Neck':-26,'Head':22},.16,-6),lauf1=pose({**bein([(-30,40),(-22,48)],[(34,26),(28,34)]),'Neck':-12,'Head':14},.02,8),
 geh0=pose({**bein([(18,4),(-16,8)],[(-16,4),(18,10)]),'Neck':-24,'Head':26}),geh1=pose({**bein([(-16,8),(18,4)],[(18,10),(-16,4)]),'Neck':-28,'Head':30}))
if __name__=='__main__':
    B=bytearray();H={}
    def pk(a):
        while len(B)%4:B.append(0)
        o=len(B);B.extend(a.tobytes());return[o,int(a.size),a.dtype.str]
    H=dict(pos=pk(P.astype('<f4')),nor=pk(np.round(r['N']*127).clip(-127,127).astype('i1')),uv=pk(r['U'].astype('<f4')),idx=pk(r['F'].astype('<u2').ravel()),mo={k:pk(((q-P)*10000).round().clip(-32767,32767).astype('<i2')) for k,(q,n) in POSEN.items()});j=json.dumps(H).encode();j+=b' '*(-len(j)%4);open(O+'reh.bin','wb').write(struct.pack('<I',len(j))+j+B)
    Image.open(glob.glob('/home/claude/quellen/rb/Assets/Animals/Deer*/Textures/*color*.tga')[0]).convert('RGB').resize((512,512),1).save(O+'reh.jpg',quality=84);print(len(B),{k:(q.min(0).round(2).tolist(),q.max(0).round(2).tolist()) for k,(q,n) in POSEN.items()})
    import cv2;tx=cv2.imread(O+'reh.jpg');I=[]
    for k,(q,n) in {'ruhe':(P,r['N']),**POSEN}.items():
        im=np.full((330,400,3),60,np.uint8);zb=np.full((330,400),-1e9);F=r['F'];c=q[F].mean(1);uv=r['U'][F].mean(1);o=np.argsort(c[:,0])
        for f in o:
            p=(q[F[f]][:,[2,1]]*[-190,-190]+[250,250]).astype(np.int32);u=uv[f];col=tx[int((1-u[1]%1)*511),int(u[0]%1*511)].astype(float)*(.55+.45*abs(n[F[f]].mean(0)[1]));cv2.fillConvexPoly(im,p,col.tolist())
        cv2.putText(im,k,(8,20),0,.6,(255,255,255),1);I.append(im)
    I.append(I[0]*0);cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([np.hstack(I[:4]),np.hstack(I[4:])]))
