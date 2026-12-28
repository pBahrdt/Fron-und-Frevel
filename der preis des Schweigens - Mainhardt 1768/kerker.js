/* FRON & FREVEL – Burg Maienfels: Amtshaus mit Kerker, begehbar. Dass Räuber 1772 in Maienfels und Pfedelbach saßen, ist belegt.
   Lage in der Burg, Raumaufteilung und Möbel sind rekonstruiert (H2). Unten Wachraum und drei Zellen, oben die Amtsstube. */
(() => {
const { M4, MAT, seq } = ENGINE, W = WORLD, L = W.LAND, { C } = W, PI = Math.PI, HP = PI/2, OG = 3.1, TAG = [.85,.82,.72], WARM = [1.6,.74,.28], EIS = [.13,.13,.14];
const K = L.KERKER = L.mhNeu({ id: 'kerker', n: 'Burg Maienfels, Amtshaus', x: -414.4, z: -617, rot: -HP, w: 13, d: 8.2, rand: 1.6, arm: 1,
  G: [
    { y: .15, h: 2.85, art: 'stein', roh: 1, c: [.55,.50,.41], boden: 'stein', auf: { v: [[-4.6, 1.15, 2.05]] }, fen: { h: [-4.2, 0, 4.2], v: [-.6, 2.2], l: [2.2] }, fb: .34, fh: .42, fs: 1.85,
      inn: [['x', -2.05, -3.74, -.4], ['x', 2.05, -3.74, -.4]],
      deko: [['pritsche', -5.5, -2.5], ['heu', -3.2, -2.9, 0, { b: 1.5, t: 1.0, h: .3 }], ['bottich', -2.6, -1.0, 0, { f: [.24,.20,.15] }], ['pritsche', -1.4, -2.5], ['heu', .8, -2.9, 0, { b: 1.5, t: 1.0, h: .3 }], ['bottich', 1.5, -1.0, 0, { f: [.24,.20,.15] }], ['pritsche', 5.5, -2.5], ['heu', 3.4, -2.9, 0, { b: 1.7, t: 1.0, h: .3 }], ['bottich', 2.6, -1.0, 0, { f: [.24,.20,.15] }], ['tisch', -1.3, 2.35], ['stuhl', -1.3, 1.6], ['bank', -1.3, 3.3], ['ofen', -5.45, .75], ['haken', -3.2, 3.6]],
      licht: [[-.75, 3.0, 1.5, 7, [1.2,.56,.21], { fire: 1 }], [-4.6, 2.4, 1.9, 6, [.42,.42,.40], { tag: 1 }], [-4, -2.2, 1.7, 5, [.26,.27,.30], { tag: 1 }], [0, -2.2, 1.7, 5, [.26,.27,.30], { tag: 1 }], [4, -2.2, 1.7, 5, [.26,.27,.30], { tag: 1 }], [4.2, .8, 1.5, 6, [.70,.34,.13], { fire: 1 }]] },
    { y: OG, h: 2.75, art: 'fach', zier: 1, laden: [.30,.12,.09], gips: 1, cd: [.66,.62,.54], ci: [.58,.57,.48], loch: [[1.7, 2.72, 5.5, 3.72]], auf: {}, fen: { v: [-4.6, -2.8, -1, .8], h: [-4.4, -1.4, .4, 4.6] }, fb: .74, fh: 1.1, fs: .85,
      inn: [['x', 1.5, -3.74, 2.6, [.8]]],
      deko: [['tisch', -3.95, -.6, 0, { leer: 1 }], ['tisch', -2.05, -.6, 0, { leer: 1 }], ['sessel', -3.0, -1.6, 0], ['stuhl', -4.2, .5, 2], ['stuhl', -3.0, .55, 2], ['pult', .4, -2.4, 0], ['stuhl', .4, -1.7, 2], ['regal', -5.9, 1.9, 1, { n: 5 }], ['regal', -5.9, -2.2, 1, { n: 5 }], ['ofen', .7, 2.9], ['bild', -3.0, -3.7], ['bank', -3.4, 3.4, 2], ['truhe', 3.2, -3.3], ['regal', 6.0, -1.4, 3, { n: 5 }], ['regal', 6.0, .6, 3, { n: 5 }], ['truhe', 4.6, -3.3]],
      licht: [[-3, .2, 2.0, 9, TAG, { tag: 1 }], [-3.0, -.6, 1.4, 7, [.62,.30,.11], { fire: 1 }], [.2, -1.6, 1.5, 5, [.40,.19,.07], { fire: 1 }], [4, -1, 2.0, 7, [.6,.58,.52], { tag: 1 }]] },
    { y: OG+2.75, h: 5, dach: 1, offen: 1, licht: [[0, 0, 2, 9, [.38,.36,.31], { tag: 1 }]], deko: [] } ],
  treppen: [{ ax: 'x', x0: 1.75, x1: 5.45, z0: 2.8, z1: 3.68, y0: .15, y1: OG, d: 1, n: 16 }], gel: [[1.7, 2.7, 4.7, 2.7, OG]],
  sperr: [[-6.1, -.46, 6.1, -.34, .15, 2.98]], tueren: [[0, 0, 0]],
  dach: { typ: 'sattel', y: OG+2.75, rh: 4.4, c: L.KIT.ROT, ov: .5, kamin: [[.7, 2.4, .9, 1]], g: { art: 'fach', c: [.66,.61,.50] } },
  extra(m) { /* Gitter der drei Zellen mit Türen, Schlössern und Querbändern */
    for (let i = 0; i <= 80; i++) { const x = -6.08+i*.152; m.box(x, .15, -.4, .028, 2.83, .028, EIS, 0); } for (const y of [.5, 1.35, 2.3]) m.box(0, y, -.4, 12.2, .055, .05, EIS, 0); for (const x of [-4.05, 0, 4.05]) { for (const e of [-1, 1]) m.box(x+e*.5, .15, -.4, .07, 2.2, .07, EIS, 0); m.box(x, 2.3, -.4, 1.07, .07, .07, EIS, 0); m.box(x+.42, 1.1, -.35, .16, .22, .08, [.20,.17,.12], 0); }
    /* Ringe und Ketten an der Rückwand */
    for (const x of [-4.05, 0, 4.05]) { m.box(x, 1.25, -3.71, .12, .12, .05, EIS, 0); for (let i = 0; i < 7; i++) m.sph(x+Math.sin(i*2)*.02, 1.2-i*.09, -3.68, .028, .05, .02, EIS, 0, 6, 4); }
    for (let i = 0; i < 3; i++) m.box(2.2+i*0, -5, 0, .01, .01, .01, EIS, 0); } });
K.welt = (lx, lz) => W.bau.toW(K.x, K.z, K.rot, lx, lz);
W.PLACES.burg = { n: 'Burg Maienfels', x: -424, z: -614, r: 15, flat: 0, k: 'H1', fern: 1 };
})();
