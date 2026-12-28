import cv2,numpy as np,glob
Z='/home/claude/quellen/z/';O='/home/claude/spiel/tex/'
def f(n,k):
    g=glob.glob(f'{Z}polyhaven-textures-*/{n}/1k/{n}_{k}_1k.jpg');return cv2.imread(g[0]) if g else None
def rein(im,s=70,a=.7):   # grosse Helligkeitsflecken glaetten, damit Kacheln nicht auffallen
    x=im.astype(np.float32);b=np.zeros_like(x);p=np.pad(x,((256,256),(256,256),(0,0)),'wrap');b=cv2.GaussianBlur(p,(0,0),s)[256:-256,256:-256];return x*(1-a)+x/np.maximum(b,1)*x.mean((0,1))*a
def raus(n,im,s,q=80):cv2.imwrite(O+n+'.jpg',np.clip(cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8),[1,q])
def ton(im,rgb,sat=0.,hell=None):   # Bild in Farbton ruecken
    g=im.mean(2,keepdims=True);c=np.array(rgb[::-1],np.float32);x=g/g.mean()*c;y=im/im.mean((0,1))*c;return x*(1-sat)+y*sat
gr=rein(f('leafy_grass','diff'));w=rein(f('withered_grass','diff'))
raus('gras',ton(gr,(104,103,58),.75)*.75+ton(w,(120,106,72),.6)*.25,1024,78);raus('gras_n',f('leafy_grass','nor_gl'),512)
raus('laub',ton(rein(f('leaves_forest_ground','diff'),60),(108,79,48),.62),1024,80);raus('laub_n',f('leaves_forest_ground','nor_gl'),1024,78)
raus('weg',ton(rein(f('forest_ground_04','diff')),(112,94,72),.7),1024,78);raus('weg_n',f('forest_ground_04','nor_gl'),1024,76)
raus('stein',ton(rein(f('old_stone_wall','diff'),120,.4),(134,126,112),.8),1024);raus('stein_n',f('old_stone_wall','nor_gl'),512)
p=rein(f('rough_plaster_broken','diff'),90,.8);q=rein(f('white_plaster_rough_01','diff'),60,.6);raus('putz',ton(p,(196,184,158),.35)*.38+ton(q,(200,190,166),.25)*.62,1024);raus('putz_n',f('rough_plaster_broken','nor_gl')*.45+f('white_plaster_rough_01','nor_gl')*.55,512)
raus('balken',ton(f('rough_wood','diff').astype(np.float32),(104,82,62),.4),512);raus('balken_n',f('rough_wood','nor_gl'),512)
raus('brett',ton(f('weathered_planks','diff').astype(np.float32),(116,98,80),.6),1024);raus('brett_n',f('weathered_planks','nor_gl'),512)
raus('ziegel',ton(rein(f('clay_roof_tiles_03','diff'),100,.4),(140,82,60),.8),1024);raus('ziegel_n',f('clay_roof_tiles_03','nor_gl'),512)
t=cv2.imread(glob.glob(Z+'ambientcg-materials-more-8/ThatchedRoof001A/1K-JPG/*_Color.jpg')[0]);raus('stroh',ton(rein(t),(128,112,84),.6),1024);raus('stroh_n',cv2.imread(glob.glob(Z+'ambientcg-materials-more-8/ThatchedRoof001A/1K-JPG/*_NormalGL.jpg')[0]),512)
for n,s,c in(('rinde_f','pine_bark',(98,78,64)),('rinde_b','jolcham_oak_bark_01',(112,108,94))):raus(n,ton(rein(f(s,'diff')),c,.6),512);raus(n+'_n',f(s,'nor_gl'),512)
# Himmel
S=[]
for n in('evening_road_01','farm_field','kloppenheim_03'):
    h=cv2.imread(f'{Z}polyhaven-hdris-fields-and-countryside/{n}/{n}_2k.hdr',-1);H=h[:512];print(n,H.shape,H.mean((0,1)),np.percentile(H,99.9));e=.5/np.median(H.mean(2));x=H*e;x=x*(1+x/9)/(1+x);x=np.clip(x,0,1)**(1/2.2);S.append((x*255).astype(np.uint8));cv2.imwrite(f'/home/claude/bau/h_{n}.jpg',S[-1])
cv2.imwrite('/home/claude/bau/h.jpg',np.vstack(S))
