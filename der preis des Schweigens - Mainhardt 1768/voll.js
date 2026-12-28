/* FRON & FREVEL – Vollbild: Symbol im Hauptmenü, Schalter in den Optionen, Taste V.
   Browser erlauben Vollbild nur direkt nach einem Tipp oder Tastendruck. Die Wahl wird gemerkt und beim nächsten Spielstart wieder aufgenommen. */
export function voll(K, O, merke) { const D = document, E = D.documentElement, rein = E.requestFullscreen || E.webkitRequestFullscreen, raus = D.exitFullscreen || D.webkitExitFullscreen, an = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
const geht = !!(rein && raus && (D.fullscreenEnabled || D.webkitFullscreenEnabled)); let nein = !geht;
const NEIN = 'Hier lässt der Browser kein Vollbild zu.', knopf = D.getElementById('bVoll');
/* Alle sichtbaren Schalter auf den wirklichen Zustand setzen: Esc und die Zurück-Geste beenden das Vollbild auch ohne uns */
function zeige() { const a = an(); D.body.classList.toggle('voll', a); knopf.hidden = !geht; knopf.setAttribute('aria-pressed', a); knopf.setAttribute('aria-label', knopf.title = a ? 'Vollbild beenden' : 'Vollbild'); for (const b of D.querySelectorAll('[data-ow^="voll:"]')) { if (b.dataset.ow === 'voll:'+ +a) b.setAttribute('aria-pressed', 'true'); else b.removeAttribute('aria-pressed'); } for (const h of D.querySelectorAll('.vollh')) h.hidden = !nein; }
const absage = still => { nein = true; zeige(); if (!still) K.toast(NEIN); };
async function setze(ja, still) { if (!geht) return absage(still); if (ja === an()) return zeige(); try { if (ja) { await rein.call(E, { navigationUI: 'hide' }); nein = false; } else await raus.call(D); } catch (e) { if (ja) absage(still); } zeige(); }
function wechsel() { const a = an(); if (a || D.visibilityState === 'visible') { O.voll = +a; merke(); } zeige();
  /* Wo der Browser es erlaubt, bleibt Esc im Vollbild eine Spieltaste; lange halten beendet das Vollbild immer */
  const t = navigator.keyboard; try { if (a && t && t.lock) t.lock(['Escape']).catch(() => {}); else if (t && t.unlock) t.unlock(); } catch (e) {} dispatchEvent(new Event('resize')); }
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, wechsel);
knopf.addEventListener('click', () => { K.click(); setze(!an()); });
addEventListener('keydown', e => { if (e.key === 'Escape' && D.pointerLockElement) D.exitPointerLock(); if (e.key.toLowerCase() !== 'v' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || K.mode === 'mini' || e.target.matches && e.target.matches('textarea,input:not([type=range])')) return; setze(!an()); });
zeige();
return { setze, zeige, wieder: () => { if (O.voll && geht && !an()) setze(true, true); }, html: () => (setTimeout(zeige), `<div class="owahl"><span>Vollbild</span><div>${[[0, 'Aus'], [1, 'An']].map(([v, t]) => `<button data-ow="voll:${v}"${geht ? '' : ' disabled'}${+an() === v ? ' aria-pressed="true"' : ''}>${t}</button>`).join('')}</div></div><p class="hint vollh"${nein ? '' : ' hidden'}>${NEIN}</p>`), get an() { return an(); }, geht };
}
