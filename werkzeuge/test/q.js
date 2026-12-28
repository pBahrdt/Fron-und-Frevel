(async()=>{const g=await require('./shot2')({width:390,height:780},true);const{p}=g;await p.waitForFunction(()=>GAME.MINI&&GAME.LEB.rehe.length,null,{timeout:240000});
console.log(JSON.stringify(await p.evaluate(()=>{const b=WORLD.boxes;return[b.length,b.filter(q=>Math.abs(q.x)<40&&Math.abs(q.z-33)<30).slice(0,8),!!WORLD.FELD]})));await g.done()})()
