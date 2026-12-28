import ctypes,numpy as np
Q=ctypes.CDLL('/home/claude/bau/natur/qem.so');Q.verein.restype=ctypes.c_long;cp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def klein(q,ziel):
    P,N,U,F=q['P'].astype(np.float64),q['N'],q['U'],q['F'].reshape(-1,3)
    k=np.concatenate([np.round(P/2e-5),np.round(U*16384)],1);_,i0,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();F=inv[F];P,U=P[i0],U[i0]
    n=np.zeros((len(P),3));np.add.at(n,inv,N);N=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    _,j0,wp=np.unique(np.round(P/2e-5),axis=0,return_index=True,return_inverse=True);pos=np.ascontiguousarray(P[j0]);wp=np.ascontiguousarray(wp.ravel(),np.int32);T=np.ascontiguousarray(F,np.int32).copy()
    m=Q.verein(ctypes.c_long(len(pos)),cp(pos),ctypes.c_long(len(P)),cp(wp),ctypes.c_long(len(T)),cp(T),ctypes.c_long(ziel),ctypes.c_double(1e9));T=T[:m]
    b,F=np.unique(T,return_inverse=True);return dict(P=P[b],N=N[b],U=U[b],F=F.reshape(-1))
