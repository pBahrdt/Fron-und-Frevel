const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:560});const{p}=t;
console.log(JSON.stringify(await p.evaluate(()=>{const W=WORLD,LD=W.LAND,K=[];GAME.begin();GAME.fresh();GAME.pause(true);for(const c of[[-140,-320],[-40,-320],[0,-300],[40,-270],[80,-300]])GAME.B.land(c[0],c[1],true);const T=[];for(const kt of GAME.B.KT.values())for(const o of kt.baum)T.push([o.x,o.z]);
for(let x=-125;x<=110;x+=4)for(let z=-370;z<=-215;z+=4){if(LD.gutBei(x,z,10))continue;const R=6;let mi=1e9,ma=-1e9,bad=0,pd=99;for(let a=-R;a<=R;a+=1.5)for(let b=-R;b<=R;b+=1.5){const h=W.H(x+a,z+b);mi=Math.min(mi,h);ma=Math.max(ma,h);const q={x:x+a,z:z+b};W.collide(q,.4);if(Math.hypot(q.x-x-a,q.z-z-b)>.02)bad++;const g=GAME.K?0:0;}
const w=LD.kx?0:0;const px=GAME.B.boden(x,z);const tr=T.filter(t=>Math.abs(t[0]-x)<R+1&&Math.abs(t[1]-z)<R+1).length;let weg=99;for(let a=0;a<24;a++)for(let r=0;r<20;r+=2){const g=GAME.B.boden(x+Math.cos(a/24*6.283)*r,z+Math.sin(a/24*6.283)*r);if(g[0]>70){weg=Math.min(weg,r)}}
K.push([x,z,+(ma-mi).toFixed(2),bad,tr,weg])}
return K.filter(k=>k[3]==0&&k[4]==0&&k[2]<1.6&&k[5]>7&&k[5]<16).sort((a,b)=>a[2]-b[2]).slice(0,40).map(k=>k.join('/'))})));await t.done()})()
