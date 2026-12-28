#include <stdlib.h>
#include <math.h>
#include <string.h>
// Dreiecke orthografisch in eine Kachel zeichnen (RGBA-Textur mit Alphatest, z-Puffer)
void zeichne(long nt,const unsigned*idx,const float*P,const float*UV,const int*lab,int k,const unsigned char*tex,int ts,const float*c,const float*e1,const float*e2,const float*e3,float hx,float hy,int W,int H,float*zb,float*out,float rmax){
 for(long t=0;t<nt;t++){if(lab&&lab[t]!=k)continue;float x[3],y[3],z[3],u[3],v[3],sh=0;for(int i=0;i<3;i++){const float*p=P+3L*idx[t*3+i];float d[3]={p[0]-c[0],p[1]-c[1],p[2]-c[2]};x[i]=((d[0]*e1[0]+d[1]*e1[1]+d[2]*e1[2])/hx*.5f+.5f)*W;y[i]=(.5f-(d[0]*e2[0]+d[1]*e2[1]+d[2]*e2[2])/hy*.5f)*H;z[i]=d[0]*e3[0]+d[1]*e3[1]+d[2]*e3[2];const float*q=UV+2L*idx[t*3+i];u[i]=q[0];v[i]=q[1];float r=sqrtf(p[0]*p[0]+p[2]*p[2]);sh+=r/rmax;}
  sh=sh/3;if(sh>1)sh=1;sh=.50f+.50f*sh;float d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(fabsf(d)<1e-7f)continue;
  int xa=fmaxf(0,floorf(fminf(x[0],fminf(x[1],x[2])))),xb=fminf(W-1,ceilf(fmaxf(x[0],fmaxf(x[1],x[2])))),ya=fmaxf(0,floorf(fminf(y[0],fminf(y[1],y[2])))),yb=fminf(H-1,ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))));
  for(int j=ya;j<=yb;j++)for(int i=xa;i<=xb;i++){float px=i+.5f,py=j+.5f;float a=((x[1]-px)*(y[2]-py)-(x[2]-px)*(y[1]-py))/d,b=((x[2]-px)*(y[0]-py)-(x[0]-px)*(y[2]-py))/d,g=1-a-b;if(a<0||b<0||g<0)continue;float zz=a*z[0]+b*z[1]+g*z[2];long o=(long)j*W+i;if(zz<=zb[o])continue;
   float uu=a*u[0]+b*u[1]+g*u[2],vv=a*v[0]+b*v[1]+g*v[2];uu-=floorf(uu);vv-=floorf(vv);int tx=uu*ts,ty=vv*ts;if(tx>=ts)tx=ts-1;if(ty>=ts)ty=ts-1;const unsigned char*q=tex+4L*(ty*(long)ts+tx);if(q[3]<128)continue;zb[o]=zz;out[o*4]=q[0]*sh;out[o*4+1]=q[1]*sh;out[o*4+2]=q[2]*sh;out[o*4+3]=255;}}}
