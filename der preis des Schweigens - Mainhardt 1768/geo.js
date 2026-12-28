/* Geometrie-Sammler fuer Bauten (Darstellung: bild.js mit three.js) */
const ENGINE = (() => {
const V = {
  sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]],
  cross: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
};
const M4 = {
  id: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o; },
  t: (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1],
  s: (x, y, z) => [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1],
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
  persp(f, asp, n, fr) { const t = 1/Math.tan(f/2); return [t/asp,0,0,0, 0,t,0,0, 0,0,(fr+n)/(n-fr),-1, 0,0,2*fr*n/(n-fr),0]; },
  ortho: (s, n, f) => [1/s,0,0,0, 0,1/s,0,0, 0,0,-2/(f-n),0, 0,0,-(f+n)/(f-n),1],
  look(e, c, u) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(u, z)), y = V.cross(z, x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]; },
  p: (m, x, y, z) => [m[0]*x+m[4]*y+m[8]*z+m[12], m[1]*x+m[5]*y+m[9]*z+m[13], m[2]*x+m[6]*y+m[10]*z+m[14]],
  d: (m, x, y, z) => [m[0]*x+m[4]*y+m[8]*z, m[1]*x+m[5]*y+m[9]*z, m[2]*x+m[6]*y+m[10]*z]
};
const seq = (...ms) => ms.reduce(M4.mul);

/* Materialien (Vertex-Attribut) */
const MAT = { plain: 0, terrain: 1, wood: 2, thatch: 3, plaster: 4, leaf: 5, glow: 6, cloth: 7, stone: 8, tile: 9, window: 10, licht: 12, quader: 14 };

/* Geometrie-Sammler. Vertex: Position 3, Normale 3, Farbe 3, Material 1, UV 2 */
class Mesh {
  constructor() { this.v = []; this.i = []; this.m = M4.id(); this.stack = []; }
  push(m) { this.stack.push(this.m); this.m = M4.mul(this.m, m); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  vert(p, n, c, mat, uv = [0, 0]) { const P = M4.p(this.m, ...p), N = V.norm(M4.d(this.m, ...n)); this.v.push(...P, ...N, ...c, mat, ...uv); return this.v.length/12 - 1; }
  quad(a, b, c, d, col, mat, uvs) {
    const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))), u = uvs || [[0,0],[1,0],[1,1],[0,1]];
    const k = [a, b, c, d].map((p, j) => this.vert(p, n, col, mat, u[j]));
    this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this;
  }
  tri(a, b, c, col, mat) { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); const k = [a, b, c].map(p => this.vert(p, n, col, mat)); this.i.push(...k); return this; }
  box(x, y, z, w, h, d, col, mat = 0) { /* Mitte unten */
    const a = x-w/2, b = x+w/2, e = y+h, f = z-d/2, g = z+d/2;
    this.quad([a,y,g],[b,y,g],[b,e,g],[a,e,g], col, mat); this.quad([b,y,f],[a,y,f],[a,e,f],[b,e,f], col, mat);
    this.quad([b,y,g],[b,y,f],[b,e,f],[b,e,g], col, mat); this.quad([a,y,f],[a,y,g],[a,e,g],[a,e,f], col, mat);
    this.quad([a,e,g],[b,e,g],[b,e,f],[a,e,f], col, mat); return this.quad([a,y,f],[b,y,f],[b,y,g],[a,y,g], col, mat);
  }
  /* Kegelstumpf */
  cone(x, y, z, r0, r1, h, col, mat = 0, seg = 10, jag = 0, cap = true) {
    const ring = [];
    for (let s = 0; s <= seg; s++) { const a = s/seg*Math.PI*2, j = 1 + (s%2 ? jag : 0), ca = Math.cos(a), sa = Math.sin(a), n = [ca*h, r0-r1, sa*h];
      ring.push([this.vert([x+ca*r0*j, y, z+sa*r0*j], n, col, mat, [s/seg*6.28*Math.max(r0,r1), 0]), this.vert([x+ca*r1, y+h, z+sa*r1], n, col, mat, [s/seg*6.28*Math.max(r0,r1), h])]); }
    for (let s = 0; s < seg; s++) { const [a, b] = ring[s], [c, d] = ring[s+1]; this.i.push(a, b, d, a, d, c); }
    if (cap) for (const [yy, r, up] of [[y+h, r1, 1], [y, r0, -1]]) if (r > .001) {
      const c = this.vert([x, yy, z], [0, up, 0], col, mat), k = [];
      for (let s = 0; s <= seg; s++) { const a = s/seg*Math.PI*2; k.push(this.vert([x+Math.cos(a)*r, yy, z+Math.sin(a)*r], [0, up, 0], col, mat)); }
      for (let s = 0; s < seg; s++) up > 0 ? this.i.push(c, k[s+1], k[s]) : this.i.push(c, k[s], k[s+1]);
    }
    return this;
  }
  sph(x, y, z, rx, ry, rz, col, mat = 0, seg = 12, rings = 8, noise) {
    const g = [];
    for (let r = 0; r <= rings; r++) { const row = [], t = r/rings*Math.PI; for (let s = 0; s <= seg; s++) { const a = s/seg*Math.PI*2, n = [Math.sin(t)*Math.cos(a), Math.cos(t), Math.sin(t)*Math.sin(a)], k = noise ? noise(n) : 1; row.push(this.vert([x+n[0]*rx*k, y+n[1]*ry*k, z+n[2]*rz*k], [n[0]/rx, n[1]/ry, n[2]/rz], col, mat, [a*Math.max(rx,rz), -t*ry])); } g.push(row); }
    for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) this.i.push(g[r][s], g[r][s+1], g[r+1][s+1], g[r][s], g[r+1][s+1], g[r+1][s]);
    return this;
  }
}

