/* FRON & FREVEL – Übung: gemeinsame Bedienung und Lernstufen für alle Handwerksspiele.
   Eine Hand reicht: drücken (Knopf, Bild oder Leertaste) und dabei seitlich ziehen (oder A und D).
   Stufe 0 Anfänger: Zonen und Worte. 1 Lehrling: Zonen, Worte nur bei Fehlern. 2 Geselle: schmale Marke, keine Worte. 3 Meister: nichts. */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function uebung(K) {
const $ = id => document.getElementById(id), I = { halt: false, dx: 0, links: 0, rechts: 0, los: 0, an: 0 }; let an = null, ptr = null;
const tasten = { a: 'links', arrowleft: 'links', d: 'rechts', arrowright: 'rechts' };
function runter(e) { if (!an) return; e.preventDefault(); if (ptr !== null) return; ptr = e.pointerId; I.x = I.tx = e.clientX; I.halt = true; I.an = 1; }
addEventListener('pointermove', e => { if (!an || e.pointerId !== ptr) return; I.dx += (e.clientX-I.x)/Math.min(innerWidth, 700); I.x = e.clientX; });
const hoch = e => { if (e.pointerId !== ptr) return; ptr = null; if (I.halt) I.los = 1; I.halt = false; }; addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch);
addEventListener('blur', () => { I.halt = false; I.links = I.rechts = 0; ptr = null; });
for (const id of ['ufl', 'uhaupt']) $(id).addEventListener('pointerdown', runter); $('uweg').addEventListener('click', () => an && an.weg()); $('ufl').addEventListener('contextmenu', e => e.preventDefault());
function taste(k, da) { if (!an) return; if (tasten[k]) I[tasten[k]] = da ? 1 : 0; else if (k === ' ' || k === 'e' || k === 'enter') { if (da && !I.halt) { I.halt = true; I.an = 1; } else if (!da && I.halt) { I.halt = false; I.los = 1; } } else if (k === 'escape' && da) an.weg(); }
/* seitliche Bewegung seit dem letzten Bild: Ziehen in Bildbreiten, Tasten als Tempo */
function quer(dt) { const v = I.dx+(I.rechts-I.links)*dt*.42; I.dx = 0; return v; }
const nimm = k => { const v = I[k]; I[k] = 0; return v; };
function auf(name, o) { an = o; I.halt = false; I.dx = I.los = I.an = 0; ptr = null; K.mode = 'mini'; document.body.classList.add('uebt'); $('uname').textContent = name; if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock(); }
function zu() { an = null; I.halt = false; document.body.classList.remove('uebt'); K.mode = 'play'; }
function sag(t) { if ($('usagt').textContent !== t) $('usagt').textContent = t; }
/* Anzeige: Strich 0..1, Zone [von, bis] oder null, Füllung 0..1 */
function zeige({ p, z, f, n, l, r }) { $('ubar').style.visibility = p === undefined && f === undefined ? 'hidden' : 'visible'; $('up').style.display = p === undefined ? 'none' : ''; if (p !== undefined) $('up').style.left = clamp(p, 0, 1)*100+'%'; $('uf').style.width = clamp(f || 0, 0, 1)*100+'%'; $('uz').style.display = z ? '' : 'none'; if (z) { $('uz').style.left = z[0]*100+'%'; $('uz').style.width = (z[1]-z[0])*100+'%'; } if ($('uhaupt').textContent !== n) $('uhaupt').textContent = n; $('ul').textContent = l || ''; $('ur').textContent = r || ''; }
const stufe = b => K.hilfe === 'immer' ? 0 : K.hilfe === 'nie' ? 3 : K.HOF.rang(b);
/* Nachdenken: Vergleich mit dem Stück des Meisters, eine Frage zum größten Fehler, dann weiter */
function besprich({ titel, bild, werte, frage, wer, fertig }) { const [t, ja, n1, n2, warum] = frage, A = [ja, n1, n2].map((a, i) => [a, i === 0]).sort(() => Math.random()-.5); K.panel(`<h2>${titel}</h2>${bild}<ul class="uwert">${werte.map(([n, q, x]) => `<li><span>${n}</span><i><b style="width:${Math.round(q*100)}%"></b></i><em>${x}</em></li>`).join('')}</ul><h3>${wer ? 'Der Meister fragt' : 'Denk nach'}</h3><p>${t}</p><div class="btns" id="ufrage">${A.map((a, i) => `<button data-i="${i}">${a[0]}</button>`).join('')}</div>`); if (wer) K.TON.sag(wer, t);
  $('panelIn').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) { if (e.target.closest('[data-z]')) { K.closePanel(); fertig(richtig); } return; } if (richtig !== null) return; richtig = A[+b.dataset.i][1]; K.click(); for (const q of $('ufrage').children) { q.disabled = true; if (A[+q.dataset.i][1]) q.classList.add('ja'); } if (!richtig) b.classList.add('nein'); const p = document.createElement('div'); p.innerHTML = `<p><b>${richtig ? 'Stimmt.' : 'Nicht ganz.'}</b> ${warum}</p><div class="btns"><button class="big" data-z="1">Weiter</button></div>`; $('panelIn').append(p); if (wer) K.TON.sag(wer, warum); p.scrollIntoView({ block: 'end', behavior: 'smooth' }); }; let richtig = null; }
return { I, quer, nimm, auf, zu, sag, zeige, stufe, besprich, taste, get an() { return an; } };
}
