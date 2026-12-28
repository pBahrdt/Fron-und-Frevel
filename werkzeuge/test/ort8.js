const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:440});const{p,errs,shot}=t,E=(f,a)=>p.evaluate(f,a);
await E(()=>{GAME.begin();GAME.fresh();GAME.pause(true)});await p.waitForFunction(()=>GAME.WILD,null,{timeout:60000});
const v=async(n,x,z,ax,az,pit=.05)=>{await E(([x,z,ax,az,pit])=>{const G=GAME;G.S.min=660;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.05,drift:0});G.B.land(x,z,true);G.P.x=x;G.P.z=z;G.P.y=WORLD.F(x,z);G.P.yaw=G.cam.yaw=Math.atan2(ax-x,az-z);G.cam.pitch=pit;G.cam.snap=true;G.sim(.1)},[x,z,ax,az,pit]);await p.waitForTimeout(5500);await E(()=>{for(let i=0;i<5;i++)GAME.step(.03)});await shot(n)};
await v('o1',589,-498,590,-520,-.05);await v('o2',592,-545,590,-520,-.05);await v('o3',604,-530,588,-518);
console.log(errs,await E(()=>[[583,-556],[591,-556],[572,-548],[584,-486],[592,-507],[600,-556]].map(q=>q+':'+GAME.WILD.platz(...q,.6)).join(' ')));await t.done()})()
