/* FRON & FREVEL – Jede Handlung bekommt ihre Bewegung. Zwei Wege:
   an()     kurze Geste: greifen, geben, bücken, Tür, hämmern … Die Wirkung kommt im Moment der Berührung.
   arbeit() länger dauernde Arbeit aus LEB.tu(): sucht zur Beschriftung die passende Bewegung und stimmt ihren Takt auf den Ton ab. */
import { clip } from './leute.js';
/* Beschriftung → Bewegung, Werkzeug. Die erste passende Zeile gilt. */
const ARBEIT = [
  [/^Fels brechen/, o => o.gerade ? null : ['k_hackboden', 'hacke']], [/raben$|graben|vortreiben|Sand schaufeln|Asche ausräumen/, o => o.werk === 'hacke' ? o.gerade ? null : ['k_hackboden', 'hacke'] : ['k_schaufeln', 'schaufel']], [/Kohle ausziehen/, ['k_ruehren', 'schaufel']], [/Türstock/, ['k_haemmern', 'hammer']], [/Hochklettern/, ['k_hochziehen']],
  [/Melken/, ['k_melken']], [/upfen/, ['k_zerlegen']], [/Aufsägen/, ['k_schleifen']], [/Umsehen/, ['k_untersuchen']], [/Riegel/, ['k_ziehen']], [/Schlachten|schlachten|aufbrechen|abbalgen|Scheren/, ['k_zerlegen', 'messer']], [/ernten$|säen$|Eier nehmen|Laub zusammen|Asche brennen/, ['k_pflanzen']],
  [/Eimer füllen/, o => o.pose === 'm_crouch_idle' ? ['k_schoepfen', 'eimer'] : ['k_ziehen']], [/^Trinken/, ['k_handtrinken']], [/aufladen|aufschichten|bringen|abladen|Säcke|Unterschlupf/, ['k_stapeln']], [/Luftlöcher/, ['k_stechen', 'stick']],
  [/Hinwerfen/, ['k_werfen']], [/Streicheln/, o => o.pose === 'm_crouch_idle' ? ['k_streichel_tief'] : ['k_streicheln']], [/verfüttern/, o => o.pose === 'm_crouch_idle' ? ['k_streuen'] : ['k_fuettern']],
  [/Hagebutten|Brombeeren|Himbeeren|Haselnüsse/, ['k_pfluecken']], [/aufheben|pflücken|sammeln/, ['k_buecken']], [/braten$|backen$/, ['k_braten', 'stick']], [/schleifen$/, o => ['k_schleifen', /Axt/.test(o.t) ? 'axe' : 'sense']], [/Herde tränken/, ['k_winken']] ];
