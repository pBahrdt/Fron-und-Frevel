import sys;sys.path.insert(0,'/home/claude/bau/baum');from astwerk import *
from PIL import Image
q=gltf('-5','tree_small_02')[0];t=q['trunk'];t['T']=np.ascontiguousarray(tex(t['tex'],''));P=t['P'];B=json.load(open('/home/claude/spiel/tex/baeume.json'))
A=cv2.imread('buche.png',-1).astype(np.float32);TW,TH,AW,AH=256,128,2048,2048;b=B['buche'];b['karten']=[k for k in b['karten'] if not k.get('g')];i=len(b['karten']);print(i)
for (y0,y1) in((1.55,2.6),(2.55,3.7)):
    for w in(0.4,0.4+np.pi/2):
        e1=np.array([np.cos(w),0,-np.sin(w)]);e2=np.array([0,1.,0]);s=P[(P[:,1]>y0)&(P[:,1]<y1)];x=s@e1;cx=(x.min()+x.max())/2;hx=(x.max()-x.min())/2+.03;e3=np.cross(e1,e2);c=e1*cx+e3*np.median(s@e3);c[1]=(y0+y1)/2;hy=(y1-y0)/2
        pm,al=kachel([t],c,(e1,e2,e3),hx,hy,TW-4,TH-4,rmax=.5);X,Y=i%8*TW+2,i//8*TH+2;al=np.clip(al*1.4,0,1);A[Y-2:Y+TH-2,X-2:X+TW-2]=0;rgb=fuellen(pm,al)*np.array([1.05,.85,.68]);A[Y:Y+TH-4,X:X+TW-4,:3]=rgb;A[Y:Y+TH-4,X:X+TW-4,3]=al*255
        b['karten'].append(dict(c=c.round(3).tolist(),a=(e1*hx).round(3).tolist(),b=(e2*hy).round(3).tolist(),u=[round(v,5) for v in(X/AW,Y/AH,(X+TW-4)/AW,(Y+TH-4)/AH)],g=1));i+=1
json.dump(B,open('/home/claude/spiel/tex/baeume.json','w'),separators=(',',':'))
bb,g,r_,al_=[A[...,k] for k in range(4)];l=(.25*bb+.6*g+.15*r_);gr=np.clip((g-np.maximum(bb,r_))/12,0,1);nr=l*2.15+10;r=r_*(1-gr)+nr*gr;g2=g*(1-gr)+nr*.80*gr;b2=bb*(1-gr)+nr*.42*gr
Image.fromarray(np.stack([r,g2,b2,np.clip(al_*1.7,0,255)],-1).clip(0,255).astype(np.uint8),'RGBA').resize((1536,1536),Image.LANCZOS).save('/home/claude/spiel/tex/buche.webp',quality=78,alpha_quality=70,method=4)
