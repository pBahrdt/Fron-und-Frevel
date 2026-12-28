const S=require('./shot2.js');(async()=>{const t=await S({width:960,height:540});const{p,errs}=t,E=(f,a)=>p.evaluate(f,a),ok=(n,v)=>console.log((v?'ok   ':'FEHL ')+n);await p.waitForFunction(()=>GAME.SZ&&GAME.LEB&&GAME.FROHN&&GAME.B.tiere.length>3,null,{timeout:180000});
await E(async()=>{window.SZECHT=1;const G=GAME;G.begin();G.fresh();G.pause(true);await G.B.NA.lade();G.P.x=-38;G.P.z=8;G.S.min=840;for(let i=0;i<4;i++)G.step(.05)});
ok('Natur aktiv',await E(()=>GAME.B.NA.aktiv()));
const b=await E(()=>{const N=GAME.B.NA;return [Object.keys(N.beeren),N.zahl]});console.log(JSON.stringify(b));
// Hagebutten pflücken
if(b[0].length){const k=+b[0][0];await E(k=>{const G=GAME,f=WORLD.funde.beere[k];G.P.x=f[0]+1.3;G.P.z=f[1];G.P.yaw=-1.57;G.kamFest=null;for(let i=0;i<4;i++)G.sim(.1);window.T0=document.getElementById('act')?.textContent},k);await E(()=>{let f=null;GAME.LEB.ziele((x,z,r,t,do_)=>{if(/Hagebutten/.test(t))f=do_});f()});await E(()=>{for(let i=0;i<60;i++)GAME.sim(.1);GAME.step(.05)});ok('Hagebutten weg',await E(k=>GAME.B.NA.beeren[k].visible===false,k));}
await E(()=>{const G=GAME;G.P.x=-38.4;G.P.z=6.5;let f=[];G.LEB.ziele((x,z,r,t)=>f.push(t));window.ZL=f});ok('Am Feuer nutzbar',await E(()=>ZL.includes('Am Feuer')));
// Baum im Abschnitt fällen
const i=await E(()=>WORLD.trees.findIndex((t,i)=>GAME.B.BT[i].scan&&t.sp&&Math.hypot(t.x+40,t.z-4)<12));console.log('Baum',i);
await E(i=>{const g=GAME.B.baumLos(i);window.G0=g;g.rotation.order='YXZ';g.rotation.x=1.2;const t=WORLD.trees[i];GAME.kamFest=[[t.x+5,WORLD.H(t.x,t.z)+2,t.z+5],[t.x,WORLD.H(t.x,t.z)+1,t.z]];for(let k=0;k<3;k++)GAME.step(.05)},i);await p.waitForTimeout(500);await p.screenshot({path:'gfx/n_faell.png'});
ok('Stamm als Einzelstück',await E(()=>G0.children.length===2&&G0.children[1].children.length===2));
for(const[n,j]of[['winter',{laub:'kahl',schnee:.9,gruen:0}],['sommer',{laub:'gruen',schnee:0,gruen:1}]]){await E(([j])=>{const G=GAME,H=WORLD.F;G.S.min=780;G.S.tage=j.schnee?90:250;G.B.jahr(j);G.wetter({wolken:.35,regen:0,nass:0,trueb:.05,dunst:.25,drift:0});G.kamFest=[[-34.2,H(-34.2,11.6)+1.75,11.6],[-41,H(-41,3)+1.1,3]];for(let i=0;i<4;i++)G.step(.05);G.B.jahr(j);for(let i=0;i<6;i++)G.step(.05)},[j]);await p.waitForTimeout(1500);await E(()=>GAME.step(.016));await p.screenshot({path:`gfx/n_${n}.png`})}
console.log(errs);await t.done()})()
