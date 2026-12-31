// ---------- Recompensa que se mexe (pacote 1) ----------
// ícones voam até o HUD, número sobe girando, "⚡ Força +N" grande, faixa dourada rolando no topo e comemoração de capítulo.
const RV_IC = { cred: 'moeda', metal: 'metal', madeira: 'madeira', cristais: 'cristal', polen: 'polen', reparo: 'caixaferr', acel5: 'ampulheta', acel15: 'ampulheta', acel60: 'ampulheta', xp: 'xp' };
const rvIcSrc = k => `img/ic/${RV_IC[k] || 'moeda'}.${k === 'polen' ? 'svg' : 'webp'}`;
function rvAlvo(k) {   // onde o recurso "mora" no HUD
  const st = document.getElementById('setor'); if (!st) return null;
  const el = k === 'cristais' ? st.querySelector('[data-l=cr]') : k === 'polen' ? st.querySelector('[data-l=po]') : k === 'xp' ? st.querySelector('.s-av') : st.querySelector('.s-menu [data-m=mochila]');
  if (!el) return null; const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
let rvTick = 0;
function rvPing() { if (!sfxLigado()) return; const ag = performance.now(); if (ag - rvTick < 45) return; rvTick = ag; try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 2400 + Math.random() * 500, .09, .05, 'sine'); } catch (e) { } }
function rvRola(el, de, ate) {   // número subindo girando
  const no = [...el.childNodes].reverse().find(n => n.nodeType === 3 && /\d/.test(n.textContent)); if (!no || de === ate) return;
  const t0 = performance.now(), D = 700; const passo = () => { const k = Math.min(1, (performance.now() - t0) / D), e = 1 - (1 - k) ** 3; no.textContent = Math.round(de + (ate - de) * e).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(passo); }; passo();
}
function voaRec(k, n, de) {
  const alvo = rvAlvo(k); if (!alvo || !n) return; de = de || { x: innerWidth / 2, y: innerHeight * .45 };
  const qt = Math.min(8, Math.max(3, Math.ceil(Math.log2(n + 1) * 1.6))), src = rvIcSrc(k);
  const tag = document.createElement('div'); tag.className = 'rv-mais'; tag.innerHTML = `<img src="${src}" alt="">+${Number(n).toLocaleString('pt-BR')}`; tag.style.left = de.x + 'px'; tag.style.top = de.y + 'px'; document.body.appendChild(tag); setTimeout(() => tag.remove(), 1300);
  for (let i = 0; i < qt; i++) {
    const im = document.createElement('img'); im.className = 'rv-voa'; im.src = src; document.body.appendChild(im);
    const ang = Math.random() * Math.PI * 2, r = 26 + Math.random() * 30, sx = de.x + Math.cos(ang) * r, sy = de.y + Math.sin(ang) * r * .7, cx = (sx + alvo.x) / 2 + (Math.random() - .5) * 120, cy = Math.min(sy, alvo.y) - 60 - Math.random() * 60;
    const t0 = performance.now() + i * 55, D1 = 260, D2 = 520 + Math.random() * 120;
    const passo = () => { const ag = performance.now() - t0; if (ag < 0) { im.style.opacity = 0; return requestAnimationFrame(passo); }
      if (ag < D1) { const e = 1 - (1 - ag / D1) ** 2; im.style.opacity = 1; im.style.transform = `translate(${de.x + (sx - de.x) * e - 14}px,${de.y + (sy - de.y) * e - 14}px) scale(${.4 + .8 * e})`; return requestAnimationFrame(passo); }
      const k2 = Math.min(1, (ag - D1) / D2), e = k2 * k2, x = (1 - e) ** 2 * sx + 2 * (1 - e) * e * cx + e * e * alvo.x, y = (1 - e) ** 2 * sy + 2 * (1 - e) * e * cy + e * e * alvo.y;
      im.style.transform = `translate(${x - 14}px,${y - 14}px) scale(${1.2 - .5 * e})`;
      if (k2 < 1) requestAnimationFrame(passo); else { im.remove(); rvPing(); alvo.el.classList.remove('rv-pulsa'); void alvo.el.offsetWidth; alvo.el.classList.add('rv-pulsa'); } };
    requestAnimationFrame(passo);
  }
}
function popForca(n) {
  if (!(n > 0)) return; const st = document.getElementById('setor') || app;
  const p = document.createElement('div'); p.className = 'rv-forca'; p.innerHTML = `<i>⚡</i><span>Força</span><b>+${Number(n).toLocaleString('pt-BR')}</b>`; st.appendChild(p); setTimeout(() => p.remove(), 1900);
  if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime + .02; [392, 523.25, 659.25].forEach((f, i) => tom(c, t + i * .06, f, .35, .09, 'sawtooth', f * 1.01)); tom(c, t, 98, .5, .2, 'sine', 60); } catch (e) { }
}
// faixa dourada fina, colada no HUD, com o texto passando e sumindo rápido
faixa = function (txt, forca) {
  const st = document.getElementById('setor'); if (!st) { aviso(txt); return; }
  st.querySelectorAll('.rv-faixa').forEach(f => f.remove());
  const f = document.createElement('div'); f.className = 'rv-faixa'; f.innerHTML = `<div class="rv-fx"><span>${txt}</span></div>`; st.appendChild(f);
  const hud = st.querySelector('.s-hud'); if (hud) f.style.top = (hud.getBoundingClientRect().bottom - st.getBoundingClientRect().top + 2) + 'px';
  setTimeout(() => f.classList.add('sai'), 2900); setTimeout(() => f.remove(), 3300);
  if (forca > 0) setTimeout(() => popForca(forca), 250);
};
// coleta de produção: ícones saem da bolha
{ const co = coletaProd; coletaProd = function (id) { const n = prodTem(id), R = PROD[id], p = n && setorCtl && setorCtl.naTela ? setorCtl.naTela(id) : null, st = document.getElementById('setor');
    const de = p && st ? { x: st.getBoundingClientRect().left + p.x, y: st.getBoundingClientRect().top + p.y - 40 } : null;
    const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; co(id); if (n) { voaRec(R.rec, n, de); rvDepois(antes); } }; }
