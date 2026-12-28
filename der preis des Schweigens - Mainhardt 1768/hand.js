/* FRON & FREVEL – Was Jakob in der Hand hält: Auswahlrad, Benutzen, Tragehaltung. Der Stand liegt in S.l.hand. */
const DINGE = new Proxy(NEBEN.DINGE, { get: (o, k) => typeof k === 'string' && k[0] === '!' ? { ...STORY.ITEMS[k.slice(1)], b: k.slice(1) } : o[k] }), TAU = Math.PI*2, $ = id => document.getElementById(id);
import { DING3D } from './dinge3d.js';
export const WERK = ['flinte','axt','messer','schaufel','hacke','feuerstahl','eimer','sense','hammer','angel','schlinge','kastenfalle','reuse'];
const FANGZEUG = new Set(['angel','schlinge','kastenfalle','reuse']);
/* Modell und Haltung: h = am langen Arm, v = vor dem Körper */
const LANG = { flinte: ['flinte','h'], axt: ['axe','h'], schaufel: ['schaufel','h'], hacke: ['hacke','h'], sense: ['sense','v'], messer: ['messer','v'], eimer: ['eimer','h'], hammer: ['hammer','h'], angel: ['angel','h'], '!stock': ['stick','v'] };
export function hand(K) {
const { B, W, TON, P, cam, touch } = K, T3 = B.T, L = () => K.S.l, hat = k => k && k[0] === '!' ? K.S.i.includes(k.slice(1)) ? 1 : 0 : K.LEB.hat(k), name = k => k === 'laterne' ? 'Laterne' : k ? DINGE[k].t : 'Leere Hände';
const voll = () => K.S.i.includes('truhe');

/* ---------- In die Hand nehmen ---------- */
function nimm(k = '', still) { if (k === 'laterne') { K.lampe(); return; } if (K.LEB.tat || (k && !hat(k))) return; if (k && voll()) return K.toast('Du trägst die Truhe mit beiden Händen.'); const l = L(); if (l.hand && l.hand !== k) l.handAlt = l.hand; l.hand = k; if (!still && K.GESTE) K.GESTE.an('k_huefte', { arm: 1 }); K.S.h.grab.an = k === 'schaufel' || k === 'hacke' ? 1 : 0; if (k !== 'flinte') K.LEB.anlegen(false); if (!still) TON.kurz('rascheln', { g: .18, v: 1.3 }); K.hud(true); K.save(); }
const wechsle = () => nimm(L().hand ? '' : hat(L().handAlt) ? L().handAlt : '');
function weiter(r) { const l = ['', ...liste().filter(k => k !== 'laterne')], i = l.indexOf(L().hand || ''); nimm(l[(i+r+l.length)%l.length]); }

/* ---------- Benutzen ---------- */
function nutze() { if (K.mode !== 'play' || P.schwimmt || K.LEB.tat || K.HOF.fahrt || voll()) return; const k = L().hand, E = K.LEB, d = DINGE[k]; if (!k) return;
  if (k === 'flinte') return E.ziel ? E.schuss() : E.anlegen(true); if (FANGZEUG.has(k)) return K.FANG.nutze(k); if (k === 'schaufel' || k === 'hacke') return K.GRAB.grabe(); if (k === 'hammer') return K.BAU.aktiv() ? K.BAU.setze() : K.toast(K.GUT.garten() ? 'Bauen kannst du im Grasgarten hinter dem Haus der Mutter. Auf der Karte ist er das grüne Haus.' : 'Bauen kannst du nur auf deinem eigenen Grund. Auf der Karte ist er das grüne Haus.'); if (k === 'axt' && E.baumHier() >= 0) return E.hacken(); if (k === 'feuerstahl') return E.feuerMachen(); if (d.satt) return E.iss(k); if (k === 'huhn_tot') return E.rupfe(); if (k === 'scheit' && K.GRAB.last.dach) return K.GRAB.stuetze(); if ((k === 'laub' || k === 'ast') && hat('ast') >= 6) return E.dachBauen();
  if (K.target) return K.act(); K.toast({ axt: 'Stell dich vor einen Baum.', messer: 'Geh damit an ein erlegtes Tier oder an den Hackklotz.', eimer: 'Füllen kannst du ihn am Brunnen, am Bach und am Weiher.', sense: 'Damit mähst du reifes Korn.' }[k] || d.x); }
/* Beschriftung am Handknopf */
function verb() { const k = L().hand, E = K.LEB; if (!k) return touch ? 'Hände' : ''; if (k === 'flinte') return E.ziel ? (E.laden > 0 ? 'lädt …' : 'Schuss') : 'Zielen'; if (k === 'schaufel' || k === 'hacke') return K.GRAB.wozu() || 'Graben'; if (FANGZEUG.has(k)) return K.FANG.verb(k); if (k === 'axt') return E.baumHier() >= 0 ? 'Fällen' : 'Axt'; if (k === 'feuerstahl') return 'Feuer'; if (k === 'hammer') return K.BAU.aktiv() ? 'Bauen' : 'Hammer'; if (DINGE[k].satt) return 'Essen'; if (k === 'huhn_tot') return 'Rupfen'; return DINGE[k].t.split(' ').pop(); }

/* ---------- Auswahlrad ---------- */
let R = null; const speise = () => { const h = L().hand; return h && DINGE[h].satt ? h : Object.keys(DINGE).filter(k => DINGE[k].satt && hat(k)).sort((a, b) => DINGE[b].satt-DINGE[a].satt)[0]; };
function liste() { const o = ['laterne', ...WERK.filter(hat)], s = speise(); if (s) o.push(s); for (const k of [L().hand, L().handAlt]) if (k && hat(k) && !o.includes(k)) o.push(k); return o; }
function auf(art) { if (K.mode !== 'play' || K.LEB.tat || K.HOF.fahrt) return; K.LEB.anlegen(false); const l = liste(), n = l.length; R = { l, i: -1, art, x: 0, y: 0, seit: performance.now() }; K.mode = 'rad'; document.body.classList.add('rad'); K.click();
  $('radR').innerHTML = l.map((k, i) => { const a = i/n*TAU; return `<button data-i="${i}" style="left:${(50+38.5*Math.sin(a)).toFixed(1)}%;top:${(50-38.5*Math.cos(a)).toFixed(1)}%" class="${k === L().hand || (k === 'laterne' && P.lamp) ? 'da' : ''}" aria-label="${name(k)}">${K.LEB.bild(k.replace('!', ''))}${hat(k) > 1 && !WERK.includes(k) ? `<b>${hat(k)}</b>` : ''}</button>`; }).join(''); zeige(); }
function zeige() { for (const b of $('radR').children) b.classList.toggle('on', +b.dataset.i === R.i); const k = R.i >= 0 ? R.l[R.i] : null; $('radN').textContent = k ? (k === 'laterne' ? P.lamp ? 'Laterne löschen' : 'Laterne' : name(k)) : L().hand ? name(L().hand) : 'Leere Hände'; $('radL').hidden = !L().hand; }
function zu(k) { if (!R) return; R = null; if (K.mode === 'rad') K.mode = 'play'; document.body.classList.remove('rad'); if (k !== undefined) nimm(k); K.hud(true); }
/* Richtung vom Ausgangspunkt: Finger oder Maus */
function richte(dx, dy) { if (!R) return; const d = Math.hypot(dx, dy); const i = d < 26 ? -1 : Math.round(((Math.atan2(dx, -dy)+TAU)%TAU)/TAU*R.l.length)%R.l.length; if (i !== R.i) { R.i = i; if (i >= 0) TON.kurz('holz', { g: .05, v: 2 }); zeige(); } }
const maus = (dx, dy) => { if (!R) return; R.x += dx; R.y += dy; const d = Math.hypot(R.x, R.y); if (d > 90) { R.x *= 90/d; R.y *= 90/d; } richte(R.x, R.y); };
const los = () => { if (!R) return; if (R.i >= 0) zu(R.l[R.i]); else if (R.art === 'taste') zu(); else R.art = 'offen'; };
/* Das Klickereignis des öffnenden Fingers darf nicht gleich etwas auswählen */
$('rad').addEventListener('click', e => { if (R && performance.now()-R.seit < 350) e.stopPropagation(); }, true);
$('radR').addEventListener('click', e => { const b = e.target.closest('button'); if (b && R) zu(R.l[+b.dataset.i]); });
$('radL').addEventListener('click', () => zu('')); $('radB').addEventListener('click', () => { zu(); K.beutel(); }); $('rad').addEventListener('click', e => { if (e.target.id === 'rad') zu(); });

/* ---------- Kleine Dinge als Körper ---------- */
const G = {}; function klein(k) { if (G[k]) return G[k]; const b3 = DINGE[k].b; if (DING3D[b3]) { const h = DING3D[b3](), g = new T3.Group(), q = new T3.Box3().setFromObject(h), z = q.getSize(new T3.Vector3()), gr = Math.min(1.15, (HAENG.has(b3) ? .30 : .19)/Math.max(z.x, z.y, z.z)); h.scale.multiplyScalar(gr); h.position.y = HAENG.has(b3) ? -q.max.y*gr+.02 : -q.min.y*gr-.005; g.add(h); g.matrixAutoUpdate = false; g.visible = false; B.s.add(g); return G[k] = g; } const m = new ENGINE.Mesh(), { MAT: M_, M4: Q, seq } = ENGINE, b = DINGE[k].b, kug = (x, y, z, a, c, h = a, t = a, q = 0) => m.sph(x, y, z, a, h, t, c, q, 12, 9);
  if (b === 'fleisch' || b === 'braten') { kug(0, .03, 0, .085, b === 'braten' ? [.42,.20,.07] : [.52,.17,.13], .065, .11); m.push(seq(Q.t(0, .03, -.10), Q.rx(-1.5))); m.cone(0, 0, 0, .012, .014, .10, [.80,.74,.60], 0, 7); m.pop(); }
  else if (b === 'brot') kug(0, .03, 0, .085, [.42,.24,.10], .06, .13); else if (b === 'apfel') { kug(0, .035, 0, .042, [.60,.12,.06]); m.cone(0, .07, 0, .003, .002, .03, [.25,.16,.08], 0, 5); } else if (b === 'ei') kug(0, .035, 0, .024, [.80,.66,.48], .032, .024); else if (['himbeere','brombeere','haselnuss','walnuss','zwetschge'].includes(b)) { const [r, h, f, n] = { himbeere: [.010, .012, [.62,.05,.09], 7], brombeere: [.010, .012, [.05,.02,.07], 7], haselnuss: [.009, .010, [.42,.24,.10], 7], walnuss: [.018, .019, [.40,.28,.15], 3], zwetschge: [.017, .024, [.14,.08,.22], 3] }[b]; for (let i = 0; i < n; i++) kug((n > 3 ? .022 : .020)*Math.cos(i*2.4), .03+.008*(i%3), (n > 3 ? .022 : .020)*Math.sin(i*2.4), r, f, h, r); } else if (b === 'beere') for (let i = 0; i < 7; i++) kug(.025*Math.cos(i*2.4), .03+.01*(i%3), .025*Math.sin(i*2.4), .013, [.70,.08,.04], .018, .013); else if (b === 'pilz') { m.cone(0, -.01, 0, .022, .018, .06, [.80,.72,.58], 0, 9); kug(0, .06, 0, .05, [.36,.19,.09], .03); }
  else if (k === 'ast' || k === 'eisen') { m.push(Q.rx(1.45)); m.cone(0, -.45, 0, .018, .014, .95, k === 'ast' ? [.30,.23,.16] : [.20,.20,.21], k === 'ast' ? M_.wood : 0, 7); m.pop(); } else if (b === 'scheit') { m.push(Q.rx(1.5)); m.cone(0, -.22, 0, .055, .052, .46, [.55,.38,.21], M_.wood, 5); m.pop(); } else if (b === 'huhn') { kug(0, -.16, 0, .09, [.40,.20,.09], .14, .10); kug(0, -.33, .02, .03, [.45,.24,.11], .05); }
  else if (['sack','saat','salz','kohle','sand','asche','laub','pott'].includes(b)) { const c = { kohle: [.05,.05,.05], laub: [.45,.24,.08], sand: [.62,.55,.42] }[b] || [.55,.47,.34]; kug(0, -.13, 0, .11, c, .14, .10); m.cone(0, -.03, 0, .035, .05, .07, [.50,.42,.30], 0, 9); } else if (b === 'milch' || b === 'wein') { m.cone(0, -.08, 0, .055, .045, .17, b === 'wein' ? [.32,.17,.10] : [.50,.36,.22], 0, 12); }
  else if (b === 'tuch' || b === 'leder') kug(0, .0, 0, .10, b === 'tuch' ? [.60,.55,.44] : [.34,.19,.10], .035, .15); else if (['erz','silber','muenze','nagel','hufeisen','haken'].includes(b)) kug(0, .03, 0, b === 'erz' ? .05 : .026, b === 'erz' ? [.30,.30,.33] : [.55,.56,.58], b === 'erz' ? .04 : .008); else kug(0, .03, 0, .035, [.42,.32,.22], .028, .05);
  const g = B.baue(m); g.matrixAutoUpdate = false; g.visible = false; return G[k] = g; }
const HAENG = new Set(['sack','saat','salz','kohle','sand','asche','laub','milch','wein','huhn','scheit','ast','eisen']);
const art = k => LANG[k] ? LANG[k][1] : HAENG.has(DINGE[k].b) ? 'h' : 'v';
/* Nach der Körperbewegung: Ding an die rechte Hand setzen */
const v = new T3.Vector3(), y = new T3.Vector3(), q = new T3.Vector3();
function zeig(k, vR, yaw, setze) { const s = Math.sin(yaw), c = Math.cos(yaw), l = LANG[k]; if (l) { const [n] = l; if (k === 'flinte') setze([n, 'hand'], vR, y.set(s, .16, c), .02, q.set(0, 1, 0)); else if (k === 'axt' || k === 'hacke') setze([n, 'hand'], vR, y.set(s, -.12, c), .16, q.set(c, 0, -s)); else if (k === 'schaufel') setze([n, 'hand'], vR, y.set(s, -.10, c), .10); else if (k === 'sense' || k === '!stock') setze([n, 'hand'], vR, y.set(s*.05, 1, c*.05), .0, 'oben'); else if (k === 'messer') setze([n, 'hand'], vR, y.set(s, .25, c), 0); else setze([n, 'hand'], vR, y.set(0, 1, 0), 0); return; }
  const g = klein(k); g.visible = true; g.matrix.makeRotationY(yaw); g.matrix.setPosition(vR.x+s*.03, vR.y, vR.z+c*.03); g.matrixWorldNeedsUpdate = true; }
const weg = () => { for (const k in G) G[k].visible = false; };
function lauf() { const l = L(), k = l.hand; if (k && !hat(k)) { l.hand = ''; K.S.h.grab.an = 0; K.LEB.anlegen(false); K.hud(true); } if (K.LEB.ziel && (l.hand !== 'flinte' || K.HOF.fahrt)) K.LEB.anlegen(false); }
return { nimm, wechsle, weiter, nutze, verb, auf, zu, los, richte, maus, liste, art, zeig, weg, lauf, name, get rad() { return R; } };
}
