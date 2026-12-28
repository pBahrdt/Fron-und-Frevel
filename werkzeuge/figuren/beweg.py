import json,base64,numpy as np,struct,glob,os
from scipy.spatial.transform import Rotation as Ro
from scipy.interpolate import CubicSpline
D=lambda t:np.frombuffer(base64.b64decode(t),np.float32)
SK={g:json.load(open(f'/home/claude/bau/skel_{g}.json'))['bones'] for g in 'mf'}
assert [b['n'] for b in SK['m']]==[b['n'] for b in SK['f']] or print('Reihenfolge anders',set(b['n'] for b in SK['m'])^set(b['n'] for b in SK['f']))
NM=[b['n'] for b in SK['m']];PA=[b['p'] for b in SK['m']];B=len(NM);J={n:i for i,n in enumerate(NM)}
def rest(g):
    q=[];p=[]
    for b in SK[g]:m=np.array(b['m']).reshape(4,4).T;q.append(Ro.from_matrix(m[:3,:3]).as_quat());p.append(m[:3,3])
    return np.array(q),np.array(p)
RQ={g:rest(g) for g in 'mf'}
FPS=15
def lese(n):
    g=n[0];a=json.load(open(f'ani/{n}.json'))['anims'][0];T=a['d'];N=max(2,int(round(T*FPS))+1);t=np.linspace(0,T,N);q=np.repeat(RQ[g][0][None],N,0);pos=np.zeros((N,3))
    for nm,tt,vv in a['tr']:
        k,c=nm.rsplit('.',1);k=k.replace('Bip01_','').replace('Bip01','Root')
        if k not in J:continue
        tt=D(tt);
        if c=='quaternion':
            v=D(vv).reshape(-1,4).copy()
            for i in range(1,len(v)):
                if v[i]@v[i-1]<0:v[i]*=-1
            o=np.stack([np.interp(t,tt,v[:,i]) for i in range(4)],1);q[:,J[k]]=o/np.linalg.norm(o,axis=1)[:,None]
        elif c=='position' and k=='Root':v=D(vv).reshape(-1,3);pos=np.stack([np.interp(t,tt,v[:,i]) for i in range(3)],1)
    return q,pos,T
def fk(q,pos,g='m'):
    N=len(q);R=[None]*B;P=[None]*B;rp=RQ[g][1]
    for i in range(B):
        l=Ro.from_quat(q[:,i])
        if PA[i]<0:R[i]=l;P[i]=pos.copy()
        else:R[i]=R[PA[i]]*l;P[i]=P[PA[i]]+R[PA[i]].apply(rp[i])
    return R,P
def setw(q,R,i,W):q[:,i]=(R[PA[i]].inv()*W).as_quat();R[i]=W
def ik(q,pos,a,b,c,ziel,pol,g='m',hand=None):
    """Zwei-Knochen-IK: Ketten a-b-c, Endpunkt nach ziel (N,3), Knick Richtung pol"""
    R,P=fk(q,pos,g);A,Bb,C=J[a],J[b],J[c];p0=P[A];l1=np.linalg.norm(P[Bb]-P[A],axis=1);l2=np.linalg.norm(P[C]-P[Bb],axis=1);d=ziel-p0;L=np.linalg.norm(d,axis=1);L2=np.minimum(L,(l1+l2)*.995);u=d/L[:,None];tgt=p0+u*L2[:,None]
    pol=pol-(pol*u).sum(1)[:,None]*u;pol/=np.linalg.norm(pol,axis=1)[:,None]+1e-9;ca=np.clip((l1**2+L2**2-l2**2)/(2*l1*L2),-1,1);kn=p0+u*(l1*ca)[:,None]+pol*(l1*np.sqrt(1-ca**2))[:,None]
    def dreh(R0,v0,v1,n0,n1):
        # Rahmen (Richtung, Knicknormale) von alt nach neu
        def fr(v,n):x=v/np.linalg.norm(v,axis=1)[:,None];z=n-(n*x).sum(1)[:,None]*x;z/=np.linalg.norm(z,axis=1)[:,None]+1e-9;return Ro.from_matrix(np.stack([x,np.cross(z,x),z],-1))
        return fr(v1,n1)*fr(v0,n0).inv()*R0
    n0=np.cross(P[Bb]-P[A],P[C]-P[Bb]);bad=np.linalg.norm(n0,axis=1)<1e-2;n1=np.cross(kn-p0,tgt-kn);n0[bad]=n1[bad]
    Wc=R[C];Wa=dreh(R[A],P[Bb]-P[A],kn-p0,n0,n1);Wb=dreh(R[Bb],P[C]-P[Bb],tgt-kn,n0,n1);setw(q,R,A,Wa);setw(q,R,Bb,Wb);setw(q,R,C,Wc if hand is None else hand);return q
def rx(q,pos,n,ang,ax=(1,0,0),g='m'):
    R,P=fk(q,pos,g);i=J[n];W=Ro.from_rotvec(np.radians(np.broadcast_to(ang,(len(q),)))[:,None]*np.array(ax,float))*R[i];q[:,i]=(R[PA[i]].inv()*W).as_quat();return q
