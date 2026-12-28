const S=require('./shot2.js');(async()=>{const t=await S({width:900,height:560});const{p,errs,shot}=t;const E=(f,a)=>p.evaluate(f,a);p.on('console',m=>{if(/^(ok|FEHL|#)/.test(m.text()))console.log(m.text())});
await E(()=>{const G=GAME;G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;G.S.min=690;G.wetter({wolken:.3,regen:0,nass:0,trueb:0,dunst:.05,drift:0});window.sim=(s,d=.05)=>{for(let i=0;i<s/d;i++)G.sim(d)};
for(const d of WORLD.doors)if(d.mh){d.zu=false;d.a=1;d.box.off=true}
// Wege in Hauskoordinaten: [x,z,erwartete Höhe über Y oder null]
window.weg=(n,o,L)=>{const P=G.P,w=(x,z)=>[o.x+x*o.c+z*o.s,o.z-x*o.s+z*o.c];let[x,z]=w(L[0][0],L[0][1]);G.B.land(x,z,true);P.x=x;P.z=z;P.jy=P.vy=0;P.y=o.Y+(L[0][2]||0);{const q=WORLD.etage(x,z,P.y+.1);P.y=q??WORLD.H(x,z)}G.sim(.05);for(let i=1;i<L.length;i++){const[tx,tz]=w(L[i][0],L[i][1]);let k=0;for(;k<900;k++){const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<.12)break;const v=Math.min(d,.07);P.x+=dx/d*v;P.z+=dz/d*v;WORLD.collide(P,.32);G.sim(.03)}const h=P.y+P.jy-o.Y,g=Math.hypot(tx-P.x,tz-P.z)<.3&&(L[i][2]===undefined||Math.abs(h-L[i][2])<.25);if(!g){const lx=(P.x-o.x)*o.c-(P.z-o.z)*o.s,lz=(P.x-o.x)*o.s+(P.z-o.z)*o.c;console.log('FEHL '+n+' Punkt '+i,JSON.stringify([L[i],+lx.toFixed(2),+lz.toFixed(2),+h.toFixed(2)]));return false}}console.log('ok '+n);return true}});
await E(()=>{const M=Object.fromEntries(WORLD.LAND.MH.map(o=>[o.id,o])),A=M.wuest,w=weg;
w('Wüst Freitreppe bis Dachboden',A,[[-8,7,0],[-7,5.6],[-1.5,5.6,2.65],[-1,5.2],[-1,3,2.65],[-2,1.6,2.65],[-1.9,.05,2.65],[1.7,.05,5.2],[3,.6,5.2]]);
w('Wüst Stube und Kammern',A,[[-1,3.5,2.65],[.6,2.6],[2.6,2.6,2.65],[4.6,1.6],[4.6,-1.2,2.65],[4.6,1.6],[7.2,1.2],[8.4,.6],[8.4,-1.0,2.65]]);
w('Wüst Küche und Westkammern',A,[[-1,3.5,2.65],[-2.0,.6],[-2.0,-1.3,2.65],[-2,.8],[-1.8,2.3],[-4,2.3,2.65],[-5.6,2.3],[-7.4,2.3,2.65]]);
w('Wüst Erdgeschoss',A,[[2.2,7,0],[2.2,2,.12],[-2,2.6],[-4,2.6,.12],[-8,2,.12]]);
w('Wüst Keller vom Giebel',A,[[-12,.4,0],[-9.4,.4,.12]]);
w('Dachboden Kammer',A,[[3,1,5.2],[-4.4,1.6],[-6.4,1.6,5.2]]);
for(const s of ['sch1','sch2'])w(s+' Tenne und Boden',M[s],[[0,7,0],[0,2,.08],[-1.2,1],[-1.82,-1.2],[-1.8,-3.8,3.1],[-3.2,-3.8,3.1],[-4,1,3.1]]);
w('Kuhstall',M.kuhst,[[0,5,0],[0,1,.08],[3,1.5,.08]]);
const T=M.schloss;w('Schlössle Turm hinauf',T,[[-1,10.2,0],[-2.2,8.2],[-2.9,7.4,.3],[-3.4,5.4,.3],[-3.9,5.35],[-5.2,5.9],[-5.3,7],[-4.6,8],[-3.8,8.0,3.38],[-3.0,6.6,3.38],[-3.8,5.2,3.38],[-3.8,3.2,3.38]]);
w('Amtshaus EG',T,[[-3.0,7.0,.3],[-3.8,5.2],[-3.8,3,.3],[-2,2.6],[0,2.8,.3],[1.0,1.0],[2.6,.3],[2.6,-1.4,.3]]);w('Amtshaus Verhörkammer',T,[[-3.8,3,.3],[-4.6,1.4],[-4.6,-.6,.3]]);
w('Saal, Betzimmer, Dach',T,[[-3.8,3.2,3.38],[-2,2.6],[-.4,2.8,3.38],[-.6,-2.6],[-3,-2.7,3.38],[-.6,-2.6],[-.6,2.8],[-3.8,2.6],[-5.3,2.2],[-5.2,1.0],[-1.95,1.0,6.1],[-2,2.1,6.38],[-.4,2.6,6.38],[.2,1.35],[2.3,1.35],[2.4,-1.0],[-.4,-1.2],[-.6,-2.2,6.38],[-2.6,-2.2,6.38]]);
w('Dach Fürstenzimmer',T,[[-.4,1.4,6.38],[1.6,1.6,6.38],[2.4,.8],[2.4,-1.2,6.38]]);
w('Galerie zum Torhaus',T,[[-3.8,7.8,3.38],[-3.8,10,3.38],[-3.8,15.4,3.38],[-3.8,16.4,3.38]]);
const H=M.torhaus;w('Torhaus oben',H,[[-2.4,-2.2,3.38],[-3.4,-1.6],[-3.4,.2,3.38],[-3.4,-1.8],[-1,-1.8,3.38],[2.6,-1.8,6.1],[3.4,-1.6,6.28],[4.0,-.6,6.28]]);w('Torhaus Gast 2',H,[[-2.4,-1.0,3.38],[4.0,-1.0],[4.0,.2,3.38]]);
w('Tordurchfahrt und Wache',H,[[3.1,6,0],[3.1,0,.02],[1.8,.8],[.2,.8,.02],[3.1,.8],[3.1,-6,0]]);
w('Südflügel von Torhaus',H,[[-4,-2.0,3.38],[-5.6,-2.0],[-7,-1.9,3.38]]);
const F=M.suedfl;w('Südflügel oben, Laube',F,[[-4.8,1.8,3.38],[-1.2,1.8],[-1.2,3.8,3.38],[4,3.8,3.38],[4.4,3.6],[4.4,2,3.38],[3.9,1.6],[3.9,-.4,3.38]]);w('Küche',F,[[-3.2,6,0],[-3.2,1.6,.15],[-.4,1.4],[-.2,.2],[1.4,.1,.15]]);
const V=M.westfl;w('Westflügel',V,[[1,5,0],[2.4,2,.1],[3.4,1.6],[5.4,1.6,.1],[3,1.7],[-1,1.6],[-3,1.6,.1]]);w('Heuboden Schlössle',V,[[0,2,.1],[-1.3,.6],[-1.3,-1.95,3.0],[0,-1.8,3.2],[0,0,3.2]])});
console.log(errs.join('\n')||'keine Fehler');await t.done()})()
