const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:440});const{p,errs,shot}=t,E=(f,a)=>p.evaluate(f,a);
await E(()=>{GAME.begin();GAME.fresh();GAME.pause(true)});await p.waitForFunction(()=>GAME.WILD,null,{timeout:60000});
console.log(await E(()=>{const G=GAME,o=[],L=WORLD.LAND;o.push('Brunnen '+JSON.stringify(L.BRUNNEN.map(b=>b.map(v=>+v.toFixed(1)))));
const r=(n,x0,x1,dx,z0,z1,dz)=>{G.B.land((x0+x1)/2,(z0+z1)/2,true);o.push(n);for(let z=z0;z<=z1;z+=dz){let s=z+': ';for(let x=x0;x<=x1;x+=dx)s+=(G.WILD.platz(x,z,.5)?'':'x')+WORLD.H(x,z).toFixed(1)+' ';o.push(s)}};
r('Pfed',-90,-64,3,-754,-724,3);r('Maien',-430,-394,4,-600,-568,4);r('West',-580,-420,10,-505,-450,5);r('Hof',-8,16,3,30,48,3);return o.join('\n')}));
const v=async(n,x,z,ax,az,pit=.05)=>{await E(([x,z,ax,az,pit])=>{const G=GAME;G.S.min=660;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.05,drift:0});G.B.land(x,z,true);G.P.x=x;G.P.z=z;G.P.y=WORLD.F(x,z);G.P.yaw=G.cam.yaw=Math.atan2(ax-x,az-z);G.cam.pitch=pit;G.cam.snap=true;G.sim(.1)},[x,z,ax,az,pit]);await p.waitForTimeout(5500);await E(()=>{for(let i=0;i<5;i++)GAME.step(.03)});await shot(n)};
await v('o1',-78,-730,-79,-747);await v('o2',-411,-576,-409,-592);await v('o3',-440,-494,-500,-490);await v('o4',0,44,4,34);
console.log(errs);await t.done()})()
