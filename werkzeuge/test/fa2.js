// Fällen mit echtem Netzschnitt: Bilder
const S=require('./shot2.js');(async()=>{const t=await S({width:760,height:760},false);const{p,errs}=t,E=(f,a)=>p.evaluate(f,a);await p.waitForFunction(()=>GAME.SZ&&GAME.LEB&&GAME.FROHN&&GAME.B.tiere.length>3,null,{timeout:180000});
await E(async()=>{window.SZECHT=1;const G=GAME;G.begin();G.fresh();G.pause(true);await G.B.NA.lade();G.S.min=840;G.LEB.gib('axt',1,true);G.HAND.nimm('axt',true);G.B.land(-40,4,true);G.P.x=-38;G.P.z=8;for(let i=0;i<3;i++)G.step(.05);document.getElementById('hud').style.display='none'});
let nr=0;for(const art of ['fichte','buche']){const q=await E(art=>{const G=GAME,W=WORLD;const i=W.trees.findIndex((t,i)=>{const o=G.B.BT[i];return !o.weg&&(art==='fichte'?o.scan&&t.sp:!t.sp)&&Math.hypot(t.x+40,t.z-4)<(art==='fichte'?9:60)});const t=W.trees[i];window.I_=i;G.P.x=t.x+1.1;G.P.z=t.z+.9;G.P.yaw=Math.atan2(t.x-G.P.x,t.z-G.P.z);G.P.y=W.F(G.P.x,G.P.z);for(let k=0;k<3;k++)G.step(.05);const f=G.LEB.hacken?G.LEB.hacken():0;const ax=Math.atan2(t.x-G.P.x,t.z-G.P.z);window.KA=[ax,t];return i},art);
const cam=async(w,d,h,z=.6)=>E(([w,d,h,z])=>{const[a,t]=KA;const x=t.x-Math.sin(a+w)*d,zz=t.z-Math.cos(a+w)*d;GAME.kamFest=[[x,WORLD.F(x,zz)+h,zz],[t.x,t.y+z,t.z]];GAME.step(.001)},[w,d,h,z]);
const bild=async n=>{await p.waitForTimeout(300);await E(()=>GAME.step(.001));await p.screenshot({path:`gfx/fa_${art}_${n}.png`})};
await E(()=>{for(let i=0;i<48;i++)GAME.sim(.1)});await cam(-1.0,1.9,1.2);await bild('kerbe1');
await E(()=>{for(let i=0;i<34;i++)GAME.sim(.1)});await cam(-1.0,1.9,1.2);await bild('kerbe2');
for(let k=0;k<200&&await E(()=>!GAME.B.BT[I_].weg||!GAME.LEB.lose||GAME.LEB.tat);k++)await E(()=>GAME.sim(.1));console.log(art,q,'Taten fertig');await E(()=>{for(let i=0;i<9;i++)GAME.sim(.1)});await cam(-1.3,5,2,2);await bild('fall');
await E(()=>{for(let i=0;i<40;i++)GAME.sim(.1)});await cam(-.8,2.2,1.7,.5);await bild('stumpf');await cam(-1.4,5.5,2.4,.4);await bild('liegt')}
console.log(errs);await t.done()})()
