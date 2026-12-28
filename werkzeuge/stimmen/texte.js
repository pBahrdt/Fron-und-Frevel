const S=require('/home/claude/spiel/story.js');global.STORY=S;global.NEBEN=require('/home/claude/spiel/neben.js');require('/home/claude/spiel/akt1.js');require('/home/claude/spiel/akt2.js');require('/home/claude/spiel/akt3.js');require('/home/claude/spiel/akt4.js');require('/home/claude/spiel/akt5.js');require('/home/claude/spiel/brandtext.js');require('/home/claude/spiel/knechttext.js');require('/home/claude/spiel/zeugetext.js');require('/home/claude/spiel/lehre.js');require('/home/claude/spiel/berufe.js');require('/home/claude/spiel/netz.js');require('/home/claude/spiel/laeden.js');const o=[],J={};
for(const w in S.DIALOG){for(const k in S.DIALOG[w]){if(k==='entry'||k==='n2')continue;const n=S.DIALOG[w][k];o.push([w,n[0]]);for(const x of n[1]||[])J[x[0]]=1}}
for(const w in S.DAY2)for(const [c,t] of S.DAY2[w])o.push([w,t]);
o.push(['veltin','Finger weg von der Truhe!'],['veltin','Genug! Nimm das Ding und verschwind.'],['wache','Red mit dem Veltin, nicht mit mir.']);for(const j in J)o.push(['jakob',j]);
o.push(...S.hZeilen(),...NEBEN.zeilen());const seen={},r=o.filter(([w,t])=>typeof t==='string'&&!seen[w+t]&&(seen[w+t]=1));require('fs').writeFileSync('texte.json',JSON.stringify(r));

console.log(r.length,r.map(x=>x[1]).join('').length);for(const [w,t] of r)console.log(w+': '+t)
