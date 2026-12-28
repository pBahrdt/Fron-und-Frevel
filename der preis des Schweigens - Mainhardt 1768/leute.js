import { bin } from './daten.js';
import * as T from './lib/three.module.js';
// Menschen: Koerper und Gesichter aus Microsoft Rocketbox (MIT), Bewegungen aufgezeichnet, Kleidung fuer 1768 umgearbeitet.
const BASE=new URL('./leute/',import.meta.url).href,D2=new T.Matrix4(),tl=new T.TextureLoader();
const bytes=async(u,on)=>{const b=await bin(BASE+u);on&&on();return b};
const open=b=>{const n=new DataView(b).getUint32(0,true);return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]};
const KIND={'<i2':Int16Array,'<u2':Uint16Array,'|i1':Int8Array,'|u1':Uint8Array};
let MOVE=null,INFO=null,stoffMap,stoffNor;const cache={};
export const uniforms={wetter:{value:0}};
const tex=(u,srgb,wrap)=>new Promise((ok,no)=>tl.load(u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=true;ok(t)},undefined,no));
export async function grund(on){
  const b=await bytes('bewegung.bin',on),[H,o]=open(b);MOVE={...H,q:new Int16Array(b,o),o};INFO=await(await fetch(BASE+'leute.json')).json();
  [stoffMap,stoffNor]=await Promise.all([tex(new URL('./tex/',import.meta.url).href+'stoff.jpg',true,true),tex(new URL('./tex/',import.meta.url).href+'stoff_n.jpg',false,true)]);on&&on();return MOVE}
export const clip=n=>MOVE.clips[n];
function skeleton(g,eyes){const S=MOVE.skel[g],bones=S.map(s=>{const b=new T.Bone();b.name=s.n;b.position.fromArray(s.t);b.quaternion.fromArray(s.q);return b});
  S.forEach((s,i)=>{if(s.p>=0)bones[s.p].add(bones[i])});const inv=S.map((s,i)=>new T.Matrix4().fromArray(s.w));
  // Augen sitzen bei jedem Kopf anders
  const hi=S.findIndex(s=>s.n==='Head'),hw=inv[hi].clone(),hinv=hw.clone().invert();
  if(eyes)['LEye','REye'].forEach((n,k)=>{const i=S.findIndex(s=>s.n===n),p=new T.Vector3().fromArray(eyes[k]).multiplyScalar(100);inv[i].setPosition(p);const l=hinv.clone().multiply(inv[i]);l.decompose(bones[i].position,bones[i].quaternion,new T.Vector3())});
  const sc=new T.Matrix4().makeScale(100,100,100);return new T.Skeleton(bones,inv.map(m=>m.invert().multiply(sc)))}
