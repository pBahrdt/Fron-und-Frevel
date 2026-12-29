import * as T from './lib/three.module.js';
/* Optik: Himmel mit räumlichen Wolken, zwei Schattenstufen, Eckenverschattung, Lichtschächte im Dunst, Glühen, Schärfentiefe, Farbabstimmung.
   Alles rechnet in linearem HDR (Halbgenauigkeit) und wird erst im letzten Schritt auf den Bildschirm abgebildet. */
const V2=T.Vector2,V3=T.Vector3,C=T.Color;
const V='varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';

/* Zwei Richtungslichter = eine Sonne: Licht 0 nah und scharf, Licht 1 liefert nur den fernen Schatten. sonneS steht danach allen Materialien offen. */
{const k='lights_fragment_begin',s=T.ShaderChunk[k],a=s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),e=s.indexOf('#pragma unroll_loop_end',a),z=s.indexOf('#endif',e)+6;if(a<0||e<0)throw Error('Lichtblock nicht gefunden');
 T.ShaderChunk[k]=s.slice(0,a)+`float sonneS=1.;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 {DirectionalLight dL=directionalLights[0];getDirectionalLightInfo(dL,directLight);
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){vec3 c0=abs(vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w*2.-1.);float drin=1.-smoothstep(.86,.98,max(c0.x,c0.y));float a=1.,b=1.;
  if(drin>0.)a=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
  if(drin<1.)b=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
  sonneS=mix(b,a,drin);directLight.color*=sonneS;}
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#endif`+s.slice(z)}

const ATMO=`uniform vec3 sd,sc,zen,hor;uniform float nacht,trueb;
vec3 atmo(vec3 n){float y=max(n.y,0.),s=dot(n,sd);vec3 h=mix(hor,mix(hor,zen,.55)+vec3(.02,.012,.02)*(1.-nacht)*(hor.r-hor.b+.2),smoothstep(.2,-1.,s)*(1.-trueb));vec3 k=mix(h,zen,1.-pow(1.-y,3.2));s=max(s,0.);
 k+=sc*(pow(s,6.)*.055+pow(s,48.)*.16+pow(s,420.)*.55)*(1.-trueb*.93)*(1.-nacht*.75);return k;}`;

/* Kachelbares Rauschen für die Wolken */
function rauschen(N=48){const D=new Uint8Array(N*N*N*2),r=(s=>()=>(s=(s*48271)%2147483647)/2147483647)(77),gitter=P=>{const g=new Float32Array(P*P*P);for(let i=0;i<g.length;i++)g[i]=r();return(x,y,z)=>{x*=P;y*=P;z*=P;const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let u=x-a,v=y-b,w=z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const h=(i,j,k)=>g[((k%P)*P+(j%P))*P+(i%P)],m=(p,q,t)=>p+(q-p)*t;return m(m(m(h(a,b,c),h(a+1,b,c),u),m(h(a,b+1,c),h(a+1,b+1,c),u),v),m(m(h(a,b,c+1),h(a+1,b,c+1),u),m(h(a,b+1,c+1),h(a+1,b+1,c+1),u),v),w)}},
  zellen=P=>{const p=Array.from({length:P*P*P},()=>[r(),r(),r()]);return(x,y,z)=>{x*=P;y*=P;z*=P;const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let d=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const q=p[(((c+k+P)%P)*P+(b+j+P)%P)*P+(a+i+P)%P],e=(a+i+q[0]-x)**2+(b+j+q[1]-y)**2+(c+k+q[2]-z)**2;if(e<d)d=e}return 1-Math.min(1,Math.sqrt(d))}};
 const a=gitter(4),b=gitter(8),c=gitter(16),w1=zellen(4),w2=zellen(8),w3=zellen(12);let i=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N,Y=y/N,Z=z/N,p=a(X,Y,Z)*.55+b(X,Y,Z)*.3+c(X,Y,Z)*.15,w=w1(X,Y,Z)*.6+w2(X,Y,Z)*.4;D[i++]=255*Math.min(1,Math.max(0,p*.55+w*.5-.05));D[i++]=255*(w2(X,Y,Z)*.5+w3(X,Y,Z)*.5)}
 const t=new T.Data3DTexture(D,N,N,N);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}

