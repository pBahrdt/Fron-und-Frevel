import sys;sys.path.insert(0,'/home/claude/bau');from haut import *;import struct
from scipy.spatial.transform import Rotation as Ro
from PIL import Image
O='/home/claude/spiel/leute/'
def mach(roh,name,pre,A,Bv,hals,texsz=1024):
    r=lade(roh);P=r['P'];bn=[b.replace(pre,'') for b in r['bones']];bp=r['bp'];K={b:i for i,b in enumerate(bn)}
    kopf=[b for b in bn if b.startswith(('Neck','Head','Ear','Xtra')) and 'Helper' not in b];CH={}
    hk=sorted([b for b in kopf if b.startswith('Neck')])+['Head']
    for i,b in enumerate(hk):CH[b]=hk[i:]+[k for k in kopf if k not in hk]
    tl=sorted([b for b in bn if b.startswith('Tail')])
    for i,b in enumerate(tl):CH[b]=tl[i:]
    for s in'LR':
        v=[s+'_UpperArm',s+'_Forearm',s+'_Hand',s+'_Finger0',s+'_Finger01'];h=[s+'_Thigh',s+'_Calf',s+'_Foot',s+'_Toe0',s+'_Toe01']
        for c in(v,h):
            for i,b in enumerate(c):CH[b]=[q for q in c[i:] if q in K]
    def pose(w,hoch=0,nick=0):
        M=np.tile(np.eye(4),(len(bn),1,1))
        for b,a in w.items():
            ax,a=('y',a[1]) if isinstance(a,tuple) else ('x',a);R=np.eye(4);R[:3,:3]=Ro.from_euler(ax,a,degrees=True).as_matrix();i=K[b];c=(M[i]@np.append(bp[i],1))[:3];T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;G=T@R@U
            for k in CH[b]:M[K[k]]=G@M[K[k]]
        if nick:
            R=np.eye(4);R[:3,:3]=Ro.from_euler('x',nick,degrees=True).as_matrix();c=np.array([0,1.,0]);T=np.eye(4);T[:3,3]=c;U=np.eye(4);U[:3,3]=-c;M=(T@R@U)[None]@M
        M[:,1,3]+=hoch;X=np.c_[P,np.ones(len(P))];Q=np.zeros_like(P)
        for j in range(4):Q+=r['W'][:,j:j+1]*np.einsum('nij,nj->ni',M[r['I'][:,j]],X)[:,:3]
        return Q/np.maximum(r['W'].sum(1,keepdims=True),1e-6)
    P0=P;P=pose({tl[0]:-70}) if name=='pferd' else P;P1=P;P=P0
    def gang(ph,off,sv,sh,bv,bh):
        d={}
        for s in'LR':
            for v,(u,f,h) in((1,('_UpperArm','_Forearm','_Hand')),(0,('_Thigh','_Calf','_Foot'))):
                q=ph+off[s+('v' if v else 'h')]*2*np.pi;sw=np.sin(q);beu=max(0,np.cos(q))**1.3   # cos>0: Bein schwingt vor
                if v:d[s+u]=-sv*sw;d[s+f]=bv*beu;d[s+h]=-0+bv*.9*beu*-1 if False else bv*.7*beu
                else:d[s+u]=-sh*sw-bh*.35*beu;d[s+f]=bh*.8*beu;d[s+h]=-bh*.9*beu
        return d
    PO={}
    for i in range(8):
        ph=2*np.pi*i/8;w=gang(ph,dict(Lh=0,Lv=.25,Rh=.5,Rv=.75),A[0],A[0]*.95,Bv[0],Bv[0]);w[hk[0]]=hals+3*np.sin(2*ph);w[tl[0]]=-70 if name=='pferd' else 0;w[tl[min(1,len(tl)-1)]]=('y',9*np.sin(ph));w={k:w[k] for k in w};PO[f'g{i}']=pose(w,.012*np.cos(2*ph))
    for i in range(6):
        ph=2*np.pi*i/6;w=gang(ph,dict(Lh=0,Rh=.12,Lv=.52,Rv=.66),A[1],A[1]*.9,Bv[1],Bv[1]);w[hk[0]]=hals+9*np.sin(ph+.6);w[tl[0]]=-34 if name=='pferd' else 8;PO[f'r{i}']=pose(w,.10+.09*np.sin(ph+1.2),4.5*np.sin(ph))
    n1=len(hk)-1;w={hk[0]:46 if name=='pferd' else 52 if name=='ziege' else 40};w.update({hk[k]:[0,30,22,0][k] if k<3 else 0 for k in range(1,n1)});w['Head']=-44;w[tl[0]]=-70 if name=='pferd' else 0;PO['grasen']=pose(w)
    B=bytearray()
    def pk(a):
        while len(B)%4:B.append(0)
        o=len(B);B.extend(a.tobytes());return[o,int(a.size),a.dtype.str]
    H=dict(pos=pk(P1.astype('<f4')),nor=pk(np.round(r['N']*127).clip(-127,127).astype('i1')),uv=pk(r['U'].astype('<f4')),idx=pk(r['F'].astype('<u2').ravel()),mo={k:pk(((q-P1)*10000).round().clip(-32767,32767).astype('<i2')) for k,q in PO.items()});j=json.dumps(H).encode();j+=b' '*(-len(j)%4);open(O+name+'.bin','wb').write(struct.pack('<I',len(j))+j+B)
    f=glob.glob(f'/home/claude/quellen/rb/Assets/Animals/{roh}/Textures/*color*.tga')[0];Image.open(f).convert('RGB').resize((texsz,texsz),1).save(O+name+'.jpg',quality=82)
    import cv2;tx=cv2.imread(O+name+'.jpg');I=[];uv=r['U'][r['F']].mean(1);F=r['F']
    for k in('g0','g2','g4','g6','r0','r2','r4','grasen'):
        q=PO[k];im=np.full((300,440,3),60,np.uint8);o=np.argsort(q[F].mean(1)[:,0])
        for t in o:
            p=(q[F[t]][:,[2,1]]*[-115,-115]+[200,265]).astype(np.int32);u=uv[t];col=tx[int((1-u[1]%1)*(texsz-1)),int(u[0]%1*(texsz-1))].astype(float)*1.2;cv2.fillConvexPoly(im,p,col.clip(0,255).tolist())
        cv2.putText(im,name+' '+k,(8,20),0,.6,(255,255,255),1);I.append(im)
    print(name,len(B));return np.vstack([np.hstack(I[:4]),np.hstack(I[4:])])
import cv2

r=lade('Cow_Brown_01');B=[b.replace('cow_','') for b in r['bones']];print('Helper',r['bp'][B.index('Xtra_Helper')],'Kopf',r['bp'][B.index('Head')])
cv2.imwrite('/home/claude/bau/h.jpg',np.vstack([mach('Goat_Brown_01','ziege','goat_',(22,34),(42,60),0),mach('Cow_Brown_01','kuh','cow_',(15,26),(30,46),2)]))
