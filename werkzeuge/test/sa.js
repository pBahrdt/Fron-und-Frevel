const S=require('./shot2.js');(async()=>{const h=process.argv[3]!=='q',t=await S(h?{width:412,height:860}:{width:960,height:560},h);const{p,errs,shot}=t;const E=(f,a)=>p.evaluate(f,a),was=process.argv[2],n=h?'':'q';
await E(()=>{const G=GAME;G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;G.S.min=600;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.08,drift:0});window.st=(n,d=.04)=>{for(let i=0;i<n;i++)G.step(d)};const P=G.P;P.x=524;P.z=-313;G.B.land(P.x,P.z,true);P.y=WORLD.F(P.x,P.z);P.yaw=G.cam.yaw=-1.7;G.cam.pitch=.1;G.cam.snap=true;G.placeNpcs(true);st(2);window.K=G.SIED});await p.waitForTimeout(h?9000:16000);
const bild=async k=>{await E(()=>st(9,.08));await shot('sa_'+n+k)};
if(was==='platz'){await bild('p0');await E(()=>{const P=GAME.P;P.x=527;P.z=-308;P.yaw=GAME.cam.yaw=-2.2;GAME.cam.snap=true});await bild('p1');await E(()=>{const P=GAME.P;P.x=522.6;P.z=-314;P.yaw=GAME.cam.yaw=-1.6;GAME.cam.pitch=.35;GAME.cam.snap=true});await bild('p2')}
if(was==='schritte'){await E(()=>K.beginne(false));const auf={sole:m=>{},a:0};
await E(()=>{K.U.I.halt=true;GAME.sim(.04);for(let i=0;i<80;i++)GAME.sim(.04)});await bild('1');await E(()=>{K.U.I.halt=false;K.z.l=.78;K.U.I.los=1;for(let i=0;i<30;i++)GAME.sim(.04)});await bild('2');
await E(()=>{while(K.m.schritt!=='stoeren')GAME.sim(.04);const z=K.z;z.h=.85;z.e=.9;K.m.zielU=0;K.m.fn=[9,9,9];z.f=[.9,.5,.7];for(let i=0;i<50;i++)GAME.sim(.04);K.U.I.halt=true;for(let i=0;i<14;i++)GAME.sim(.04)});await bild('3');
await E(()=>{K.U.I.halt=false;K.z.h=.85;K.m.zielU=2;for(let i=0;i<50;i++)GAME.sim(.04);K.z.f=[.9,.95,.7];K.U.I.halt=true;for(let i=0;i<8;i++)GAME.sim(.04)});await bild('4');
await E(()=>{K.U.I.halt=false;K.m.sat=1.03;K.m.zielU=0;for(let i=0;i<45;i++)GAME.sim(.04);K.U.I.halt=true;for(let i=0;i<20;i++)GAME.sim(.04)});await bild('5');
await E(()=>{for(let i=0;i<60;i++)GAME.sim(.04);K.U.I.halt=false;K.m.zeit=.5;K.m.korn=.45;K.m.st=3;K.z.h=.5;K.m.g=.47;for(let i=0;i<60;i++)GAME.sim(.04)});await bild('6');
await E(()=>{K.m.zeit=.99;K.m.korn=.9;for(let i=0;i<90;i++)GAME.sim(.04)});await bild('7');
await E(()=>{K.U.I.halt=true;for(let i=0;i<24;i++)GAME.sim(.04)});await bild('8');await E(()=>{K.U.I.halt=false;K.U.I.los=1;for(let i=0;i<9;i++)GAME.sim(.04)});await bild('9')
}
if(was==='vor'){await E(()=>K.beginne(true));for(let i=0;i<8;i++){await E(()=>{for(let i=0;i<60;i++)GAME.sim(.05)});await bild('v'+i);console.log(i,await E(()=>K.m?[K.m.vor,K.m.di,K.m.t.toFixed(1),K.m.u.toFixed(2),document.getElementById('usagt').textContent].join('|'):'weg'))}}
console.log(errs.slice(0,6).join('\n')||'keine Fehler');await t.done()})()