// feines Gewebe / Hautporen als zweite Detailstufe
function detail(m,art){m.onBeforeCompile=s=>{s.uniforms.dMap={value:stoffMap};s.uniforms.dAmt={value:art==='kopf'?0:.55};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D dMap;uniform float dAmt;').replace('#include <map_fragment>',`#include <map_fragment>
  ${art==='kopf'?'float hautM=smoothstep(.10,.26,diffuseColor.r);':''}${art==='leib'?'float haut=smoothstep(1.25,1.6,diffuseColor.r/max(diffuseColor.b,.01))*smoothstep(.16,.3,diffuseColor.r);vec3 dd=texture2D(dMap,vMapUv*13.).rgb;diffuseColor.rgb*=mix(1.,.45+dd.g*1.35,dAmt*(1.-haut));':''}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  ${art==='kopf'?'reflectedLight.directDiffuse*=vec3(1.05,.985,.95);reflectedLight.directSpecular*=hautM;reflectedLight.indirectSpecular*=mix(.35,1.,hautM);':'{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse*=1.+fr*.55;}'}`)};m.customProgramCacheKey=()=>'p'+art;return m}
async function lade(name,on){if(cache[name])return cache[name];return cache[name]=(async()=>{const inf=INFO[name],b=await bytes(name+'.bin',on),[H,o]=open(b);
  const arr=a=>new KIND[a[2]](b,o+a[0],a[1]);
  const [lm,km,ln,kn,hm]=await Promise.all([tex(BASE+name+'_leib.jpg',true),tex(BASE+name+'_kopf.jpg',true),tex(BASE+'n_'+inf.n+'.jpg'),tex(BASE+'nk_'+name+'.jpg'),inf.haar?tex(BASE+name+'_haar.'+(inf.webp?'webp':'png'),true):null]);on&&on();
  const mat={leib:detail(new T.MeshStandardMaterial({map:lm,normalMap:ln,roughness:.88,side:T.DoubleSide,envMapIntensity:.9}),'leib'),
   kopf:detail(new T.MeshStandardMaterial({map:km,normalMap:kn,roughness:.58,envMapIntensity:.85}),'kopf'),
   haar:hm&&new T.MeshStandardMaterial({map:hm,alphaTest:.42,side:T.DoubleSide,roughness:.72}),
   stoff:detail(new T.MeshStandardMaterial({map:stoffMap,normalMap:stoffNor,normalScale:new T.Vector2(.7,.7),vertexColors:true,roughness:.92,side:T.DoubleSide}),'stoff')};
  const parts=H.teile.map(t=>{const g=new T.BufferGeometry(),p=arr(t.pos),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/10000;g.setAttribute('position',new T.BufferAttribute(P,3));
   g.setAttribute('normal',new T.BufferAttribute(arr(t.nor),3,true));const u=arr(t.uv),U=new Float32Array(u.length),us=t.art==='stoff'?4096/5:16384;for(let i=0;i<u.length;i++)U[i]=u[i]/us;g.setAttribute('uv',new T.BufferAttribute(U,2));
   g.setAttribute('skinIndex',new T.BufferAttribute(arr(t.ji),4));g.setAttribute('skinWeight',new T.BufferAttribute(arr(t.jw),4,true));g.setIndex(new T.BufferAttribute(arr(t.idx),1));
   if(t.col){const c=arr(t.col),C=new Float32Array(c.length);for(let i=0;i<c.length;i++)C[i]=Math.pow(c[i]/255,2.2)*(t.art==='stoff'?2.2:1);g.setAttribute('color',new T.BufferAttribute(C,3))}
   if(t.mo){g.morphTargetsRelative=true;const L=[];g.userData.mo=Object.keys(H.teile.find(x=>x.art==='kopf').mo);for(const k of g.userData.mo){const a=new Float32Array(p.length),m=t.mo[k];if(m){const ix=arr(m[0]),v=arr(m[1]);for(let i=0;i<ix.length;i++)for(let j=0;j<3;j++)a[ix[i]*3+j]=v[i*3+j]/200000}const at=new T.BufferAttribute(a,3);at.name=k;L.push(at)}g.morphAttributes.position=L}
   g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.5);return{g,m:mat[t.art],art:t.art}});return{H,parts}})()}
const qa=new T.Quaternion(),qb=new T.Quaternion(),qF=new T.Quaternion(),qD=new T.Quaternion(),qP=new T.Quaternion(),qW=new T.Quaternion(),pA=new T.Vector3(),pB=new T.Vector3(),pC=new T.Vector3(),pT=new T.Vector3(),vA=new T.Vector3(),vB=new T.Vector3(),ax=new T.Vector3();
/* Huete stecken im Stoffnetz der Vorlagen: alles, was am Kopfknochen haengt */
const KOPFB=()=>MOVE.skel.m.findIndex(b=>b.name==='Head'||b.n==='Head');
function hutTeil(g,nur){const k=nur?'nurHut':'ohneHut';if(g.userData[k])return g.userData[k];const J=g.attributes.skinIndex,I=g.index,b=KOPFB(),L=[];for(let i=0;i<I.count;i+=3)if((J.getX(I.getX(i))===b)===nur)L.push(I.getX(i),I.getX(i+1),I.getX(i+2));const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(L);q.boundingSphere=g.boundingSphere;q.userData.basis=g;return g.userData[k]=q}
/* Haar an einen fremden Kopf anlegen: Punkte unter der Kopfhaut nach aussen, unter dem Hut anliegend */
function haarForm(g,kopf,hut,fremd){if(!hut&&!fremd)return g;const p=g.attributes.position,P=p.array.slice(),K=kopf.attributes.position,M=new T.Vector3(0,1.705,.012),n=24,m=16,R=new Float32Array(n*m),zel=(x,y,z,l)=>[((Math.atan2(z,x)/6.28318+1)%1)*n,Math.min(m-1,Math.max(0,(Math.asin(Math.max(-1,Math.min(1,y/l)))/3.14159+.5)*m))];
  for(let i=0;i<K.count;i++){const x=K.getX(i)-M.x,y=K.getY(i)-M.y,z=K.getZ(i)-M.z,l=Math.hypot(x,y,z);if(l<1e-4||l>.2)continue;const[a,b]=zel(x,y,z,l),c=(b|0)*n+(a|0)%n;R[c]=Math.max(R[c],l)}
  for(let q=0;q<3;q++)for(let c=0;c<R.length;c++)if(!R[c]){const a=c%n,b=c/n|0;let s=0,k=0;for(const[e,f]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=R[Math.max(0,Math.min(m-1,b+f))*n+(a+e+n)%n];if(v){s+=v;k++}}if(k)R[c]=s/k}
  let hy=9,hr=0;if(hut){const H=hut.attributes.position,I=hut.index;let lo=9;for(let i=0;i<I.count;i++)lo=Math.min(lo,H.getY(I.getX(i)));hy=lo+.012;hr=.088}
  for(let i=0;i<p.count;i++){let x=P[i*3]-M.x,y=P[i*3+1]-M.y,z=P[i*3+2]-M.z;const l=Math.hypot(x,y,z);if(fremd&&l>1e-4&&y>-.06){const[a,b]=zel(x,y,z,l),r=R[(b|0)*n+(a|0)%n]+.0055;if(l<r){const k=r/l;x*=k;y*=k;z*=k}}if(hut&&y+M.y>hy){const q=Math.hypot(x,z),w=Math.min(1,(y+M.y-hy)/.02);if(q>hr){const k=1+(hr/q-1)*w;x*=k;z*=k}if(y+M.y>hy+.055)y=hy+.055-M.y}P[i*3]=x+M.x;P[i*3+1]=y+M.y;P[i*3+2]=z+M.z}
  const q=g.clone();q.setAttribute('position',new T.BufferAttribute(P,3));q.userData={...g.userData};q.boundingSphere=g.boundingSphere;return q}
export class Mensch{
  /** o.haar: Haarnetz einer anderen Figur, '' = keins; o.hut: Hut einer anderen Figur, '' = keiner; ohne o bleibt alles wie in der Vorlage */
  static async neu(name,on,kopf,o){const m=new Mensch();m.name=name;let d=await lade(name,on);if(kopf&&kopf!==name){const k=await lade(kopf,on);d={H:{...d.H,augen:k.H.augen},parts:[...d.parts.filter(p=>p.art!=='kopf'&&p.art!=='haar'),...k.parts.filter(p=>p.art==='kopf'||p.art==='haar')]}}if(o){const P=d.parts,T_=P.filter(p=>p.art==='leib'||p.art==='kopf').map(p=>({...p})),st=P.find(p=>p.art==='stoff');if(st)T_.push({...st,g:hutTeil(st.g,false)});const hq=o.haar===undefined?P.find(p=>p.art==='haar'):o.haar?(await lade(o.haar,on)).parts.find(p=>p.art==='haar'):null;let hut=null;if(o.hut){hut=(await lade(o.hut,on)).parts.find(p=>p.art==='stoff');T_.push({...hut,g:hutTeil(hut.g,true),art:'hut'})}if(hq)T_.push({...hq,g:haarForm(hq.g,T_.find(p=>p.art==="kopf").g,hut&&hutTeil(hut.g,true),o.haar!==undefined&&!o.eigen)});d={H:d.H,parts:T_}}m.kopfVon=kopf||name;m.g=d.H.mann?'m':'f';m.obj=new T.Group();m.skel=skeleton(m.g,d.H.augen);const inner=new T.Group();inner.scale.set(.01*(d.H.breit||1),.01,.01*(d.H.breit||1));inner.add(m.skel.bones[0]);m.obj.add(inner);m.inner=inner;m.meshes=[];
    for(const p of d.parts){const s=new T.SkinnedMesh(p.g,p.m);s.bind(m.skel,new T.Matrix4());s.castShadow=true;s.receiveShadow=true;s.frustumCulled=false;s.userData.teil=p.art;m.obj.add(s);m.meshes.push(s);if(p.g.morphAttributes.position){s.morphTargetInfluences=p.g.userData.mo.map(()=>0);s.userData.mo=p.g.userData.mo}}
    m.B=MOVE.B.map(n=>m.skel.bones.findIndex(b=>b.name===n));m.bone=n=>m.skel.bones.find(b=>b.name===n);m.head=m.bone('Head');m.neck=m.bone('Neck');m.eyes=[m.bone('LEye'),m.bone('REye')];m.eyeR=m.eyes.map(e=>e.quaternion.clone());
    m.layers=[];m.face={};m.faceT={};m.blinkT=1+Math.random()*3;m.look=new T.Vector2();m.lookT=new T.Vector2();m.sak=new T.Vector2();m.sakT=0;m.talk=0;m.nb=m.B.length;m.Q=new Float32Array(m.nb*4);m.R=new Float32Array(3);m.ov={};return m}
  /** Teilhaltung ueber die Bewegung legen, z. B. Laterne im linken Arm */
  halte(n,clip,arm,an,neu){if(neu){const w=this.ov[n]?this.ov[n].w:0;delete this.ov[n];this.halte(n,clip,arm,true);this.ov[n].w=w;this.ov[n].t=0;return}const v=this.ov[n];if(!v){if(an)this.ov[n]={clip,re:arm==='L'?/^L_(Upper|Fore|Hand|Finger)/:arm==='R'?/^R_(Upper|Fore|Hand|Finger)/:/^[LR]_(Upper|Fore|Hand|Finger)/,w:0,z:1};return}v.z=an?1:0;if(an)v.clip=clip}
  /** Bewegung wechseln, mit weicher Ueberblendung */
  spiel(n,o={}){const c=MOVE.clips[n];if(!c)throw Error('Bewegung '+n);const cur=this.layers[this.layers.length-1];if(cur&&cur.n===n&&!o.neu){if(o.v!==undefined)cur.v=o.v;return cur}
    const l={n,c,t:o.t??(c.loop&&!o.phase0?Math.random()*c.T:0),v:o.v??1,w:cur?0:1,f:o.blend??.35,end:o.ende,yaw0:0,done:false};
    if(cur&&cur.c.v&&c.v)l.t=cur.t/cur.c.T*c.T;this.layers.push(l);if(this.layers.length>3)this.layers.shift();return l}
  jetzt(){const l=this.layers[this.layers.length-1];return l&&l.n}
  sample(c,t,Q,R){const F=MOVE.fps,n=c.n,x=Math.min(t*F,n-1.0001),i=Math.max(0,x|0),k=x-i,o=c.o/2,a=o+i*this.nb*4,b=a+this.nb*4,q=MOVE.q;for(let j=0;j<this.nb*4;j++)Q[j]=(q[a+j]*(1-k)+q[b+j]*k)/32767;const r=c.r/2+i*3;for(let j=0;j<3;j++)R[j]=(q[r+j]*(1-k)+q[r+3+j]*k)/100}
  update(dt){const L=this.layers;let dyaw=0;for(let i=0;i<L.length;i++){const l=L[i],top=i===L.length-1;if(top)l.w=Math.min(1,l.w+dt/l.f);const t0=l.t;l.t+=dt*l.v;if(l.c.loop){l.t%=l.c.T;if(l.t<0)l.t+=l.c.T}else if(l.t>=l.c.T-1e-3){l.t=l.c.T-1e-3;if(!l.done){l.done=true;l.end&&l.end()}}
      if(l.c.yaw&&top){const f=x=>{const k=x*MOVE.fps,a=Math.min(k|0,l.c.n-2);return l.c.yaw[a]+(l.c.yaw[a+1]-l.c.yaw[a])*(k-a)};dyaw+=f(Math.min(l.t,l.c.T-.001))-f(Math.min(t0,l.c.T-.001))}}
    if(L.length>1&&L[L.length-1].w>=1)L.splice(0,L.length-1);
    const Q=this.Q,R=this.R,q=Mensch.q||(Mensch.q=new Float32Array(300)),r=Mensch.r||(Mensch.r=new Float32Array(3));let first=true;
    for(const l of L){if(first){this.sample(l.c,l.t,Q,R);first=false;continue}this.sample(l.c,l.t,q,r);const w=l.w*l.w*(3-2*l.w);for(let j=0;j<this.nb*4;j+=4){const s=Q[j]*q[j]+Q[j+1]*q[j+1]+Q[j+2]*q[j+2]+Q[j+3]*q[j+3]<0?-1:1;for(let k=0;k<4;k++)Q[j+k]=Q[j+k]*(1-w)+q[j+k]*s*w}for(let j=0;j<3;j++)R[j]+=(r[j]-R[j])*w}
    for(const k in this.ov){const v=this.ov[k];v.w+=(v.z-v.w)*Math.min(1,dt*7);if(v.w<.01)continue;const c=MOVE.clips[v.clip];v.t=((v.t||0)+dt)%c.T;this.sample(c,v.t,q,r);const wt=Math.min(1,v.w*1.02);for(let j=0;j<this.nb;j++){if(!v.re.test(MOVE.B[j]))continue;const o=j*4,s=Q[o]*q[o]+Q[o+1]*q[o+1]+Q[o+2]*q[o+2]+Q[o+3]*q[o+3]<0?-1:1;for(let k=0;k<4;k++)Q[o+k]=Q[o+k]*(1-wt)+q[o+k]*s*wt}}
    const b=this.skel.bones;for(let j=0;j<this.nb;j++){const o=j*4;b[this.B[j]].quaternion.set(Q[o],Q[o+1],Q[o+2],Q[o+3]).normalize()}b[0].position.set(R[0],R[1],R[2]);
    this.gesicht(dt);return dyaw}
  gesicht(dt){ // Blinzeln, Augenspruenge, Blickkontakt, Mund beim Reden
    this.blinkT-=dt;if(this.blinkT<-.16)this.blinkT=Math.random()<.15?.12:1.6+Math.random()*4;const bl=this.blinkT<0?Math.sin(Math.min(1,-this.blinkT/.16)*Math.PI):0;
    this.sakT-=dt;if(this.sakT<0){this.sakT=.4+Math.random()*2.2;this.sak.set((Math.random()-.5)*.14,(Math.random()-.5)*.07)}
    const k=1-Math.exp(-dt*5);this.look.x+=(this.lookT.x-this.look.x)*k;this.look.y+=(this.lookT.y-this.look.y)*k;
    const X=this.look.x,Y=this.look.y;if(Math.abs(X)+Math.abs(Y)>.002){for(const[bn,f]of[[this.neck,.35],[this.head,.45]]){this.welt(bn,X*f,Y*f)}}
    const ex=T.MathUtils.clamp(X*.35+this.sak.x,-.45,.45),ey=T.MathUtils.clamp(Y*.3+this.sak.y,-.25,.25);
    this.eyes.forEach((e,i)=>{e.quaternion.copy(this.eyeR[i]);this.eyeRot=this.eyeRot||this.augAchsen();qa.setFromAxisAngle(this.eyeRot[i][0],ex);qb.setFromAxisAngle(this.eyeRot[i][1],ey);e.quaternion.multiply(qa).multiply(qb)});
    const f=this.faceT;let v={};if(this.mund){v={...this.mund};this.mt=(this.mt||0)+dt;v.browUp=Math.max(0,Math.sin(this.mt*1.7)*.3)}else if(this.talk>0){this.mt=(this.mt||0)+dt;const t=this.mt;if(!this.vis||t>this.vis.e){const L=['aa','EE','OO','PP','FF','aa','EE'],p=Math.random()<.12;this.vis={k:p?null:L[Math.random()*L.length|0],a:.35+Math.random()*.5,e:t+(p?.16:.07+Math.random()*.09)}}if(this.vis.k){v[this.vis.k]=this.vis.a*this.talk;if(this.vis.k==='aa')v.jaw=.12*this.talk}v.browUp=Math.max(0,Math.sin(t*1.7)*.3)}
    const km=1-Math.exp(-dt*(this.mund?26:16));for(const m of this.meshes){const n=m.userData.mo;if(!n)continue;n.forEach((s,i)=>{let g=(f[s]||0)+(v[s]||0);if(s==='blink'){m.morphTargetInfluences[i]=Math.min(1,bl+(f.blink||0));return}m.morphTargetInfluences[i]+=(g-m.morphTargetInfluences[i])*km})}}
  augAchsen(){return this.eyes.map(e=>{const w=MOVE.skel[this.g].find(s=>s.n===e.name).w,m=new T.Matrix4().fromArray(w),i=new T.Matrix3().setFromMatrix4(m).transpose();return[new T.Vector3(0,1,0).applyMatrix3(i).normalize(),new T.Vector3(1,0,0).applyMatrix3(i).normalize()]})}
  welt(b,yaw,pit){ // Drehung um Koerperachsen (y hoch, x rechts) auf lokalen Knochen umrechnen
    let p=b.parent;const pq=qa.identity().clone();const ch=[];while(p&&p.isBone){ch.unshift(p);p=p.parent}for(const c of ch)pq.multiply(c.quaternion);const e=new T.Quaternion().setFromEuler(new T.Euler(pit,yaw,0,'YXZ'));b.quaternion.premultiply(pq.clone().invert().multiply(e).multiply(pq))}
  /** Scheitelhoehe im Stehen, einmal am Netz gemessen (Meter, ohne Groessenregler) */
  scheitel(){if(!this.sch){this.obj.updateMatrixWorld(true);let y=0;const v=new T.Vector3();for(const m of this.meshes){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=3){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);if(v.y>y)y=v.y}}const h=this.head.getWorldPosition(Mensch.pv).y;this.sch=(y-h)/this.inner.scale.y*.01;this.kopfB=(h-this.obj.position.y)/this.inner.scale.y*.01}return(this.kopfB+this.sch)*this.inner.scale.y*100}
  /** Ducken im Gehen: Knie, Ruecken und Nacken geben nach, w 0..1 */
  duck(w){const g=(n,x)=>{const b=this.bone(n);if(b)this.welt(b,0,x*w)};for(const s of['L','R']){g(s+'_Thigh',-.36);g(s+'_Calf',.72);g(s+'_Foot',-.36)}this.skel.bones[0].position.y-=5.6*w;g('Spine',.20);g('Spine1',.18);g('Spine2',.10);g('Neck',.10);g('Head',-.16)}
  /** Fuesse auf unebenen Boden setzen: Hoehe je Fuss gegen die Mitte, Becken sinkt so weit, dass der tiefere Fuss hinreicht.
      hoch(x,z) liefert die Bodenhoehe gegen den Standpunkt. Danach stimmen die Weltmatrizen. */
  fuesse(hoch,dt,w=1){const F=this.fk=this.fk||['L','R'].map(s=>({a:this.bone(s+'_Thigh'),b:this.bone(s+'_Calf'),c:this.bone(s+'_Foot'),d:0}));let tief=0;const k=1-Math.exp(-dt*14);for(const f of F){f.c.getWorldPosition(pA);const z=Math.max(-.22,Math.min(.22,hoch(pA.x,pA.z)))*w;f.d+=(z-f.d)*k;tief=Math.min(tief,f.d)}
    this.bk0=(this.bk0||0)+(tief-(this.bk0||0))*k;if(Math.abs(this.bk0)>.001||F.some(f=>Math.abs(f.d)>.003)){this.obj.position.y+=this.bk0;this.obj.updateMatrixWorld(true);for(const f of F){const h=f.d-this.bk0;if(Math.abs(h)<.003)continue;f.a.getWorldPosition(pA);f.b.getWorldPosition(pB);f.c.getWorldPosition(pC);pT.copy(pC);pT.y+=h;f.c.getWorldQuaternion(qF);const l1=pA.distanceTo(pB),l2=pB.distanceTo(pC),L=Math.min(pA.distanceTo(pT),(l1+l2)*.9995),c0=pA.distanceTo(pC),wi=l=>Math.acos(Math.max(-1,Math.min(1,(l1*l1+l2*l2-l*l)/(2*l1*l2))));
      /* Knie: Achse aus Ober- und Unterschenkel, bei gestrecktem Bein quer zum Koerper */
      vA.subVectors(pB,pA);vB.subVectors(pC,pB);ax.crossVectors(vA,vB);if(ax.lengthSq()<1e-5)ax.set(1,0,0).applyQuaternion(this.obj.quaternion);ax.normalize();this.drehWelt(f.b,ax,wi(c0)-wi(L));f.b.updateWorldMatrix(false,true);f.c.getWorldPosition(pC);vA.subVectors(pC,pA).normalize();vB.subVectors(pT,pA).normalize();qD.setFromUnitVectors(vA,vB);this.drehWelt(f.a,qD);f.a.updateWorldMatrix(false,true);
      f.c.parent.getWorldQuaternion(qP).invert();f.c.quaternion.copy(qP.multiply(qF));f.c.updateWorldMatrix(false,true)}}return this.bk0}
  drehWelt(b,q,w){if(w!==undefined)q=qD.setFromAxisAngle(q,w);b.parent.getWorldQuaternion(qP);b.getWorldQuaternion(qW);qW.premultiply(q);b.quaternion.copy(qP.invert().multiply(qW))}
  palm(s,v){this.pb=this.pb||{L:[this.bone('L_Hand'),this.bone('L_Finger2')],R:[this.bone('R_Hand'),this.bone('R_Finger2')]};const[a,b]=this.pb[s];a.getWorldPosition(v);b.getWorldPosition(Mensch.pv);return v.lerp(Mensch.pv,.85)}
  kopfHoehe(){return this.head.getWorldPosition(Mensch.pv).y+.09}
}

Mensch.pv=new T.Vector3();
