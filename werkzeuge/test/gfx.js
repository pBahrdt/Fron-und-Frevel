// Bilder aus festen Kameras: node gfx.js praefix [liste] [touch]
const S=require('./shot2.js');(async()=>{const pre=process.argv[2],nur=process.argv[3]&&process.argv[3]!=='-'?process.argv[3].split(','):null,tch=process.argv[4]==='t';const t=await S(tch?{width:420,height:760}:{width:960,height:540},tch);const{p,errs}=t,E=(f,a)=>p.evaluate(f,a),fs=require('fs');await p.waitForFunction(()=>GAME.SZ&&GAME.LEB&&GAME.FROHN&&GAME.B.tiere.length>3,null,{timeout:180000});
await E(()=>{window.SZECHT=1;const G=GAME;G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;document.getElementById('hud').style.display='none';document.getElementById('toasts').style.display='none';window.frei_=null;const c=G.cam;});
const C={ // Name:[Minute, Wetter, Auge, Ziel, Jakob(x,z,yaw,act)]
uebersicht:[960,.35,[-34.2,1.75,11.6],[-41,1.1,3],[-38.2,7.2,-2.6]],
boden:[840,.3,[-38.4,1.15,8.3],[-40.2,.05,6.6],[-46,3,0]],
stamm:[900,.3,[-37.9,1.6,3.4],[-44.2,1.5,4.3],[-46,-3,0]],
figur:[930,.35,[-37.1,1.55,8.6],[-38.3,1.02,7.1],[-38.4,7.0,.6]],
nacht:[1290,.25,[-36.2,1.55,8.6],[-39.8,.75,5.0],[-41.2,7.3,2.2]],
morgen:[455,.3,[-44.5,1.7,10.5],[-34,2.2,-1],[-40.4,8.0,.8]],
nahfigur:[930,.35,[-37.75,1.5,8.05],[-38.35,1.28,7.1],[-38.4,7.0,.6]],
nahfeuer:[1230,.25,[-38.35,.75,6.9],[-39.5,.32,5.4],[-41.6,4.3,1.2]],
nahboden:[760,.3,[-42.2,.85,2.2],[-43.7,.05,1.0],[-46,3,0]],
regen:[780,.95,[-35.6,1.7,9.4],[-41.5,.9,3.4],[-38.0,6.6,-2.4]]};
for(const n of Object.keys(C)){if(nur&&!nur.includes(n))continue;await E(async([n,q])=>{const G=GAME,[m,w,e,a,j]=q,H=WORLD.F,nass=n==='regen';G.S.min=m;G.wetter({wolken:w,regen:nass?.7:0,nass:nass?1:0,trueb:nass?.8:.05,dunst:n==='morgen'?.75:.25,drift:0});G.P.x=j[0];G.P.z=j[1];G.P.y=H(j[0],j[1]);G.P.yaw=j[2];G.P.sp=0;window.KAM=[[e[0],H(e[0],e[2])+e[1],e[2]],[a[0],H(a[0],a[2])+a[1],a[2]]];G.kamFest=window.KAM;if(G.B.NA)await G.B.NA.lade();G.B.land(j[0],j[1],true);for(let i=0;i<3;i++)G.step(.05)},[n,C[n]]);
await p.waitForTimeout(n===Object.keys(C)[0]||nur?9000:3500);await E(()=>{const G=GAME;const n=GAME.zg||9;for(let i=0;i<n;i++)G.step(.06)});await p.waitForTimeout(400);await E(()=>GAME.step(.016));await p.screenshot({path:`/home/claude/test/gfx/${pre}_${n}.png`,timeout:120000});console.log(n,await E(()=>JSON.stringify(GAME.info())))}
console.log(errs);await t.done()})()
