// ---------- Sons: música e efeitos separados nas configurações ----------
// M().mudo = música (e narração). Efeitos sonoros (cliques, recompensas, vozinhas, sirene) têm chave própria.
function sfxLigado() { try { return localStorage.getItem('pv-sfx') !== '0'; } catch (e) { return true; } }
function alternaSfx() { const on = !sfxLigado(); try { localStorage.setItem('pv-sfx', on ? '1' : '0'); } catch (e) { } if (on) somClique(); return on; }
function sfxCtx() { blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)(); if (blipCtx.state === 'suspended') blipCtx.resume(); return blipCtx; }
function tom(c, t, f, dur, vol, tipo = 'triangle', f2) { return tom_(c, t, f, dur, vol, tipo, f2); }
const tom_ = (c, t, f, dur, vol, tipo = 'triangle', f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02); };
let cliqueUlt = 0;
function somClique(tipo) {   // toque curto e macio, tipo bolha de madeira
  if (!sfxLigado()) return; const ag = performance.now(); if (ag - cliqueUlt < 60) return; cliqueUlt = ag;
  try { const c = sfxCtx(), t = c.currentTime + .005;
    if (tipo === 'fecha') { tom(c, t, 620, .07, .07, 'sine', 380); return; }
    tom(c, t, 880, .06, .08, 'sine', 560); tom(c, t, 1760, .03, .025, 'triangle'); } catch (e) { }
}
function somMoedas(n = 4) {   // recompensa: moedinhas tilintando
  if (!sfxLigado()) return;
  try { const c = sfxCtx(), t0 = c.currentTime + .02; for (let i = 0; i < n; i++) { const t = t0 + i * .065 + Math.random() * .02, f = 1900 + Math.random() * 900; tom(c, t, f, .18, .06, 'sine'); tom(c, t, f * 1.5, .1, .025, 'triangle'); } } catch (e) { }
}
// somConquista ganha moedinhas junto
{ const sc = somConquista; somConquista = function (forte) { sc(forte); somMoedas(3); }; }
// todo toque em botão faz um clique (os de fechar fazem um som mais grave)
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button, .btn, [role="button"], .s-bt, .ab, a'); if (!b || b.disabled) return;
  somClique(/(^|\s)(cfg-x|po-volta|fecha|x)(\s|$)|✕|×|Fechar|Voltar/.test(b.className + ' ' + (b.textContent || '').slice(0, 12)) ? 'fecha' : ''); }, { capture: true, passive: true });
// música calma no distrito: começa no primeiro toque (o iPhone só libera áudio depois de um toque)
document.addEventListener('pointerdown', () => { try { if (J.fase === 'fim1' && document.getElementById('setor') && !M().mudo) { M().inicia(); M().cena('calmo'); } } catch (e) { } }, { passive: true });
