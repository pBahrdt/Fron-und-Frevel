/* FRON & FREVEL – Der Landturm bei Übrigshausen an der Haller Landheg, nördlich von Hall.
   Belegt: Hall umgab sein Land mit Gräben, Wällen und dichtem Buschwerk; an den Straßen standen Türme, dazwischen Riegel und Fallen. 1771 wurde bei diesem Turm ein Mann überfallen.
   Aussehen und genaue Lage auf der verkleinerten Karte sind rekonstruiert, nicht gemessen. */
(() => {
const { M4, MAT, seq } = ENGINE, W = WORLD, L = W.LAND, KIT = L.KIT, { C, H, addBox } = W, { at, bench, barrel, woodpile } = W.bau, { S, SAND, ALT, bau, haus, stumpf } = KIT, PI = Math.PI, HP = PI/2;
const T = L.LANDTURM = { x: 590, z: -520, rot: .06 };
W.PLACES.landturm = { n: 'Landturm bei Übrigshausen', x: T.x, z: T.z, r: 24, flat: 0, k: 'H1', fern: 1 };
const G = [.40,.37,.32], PU = [.62,.56,.45], HZ = [.24,.15,.09];
/* Das Gebück: dichtes Buschwerk auf dem Wall */
for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const [x, z] = W.bau.toW(T.x, T.z, T.rot, s*(6+i*1.3), Math.sin(i*5.3+s)*.7), g = 1.05+.35*Math.sin(i*3.1); W.bushes.push({ x, z, col: [.30,.32,.14], m: seq(M4.t(x, H(x, z)+.35, z), M4.ry(i*2.1), M4.s(g, g*1.15, g)) }); }
bau(T.x, T.z, () => {
  at(T.x, T.z, T.rot, () => { const m = S();
    /* Zwei Pfeiler, Tonne, Wächterstube darüber */
    for (const s of [-1, 1]) { m.box(s*2.75, -1.5, 0, 2.1, 5.3, 6, G, MAT.quader); for (const e of [-1, 1]) m.box(s*3.7, -1.5, e*2.9, .5, 5.0, .5, SAND, MAT.stone); }
    m.box(0, 3.3, 0, 7.6, 2.6, 6, G, MAT.quader); m.box(0, 3.05, 0, 3.4, .3, 6.06, HZ, MAT.wood); m.box(0, 5.9, 0, 7.9, .18, 6.3, SAND, MAT.stone);
    m.box(0, 6.05, 0, 7.8, 2.9, 6.2, PU, MAT.plaster);
    for (const e of [-1, 1]) { const z = e*3.13; for (const x of [-3.8, -1.9, 0, 1.9, 3.8]) m.box(x, 6.05, z, .2, 2.9, .1, HZ, MAT.wood); for (const y of [6.05, 7.35, 8.75]) m.box(0, y, z, 7.8, .2, .1, HZ, MAT.wood); for (const x of [-2.85, 2.85]) { m.push(seq(M4.t(x, 6.7, z), M4.rz(x < 0 ? .75 : -.75))); m.box(0, -.75, 0, .16, 1.6, .09, HZ, MAT.wood); m.pop(); } for (const x of [-.95, .95]) { m.box(x, 7.5, z+e*.02, .7, .95, .06, [.05,.06,.07], MAT.window); m.box(x-.52, 7.5, z+e*.05, .3, .95, .04, [.32,.12,.09], MAT.wood); m.box(x+.52, 7.5, z+e*.05, .3, .95, .04, [.32,.12,.09], MAT.wood); } m.box(0, 4.1, z-e*.1, .55, .9, .12, [.05,.05,.05], 0); m.box(0, 4.3, z-e*.02, 1.0, 1.1, .06, [.60,.20,.12], MAT.plaster); m.box(0, 4.5, z+e*.02, .5, .5, .04, [.72,.58,.20], MAT.plaster); }
    for (const e of [-1, 1]) for (const z of [-3, 0, 3]) m.box(e*3.93, 6.05, z, .1, 2.9, .2, HZ, MAT.wood);
    stumpf(8.9, 7.2, 8.9, 1.7, 1.1, 13.5, ALT);
    /* Glocke im Dachreiter, Strick hängt an der Hallerseite herunter */
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a*.5, 13.4, b*.35, .1, 1.2, .1, HZ, MAT.wood); m.cone(0, 14.6, 0, .95, .02, 1.1, [.20,.19,.19], MAT.tile, 6); m.cone(0, 13.65, 0, .34, .16, .5, [.30,.24,.10], 0, 10); m.box(3.35, 1.1, 3.2, .035, 4.9, .035, [.50,.42,.28], MAT.wood);
    /* Torflügel, offen an die Wand geklappt */
    for (const s of [-1, 1]) { m.push(seq(M4.t(s*1.66, 0, 3.0), M4.ry(s*-1.35))); m.box(-s*.75, .05, 0, 1.5, 2.8, .09, [.30,.21,.13], MAT.wood); for (const y of [.6, 2.2]) m.box(-s*.75, y, .06, 1.45, .12, .03, [.10,.10,.10], 0); m.pop(); }
    /* Schlagbaum auf der Seite nach Hall */
    m.box(-2.6, 0, 6.6, .28, 1.25, .28, HZ, MAT.wood); m.push(seq(M4.t(-2.6, 1.15, 6.6), M4.rz(1.02))); for (let i = 0; i < 6; i++) m.box(.5+i*.85, -.07, 0, .85, .14, .14, i%2 ? [.62,.58,.50] : [.42,.12,.09], MAT.wood); m.box(-.7, -.2, 0, .6, .4, .4, C.stone, MAT.stone); m.pop();
    /* Heg: Wall, Graben, Gebück nach beiden Seiten */
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x = s*(6.4+i*2.9), h = () => 0; m.push(M4.t(x, H(...W.bau.toW(T.x, T.z, T.rot, x, 0))-H(T.x, T.z), 0)); m.sph(0, -.35, 0, 2.3, 1.25, 1.9, [.20,.17,.10], MAT.cloth, 9, 6); m.sph(0, -.52, 3.4, 2.1, .42, 1.1, [.09,.08,.05], MAT.cloth, 8, 4); for (let k = 0; k < 5; k++) { const a = Math.sin(i*7.1+k*3.3+s), b = Math.sin(i*3.7+k*5.9); m.push(seq(M4.t(a*1.3, .75, b*.7), M4.rz(a*.6), M4.rx(b*.5))); m.cone(0, 0, 0, .05, .02, 1.5, [.20,.15,.10], MAT.wood, 5); m.pop(); } m.pop(); }
  });
  const B = (x, z, w, d, h) => { const q = W.bau.toW(T.x, T.z, T.rot, x, z); addBox(q[0], q[1], w, d, T.rot, h); };
  for (const s of [-1, 1]) { B(s*2.75, 0, 2.1, 6, 9); B(s*20.5, 0, 31, 2.6, 2.2); } B(-2.6, 6.6, .4, .4, 1.3);
  haus(602, -506, -HP+.1, { w: 8.5, d: 7, n: 1, sh: 2.5, giebel: false, eg: 'stein', licht: 1, stroh: 1 }); woodpile(603, -499.4, .1, 3.4); bench(595.4, -511.4, .06, true); barrel(596.6, -515.2); barrel(597.5, -515.4);
});
})();
