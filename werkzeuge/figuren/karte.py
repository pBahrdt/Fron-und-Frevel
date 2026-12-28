# UV-Raum: je Pixel 3D-Position, Dreiecksnummer
from haut import *
import ctypes,subprocess,os
C='''
void ras(int nt,const float*uv,const float*at,int na,int S,int*id,float*out){for(int t=0;t<nt;t++){const float*u=uv+t*6;float x0=u[0]*S-.5f,y0=(1-u[1])*S-.5f,x1=u[2]*S-.5f,y1=(1-u[3])*S-.5f,x2=u[4]*S-.5f,y2=(1-u[5])*S-.5f;
float d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(d>-1e-6f&&d<1e-6f)continue;
#define MN(a,b,c) ((a)<(b)?((a)<(c)?(a):(c)):((b)<(c)?(b):(c)))
#define MX(a,b,c) ((a)>(b)?((a)>(c)?(a):(c)):((b)>(c)?(b):(c)))
int xa=MN(x0,x1,x2)-1,xb=MX(x0,x1,x2)+2,ya=MN(y0,y1,y2)-1,yb=MX(y0,y1,y2)+2;if(xa<0)xa=0;if(ya<0)ya=0;if(xb>S-1)xb=S-1;if(yb>S-1)yb=S-1;
for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){float a=((x1-x)*(y2-y)-(x2-x)*(y1-y))/d,b=((x2-x)*(y0-y)-(x0-x)*(y2-y))/d,c=1-a-b;float e=-.02f;if(a<e||b<e||c<e)continue;int k=y*S+x;id[k]=t+1;for(int i=0;i<na;i++)out[k*na+i]=a*at[t*3*na+i]+b*at[(t*3+1)*na+i]+c*at[(t*3+2)*na+i];}}}
'''
if not os.path.exists('/home/claude/bau/ras.so'):
    open('/home/claude/bau/ras.c','w').write(C);subprocess.check_call('gcc -O3 -march=native -ffast-math -shared -fPIC -o /home/claude/bau/ras.so /home/claude/bau/ras.c',shell=True)
L=ctypes.CDLL('/home/claude/bau/ras.so')
def karte(U,F,A,S=1024):
    uv=np.ascontiguousarray(U[F].reshape(-1,6)%1.0000001,np.float32);at=np.ascontiguousarray(A[F].reshape(len(F),-1),np.float32);na=A.shape[1]
    i=np.zeros(S*S,np.int32);o=np.zeros((S*S,na),np.float32);p=lambda a:a.ctypes.data_as(ctypes.c_void_p)
    L.ras(len(F),p(uv),p(at),na,S,p(i),p(o));return i.reshape(S,S),o.reshape(S,S,na)
