/* FRON & FREVEL – Wasser: Bäche, Flüsse, Seen. Zeigt Strömung, Lichtbrechung, Tiefe, Spiegelung, Schaum, Lichtnetze am Grund und Wellenringe.
   Die Bewegung rechnet eine Wellengleichung auf der Grafikkarte in einem Fenster um den Spieler (12,8 m, 8 cm Raster).
   Beine, Tiere und Tropfen verdraengen Wasser; nahe am Spieler hebt und senkt sich dazu ein fein geteiltes Netz. Pfuetzen lesen dasselbe Fenster. */
import * as T from './lib/three.module.js';
/* Kachelbares Wellenbild: rg = Neigung, b = Höhe, a = Schaumrauschen */
function wellenbild(){const N=256,h=new Float32Array(N*N),f=new Float32Array(N*N),D=new Uint8Array(N*N*4);let s=9127;const q=()=>(s=(s*48271)%2147483647)/2147483647,TA=Math.PI*2;
 for(let k=0;k<46;k++){const m=1+Math.floor(Math.pow(q(),1.5)*17),a=q()*TA,kx=Math.round(Math.cos(a)*m),ky=Math.round(Math.sin(a)*m),l=Math.hypot(kx,ky)||1,am=1/Math.pow(l,1.15),p=q()*TA;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const w=(kx*i+ky*j)/N*TA+p;h[j*N+i]+=am*(1-Math.abs(Math.sin(w*.5+Math.sin(w)*.25)))*(k%2?1:-.6)}}
 const g=Array.from({length:4},(_,o)=>{const n=8<<o;return{n,v:Float32Array.from({length:n*n},q)}});for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=0,a=.5;for(const{n,v:V}of g){const x=i/N*n,y=j/N*n,x0=x|0,y0=y|0,u=x-x0,w=y-y0,su=u*u*(3-2*u),sw=w*w*(3-2*w),e=(a_,b)=>V[(b%n)*n+a_%n];v+=a*((e(x0,y0)*(1-su)+e(x0+1,y0)*su)*(1-sw)+(e(x0,y0+1)*(1-su)+e(x0+1,y0+1)*su)*sw);a*=.5}f[j*N+i]=v}
 let lo=1e9,hi=-1e9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<h.length;i++)h[i]=(h[i]-lo)/(hi-lo);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,c=v=>Math.max(0,Math.min(255,v))|0,dx=h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N],dy=h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i];D[k*4]=c(127.5+dx*900);D[k*4+1]=c(127.5+dy*900);D[k*4+2]=c(h[k]*255);D[k*4+3]=c(f[k]*265)}
 const t=new T.DataTexture(D,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

export function wasser(r,touch,{zeit,uS,uR,spU,SPIEGEL,O}){
 const wb=wellenbild(),N=touch?128:160,CS=touch?.10:.08,L=N*CS,rt=[0,1].map(()=>new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping}));
 const uW={tW:{value:rt[0].texture},oW:{value:new T.Vector4(0,0,L,0)},wb:{value:wb},uF:{value:new T.Vector4(0,0,0,0)}},MAXQ=touch?12:18;
 const sim=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:uW.tW,v:{value:new T.Vector2()},px:{value:1/N},q:{value:Array.from({length:MAXQ},()=>new T.Vector4(0,0,-1,0))}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 v;uniform float px;uniform vec4 q[${MAXQ}];void main(){vec2 p=u+v;vec4 c=texture2D(t,p);float o=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);
  float n=(texture2D(t,p+vec2(px,0.)).r+texture2D(t,p-vec2(px,0.)).r+texture2D(t,p+vec2(0.,px)).r+texture2D(t,p-vec2(0.,px)).r)*.25;float h=(c.r+(c.r-c.g)*.985+(n-c.r)*.62)*.988;
  for(int i=0;i<${MAXQ};i++){if(q[i].z<0.)continue;vec2 d=(u-q[i].xy)/q[i].z;float e=dot(d,d);h-=q[i].w*(exp(-e)-.25*exp(-e*.25));}vec2 r=smoothstep(vec2(0.),vec2(.06),u)*smoothstep(vec2(0.),vec2(.06),1.-u);h*=r.x*r.y*o;gl_FragColor=vec4(clamp(h,-.26,.26),c.r*o*r.x*r.y,0.,1.);}`});
 const sz=new T.Scene(),sm=new T.Mesh(new T.PlaneGeometry(2,2),sim),sc=new T.OrthographicCamera(-1,1,1,-1,0,1);sm.frustumCulled=false;sz.add(sm);let ist=0,an=0,ox=0,oz=0,acc=0,warte=[],leer=true;
 /* Stoß auf die Oberfläche: Ort, Radius in Metern, Stärke */
 const stoss=(x,z,rad,st)=>{if(warte.length<90)warte.push([x,z,rad,st])};
 /* Koerper im Wasser: staut vorn, zieht hinten eine Senke nach. vx, vz in m/s, tief in m */
 const schieb=(x,z,vx,vz,rad,tief,dt)=>{const v=Math.hypot(vx,vz);if(v<.06||tief<=0)return;const k=Math.min(.034,.014*v)*Math.min(1,.25+tief*3)*Math.min(2,dt*60),a=rad*.75/v;stoss(x+vx*a,z+vz*a,rad,-k);stoss(x-vx*a,z-vz*a,rad*1.1,k)};
 function wellen(dt,x,z,nass,regen){if(nass)an=4;else an-=dt;if(an<=0){if(!leer){uW.oW.value.w=0;leer=true}warte.length=0;return}
  const nx=Math.round((x-L/2)/CS)*CS,nz=Math.round((z-L/2)/CS)*CS;let vx=(nx-ox)/L,vz=(nz-oz)/L;ox=nx;oz=nz;if(leer){vx=9;leer=false}
  acc=Math.min(acc+dt,.05);let n=0;const alt=r.getRenderTarget(),af=r.autoClear;r.autoClear=false;while((acc>=1/60||vx||vz)&&n<3){acc-=1/60;if(regen>.05)for(let i=0;i<regen*2.4;i++)if(Math.random()<.8)warte.push([ox+Math.random()*L,oz+Math.random()*L,.075,.05]);
   for(let i=0;i<MAXQ;i++){const w=warte.shift(),q=sim.uniforms.q.value[i];w?q.set((w[0]-ox)/L,(w[1]-oz)/L,w[2]/L,w[3]):q.set(0,0,-1,0)}
   sim.uniforms.t.value=rt[ist].texture;sim.uniforms.v.value.set(vx,vz);vx=vz=0;ist=1-ist;r.setRenderTarget(rt[ist]);r.render(sz,sc);n++}acc=Math.max(0,acc);r.setRenderTarget(alt);r.autoClear=af;uW.tW.value=rt[ist].texture;uW.oW.value.set(ox,oz,L,Math.min(1,an))}

 const bauM=FEIN=>{const m=new T.MeshStandardMaterial({color:0x0c0f0a,roughness:.08,metalness:0,envMapIntensity:0,transparent:true,forceSinglePass:true,side:T.DoubleSide});m.depthWrite=false;
 m.onBeforeCompile=h=>{Object.assign(h.uniforms,{zeit,uS,uRe:uR,...uW});spU(h);
  h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 fl;varying vec3 vW;varying vec4 vFl;'+(FEIN?'uniform sampler2D tW;uniform vec4 oW,uF;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(FEIN?'{float d=distance(position.xz,uF.xy);if(oW.w>0.)transformed.y+=textureLod(tW,(position.xz-oW.xy)/oW.z,0.).r*.62*smoothstep(uF.z,uF.z-1.1,d)*oW.w;}':'')+'vW=transformed;vFl=fl;');
  h.fragmentShader=h.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW;varying vec4 vFl;uniform float zeit,uS,uRe;uniform sampler2D tW,wb;uniform vec4 oW,uF;float aufW=0.;float schG=0.,eisG=0.,hoeG=0.;vec2 neiG=vec2(0.);
${SPIEGEL}
  /* Zwei versetzte Phasen, damit das Muster mit der Strömung zieht, ohne sich zu dehnen */
  vec4 zieh(vec2 p,vec2 v,float s,float T_,float o){float a=fract(zeit/T_+o),b=fract(a+.5),w=abs(a*2.-1.);vec2 q=p*s;return mix(texture2D(wb,q-v*(a-.5)*T_*s+.37*floor(zeit/T_+o)),texture2D(wb,q-v*(b-.5)*T_*s+.71+.37*floor(zeit/T_+o+.5)),w);}`)
  .replace('#include <map_fragment>',`if(uF.w>.5&&distance(vW.xz,uF.xy)${FEIN?'>=':'<'}uF.z)discard;`)
  .replace('#include <normal_fragment_maps>',`{vec2 v=vFl.xy;float t=length(v),still=1.-smoothstep(.05,.35,t);vec2 p=vW.xz;float dist=length(vViewPosition),weit=1./(1.+dist*dist*.0011);
   vec4 a=zieh(p,v+vec2(.10,.05)*still,.085,3.2,texture2D(wb,p*.013).b),b=zieh(p.yx,v.yx*1.25+vec2(-.06,.09)*still,.27,2.0,texture2D(wb,p*.03).b),c=zieh(p,v*1.5+vec2(.03,-.08)*still,.83,1.3,.3);
   vec2 g=(a.rg-.5)*1.0+(b.gr-.5)*.85*weit+(c.rg-.5)*.50*weit*weit;float st=mix(.34,.80,smoothstep(.2,1.5,t))+vFl.w*1.6;st=mix(st,.20,still);g*=st;
   hoeG=a.b*.5+b.b*.3+c.b*.2;
   if(oW.w>0.){vec2 u=(p-oW.xy)/oW.z;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float e=1./${N.toFixed(1)};float hx=texture2D(tW,u+vec2(e,0.)).r-texture2D(tW,u-vec2(e,0.)).r,hy=texture2D(tW,u+vec2(0.,e)).r-texture2D(tW,u-vec2(0.,e)).r;g+=clamp(vec2(hx,hy)*3.9,-1.3,1.3)*oW.w;aufW=smoothstep(.10,.34,length(vec2(hx,hy)))*oW.w;}}
   g+=uRe*(texture2D(wb,p*2.7+zeit*vec2(.9,-.7)).rg-.5)*.35*weit;
   eisG=uS*still*.9+uS*.25*(1.-smoothstep(.3,.8,t));g*=1.-eisG*.85;neiG=g;
   float s2=zieh(p,v*1.1,.21,2.2,.15).a,s3=zieh(p.yx,v.yx*1.3,.62,1.4,.6).a;schG=smoothstep(.62-.42*clamp(vFl.w*3.2,0.,1.)-.10*smoothstep(1.,2.2,t),.95,s2*.62+s3*.52)*smoothstep(.55,1.3,t+vFl.w*3.);schG=max(schG,aufW*smoothstep(.38,.72,s3)*.75);
   vec3 nw=normalize(vec3(-g.x,1.,-g.y));normal=normalize(mat3(viewMatrix)*nw);if(!gl_FrontFacing)normal=normal;}`)
  .replace('#include <opaque_fragment>',`{vec3 Vv=normalize(vViewPosition),wV=Vv*mat3(viewMatrix),nW=normal*mat3(viewMatrix);if(dot(nW,wV)<.03)nW=normalize(nW+wV*(.05-dot(nW,wV)));vec3 R=reflect(-wV,nW);float ct=saturate(dot(wV,nW)),F=.02+.98*pow(1.-ct,5.);
   vec4 cp=vP*vec4(vW,1.);vec2 u=cp.xy/cp.w*.5+.5;float z0=vViewPosition.z,zb=vDa>.5?texture2D(vT,u).w:z0+.9;float cy=max(abs(wV.y),.04),tief0=max(zb-z0,0.)*length(vViewPosition)/z0*cy;
   /* Brechung: der Grund verschiebt sich mit der Neigung der Fläche und mit der Tiefe */
   vec2 u2=u+(mat3(viewMatrix)*vec3(neiG.x,0.,neiG.y)).xy*vec2(1.,1.)*min(tief0,1.6)*.16/max(z0,1.);float zc=vDa>.5?texture2D(vT,u2).w:zb;if(zc<z0+.02){u2=u;zc=zb;}
   float sicht=max(zc-z0,0.)*length(vViewPosition)/z0,tief=vDa>.5?sicht*cy:.8;float weg=tief/sqrt(1.-(1.-cy*cy)/1.777);
   float stehend=1.-smoothstep(.05,.35,length(vFl.xy));vec3 ab=mix(vec3(1.05,.50,.62),vec3(1.7,.95,1.25),stehend);vec3 kl=exp(-weg*ab)*(1.-eisG);
   vec3 sL=directionalLights[0].direction*mat3(viewMatrix),so=directionalLights[0].color*sonneS,tag=ambientLightColor*.32+so*.11*max(sL.y,0.)+himmelbild(vec3(0.,1.,.01))*.42;
   tag=mix(tag,vec3(dot(tag,vec3(.25,.6,.15))),.72);vec3 trueb=mix(vec3(.070,.078,.044),vec3(.046,.062,.034),stehend)*tag*2.1;
   vec3 grund=vDa>.5?min(texture2D(vF,u2).rgb,vec3(8.)):trueb;
   /* Lichtnetz am Grund */
   {vec3 gp=cameraPosition-wV*(length(vViewPosition)+sicht);vec2 q=gp.xz*.42;float k1=texture2D(wb,q+zeit*vec2(.021,.013)).b,k2=texture2D(wb,q.yx*1.27-zeit*vec2(.017,.024)).b;float k=pow(clamp(1.-abs(k1-k2)*3.2,0.,1.),7.);grund*=1.+k*2.2*smoothstep(.03,.25,tief)*exp(-tief*.9)*min(1.,dot(so,vec3(.33)))*(1.-eisG);}
   grund*=mix(1.,.62,smoothstep(0.,.10,tief));
   vec3 inn=grund*kl+trueb*(1.-kl);
   float ufer=smoothstep(.13,.015,tief)*vDa*step(.05,length(vFl.xy))*(.25+.75*texture2D(wb,vW.xz*.9-vFl.xy*zeit*.25).a);
   float sch=clamp(schG+ufer*.40*smoothstep(.35,1.2,length(vFl.xy)),0.,1.)*(1.-eisG);vec3 weiss=(so*.34*max(sL.y,.15)+ambientLightColor*.42+himmelbild(vec3(0.,1.,.01))*.38)*.80;
   vec3 eis=vec3(.62,.70,.76)*(so*.25*max(sL.y,.1)+ambientLightColor*.5+himmelbild(vec3(0.,1.,.01))*.35);
   inn=mix(inn,eis,eisG*.85);F*=1.-eisG*.5;vec3 hl=normalize(sL+wV);float gl=pow(saturate(dot(nW,hl)),420.)*26.+pow(saturate(dot(nW,hl)),60.)*.35;
   vec3 c=inn*(1.-F)+spiegel(vW,R)*F+so*gl*(.02+.98*pow(1.-saturate(dot(hl,wV)),5.))*(1.-eisG);c=mix(c,weiss,sch*.86);
   outgoingLight=c;float rand=vDa>.5?smoothstep(.0,.08,tief):.86;diffuseColor.a=max(rand,sch*.5*rand);}
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'wasser3'+(FEIN?'f':'');return m},m=bauM(false),mF=bauM(true),flaechen=[];
 const netz=w=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(w.P,3));q.setAttribute('normal',new T.Float32BufferAttribute(w.P.map((v,i)=>i%3===1?1:0),3));q.setAttribute('fl',new T.Float32BufferAttribute(w.A,4));q.setIndex(w.I);const x=new T.Mesh(q,m);x.receiveShadow=true;x.renderOrder=1;x.layers.set(2);x.userData.wasser=1;flaechen.push({x,w,b:q.boundingSphere||(q.computeBoundingSphere(),q.boundingSphere)});return x};
 /* Feines Netz um den Spieler: ein Raster, Hoehe und Stroemung aus den groben Flaechen uebernommen */
 const FR=touch?3.9:4.9,FC=touch?.20:.14,FN=Math.ceil((FR+.3)*2/FC)+1,fP=new Float32Array(FN*FN*3),fA=new Float32Array(FN*FN*4),fN=new Float32Array(FN*FN*3).map((_,i)=>i%3===1?1:0),fI=new Uint16Array((FN-1)*(FN-1)*6),fD=new Uint8Array(FN*FN),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fP,3));fg.setAttribute('normal',new T.BufferAttribute(fN,3));fg.setAttribute('fl',new T.BufferAttribute(fA,4));fg.setIndex(new T.BufferAttribute(fI,1));
 const fx=new T.Mesh(fg,mF);fx.frustumCulled=false;fx.receiveShadow=true;fx.renderOrder=1;fx.layers.set(2);fx.visible=false;fx.userData.wasser=1;let fAt=[1e9,1e9],fZahl=-1;
 function fein(px,pz,ja){if(!ja){fx.visible=false;uW.uF.value.w=0;fAt=[1e9,1e9];return}for(let i=flaechen.length-1;i>=0;i--){const p=flaechen[i].x.parent;if(!p||(!p.isScene&&!p.parent))flaechen.splice(i,1)}
  if(Math.hypot(px-fAt[0],pz-fAt[1])<.9&&fZahl===flaechen.length)return;fAt=[px,pz];fZahl=flaechen.length;const x0=Math.round((px-FR-.3)/FC)*FC,z0=Math.round((pz-FR-.3)/FC)*FC,x1=x0+(FN-1)*FC,z1=z0+(FN-1)*FC;fD.fill(0);let da=0;
  for(const{w,b}of flaechen){if(Math.hypot(b.center.x-px,b.center.z-pz)>b.radius+FR+1)continue;const P=w.P,A=w.A,I=w.I;for(let i=0;i<I.length;i+=3){const a=I[i],c=I[i+1],e=I[i+2],ax=P[a*3],az=P[a*3+2],bx=P[c*3],bz=P[c*3+2],cx=P[e*3],cz=P[e*3+2],u0=Math.min(ax,bx,cx),u1=Math.max(ax,bx,cx),v0=Math.min(az,bz,cz),v1=Math.max(az,bz,cz);if(u0>x1||u1<x0||v0>z1||v1<z0)continue;const D=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(D)<1e-9)continue;
   for(let j=Math.max(0,Math.ceil((v0-z0)/FC));j<=Math.min(FN-1,Math.floor((v1-z0)/FC));j++)for(let k=Math.max(0,Math.ceil((u0-x0)/FC));k<=Math.min(FN-1,Math.floor((u1-x0)/FC));k++){const x=x0+k*FC,z=z0+j*FC,l=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/D,m_=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/D,n=1-l-m_;if(l<-1e-4||m_<-1e-4||n<-1e-4)continue;const q=j*FN+k;fD[q]=1;da=1;fP[q*3]=x;fP[q*3+1]=P[a*3+1]*l+P[c*3+1]*m_+P[e*3+1]*n;fP[q*3+2]=z;for(let t=0;t<4;t++)fA[q*4+t]=A[a*4+t]*l+A[c*4+t]*m_+A[e*4+t]*n}}}
  let n=0;if(da)for(let j=0;j<FN-1;j++)for(let k=0;k<FN-1;k++){const q=j*FN+k;if(fD[q]&&fD[q+1]&&fD[q+FN]&&fD[q+FN+1]){fI[n++]=q;fI[n++]=q+FN;fI[n++]=q+1;fI[n++]=q+1;fI[n++]=q+FN;fI[n++]=q+FN+1}}
  fg.setDrawRange(0,n);for(const a of[fg.attributes.position,fg.attributes.fl,fg.index])a.needsUpdate=true;fx.visible=n>0;uW.uF.value.set(px,pz,FR,n>0?1:0)}
 return{m,netz,stoss,schieb,wellen,fein,feinNetz:fx,wb,uW}}
