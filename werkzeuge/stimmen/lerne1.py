from hoch import *
rows=[r for r in csv.reader(open(K+'metadata.csv'),delimiter='|') if os.path.exists(K+f'verified/{r[0]}.flac')];print(len(rows));R=[];Fk=[];Ft=[]
S_=rows[:8]
for r in S_:
    t,k=paar(r[0],r[1]);F,_=f0(t);G,_=f0(k,lo=90,hi=520);Fk.append(np.log(G[G>0]));Ft.append(np.log(F[F>0]))
fk=np.concatenate(Fk);ft=np.concatenate(Ft);print('Kerstin F0',np.exp(np.median(fk)),fk.std(),'Thorsten',np.exp(np.median(ft)),ft.std())
for form in(1.0,1.06,1.10,1.14,1.18,1.22,1.27):
    d=[]
    for r in S_[:5]:
        t,k=paar(r[0],r[1]);y=wandle(t,form,np.exp(np.median(fk)-np.median(ft)),fk.std()/ft.std());F,_=f0(y,hi=560);G,_=f0(k,lo=90,hi=520);A=cep(y,F);B=cep(k,G);sa,sb=A[:,0]>A[:,0].max()-14,B[:,0]>B[:,0].max()-14;A,B=A[sa],B[sb];p=dtw(A[:,1:],B[:,1:]);d.append(np.mean(np.sqrt(2*((A[p[:,0],1:]-B[p[:,1],1:])**2).sum(1)))*10/np.log(10)/np.sqrt(NB/2))
    print(form,np.mean(d))
