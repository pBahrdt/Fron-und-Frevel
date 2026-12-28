const S=require('./shot2.js');(async()=>{const h=process.argv[2]!=='q',n=h?'':'q',t=await S(h?{width:412,height:860}:{width:900,height:420},h);const{p,errs,shot}=t;const E=(f,a)=>p.evaluate(f,a);
await E(()=>{GAME.pause(true);GAME.TON.T.modus=9;window.st=(k,d=.06)=>{for(let i=0;i<k;i++)GAME.step(d)}});await p.waitForTimeout(3000);
const bild=async k=>{await E(()=>st(6,.08));await shot('me_'+n+k)};const kl=async s=>{await p.locator(s).first().click();await p.waitForTimeout(500)};
await bild('0');await kl('[data-m=figur]');await p.waitForTimeout(2500);await bild('1');
await kl('[data-f="gesicht:buerger"]');await p.waitForTimeout(2500);await kl('[data-f="bart:voll"]');await kl('[data-f="haar:#7c3d1f"]');await kl('[data-f="augen:#4f7a9c"]');await bild('2');
await kl('[data-tab=kleidung]');await kl('[data-f="weste:#2f4763"]');await kl('[data-f="tuch:#b0822e"]');await kl('[data-f="hose:#8a6a3c"]');await kl('[data-f="hemd:#7f8b96"]');await E(()=>st(20,.06));await bild('3');
await kl('[data-tab=herkunft]');await kl('[data-herk=mueller]');await kl('[data-sk="reden:1"]');await bild('4');
await kl('.fende .prim');await p.waitForTimeout(700);await bild('5');for(let i=6;i<10;i++){await kl('[data-m=blatt]');await bild(i)}
await kl('[data-m=blatt]');await p.waitForTimeout(2500);await bild('10');console.log(await E(()=>JSON.stringify([GAME.mode,GAME.S.auss,GAME.S.herk,GAME.S.skill,GAME.S.h.beruf,GAME.LEB.hat('mehl'),GAME.B.leute.jakob.kopfVon])));
await E(()=>GAME.menue('opt'));await bild('11');await kl('[data-g=speichern]');await kl('[data-spei="1"]');await p.waitForTimeout(500);await bild('12');await kl('[data-g=mehr]');await kl('[data-g=titel]');await kl('[data-g=titel]');await p.waitForTimeout(1500);await bild('13');await kl('[data-m=laden]');await bild('14');await kl('[data-z]');await kl('[data-m=zeit]');await bild('15');await kl('[data-z]');await kl('[data-m=opt]');await bild('16');
console.log(errs.slice(0,6).join('\n')||'keine Fehler');await t.done()})()
