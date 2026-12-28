// Spielkamera in den Räumen
const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:560});const{p,errs,shot}=t;const E=(f,a)=>p.evaluate(f,a);
await E(()=>{const G=GAME;G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;G.S.min=690;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.05,drift:0});window.sim=(s,d=.05)=>{for(let i=0;i<s/d;i++)G.sim(d)}});
const L=JSON.parse(process.argv[2]);for(const [n,id,x,z,y,yaw,min] of L){await E(([id,x,z,y,yaw,min])=>{const G=GAME,P=G.P,o=WORLD.LAND.MH.find(q=>q.id===id);if(min)G.S.min=min;const X=o.x+x*o.c+z*o.s,Z=o.z-x*o.s+z*o.c;G.B.land(X,Z,true);P.x=X;P.z=Z;P.y=o.Y+y;P.jy=0;P.yaw=o.rot+yaw;G.cam.yaw=o.rot+yaw;G.cam.pitch=.14;G.cam.snap=true;sim(.3)},[id,x,z,y,yaw,min]);await p.waitForTimeout(3000);
await E(yaw=>{sim(2);for(let i=0;i<4;i++)GAME.step(.033)});await shot('mi_'+n)}
console.log(errs.join('\n')||'keine Fehler');await t.done()})()
