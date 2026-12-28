import * as T from './lib/three.module.js';
/* Flamme: raeumliches Feuer. Jede Flamme ist ein kleines Volumen, durch das der Strahl schrittweise laeuft;
   Rauschen verformt sie nach oben, Farbe folgt der Temperatur. Dazu verkohlte Scheite mit Glutrissen und ein Aschebett.
   Gilt fuer alle Feuer der Welt (W.fires), Scheite nur dort, wo das Feuer keine eigenen hat (f.neu). */
export const FLAMME={anzahl:[4,2],schritte:[40,16],weit:70,staerke:1};
export function flamme(X){
 const{s,O,zeit,touch,W}=X,i_=touch?1:0,NB=FLAMME.anzahl[i_],box=new T.BoxGeometry(1,1,1);box.translate(0,.5,0);
 const wind={value:new T.Vector2(.10,.04)},mach=()=>{const u={zeit,rau:{value:null},vT:O.vor.tT,vDa:O.vor.da,saat:{value:0},gr:{value:1},kraft:{value:1},px:{value:new T.Vector2(1,1)},wind,mitte:{value:new T.Vector3()},vor:{value:new T.Vector3()}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,defines:{N:FLAMME.schritte[i_]},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`varying vec3 w;uniform highp sampler3D rau;uniform sampler2D vT;uniform float zeit,saat,gr,kraft,vDa;uniform vec2 px,wind;uniform vec3 mitte,vor;
   float feld(vec3 p,out float y){y=p.y/1.42;float t=zeit*.62+saat;
    vec2 a=textureLod(rau,vec3(p.x*.42+saat,p.y*.21-t*.60,p.z*.42),0.).rg;vec2 b=textureLod(rau,vec3(p.x*1.05,p.y*.46-t*1.05,p.z*1.05+saat),0.).rg;float c=textureLod(rau,vec3(p.x*2.6,p.y*1.15-t*2.1,p.z*2.6),0.).g;
    p.xz-=wind*y*y*(1.+a.g);p.xz+=(vec2(a.r,b.r)-.44)*1.05*y;
    /* drei Herde statt eines Kegels: die Zungen loesen sich voneinander */
    float r=1e3;for(int i=0;i<3;i++){float f=float(i),w=f*2.1+saat*3.;vec2 o=vec2(cos(w),sin(w))*.15;float h=.72+.28*sin(zeit*(1.3+f*.5)+f*2.+saat);r=min(r,length(p.xz-o*(1.-y*.7))-.205*pow(max(0.,1.-y/h),.72)*smoothstep(-.10,.10,y+.04));}
    return -r+(b.g-.50)*.30*(.22+y*1.15)+(c-.5)*.13*(.3+y);}
   vec3 glut(float T_){return vec3(smoothstep(.02,.30,T_),.10*smoothstep(.02,.25,T_)+.56*pow(smoothstep(.12,.85,T_),1.35),.010+.20*pow(smoothstep(.45,1.15,T_),2.4));}
   void main(){vec3 o=cameraPosition,d=normalize(w-o);vec3 A=vec3(-.62,0.,-.62)*gr+mitte,B=vec3(.62,1.72,.62)*gr+mitte,i=1./d,a=(A-o)*i,b=(B-o)*i,l=min(a,b),h=max(a,b);float t0=max(max(l.x,l.y),max(l.z,0.)),t1=min(h.x,min(h.y,h.z));
    if(vDa>.5){float z=texture2D(vT,gl_FragCoord.xy*px).w;if(z>0.)t1=min(t1,z/max(.05,dot(d,vor)));}if(t1<=t0)discard;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(zeit*7.)*37.,vec2(.06711056,.00583715)))),dt=(t1-t0)/float(N),t=t0+dt*j;vec3 L=vec3(0.);float tr=1.;
    for(int k=0;k<N;k++){vec3 p=(o+d*t-mitte)/gr;float y,f=feld(p,y);if(f>0.){float di=smoothstep(0.,.055,f),te=clamp(f*4.2+.34-.34*y,0.,1.2)*(1.-.38*smoothstep(.5,1.,y));float s=dt/gr;L+=tr*glut(te)*di*s*(16.+34.*te*te);tr*=exp(-di*s*1.9);}t+=dt;}
    L*=kraft;gl_FragColor=vec4(L,(1.-tr)*.75);}`});
  const x=new T.Mesh(box,m);x.frustumCulled=false;x.renderOrder=4;x.layers.set(2);x.visible=false;s.add(x);return x};
 const M=Array.from({length:NB},mach);
 /* ---- Glut: verkohlte Scheite und Asche ---- */
 const G=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float riss(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=vec3(h3(i+g),h3(i+g+7.1),h3(i+g+13.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`;
 const kohle=(asche)=>{const m=new T.MeshStandardMaterial({roughness:.96,envMapIntensity:.4});m.onBeforeCompile=h=>{h.uniforms.zeit=zeit;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP;varying float oE;attribute float aE;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;oE=aE;');
  h.fragmentShader=h.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 oP;varying float oE;uniform float zeit;float gK;${G}`).replace('#include <map_fragment>',asche?`float a=n3(oP*9.),b=n3(oP*34.),c=n3(oP*90.);diffuseColor.rgb=mix(vec3(.030,.027,.025),vec3(.15,.142,.135),smoothstep(.35,.75,a*.55+b*.3+c*.15));float ro=length(oP.xz);gK=smoothstep(.50,.10,ro)*pow(smoothstep(.42,.80,n3(vec3(oP.xz*21.,zeit*.16))*.6+c*.45),2.)*(.55+.45*sin(zeit*1.1+a*17.));diffuseColor.rgb*=1.-.6*gK;`
   :`float ri=riss(oP*vec3(24.,24.,15.)),n=n3(oP*7.+3.),f=n3(oP*60.);vec3 rinde=mix(vec3(.030,.022,.016),vec3(.085,.063,.045),n3(oP*vec3(30.,30.,6.)));float v=smoothstep(.15,.65,oE+(n-.5)*.35);diffuseColor.rgb=mix(rinde,mix(vec3(.010,.0095,.009),vec3(.032,.030,.029),f),v);
   float asch=smoothstep(.50,.80,n*.7+f*.3)*v*smoothstep(-.2,.8,normalize(vNormal).y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.143,.137),asch*.6);
   gK=smoothstep(.55,.95,oE+(n-.5)*.4)*(1.-smoothstep(.0,.13,ri))*(.35+.65*n3(vec3(oP.xy*5.,zeit*.30)+oP.z*4.));gK+=.22*smoothstep(.80,1.02,oE)*smoothstep(.45,.75,n3(oP*13.+zeit*.10));diffuseColor.rgb*=.55+.45*smoothstep(0.,.10,ri);`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mix(vec3(1.,.09,.008),vec3(1.,.36,.06),clamp(gK*1.3,0.,1.))*gK*5.5;')};m.customProgramCacheKey=()=>'kohle'+(asche?1:0);return m};
 let kM=null,aM=null;
 function scheit(L,r,ein,sd){const nx=touch?10:20,na=touch?9:16,P=[],E=[],I=[];const vn=W.vn;for(let i=0;i<=nx;i++){const t=i/nx,z=(t-.5)*L,e=1-Math.abs(t-ein)*2.0;for(let k=0;k<=na;k++){const a=k%na/na*6.2832,b=vn(Math.cos(a)*1.6+sd,Math.sin(a)*1.6+t*5+sd*3),c=vn(Math.cos(a)*5+sd,Math.sin(a)*5+t*26),q=r*(1-.10*t)*(.80+.34*b+.12*c)*(1-.16*Math.max(0,e))*(i===0||i===nx?.93:1);P.push(Math.cos(a)*q,Math.sin(a)*q+.02*Math.sin(t*3+sd),z);E.push(Math.max(0,Math.min(1.1,e+.25)))}}const w=na+1;for(let i=0;i<nx;i++)for(let k=0;k<na;k++){const a=i*w+k;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}for(const[i,f]of[[0,1],[nx,0]]){const b=P.length/3;P.push(0,0,(i/nx-.5)*L);E.push(E[i*w]);for(let k=0;k<na;k++){const a=i*w+k;f?I.push(b,a+1,a):I.push(b,a,a+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aE',new T.Float32BufferAttribute(E,1));g.setIndex(I);g.computeVertexNormals();return g}
 function stelle(f){if(f.stelle)return;kM=kM||kohle(false);aM=aM||kohle(true);const g=new T.Group(),k=f[3];g.position.set(f[0],f[1]-.15,f[2]);
  {const P=[0,.045,0],E=[1],I=[],R=7,A=26;for(let j=1;j<=R;j++)for(let i=0;i<A;i++){const a=i/A*6.283,r=j/R*.60,h=.045*(1-Math.pow(j/R,2))+.020*(W.vn(Math.cos(a)*r*9+3,Math.sin(a)*r*9)-.5);P.push(Math.cos(a)*r,j===R?-.02:h+.008,Math.sin(a)*r);E.push(1)}for(let i=0;i<A;i++)I.push(0,1+(i+1)%A,1+i);for(let j=0;j<R-1;j++)for(let i=0;i<A;i++){const a=1+j*A+i,b=1+j*A+(i+1)%A;I.push(a,b,a+A,b,b+A,a+A)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('aE',new T.Float32BufferAttribute(E,1));q.setIndex(I);q.computeVertexNormals();const m=new T.Mesh(q,aM);m.receiveShadow=true;g.add(m)}
  /* sternfoermig zusammengeschobene Scheite, zwei liegen obenauf */
  const S=[[.95,.052,.2,.30,.13,.075],[.88,.060,1.5,.27,.17,.08],[1.02,.046,2.75,.31,.14,.07],[.80,.055,4.1,.25,.20,.085],[.92,.044,5.25,.30,.22,.08],[.62,.040,.9,.06,.10,.17],[.55,.036,3.4,.05,-.16,.20]];S.forEach(([L,r,a,d,n,y],i)=>{const m=new T.Mesh(scheit(L,r,i<5?.12:.5,i*3.7+1),kM);m.rotation.set(-n,a,0,'YXZ');m.rotation.order='YXZ';m.position.set(Math.sin(a)*d,y,Math.cos(a)*d);m.rotation.x=n;m.castShadow=m.receiveShadow=true;g.add(m)});
  g.scale.setScalar(k/.95);s.add(g);f.stelle=g}
 for(const f of W.fires)if(f.neu)stelle(f);
 const v=new T.Vector3(),gr_=new T.Vector2();
 return{M,wind,
  /* L: sichtbare Feuer [x,y,z,groesse], nach Entfernung sortiert */
  setze(L,cam,r,hell){for(const f of W.fires)if(f.stelle)f.stelle.visible=Math.hypot(f[0]-cam.position.x,f[2]-cam.position.z)<70;const an=O.rau&&O.rau();r.getDrawingBufferSize(gr_);cam.getWorldDirection(v);const t=zeit.value;M.forEach((x,i)=>{const f=L[i];x.visible=!!(f&&an);if(!x.visible)return;const u=x.material.uniforms,sa=(f[0]*3.7+f[2]*1.3)%9,k=f[3]*.92*(1+.07*Math.sin(t*2.3+sa)+.05*Math.sin(t*5.9+sa*2));u.rau.value=an;u.saat.value=Math.abs(sa);u.gr.value=k;u.px.value.set(1/gr_.x,1/gr_.y);u.vor.value.copy(v);u.kraft.value=hell*FLAMME.staerke;u.mitte.value.set(f[0],f[1]-.07*k,f[2]);x.position.copy(u.mitte.value);x.scale.set(1.24*k,1.72*k,1.24*k)})}}}
/* unregelmaessiges Flackern, 0,6 bis 1,15 */
export const flackern=(t,s=0)=>{const n=x=>{const i=Math.floor(x),f=x-i,h=k=>{const y=Math.sin(k*127.1+s*31.7)*43758.55;return y-Math.floor(y)},u=f*f*(3-2*f);return h(i)+(h(i+1)-h(i))*u};return .62+.30*n(t*2.1)+.18*n(t*6.3+9)+.08*n(t*15+4)};
