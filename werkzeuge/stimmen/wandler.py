from hoch import *
_G=None
def _lad():
    global _G
    if _G is None:
        z=np.load('/home/claude/bau/stimme/gmm.npz');mu,cv,pi=z['mu'],z['cv'],z['pi'];d=mu.shape[1]//2;xx=cv[:,:d,:d];ix=np.linalg.inv(xx);A=np.einsum('kij,kjl->kil',cv[:,d:,:d],ix);v=np.array([np.diag(cv[k,d:,d:]-A[k]@cv[k,:d,d:]) for k in range(len(pi))]);L=np.linalg.cholesky(xx);_G=dict(mu=mu,pi=pi,A=A,v=np.maximum(v,1e-5),L=L,d=d,gv=z['gv'])
    return _G
def klang(c,gvs=.0):
    """Cepstrum c (T,24) -> Zielstimme, Verlauf per Maximum-Likelihood geglaettet"""
    G=_lad();d=G['d'];n=d//2;X=delta(c);T=len(X);q=np.zeros((T,len(G['pi'])))
    for k in range(len(G['pi'])):y=np.linalg.solve(G['L'][k],(X-G['mu'][k,:d]).T);q[:,k]=np.log(G['pi'][k])-.5*(y**2).sum(0)-np.log(np.diag(G['L'][k])).sum()
    k=q.argmax(1);E=G['mu'][k,d:]+np.einsum('tij,tj->ti',G['A'][k],X-G['mu'][k,:d]);V=1/G['v'][k];o=np.zeros((T,n))
    for j in range(n):   # min sum (y-e)^2/v + (Dy-de)^2/vd ; D=(y[t+1]-y[t-1])/2
        ps,pd=V[:,j],V[:,n+j];ab=np.zeros((3,T));b=ps*E[:,j];ab[2]+=ps
        w=pd/4;ab[2,1:]+=w[:-1];ab[2,:-1]+=w[1:];ab[0,2:]-=w[1:-1]
        r=pd*E[:,n+j]/2;b[1:]+=r[:-1];b[:-1]-=r[1:];o[:,j]=solveh_banded(ab,b)
    if gvs>0:s=o.std(0);o=o.mean(0)+(o-o.mean(0))*((G['gv']/np.maximum(s,1e-6))**gvs)
    return o
def filtern(x,F,dc,hop=HOP,staerke=1.):
    """zeitveraenderliches Filter mit der Cepstrum-Differenz dc (T,24)"""
    N=1024;H=256;w=np.hanning(N+1)[:-1];X=np.pad(x,(N,N));o=np.zeros(len(X));s=np.zeros(len(X));off=int(.015*SR);ctr=(_h_[1:-1])
    for a in range(0,len(X)-N,H):
        t=min(len(dc)-1,max(0,int((a+N/2-N-off)//hop)));full=np.zeros(NB);full[1:NC]=dc[t]*staerke;g=idct(full,norm='ortho')/2;g=np.interp(_f_,ctr,g);g=np.clip(g,-1.8,1.8)*HB;Y=np.fft.rfft(X[a:a+N]*w)*np.exp(g);o[a:a+N]+=np.fft.irfft(Y)*w;s[a:a+N]+=w*w
    return (o/np.maximum(s,.2))[N:N+len(x)]
import hoch;HB=1-.95*np.clip((np.fft.rfftfreq(1024,1/SR)-3000)/1800,0,1);_f_=np.fft.rfftfreq(1024,1/SR);_h_=hoch._h
def frau(x,tonlage=1.4,form=1.18,spanne=.85,dehn=1.,staerke=.9):
    y=wandle(x,form,tonlage,spanne,dehn);F,_=f0(y,hi=560);c=cep(y,F);sil=c[:,0]<c[:,0].max()-22;k=klang(c[:,1:],.6)-c[:,1:];k[sil]*=.3
    ker=np.ones(3)/3;k=np.apply_along_axis(lambda v:np.convolve(np.pad(v,1,'edge'),ker,'valid'),0,k);return filtern(y,F,k,staerke=staerke)