def schleich(n='m_walk_slow_01',tief=17):
    q,pos,T=lese(n);g=n[0];R,P=fk(q,pos,g);fz={s:(P[J[s+'_Foot']].copy(),R[J[s+'_Foot']]) for s in 'LR'}
    p2=pos.copy();p2[:,1]=p2[:,1]-tief;p2[:,2]-=2;q=rx(q,p2,'Spine',17);q=rx(q,p2,'Spine1',9);q=rx(q,p2,'Neck',-6);q=rx(q,p2,'Head',-15)
    for s in 'LR':
        z=fz[s][0];q=ik(q,p2,s+'_Thigh',s+'_Calf',s+'_Foot',z,np.tile([[.12 if s=='L' else -.12,.15,1.]],(len(q),1)),g,fz[s][1])
        R,P=fk(q,p2,g);h=P[J[s+'_Hand']];zz=h+np.array([0,14,14]);q=ik(q,p2,s+'_UpperArm',s+'_Forearm',s+'_Hand',zz,np.tile([[.5 if s=='L' else -.5,-.5,-1.]],(len(q),1)),g)
    return q,p2,T
FAUST=None
def faust(q,seiten='LR'):
    for s in seiten:
        for f in range(5):
            for k in('','1','2'):
                i=J.get(f'{s}_Finger{f}{k}')
                if i is None:continue
                w={'':50,'1':78,'2':55}[k] if f else {'':12,'1':25,'2':30}[k];b=Ro.from_quat(RQ['m'][0][i]);q[:,i]=(b*Ro.from_rotvec([0,0,np.radians(w)])).as_quat()
    return q
def kampf(keys,T,schleife=False,stiel=None):
    """keys: Liste (t, wurzel(xyz cm), rumpfdrehung, rumpfneigung, handR, handL, fussL, fussR) – Splines"""
    N=int(round(T*FPS))+1;t=np.linspace(0,T,N);tt=[k[0] for k in keys];f=lambda i:CubicSpline(tt,np.array([np.atleast_1d(k[i]) for k in keys],float),bc_type='periodic' if schleife else 'clamped')(t)
    q0,p0,_=lese('m_idle_neutral_01');q=np.repeat(q0[:1],N,0);R,P=fk(q,np.repeat(p0[:1],N,0));fr={s:R[J[s+'_Foot']] for s in 'LR'};ho=P[J['L_Foot']][0,1]
    pos=f(1);dr=f(2)[:,0];ne=f(3)[:,0]
    W=Ro.from_euler('y',(dr*.45)[:,None],degrees=True);q[:,0]=(W*Ro.from_quat(q[:,0])).as_quat()
    q=rx(q,pos,'Spine',dr*.25,(0,1,0));q=rx(q,pos,'Spine1',dr*.3,(0,1,0));q=rx(q,pos,'Spine',ne*.6);q=rx(q,pos,'Spine2',ne*.4);q=rx(q,pos,'Neck',-dr*.4,(0,1,0));q=rx(q,pos,'Head',-dr*.5,(0,1,0));q=rx(q,pos,'Head',-ne*.7)
    for s,i,w in(('L',6,18),('R',7,-42)):
        z=f(i);z[:,1]+=ho;q=ik(q,pos,s+'_Thigh',s+'_Calf',s+'_Foot',z,np.tile([[.25 if s=='L' else -.55,.1,1.]],(N,1)),'m',Ro.from_euler('y',w,degrees=True)*fr[s])
    hr,hl=f(4),f(5);st=hl-hr if stiel is None else np.array(stiel,float);st/=np.linalg.norm(st,axis=1)[:,None]
    for s,z in(('R',hr),('L',hl)):
        q=ik(q,pos,s+'_UpperArm',s+'_Forearm',s+'_Hand',z,np.tile([[.55 if s=='L' else -.55,-1,-.25]],(N,1)))
        # Hand um den Stock legen: Fingerachse quer zum Stock, Handflaeche zum Stock
        R,P=fk(q,pos);u=P[J[s+'_Hand']]-P[J[s+'_Forearm']];u/=np.linalg.norm(u,axis=1)[:,None];x=u-(u*st).sum(1)[:,None]*st*.75;x/=np.linalg.norm(x,axis=1)[:,None]
        h=R[J[s+'_Hand']].as_matrix();x0=h[:,:,0];z0=h[:,:,2];e=st if s=='L' else -st;zz=e-(e*x).sum(1)[:,None]*x;zz/=np.linalg.norm(zz,axis=1)[:,None]
        sg=np.sign((zz*z0).sum(1).mean()) or 1;zz=zz*sg;H=Ro.from_matrix(np.stack([x,np.cross(zz,x),zz],-1));q=ik(q,pos,s+'_UpperArm',s+'_Forearm',s+'_Hand',z,np.tile([[.55 if s=='L' else -.55,-1,-.25]],(N,1)),'m',H)
    return faust(q),pos,T
