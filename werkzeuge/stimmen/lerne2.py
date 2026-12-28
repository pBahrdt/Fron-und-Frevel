from hoch import *
from multiprocessing import Pool
FORM=1.18;FK,SK,FT,ST=168.3,.177,119.8,.254
def eins(r):
    try:
        t,k=paar(r[0],r[1])
        if not .55<len(t)/len(k)<1.6:return None
        y=wandle(t,FORM,FK/FT,SK/ST);F,_=f0(y,hi=560);G,_=f0(k,lo=90,hi=520);A=cep(y,F);B=cep(k,G);sa,sb=A[:,0]>A[:,0].max()-16,B[:,0]>B[:,0].max()-16;a=delta(A[:,1:]);b=delta(B[:,1:]);A,B,a,b=A[sa],B[sb],a[sa],b[sb]
        p=dtw(A[:,1:],B[:,1:]);p=p[(np.diff(p[:,0],prepend=-9)>0)&(np.diff(p[:,1],prepend=-9)>0)];return np.concatenate([a[p[:,0]],b[p[:,1]]],1).astype(np.float32)
    except Exception as e:return None
if __name__=='__main__':
    rows=[r for r in csv.reader(open(K+'metadata.csv'),delimiter='|') if os.path.exists(K+f'verified/{r[0]}.flac') and 25<len(r[1])<110];print(len(rows),flush=True);rows=rows[:260]
    with Pool(2) as p:Z=p.map(eins,rows,chunksize=4)
    Z=[z for z in Z if z is not None and len(z)>50];print(len(Z),sum(map(len,Z)));np.save('paare.npy',np.array(Z,object),allow_pickle=True)