return { V, M4, seq, Mesh, MAT };
})();

/* Feinheiten der Bauten: gefaste Balken, Meter-UV fuer Fototexturen, gewelltes Strohdach */
(() => { const { Mesh, MAT, V, M4, seq } = ENGINE; MAT.board = 11; let sd = 77; const rnd = () => { sd = (sd*1664525+1013904223)>>>0; return sd/4294967296; }, R = (a, b) => a+rnd()*(b-a);
const oBox = Mesh.prototype.box;
const vn = (x, y) => { const h = (a, b) => { const s = Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), s = t => t*t*(3-2*t), u = s(x-i), v = s(y-j); return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v; };
const uvOf = (p, n) => { if (Math.abs(n[1]) > .98) return [p[0], p[2]]; const t = V.norm([n[2], 0, -n[0]]), b = V.cross(n, t); return [V.dot(p, t), V.dot(p, b)*(b[1] < 0 ? -1 : 1)]; };
function chamfer(m, x, y, z, w, h, d, col, mat, b, jit) {
  b = Math.min(b, w*.3, h*.3, d*.3); const X = [x-w/2, x+w/2], Y = [y, y+h], Z = [z-d/2, z+d/2], j = () => R(-jit, jit), cf = R(.80, 1.15), c = col.map(v => v*cf), ou = R(0, 1), ov = R(0, 1), ax = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
  const uv = p => { const q = [p[0]-x, p[1]-y, p[2]-z], o = [0,1,2].filter(i => i !== ax); return [ou+q[o[0]]+q[o[1]], ov+q[ax]*.5]; };
  const P = {}; for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) for (let l = 0; l < 2; l++) { const o = [X[i]+j(), Y[k]+j(), Z[l]+j()], s = [i ? -1 : 1, k ? -1 : 1, l ? -1 : 1]; P[''+i+k+l] = [0,1,2].map(a => o.map((v, q) => q === a ? v : v+s[q]*b)); }
  const f = (...q) => { const p = q.map(([k, a]) => P[k][a]), n = V.cross(V.sub(p[1], p[0]), V.sub(p[2], p[0])), ctr = [x, y+h/2, z], out = V.dot(n, V.sub(p[0], ctr)) > 0; const L = out ? p : p.slice().reverse(), N = V.norm(out ? n : n.map(v => -v)), id = L.map(v => m.vert(v, N, c, mat, uv(v))); for (let t = 1; t < id.length-1; t++) m.i.push(id[0], id[t], id[t+1]); };
  for (let a = 0; a < 3; a++) for (let s = 0; s < 2; s++) { const k = (u, v) => { const q = [0,0,0]; q[a] = s; q[(a+1)%3] = u; q[(a+2)%3] = v; return [q.join(''), a]; }; f(k(0,0), k(1,0), k(1,1), k(0,1)); }
  for (let a = 0; a < 3; a++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) { const q = t => { const e = [0,0,0]; e[a] = t; e[(a+1)%3] = u; e[(a+2)%3] = v; return e.join(''); }; f([q(0), (a+1)%3], [q(1), (a+1)%3], [q(1), (a+2)%3], [q(0), (a+2)%3]); }
}
Mesh.prototype.box = function (x, y, z, w, h, d, col, mat = 0) {
  if (mat === MAT.wood) { if (w > 2 && h > 1.5 && d > 2) return oBox.call(this, x, y, z, w, h, d, col, MAT.board); if (Math.min(w, h, d) > .02) { chamfer(this, x, y, z, w, h, d, col, mat, .014, .006); return this; } }
  return oBox.call(this, x, y, z, w, h, d, col, mat); };
const plain = function (m, P, col, mat, uvs) { const n = V.norm(V.cross(V.sub(P[1], P[0]), V.sub(P[P.length-1], P[0]))), k = P.map((p, j) => m.vert(p, n, col, mat, uvs ? uvs[j] : uvOf(p, n))); for (let t = 1; t < k.length-1; t++) m.i.push(k[0], k[t], k[t+1]); return m; };
Mesh.prototype.tri = function (a, b, c, col, mat) { return plain(this, [a, b, c], col, mat === MAT.wood ? MAT.board : mat); };
Mesh.prototype.quad = function (a, b, c, d, col, mat, uvs) {
  const U = V.sub(b, a), W = V.sub(d, a), A = Math.hypot(...V.cross(U, W)), n0 = V.norm(V.cross(U, W));
  if (mat === MAT.thatch && A > 6 && n0[1] > .25) { let p = a, u = U, w = W; if (a[1] > d[1]) { p = c; u = V.sub(d, c); w = V.sub(b, c); }
    const Lu = Math.hypot(...u), Lw = Math.hypot(...w), eu = V.norm(u), ew = V.norm(w), at = (s, t, h) => [0,1,2].map(i => p[i]+eu[i]*s+ew[i]*t+n0[i]*h), gr = A > 75 ? 1.45 : 1, nu = Math.round(Lu/.24/gr), nw = Math.round(Lw/.13/gr), H = (s, t) => { const q = t/.62+vn(s*.9, 3)*.5, f = q-Math.floor(q); return .05+.07*(1-f)*(1-f)+.06*vn(s*1.3, t*1.7)+.03*vn(s*5, t*2.5); }, P = [], id = [];
    for (let j = 0; j <= nw; j++) for (let i = 0; i <= nu; i++) { const s = Lu*i/nu, t = Lw*j/nw; P.push([at(s, t-(j ? 0 : .10*vn(s*6, 1)), H(s, t)), s, t]); }
    for (let j = 0; j <= nw; j++) for (let i = 0; i <= nu; i++) { const g = (x, y) => P[Math.min(nw, Math.max(0, y))*(nu+1)+Math.min(nu, Math.max(0, x))][0], N = V.norm(V.cross(V.sub(g(i+1,j), g(i-1,j)), V.sub(g(i,j+1), g(i,j-1)))), k = .72+.5*vn(i*.35, j*.4), q = P[j*(nu+1)+i], mo = vn(q[1]*.5+7, q[2]*.7); id.push(this.vert(q[0], V.dot(N, n0) > 0 ? N : N.map(v => -v), [col[0]*k*(1-.35*mo*mo), col[1]*k*(1-.12*mo*mo), col[2]*k*(1-.35*mo*mo)], mat, [q[1], q[2]])); }
    for (let j = 0; j < nw; j++) for (let i = 0; i < nu; i++) { const q = j*(nu+1)+i; this.i.push(id[q], id[q+1], id[q+nu+2], id[q], id[q+nu+2], id[q+nu+1]); }
    for (let k = 0; k < Lu*30; k++) { const s = R(0, Lu), l = R(.10, .28), h = R(0, .11), o1 = at(s, .06, h), o2 = at(s+.012, .06, h), o3 = at(s+R(-.03,.03), -l, h-.05*l-R(0,.05)), nn = V.norm(n0.map((v, i) => v-ew[i])), q = [o1, o3, o2].map(v => this.vert(v, nn, col.map(x => x*R(.6,1.1)), mat, [s, 0])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[1]); }
    return this; }
  return plain(this, [a, b, c, d], col, mat, mat === MAT.window || mat === MAT.licht ? uvs || [[0,0],[1,0],[1,1],[0,1]] : null); };
})();