export function optik(r,s,cam,touch,zeit){
 const gl=r.getContext(),hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');
 const O={hdr,stufe:hdr?(touch?2:3):0,wetter:{wolken:.4,dunst:.4,regen:0,nass:0}},H=T.HalfFloatType;
 const dreieck=new T.BufferGeometry();dreieck.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const qs=new T.Scene(),qm=new T.Mesh(dreieck),qc=new T.Camera();qm.frustumCulled=false;qs.add(qm);
 const P=(f,u,d={})=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 q;\n'+f,uniforms:u,defines:d,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false});
 const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:H,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false,...o});
 const zu=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};

 /* ---- Himmel: in ein Panorama gebacken, streifenweise über mehrere Bilder ---- */
 const SW=touch?1024:1536,SH=touch?384:512,sky=[0,1,2].map(()=>{const t=RT(SW,SH);t.texture.wrapS=T.RepeatWrapping;return t});let ist=0,ziel=1,streifen=-1,letzt=null,fertigCb=null;
 const hu={sd:{value:new V3(0,1,0)},sc:{value:new C()},zen:{value:new C()},hor:{value:new C()},nacht:{value:0},trueb:{value:0},tA:{value:sky[0].texture},tB:{value:sky[0].texture},mi:{value:1},zeit};
 const bu={sd:{value:new V3(0,1,0)},sc:{value:new C()},zen:{value:new C()},hor:{value:new C()},nacht:{value:0},trueb:{value:0},rau:{value:null},wk:{value:.4},wt:{value:0}};
 const backM=P(ATMO+`uniform highp sampler3D rau;uniform float wk,wt;
 float hh(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 float dichte(vec3 p,float fein){float y=(p.y-1.)/1.25;if(y<0.||y>1.)return 0.;vec3 o=vec3(wt*.9,0.,wt*.35);vec4 a=textureLod(rau,(p+o)*vec3(.055,.16,.055),0.).rgrg;float gross=textureLod(rau,(p*vec3(1.,0.,1.)+o*.6)*.013+.31,0.).r;
  float d=a.r+(gross-.42)*.95-(1.-wk)*.62-.10;d-=smoothstep(.35,1.,y)*.30+smoothstep(.16,0.,y)*.35;if(d<=0.)return 0.;if(fein>.5){float e=textureLod(rau,(p+o*1.3)*vec3(.31,.42,.31),0.).g;d-=(1.-e)*.20*(1.-smoothstep(0.,.5,d));}return max(d,0.)*3.4;}
 void main(){float az=(q.x-.5)*6.2831853,y=q.y*q.y;float c=sqrt(1.-y*y);vec3 n=vec3(cos(az)*c,y,sin(az)*c),k=atmo(n);float tag=1.-nacht;
  if(y>.012){float t0=1./y,t1=min(2.25/y,t0+16.);float tr=1.;vec3 L=vec3(0.);const int S=SCHRITTE;float dt=(t1-t0)/float(S),t=t0+dt*hh(gl_FragCoord.xy);float cs=dot(n,sd),ph=mix(.62,1.,0.)*(.55+.45*cs*cs)+.95*pow(max(cs,0.),7.)+1.6*pow(max(cs,0.),40.);vec3 amb=mix(hor,zen,.45)*1.12+vec3(.012,.016,.025);vec3 sonne=sc*(1.-trueb*.72)*.78+(nacht>.5?sc*.25:vec3(0.));
   for(int i=0;i<S;i++){vec3 p=n*t;p.y=1.+(t-t0)/(t1-t0+1e-4)*(t1*y-1.);float d=dichte(p,1.);if(d>.002){float o=0.,l=.10;vec3 pl=p;for(int j=0;j<LICHT;j++){pl+=sd*l;pl.y=max(pl.y,1.02);o+=dichte(pl,0.)*l;l*=1.55;}float ho=(p.y-1.)/1.25;
     vec3 e=sonne*(exp(-o*4.2)*ph+exp(-o*1.1)*.20)*(1.-.75*exp(-d*3.5))+amb*(.42+.75*ho);float a=exp(-d*min(dt,.42)*3.2);L+=tr*(1.-a)*e;tr*=a;if(tr<.02)break;}t+=dt;}
   float fern=smoothstep(.0,.16,y);k=mix(k,k*tr+L,fern*mix(1.,.94,trueb));}
  gl_FragColor=vec4(k,1.);}`,bu,{SCHRITTE:touch?26:36,LICHT:4});
 const himmelM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:hu,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform sampler2D tA,tB;uniform float mi,zeit;${ATMO}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
  void main(){vec3 n=normalize(d);vec2 uv=vec2(atan(n.z,n.x)/6.2831853+.5,sqrt(max(n.y,.0004)));vec3 k=mix(textureLod(tA,uv,0.).rgb,textureLod(tB,uv,0.).rgb,mi);float s=max(dot(n,sd),0.),g=dot(k,vec3(.33));
  float frei=1.-smoothstep(.0,.16,g);
  if(nacht>.01){vec3 p=n*150.,f=fract(p)-.5,i=floor(p);float st=step(.9972,h(i.xy+i.z*7.1))*smoothstep(.42,.0,length(f))*h(i.zy)*(.75+.25*sin(zeit*3.+i.x*9.));k+=vec3(.75,.85,1.)*st*1.5*nacht*frei*smoothstep(.02,.2,n.y);
   float m=smoothstep(.99958,.99972,s);vec2 mp=(n.xy-sd.xy)*70.;k+=vec3(.95,.97,1.)*nacht*(m*(1.25-.45*h(floor(mp*6.)))+pow(s,260.)*.10)*(1.-trueb);}
  k+=sc*smoothstep(.99985,.99993,s)*30.*(1.-nacht)*(1.-trueb)*smoothstep(.0,.03,n.y);
  if(n.y<.0)k=mix(k,atmo(vec3(n.x,0.,n.z)),smoothstep(0.,-.02,n.y));gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 function setz(u,e,w){u.sd.value.set(...e.sun);u.sc.value.setRGB(...e.sunCol);u.zen.value.setRGB(...e.zen);u.hor.value.setRGB(...e.hor);u.nacht.value=e.night;u.trueb.value=w.trueb||0}
 const kenn=(e,w)=>[e.sun[0]*3,e.sun[1]*3,e.night*2,w.wolken*2,(w.trueb||0)*2,Math.max(...e.sunCol)*.4,e.hor[0]];
 function backen(alle){if(!bu.rau.value)bu.rau.value=rauschen();const n=alle?1:touch?16:10;if(streifen<0)return;const t=sky[ziel],vh=Math.ceil(SH/n);do{t.scissorTest=true;t.scissor.set(0,streifen*vh,SW,vh);zu(backM,t);streifen++}while(alle&&streifen<n);if(streifen>=n){streifen=-1;t.scissorTest=false;hu.tA.value=sky[ist].texture;hu.tB.value=t.texture;hu.mi.value=alle?1:0;const alt=ist;ist=ziel;ziel=[0,1,2].find(i=>i!==ist&&i!==alt);fertigCb&&fertigCb()}}
 let bt=0;O.rau=()=>bu.rau.value;O.himmelM=himmelM;O.hu=hu;
 /* liefert true, wenn ein neues Himmelsbild fertig ist */
 O.himmel=(e,w,dt)=>{setz(hu,e,w);let neu=false;fertigCb=()=>neu=true;const k=kenn(e,w);bt+=dt;const weit=!letzt||k.reduce((a,v,i)=>a+Math.abs(v-letzt[i]),0);if(streifen<0){if(letzt&&hu.mi.value<1&&weit<1.1)hu.mi.value=Math.min(1,hu.mi.value+dt*.5);else if(!letzt||weit>.12||bt>40){const sofort=!letzt||weit>1.1;letzt=k;bt=0;setz(bu,e,w);bu.wk.value=w.wolken;bu.wt.value=zeit.value*.004+(w.drift||0);streifen=0;if(sofort)backen(true)}}if(streifen>=0)backen(false);r.setRenderTarget(null);return neu};

 /* ---- Bildkette ---- */
 /* meldet ein Geraet Shaderfehler, geht es ohne Nachbearbeitung weiter */
 r.debug.onShaderError=(g_,p,v,f)=>{console.error('Shader',g_.getProgramInfoLog(p),g_.getShaderInfoLog(f));if(qm.material&&[linM,aoM,weichM,volM,abM,aufM,halbM,endM].includes(qm.material)){O.hdr=false;O.stufe=0}};
 let W=0,Hh=0,haupt=null,lin,ao,aoB,vol,volB,bl=[],vorB=0;const g={tH:{value:null},tZ:{value:null},tL:{value:null},nf:{value:new V2(.08,520)},th:{value:new V2(1,1)},px:{value:new V2()},cW:{value:new T.Matrix4()}};
 /* für das Wasser: Bild und Tiefe des vorigen Bilds */
 O.vor={tF:{value:null},tT:{value:null},vp:{value:new T.Matrix4()},vm:{value:new T.Matrix4()},da:{value:0},tA:hu.tA,tB:hu.tB,mi:hu.mi};
 const LZ='uniform sampler2D tZ;uniform vec2 nf;float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\n',ORT='uniform sampler2D tL;uniform vec2 th;vec3 ort(vec2 u,float z){return vec3((u*2.-1.)*th*z,-z);}\n';
 const linM=P(LZ+'uniform vec2 px,th;vec3 o(vec2 u){float z=lz(texture2D(tZ,u).r);return vec3((u*2.-1.)*th*z,-z);}void main(){vec3 p=o(q),a=o(q+vec2(px.x,0.)),b=o(q-vec2(px.x,0.)),c=o(q+vec2(0.,px.y)),d=o(q-vec2(0.,px.y));vec3 x=abs(a.z-p.z)<abs(b.z-p.z)?a-p:p-b,y=abs(c.z-p.z)<abs(d.z-p.z)?c-p:p-d;vec3 n=normalize(cross(x,y));gl_FragColor=vec4(n,-p.z);}',{tZ:g.tZ,nf:g.nf,th:g.th,px:g.px});
 const aoM=P(ORT+`uniform vec2 px;uniform float fr;const float B4[16]=float[16](.03125,.53125,.15625,.65625,.78125,.28125,.90625,.40625,.21875,.71875,.09375,.59375,.96875,.46875,.84375,.34375);float ign(vec2 p){ivec2 i=ivec2(p)&3;return B4[i.y*4+i.x];}
 void main(){vec4 m=texture2D(tL,q);float z=m.w;if(z>140.){gl_FragColor=vec4(1.);return;}vec3 p=ort(q,z),n=m.xyz,v=normalize(-p);p+=n*.004*z;float R=RAD*(1.+z*.012),rp=min(R/(z*th.y*2.),.22),j=ign(gl_FragCoord.xy+fr),j2=fract(j*7.13+.37),su=0.;
  for(int i=0;i<SCH;i++){float f=(float(i)+j)*3.14159265/float(SCH);vec2 d=vec2(cos(f),sin(f));vec3 dv=vec3(d,0.),od=dv-dot(dv,v)*v,ax=normalize(cross(od,v)),pn=n-ax*dot(n,ax);float pl=length(pn)+1e-5,cn=clamp(dot(pn,v)/pl,0.,1.),nn=sign(dot(od,pn))*acos(cn);float l0=cos(nn+1.5708),l1=cos(nn-1.5708),h0=l0,h1=l1;vec2 sk=d*rp*vec2(th.y/th.x,1.);
   for(int k=0;k<TRI;k++){float t=(float(k)+j2)/float(TRI);t=t*t+.015;for(int e=0;e<2;e++){vec2 u=q+sk*t*(e==0?1.:-1.);vec3 w=ort(u,texture2D(tL,u).w)-p;float l=length(w),c=dot(w/l,v),g=clamp(1.-l/R,0.,1.);g=min(1.,g*1.6);if(e==0)h0=max(h0,mix(l0,c,g));else h1=max(h1,mix(l1,c,g));}}
   float a0=-acos(clamp(h1,-1.,1.)),a1=acos(clamp(h0,-1.,1.));su+=pl*(cn+2.*a0*sin(nn)-cos(2.*a0-nn)+cn+2.*a1*sin(nn)-cos(2.*a1-nn))*.25;}
  float a=clamp(su/float(SCH),0.,1.);gl_FragColor=vec4(mix(pow(a,1.35),1.,smoothstep(70.,140.,z)),z,0.,1.);}`,{tL:g.tL,th:g.th,px:g.px,fr:{value:0}},{SCH:touch?2:3,TRI:touch?3:4,RAD:'1.35'});
 const weichM=P('uniform sampler2D t;uniform vec2 d;void main(){vec4 m=texture2D(t,q);float s=m.r,w=1.;for(int i=1;i<3;i++)for(int e=0;e<2;e++){vec4 a=texture2D(t,q+d*float(i)*(e==0?1.:-1.));float k=exp(-abs(a.g-m.g)/(m.g*.035+.02))*(i==2?.5:1.);s+=a.r*k;w+=k;}gl_FragColor=vec4(s/w,m.g,0.,1.);}',{t:{value:null},d:{value:new V2()}});
 const FOG=`uniform vec4 neb;uniform vec2 neb2;/* dichte unten, Hoehe, Boden, Grund */
 float tau(vec3 o,vec3 w,float L){float a=exp(-clamp((o.y-neb.z)/neb.y,-1.5,30.)),k=w.y*L/neb.y;float f=abs(k)<1e-3?1.:(1.-exp(-clamp(k,-20.,40.)))/k;return max(0.,neb.x*a*f*L+neb.w*L);}\n`;
 const nu={neb:{value:new T.Vector4(.01,6,0,.002)},neb2:{value:new V2(1,1)}};
 const volM=P(ORT+FOG+`uniform mat4 cW,sM;uniform highp sampler2DShadow sK;uniform float fr;const float B4[16]=float[16](.03125,.53125,.15625,.65625,.78125,.28125,.90625,.40625,.21875,.71875,.09375,.59375,.96875,.46875,.84375,.34375);float ign(vec2 p){ivec2 i=ivec2(p)&3;return B4[i.y*4+i.x];}
 void main(){float z=texture2D(tL,q).w;vec3 r=vec3((q*2.-1.)*th,-1.);float l=length(r);vec3 w=normalize(mat3(cW)*r),o=cW[3].xyz;float L=min(z*l,REICH),dt=L/float(N),t=dt*ign(gl_FragCoord.xy+fr),s=0.;
  for(int i=0;i<N;i++){vec3 p=o+w*t;vec4 c=sM*vec4(p,1.);vec3 u=c.xyz/c.w;float v=1.;if(all(greaterThan(u,vec3(0.)))&&all(lessThan(u,vec3(1.))))v=texture(sK,vec3(u.xy,u.z-.0012));float d=neb.x*exp(-clamp((p.y-neb.z)/neb.y,-1.5,30.))+neb.w;s+=v*d*dt*exp(-tau(o,w,t));t+=dt;}
  gl_FragColor=vec4(s,z,0.,1.);}`,{tL:g.tL,th:g.th,cW:g.cW,sM:{value:new T.Matrix4()},sK:{value:null},fr:{value:0},...nu},{N:touch?12:20,REICH:'85.'});
 const abM=P('uniform sampler2D t;uniform vec2 d;uniform float sw;vec3 s(vec2 o){return min(texture2D(t,q+o*d).rgb,vec3(60.));}void main(){vec3 a=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)),b=s(vec2(0.));vec3 c=a*.2+b*.2;if(sw>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(sw,sw*3.,l);}gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new V2()},sw:{value:0}});
 const aufM=P('uniform sampler2D t,u;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,q+vec2(i,j)*d).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(texture2D(u,q).rgb+c/16.*k,1.);}',{t:{value:null},u:{value:null},d:{value:new V2()},k:{value:.9}});
 const halbM=P('uniform sampler2D t;void main(){gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(60.)),1.);}',{t:{value:null}});
 const eu={tH:g.tH,tZ:g.tZ,tL:g.tL,nf:g.nf,th:g.th,cW:g.cW,tO:{value:null},tV:{value:null},tG:{value:null},tF:{value:null},px:{value:new V2()},hx:{value:new V2()},bel:{value:1},gl:{value:.05},ts:{value:new T.Vector4(0,0,0,0)},schatt:{value:new V3(1,1,1)},hell:{value:new V3(1,1,1)},saett:{value:1.1},kont:{value:1.1},zt:zeit,sc:hu.sc,sd:hu.sd,zen:hu.zen,hor:hu.hor,nacht:hu.nacht,trueb:hu.trueb,innen:{value:0},...nu};
 const endM=P(LZ+ORT.replace('uniform sampler2D tL;uniform vec2 th;','uniform sampler2D tL;uniform vec2 th;')+ATMO+FOG+`uniform sampler2D tH,tO,tV,tG,tF;uniform mat4 cW;uniform vec2 px,hx;uniform float bel,gl,saett,kont,zt,innen;uniform vec4 ts;uniform vec3 schatt,hell;
 vec3 agx(vec3 c){const mat3 a=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859),b=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
  c=a*(mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c);c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;
  float l=dot(c,vec3(.2126,.7152,.0722));c=max(l+(c-l)*saett,0.);c=pow(c,vec3(kont));c=b*c;c=pow(max(c,0.),vec3(2.2));return mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c;}
 float upO(float z){vec4 b=vec4(0.);float w=0.,s=0.;for(int i=0;i<4;i++){vec2 u=q+(vec2(mod(float(i),2.),float(i/2))-.5)*hx;vec2 a=texture2D(tO,u).rg;float k=1./(.004*z+abs(a.g-z));s+=a.r*k;w+=k;}return s/w;}
 float upV(float z){float w=0.,s=0.;for(int i=0;i<4;i++){vec2 u=q+(vec2(mod(float(i),2.),float(i/2))-.5)*hx*2.;vec2 a=texture2D(tV,u).rg;float k=1./(.03*z+abs(a.g-z));s+=a.r*k;w+=k;}return s/w;}
 void main(){float d=texture2D(tZ,q).r,z=lz(d);vec3 c=texture2D(tH,q).rgb;bool him=d>.99999;
  {vec3 n=texture2D(tH,q+vec2(px.x,0.)).rgb+texture2D(tH,q-vec2(px.x,0.)).rgb+texture2D(tH,q+vec2(0.,px.y)).rgb+texture2D(tH,q-vec2(0.,px.y)).rgb;n*=.25;c=max(c+clamp((c-n)*.42,-c*.22,c*.22),0.);}
  #ifdef TIEFE
  if(ts.w>0.){float k=ts.w*smoothstep(ts.x,ts.y,z);if(k>.01){vec3 b=vec3(0.);float w=0.;for(int i=0;i<10;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/10.)*k*9.;vec2 u=q+vec2(cos(a),sin(a))*r*hx;float zz=texture2D(tL,u).w,m=zz>ts.x?1.:.02;vec3 f=texture2D(tF,u).rgb;m*=1.+min(dot(f,vec3(.33)),4.)*.6;b+=f*m;w+=m;}c=mix(c,b/w,smoothstep(0.,.25,k));}}
  #endif
  #ifdef AO
  if(!him){float a=upO(z),l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(.55,2.2,l)*.55);vec3 al=clamp(c/(l+.02)*.32,.05,.6);c*=max(vec3(a),((a*(2.0404*al-.3324)+(-4.7951*al+.6417))*a+(2.7552*al+.6903))*a);}
  #endif
  vec3 r=vec3((q*2.-1.)*th,-1.);float rl=length(r);vec3 w=normalize(mat3(cW)*r);float L=him?420.:z*rl,ti=tau(cW[3].xyz,w,L)*(him?smoothstep(.22,.0,w.y)*.55:1.),tr=exp(-ti);float cs=dot(w,sd),g=.70,ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*.085+.045;
  vec3 fg=atmo(normalize(vec3(w.x,max(w.y,.0)*.4+.015,w.z)))*mix(.80,1.,trueb);
  #ifdef VOL
  float v=upV(z),re=max(0.,(1.-tr)-(1.-exp(-tau(cW[3].xyz,w,min(L,85.)))));vec3 so=sc*(1.-trueb*.85)*ph*(v+re*.75)*neb2.x;
  #else
  vec3 so=sc*(1.-trueb*.85)*ph*(1.-tr)*.32*neb2.x;
  #endif
  float ik=1.-innen;c=c*mix(1.,tr,ik)+(fg*(1.-tr)+so)*ik;if(innen>0.)c+=so*innen*.6;
  c+=(texture2D(tG,q).rgb-c*.0)*gl;c*=bel;
  float lu=dot(c,vec3(.2126,.7152,.0722));c*=mix(schatt,hell,smoothstep(.02,.55,lu));vec2 vq=(q-.5)*vec2(1.,.9);c*=1.-dot(vq,vq)*.46;
  c=agx(c);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));float ko=fract(sin(dot(gl_FragCoord.xy+fract(zt)*61.,vec2(12.9898,78.233)))*43758.5)-.5;c+=ko*(.011*(1.-dot(c,vec3(.33)))+.006);gl_FragColor=vec4(c,1.);}`,eu,{AO:1,VOL:1,TIEFE:1});
 function gross(w,h){if(w===W&&h===Hh&&haupt)return;W=w;Hh=h;for(const t of[haupt,lin,ao,aoB,vol,volB,O.halb,...bl])t&&t.dispose();const ms=MS;haupt=RT(w,h,{depthBuffer:true,samples:ms});haupt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const a=w>>1,b=h>>1,c=w>>2,d=h>>2;lin=RT(a,b,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});ao=RT(a,b);aoB=RT(a,b);vol=RT(c,d);volB=RT(c,d);O.halb=RT(a,b);bl=[];let x=a,y=b;for(let i=0;i<6;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);bl.push(RT(x,y),RT(x,y))}O.vor.da.value=0}
 let MS=4;O.kanten=n=>{n=Math.min(n,r.capabilities.maxSamples||4);if(n!==MS){MS=n;W=0}};
 /* kleines Ziel gleicher Bauart, nur zum Vorwaermen */
 O.klein=()=>RT(8,8,{depthBuffer:true,samples:MS});
 /* 1 ohne Zusatz, 2 mit Eckenschatten, 3 dazu Lichtschaechte und Tiefenschaerfe */
 O.stufen=n=>{O.stufe=O.hdr?n:0;for(const[k,j]of[['AO',n>=2],['VOL',n>=3],['TIEFE',n>=3]]){if(j)endM.defines[k]=1;else delete endM.defines[k]}endM.needsUpdate=true;O.vor.da.value=0};O.stufen(O.stufe);
 /** o: {bel, nebel:[dichte,hoehe,boden,grund], sonne: Licht der fernen Stufe, scharf:[von,bis,staerke], innen, grade:{schatt,hell,saett,kont}} */
 const db=new V2();let fr=0;O.bild=o=>{
  if(!O.stufe){cam.layers.enable(2);r.setRenderTarget(null);r.render(s,cam);return}
  r.getDrawingBufferSize(db);gross(db.x,db.y);fr=(fr+1)%8;r.setRenderTarget(haupt);cam.layers.disable(2);r.render(s,cam);O.zahl={triangles:r.info.render.triangles,calls:r.info.render.calls};
  const t=Math.tan(cam.fov*Math.PI/360);g.tH.value=haupt.texture;g.tZ.value=haupt.depthTexture;g.tL.value=lin.texture;g.nf.value.set(cam.near,cam.far);g.th.value.set(t*cam.aspect,t);g.px.value.set(1/W,1/Hh);g.cW.value.copy(cam.matrixWorld);nu.neb.value.set(...o.nebel);nu.neb2.value.x=o.strahl;
  zu(linM,lin);
  /* Zweiter Durchgang: Wasser und Teilchen sehen Farbe und Tiefe des eben gezeichneten Bilds */
  {halbM.uniforms.t.value=haupt.texture;zu(halbM,O.halb);const v=O.vor;v.tF.value=O.halb.texture;v.tT.value=lin.texture;v.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);v.vm.value.copy(cam.matrixWorldInverse);v.da.value=1;const a=r.autoClear,n=r.shadowMap.needsUpdate,au=s.matrixWorldAutoUpdate;r.autoClear=false;r.shadowMap.needsUpdate=false;s.matrixWorldAutoUpdate=false;const lm=cam.layers.mask;cam.layers.set(2);r.setRenderTarget(haupt);r.render(s,cam);cam.layers.mask=lm;r.autoClear=a;s.matrixWorldAutoUpdate=au;O.zahl.triangles+=r.info.render.triangles;O.zahl.calls+=r.info.render.calls}
  if(O.stufe>=2){aoM.uniforms.fr.value=0;zu(aoM,ao);weichM.uniforms.t.value=ao.texture;weichM.uniforms.d.value.set(1/(W>>1),0);zu(weichM,aoB);weichM.uniforms.t.value=aoB.texture;weichM.uniforms.d.value.set(0,1/(Hh>>1));zu(weichM,ao);
   const L=o.sonne.shadow;if(L.map&&O.stufe>=3){volM.uniforms.sK.value=L.map.depthTexture;volM.uniforms.sM.value.copy(L.matrix);zu(volM,vol);weichM.uniforms.t.value=vol.texture;weichM.uniforms.d.value.set(1/(W>>2),0);zu(weichM,volB);weichM.uniforms.t.value=volB.texture;weichM.uniforms.d.value.set(0,1/(Hh>>2));zu(weichM,vol)}}
  halbM.uniforms.t.value=haupt.texture;zu(halbM,O.halb);
  let q=O.halb;for(let i=0;i<6;i++){abM.uniforms.t.value=q.texture;abM.uniforms.d.value.set(1/q.width,1/q.height);abM.uniforms.sw.value=i?0:.55/o.bel;zu(abM,bl[i*2]);q=bl[i*2]}
  for(let i=4;i>=0;i--){aufM.uniforms.t.value=q.texture;aufM.uniforms.u.value=bl[i*2].texture;aufM.uniforms.d.value.set(1/q.width,1/q.height);zu(aufM,bl[i*2+1]);q=bl[i*2+1]}
  eu.tO.value=ao.texture;eu.tV.value=vol.texture;eu.tG.value=q.texture;eu.tF.value=O.halb.texture;eu.px.value.set(1/W,1/Hh);eu.hx.value.set(2/W,2/Hh);eu.bel.value=o.bel;eu.gl.value=o.glueh;eu.innen.value=o.innen;eu.ts.value.set(o.scharf[0],o.scharf[1],0,o.scharf[2]);const G=o.grade;eu.schatt.value.set(...G.schatt);eu.hell.value.set(...G.hell);eu.saett.value=G.saett;eu.kont.value=G.kont;zu(endM,null);
  const v=O.vor;v.tF.value=O.halb.texture;v.tT.value=lin.texture;v.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);v.vm.value.copy(cam.matrixWorldInverse);v.da.value=1};
 O.roh=()=>({sky:sky[ist],ao,vol,lin,halb:O.halb,glow:bl[1]});
 return O}
