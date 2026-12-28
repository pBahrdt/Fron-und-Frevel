const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:560});const{p,errs,shot}=t;const E=(f,a)=>p.evaluate(f,a);
await E(()=>{const G=GAME;G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;G.S.min=690;window.sim=(s,d=.05)=>{for(let i=0;i<s/d;i++)G.sim(d)};const P=G.P;G.B.land(42,-703,true);P.x=42.7;P.z=-704.6;P.y=WORLD.LAND.WUEST.Y+2.67;P.jy=0;P.yaw=G.cam.yaw=0;G.cam.snap=true;G.placeNpcs(true);sim(.5);G.step(.033)});await p.waitForTimeout(6000);
for(const[i,y]of[[1,0],[2,.9],[3,-.9]]){await E(y=>{GAME.P.yaw=GAME.cam.yaw=y;GAME.cam.snap=true;sim(.3);for(let i=0;i<4;i++)GAME.step(.033)},y);await shot('pr_'+i)}
await E(()=>{const G=GAME,P=G.P,o=WORLD.LAND.MH.find(q=>q.id==='sch1');G.B.land(o.x,o.z,true);P.x=o.x;P.z=o.z;P.y=o.Y+.12;P.jy=0;G.cam.snap=true;sim(1);G.step(.033)});await p.waitForTimeout(5000);
await E(()=>{sim(1);for(let i=0;i<5;i++)GAME.step(.033)});await shot('pr_4');console.log(errs.join()||'keine Fehler');await t.done()})()
