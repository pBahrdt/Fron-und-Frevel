(async () => { const g = await require('./shot')({ width: 1200, height: 675 }); const { p, errs, shot } = g; console.log(errs); if (errs.length) { await g.done(); return; }
await p.evaluate(() => { GAME.pause(true); GAME.quality(1); for (let i = 0; i < 4; i++) GAME.step(.05); }); await shot('t1');
await p.evaluate(() => { GAME.begin(); GAME.fresh(); for (let i = 0; i < 25; i++) GAME.step(.04); }); await shot('t2'); console.log(await p.evaluate(() => JSON.stringify(GAME.info())));
await p.evaluate(() => { GAME.S.f.start = 1; Object.assign(GAME.P, { x: 17.5, z: -61 }); GAME.cam.yaw = 2.85; GAME.S.min = 960; for (let i = 0; i < 30; i++) GAME.step(.04); }); await shot('t3');
await p.evaluate(() => { GAME.S.f.im_lager = 1; Object.assign(GAME.P, { x: -110, z: -98.5 }); GAME.cam.yaw = -2.4; GAME.S.min = 1290; for (let i = 0; i < 40; i++) GAME.step(.05); }); await shot('t4');
console.log(errs); await g.done(); })();