// prêmios (missões, correio, eventos): tudo voa do meio da tela
{ const dp = daPremio; daPremio = function (r) { const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; dp(r); let i = 0;
    for (const k of ['cred', 'cristais', 'polen', 'metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60']) if (r && r[k]) { const kk = k, d = { x: innerWidth / 2 + (i % 2 ? 50 : -50) * Math.ceil(i / 2), y: innerHeight * .48 }; setTimeout(() => voaRec(kk, r[kk], d), i * 160); i++; }
    rvDepois(antes); }; }
function rvDepois(antes) { setTimeout(() => { try { necessidades(); const st = document.getElementById('setor'); if (!st) return;
  const cr = st.querySelector('[data-l=cr]'), po = st.querySelector('[data-l=po]'); if (cr) rvRola(cr, antes.cristais, J.cristais || 0); if (po) rvRola(po, antes.polen, J.polen || 0); } catch (e) { } }, 650); }
// comemoração de capítulo: tela cheia, raios girando, baú que abre e prêmios saltando
function celebraCapitulo(tit, r, depois) {
  const st = document.getElementById('setor') || app, ov = document.createElement('div'); ov.className = 'rv-cap';
  const itens = ['cred', 'cristais', 'polen', 'metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60'].filter(k => r && r[k]);
  ov.innerHTML = `<div class="rv-raios"></div><div class="rv-cx"><small>Capítulo concluído</small><b>${tit}</b>
    <div class="rv-bau"><svg viewBox="0 0 120 100" class="rv-bsvg"><g class="tampa"><path d="M14 44 Q60 4 106 44 Z" fill="#2c5d73" stroke="#e7b06a" stroke-width="4"/><rect x="54" y="20" width="12" height="24" fill="#e7b06a"/></g><rect x="14" y="44" width="92" height="46" rx="6" fill="#23495c" stroke="#e7b06a" stroke-width="4"/><rect x="14" y="56" width="92" height="7" fill="#e7b06a"/><rect x="52" y="52" width="16" height="18" rx="3" fill="#ffd77a" stroke="#8b5a1d" stroke-width="2"/></svg><div class="rv-brilho"></div></div>
    <div class="rv-itens">${itens.map((k, i) => `<div class="rv-it" style="animation-delay:${1.05 + i * .12}s"><img src="${rvIcSrc(k)}" alt=""><span>+${Number(r[k]).toLocaleString('pt-BR')}</span></div>`).join('')}</div>
    <button class="pw-bt verde rv-ok">Pegar tudo</button></div>`;
  st.appendChild(ov);
  if (sfxLigado()) setTimeout(() => { try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 140, .25, .15, 'square', 70); } catch (e) { } somMoedas(8); }, 950);
  ov.querySelector('.rv-ok').onclick = () => { ov.classList.add('sai'); setTimeout(() => ov.remove(), 250); depois && depois(); };
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { faixa: (t, f) => faixa(t, f), premio: r => daPremio(r), cap: () => celebraCapitulo('Mãos à obra', { cred: 60, cristais: 25, metal: 20, madeira: 30 }) }); }, 0);
