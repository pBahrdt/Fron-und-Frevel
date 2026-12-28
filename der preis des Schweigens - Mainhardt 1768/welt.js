/* Welt: Gelände, Wege, Gebäude, Wald, Figurenteile. Maße in Metern, x = Osten, z = Süden. */
const WORLD = (() => {
const { V, M4, Mesh, MAT, seq } = ENGINE;
const HALF = 170, STEP = 1.5, N = Math.round(HALF*2/STEP) + 1;
let seed = 1768; const rnd = () => { seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; };
const R = (a, b) => a + rnd()*(b-a), pick = a => a[Math.floor(rnd()*a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x-a)/(b-a), 0, 1); return t*t*(3-2*t); };

/* ---------- Orte und Wegenetz ---------- */
const PLACES = {
  hof:    { n: 'Gögelhof', x: 0, z: 38, r: 30, flat: 20, k: 'H1' },
  heim:   { n: 'Häuslein der Mutter', x: -36, z: 60, r: 15, flat: 11, k: 'F' },
  wirt:   { n: 'Waspenhof', x: 100, z: 66, r: 26, flat: 18, k: 'H1' },
  kate:   { n: 'Kate am Rain', x: 74, z: -18, r: 20, flat: 11, k: 'F' },
  hohl:   { n: 'Hohlweg', x: 20, z: -72, r: 11, flat: 0, k: 'F' },
  koehler:{ n: 'Köhlerplatz', x: -52, z: -58, r: 16, flat: 12, k: 'H2' },
  lager:  { n: 'Lager im Moos', x: -114, z: -104, r: 15, flat: 12, k: 'F' },
  limes:  { n: 'Alter Grenzwall', x: 124, z: -78, r: 13, flat: 8, k: 'H1' }
};
const NODES = { G: [2,30], G2: [-21,37], M: [-31,55], E1: [50,50], W: [96,58], F: [71,-10], C: [20,-72], N1: [8,-10], N2: [15,-42], K: [-48,-50], X1: [-20,-34], L1: [-84,-82], L: [-108,-98], N3: [34,-114], N4: [44,-166], F2: [48,-46], R1: [92,22], W1: [-70,36], W2: [-166,28], B: [108,-64], L2: [-64,-46] };
const EDGES = ['G G2','G2 M','G E1','E1 W','G N1','N1 N2','N2 C','C N3','N3 N4','C F2','F2 F','F R1','R1 W','N1 X1','X1 K','K L2','L2 L1','L1 L','G W1','W1 W2','F2 B'].map(s => s.split(' '));
const FAINT = new Set(['K L2','L2 L1','L1 L','F2 B']);
const segD = (px, pz, [ax, az], [bx, bz]) => { const dx = bx-ax, dz = bz-az, t = clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz), 0, 1); return Math.hypot(px-ax-dx*t, pz-az-dz*t); };
const pathDist = (x, z, faint = true) => { let d = 1e9; for (const [a, b] of EDGES) if (faint || !FAINT.has(a+' '+b)) d = Math.min(d, segD(x, z, NODES[a], NODES[b])); return d; };
const hohlDist = (x, z) => Math.min(segD(x, z, [17,-54], NODES.C), segD(x, z, NODES.C, [29,-98]));

function route(from, to) {
  const near = p => Object.entries(NODES).reduce((b, [k, q]) => { const d = Math.hypot(p[0]-q[0], p[1]-q[1]); return d < b[1] ? [k, d] : b; }, [null, 1e9])[0];
  const a = near(from), b = near(to), dist = { [a]: 0 }, prev = {}, open = new Set([a]);
  while (open.size) { let u = null; for (const k of open) if (u === null || dist[k] < dist[u]) u = k; open.delete(u); if (u === b) break;
    for (const [p, q] of EDGES) { const v = p === u ? q : q === u ? p : null; if (!v) continue; const d = dist[u] + Math.hypot(NODES[u][0]-NODES[v][0], NODES[u][1]-NODES[v][1]); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; open.add(v); } } }
  const out = []; for (let k = b; k; k = prev[k]) out.unshift(NODES[k]);
  if (Math.hypot(from[0]-to[0], from[1]-to[1]) < 24) return [to];
  return [...out, to];
}

/* ---------- Gelände ---------- */
const hash = (x, y) => { const s = Math.sin(x*127.1+y*311.7)*43758.5453; return s-Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0,1,x-i), v = smooth(0,1,y-j); return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v; };
/* Bachlauf östlich vom Waspenhof: Punkte mit Wasserspiegel, der nur fallen kann */
const FELD = { x: 41, z: 62, r: .39, nx: 16, nz: 10 }, MUEHLE = [129, 34], TEICH = [143, 55, 9], GLAS = { x: 39, z: -34, rot: 2.5, y: 4.9, w: 13, d: 9.5, h: 3.15, first: 7.9 }, SCHMIEDE = { x: 82, z: 65, rot: 2.97, y: 1.55, w: 7.6, d: 6.2, h: 2.85, first: 5.7 };
const BRAND = { X: -5, Z: -2, rot: 1.5 }; /* Brandstatt der Familie Traub, siehe brand.js */
const rawH = (x, z) => 5*Math.sin(x*.017+1)*Math.cos(z*.021) + vn(x*.022+9, z*.022+4)*13 + vn(x*.07, z*.07)*2.6 - 6;
const BACH = (() => { const P = [[152,-150],[151,-90],[152,-55],[150,-20],[147,0],[141,13],[135.2,23],[134.4,29],[134.4,39],[137,46],[141,52]], o = []; let l = 1e9; for (let i = 0; i < P.length-1; i++) { const [a, b] = [P[i], P[i+1]], n = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/3); for (let k = 0; k < n; k++) { const t = k/n, x = a[0]+(b[0]-a[0])*t, z = a[1]+(b[1]-a[1])*t; l = Math.min(l-.012, rawH(x, z)-.35, z > 20 ? -1.75 : 99); o.push([x, z, l]); } } TEICH[3] = Math.min(l-.05, rawH(TEICH[0], TEICH[1])-.2); o.push([TEICH[0], TEICH[1], TEICH[3]]); return o; })();
function bachBei(x, z) { let d = 1e9, l = 0; if (x < 118) return [d, l]; for (let i = 0; i < BACH.length-1; i++) { const a = BACH[i], b = BACH[i+1]; if (Math.abs(a[1]-z) > 14) continue; const dx = b[0]-a[0], dz = b[1]-a[1], t = clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz), 0, 1), q = Math.hypot(x-a[0]-dx*t, z-a[1]-dz*t); if (q < d) { d = q; l = a[2]+(b[2]-a[2])*t; } } return [d, l]; }
/* Alles jenseits des Kerns kommt kachelweise aus land.js */
const LAND = {};
function shape(x, z) {
  let h = rawH(x, z) + vn(x*.33, z*.33)*.35; { const d = Math.hypot(x-GLAS.x, z-GLAS.z); if (d < 25) h += (GLAS.y-h)*(1-smooth(14.5, 24, d)); }
  { const d = Math.hypot(x-MUEHLE[0], z-MUEHLE[1]); if (d < 16) h += (-.75-h)*(1-smooth(7, 15, d)); const f = FELD, dx = x-f.x, dz = z-f.z, u = Math.abs(dx*Math.cos(f.r)-dz*Math.sin(f.r))-f.nx/2, v = Math.abs(dx*Math.sin(f.r)+dz*Math.cos(f.r))-f.nz/2, q = Math.max(u, v); if (q < 4) h -= vn(x*.33, z*.33)*.35*(1-smooth(0, 4, q)); }
  for (const p of Object.values(PLACES)) if (p.flat) { const d = Math.hypot(x-p.x, z-p.z); h += (rawH(p.x, p.z)-h)*(1-smooth(p.flat*.75, p.flat*1.9, d)); }
  { const d = Math.max(Math.abs(x+40), Math.abs(z-44)); if (d < 12.5) h += (rawH(-40, 44)-h)*(1-smooth(7.9, 12.4, d)); } /* Grasgarten hinter dem Haus der Mutter */
  { const e = Math.hypot(x-BRAND.X, z-BRAND.Z); if (e < 14) h += (rawH(BRAND.X, BRAND.Z)-h)*(1-smooth(6.5, 13.5, e)); }
  { const e = Math.hypot(x-SCHMIEDE.x, z-SCHMIEDE.z); if (e < 15) h += (SCHMIEDE.y-h)*(1-smooth(8.5, 14.5, e)); }
  const hd = hohlDist(x, z); if (hd < 14) h += -2.1*(1-smooth(1.6, 4.6, hd)) + 1.3*smooth(2.5, 5.5, hd)*(1-smooth(6.5, 14, hd));
  const ld = Math.abs(x-124-(z+78)*.06); if (z > -112 && z < -44) h += 1.5*Math.exp(-ld*ld/7)*smooth(-112,-104,z)*(1-smooth(-52,-44,z)) - .7*Math.exp(-((ld-4.4)**2)/3)*(x > 124 ? 1 : 0);
  { let [d, l] = bachBei(x, z); if (d < 8) { d += (vn(x*.31+3, z*.27)-.5)*2.3*smooth(.4, 2, d); const u = Math.max(h, l+.25); h = l-.6+(u-l+.6)*smooth(1.0, 4.6, d); } const t = Math.hypot(x-TEICH[0], z-TEICH[1]); if (t < TEICH[2]+6) { const u = Math.max(h, TEICH[3]+.25), v = TEICH[3]-1.1; h = t < TEICH[2]+5 ? v+(u-v)*smooth(TEICH[2]*.45, TEICH[2]+3, t) : h; } }
  return LAND.form ? LAND.form(x, z, h) : h;
}
const grid = new Float32Array(N*N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid[j*N+i] = shape(i*STEP-HALF, j*STEP-HALF);
function H(x, z) { if (LAND.H && (x < -HALF || x > HALF || z < -HALF || z > HALF)) return LAND.H(x, z); const u = clamp((x+HALF)/STEP, 0, N-1.001), v = clamp((z+HALF)/STEP, 0, N-1.001), i = u|0, j = v|0, a = u-i, b = v-j, g = grid;
  return (g[j*N+i]*(1-a)+g[j*N+i+1]*a)*(1-b)+(g[j*N+N+i]*(1-a)+g[j*N+N+i+1]*a)*b; }
function terrainMesh() {
  const m = new Mesh();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i*STEP-HALF, z = j*STEP-HALF, g = (a, b) => grid[clamp(b,0,N-1)*N+clamp(a,0,N-1)];
    const n = V.norm([g(i-1,j)-g(i+1,j), 2*STEP, g(i,j-1)-g(i,j+1)]); m.v.push(x, grid[j*N+i], z, ...n, 1,1,1, MAT.terrain, 0,0); }
  for (let j = 0; j < N-1; j++) for (let i = 0; i < N-1; i++) { const a = j*N+i; m.i.push(a, a+N, a+1, a+1, a+N, a+N+1); }
  return m;
}
/* Bodenmaske: R Weg, G Fahrspur, B Waldboden */
function groundCanvas() {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), k = S/(2*HALF), X = v => (v+HALF)*k;
  c.fillStyle = 'rgb(0,0,235)'; c.fillRect(0, 0, S, S);
  const blob = (x, z, r, col) => { const g = c.createRadialGradient(X(x), X(z), 0, X(x), X(z), r*k); g.addColorStop(0, col+'1)'); g.addColorStop(.7, col+'.95)'); g.addColorStop(1, col+'0)'); c.fillStyle = g; c.fillRect(X(x)-r*k, X(z)-r*k, 2*r*k, 2*r*k); };
  blob(-4, 40, 62, 'rgba(0,0,0,'); blob(-36, 60, 30, 'rgba(0,0,0,'); blob(100, 64, 48, 'rgba(0,0,0,'); blob(76, -16, 36, 'rgba(0,0,0,'); blob(50, 48, 34, 'rgba(0,0,0,'); blob(92, 22, 28, 'rgba(0,0,0,'); blob(124,-78,16,'rgba(0,0,0,'); blob(130,36,20,'rgba(0,0,0,'); blob(39,-34,24,'rgba(0,0,0,'); blob(82,64,16,'rgba(0,0,0,'); blob(110,48,12,'rgba(0,0,0,'); blob(143,55,14,'rgba(0,0,0,'); blob(41,62,18,'rgba(0,0,0,'); for (let i = 0; i < BACH.length; i += 2) blob(BACH[i][0], BACH[i][1], 7, 'rgba(0,0,0,');
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  const line = (w, col, off = 0) => { for (const [a, b] of EDGES) { const f = FAINT.has(a+' '+b), A = NODES[a], B = NODES[b], L = Math.hypot(B[0]-A[0], B[1]-A[1]), nx = -(B[1]-A[1])/L, nz = (B[0]-A[0])/L;
      if (f && off) continue; c.strokeStyle = f ? 'rgba(130,0,0,.5)' : col; c.lineWidth = (f ? w*.45 : w)*k; c.beginPath();
      for (let s = 0; s <= 24; s++) { const t = s/24, wob = Math.sin(t*Math.PI)*(vn(A[0]+t*L*.12, A[1])-.5)*2.2 + off; c.lineTo(X(A[0]+(B[0]-A[0])*t+nx*wob), X(A[1]+(B[1]-A[1])*t+nz*wob)); } c.stroke(); } };
  c.filter = 'blur(2px)'; /* Kies im Bach */ for (const w of [4.6, 3.6]) { c.strokeStyle = 'rgba(120,0,0,1)'; c.lineWidth = w*k; c.beginPath(); BACH.forEach((p, i) => i ? c.lineTo(X(p[0]), X(p[1])) : c.moveTo(X(p[0]), X(p[1]))); c.stroke(); } line(4.4, 'rgba(120,0,0,.6)'); line(3, 'rgba(130,0,0,.8)'); line(.55, 'rgba(0,200,0,1)', .75); line(.55, 'rgba(0,200,0,1)', -.75);
  for (const [x, z, r] of [[0,38,15],[-32,56,6],[97,58,13],[71,-12,6],[-52,-58,11],[-113,-103,9],[123,35,6],[39,-34,9],[43.5,-40,5],[30.5,-40.5,5],[82,64,6],[80.5,58.5,5],[76,63.5,4]]) blob(x, z, r, 'rgba(215,0,0,');
  return cv;
}

