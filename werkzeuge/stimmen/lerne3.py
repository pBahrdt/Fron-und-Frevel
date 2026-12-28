from hoch import *
Z=list(np.load('paare.npy',allow_pickle=True));print(len(Z));rng=np.random.default_rng(1);te=Z[::10];tr=[z for i,z in enumerate(Z) if i%10];X=np.concatenate(tr).astype(np.float64);D=X.shape[1];d=D//2;print(X.shape)
# Ausreisser der Angleichung entfernen
e=((X[:,:d//2]-X[:,d:d+d//2])**2).sum(1);X=X[e<np.percentile(e,88)]
M=48;from scipy.cluster.vq import kmeans2
sd=X.std(0);sub=X[rng.choice(len(X),30000)];mu,l=kmeans2(sub/sd,M,minit='++',seed=3,iter=15);mu*=sd
cv=np.array([np.cov(sub[l==k].T)+np.eye(D)*1e-3*sd**2 if (l==k).sum()>D+5 else np.diag(sd**2) for k in range(M)]);pi=np.maximum(np.bincount(l,minlength=M),1)/len(sub)
def lg(X,mu,cv,pi):
    o=np.zeros((len(X),M))
    for k in range(M):L=np.linalg.cholesky(cv[k]);y=np.linalg.solve(L,(X-mu[k]).T);o[:,k]=np.log(pi[k])-.5*(y**2).sum(0)-np.log(np.diag(L)).sum()
    return o
for it in range(14):
    q=lg(X,mu,cv,pi);m=q.max(1,keepdims=True);ll=(m[:,0]+np.log(np.exp(q-m).sum(1))).mean();q=np.exp(q-m);q/=q.sum(1,keepdims=True);n=q.sum(0)+1e-6;pi=n/n.sum();mu=(q.T@X)/n[:,None]
    for k in range(M):y=(X-mu[k])*np.sqrt(q[:,k:k+1]);cv[k]=y.T@y/n[k]+np.diag(sd**2)*2e-3
    if it%4==1 or it==13:print(it,round(ll,3),flush=True)
gv=np.array([z[:,d:d+d//2].std(0) for z in tr]).mean(0);np.savez('gmm.npz',mu=mu,cv=cv,pi=pi,gv=gv)
from wandler import klang
a=[];b=[];g0=[];g1=[]
for z in te:
    x,y=z[:,:d//2].astype(float),z[:,d:d+d//2];c=klang(x);f=10/np.log(10)*np.sqrt(2)/np.sqrt(NB/2);a.append(np.sqrt(((x-y)**2).sum(1)).mean()*f);b.append(np.sqrt(((c-y)**2).sum(1)).mean()*f)
print('Test-Klangabstand vorher %.2f nachher %.2f dB'%(np.mean(a),np.mean(b)))
