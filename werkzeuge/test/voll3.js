/* Vollbild im laufenden Spiel: Menü, Mehr */
const S=require('./shot2.js');(async()=>{const t=await S({width:780,height:360},1);const{p,errs}=t;await p.evaluate(()=>{GAME.pause(true);GAME.begin();GAME.fresh();GAME.START.imSpiel()});await p.waitForTimeout(500);
const st=()=>p.evaluate(()=>[!!document.fullscreenElement,GAME.mode,[...document.querySelectorAll('#panelIn [data-ow^=voll]')].map(b=>b.getAttribute('aria-pressed'))]);
await p.tap('#panelIn [data-ow="voll:1"]');await p.waitForTimeout(700);console.log(JSON.stringify(await st()));await p.tap('#panelIn [data-ow="voll:0"]');await p.waitForTimeout(700);console.log(JSON.stringify(await st()),errs);await t.done()})();