/* ---------- Kollision ---------- */
const boxes = [], circles = [];
const cellKey = (x, z) => Math.floor(x/8)*8192+Math.floor(z/8), buckets = new Map();
/* Kästen liegen in einem 16-m-Raster, damit die große Welt nicht langsamer wird */
const KB = new Map(), KEINE = [], kb = (x, z) => KB.get(Math.floor(x/16)*8192+Math.floor(z/16)) || KEINE;
const addCircle = (x, z, r) => { const c = { x, z, r }; if (LAND.stumm) return c; circles.push(c); const k = cellKey(x, z); buckets.has(k) ? buckets.get(k).push(c) : buckets.set(k, [c]); return c; };
const addBox = (x, z, w, d, rot = 0, h = 5) => { const b = { x, z, w: w/2, d: d/2, c: Math.cos(rot), s: Math.sin(rot), h }; if (LAND.stumm) return b; boxes.push(b); const r = Math.hypot(w, d)/2+1.4; for (let i = Math.floor((x-r)/16); i <= Math.floor((x+r)/16); i++) for (let j = Math.floor((z-r)/16); j <= Math.floor((z+r)/16); j++) { const k = i*8192+j; KB.has(k) ? KB.get(k).push(b) : KB.set(k, [b]); } return b; };
/* Böden in Häusern: F liefert die Trittfläche, H das Gelände */
const floors = [], doors = [], innen = {};
function F(x, z) { const h = H(x, z); for (const f of floors) { const dx = x-f.x, dz = z-f.z; if (dx*dx+dz*dz > (f.R || 90)) continue; const lx = dx*f.c-dz*f.s, lz = dx*f.s+dz*f.c; if (Math.abs(lx) < f.w && Math.abs(lz) < f.d) return Math.max(h, f.y); if (Math.abs(lx-f.dx) < f.dw && lz >= f.d && lz < f.d+f.st) return Math.max(h, f.y+(h-f.y)*(lz-f.d)/f.st); } return h; }
const drin = (x, z) => floors.find(f => { const dx = x-f.x, dz = z-f.z; return dx*dx+dz*dz < (f.R || 90) && Math.abs(dx*f.c-dz*f.s) < f.w-.1 && Math.abs(dx*f.s+dz*f.c) < f.d-.1; }) || null;
function collide(p, r) {
  for (const b of kb(p.x, p.z)) { if (b.off || (b.bau && p.nassOk) || (p.hoch && b.h < 1.3)) continue; const dx = p.x-b.x, dz = p.z-b.z, lx = dx*b.c-dz*b.s, lz = dx*b.s+dz*b.c, ox = b.w+r-Math.abs(lx), oz = b.d+r-Math.abs(lz);
    if (ox > 0 && oz > 0) { let nx = lx, nz = lz; if (ox < oz) nx += Math.sign(lx||1)*ox; else nz += Math.sign(lz||1)*oz; p.x = b.x+nx*b.c+nz*b.s; p.z = b.z-nx*b.s+nz*b.c; } }
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const c of buckets.get(cellKey(p.x+i*8, p.z+j*8)) || []) { if (c.fein && !p.nassOk) continue; /* Felsen und Totholz der Waldausstattung halten nur den Spieler auf */ const dx = p.x-c.x, dz = p.z-c.z, d = Math.hypot(dx, dz), q = c.r+r; if (d < q && d > 1e-4) { p.x = c.x+dx/d*q; p.z = c.z+dz/d*q; } }
  if (LAND.halt) LAND.halt(p, r); else { p.x = clamp(p.x, -157, 157); p.z = clamp(p.z, -157, 157); }
}
const inBox = (x, y, z) => kb(x, z).some(b => { const dx = x-b.x, dz = z-b.z; return !b.off && b.h > 1.9 && Math.abs(dx*b.c-dz*b.s) < b.w+.15 && Math.abs(dx*b.s+dz*b.c) < b.d+.15 && y < H(b.x, b.z)+b.h; });
function sight(ax, az, bx, bz) { /* Durchlässigkeit 0..1 */
  const L = Math.hypot(bx-ax, bz-az), n = Math.ceil(L/1.2); let v = 1; const ya = H(ax, az)+1.6, yb = H(bx, bz)+1.1;
  for (let s = 1; s < n; s++) { const t = s/n, x = ax+(bx-ax)*t, z = az+(bz-az)*t, y = ya+(yb-ya)*t; if (inBox(x, y, z) || H(x, z) > y+.15) return 0;
    for (const c of buckets.get(cellKey(x, z)) || []) if (Math.hypot(x-c.x, z-c.z) < c.r+.35) v *= .6; }
  return v;
}

/* ---------- Bauten ---------- */
const C = { plaster: [.56,.505,.41], plaster2: [.47,.405,.31], beam: [.26,.17,.105], wood: [.42,.30,.19], grey: [.40,.35,.29], thatch: [.50,.41,.25], tile: [.50,.23,.14], stone: [.50,.46,.40], dark: [.10,.07,.05], iron: [.17,.17,.18] };
let st = new Mesh(); const STK = st, glow = [], smokes = [], fires = [], bushes = [], stacks = [];
const at = (x, z, rot, f, dy = 0) => { st.push(seq(M4.t(x, H(x, z)+dy, z), M4.ry(rot))); f(); st.pop(); };
const toW = (x, z, rot, lx, lz) => [x+lx*Math.cos(rot)+lz*Math.sin(rot), z-lx*Math.sin(rot)+lz*Math.cos(rot)];

