/* FRON & FREVEL – Grafikeinstellungen: Voreinstellungen, einzelne Regler, Automatik, gleichmäßige Bildrate, Anzeige.
   Stufe 2 der Regler ist der Grundzustand des Geräts; bild.js setzt die Werte um (B.einstellen). */
export const VOR = {
  niedrig: { aufl: .7, weit: 0, detail: 0, gras: 0, schatten: 0, licht: 0, effekte: 0, kanten: 0 },
  mittel: { aufl: .85, weit: 1, detail: 1, gras: 1, schatten: 1, licht: 1, effekte: 1, kanten: 2 },
  hoch: { aufl: 1, weit: 2, detail: 2, gras: 2, schatten: 2, licht: 2, effekte: 2, kanten: 4 },
  ultra: { aufl: 1, weit: 3, detail: 3, gras: 3, schatten: 3, licht: 2, effekte: 2, kanten: 4 } };
const REGLER = [['aufl', 'Auflösung', [[.5, '50 %'], [.7, '70 %'], [.85, '85 %'], [1, '100 %']]], ['weit', 'Sichtweite', [[0, 'Nah'], [1, 'Mittel'], [2, 'Weit'], [3, 'Sehr weit']]], ['detail', 'Detailtiefe', [[0, 'Niedrig'], [1, 'Mittel'], [2, 'Hoch'], [3, 'Sehr hoch']]], ['gras', 'Gras und Laub', [[0, 'Wenig'], [1, 'Mittel'], [2, 'Dicht'], [3, 'Sehr dicht']]],
  ['schatten', 'Schatten', [[0, 'Einfach'], [1, 'Mittel'], [2, 'Hoch'], [3, 'Sehr hoch']]], ['licht', 'Bewegtes Licht', [[0, 'Sparsam'], [1, 'Mittel'], [2, 'Voll']]], ['effekte', 'Lichteffekte', [[0, 'Aus'], [1, 'Mittel'], [2, 'Voll']]], ['kanten', 'Kantenglättung', [[0, 'Aus'], [2, '2×'], [4, '4×']]]];
