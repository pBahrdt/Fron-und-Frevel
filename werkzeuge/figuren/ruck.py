import struct,json,numpy as np
b=open('/home/claude/spiel/leute/bewegung.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);D=b[4+n:];nb=len(h['B'])
for k,c in h['clips'].items():
    if k[:2]!='k_':continue
    q=np.frombuffer(D[c['o']:c['o']+c['n']*nb*8],'<i2').reshape(c['n'],nb,4)/32767
    d=np.abs((q[1:]*q[:-1]).sum(-1)).clip(0,1);a=np.degrees(2*np.arccos(d))
    J=[(int(f),h['B'][j],int(a[f,j])) for f,j in np.argwhere(a>62) if 'Finger' not in h['B'][j]]
    if J:print(k,c['n'],J[:8])
