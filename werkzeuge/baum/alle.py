import sys;sys.path.insert(0,'/home/claude/bau/baum');from astwerk import *
R={}
M=gltf('-2','fir_tree_01')
for n,i,tr in(('fichte_a',0,'trunk_a'),('fichte_b',1,'trunk_b')):
    q=M[i];c,h,r=baum(n,q,'twig','fir',64,extra=('bark',));ys=[-.05,.15,.5,1.2,2.5,4,6,8,10,12,14,16.5,18][:13 if i==0 else 10];y,C=stamm(q,[tr],ys,8);R[n]=dict(karten=[dict(c=k['c'].round(3).tolist(),a=k['e1'].round(3).tolist(),b=k['e2'].round(3).tolist(),u=np.round(k['uv'],5).tolist()) for k in c],h=h,r=r,y=list(map(float,y)),s=C.round(3).tolist())
q=gltf('-5','tree_small_02')[0];c,h,r=baum('buche',q,'leaves','laub',60,extra=('branches',));ys=[0,.1,.3,.7,1.2,1.8,2.4,3.0,3.6];y,C=stamm(q,['trunk'],ys,8);R['buche']=dict(karten=[dict(c=k['c'].round(3).tolist(),a=k['e1'].round(3).tolist(),b=k['e2'].round(3).tolist(),u=np.round(k['uv'],5).tolist()) for k in c],h=h,r=r,y=ys,s=C.round(3).tolist())
json.dump(R,open('baeume.json','w'))