/* Stufen der Automatik, vom Schönsten zum Schnellsten; r: ändert nur die Auflösung, hilft also nicht, wenn der Prozessor bremst */
const LEITER = [VOR.hoch, { ...VOR.hoch, aufl: .85, r: 1 }, { ...VOR.hoch, aufl: .85, schatten: 1, licht: 1, detail: 1 }, VOR.mittel, { ...VOR.mittel, aufl: .7, r: 1 }, { ...VOR.niedrig, aufl: .7, gras: 1, detail: 1 }, VOR.niedrig, { ...VOR.niedrig, aufl: .5, r: 1 }];
/* „ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x2520) Direct3D11 vs_5_0 ps_5_0, D3D11)“ wird zu „NVIDIA GeForce RTX 3060 Laptop GPU“ */
export const chipName = s => { s = s.replace(/\((R|TM)\)/gi, ''); const m = s.match(/^ANGLE \([^,]*, (.*)$/); if (m) s = m[1]; return s.replace(/ ?(\(0x| Direct3D|, D3D|, OpenGL|, Unspecified|OpenGL ES).*$/, '').replace(/\s+/g, ' ').trim(); };
/* Grafik im Prozessor: Intel (außer Arc) und AMD ohne Kartennummer */
export const sparsam = s => /Intel|SwiftShader|Basic Render|Radeon(\(TM\))? Graphics|Radeon(\(TM\))? Vega/i.test(s) && !/Arc/i.test(s);
export function grafik(B, touch) {
  const KEY = 'raeuber_grafik2', lies = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const roh = (() => { try { const gl = B.r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { return ''; } })(), chip = chipName(roh);
  const win = /Windows/.test(navigator.userAgent), klein = !touch && sparsam(roh);
  const S = Object.assign({ v: 'auto', e: { ...VOR.hoch }, stufe: klein ? 3 : 0, rate: 60, zeig: 0 }, lies() || {}); if (!lies()) try { const a = localStorage.getItem('raeuber_grafik'); if (a === 'hoch') S.v = 'hoch'; if (a === 'spar') S.v = 'niedrig'; } catch (e) {}
  const jetzt = () => S.v === 'auto' ? LEITER[Math.min(S.stufe, LEITER.length-1)] : S.v === 'eigen' ? S.e : VOR[S.v] || VOR.hoch, merke = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const wende = () => { const { r, ...e } = jetzt(); B.einstellen(e); warte = 100; bild = []; spaet = 0; merke(); };
  /* ---- Takt: Bildschirme mit 120 oder 144 Hz bekommen jedes zweite Bild. Gleichmäßige 60 bis 82 wirken ruhiger als schwankende 60 bis 144 ---- */
  let abst = [], hz = 60, n = 0, alt = 0, bild = [], cpu = 0, warte = 200, spaet = 0, zeigT = 0;
  const teiler = () => S.rate === 0 ? 1 : Math.max(1, Math.floor(hz/(S.rate-2)));
  function takt(t) { const d = t-alt; alt = t; if (d > 1 && d < 100) { abst.push(d); if (abst.length >= 120) { const s = [...abst].sort((a, b) => a-b); hz = Math.min(360, 1000/s[12]); for (const h of [60, 75, 90, 120, 144, 165, 240]) if (Math.abs(hz-h) < h*.04) hz = h; abst = []; } } return ++n%teiler() === 0; }
  /* raw: Sekunden seit dem letzten Bild, ms: Arbeit des Hauptfadens dafür */
  function miss(raw, ms, laeuft) { if (raw > .5) return; const soll = teiler()/hz; bild.push(raw); cpu += (ms-cpu)*.05; if (bild.length > 240) bild.shift(); if ((zeigT += raw) > .5) { zeigT = 0; anzeigen(); }
    if (S.v !== 'auto' || !laeuft) return; if (--warte > 0) return; warte = 60; const L = bild.slice(-60), z = L.filter(q => q > Math.max(soll*1.45, 1/50)).length; if (z > 15) spaet++; else spaet = 0; if (spaet >= 2) { let s = S.stufe+1; if (cpu > soll*700) while (LEITER[s] && LEITER[s].r && LEITER[s+1]) s++; if (s < LEITER.length) { S.stufe = s; wende(); } spaet = 0; } }
  let feld = null; function anzeigen() { if (!S.zeig) { if (feld) feld.remove(), feld = null; return; } if (!feld) { feld = document.createElement('div'); feld.id = 'rate'; document.body.append(feld); } const L = bild.slice(-120); if (!L.length) return; const m = L.reduce((a, b) => a+b)/L.length, s = [...L].sort((a, b) => b-a); feld.textContent = `${Math.round(1/m)} Bilder/s · langsamstes ${Math.round(s[0]*1000)} ms · Rechenzeit ${cpu.toFixed(1)} ms`; }
  /* ---- Seite ---- */
  let offen = false; const reihe = (nam, k, L, an) => `<div class="owahl"><span>${nam}</span><div>${L.map(([v, t]) => `<button data-ow="g_${k}:${v}"${String(an) === String(v) ? ' aria-pressed="true"' : ''}>${t}</button>`).join('')}</div></div>`;
  const html = () => { const e = jetzt(), li = S.v === 'auto' && S.stufe ? ` Zurzeit angepasst auf ${S.stufe < 3 ? 'etwas unter Hoch' : S.stufe < 5 ? 'Mittel' : 'Niedrig'}.` : ''; return `<div id="grafE">${reihe('Grafik', 'v', [['auto', 'Automatisch'], ['niedrig', 'Niedrig'], ['mittel', 'Mittel'], ['hoch', 'Hoch'], ['ultra', 'Ultra'], ...(S.v === 'eigen' ? [['eigen', 'Eigene']] : [])], S.v)}${S.v === 'auto' ? `<p class="hint">Senkt die Grafik von selbst, wenn es ruckelt.${li}</p>` : ''}
<details id="grafD"${offen ? ' open' : ''}><summary>Einzeln anpassen</summary>${REGLER.map(([k, t, L]) => reihe(t, k, L, e[k])).join('')}${reihe('Bildrate', 'rate', [[30, 'Um 30'], [60, 'Um 60'], [0, 'Höchste']], S.rate)}${reihe('Bildrate zeigen', 'zeig', [[0, 'Aus'], [1, 'An']], S.zeig)}<p class="hint">Ruckelt es, helfen zuerst Schatten, Detailtiefe und Sichtweite, bei hoher Bildschirmauflösung auch die Auflösung.${chip ? `<br>Grafikchip: ${chip.replace(/[<>&]/g, '')}` : ''}</p>${win && klein ? '<p class="hint"><b>Der Browser nutzt die sparsame Grafik.</b> Hat der Rechner eine zweite, stärkere Grafikkarte: Windows-Einstellungen, System, Anzeige, Grafik, den Browser hinzufügen, „Hohe Leistung“ wählen und den Browser neu starten.</p>' : ''}</details></div>`; };
  addEventListener('toggle', e => { if (e.target.id === 'grafD') offen = e.target.open; }, true);
  function dran(k, v) { if (!k.startsWith('g_')) return false; k = k.slice(2); if (k === 'v') { S.v = v; if (v === 'auto') S.stufe = klein ? 3 : 0; wende(); } else if (k === 'rate' || k === 'zeig') { S[k] = +v; merke(); anzeigen(); } else { const { r, ...e } = jetzt(); S.e = { ...e, [k]: +v }; S.v = 'eigen'; wende(); } const q = document.getElementById('grafE'); if (q) { q.outerHTML = html(); const b = document.querySelector(`#grafE [data-ow="g_${k}:${v}"]`); if (b) b.focus({ preventScroll: true }); } return true; }
  wende(); return { takt, miss, html, dran, chip, setze: v => dran('g_v', v), S, jetzt, get hz() { return hz; }, get teiler() { return teiler(); } };
}
