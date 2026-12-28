// Sammeln an wilden Straeuchern: Ziel, Bewegung, Vorrat, leerer Strauch, Nachwachsen, Speichern
const S=require('./shot2.js');(async()=>{const t=await S({width:640,height:360},false),{p,errs}=t,E=(f,a)=>p.evaluate(f,a);await p.waitForFunction(()=>GAME.SZ&&GAME.LEB&&GAME.FROHN&&GAME.B.tiere.length>3,null,{timeout:180000});
console.log(JSON.stringify(await E(async()=>{window.SZECHT=1;const G=GAME,NA=G.B.NA,W=WORLD,R={};G.begin();G.fresh();G.pause(true);await NA.lade();const l=()=>G.S.l.inv||G.S.l;const hat=k=>G.LEB.hat?G.LEB.hat(k):-1;
const orte=[[-40,4],[14,58],[-73,-22],[60,90],[-60,60],[-300,-440],[40,-720]];
for(const[art,ding,doy]of[['rose','hagebutte',287],['brombeere','brombeere',287],['hasel','haselnuss',287],['himbeere','himbeere',200]]){let b=null;const j=n=>{const T=G.S.tage;};
 if(doy===200)G.S.tage+=278;G.B.jahr({doy,schnee:0,laub:doy===200?'gruen':'herbst',gruen:doy===200?1:0});
 for(const[x,z]of orte){G.B.land(x,z,true);NA.sofort(x,z);const c=[...Array(1)].map(()=>NA.finde(art,x,z,1))[0];if(c&&c.fund===undefined){b=c;break}if(c){for(let a=0;a<20&&!b;a++){const q=NA.finde(art,x+a*3-30,z+a*2);if(q&&q.fund===undefined)b=q}if(b)break}}
 if(!b){R[art]='keiner';continue}G.P.x=b.x+1.1;G.P.z=b.z;G.P.y=W.F(G.P.x,G.P.z);NA.sofort(b.x,b.z);const vor=hat(ding);G.step(.05);G.step(.05);const lab=document.getElementById('promptT').textContent;const q=NA.strauch(G.P.x,G.P.z);let po='';const an=G.LEB.knopf||null;
 const ziel=G.ziel&&G.ziel();if(ziel)ziel.fn();else document.getElementById('prompt').click();for(let i=0;i<140;i++){G.sim(.05);if(i===30)po=JSON.stringify((G.LEB.tat||{}).t||'')}R[art]={lab,q:q&&q.art,po,vor,nach:hat(ding),leer:q&&q.leer,merk:Object.keys(G.S.l.strauch||{}).length};if(q){G.S.tage+=15;NA.nachwuchs();R[art].wieder=!q.leer;G.S.tage-=15}}
return R}),null,1));console.log(errs.slice(0,5));await t.done()})()
