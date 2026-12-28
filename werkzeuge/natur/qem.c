// Netzvereinfachung: Halbkanten-Kollaps mit quadratischem Fehler. Naehte in UV bleiben geschlossen (Kollaps nur, wenn alle Keile des Punkts am Ziel ein Gegenstueck haben).
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{double c;int a,b,s;}E;static E*H;static long hn,hc;
static void push(E e){if(hn==hc){hc=hc?hc*2:1<<16;H=realloc(H,hc*sizeof(E));}long i=hn++;while(i){long p=(i-1)/2;if(H[p].c<=e.c)break;H[i]=H[p];i=p;}H[i]=e;}
static E pop(void){E r=H[0],e=H[--hn];long i=0;for(;;){long c=2*i+1;if(c>=hn)break;if(c+1<hn&&H[c+1].c<H[c].c)c++;if(H[c].c>=e.c)break;H[i]=H[c];i=c;}H[i]=e;return r;}
static double (*Q)[10];static const double*P;static int*F,*W;static int*fn,*fc,**fl;static int*st;
static void addf(int p,int f){if(fn[p]==fc[p]){fc[p]=fc[p]?fc[p]*2:8;fl[p]=realloc(fl[p],fc[p]*sizeof(int));}fl[p][fn[p]++]=f;}
static double err(const double*q,const double*v){double x=v[0],y=v[1],z=v[2];return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];}
static void plane(double*q,double a,double b,double c,double d,double w){double v[4]={a,b,c,d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)q[k++]+=w*v[i]*v[j];}
static void nrm(const double*a,const double*b,const double*c,double*n){double u[3],v[3];for(int i=0;i<3;i++){u[i]=b[i]-a[i];v[i]=c[i]-a[i];}n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];}
static void cand(int a,int b){double q[10];for(int i=0;i<10;i++)q[i]=Q[a][i]+Q[b][i];double d=0;for(int i=0;i<3;i++)d+=(P[a*3+i]-P[b*3+i])*(P[a*3+i]-P[b*3+i]);double e1=err(q,P+b*3)+d*1e-7,e2=err(q,P+a*3)+d*1e-7;E e={e1,a,b,st[a]+st[b]};push(e);E g={e2,b,a,st[a]+st[b]};push(g);}
// pos: np Positionen (double), wp: Keil->Position, tri: nt*3 Keile. liefert neue Dreieckszahl, tri wird ueberschrieben
long verein(long np,const double*pos,long nw,int*wp,long nt,int*tri,long ziel,double maxe){P=pos;F=tri;W=wp;H=0;hn=hc=0;Q=calloc(np,sizeof(*Q));fn=calloc(np,4);fc=calloc(np,4);fl=calloc(np,sizeof(int*));st=calloc(np,4);char*dead=calloc(nt,1);long live=0;int*map=malloc(nw*4);
 for(long f=0;f<nt;f++){int a=wp[tri[f*3]],b=wp[tri[f*3+1]],c=wp[tri[f*3+2]];if(a==b||b==c||a==c){dead[f]=1;continue;}live++;double n[3];nrm(P+a*3,P+b*3,P+c*3,n);double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2])+1e-18,A=l*.5;for(int i=0;i<3;i++)n[i]/=l;double d=-(n[0]*P[a*3]+n[1]*P[a*3+1]+n[2]*P[a*3+2]);int v[3]={a,b,c};for(int i=0;i<3;i++){plane(Q[v[i]],n[0],n[1],n[2],d,A);addf(v[i],f);}}
 // offene Kanten festhalten
 for(long f=0;f<nt;f++)if(!dead[f])for(int i=0;i<3;i++){int a=wp[tri[f*3+i]],b=wp[tri[f*3+(i+1)%3]],c=0;for(int k=0;k<fn[a];k++){int g=fl[a][k];if(g==f)continue;for(int j=0;j<3;j++)if(wp[tri[g*3+j]]==b)c=1;}
   if(!c){double n[3],e[3],m[3];nrm(P+wp[tri[f*3]]*3,P+wp[tri[f*3+1]]*3,P+wp[tri[f*3+2]]*3,n);for(int k=0;k<3;k++)e[k]=P[b*3+k]-P[a*3+k];m[0]=e[1]*n[2]-e[2]*n[1];m[1]=e[2]*n[0]-e[0]*n[2];m[2]=e[0]*n[1]-e[1]*n[0];double l=sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2])+1e-18;for(int k=0;k<3;k++)m[k]/=l;double d=-(m[0]*P[a*3]+m[1]*P[a*3+1]+m[2]*P[a*3+2]),w=(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])*2;plane(Q[a],m[0],m[1],m[2],d,w);plane(Q[b],m[0],m[1],m[2],d,w);}}
 for(long f=0;f<nt;f++)if(!dead[f])for(int i=0;i<3;i++){int a=wp[tri[f*3+i]],b=wp[tri[f*3+(i+1)%3]];if(a<b)cand(a,b);else{int c=0;for(int k=0;k<fn[a]&&!c;k++){int g=fl[a][k];if(g!=f)for(int j=0;j<3;j++)if(wp[tri[g*3+j]]==b)c=1;}if(!c)cand(b,a);}}
 while(live>ziel&&hn){E e=pop();int a=e.a,b=e.b;if(st[a]<0||st[b]<0||e.s!=st[a]+st[b])continue;if(e.c>maxe)break;int ok=1;
  // Keile zuordnen
  for(int k=0;k<fn[a];k++)for(int j=0;j<3;j++){int w=tri[fl[a][k]*3+j];if(wp[w]==a)map[w]=-1;}
  for(int k=0;k<fn[a];k++){int*t=tri+fl[a][k]*3,wa=-1,wb=-1;if(dead[fl[a][k]])continue;for(int j=0;j<3;j++){if(wp[t[j]]==a)wa=t[j];if(wp[t[j]]==b)wb=t[j];}if(wb>=0){if(map[wa]>=0&&map[wa]!=wb)ok=0;map[wa]=wb;}}
  for(int k=0;k<fn[a]&&ok;k++){int g=fl[a][k];if(dead[g])continue;int*t=tri+g*3,hb=0,ia=0;for(int j=0;j<3;j++){if(wp[t[j]]==b)hb=1;if(wp[t[j]]==a)ia=j;}if(hb)continue;if(map[t[ia]]<0){ok=0;break;}double n0[3],n1[3];const double*v[3]={P+wp[t[0]]*3,P+wp[t[1]]*3,P+wp[t[2]]*3};nrm(v[0],v[1],v[2],n0);v[ia]=P+b*3;nrm(v[0],v[1],v[2],n1);double d=n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2],l=sqrt((n0[0]*n0[0]+n0[1]*n0[1]+n0[2]*n0[2])*(n1[0]*n1[0]+n1[1]*n1[1]+n1[2]*n1[2]));if(d<.25*l||l<1e-22)ok=0;}
  if(!ok)continue;
  for(int k=0;k<fn[a];k++){int g=fl[a][k];if(dead[g])continue;int*t=tri+g*3,hb=0;for(int j=0;j<3;j++)if(wp[t[j]]==b)hb=1;if(hb){dead[g]=1;live--;continue;}for(int j=0;j<3;j++)if(wp[t[j]]==a)t[j]=map[t[j]];addf(b,g);}
  for(int i=0;i<10;i++)Q[b][i]+=Q[a][i];st[a]=-1000000000;st[b]++;fn[a]=0;int n=0;for(int k=0;k<fn[b];k++)if(!dead[fl[b][k]])fl[b][n++]=fl[b][k];fn[b]=n;
  for(int k=0;k<fn[b];k++)for(int j=0;j<3;j++){int c=wp[tri[fl[b][k]*3+j]];if(c!=b){int d=0;for(int q=0;q<k&&!d;q++)for(int r=0;r<3;r++)if(wp[tri[fl[b][q]*3+r]]==c)d=1;if(!d)cand(b,c);}}
 }
 long o=0;for(long f=0;f<nt;f++)if(!dead[f]){tri[o*3]=tri[f*3];tri[o*3+1]=tri[f*3+1];tri[o*3+2]=tri[f*3+2];o++;}
 for(long i=0;i<np;i++)free(fl[i]);free(fl);free(fn);free(fc);free(Q);free(H);free(st);free(dead);free(map);return o;}
