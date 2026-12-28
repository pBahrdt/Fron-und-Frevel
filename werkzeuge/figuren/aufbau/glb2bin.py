import sys,json,struct,numpy as np
def load(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];x=np.frombuffer(B,t,a['count']*c,v['byteOffset']).reshape(-1,c);return x/(255. if t=='u1' else 65535.) if a.get('normalized') else x
    return j,acc
if __name__=='__main__':
    j,acc=load(sys.argv[1]);M={'haut':'skin','haar':'hair','stoff':'cloth','auge':'eye'};o=open(sys.argv[2],'wb')
    for p in j['meshes'][0]['primitives']:
        m=M[j['materials'][p['material']]['name']]
        if m=='eye':continue
        a=p['attributes'];C=acc(a['COLOR_0']).copy();C[:,:3]**=2.2;v=np.hstack([acc(a['POSITION']),acc(a['NORMAL']),C]).astype('<f4');i=acc(p['indices']).astype('<u4').ravel();o.write(m.encode().ljust(16,b'\0')+struct.pack('<ii',len(v),len(i))+v.tobytes()+i.tobytes())
