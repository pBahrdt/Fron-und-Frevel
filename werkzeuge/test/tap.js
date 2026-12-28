const S=require('./shot2.js');(async()=>{const t=await S({width:412,height:860},true);const{p,errs}=t;const E=(f,a)=>p.evaluate(f,a);
await E(()=>GAME.pause(true));await p.tap('#bNew');await E(()=>{window.sim=(s,d=.05)=>{for(let i=0;i<s/d;i++)GAME.sim(d)};GAME.TON.T.modus=9;sim(1)});
const hin=(x,z)=>E(([x,z])=>{const G=GAME,P=G.P;G.B.land(x,z,true);P.x=x;P.z=z;P.y=WORLD.F(x,z);P.yaw=G.cam.yaw=Math.PI;G.cam.snap=true;sim(1);return G.target&&G.target.label},[x,z]);
console.log(await hin(-42,49.6));await E(()=>{window.addEventListener('click',e=>console.log2=(console.log2||'')+' '+e.type+(e.target.id||e.target.tagName),true)});await p.tap('#prompt');console.log(await E(()=>[GAME.mode,console.log2]));await E(()=>GAME.act());console.log(await E(()=>[GAME.mode,document.getElementById('panelIn').textContent.slice(0,80)]));
console.log(errs.join('\n'));await t.done()})()
