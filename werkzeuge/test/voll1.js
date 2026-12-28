/* Vollbild: Symbol, Optionen, Taste V, Merken, Absage, Handy hoch/quer */
const S=require('./shot2.js');(async()=>{
for(const[n,w,h,mob]of[['pc',1000,600,0],['hoch',390,780,1],['quer',780,360,1]].filter(q=>!process.env.N||process.env.N===q[0])){const t=await S({width:w,height:h},mob);const{p,errs}=t,ev=(f,a)=>p.evaluate(f,a);const an=()=>ev(()=>[!!document.fullscreenElement,document.body.classList.contains('voll'),GAME.START?GAME.START.O.voll:JSON.parse(localStorage.raeuber_opt||'{}').voll]);
const z=async(l)=>{await p.waitForTimeout(900);console.log(n,l,JSON.stringify(await an()))};
const tipp=s=>ev(s=>{document.querySelector(s).scrollIntoView({block:'center'});window.__k=document.querySelector(s).getBoundingClientRect();return[__k.x+__k.width/2,__k.y+__k.height/2]},s).then(([x,y])=>mob?p.touchscreen.tap(x,y):p.mouse.click(x,y));
await ev(()=>GAME.pause(true));await z('Start');await t.shot('v_'+n+'1');
await tipp('#bVoll');await z('Symbol an');await t.shot('v_'+n+'2');await tipp('#bVoll');await z('Symbol aus');
await tipp('[data-m=opt]');await p.waitForTimeout(500);await tipp('[data-ow="voll:1"]');await z('Option an');console.log(' Schalter',await ev(()=>[...document.querySelectorAll('[data-ow^=voll]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')||''))+' Hinweis '+document.querySelector('.vollh').hidden));await t.shot('v_'+n+'3');
await ev(()=>document.exitFullscreen());await z('von aussen beendet');
if(!mob){await p.keyboard.press('v');await z('Taste V');await p.keyboard.press('Escape');await z('Esc in Optionen, Seite '+await ev(()=>document.getElementById('menu').className));}
/* gemerkt: neu laden, dann Spielstart */
await ev(()=>{const o=JSON.parse(localStorage.raeuber_opt||'{}');o.voll=1;localStorage.raeuber_opt=JSON.stringify(o);GAME.begin();GAME.fresh();GAME.save&&GAME.save()});await p.reload();await p.waitForFunction(()=>typeof GAME!=='undefined'&&!document.getElementById('start').hidden&&document.querySelector('[data-m=figur]'),null,{timeout:90000});await ev(()=>GAME.pause(true));await z('neu geladen');
await tipp('[data-m=figur]');await z('Neues Spiel nimmt Vollbild wieder auf');
/* im Spiel */
await ev(()=>{document.body.classList.remove('bildet');GAME.begin();GAME.fresh();GAME.pause(false)});await p.waitForTimeout(2500);console.log(' Bildgroesse',await ev(()=>[innerWidth,innerHeight,document.querySelector('canvas').clientWidth,document.querySelector('canvas').clientHeight]));
if(!mob){await p.keyboard.press('Escape');await p.waitForTimeout(800);console.log(' Esc im Spiel ->',await ev(()=>GAME.mode));await z('nach Esc');await p.keyboard.press('Escape');await p.waitForTimeout(400);}
/* Absage */
await ev(()=>{document.fullscreenElement&&document.exitFullscreen()});await p.waitForTimeout(600);console.log(' Fehler',errs.slice(0,4));await t.done()}
})();