/* Knopf in der Welt → Geste. Was hier fehlt, hat eine eigene Arbeit oder öffnet nur ein Fenster */
const KNOPF = [[/[Tt]ruhe/, 'k_truhe'], [/Tür zum Amtshaus/, 'k_klopfen'], [/^(Tür|Tor|Gatter) (öffnen|schließen)|^Kühlofen öffnen/, 'k_tuer'], [/ausleihen/, 'k_greifen'], [/Am Turm horchen/, 'k_klopfen'], [/Untersuchen|Glänzende Steine|Alten Stein/, 'k_untersuchen'], [/Huhn fangen|Huhn stehlen/, 'k_fangen'], [/Wegweiser|Pfahl ansehen/, 'k_zeigen'], [/Taufstein/, 'k_greifen'], [/Heu einlagern/, 'k_buecken'], [/^Ansprechen$/, 'k_gruss'], [/^Dreschen|^Lauge läuft/, null]];
const BEUGT = new Set(['k_buecken', 'k_untersuchen', 'k_fangen', 'k_truhe', 'k_aufsitzen', 'k_haemmern_tief']);
export function geste(K) {
const { P } = K; let g = null, wart = null, nr = 0, neuArm = false;
const frei = () => K.mode === 'play' || K.mode === 'dialog', sitzt = () => !!(K.STUBE && K.STUBE.sitz) || !!(K.HOF && K.HOF.fahrt);
/* o: nach (Wirkung), ding (Beutelding in der Hand), werk, mal (Wiederholungen), arm (nur Arm), warten (bis das Fenster zu ist) */
function an(c, o = {}) { const C = clip(c); if (!C) return o.nach && o.nach(); if (!frei()) { if (o.nach) o.nach(); else wart = [c, o, K.T]; return; } if (P.schwimmt || K.F || (K.LEB && (K.LEB.tat || K.LEB.ziel))) return o.nach && o.nach();
  if (g && !g.getan && g.nach) { g.getan = true; g.nach(); } const beugt = BEUGT.has(c), arm = !beugt && (o.arm || P.sp > .3 || sitzt() || P.sneak || P.jy > .05); if (beugt && sitzt()) return o.nach && o.nach();
  const v = o.v || 1; g = { c, t: 0, v, T: C.T*(o.mal || 1), k: C.c || 0, arm: arm ? 'R' : '', nach: o.nach, ding: o.ding, werk: o.werk, n: ++nr, beugt, art: K.mode }; neuArm = true; if (o.x !== undefined && !arm) P.yaw = Math.atan2(o.x-P.x, o.z-P.z); }
function lauf(dt) { if (wart && frei()) { const [c, o, t] = wart; wart = null; if (K.T-t < 240) an(c, o); } if (!g) return; if (K.mode === 'panel') return; if (K.F || P.schwimmt) { const q = g; g = null; if (!q.getan && q.nach) q.nach(); return; }
  g.t += dt*g.v; if (!g.getan && g.t >= g.k) { g.getan = true; if (g.nach) { const q = g; q.nach(); if (g !== q) return; } } if (g && (g.t >= g.T || (g.getan && !g.arm && P.sp > .5))) g = null; }
/* Haltung des ganzen Körpers, sonst nur der Arm */
const pose = () => g && !g.arm && !(K.LEB && K.LEB.tat) ? { k: 'g'+g.n, c: g.c, v: g.v, neu: 1, b: .13, werk: g.werk } : null;
function arme(m) { const an_ = !!(g && g.arm) && g.t < g.T-.14; m.halte('G', g ? g.c : 'k_greifen', 'R', an_, an_ && neuArm); if (an_) neuArm = false; }
function tue(t) { const r = KNOPF.find(q => q[0].test(t.label)); if (!r || !r[1]) return t.fn(); an(r[1], { x: t.x, z: t.z, nach: t.fn, v: r[1] === 'k_tuer' ? 1.25 : 1 }); }
/* Takt: Der Berührungspunkt der Bewegung fällt auf den Zeitpunkt, an dem der Ton kommt */
function arbeit(o) { const r = ARBEIT.find(q => q[0].test(o.t)); if (!r) return null; const a = typeof r[1] === 'function' ? r[1](o) : r[1]; if (!a) return null; const C = clip(a[0]); if (!C) return null; const e = o.erst ?? .5, mehr = C.loop && o.je && o.je < 5, mal = mehr ? Math.max(1, Math.round(o.je/C.T)) || 1 : 1; let v = mehr ? C.T/o.je : C.loop ? 1 : Math.max(C.c/e, C.T/o.d); if (mehr && v > 1.9) v /= 2; v = Math.min(2.4, Math.max(.4, v)); return { pose: a[0], werk: a[1], v, t0: C.loop ? (((C.c-e*v)%C.T)+C.T)%C.T : 0 }; }
return { an, lauf, pose, arme, tue, arbeit, KNOPF, ARBEIT, bremse: () => g && !g.getan && (g.beugt || (!g.arm && g.k > .3)) ? .12 : 1, neuerStand() { g = null; wart = null; }, get ding() { return g && g.ding && g.t > .15 ? g.ding : ''; }, get zieht() { return !!(g && g.c === 'k_huefte' && !g.getan); }, get jetzt() { return g; }, get wart() { return wart; } };
}
