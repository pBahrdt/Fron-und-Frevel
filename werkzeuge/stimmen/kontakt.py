import json,numpy as np,subprocess,cv2
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/home/claude/spiel/ton/kurz.mp3','-ar','32000','-f','f32le','-'],capture_output=True).stdout,np.float32);M=json.load(open('/home/claude/spiel/ton/kurz.json'))['k'];O=[]
for n,L in M.items():
    for i,(s,d) in enumerate(L):
        x=a[int(s*32000):int((s+min(d,1.2))*32000)];x=np.pad(x,(0,max(0,38400-len(x))));S=np.array([np.abs(np.fft.rfft(x[j:j+512]*np.hanning(512))) for j in range(0,len(x)-512,250)]).T;D=20*np.log10(S+1e-3);im=np.clip((D+25)/60,0,1)[::-1];im=cv2.applyColorMap((cv2.resize(im,(230,110))*255).astype(np.uint8),cv2.COLORMAP_INFERNO);cv2.putText(im,f'{n}{i} {d:.2f}',(4,12),0,.42,(255,255,255),1);O.append(im)
while len(O)%8:O.append(O[0]*0)
cv2.imwrite('/home/claude/bau/g.jpg',np.vstack([np.hstack(O[i:i+8]) for i in range(0,len(O),8)]))
