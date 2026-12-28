/* Quest-Automatentest: zufällige Durchläufe + Erreichbarkeit jedes Endes von jedem Zwischenstand */
const S = require('../raeuber/story.js'), cl = x => JSON.parse(JSON.stringify(x)); let fail = 0; const bad = (...a) => { fail++; if (fail < 15) console.log('FEHLER', ...a); };
for (const [w, d] of Object.entries(S.DIALOG)) { for (const [c, n] of d.entry) if (!d[n]) bad(w, 'entry', n); const seen = new Set(), go = n => { if (seen.has(n)) return; seen.add(n); if (!d[n]) return bad(w, 'Ziel fehlt', n); for (const o of d[n][1]) if (o[1]) go(o[1]); }; d.entry.forEach(e => go(e[1])); for (const k of Object.keys(d)) if (k !== 'entry' && !seen.has(k)) bad(w, 'unerreichbar', k); if (!S.DAY2[w] || S.DAY2[w].at(-1)[0] !== '') bad(w, 'Tag2'); }
for (const d of Object.values(S.DEDUCTIONS)) if (!S.EVIDENCE[d.a] || !S.EVIDENCE[d.b]) bad('Schluss');
const CL = ['stamm','buch','zettel','tritt'], who = Object.keys(S.DIALOG), used = new Set(), R = n => Math.random()*n|0;
function rnd(s) { /* eine zufällige Spieleraktion */
  const k = R(10); if (k < 6) { let w = who[R(who.length)]; if (s.f.tag2 && s.f.verrat && ['caspar','veltin'].includes(w)) return; if (s.i.includes('truhe') && !s.f.amt_kennt && ['schoell','bopp'].includes(w)) s.f.gefasst = 1; let n = S.entry(s, w), g = 0;
    while (n && g++ < 40) { const d = S.node(s, w, n); if (!d.text || !d.opts.length) return bad(w, n, 'leer', JSON.stringify(s.f)); const o = d.opts[R(d.opts.length)]; used.add(w+'|'+n+'|'+o[0]); const r = S.apply(s, o[2] && o[2].do); if (s.fl < 0) bad('Schulden'); n = o[1]; if (r.cmds.includes('fight')) fight(s); }
    if (g >= 40) return; }
  else if (k === 6 && s.f.start) S.apply(s, ['e+'+CL[R(4)]]); else if (k === 7 && s.e.length > 1) S.deduce(s, s.e[R(s.e.length)], s.e[R(s.e.length)]); else if (k === 8 && S.canTake(s) && !Math.floor(Math.random()*3)) { if (Math.random() < .5) S.apply(s, ['i+truhe','+truhe_genommen','+lager']); else { s.f.im_lager = s.f.lager = 1; fight(s); } }
  if (!S.objective(s)) bad('Ziel leer'); }
function fight(s) { S.apply(s, Math.random() < .5 ? ['+veltin_besiegt','+im_lager','+lager'] : ['+kampf_verloren']); }
const done = s => s.f.entschieden && !s.i.includes('truhe'), ends = {}, combos = new Set(); let states = 0, stuck = 0;
for (let r = 0; r < 20000; r++) { const s = S.newState(); let i = 0; const stop = R(60); let mid; while (!done(s) && i++ < 900) { rnd(s); if (i === stop) mid = cl(s); }
  if (!done(s)) { stuck++; continue; } if (s.f.schweigegeld && s.f.truhe_genommen && !s.f.truhe_zurueck && !s.f.truhe_amt && !s.f.verrat) bad('Truhe verschwunden', JSON.stringify(s)); const o = S.outcome(s); ends[o.id] = (ends[o.id] || 0)+1; combos.add(o.lines.join()); s.f.tag2 = 1; for (let j = 0; j < 25; j++) rnd(s); states++;
  if (r < 400 && mid) { const got = new Set(); for (let q = 0; q < 500 && got.size < 2; q++) { const t = cl(mid); let j = 0; while (!done(t) && j++ < 700) rnd(t); if (done(t)) got.add(S.outcome(t).id); } if (!got.size) bad('Sackgasse', JSON.stringify(mid)); } }
let all = 0; const miss = []; for (const [w, d] of Object.entries(S.DIALOG)) for (const [n, v] of Object.entries(d)) if (n !== 'entry') for (const o of v[1]) { all++; if (!used.has(w+'|'+n+'|'+o[0])) miss.push(w+'/'+n+'/'+o[0]); }
console.log({ durchlaeufe: states, haengt: stuck, enden: ends, epilogvarianten: combos.size, optionen: all-miss.length+'/'+all, nieErreicht: miss, fehler: fail }); process.exit(fail || stuck ? 1 : 0);