function house(x, z, rot, o) {
  const { w, d, h, rh, tile, barn, plaster = C.plaster } = o, ph = o.ph || .8, ov = .55; let bodenY = 0; if (barn) { for (const a of [-1,0,1]) for (const b of [-1,0,1]) { const p = toW(x, z, rot, a*w/2, b*d/2); bodenY = Math.max(bodenY, H(...p)-H(x, z)); } bodenY += .05; }
  at(x, z, rot, () => {
    const wt = .22, dw = barn ? 2.4 : 1.02, dh = barn ? h*.92 : 1.96, ddx = barn ? 0 : o.door || 0, wm = barn ? MAT.board : MAT.plaster, wc = barn ? C.wood : plaster;
    const wand = (y0, y1, t, col, mat, unten) => { const hh = y1-y0, W2 = w+(t-wt)*.8, D2 = d+(t-wt)*.8; st.box(0, y0, -D2/2+t/2, W2, hh, t, col, mat); for (const s of [-1, 1]) st.box(s*(W2/2-t/2), y0, 0, t, hh, D2-2*t, col, mat);
      const l = -W2/2, a = ddx-dw/2, b = ddx+dw/2, e = W2/2; st.box((l+a)/2, y0, D2/2-t/2, a-l, hh, t, col, mat); st.box((b+e)/2, y0, D2/2-t/2, e-b, hh, t, col, mat); };
    if (barn) { wand(-1.4, ph, .38, C.stone, MAT.stone); st.box(0, -1.4, 0, w-.7, 1.4+bodenY, d-.7, [.40,.33,.22], MAT.thatch); st.box(ddx, -1.4, d/2-.1, dw, 1.4+bodenY, .4, C.stone, MAT.stone); } else st.box(0, -1.4, 0, w+.16, ph+1.4, d+.16, C.stone, MAT.stone);
    st.push(M4.t(0, ph, 0)); wand(0, h, wt, wc, wm); st.box(ddx, barn ? dh+.02 : dh, d/2-wt/2, dw, h-(barn ? dh+.02 : dh), wt, wc, wm);
    if (!barn) st.box(0, 0, 0, w-2*wt, .035, d-2*wt, [.46,.36,.25], MAT.board); st.box(0, h-.09, 0, w-2*wt, .09, d-2*wt, [.34,.26,.18], MAT.board); for (let i = 1; i < w/1.4; i++) st.box(-w/2+i*1.4, h-.27, 0, .15, .18, d-2*wt, C.beam, MAT.wood);
    const B = .19, beam = (cx, cy, cz, bw, bh, bd) => st.box(cx, cy, cz, bw, bh, bd, C.beam, MAT.wood);
    for (const s of [-1, 1]) {
      /* Vorn bleibt die Tür frei: Schwelle, Riegel und Ständer enden an den Türpfosten */
      const quer = (y, L, hh, t) => { if (barn || s < 0) return beam(0, y, s*d/2, L, hh, t); const a = ddx-.6, b = ddx+.6; beam((-L/2+a)/2, y, d/2, a+L/2, hh, t); beam((b+L/2)/2, y, d/2, L/2-b, hh, t); };
      quer(0, w+.1, B, .1); beam(0, h-B, s*d/2, w+.1, B, .1); for (const y of [0, h-B]) beam(s*w/2, y, 0, .1, B, d+.1);
      if (!barn) { quer(h*.52, w, .15, .09); beam(s*w/2, h*.52, 0, .09, .15, d); }
      const nx = Math.round(w/1.7), nz = Math.round(d/1.7);
      for (let i = 0; i <= nx; i++) { const sx = -w/2+w*i/nx; if (!barn && s > 0 && Math.abs(sx-ddx) < .72) beam(sx, 2.1, d/2, B, h-2.1, .11); else beam(sx, 0, s*d/2, B, h, .11); }
      for (let i = 0; i <= nz; i++) beam(s*w/2, 0, -d/2+d*i/nz, .11, h, B);
      if (!barn) for (const e of [-1, 1]) { /* Streben */
        const L = Math.hypot(w/nx, h*.52); st.push(seq(M4.t(e*(w/2-w/nx/2), h*.26, s*d/2), M4.rz(e*Math.atan2(w/nx, h*.52)))); st.box(0, -L/2, 0, .15, L, .085, C.beam, MAT.wood); st.pop();
        const L2 = Math.hypot(d/nz, h*.52); st.push(seq(M4.t(s*w/2, h*.26, e*(d/2-d/nz/2)), M4.rx(-e*Math.atan2(d/nz, h*.52)))); st.box(0, -L2/2, 0, .085, L2, .15, C.beam, MAT.wood); st.pop(); }
      const g = s*w/2; /* Giebel */
      if (s > 0) st.tri([g,h,d/2],[g,h,-d/2],[g,h+rh,0], barn ? C.wood : plaster, barn ? MAT.wood : MAT.plaster); else st.tri([g,h,-d/2],[g,h,d/2],[g,h+rh,0], barn ? C.wood : plaster, barn ? MAT.wood : MAT.plaster);
      beam(g, h, 0, .11, rh*.95, B); beam(g, h+rh*.45, 0, .1, .14, d*.52);
      if (!barn) { win(g+s*.03, h+rh*.12, .8, s*Math.PI/2, .55, .6); win(g+s*.03, h+rh*.12, -.8, s*Math.PI/2, .55, .6); }
    }
    /* Dach: zwei dicke Schalen */
    const col = tile ? C.tile : C.thatch, mt = tile ? MAT.tile : MAT.thatch, th = tile ? .14 : .36, hx = w/2+ov, ry = h+rh;
    for (const s of [-1, 1]) { /* Über der Haustür muss die Traufe hoch genug hängen */ const uv = s > 0 && !barn ? clamp((h-2.12)*(d/2)/rh, .25, ov) : ov, ez = d/2+uv, ey = h-uv*rh/(d/2), a = [-hx, ry+th, 0], b = [hx, ry+th, 0], c = [hx, ey+th*.7, s*ez], e = [-hx, ey+th*.7, s*ez], c2 = [hx, ey, s*(ez-.04)], e2 = [-hx, ey, s*(ez-.04)], a2 = [-hx, ry, 0], b2 = [hx, ry, 0];
      const q = (p, r, t, u) => s > 0 ? st.quad(p, r, t, u, col, mt) : st.quad(u, t, r, p, col, mt);
      q(e, c, b, a); q(a2, b2, c2, e2); q(e2, c2, c, e); q(c2, b2, b, c); q(a2, e2, e, a); }
    function win(wx, wy, wz, r, ww, wh) { st.push(seq(M4.t(wx, wy, wz), M4.ry(r))); st.box(0, -.07, 0, ww+.16, wh+.14, .07, C.beam, MAT.wood);
      st.quad([-ww/2,0,.045],[ww/2,0,.045],[ww/2,wh,.045],[-ww/2,wh,.045], [1,1,1], MAT.window); if (wy < h*.6 && !(wz < 0 && Math.abs(r) > 3 && Math.abs(wx-w*.22) < 1.15)) { const zi = -(.22+.05); st.quad([ww/2,0,zi],[-ww/2,0,zi],[-ww/2,wh,zi],[ww/2,wh,zi], [1,1,1], MAT.licht, [[0,0],[1,0],[1,1],[0,1]]); for (const e of [-1,1]) st.box(e*(ww/2+.04), -.05, zi-.01, .08, wh+.1, .06, C.beam, MAT.wood); st.box(0, wh, zi-.01, ww+.16, .08, .06, C.beam, MAT.wood); st.box(0, -.09, zi-.05, ww+.2, .06, .15, C.beam, MAT.wood); st.box(0, 0, zi-.005, .035, wh, .03, C.beam, MAT.wood); st.box(0, wh*.55, zi-.005, ww, .035, .03, C.beam, MAT.wood); }
      for (const e of [-1, 1]) st.box(e*(ww*.78+.06), -.03, .02, ww*.46, wh+.06, .05, [.24,.30,.22], MAT.wood); st.pop(); }
    const nx = Math.round(w/1.7), bay = w/nx, dx = o.door === undefined ? 0 : o.door;
    if (barn) { for (const e of [-1,1]) beam(e*1.3, -ph, d/2, .2, dh+.1, .26); beam(0, dh, d/2, 2.9, .22, .28); }
    else {
      for (const e of [-1,1]) beam(dx+e*.6, -.05, d/2, .16, 2.1, .2); beam(dx, 2.0, d/2, 1.36, .17, .2);
      for (let i = 0; i < 3; i++) st.box(dx, -ph-.02, d/2+.35+i*.3, 1.3, ph*(1-i/3), .32, C.stone, MAT.stone);
      for (let i = 0; i < nx; i++) { const cx = -w/2+bay*(i+.5); if (Math.abs(cx-dx) > 1.1) win(cx, h*.36, d/2+.03, 0, .68, .9); win(cx, h*.36, -d/2-.03, Math.PI, .68, .9); }
      for (const s of [-1, 1]) win(s*(w/2+.03), h*.36, 0, s*Math.PI/2, .68, .9);
      st.box(w*.22, h+.02, -.3, .72, rh+1.13, .72, C.stone, MAT.stone); { const hx = w*.22, hz = -d/2+.22; st.box(hx, 0, hz+.5, 1.5, .5, 1, C.stone, MAT.stone); for (const e of [-1,1]) st.box(hx+e*.66, .5, hz+.4, .18, .85, .8, C.stone, MAT.stone); st.box(hx, 1.35, hz+.42, 1.6, .16, .9, C.beam, MAT.wood); st.box(hx, 1.5, hz+.36, 1.15, h-1.6, .7, plaster, MAT.plaster); for (let i = 0; i < 4; i++) { st.push(seq(M4.t(hx, .56, hz+.5), M4.ry(i*.8), M4.rz(1.4))); st.cone(0, -.3, 0, .05, .045, .6, [.14,.10,.08], MAT.wood, 6); st.pop(); } st.cone(hx-.45, .5, hz+.75, .12, .15, .2, C.iron, 0, 10); }
      einrichten(o, w, d, h); st.box(w*.22, h+rh+1.1, -.3, .84, .12, .84, C.stone, MAT.stone);
    }
    st.pop();
  });
  { const th = .3, dw = barn ? 2.4 : 1.02, dx = barn ? 0 : o.door || 0, B = (lx, lz, ww, dd, hh = ph+h) => addBox(...toW(x, z, rot, lx, lz), ww, dd, rot, hh), y = H(x, z)+(barn ? bodenY : ph+.035);
    B(0, -d/2+th/2, w+.2, th); for (const s of [-1,1]) B(s*(w/2-th/2), 0, th, d+.2); B((-w/2+dx-dw/2)/2, d/2-th/2, dx-dw/2+w/2, th); B((w/2+dx+dw/2)/2, d/2-th/2, w/2-dx-dw/2, th);
    const f = { id: o.id, x, z, rot, c: Math.cos(rot), s: Math.sin(rot), w: w/2, d: d/2, y, dx, dw: dw/2+.15, st: barn ? 1.3 : 1.15, h, barn: !!barn }; floors.push(f);
    for (const e of barn ? [-1, 1] : [1]) { const hx = barn ? dx+e*dw/2 : dx-dw/2, m = toW(x, z, rot, barn ? dx+e*dw/4 : dx, d/2-.06), hi = toW(x, z, rot, hx, d/2-.06); doors.push({ id: o.id+(barn ? e : ''), haus: o.id, x: m[0], z: m[1], hx: hi[0], hz: hi[1], y: barn ? H(x, z)+bodenY : H(x, z)+ph, rot, e: barn ? -e : 1, w: barn ? dw/2 : dw, h: barn ? ph+h*.92-bodenY : 1.94, barn, zu: true, a: 0, box: addBox(m[0], m[1], barn ? dw/2 : dw, .16, rot, ph+dhOf(barn, h)) }); }
    if (!barn) { const hp = toW(x, z, rot, w*.22, -d/2+.72), fire = [hp[0], y+.55, hp[1], .42]; fire.innen = o.id; fires.push(fire); B(w*.22, -d/2+.7, 1.5, 1, 1.2); glow.push({ p: [hp[0]+Math.sin(rot)*.5, y+1.0, hp[1]+Math.cos(rot)*.5], r: 8, c: [2.0,.95,.34], fire: 1, innen: o.id }); innen[o.id] = { herd: hp, y }; for (const [k, [lx, lz, ww, dd, hh]] of Object.entries(MOEBEL[o.id] || {})) { innen[o.id][k] = toW(x, z, rot, lx, lz); if (ww) B(lx, lz, ww, dd, hh); } } }
  if (!barn) { const s = toW(x, z, rot, w*.22, -.3); if (o.smoke !== false) smokes.push([s[0], H(x, z)+ph+h+rh+1.3, s[1], .5]); const g = toW(x, z, rot, dx0(o), d/2+1.6); glow.push({ p: [g[0], H(...g)+2, g[1]], r: 8, c: [1.1,.55,.2], night: 1 }); }
}
const dx0 = o => o.door || 0;
function dhOf(barn, h) { return barn ? h*.92 : 1.96; }
/* Einrichtung: [x, z, Breite, Tiefe, Höhe der Sperre] im Hausmaß */
var MOEBEL;
MOEBEL = {
  heim: { bett: [-2.25, -1.35, 1, 1.9, .6], bett2: [-1.05, -1.35, .95, 1.9, .6], tisch: [1.75, 1.25, 1.2, .75, .8], truhe: [-2.35, 1.5, .85, .5, .6], regal: [2.65, -.2, .3, 1.1, 1.8] },
  brand: { bett: [-2.25, -1.35, 1, 1.9, .6], bett2: [-1.05, -1.35, .95, 1.9, .6], tisch: [1.9, 1.2, 1.2, .75, .8], truhe: [-2.35, 1.5, .85, .5, .6] },
  hof:  { bett: [-4.5, -2.4, 1.1, 2, .6], bett2: [-3.1, -2.4, 1.1, 2, .6], tisch: [3.0, 1.6, 2, .8, .8], truhe: [-4.7, 1.4, .5, .9, .6], regal: [5.05, -.6, .35, 1.4, 1.9], fass: [-.6, -2.9, .8, .8, .9] },
  wirt: { theke: [-3.2, -2.1, 3.6, .7, 1.1], tisch: [-3.6, 1.4, 2, .8, .8], tisch2: [3.6, 1.7, 2, .8, .8], regal: [-3.2, -3.75, 3, .35, 1.9], fass: [-6, -2.9, .9, .9, .9], fass2: [-6, -1.8, .9, .9, .9], truhe: [6.2, .6, .5, .9, .6] },
  muehle: { mahlgang: [-2.3, -1.4, 2, 2, 1.3], tisch: [2.9, 1.7, 1.2, .75, .8], bett: [3.7, -2.2, 1, 1.9, .6], fass: [-3.7, 2.4, .8, .8, .9] },
  kate: { bett: [-2.7, -1.5, 1, 1.9, .6], webstuhl: [1.9, .9, 1.7, 1.3, 1.7], tisch: [-2.2, 1.6, 1.2, .7, .8], truhe: [-.9, -2.0, .85, .5, .6] }
};
function einrichten(o, w, d, h) { const m = MOEBEL[o.id]; if (!m) return; const wo = C.wood, bm = C.beam, lein = [.72,.68,.58];
  const topf = (x, y, z, r = .06, hh = .14, c = [.45,.30,.20]) => st.cone(x, y, z, r, r*1.15, hh, c, 0, 10);
  for (const [k, [x, z, bw, bd]] of Object.entries(m)) {
    if (k.startsWith('bett')) { for (const e of [-1,1]) { st.box(x+e*(bw/2-.04), .12, z, .07, .30, bd, wo, MAT.wood); st.box(x, .1, z+e*(bd/2-.04), bw, e < 0 ? .75 : .45, .07, wo, MAT.wood); for (const f of [-1,1]) st.box(x+e*(bw/2-.05), 0, z+f*(bd/2-.05), .09, .5, .09, bm, MAT.wood); } st.box(x, .25, z, bw-.12, .16, bd-.14, [.52,.44,.27], MAT.cloth); st.sph(x, .43, z-bd/2+.28, bw*.36, .09, .18, lein, MAT.cloth, 12, 6); st.sph(x, .39, z+.22, bw*.47, .12, bd*.36, k === 'bett' ? [.33,.22,.16] : [.26,.30,.24], MAT.cloth, 16, 8); }
    else if (k.startsWith('tisch')) { st.box(x, .72, z, bw, .06, bd, wo, MAT.wood); for (const a of [-1,1]) for (const b of [-1,1]) st.box(x+a*(bw/2-.1), .03, z+b*(bd/2-.1), .09, .7, .09, bm, MAT.wood); for (const b of [-1,1]) { st.box(x, .42, z+b*(bd/2+.3), bw*.92, .05, .26, wo, MAT.wood); for (const a of [-1,1]) st.box(x+a*bw*.38, .03, z+b*(bd/2+.3), .07, .4, .22, bm, MAT.wood); } topf(x-.25, .78, z+.05, .05, .13); topf(x+.3, .78, z-.12, .09, .06, wo); st.sph(x+.05, .82, z-.05, .14, .07, .11, [.36,.22,.12], MAT.cloth, 12, 6); }
    else if (k === 'truhe') { st.box(x, .03, z, bw, .42, bd, [.34,.23,.14], MAT.wood); st.box(x, .45, z, bw+.05, .07, bd+.05, [.40,.28,.17], MAT.wood); for (const a of [-.28,.28]) st.box(x+(bw > bd ? a : 0), .04, z+(bw > bd ? 0 : a), bw > bd ? .05 : bw+.03, .44, bw > bd ? bd+.03 : .05, C.iron); }
    else if (k === 'regal') { const q = bw > bd; for (const y of [.5, 1.05, 1.6]) { st.box(x, y, z, bw, .04, bd, wo, MAT.wood); for (let i = 0; i < 5; i++) { const t = (i-2)*.21*(q ? bw/1.2 : bd/1.2); topf(x+(q ? t : 0), y+.04, z+(q ? 0 : t), .05+.02*(i%3), .11+.05*(i*7%3), i%2 ? [.42,.28,.18] : [.36,.35,.32]); } } for (const e of [-1,1]) st.box(x+(q ? e*bw/2 : 0), .03, z+(q ? 0 : e*bd/2), q ? .05 : bw, 1.75, q ? bd : .05, bm, MAT.wood); }
    else if (k.startsWith('fass')) { st.cone(x, .03, z, .32, .40, .5, wo, MAT.wood, 14); st.cone(x, .53, z, .40, .32, .5, wo, MAT.wood, 14); for (const y of [.15,.5,.85]) st.cone(x, y, z, .405, .405, .05, C.iron, 0, 14); }
    else if (k === 'theke') { st.box(x, .03, z, bw, .95, bd*.7, wo, MAT.wood); st.box(x, .98, z, bw+.15, .07, bd, bm, MAT.wood); for (const a of [-1.2,-.4,.5,1.3]) topf(x+a, 1.05, z, .055, .16, [.44,.42,.38]); }
    else if (k === 'mahlgang') { for (const a of [-1,1]) for (const b of [-1,1]) st.box(x+a*.8, .03, z+b*.8, .16, .75, .16, bm, MAT.wood); st.box(x, .72, z, 1.9, .1, 1.9, wo, MAT.wood); for (let i = 0; i < 4; i++) st.sph(x-1.25+(i%2)*.1, .3+.0*i, z-.7+i*.5, .26, .36, .24, [.62,.54,.40], MAT.cloth, 10, 7); }
    else if (k === 'webstuhl') { for (const a of [-1,1]) for (const b of [-1,1]) st.box(x+a*bw/2, .03, z+b*bd/2, .11, 1.65, .11, bm, MAT.wood); for (const b of [-1,1]) st.box(x, 1.58, z+b*bd/2, bw+.2, .1, .12, bm, MAT.wood); for (const a of [-1,1]) { st.box(x+a*bw/2, 1.45, z, .09, .1, bd, bm, MAT.wood); st.box(x+a*bw/2, .7, z, .09, .1, bd, bm, MAT.wood); } st.push(seq(M4.t(x-bw/2, .78, z+bd/2), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .09, .09, bw, lein, MAT.cloth, 12); st.pop(); st.quad([x-.6,.86,z+bd/2],[x+.6,.86,z+bd/2],[x+.6,.98,z-bd/2],[x-.6,.98,z-bd/2], lein, MAT.cloth); st.box(x, .8, z+.1, 1.35, .45, .05, wo, MAT.wood); st.box(x, .45, z+bd/2+.35, .9, .05, .28, wo, MAT.wood); }
  } }

function fence(pts, gap = 2.1) { for (let i = 0; i < pts.length-1; i++) { const [a, b] = [pts[i], pts[i+1]], L = Math.hypot(b[0]-a[0], b[1]-a[1]), n = Math.max(1, Math.round(L/gap)), rot = Math.atan2(-(b[1]-a[1]), b[0]-a[0]);
  for (let k = 0; k < n; k++) { const x0 = a[0]+(b[0]-a[0])*k/n, z0 = a[1]+(b[1]-a[1])*k/n, x1 = a[0]+(b[0]-a[0])*(k+1)/n, z1 = a[1]+(b[1]-a[1])*(k+1)/n, y0 = H(x0, z0), y1 = H(x1, z1), l = L/n;
    at(x0, z0, rot, () => { st.box(0, -.3, 0, .13, 1.45, .13, C.grey, MAT.wood); for (const y of [.45, .92]) { st.push(seq(M4.t(0, y, 0), M4.rz(Math.atan2(y1-y0, l)))); st.box(l/2, R(-.04,.04), .08, Math.hypot(l, y1-y0)+.25, .1, .055, C.grey, MAT.wood); st.pop(); } }); }
  addBox((a[0]+b[0])/2, (a[1]+b[1])/2, L, .25, rot, 1); } }
function log(x, z, rot, L, r, col = [.36,.26,.17], y = 0) { at(x, z, rot, () => { st.push(seq(M4.t(-L/2, r+y, 0), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, r, r*.9, L, col, MAT.wood, 9); st.pop(); }); }
function woodpile(x, z, rot, w = 3) { at(x, z, rot, () => { for (let j = 0; j < 5; j++) for (let i = 0; i < w/.26-j%2; i++) { st.push(seq(M4.t(-w/2+.13+i*.26+(j%2)*.13, .13+j*.22, -.5), M4.rx(Math.PI/2))); st.cone(0, 0, 0, .125, .125, R(.85,1), pick([[.50,.37,.24],[.42,.30,.19],[.36,.27,.19]]), MAT.wood, 6); st.pop(); } }); addBox(x, z, w, 1.1, rot, 1.2); }
const barrel = (x, z) => { at(x, z, R(0,6), () => { st.cone(0, 0, 0, .3, .36, .45, C.wood, MAT.wood, 12); st.cone(0, .45, 0, .36, .3, .45, C.wood, MAT.wood, 12); for (const y of [.12,.42,.74]) st.cone(0, y, 0, .365, .365, .05, C.iron, 0, 12); }); addCircle(x, z, .38); };
function bench(x, z, rot, table) { at(x, z, rot, () => { if (table) { st.box(0, .72, 0, 2, .08, .8, C.wood, MAT.wood); for (const s of [-1,1]) st.box(s*.75, 0, 0, .12, .72, .6, C.beam, MAT.wood); for (const k of [-.5,.2,.6]) st.cone(k, .8, R(-.2,.2), .06, .055, .15, [.45,.42,.38], 0, 8); }
  for (const s of table ? [-1,1] : [0]) { st.box(0, .42, s*.8, 2, .07, .3, C.wood, MAT.wood); for (const e of [-1,1]) st.box(e*.8, 0, s*.8, .1, .42, .26, C.beam, MAT.wood); } }); addBox(x, z, 2, table ? .8 : .3, rot, .7); }
const felsen = [];
const rock = (x, z, r) => { at(x, z, R(0,6), () => { const a = R(0,9); st.sph(0, r*.2, 0, r, r*.75, r*.85, [.42,.40,.35], MAT.stone, 9, 6, n => .85+.3*vn(n[0]*2+a, n[1]*2+n[2])); }); if (r > .5) addCircle(x, z, r*.8); };
function campfire(x, z, s = 1, neu) { if (!neu) at(x, z, 0, () => { for (let i = 0; i < 9; i++) { const a = i/9*6.28; st.sph(Math.cos(a)*.62*s, .06, Math.sin(a)*.62*s, .17, .14, .15, [.30,.28,.26], MAT.stone, 7, 5); } for (let i = 0; i < 4; i++) { st.push(seq(M4.t(0, .1, 0), M4.ry(i*.8), M4.rz(1.25))); st.cone(0, -.5, 0, .07, .06, 1, [.14,.10,.08], MAT.wood, 6); st.pop(); } }); { const f = [x, H(x, z)+.15, z, s]; f.neu = neu; fires.push(f); } glow.push({ p: [x, H(x, z)+(neu ? .72 : 1), z], r: 15*s, c: [2.6,1.15,.36], fire: 1 }); addCircle(x, z, .8*s); }

/* Gögelhof */
house(-13, 44, .35+Math.PI, { id: 'hof', w: 11, d: 7.4, h: 2.9, rh: 4.4, door: 1.2 });
house(15, 50, -.42+Math.PI, { id: 'scheune', w: 12.5, d: 7.6, h: 3.4, rh: 4.8, barn: true });
house(17, 27, 1.35+Math.PI, { id: 'stall', w: 6, d: 4.6, h: 2.3, rh: 2.8, barn: true });
/* Gemauerter Ring mit Innenwand und Deckplatten */
const ring = (m, x, y, z, ro, ri, h, n, c, mat, platte) => { for (let i = 0; i < n; i++) { const a = i/n*Math.PI*2, b = (i+1)/n*Math.PI*2, k = (r, w, e) => [x+Math.cos(w)*r, y+e, z+Math.sin(w)*r], t = .94+.10*vn(i*3.7, ro*9), f = c.map(v => v*t), u = q => [[q*b, 0], [q*a, 0], [q*a, h], [q*b, h]]; m.quad(k(ro, b, 0), k(ro, a, 0), k(ro, a, h), k(ro, b, h), f, mat, u(ro)); m.quad(k(ri, a, 0), k(ri, b, 0), k(ri, b, h), k(ri, a, h), f.map(v => v*.8), mat, u(ri).map(q => [-q[0], q[1]])); if (!platte) { m.quad(k(ro, b, h), k(ro, a, h), k(ri, a, h), k(ri, b, h), f, mat); continue; } const d = .012, e = h+platte*(.92+.16*vn(i*5.1, 3)), R1 = ro+.07, R0 = ri-.03, A = a+d, B = b-d; m.quad(k(R1, B, e), k(R1, A, e), k(R0, A, e), k(R0, B, e), f, mat); m.quad(k(R1, B, h-.01), k(R1, A, h-.01), k(R1, A, e), k(R1, B, e), f, mat); m.quad(k(R0, A, h-.01), k(R0, B, h-.01), k(R0, B, e), k(R0, A, e), f, mat); m.quad(k(R1, A, h-.01), k(R0, A, h-.01), k(R0, A, e), k(R1, A, e), f, mat); m.quad(k(R0, B, h-.01), k(R1, B, h-.01), k(R1, B, e), k(R0, B, e), f, mat); m.quad(k(R1, A, h-.01), k(R1, B, h-.01), k(R0, B, h-.01), k(R0, A, h-.01), f, mat); } };
/* Ziehbrunnen: Mauerring, Wasser in der Tiefe, Haspel mit Kurbel und Seil, Eimer auf dem Rand, Schindeldach */
at(1, 40, 0, () => { ring(st, 0, -.35, 0, 1.0, .72, 1.10, 18, C.stone, MAT.stone, .11); st.cone(0, -.30, 0, .73, .73, .32, [.018,.030,.034], 0, 20); for (const s of [-1,1]) { st.box(s*.93, .72, 0, .15, 1.75, .15, C.beam, MAT.wood); for (const e of [-1,1]) { st.push(seq(M4.t(s*.93, 2.0, 0), M4.rx(e*.95))); st.box(0, 0, 0, .09, .62, .09, C.beam, MAT.wood); st.pop(); } }
  st.push(seq(M4.t(-1.16, 1.62, 0), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .035, .035, 2.34, C.wood, MAT.wood, 8); st.cone(0, .42, 0, .10, .10, 1.5, C.wood, MAT.wood, 12); for (let i = 0; i < 9; i++) st.cone(0, 1.02+i*.036, 0, .118, .118, .034, [.52,.43,.28], MAT.cloth, 12); st.pop();
  st.push(seq(M4.t(1.17, 1.62, 0), M4.rx(.7))); st.box(.02, 0, 0, .05, .36, .06, C.iron); st.pop(); st.push(seq(M4.t(1.17, 1.62+.36*Math.cos(.7), .36*Math.sin(.7)), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .022, .022, .26, C.wood, MAT.wood, 7); st.pop();
  st.cone(.02, .82, .11, .011, .011, .80, [.52,.43,.28], MAT.cloth, 6); /* Eimer hängt über der Öffnung */ ring(st, .02, .42, .11, .165, .140, .28, 12, C.wood, MAT.wood); st.cone(.02, .42, .11, .140, .140, .03, C.wood, MAT.wood, 12); for (const y of [.46, .62]) ring(st, .02, y, .11, .171, .160, .025, 12, C.iron, 0); for (const s of [-1,1]) { st.push(seq(M4.t(.02+s*.15, .70, .11), M4.rz(s*.80))); st.cone(0, 0, 0, .008, .008, .215, C.iron, 0, 5); st.pop(); }
  st.box(0, 2.93, 0, 2.5, .11, .11, C.beam, MAT.wood); for (const s of [-1,1]) st.box(0, 2.40, s*.52, 2.3, .10, .10, C.beam, MAT.wood); for (const x of [-1.1,-.37,.37,1.1]) for (const s of [-1,1]) { st.push(seq(M4.t(x, 3.0, 0), M4.rx(s*2.27))); st.box(0, 0, 0, .07, 1.05, .07, C.beam, MAT.wood); st.pop(); }
  for (const s of [-1,1]) for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const u0 = -1.32+i*.294+.006, u1 = u0+.282, t0 = r/5, t1 = Math.min(1, t0+.27), q = t => [3.085-t*.78+.03*(1-(t-t0)/.27), s*t*.90], [y0, z0] = q(t0), [y1, z1] = q(t1), f = .82+.36*vn(i*4.3+r*7, s*3+5), c = [.30*f,.235*f,.165*f], A = [u0, y1, z1], B_ = [u1, y1, z1], C_ = [u1, y0, z0], D = [u0, y0, z0]; if (s > 0) { st.quad(A, B_, C_, D, c, MAT.wood); st.quad(D.map((v, k) => k === 1 ? v-.02 : v), C_.map((v, k) => k === 1 ? v-.02 : v), B_.map((v, k) => k === 1 ? v-.02 : v), A.map((v, k) => k === 1 ? v-.02 : v), c.map(v => v*.6), MAT.wood); } else { st.quad(B_, A, D, C_, c, MAT.wood); st.quad(C_.map((v, k) => k === 1 ? v-.02 : v), D.map((v, k) => k === 1 ? v-.02 : v), A.map((v, k) => k === 1 ? v-.02 : v), B_.map((v, k) => k === 1 ? v-.02 : v), c.map(v => v*.6), MAT.wood); } } });
addCircle(1, 40, 1.05);
woodpile(9.5, 40.5, -.42, 4); at(7.2, 37, 0, () => { st.cone(0, 0, 0, .34, .31, .55, C.wood, MAT.wood, 10); }); addCircle(7.2, 37, .36);
at(-5, 53, .3, () => { st.cone(0, 0, 0, 1.7, 1.3, .7, [.19,.13,.08], MAT.thatch, 12); }); addCircle(-5, 53, 1.7);
fence([[-22,27.5],[-20,22],[-8,17.5],[2,19]]); fence([[12,19],[24,21],[27,34]]); fence([[24,58],[10,63],[-6,62],[-17,55]]);
barrel(-7, 38.6); barrel(-6.2, 39.2); bench(-10.6, 37.6, .35);
for (const [x, z, r] of [[17.6,52.2,1.5],[13.4,54.2,1.2],[122,60.4,1.4],[19.2,28.6,.8]]) { at(x, z, x, () => st.sph(0, .1, 0, r, r*.75, r*.9, [.50,.42,.24], MAT.thatch, 14, 8, n => .88+.25*vn(n[0]*3+x, n[2]*3+n[1]*2)), F(x, z)-H(x, z)); addCircle(x, z, r*.8); }
/* Häuslein */
house(-39, 62, .9, { id: 'heim', w: 6.2, d: 4.8, h: 2.5, rh: 2.9, ph: .45, plaster: C.plaster2 });
woodpile(-34, 66, .4, 2.2); fence([[-48,52],[-46,70],[-34,73],[-28,64]]); bench(-34.4, 57.9, .9);
at(-44.4, 57.4, 0, () => { st.cone(0, 0, 0, .34, .31, .5, C.wood, MAT.wood, 10); }); addCircle(-44.4, 57.4, .36);
/* Waspenhof */
house(103, 72, -.12+Math.PI, { id: 'wirt', w: 14, d: 8.4, h: 3.2, rh: 5, tile: true, ph: 1, door: 0 });
house(119, 58, 1.35+Math.PI, { id: 'wscheune', w: 9, d: 6, h: 3, rh: 3.6, barn: true });
bench(97, 61.6, -.12, true); bench(107.5, 61, -.05, true); barrel(111, 65.6); barrel(112, 65.8); barrel(111.4, 66.5);
at(98.2, 67.6, -.12, () => { st.box(0, 0, 0, .14, 3.6, .14, C.beam, MAT.wood); st.box(.65, 3.3, 0, 1.3, .1, .1, C.beam, MAT.wood); st.box(.8, 2.45, 0, .8, .75, .05, [.42,.13,.09], MAT.wood); st.cone(.8, 2.68, .03, .13, .1, .3, [.75,.62,.3], 0, 10); });
fence([[84,72],[86,80],[100,83],[116,80]]);
/* Kate am Rain */
house(77, -21, -.35, { id: 'kate', w: 7, d: 5.2, h: 2.5, rh: 3.1, ph: .5, plaster: C.plaster2, door: -.6 });
fence([[84,-12],[88,-24],[80,-32],[68,-30]]); bench(72.6, -16.6, -.35);
at(82, -12, .3, () => { for (const s of [-1.6,1.6]) st.box(s, 0, 0, .1, 1.9, .1, C.grey, MAT.wood); st.box(0, 1.75, 0, 3.3, .03, .03, C.grey); st.quad([-1.2,.75,.02],[.9,.75,.02],[.9,1.75,.02],[-1.2,1.75,.02], [.80,.77,.68], MAT.cloth); st.quad([.9,.75,.0],[-1.2,.75,.0],[-1.2,1.75,.0],[.9,1.75,.0], [.80,.77,.68], MAT.cloth); });
/* Bachmühle */
house(MUEHLE[0], MUEHLE[1], -Math.PI/2, { id: 'muehle', w: 9, d: 7, h: 2.9, rh: 3.9, tile: true, ph: .5, door: .6 });
at(126.2, 30.0, .2, () => { for (let i = 0; i < 5; i++) st.sph(i%3*.55, .28+(i > 2 ? .5 : 0), (i > 2 ? .1 : 0), .30, .36, .24, [.60,.52,.38], MAT.cloth, 10, 7); }); addCircle(126.7, 30, .9);
/* Glashütte: offene Halle mit rundem Hafenofen, daneben der Pottaschensieder */
const glasW = (lx, lz) => toW(GLAS.x, GLAS.z, GLAS.rot, lx, lz);
at(GLAS.x, GLAS.z, GLAS.rot, () => { const { w, d, h, first } = GLAS, bm = C.beam, wo = C.wood, W2 = w/2, D2 = d/2, lehm = [.47,.36,.27], russ = [.23,.19,.16];
  st.box(0, -.25, 0, w-.3, .29, d-.3, [.40,.35,.29], MAT.stone);
  for (const x of [-6.35,-3.2,0,3.2,6.35]) { for (const s of [-1,1]) { st.box(x, -.3, s*D2, .26, h+.3, .26, bm, MAT.wood); st.box(x, -.3, s*D2, .5, .42, .5, C.stone, MAT.stone); const L = Math.hypot(D2-.3, first-h); st.push(seq(M4.t(x, h-.05, s*D2), M4.rx(-s*Math.atan2(D2-.3, first-h)))); st.box(0, 0, 0, .17, L, .2, bm, MAT.wood); st.pop(); for (const e of [-1,1]) if (Math.abs(x+e*.6) < 6.4) { st.push(seq(M4.t(x+e*.95, h-.05, s*D2), M4.rz(e*2.36))); st.box(0, 0, 0, .13, 1.32, .13, bm, MAT.wood); st.pop(); } } st.box(x, h, 0, .2, .24, d+.4, bm, MAT.wood); st.box(x, h+2.2, 0, .15, .18, d*.52, bm, MAT.wood); }
  for (const s of [-1,1]) st.box(0, h-.02, s*D2, w+.7, .24, .24, bm, MAT.wood); st.box(0, 0, -D2+.02, w, 2.35, .07, C.grey, MAT.wood); for (const s of [-1,1]) st.box(s*W2, 0, -2.6, .07, 2.35, 4.2, C.grey, MAT.wood);
  /* Dach mit offenem First, darüber ein kleiner Reiter für den Rauch */
  const schale = (y0, z0, y1, z1, hx, th) => { for (const s of [-1,1]) { const q = (a, b, c, e) => s > 0 ? st.quad(a, b, c, e, C.thatch, MAT.thatch) : st.quad(e, c, b, a, C.thatch, MAT.thatch), A = [-hx, y1+th, s*z1], B2 = [hx, y1+th, s*z1], Q = [hx, y0+th*.7, s*z0], E = [-hx, y0+th*.7, s*z0], a = [-hx, y1, s*z1], b = [hx, y1, s*z1], c = [hx, y0, s*(z0-.04)], e = [-hx, y0, s*(z0-.04)]; q(E, Q, B2, A); q(a, b, c, e); q(e, c, Q, E); q(c, b, B2, Q); q(a, e, E, A); q(b, a, A, B2); } };
  schale(h-.42, D2+.75, first-.35, .62, W2+.6, .32); schale(first+.25, 1.35, first+1.05, 0, W2*.55, .2); for (const x of [-3.3,0,3.3]) for (const s of [-1,1]) st.box(x, first-.5, s*.62, .13, 1.2, .13, bm, MAT.wood);
  for (const s of [-1,1]) { const x = s*(W2+.1), p = [[x, h, D2], [x, h, -D2], [x, first-.5, 0]]; st.tri(...(s > 0 ? p : [p[1], p[0], p[2]]), C.grey, MAT.wood); const q = [[x-s*.03, h, -D2], [x-s*.03, h, D2], [x-s*.03, first-.5, 0]]; st.tri(...(s > 0 ? q : [q[1], q[0], q[2]]), [.22,.17,.13], MAT.wood); }
  /* Hafenofen */
  st.cone(0, 0, 0, 2.0, 1.86, 1.0, C.stone, MAT.stone, 24); st.cone(0, 0, 0, 2.35, 2.35, .28, C.stone, MAT.stone, 24); st.sph(0, 1.0, 0, 1.74, 1.55, 1.74, lehm, MAT.plaster, 28, 14, n => .985+.03*vn(n[0]*6+3, n[2]*6+n[1]*5)); st.cone(0, 2.42, 0, .42, .34, .32, russ, MAT.stone, 14); st.cone(0, 2.745, 0, .27, .27, .01, [1,.45,.12], MAT.glow, 12);
  for (let k = 0; k < 6; k++) { st.push(M4.ry(k*Math.PI/3)); for (const e of [-1,1]) st.box(e*.32, 1.02, 1.62, .17, .62, .36, C.stone, MAT.stone); st.box(0, 1.60, 1.60, .82, .17, .40, C.stone, MAT.stone); st.box(0, .96, 1.72, .9, .09, .46, [.36,.33,.30], MAT.stone); st.quad([-.24,1.05,1.735],[.24,1.05,1.735],[.24,1.60,1.735],[-.24,1.60,1.735], [.95,.36,.08], MAT.glow); st.pop(); }
  st.push(M4.ry(Math.PI/6)); st.box(0, .02, 1.98, .9, .62, .12, russ, MAT.stone); st.quad([-.28,.06,2.045],[.28,.06,2.045],[.28,.52,2.045],[-.28,.52,2.045], [1,.38,.10], MAT.glow); st.pop();
  /* Kühlofen */
  st.box(-4.6, 0, -2.7, 2.3, 1.15, 1.9, C.stone, MAT.stone); st.push(seq(M4.t(-5.7, 1.1, -2.7), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .93, .93, 2.2, lehm, MAT.plaster, 20); st.pop(); st.box(-4.6, .55, -1.735, .95, .75, .06, russ, MAT.stone); st.quad([-5.0,.62,-1.70],[-4.2,.62,-1.70],[-4.2,1.2,-1.70],[-5.0,1.2,-1.70], [.55,.16,.05], MAT.glow);
  /* Gemengetrog, Werktisch, Regal, Pfeifenständer, Kisten */
  st.box(-4.9, .12, 1.9, 1.0, .5, 2.0, wo, MAT.wood); st.box(-4.9, .5, 1.9, .84, .14, 1.84, [.80,.76,.66], 0); st.sph(-4.9, .62, 1.7, .36, .13, .62, [.84,.80,.71], 0, 12, 6);
  st.box(4.9, .74, .4, .9, .07, 2.0, wo, MAT.wood); for (const a of [-1,1]) for (const b of [-1,1]) st.box(4.9+a*.36, .03, .4+b*.88, .1, .72, .1, bm, MAT.wood); st.box(4.8, .81, .9, .4, .05, .5, [.42,.40,.38], MAT.stone);
  for (const x of [2.6,4.1,5.6]) st.box(x, .03, -4.4, .1, 2.0, .42, bm, MAT.wood); for (const y of [.42,.98,1.54]) st.box(4.1, y, -4.4, 3.2, .05, .46, wo, MAT.wood);
  st.box(1.3, .55, -4.45, 1.5, .07, .12, bm, MAT.wood); st.box(1.3, 1.25, -4.52, 1.5, .07, .12, bm, MAT.wood); for (let i = 0; i < 4; i++) { st.push(seq(M4.t(.8+i*.33, .04, -4.2), M4.rx(-.17))); st.cone(0, 0, 0, .013, .013, 1.4, [.20,.19,.19], 0, 7); st.cone(0, .85, 0, .021, .021, .4, wo, MAT.wood, 7); st.pop(); }
  for (const [x, z, r] of [[5.5,3.4,.2],[4.55,3.75,-.1],[5.35,3.45,.5]].slice(0,2)) { st.push(seq(M4.t(x, .04, z), M4.ry(r))); st.box(0, 0, 0, .82, .46, .56, wo, MAT.wood); st.sph(0, .46, 0, .36, .09, .24, [.66,.55,.32], MAT.thatch, 12, 6); st.pop(); }
  st.sph(-2.9, .02, 3.6, .55, .14, .4, [.22,.30,.24], 0, 9, 5);
  /* Pottaschensieder */
  for (const [x, z] of [[8.6,-2.9],[12.6,-2.9],[8.6,1.1],[12.6,1.1]]) st.box(x, -.4, z, .17, (z < 0 ? 2.3 : 2.95)+.4, .17, bm, MAT.wood); { const a = [8.1,3.05,1.7], b = [13.1,3.05,1.7], c = [13.1,2.2,-3.5], e = [8.1,2.2,-3.5], u = v => [v[0], v[1]-.09, v[2]]; st.quad(a, b, c, e, C.grey, MAT.wood); st.quad(u(e), u(c), u(b), u(a), [.24,.19,.14], MAT.wood); for (const y of [0,1]) st.box(10.6, (y ? 2.9 : 2.2), y ? 1.1 : -2.9, 4.6, .14, .14, bm, MAT.wood); }
  st.cone(10.6, -.1, -.5, 1.0, .92, .82, C.stone, MAT.stone, 20); st.cone(10.6, .62, -.5, .70, .86, .34, [.13,.13,.14], 0, 22, 0, false); st.cone(10.6, .955, -.5, .87, .90, .035, [.16,.16,.17], 0, 22); st.quad([10.35,.05,.475],[10.85,.05,.475],[10.85,.42,.46],[10.35,.42,.46], [1,.42,.12], MAT.glow); st.box(10.6, .45, .46, .7, .1, .12, C.stone, MAT.stone);
  for (const x of [8.9,12.0]) for (const z of [-2.6,-1.9]) st.box(x < 10 ? 9.35 : 11.95, 0, z, 1.1, .5, .12, bm, MAT.wood); for (const x of [9.35,11.95]) { st.cone(x, .5, -2.25, .46, .54, .75, wo, MAT.wood, 18); for (const y of [.62,1.08]) st.cone(x, y, -2.25, .52, .53, .05, C.iron, 0, 18, 0, false); st.cone(x, 1.17, -2.25, .5, .5, .01, [.42,.40,.38], 0, 18); st.cone(x, -.02, -1.45, .25, .30, .34, wo, MAT.wood, 14); st.cone(x, .25, -1.45, .27, .27, .01, [.24,.17,.09], 0, 14); st.push(seq(M4.t(x, .6, -1.72), M4.rx(1.8))); st.cone(0, 0, 0, .03, .03, .22, bm, MAT.wood, 7); st.pop(); }
  st.box(8.0, 0, 2.6, 1.3, .6, .8, wo, MAT.wood); st.sph(8.0, .6, 2.6, .55, .16, .32, [.50,.48,.46], 0, 12, 6);
  st.sph(-9.4, -.15, 2.2, 1.9, 1.05, 1.5, [.78,.72,.58], 0, 18, 9, n => .9+.18*vn(n[0]*4+3, n[2]*4+2)); st.sph(-8.1, -.1, 3.5, .7, .4, .6, [.80,.74,.60], 0, 12, 6);
  for (let i = 0; i < 9; i++) { const a = i*.7; st.sph(9.6+Math.cos(a)*.95, 0, 5.6+Math.sin(a)*.95, .2, .16, .18, C.stone, MAT.stone, 8, 6); } st.sph(9.6, -.04, 5.6, .8, .13, .8, [.36,.34,.33], 0, 14, 6);
});
{ const B = (lx, lz, ww, dd, hh) => addBox(...glasW(lx, lz), ww, dd, GLAS.rot, hh), { w, d } = GLAS; B(0, 0, 2.9, 2.9, 2.6); addCircle(...glasW(0, 0), 2.05); B(0, -d/2, w, .3, 2.4); for (const s of [-1,1]) B(s*w/2, -2.6, .25, 4.3, 2.4); for (const x of [-6.35,-3.2,0,3.2,6.35]) addCircle(...glasW(x, d/2), .22); B(-4.6, -2.7, 2.4, 2, 2); B(-4.9, 1.9, 1.1, 2.1, .7); B(4.9, .4, 1, 2.1, .8); B(4.1, -4.3, 3.3, .7, 1.8); B(1.3, -4.4, 1.6, .5, 1.4); B(5.1, 3.55, 1.7, .8, .6);
  addCircle(...glasW(10.6, -.5), 1.05); B(9.35, -2.0, 1.2, 1.7, 1.3); B(11.95, -2.0, 1.2, 1.7, 1.3); B(8.0, 2.6, 1.4, .9, .7); for (const [x, z] of [[8.6,1.1],[12.6,1.1]]) addCircle(...glasW(x, z), .18); addCircle(...glasW(-9.4, 2.2), 1.45);
  const g = (lx, lz) => glasW(lx, lz), y = GLAS.y; let p = g(0, 0); smokes.push([p[0], y+9.0, p[1], 1.5]); glow.push({ p: [g(0,2.4)[0], y+1.7, g(0,2.4)[1]], r: 11, c: [2.6,1.15,.38], fire: 1 }); glow.push({ p: [g(-2.4,-1.4)[0], y+1.7, g(-2.4,-1.4)[1]], r: 8, c: [2.0,.85,.28], fire: 1 }); p = g(10.6, .9); glow.push({ p: [p[0], y+.6, p[1]], r: 5, c: [1.5,.6,.2], fire: 1 }); p = g(10.6, -.5); p = g(10.6, -3.9); smokes.push([p[0], y+2.6, p[1], .5]); }
/* Schmiede: gemauerte Werkstatt, zur Straße offen, daneben der Notstall */
const schmW = (lx, lz) => toW(SCHMIEDE.x, SCHMIEDE.z, SCHMIEDE.rot, lx, lz);
at(SCHMIEDE.x, SCHMIEDE.z, SCHMIEDE.rot, () => { const { w, d, h, first } = SCHMIEDE, bm = C.beam, wo = C.wood, W2 = w/2, D2 = d/2, russ = [.20,.17,.15], ei = [.15,.15,.16];
  st.box(0, -.3, 0, w-.1, .33, d-.1, [.36,.32,.28], MAT.stone); st.box(0, -.4, -D2+.2, w, h+.4, .4, C.stone, MAT.stone); for (const s of [-1,1]) st.box(s*(W2-.2), -.4, -.2, .4, h+.4, d-.4, C.stone, MAT.stone);
  for (const s of [-1,1]) st.box(s*(W2-.18), -.3, D2-.18, .3, h+.3, .3, bm, MAT.wood); st.box(0, h-.12, D2-.18, w+.3, .32, .26, bm, MAT.wood); for (const s of [-1,1]) { st.push(seq(M4.t(s*(W2-1.15), h-.1, D2-.18), M4.rz(s*2.36))); st.box(0, 0, 0, .15, 1.25, .15, bm, MAT.wood); st.pop(); }
  for (const x of [-2.6,0,2.6]) { st.box(x, h, 0, .18, .2, d-.3, bm, MAT.wood); for (const s of [-1,1]) { const L = Math.hypot(D2, first-h); st.push(seq(M4.t(x, h-.20, s*D2), M4.rx(-s*Math.atan2(D2, first-h)))); st.box(0, .1, 0, .13, L-.2, .15, bm, MAT.wood); st.pop(); } }
  for (const s of [-1,1]) { const x = s*(W2-.02), p = [[x, h, D2], [x, h, -D2], [x, first, 0]], q = [[x-s*.06, h, -D2], [x-s*.06, h, D2], [x-s*.06, first, 0]]; st.tri(...(s > 0 ? p : [p[1], p[0], p[2]]), C.plaster2, MAT.plaster); st.tri(...(s > 0 ? q : [q[1], q[0], q[2]]), russ, MAT.wood); st.box(x+s*.03, h, 0, .1, (first-h)*.93, .18, bm, MAT.wood); st.box(x+s*.03, h+1.1, 0, .1, .15, d*.55, bm, MAT.wood); }
  { const th = .14, hx = W2+.5, ov = .6, ez = D2+ov, ey = h-ov*(first-h)/D2; for (const s of [-1,1]) { const q = (a, b, c, e, cc = C.tile, mt = MAT.tile) => s > 0 ? st.quad(a, b, c, e, cc, mt) : st.quad(e, c, b, a, cc, mt), a = [-hx, first+th, 0], b = [hx, first+th, 0], c = [hx, ey+th, s*ez], e = [-hx, ey+th, s*ez], a2 = [-hx, first, 0], b2 = [hx, first, 0], c2 = [hx, ey, s*ez], e2 = [-hx, ey, s*ez]; q(e, c, b, a); q(a2, b2, c2, e2, russ, MAT.wood); q(e2, c2, c, e); q(c2, b2, b, c); q(a2, e2, e, a); } st.box(0, first+.06, 0, 2*hx, .16, .3, C.tile, MAT.tile); }
  /* Esse mit Rauchfang */
  st.box(-1.7, 0, -2.05, 2.0, .80, 1.45, C.stone, MAT.stone); st.box(-1.7, .78, -2.05, 1.7, .07, 1.15, ei, 0); for (let i = 0; i < 26; i++) { const a = i*2.4, r = .06+.017*i; st.sph(-1.6+Math.cos(a)*r, .85, -1.85+Math.sin(a)*r*.8, .07, .05, .06, [.055,.05,.05], 0, 6, 4); } st.cone(-1.6, .872, -1.85, .20, .16, .02, [.62,.13,.02], MAT.glow, 11); for (const [x, z] of [[-1.42,-1.72],[-1.78,-1.95],[-1.6,-2.03],[-1.5,-1.62]]) st.sph(x, .88, z, .055, .035, .05, [.70,.15,.02], MAT.glow, 7, 5);
  { const y0 = 1.95, y1 = 2.95, a = [[-2.75,-2.75],[-.65,-2.75],[-.65,-1.2],[-2.75,-1.2]], b = [[-2.1,-2.75],[-1.3,-2.75],[-1.3,-2.05],[-2.1,-2.05]]; for (let i = 0; i < 4; i++) { const j = (i+1)%4, p = (q, y) => [q[0], y, q[1]]; st.quad(p(a[j], y0), p(a[i], y0), p(b[i], y1), p(b[j], y1), [.40,.35,.29], MAT.plaster); st.quad(p(a[i], y0), p(a[j], y0), p(b[j], y1), p(b[i], y1), russ, 0); } for (const [x, z, ww, dd] of [[-1.7,-1.2,2.16,.12],[-2.75,-2,.12,1.6],[-.65,-2,.12,1.6]]) st.box(x, y0-.07, z, ww, .14, dd, bm, MAT.wood); st.box(-1.7, 2.9, -2.4, .82, 3.7, .72, C.stone, MAT.stone); st.box(-1.7, 6.55, -2.4, .96, .14, .86, C.stone, MAT.stone); }
  st.box(-2.35, 2.12, -1.07, 1.95, .07, .08, bm, MAT.wood); st.box(-3.25, 2.12, -1.6, .08, .07, 1.1, bm, MAT.wood); st.box(-3.25, 1.2, -2.05, .03, .95, .03, wo, MAT.wood);
  /* Amboss */
  st.cone(.55, 0, 0, .33, .29, .56, wo, MAT.wood, 14); st.cone(.55, .38, 0, .30, .30, .05, ei, 0, 14, 0, false); st.box(.55, .56, 0, .34, .07, .24, ei, 0); st.box(.55, .63, 0, .19, .12, .14, ei, 0); st.box(.55, .75, 0, .46, .15, .15, ei, 0); st.box(.55, .895, 0, .455, .012, .145, [.46,.46,.47], 0); st.push(seq(M4.t(.78, .83, 0), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .070, .012, .28, [.24,.24,.25], 0, 12); st.pop();
  /* Löschtrog, Schleifstein, Werkbank, Kohlenkasten */
  st.box(1.75, 0, -.5, .5, .52, 1.0, wo, MAT.wood); st.box(1.75, .5, -.5, .40, .03, .9, [.10,.13,.14], 0); for (const z of [-.85,-.15]) st.box(1.75, .08, z, .53, .05, .06, ei, 0);
  for (const s of [-1,1]) { for (const e of [-1,1]) { st.push(seq(M4.t(-2.75+s*.16, .0, 1.35+e*.30), M4.rx(-e*.30))); st.box(0, 0, 0, .08, .82, .08, bm, MAT.wood); st.pop(); } st.box(-2.75+s*.16, .70, 1.35, .08, .08, .5, bm, MAT.wood); } st.push(seq(M4.t(-2.80, .74, 1.35), M4.rz(-Math.PI/2))); st.cone(0, 0, 0, .40, .40, .10, [.52,.49,.43], MAT.stone, 26); st.cone(0, -.3, 0, .02, .02, .7, ei, 0, 7); st.pop();
  st.box(3.05, .78, -1.3, .75, .08, 2.4, wo, MAT.wood); for (const z of [-2.35,-.25]) st.box(3.0, 0, z, .6, .78, .1, bm, MAT.wood); st.box(3.0, .86, -.5, .16, .16, .22, ei, 0); st.box(3.0, .86, -1.7, .3, .1, .5, C.grey, MAT.wood);
  st.box(3.36, 1.75, -1.3, .05, .1, 2.2, bm, MAT.wood); for (let i = 0; i < 6; i++) { const z = -2.2+i*.36; if (i%2) { st.box(3.30, 1.28, z, .02, .5, .02, ei, 0); st.box(3.30, 1.22, z, .03, .08, .09, ei, 0); } else for (let k = 0; k < 9; k++) { const a = -2.2+k*.55; st.push(seq(M4.t(3.31, 1.62+Math.cos(a)*.065, z+Math.sin(a)*.055), M4.rx(a))); st.box(0, -.011, 0, .012, .022, .04, ei, 0); st.pop(); } }
  st.box(-3.0, 0, .35, .7, .45, .8, wo, MAT.wood); st.sph(-3.0, .43, .35, .30, .13, .34, [.05,.045,.045], 0, 12, 6, n => .9+.25*vn(n[0]*7+3, n[2]*7+2));
  /* Rad an der Wand, Notstall */
  st.push(seq(M4.t(W2+.22, .62, .8), M4.rz(.16))); for (let k = 0; k < 14; k++) { st.push(M4.rx(k*Math.PI/7)); st.box(0, .53, 0, .07, .09, .28, bm, MAT.wood); if (k%2) st.box(0, .06, 0, .045, .5, .05, wo, MAT.wood); st.pop(); } st.pop();
  for (const x of [5.55,6.85]) for (const z of [-.9,1.5]) { st.box(x, -.4, z, .2, 2.6, .2, bm, MAT.wood); } for (const x of [5.55,6.85]) { st.box(x, 1.0, .3, .12, .14, 2.5, wo, MAT.wood); st.box(x, 2.08, .3, .16, .16, 2.7, bm, MAT.wood); } for (const z of [-.9,1.5]) st.box(6.2, 2.2, z, 1.6, .16, .16, bm, MAT.wood); st.box(6.2, -.2, .3, 1.5, .23, 2.8, [.40,.34,.28], MAT.stone);
});
{ const B = (lx, lz, ww, dd, hh) => addBox(...schmW(lx, lz), ww, dd, SCHMIEDE.rot, hh), { w, d } = SCHMIEDE; B(0, -d/2+.2, w, .45, 3); for (const s of [-1,1]) B(s*(w/2-.2), -.1, .45, d-.2, 3); B(-1.7, -2.05, 2.05, 1.5, 1.2); B(.55, 0, .62, .45, .95); B(1.75, -.5, .55, 1.05, .6); B(-2.75, 1.35, .6, .9, 1.1); B(3.05, -1.3, .8, 2.5, .9); B(-3.0, .35, .75, .85, .6); for (const x of [5.55,6.85]) B(x, .3, .22, 2.6, 1.2);
  let p = schmW(-1.7, -2.4); smokes.push([p[0], SCHMIEDE.y+6.9, p[1], .9]); p = schmW(-1.6, -1.1); glow.push({ p: [p[0], SCHMIEDE.y+1.25, p[1]], r: 7, c: [2.3,.95,.30], fire: 1 }); }
/* Unter dem Hallendach: Höhe der Dachunterseite, sonst null */
const dach = (x, z) => { const dx = x-GLAS.x, dz = z-GLAS.z, c = Math.cos(GLAS.rot), s = Math.sin(GLAS.rot), lx = Math.abs(dx*c-dz*s), lz = Math.abs(dx*s+dz*c); if (lx < GLAS.w/2+.6 && lz < GLAS.d/2+.75) return GLAS.y+GLAS.h+(GLAS.first-GLAS.h)*(1-lz/(GLAS.d/2)); { const G = SCHMIEDE, dx = x-G.x, dz = z-G.z, c = Math.cos(G.rot), s = Math.sin(G.rot), lx = Math.abs(dx*c-dz*s), lz = Math.abs(dx*s+dz*c); if (lx < G.w/2+.5 && lz < G.d/2+.6) return G.y+G.h+(G.first-G.h)*(1-lz/(G.d/2)); } return null; };
/* Überfallener Wagen im Hohlweg */
const CART = { x: 20.6, z: -70.5 };
at(CART.x, CART.z, 1.72, () => {
  st.push(seq(M4.t(0, .62, 0), M4.rx(.2), M4.rz(.07)));
  st.box(0, .1, 0, 3.5, .1, 1.5, C.wood, MAT.wood); for (const s of [-1,1]) { st.box(0, .2, s*.72, 3.5, .5, .06, C.grey, MAT.wood); st.box(s*1.72, .2, 0, .06, .5, 1.4, C.grey, MAT.wood); }
  for (const x of [-1.1, 0, 1.1]) for (let k = 0; k < 6; k++) { const a = Math.PI*(k+.5)/6; st.push(seq(M4.t(x+Math.sin(k)*.02, .7+Math.sin(a)*.95, Math.cos(a)*.74), M4.rx(Math.PI/2-a+Math.PI/2))); st.box(0, -.23, 0, .05, .46, .04, C.beam, MAT.wood); st.pop(); }
  st.quad([-1.4,.62,-.78],[-.3,.7,-.8],[-.4,1.62,-.2],[-1.35,1.68,.1], [.66,.61,.5], MAT.cloth); st.quad([-1.35,1.68,.1],[-.4,1.62,-.2],[-.3,.7,-.8],[-1.4,.62,-.78], [.5,.46,.38], MAT.cloth);
  st.box(1.1, .2, .2, .7, .45, .6, C.wood, MAT.wood); st.sph(-.9, .4, .25, .38, .28, .3, [.55,.48,.34], MAT.cloth);
  st.pop();
  for (const [x, z, tilt] of [[-1.1,.88,0],[-1.1,-.88,.3],[1.15,.88,0],[1.7,-1.55,1.45]]) { st.push(seq(M4.t(x, tilt > 1 ? .12 : .55, z), M4.rx(Math.PI/2+tilt), M4.ry(x))); for (let k = 0; k < 12; k++) { st.push(M4.ry(k*Math.PI/6)); st.box(.52, -.04, 0, .09, .08, .3, C.beam, MAT.wood); if (k%2) st.box(.27, -.025, 0, .5, .05, .05, C.wood, MAT.wood); st.pop(); } st.cone(0, -.09, 0, .1, .1, .18, C.beam, MAT.wood, 8); st.pop(); }
  st.box(2.7, .25, 0, 2, .09, .09, C.wood, MAT.wood);
});
addBox(CART.x, CART.z, 3.6, 1.9, 1.72, 1.5);
log(25.4, -84.4, .3, 8.4, .3, [.38,.28,.2]); addBox(25.4, -84.4, 6, .6, .3, .6);
for (const [x, z] of [[18.4,-67.8],[22.6,-68],[17.8,-73.4]]) at(x, z, R(0,6), () => { st.box(0, 0, 0, .6, .35, .42, C.wood, MAT.wood); });
at(18.9, -69.3, .5, () => st.sph(0, .14, 0, .4, .2, .3, [.55,.48,.34], MAT.cloth));
/* Köhlerplatz */
at(-56, -62, 0, () => { st.sph(0, 0, 0, 3.1, 2.7, 3.1, [.15,.125,.10], MAT.thatch, 20, 12, n => .95+.09*vn(n[0]*5+3, n[2]*5+n[1]*4)); st.cone(0, 2.55, 0, .5, .4, .25, [.07,.06,.05], 0, 10); }); addCircle(-56, -62, 3.2); smokes.push([-56, H(-56,-62)+2.9, -62, 1.6]); glow.push({ p: [-56, H(-56,-62)+3.2, -62], r: 7, c: [.9,.3,.08], fire: 1 });
at(-47, -64.5, -.5, () => { for (const s of [-1,1]) st.quad(...(s > 0 ? [[-1.7,0,1.5],[1.7,0,1.5],[1.7,2.3,0],[-1.7,2.3,0]] : [[1.7,0,-1.5],[-1.7,0,-1.5],[-1.7,2.3,0],[1.7,2.3,0]]), [.33,.27,.17], MAT.thatch); st.tri([-1.7,0,-1.5],[-1.7,0,1.5],[-1.7,2.3,0], C.dark, MAT.wood); st.tri([1.6,0,1.4],[1.6,0,-1.4],[1.6,2.2,0], C.dark, MAT.wood); }); addBox(-47, -64.5, 3.4, 2.7, -.5, 1.6);
woodpile(-60.5, -54, .9, 4); woodpile(-57.6, -51.6, .9, 3); log(-49, -56.4, 1.1, 2.2, .24); 
/* Lager */
campfire(-39.5, 5.4, .95, true); /* Rastplatz: Musterabschnitt der neuen Waldgrafik (natur.js) */
campfire(-114, -104, 1.1); log(-111.2, -103, 1.35, 2.4, .25); log(-114.8, -107, .1, 2.4, .25); log(-117, -103, 1.7, 2.2, .25);
for (const [x, z, r] of [[-121,-108,.9],[-113,-112.5,.1],[-120.5,-98,2.2]]) { at(x, z, r, () => { const c = [.36,.31,.23]; for (const s of [-1,1]) { const q = [[-1.7,0,s*1.35],[1.7,0,s*1.35],[1.7,1.9,0],[-1.7,1.9,0]]; st.quad(...(s > 0 ? q : q.slice().reverse()), c, MAT.cloth); const k = q.map(p => [p[0], p[1]-.03, p[2]*.97]); st.quad(...(s > 0 ? k.reverse() : k), [.2,.17,.13], MAT.cloth); } st.box(0, 1.84, 0, 3.8, .09, .09, C.beam, MAT.wood); for (const s of [-1.75,1.75]) st.box(s, 0, 0, .1, 1.9, .1, C.beam, MAT.wood); }); addBox(x, z, 3.4, 2.3, r, 1.3); }
barrel(-108.4, -108.4); for (const [x, z] of [[-117.6,-110.4],[-118.4,-111]]) at(x, z, R(0,3), () => st.box(0, 0, 0, .7, .45, .5, C.wood, MAT.wood));
/* Grenzstein am Wall */
at(120.6, -74, .2, () => { st.box(0, -.2, 0, .42, 1.25, .26, C.stone, MAT.stone); }); addCircle(120.6, -74, .3);
/* Wegweiser */
at(5, 21.5, .2, () => { st.box(0, 0, 0, .14, 2.5, .14, C.beam, MAT.wood); st.box(.5, 2.05, .02, 1.2, .24, .06, C.grey, MAT.wood); st.box(-.5, 1.7, .02, 1.2, .24, .06, C.grey, MAT.wood); }); addCircle(5, 21.5, .2);

/* ---------- Vegetation ---------- */
function atlas() {
  const S = 256, cv = document.createElement('canvas'); cv.width = S*4; cv.height = S; const c = cv.getContext('2d'); let s = 7; const q = () => (s = (s*16807)%2147483647)/2147483647;
  const leaf = (x, y, l, w, a, g) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `rgb(${g},${g*.97|0},${g*.9|0})`; c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(w, -l*.1, 0, l); c.quadraticCurveTo(-w, -l*.1, 0, -l); c.fill(); c.strokeStyle = `rgb(${g*.7|0},${g*.65|0},${g*.6|0})`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -l); c.lineTo(0, l); c.stroke(); c.restore(); };
  for (let i = 0; i < 95; i++) { const a = q()*6.28, r = Math.sqrt(q())*100; leaf(128+Math.cos(a)*r, 128+Math.sin(a)*r, 17+q()*9, 13+q()*5, q()*6.28, 95+q()*90|0); }
  c.save(); c.translate(S, 0); c.strokeStyle = 'rgb(95,75,55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 254); c.lineTo(128, 8); c.stroke();
  for (let y = 14; y < 250; y += 5) { const L = Math.min(118, (y+8)*.62)*(.8+q()*.3); for (const d of [-1, 1]) { c.strokeStyle = 'rgb(90,72,52)'; c.lineWidth = 2; c.beginPath(); c.moveTo(128, y); c.lineTo(128+d*L, y+L*.32+0); c.stroke(); for (let k = 5; k < L; k += 4) { const g = 75+q()*85|0; c.strokeStyle = `rgb(${g},${g},${g*.92|0})`; c.lineWidth = 2.6; for (const e of [-1,1]) { c.beginPath(); c.moveTo(128+d*k, y+k*.32); c.lineTo(128+d*(k+7), y+k*.32+e*9-3); c.stroke(); } } } } c.restore();
  c.save(); c.translate(S*2, 0); for (let i = 0; i < 46; i++) { const x = 40+q()*176, l = 90+q()*150, b = (q()-.5)*110, g = 90+q()*110|0; c.fillStyle = `rgb(${g},${g*.98|0},${g*.8|0})`; c.beginPath(); c.moveTo(x-5, 256); c.quadraticCurveTo(x+b*.2-3, 256-l*.6, x+b, 256-l); c.quadraticCurveTo(x+b*.2+5, 256-l*.55, x+5, 256); c.fill(); } c.restore();
  c.save(); c.translate(S*3, 0); for (let f = -2; f <= 2; f++) { c.save(); c.translate(128, 252); c.rotate(f*.46); for (let y = 0; y < 205; y += 9) { const L = (1-y/215)*52+4; for (const d of [-1,1]) leaf(d*L*.55, -y-18, 5, L*1.1, d*1.35, 100+q()*80|0); } c.restore(); } c.restore();
  return cv;
}
/* Karte: Fußpunkt p, Achse a (Länge), Seite b (halbe Breite), Zelle, Normale */
function card(m, p, a, b, cell, n, col) { const u0 = cell/4+.004, u1 = (cell+1)/4-.004, q = [[-1,0,u0,.995],[1,0,u1,.995],[1,1,u1,.005],[-1,1,u0,.005]].map(([s, t, u, v]) => m.vert([p[0]+a[0]*t+b[0]*s, p[1]+a[1]*t+b[1]*s, p[2]+a[2]*t+b[2]*s], n, col, MAT.leaf, [u, v])); m.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
function spruce(far) { const m = new Mesh(); m.cone(0, -.5, 0, .30, .04, 13.5, [.27,.20,.15], MAT.wood, far ? 5 : 8, 0, false); const L = far ? 12 : 19;
  for (let l = 0; l < L; l++) { const t = l/(L-1), y = 1.7+t*11, len = (3.1*(1-t)**.85+.45)*(l%2 ? .88 : 1.05), n = far ? 6 : 8; for (let k = 0; k < n; k++) { const a = k/n*6.283+l*1.3+R(-.2,.2), dr = -.72+t*1.0, dir = [Math.cos(a), dr, Math.sin(a)], side = [-Math.sin(a), 0, Math.cos(a)], roll = (k%2 ? .62 : -.62), w = len*(far ? .50 : .34), ln = len*R(.85,1.1);
    const g = .55+.5*t; card(m, [0, y, 0], dir.map(v => v*ln), [side[0]*w, roll*w, side[2]*w], 1, V.norm([dir[0], .75, dir[2]]), [.19*g+.03,.27*g+.04,.17*g+.02]); } }
  for (let k = 0; k < 3; k++) { const a = k*1.05; card(m, [0, 11.6, 0], [0, 2.1, 0], [Math.cos(a)*.42, 0, Math.sin(a)*.42], 1, [0,1,0], [.2,.29,.17]); } return m; }
function beech(far) { const m = new Mesh(); m.cone(0, -.5, 0, .30, .15, 6.5, [.44,.41,.36], MAT.wood, far ? 5 : 9, 0, false);
  if (!far) for (let k = 0; k < 7; k++) { m.push(seq(M4.t(0, 3.4+k*.42, 0), M4.ry(k*2.1), M4.rz(-.75))); m.cone(0, 0, 0, .11, .03, 3.6, [.42,.39,.34], MAT.wood, 5, 0, false); m.pop(); }
  const n = far ? 34 : 120; for (let k = 0; k < n; k++) { const t = Math.acos(1-2*(k+.5)/n), a = k*2.39996, rr = R(.62,1), d = [Math.sin(t)*Math.cos(a), Math.cos(t), Math.sin(t)*Math.sin(a)], p = [d[0]*3.3*rr, 7+d[1]*3.7*rr, d[2]*3.3*rr], s = far ? 1.75 : R(.85,1.25), b = V.norm([R(-1,1), R(-1,1), R(-1,1)]), ax = V.norm(V.cross(b, d)), sh = .62+.38*(d[1]*.5+.5)*rr;
    card(m, [p[0]-ax[0]*s, p[1]-ax[1]*s, p[2]-ax[2]*s], ax.map(v => v*2*s), b.map(v => v*s), 0, V.norm([d[0], d[1]+.45, d[2]]), [sh, sh, sh]); } return m; }
function bushMesh() { const m = new Mesh(); for (let k = 0; k < 30; k++) { const a = k*2.4, e = R(.1,1), d = [Math.cos(a)*(1-e*.5), e, Math.sin(a)*(1-e*.5)], s = R(.42,.6), b = V.norm([R(-1,1), R(-.5,.5), R(-1,1)]), ax = V.norm(V.cross(b, d)); card(m, [d[0]*.75-ax[0]*s, d[1]*1.05-ax[1]*s+.15, d[2]*.75-ax[2]*s], ax.map(v => v*2*s), b.map(v => v*s), 0, V.norm([d[0], d[1]+.6, d[2]]), [.5+.5*e,.5+.5*e,.5+.5*e]); } return m; }
function tuft(cell, n, w, h) { const m = new Mesh(); for (let k = 0; k < n; k++) { const a = k*Math.PI/n+.3; card(m, [0, -.05, 0], [Math.sin(a)*.12, h, Math.cos(a)*.12], [Math.cos(a)*w, 0, Math.sin(a)*w], cell, [0,1,0], [1,1,1]); } return m; }
const LEAF = [[.62,.30,.10],[.70,.40,.12],[.55,.24,.09],[.66,.47,.16],[.42,.38,.13]];

const trees = [];
const clear = (x, z) => Object.values(PLACES).some(p => Math.hypot(x-p.x, z-p.z) < p.r) || Math.hypot(x+4, z-34) < 40 || Math.hypot(x-50, z-48) < 22 || Math.hypot(x-92, z-22) < 17;
for (let gx = -HALF+2; gx < HALF; gx += 4.9) for (let gz = -HALF+2; gz < HALF; gz += 4.9) {
  let x = gx+R(-1.9,1.9); const z = gz+R(-1.9,1.9), pd = pathDist(x, z); if (clear(x, z) || pd < 3.3 || rnd() < .1) continue; if (Math.abs(x+40) < 9 && Math.abs(z-44) < 9) x -= 18; /* kein Baum im Grasgarten */
  if (hohlDist(x, z) < 5) continue;
  const mix = vn(x*.03+50, z*.03), sp = rnd() < mix*1.5-.12, s = R(.72,1.22)*(sp ? 1.15 : .95), y = H(x, z);
  const col = sp ? [R(.8,1.15), R(.8,1.15), R(.8,1.1)] : pick(LEAF).map(v => v*R(.85,1.15));
  trees.push({ c: addCircle(x, z, .34*s), x, y, z, sp, col, m: seq(M4.t(x, y, z), M4.rz(R(-.03,.03)), M4.ry(R(0,6.28)), M4.s(s*R(.9,1.1), s, s*R(.9,1.1))) });
}
for (const [x, z] of [[-26,26],[-29,47],[33,38],[60,60],[86,48],[84,-4],[-22,66],[118,76]]) { const s = R(.75,.95); trees.push({ c: addCircle(x, z, .32), x, y: H(x, z), z, sp: false, col: pick(LEAF), m: seq(M4.t(x, H(x, z), z), M4.ry(R(0,6)), M4.s(s, s, s)) }); }
/* Verstecke: Büsche */
for (const [x, z] of [[-105,-93],[-103,-101],[-107,-111],[-119,-114],[-124,-102],[-117,-95],[14,-60],[25,-58],[13,-76],[28,-78],[58,-30],[62,-36],[36,-52],[84,10],[86,30],[60,44],[-66,-60],[-90,-88],[-14,-26],[2,-20],[12,2],[22,-34]]) for (let k = 0; k < 3; k++) { const a = k*2.1+x, px = x+Math.cos(a)*.75, pz = z+Math.sin(a)*.75, s = R(.95,1.35); bushes.push({ x: px, z: pz, col: pick(LEAF).map(v => v*.8), m: seq(M4.t(px, H(px, pz)-.1, pz), M4.ry(a), M4.s(s, s, s)) }); }
NODES.MU = [121.5, 36]; NODES.GL = glasW(0, 9.6);
const neu = (x, z) => { const f = FELD, dx = x-f.x, dz = z-f.z; return Math.hypot(x-SCHMIEDE.x, z-SCHMIEDE.z) < 9.5 || Math.hypot(x-BRAND.X, z-BRAND.Z) < 11 || Math.hypot(x-GLAS.x, z-GLAS.z) < 15.5 || segD(x, z, NODES.F2, NODES.GL) < 3.4 || Math.hypot(x-MUEHLE[0], z-MUEHLE[1]) < 12.5 || bachBei(x, z)[0] < 3.4 || Math.hypot(x-TEICH[0], z-TEICH[1]) < TEICH[2]+1.5 || segD(x, z, NODES.W, NODES.MU) < 3.2 || (Math.abs(dx*Math.cos(f.r)-dz*Math.sin(f.r)) < f.nx/2+3 && Math.abs(dx*Math.sin(f.r)+dz*Math.cos(f.r)) < f.nz/2+2.5); };
for (const t of trees) if (neu(t.x, t.z)) { t.fort = true; t.c.r = 0; t.c.x = 999; }
const ohne = (x, z, f) => { const v = st.v.length, i = st.i.length, c = circles.length; f(); if (neu(x, z)) { st.v.length = v; st.i.length = i; for (const q of circles.slice(c)) { q.r = 0; q.x = 999; } } };
const hideSpots = bushes.filter((_, i) => i%3 === 0);
for (let i = 0; i < 420; i++) { const x = R(-160,160), z = R(-160,160); if (clear(x, z) || pathDist(x, z) < 2.6) continue; const s = R(.5,1); bushes.push({ x, z, col: pick(LEAF).map(v => v*.75), m: seq(M4.t(x, H(x, z)-.12, z), M4.ry(x), M4.s(s, s*.9, s)) }); }
for (let i = 0; i < 170; i++) { const x = R(-155,155), z = R(-155,155); if (pathDist(x, z) > 2.8 && !clear(x, z)) ohne(x, z, () => { const r = R(.25,.95); R(0,6); R(0,9); felsen.push([x, z, r]); if (r > .5) addCircle(x, z, r*.8); }); } /* gezeichnet in natur.js */
for (let i = 0; i < 46; i++) { const x = R(-150,150), z = R(-150,150), r = R(0,3.1); if (pathDist(x, z) > 5 && !clear(x, z)) { ohne(x, z, () => log(x, z, r, R(3,7), R(.16,.3), [.30,.25,.18])); } }

for (const b of bushes) b.fort = neu(b.x, b.z);
for (const [lx, r, n] of [[-5.2,0,4],[-1.6,0,4]]) { const p = glasW(lx, -5.9); woodpile(p[0], p[1], GLAS.rot, n); } { const p = glasW(-9.6, -3.2); woodpile(p[0], p[1], GLAS.rot+1.57, 4); }
EDGES.push(['W','MU'], ['F2','GL']); PLACES.schmiede = { n: 'Schmiede', x: SCHMIEDE.x, z: SCHMIEDE.z, r: 9, flat: 0, k: 'F' }; PLACES.glas = { n: 'Glashütte', x: GLAS.x, z: GLAS.z, r: 15, flat: 0, k: 'F' }; PLACES.muehle = { n: 'Bachmühle', x: 127, z: 36, r: 13, flat: 0, k: 'F' }; PLACES.acker = { n: 'Dein Streifen Feld', x: FELD.x, z: FELD.z, r: 11, flat: 0, k: 'H2' };
const funde = { ast: [], pilz: [], zunder: [], beere: [] };
{ let sd = 4711; const q = () => (sd = (sd*48271)%2147483647)/2147483647, frei = (x, z, r) => !floors.some(f => Math.hypot(x-f.x, z-f.z) < f.w+f.d) && !trees.some(t => Math.hypot(t.x-x, t.z-z) < r) && !neu(x, z) && hohlDist(x, z) > 5;
  for (const [k, n, r] of [['ast',170,.7],['pilz',90,.6],['zunder',70,.6]]) for (let i = 0; funde[k].length < n && i < n*40; i++) { const x = -150+q()*300, z = -150+q()*300, d = pathDist(x, z); if (d < 2.4 || d > 24 || (k === 'pilz' && clear(x, z)) || !frei(x, z, r)) continue; funde[k].push([x, z, q()*6.28]); }
  bushes.forEach((b, i) => { const d = pathDist(b.x, b.z); if (b.fort) return; if (d < 26 && (i%4 === 1 || (i > 65 && i%3 === 0))) funde.beere.push([b.x, b.z, i]); }); }

/* ---------- Figurenteile (weiß, werden eingefärbt) ---------- */
const W = [1,1,1], CL = MAT.cloth, P = {};
const mk = f => { const m = new Mesh(); f(m); return m; };
P.torso = mk(m => m.sph(0, .28, 0, .205, .34, .135, W, CL, 14, 10, n => 1+.10*n[1]*(1-Math.abs(n[1]))*2));
P.vest = mk(m => m.sph(0, .27, .022, .14, .29, .128, W, CL, 10, 8));
P.tail = mk(m => m.cone(0, -.44, 0, .235, .165, .5, W, CL, 14, .06, false));
P.skirt = mk(m => m.cone(0, -.80, 0, .37, .155, .88, W, CL, 22, .07, false));
P.apron = mk(m => { for (let i = 0; i < 6; i++) { const a = .5+i*.357, b = a+.357, q = (t, y) => [Math.cos(t)*(y ? .175 : .372), y ? .04 : -.68, Math.sin(t)*(y ? .175 : .372)]; m.quad(q(b,0), q(a,0), q(a,1), q(b,1), W, CL); } });
P.upper = mk(m => { m.sph(0, 0, 0, .064, .060, .064, W, CL, 9, 6); m.cone(0, -.3, 0, .052, .062, .3, W, CL, 9, 0, false); });
P.lower = mk(m => { m.sph(0, 0, 0, .056, .056, .056, W, CL, 8, 6); m.cone(0, -.27, 0, .046, .056, .27, W, CL, 9); m.cone(0, -.29, 0, .056, .056, .05, W, CL, 9); });
P.thigh = mk(m => { m.sph(0, 0, 0, .092, .092, .092, W, CL, 8, 6); m.cone(0, -.42, 0, .068, .092, .42, W, CL, 9, 0, false); });
P.shin = mk(m => { m.sph(0, 0, 0, .069, .069, .069, W, CL, 8, 6); m.cone(0, -.38, 0, .043, .066, .38, W, CL, 9, 0, false); });
P.shoe = mk(m => { m.sph(0, -.405, .055, .055, .052, .125, W, 0, 9, 6); m.box(0, -.45, -.045, .085, .06, .08, W); });
P.hand = mk(m => m.sph(0, -.31, .01, .038, .056, .044, W, 0, 8, 6));
P.head = mk(m => { const s = [.80,.59,.45], e = [.09,.07,.06]; m.cone(0, -.16, -.005, .058, .052, .12, s, 0, 9, 0, false); m.sph(0, .045, 0, .098, .130, .112, s, 0, 16, 12, n => 1-.10*Math.max(0, -n[1])*Math.max(0, n[1]*-1)); m.sph(0, .022, .112, .017, .030, .021, [.80,.54,.41], 0, 7, 5);
  for (const k of [-1,1]) { m.sph(k*.037, .056, .098, .0165, .010, .010, [.86,.83,.78], 0, 7, 5); m.sph(k*.037, .056, .1055, .0085, .0095, .006, e, 0, 6, 5); m.box(k*.038, .078, .103, .036, .009, .012, [.24,.17,.12]); m.sph(k*.098, .035, -.004, .014, .030, .021, s, 0, 6, 5); } m.box(0, -.026, .1, .042, .009, .012, [.56,.29,.24]); });
P.hair = mk(m => { m.sph(0, .078, -.026, .111, .118, .112, W, CL, 13, 8); m.sph(0, -.005, -.092, .068, .098, .046, W, CL, 9, 6); });
P.beard = mk(m => m.sph(0, -.050, .063, .070, .076, .060, W, CL, 10, 7));
P.brim = mk(m => { const n = 24, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i/n*6.2832+.52, u = (1-Math.cos(3*t))/2, ro = .235-.05*u; a.push(m.vert([Math.cos(t)*.105, 0, Math.sin(t)*.108], [0,1,0], W, CL)); b.push(m.vert([Math.cos(t)*ro, .015+u*.10, Math.sin(t)*ro], [-Math.cos(t)*u, 1, -Math.sin(t)*u], W, CL)); } for (let i = 0; i < n; i++) m.i.push(a[i], a[i+1], b[i+1], a[i], b[i+1], b[i]); m.sph(0, .015, 0, .110, .092, .114, W, CL, 13, 7); });
P.slouch = mk(m => { m.cone(0, -.012, 0, .215, .13, .035, W, CL, 18, .05); m.sph(0, .015, 0, .118, .115, .121, W, CL, 12, 7); });
P.bonnet = mk(m => { m.sph(0, .068, -.030, .124, .134, .126, W, CL, 14, 9); m.cone(0, -.075, -.085, .085, .06, .06, W, CL, 9); });
P.scarf = mk(m => { m.sph(0, 0, .005, .092, .046, .088, W, CL, 12, 6); });
P.belt = mk(m => m.cone(0, -.02, 0, .172, .172, .05, W, 0, 14, 0, false));
P.stick = mk(m => m.cone(0, -.62, 0, .019, .024, 1.55, [.46,.34,.22], MAT.wood, 7));
P.axe = mk(m => { m.cone(0, -.28, 0, .017, .019, .85, [.46,.34,.22], MAT.wood, 7); m.box(0, .42, .07, .035, .13, .19, [.32,.32,.34]); });
P.breitbeil = mk(m => { m.cone(.05, -.24, 0, .016, .018, .66, [.50,.37,.24], MAT.wood, 7); m.box(.01, .345, -.005, .034, .10, .05, [.20,.20,.21]); const Q = [[.352,.015],[.438,.015],[.455,.07],[.505,.135],[.29,.155],[.335,.07]], c = [.30,.31,.32], k = [.55,.57,.59], f = (e, a) => a.map(([y, z]) => [e*.5*(z > .13 ? .002 : .016)+(e > 0 ? 0 : 0), y, z]); for (const e of [1, -1]) { const p = f(e, Q), t = (a, b, d, q) => e > 0 ? m.tri(p[a], p[b], p[d], q) : m.tri(p[d], p[b], p[a], q); t(0, 1, 2, c); t(0, 2, 5, c); t(5, 2, 3, c); t(5, 3, 4, c); const s_ = f(e, [[.29,.155],[.505,.135],[.508,.152],[.286,.172]]).map(v => [v[0]*.8+e*.0012, v[1], v[2]]); e > 0 ? m.quad(s_[0], s_[1], s_[2], s_[3], k) : m.quad(s_[3], s_[2], s_[1], s_[0], k); } });
P.rechen = mk(m => { m.cone(0, -.75, 0, .015, .018, 1.75, [.46,.35,.23], MAT.wood, 7); m.box(0, .98, 0, .46, .045, .045, [.42,.31,.20], MAT.wood); for (let i = 0; i < 7; i++) m.box(-.195+i*.065, .985, .06, .014, .02, .11, [.30,.30,.31]); });
P.saege = mk(m => { const h = [.50,.36,.23]; m.box(0, 0, -.03, .004, .78, .055, [.52,.53,.55]); for (let i = 0; i < 26; i++) m.box(0, .015+i*.029, -.062, .003, .012, .012, [.62,.63,.65]); for (const y of [-.02, .78]) m.box(0, y-.015, .14, .030, .034, .44, h, MAT.wood); m.box(0, .02, .15, .024, .74, .028, h, MAT.wood); m.cone(0, .0, .325, .006, .006, .78, [.62,.54,.38], 0, 6); m.box(.02, .36, .24, .012, .025, .20, h, MAT.wood); m.cone(0, -.16, -.03, .017, .015, .15, h, MAT.wood, 9); });
P.flinte = mk(m => { m.box(0, -.34, -.012, .042, .30, .10, [.34,.21,.12], MAT.wood); m.box(0, -.06, 0, .036, .74, .046, [.34,.21,.12], MAT.wood); m.cone(0, -.02, .034, .013, .011, 1.02, [.24,.24,.25], 0, 8); m.box(.026, .0, .012, .012, .09, .05, [.42,.42,.43]); m.box(.03, .05, .045, .012, .045, .02, [.3,.3,.3]); m.box(0, -.09, -.035, .008, .07, .03, [.4,.33,.2]); });
P.sense = mk(m => { m.cone(0, -.75, 0, .017, .02, 1.75, [.46,.34,.22], MAT.wood, 7); m.box(.0, .02, .10, .03, .03, .2, [.40,.29,.18], MAT.wood); const n = 7; for (let i = 0; i < n; i++) { const a = i/n, b = (i+1)/n, f = t => [-.05-.85*t, 1.0-.10*t*t, .05-.30*t*t], w = t => .055*(1-t*.85)+.006, A = f(a), Q = f(b); for (const e of [0, 1]) { const q = [[A[0],A[1],A[2]],[Q[0],Q[1],Q[2]],[Q[0],Q[1]+w(b),Q[2]-.004],[A[0],A[1]+w(a),A[2]-.004]]; m.quad(...(e ? q.reverse() : q), [.62,.64,.66], 0); } } });
P.pfeife = mk(m => { m.cone(0, 0, 0, .0095, .0095, 1.28, [.20,.19,.19], 0, 8); m.cone(0, .20, 0, .017, .017, .42, [.46,.34,.22], MAT.wood, 8); m.cone(0, 1.22, 0, .015, .018, .08, [.26,.24,.23], 0, 8); });
P.hammer = mk(m => { m.cone(0, -.10, 0, .016, .013, .46, [.50,.37,.24], MAT.wood, 8); m.box(0, .325, 0, .042, .046, .125, [.24,.24,.25], 0); });
P.zange = mk(m => { for (const e of [-1,1]) { m.push(M4.rz(e*.045)); m.cone(e*.006, -.08, 0, .008, .008, .42, [.20,.20,.21], 0, 6); m.pop(); m.push(seq(M4.t(-e*.008, .33, 0), M4.rz(-e*.10))); m.box(0, 0, 0, .014, .13, .020, [.22,.22,.23], 0); m.pop(); } m.cone(0, .32, -.012, .016, .016, .024, [.25,.25,.26], 0, 8); });
P.hacke = mk(m => { m.cone(0, -.42, 0, .017, .020, .98, [.44,.32,.21], MAT.wood, 7); m.box(0, .47, 0, .055, .075, .06, C.iron, 0); m.push(seq(M4.t(0, .52, .02), M4.rx(1.72))); m.cone(0, 0, 0, .030, .004, .30, C.iron, 0, 6); m.pop(); m.push(seq(M4.t(0, .50, -.02), M4.rx(-1.75))); m.box(0, 0, 0, .05, .16, .022, C.iron, 0); m.pop(); });
P.loeffel = mk(m => { m.cone(0, -.75, 0, .014, .017, 1.6, [.46,.35,.23], MAT.wood, 7); const E = [.21,.20,.19]; m.cone(0, .84, 0, .012, .012, .10, E, 0, 6); m.push(seq(M4.t(0, 1.06, 0), M4.rx(Math.PI/2))); m.cone(0, -.008, 0, .135, .135, .016, E, 0, 20); m.cone(0, -.02, 0, .142, .138, .04, E, 0, 20, 0, false); for (let r = 1; r < 3; r++) for (let i = 0; i < r*6; i++) { const a = i/(r*6)*Math.PI*2; m.cone(Math.cos(a)*r*.045, .009, Math.sin(a)*r*.045, .008, .008, .002, [.02,.02,.02], 0, 6); } m.pop(); });
P.bille = mk(m => { m.cone(0, -.10, 0, .015, .013, .44, [.50,.37,.24], MAT.wood, 8); m.box(0, .305, 0, .030, .040, .085, [.24,.24,.25], 0); for (const e of [-1,1]) { m.push(seq(M4.t(0, .325, e*.04), M4.rx(e*Math.PI/2))); m.cone(0, 0, 0, .021, .004, .085, [.40,.41,.42], 0, 4); m.pop(); } });
P.schaufel = mk(m => { m.cone(0, -.55, 0, .016, .018, 1.25, [.46,.34,.22], MAT.wood, 7); m.box(0, .68, .02, .22, .30, .02, [.42,.31,.20], MAT.wood); m.box(0, .94, .02, .222, .05, .025, C.iron, 0); });
P.flegel = mk(m => { m.cone(0, -.6, 0, .016, .018, 1.35, [.46,.34,.22], MAT.wood, 7); m.push(seq(M4.t(0, .78, 0), M4.rx(.5))); m.cone(0, 0, 0, .026, .032, .62, [.38,.27,.17], MAT.wood, 8); m.pop(); });
P.eimer = mk(m => { m.cone(0, -.42, 0, .125, .155, .27, C.wood, MAT.wood, 14, 0, false); m.cone(0, -.415, 0, .124, .124, .01, C.wood, MAT.wood, 14); for (const y of [-.38,-.22]) m.cone(0, y, 0, .152, .155, .025, C.iron, 0, 14, 0, false); for (let i = 0; i < 9; i++) { const a = Math.PI*i/8, b = Math.PI*(i+1)/8; if (i < 8) { m.push(M4.t((Math.cos(a)+Math.cos(b))*.0775, -.15+(Math.sin(a)+Math.sin(b))*.075, 0)); m.sph(0, 0, 0, .031, .012, .008, C.iron, 0, 6, 4); m.pop(); } } });
P.messer = mk(m => { m.box(0, -.06, 0, .022, .11, .028, [.42,.29,.17], MAT.wood); m.box(0, .05, 0, .004, .16, .026, [.62,.63,.65]); });
P.pole = mk(m => { m.cone(0, -.95, 0, .018, .018, 2.1, [.36,.27,.18], MAT.wood, 7); m.cone(0, 1.15, 0, .035, .002, .32, [.45,.46,.48], 0, 4); m.box(0, 1.14, .07, .015, .1, .16, [.42,.43,.45]); });
P.lantern = mk(m => { m.box(0, -.2, 0, .11, .02, .11, [.2,.18,.15]); m.box(0, -.18, 0, .085, .13, .085, [1,.68,.3], MAT.glow); m.cone(0, -.05, 0, .085, .01, .08, [.2,.18,.15], 0, 6); });
P.chest = mk(m => { m.box(0, 0, 0, .74, .34, .44, [.36,.24,.14], MAT.wood); m.push(M4.t(0, .34, 0)); m.push(M4.rz(Math.PI/2)); m.cone(0, -.37, 0, .22, .22, .74, [.40,.27,.16], MAT.wood, 14); m.pop(); m.pop(); for (const s of [-.24,.24]) { m.box(s, .0, 0, .05, .36, .46, [.2,.19,.18]); } m.box(0, .24, .225, .1, .12, .03, [.55,.45,.25]); for (let k = -1; k < 2; k++) m.box(k*.12, .1, .223, .06, .06, .01, [.52,.18,.14]); });
P.leaf = mk(m => { const s = .07; m.quad([-s,0,-s*1.4],[s,.02,-s],[s*.6,0,s*1.4],[-s,.03,s], W, 0); });
P.bundle = mk(m => m.sph(0, 0, 0, .16, .2, .13, [.5,.44,.33], CL, 9, 7));
P.goat = mk(m => { const c = [.72,.66,.56]; m.sph(0, .52, 0, .17, .19, .36, c, CL); m.sph(0, .76, .4, .085, .10, .15, c, CL, 9, 7); m.push(seq(M4.t(0, .56, .28), M4.rx(.6))); m.cone(0, 0, 0, .10, .07, .24, c, CL, 8); m.pop(); for (const [x, z] of [[-.1,.24],[.1,.24],[-.1,-.24],[.1,-.24]]) m.cone(x, 0, z, .025, .04, .42, [.55,.48,.38], CL, 6); for (const s of [-1,1]) { m.push(seq(M4.t(s*.04, .83, .36), M4.rx(-.6))); m.cone(0, 0, 0, .018, .004, .22, [.3,.26,.2], 0, 5); m.pop(); m.push(seq(M4.t(s*.08, .8, .36), M4.rz(s*-1.7))); m.cone(0, 0, 0, .03, .005, .13, c, CL, 5); m.pop(); } m.cone(0, .56, .47, .005, .03, .12, c, CL, 5); });

return { BRAND, C, HALF, PLACES, NODES, EDGES, FAINT, route, H, felsen, terrainMesh, groundCanvas, atlas, collide, inBox, F, drin, floors, doors, innen, boxes, addBox, addCircle, sight, static: STK, LAND, bau: { ring, shape, at, toW, house, fence, woodpile, barrel, bench, rock, segD, rawH, buckets, cellKey, setze: m => { const a = st; st = m; return a; }, st: () => st }, glow, smokes, fires, bushes, hideSpots, trees, funde, FELD, BACH, TEICH, MUEHLE, bachBei, GLAS, glasW, SCHMIEDE, schmW, dach, spruce, beech, bushMesh, tuft, parts: P, CART, clear, pathDist, hohlDist, vn, clamp, smooth, LEAF, rnd };
})();
