from hoch import *;import cv2
from scipy.signal import butter,sosfilt
def bild(a,t,F=True):
    a=a[:int(5*SR)];a=np.pad(a,(0,int(5*SR)-len(a)));S=np.array([np.abs(np.fft.rfft(a[i:i+512]*np.hanning(512),1024)) for i in range(0,len(a)-512,120)]).T[:420];D=20*np.log10(S+1e-4);im=np.clip((D-D.max()+62)/62,0,1)[::-1];im=cv2.applyColorMap((cv2.resize(im,(920,250))*255).astype(np.uint8),cv2.COLORMAP_INFERNO);cv2.putText(im,t,(6,16),0,.5,(255,255,255),1);return im
O=[]
import glob
k=sorted(glob.glob(K+'verified/*.flac'))[40];O.append(bild(lies(k),'Kerstin ECHT'))
for n in('anna_00','frey_02','mutter_00','veltin_02','urban_02','caspar_01','kolb_02','jakob_72'):O.append(bild(np.load(f'aus/{n}.npy'),n))
O.append(bild(trim(syn(saetze('Der Kolb hat den halben Wald ausgesaugt.')[0][0])),'Thorsten roh'))
cv2.imwrite('s.jpg',np.vstack([np.hstack(O[i:i+2]) for i in range(0,len(O),2)]))
# Aussetzer und Knackser
for f in sorted(glob.glob('aus/*.npy')):
    a=np.load(f);d=np.abs(np.diff(a));m=d.max();h=np.sqrt((sosfilt(butter(4,9000,'high',fs=SR,output='sos'),a)**2).mean()/(a**2).mean())
    if m>.42 or h>.22:print(f,round(float(m),2),round(float(h),2))
