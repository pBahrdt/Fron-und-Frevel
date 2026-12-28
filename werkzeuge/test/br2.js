/* Quest „Das abgebrannte Haus“ von Anfang bis Ende. BILD=1 macht Aufnahmen, WEG=amt|kauf|frevel */
const S=require('./shot2.js'),WEG=process.env.WEG||'frevel';(async()=>{const t=await S({width:900,height:560});const{p,errs,shot}=t;
await p.waitForFunction(()=>GAME.BRAND&&GAME.POST&&GAME.POST.wagen&&GAME.AKT,null,{timeout:120000});
const ev=(f,a)=>p.evaluate(f,a),log=(...a)=>console.log(...a);
await ev(()=>{const G=GAME;G.pause(true);G.begin();G.fresh();G.pause(true);G.TON.T.modus=9;G.S.f.start=1;G.S.min=600;window.B_=G.BRAND;window.sim=n=>{for(let i=0;i<n;i++)G.sim(.05)};window.hin=(x,z)=>{Object.assign(G.P,{x,z,y:WORLD.F(x,z)});G.cam.snap=true;sim(3)};window.lok=(a,b)=>B_.w(a,b);
window.act=(re)=>{sim(2);const l=G.target&&G.target.label;if(!l||!new RegExp(re).test(l))return'KEIN ZIEL '+re+' hat '+l;G.act();for(let i=0;i<60&&!G.LEB.tat&&G.mode==='play';i++)G.sim(.05);let n=0;while(G.LEB.tat&&n++<400)G.sim(.05);sim(3);return l};
window.sprich=(id,texte)=>{const n=G.NPCS[id];hin(n.x+1.2,n.z+.6);for(let i=0;i<40&&!n.on;i++)G.sim(.05);G.talk(id);const o=[];o.push(document.getElementById('say').textContent.slice(0,60));for(const t of texte){const b=[...document.querySelectorAll('#opts button')].find(b=>b.textContent.includes(t));if(!b){o.push('FEHLT '+t+' | '+[...document.querySelectorAll('#opts button')].map(b=>b.textContent).join('/'));break}b.click();if(G.dlg)o.push(document.getElementById('say').textContent.slice(0,60))}while(G.dlg){const b=document.querySelector('#opts button:last-child');b.click()}sim(4);return o};
window.stand=()=>JSON.stringify([G.S.h.brand,G.S.q.brand,Math.round(G.S.l.mued),G.S.tage,G.mode,STORY.QUEST,NEBEN.QUESTS.brand.schritte(G.LEB.hat,G.S,G.HOF),G.BRAND.ort().map(Math.round)]);
window.kam=(a,b,h,c=0,d=0,e=1.6)=>{const[x,z]=lok(a,b),[u,v]=lok(c,d),y=WORLD.H(-5,-2);G.kamFest=[[x,y+h,z],[u,y+e,v]]};const[x,z]=lok(0,8);hin(x,z);sim(20)});
await p.waitForTimeout(5000);
const bild=async(n,...a)=>{if(!process.env.BILD)return;await ev(a=>{kam(...a);sim(6)},a);await p.waitForTimeout(400);await shot(n);await ev(()=>{GAME.kamFest=null})};
const warte=async ms=>{await p.waitForTimeout(ms);await ev(()=>sim(10))};
log(await ev(()=>sprich('traubin',['Was ist hier','Wo schlaft','Behüt'])));log(await ev(()=>sprich('traubin',['Kann ich euch','Ich such es'])),await ev(()=>stand()));
await ev(()=>{const G=GAME;window.r=[];for(let i=0;i<4;i++){const[x,z]=B_.FUNDE[i],[a,b]=lok(x,z);hin(a+.3,b+.5);r.push(act('Schutt'));r.push(G.mode);if(G.mode==='panel')G.closePanel();const n=document.getElementById('note');if(n&&!n.hidden)n.click();sim(3)}});log(await ev(()=>r),await ev(()=>stand()));
log(await ev(()=>sprich('traubin',['Das hab ich','Wem gehört','auch bei Nacht','Gute Nacht'])),await ev(()=>stand()));
if(WEG==='amt'){log(await ev(()=>sprich('vogt',['Bauholz','zwei Tage'])));await warte(2500)}else if(WEG==='kauf'){await ev(()=>{GAME.S.fl=5});log(await ev(()=>sprich('kuebler',['Was kosten','vier Gulden'])))}else{await ev(()=>{const G=GAME;G.BRAND.geschlagen(2);G.LEB.gib('balken',12);const[x,z]=lok(...B_.STAPEL);hin(x+1,z+1);window.r=act('abladen')});log(await ev(()=>r))}
log('Holz',await ev(()=>stand()));log(await ev(()=>sprich('noller',['Stroh für','Vergelt'])));
await ev(()=>{window.r=[];const[a,b]=lok(...B_.GRUBE);for(let i=0;i<4;i++){hin(a+.8,b+.8);r.push(act('Lehm'))}const[x,z]=lok(...B_.STAPEL);hin(x+1,z+1);r.push(act('abladen'))});log(await ev(()=>r),await ev(()=>stand()));
log(await ev(()=>sprich('kuebler',['Das Holz liegt','Ich geh'])));await ev(()=>{GAME.S.min=600;sim(20)});
await bild('br_s0',7,11,4.5,0,0,1.2);let k=0;const namen=['schwelle','staender','raehm','sparren','lehm','dach'];
for(let g=0;g<6;g++){const r=await ev(g=>{const G=GAME,q=B_.GANG[g],o=[];for(let i=0;i<q.o.length;i++){const[a,b]=lok(q.o[i][0]*1.08,q.o[i][1]*1.08);hin(a,b);o.push(act(q.t))}return[o.join(','),Math.round(G.S.l.mued),G.LEB.stufe(),NEBEN.QUESTS.brand.schritte(G.LEB.hat,G.S,G.HOF)]},g);log(namen[g],r);await bild('br_s'+(g+1),7,11,4.5,0,0,2.2)}
log(await ev(()=>{const[x,z]=lok(-6.4,3.9);hin(x,z);sim(2);return GAME.target&&GAME.target.label}));await ev(()=>{GAME.act();sim(8);const b=[...document.querySelectorAll('#wahl button')];window.r=b.map(q=>q.textContent)});log(await ev(()=>r));await ev(()=>{document.querySelectorAll('#wahl button')[1].click()});await warte(2500);log('nach Schlaf',await ev(()=>stand()),await ev(()=>GAME.S.l.zaeh));
log(await ev(()=>sprich('traubin',['Das Dach ist','merk ich'])));await warte(3000);log(await ev(()=>stand()),errs.slice(0,3));
await bild('br_fertig',7,11,4.2,0,0,2);
log('Tür',await ev(()=>{const d=WORLD.doors.find(d=>d.haus==='brand');if(!d)return'keine Tür';const[x,z]=lok(0,3.6);hin(x,z);const r=act('Tür');const h=WORLD.drin(...lok(0,0));return[r,d.zu,!!d.g,h&&h.id,B_.ort()]}));
log('Innen',await ev(()=>{const G=GAME,[a,b]=lok(0,3.4);hin(a,b);G.keys.w=1;const[c,d]=lok(-.8,-.4);let n=0;while(n++<80&&Math.hypot(G.P.x-c,G.P.z-d)>.5){G.cam.yaw=Math.atan2(c-G.P.x,d-G.P.z)+0;G.cam.yaw=Math.atan2(c-G.P.x,d-G.P.z);G.sim(.05)}G.keys.w=0;sim(3);return[Math.hypot(G.P.x-c,G.P.z-d).toFixed(2),(WORLD.drin(G.P.x,G.P.z)||{}).id,G.target&&G.target.label]}));
if(process.env.BILD){await ev(()=>{GAME.kamFest=null;GAME.cam.snap=true;sim(6)});await p.waitForTimeout(500);await shot('br_innen')}
/* Speichern und Laden, dann alter Stand ohne die neuen Felder */
log('Laden',await ev(()=>{const G=GAME,z=JSON.parse(JSON.stringify(G.snapshot()));G.fresh();sim(4);const a=[!!(B_.haus&&B_.haus.an),WORLD.floors.some(f=>f.id==='brand'),WORLD.doors.some(d=>d.haus==='brand')];G.load(z);sim(4);const b=[B_.haus.an,WORLD.floors.filter(f=>f.id==='brand').length,WORLD.doors.filter(d=>d.haus==='brand').length];const y=JSON.parse(JSON.stringify(z));delete y.S.h.brand;delete y.S.h.merk;delete y.S.l.mued;delete y.S.q.brand;for(const k in y.S.f)if(k.startsWith('br_'))delete y.S.f[k];G.load(y);sim(4);const c=[G.S.h.brand.s,G.S.l.mued,B_.haus.an];G.load(z);sim(4);return[a,b,c]}));
/* Folge: Schöll zählt die Balken */
if(WEG==='frevel'){await ev(()=>{const G=GAME;G.S.tage+=3;G.S.min=600;const[x,z]=lok(3,8);hin(x,z);sim(60)});log('Schöll',await ev(()=>[GAME.mode,document.getElementById('panelIn').textContent.slice(0,60)]));if(process.env.BILD)await shot('br_schoell');await ev(()=>document.querySelector('#panelIn [data-r=still]').click());await ev(()=>sim(10))}
log('Gedächtnis',await ev(()=>[B_.vertrauen('traub'),B_.vertrauen('traubin'),B_.merkHtml('traub'),B_.kannVerstecken()]));
log('Rast',await ev(()=>{const G=GAME;G.S.l.mued=70;G.LEB.setzeMuede(70);G.S.min=700;G.S.tage++;sim(5);return[B_.darfRasten('traubin'),B_.darfRasten('mutter'),B_.darfRasten('noller'),G.S.l.mued]}));
log('Fehler',errs.slice(0,5));await t.done()})();
