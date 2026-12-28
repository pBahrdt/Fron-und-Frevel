const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:420});const{p,shot}=t,E=(f,a)=>p.evaluate(f,a);
await E(()=>{GAME.begin();GAME.fresh();GAME.pause(true)});await p.waitForFunction(()=>GAME.WILD,null,{timeout:60000});
console.log(await E(()=>{const G=GAME,W=WORLD,o=[];const at=(x,z)=>{G.B.land(x,z,true);G.P.x=x;G.P.z=z;for(let i=0;i<3;i++)G.sim(.1)};
at(590,-500);for(const x of [560,575,590,605,620])o.push(x+': '+[-430,-450,-470,-490,-510,-530,-550,-570].map(z=>W.H(x,z).toFixed(1)+(G.WILD.platz(x,z,.8)?'':'x')).join(' '));
at(-33,56);o.push('daheim '+W.boxes.filter(b=>Math.hypot(b.x+33,b.z-56)<22).map(b=>[b.x,b.z,b.w,b.d,Math.atan2(b.s,b.c),b.h].map(v=>+v.toFixed(1)).join('/')).join('  '));o.push(JSON.stringify(W.doors.filter(d=>Math.hypot(d.x+33,d.z-56)<15).map(d=>[d.id,d.x,d.z])));o.push(JSON.stringify(W.PLACES));return o.join('\n')}));
const v=async(n,x,z,yaw)=>{await E(([x,z,yaw])=>{const G=GAME;G.S.min=660;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.05,drift:0});G.B.land(x,z,true);G.P.x=x;G.P.z=z;G.P.y=WORLD.F(x,z);G.P.yaw=G.cam.yaw=yaw;G.cam.snap=true;G.sim(.1)},[x,z,yaw]);await p.waitForTimeout(5000);await E(()=>{for(let i=0;i<5;i++)GAME.step(.03)});await shot(n)};
await v('o1',590,-480,3.14);await v('o2',574,-430,3.0);await v('o3',-25,62,-2.2);await v('o4',-40,50,.9);await t.done()})()
