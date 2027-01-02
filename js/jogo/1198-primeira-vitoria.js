// ---------- Primeira vitória (pacote 3) ----------
// Uma capivara entra na estufa logo no início. O jogador escolhe como conduzir (capim fresco), guia com calma e ela volta à lagoa.
// Depois, quando a Iara chega, ela leva o jogador direto à primeira exploração do domo lacrado.
function pv1() { return J.pv1 || null; }
const pvOcupado = () => [...document.querySelectorAll('#dlg-wos, #revela, #predio, .rv-cap, .hw-sh, #painel-herois, #momento')].some(e => e.offsetWidth > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0');
function pvChecar() {
  if (J.fase !== 'fim1' || !setorCtl || !setorCtl.intrusa) return;
  const M = J.mods || [];
  if (!J.pv1 && M.includes('estufa') && M.includes('alojamento') && nv('reator') >= 6 && ((J.stats || {}).turnos || 0) >= 1 && !(J.obras || []).length && !pvOcupado()) {
    J.pv1 = { st: 'estufa', t0: Date.now() }; salvaJ(); setorCtl.intrusa('entra');
    faixa('🦫 Uma capivara entrou pelo portão do viveiro!', 0);
    if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime; [0, .25, .5].forEach(d => tom(c, t + d, 880, .18, .06, 'square', 700)); } catch (e) { }
    const guia1 = () => guiaT('Toque na capivara quando ela chegar na estufa.', 'Ajudar a capivara a voltar à lagoa', null, () => painelCapivara());
    setTimeout(() => (J.herois || []).includes('damiao') ? dialogo('damiao', 'Deixaram o portão do viveiro aberto e uma capivara entrou! Ela está indo para a estufa atrás das folhas. Me ajuda a levar ela de volta, sem susto.', guia1) : guia1(), 1200);
  } else if (J.pv1 && !pvChecar.mapa && ['estufa', 'guia', 'portao'].includes(J.pv1.st)) { pvChecar.mapa = setorCtl; if (J.pv1.st === 'estufa') setorCtl.intrusa('estufa'); else { J.pv1.st = 'portao'; salvaJ(); setorCtl.portao('A', true); } }
  if (pvChecar.mapa && pvChecar.mapa !== setorCtl) pvChecar.mapa = null;
}
setInterval(() => { try { if (J) pvChecar(); } catch (e) { } }, 2500);

function painelCapivara(passo = 1) {
  if (!J.pv1 || J.pv1.st !== 'estufa') return;
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio'; ov.className = 'pw pv';
  const corpo = passo === 1 ? `<p class="pv-q">Como levar a capivara de volta sem assustá-la?</p>
      <div class="pv-ops">${[['capim', '🌿', 'Capim fresco'], ['barulho', '📢', 'Fazer barulho'], ['pao', '🥖', 'Oferecer pão']].map(([k, ic, t]) => `<button data-k="${k}"><i>${ic}</i><span>${t}</span></button>`).join('')}</div>`
    : `<p class="pv-q">Ande devagar na frente dela com o capim. <b>Segure o botão</b> até ela seguir você.</p>
      <div class="pw-bar pv-bar"><i style="width:0%;background-size:100% 100%"></i><span>🦫 Guiando…</span></div><button class="pw-bt verde pv-seg">Segure para guiar</button>`;
  ov.innerHTML = `<div class="pw-cx"><div class="pw-top"><b>Capivara na estufa</b><button class="pr-x pw-x" aria-label="Fechar">✕</button></div>
    <div class="pw-palco"><div class="pw-luz"></div><div class="pv-capi"></div>${(J.herois || []).includes('damiao') ? '<img class="pv-dam" src="img/heroi-damiao.webp?v=2" alt="">' : ''}</div>
    <div class="pw-corpo">${corpo}<p class="pv-dica">Capivaras são calmas, mas se assustam com barulho. Elas comem capim e plantas aquáticas.</p></div></div>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.pw-x').onclick = () => ov.remove();
  ov.querySelectorAll('.pv-ops button').forEach(b => b.onclick = () => { const k = b.dataset.k;
    if (k === 'capim') { somClique(); painelCapivara(2); }
    else { b.classList.add('nao'); aviso(k === 'barulho' ? '😟 Assustada, ela pode se machucar e pisotear os canteiros.' : '😟 Pão faz mal para capivaras. Elas comem capim e plantas.'); } });
  const seg = ov.querySelector('.pv-seg');
  if (seg) { const bar = ov.querySelector('.pv-bar i'); let p = 0, tm = null;
    const sobe = () => { clearInterval(tm); tm = setInterval(() => { p = Math.min(100, p + 4); bar.style.width = p + '%'; if (p % 20 === 0) somClique(); if (p >= 100) { clearInterval(tm); fim(); } }, 90); };
    const solta = () => { clearInterval(tm); if (p < 100) tm = setInterval(() => { p = Math.max(0, p - 3); bar.style.width = p + '%'; if (!p) clearInterval(tm); }, 90); };
    seg.addEventListener('pointerdown', e => { e.preventDefault(); sobe(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => seg.addEventListener(ev, solta));
    const fim = () => { J.pv1.st = 'guia'; salvaJ(); ov.remove(); setorCtl && setorCtl.intrusa('guia'); faixa('🌿 A capivara segue o capim pelas ruas até o portão da lagoa…', 0);
      setTimeout(() => { if (J.pv1 && J.pv1.st === 'guia') pvIntrusa('lagoa'); }, 60000); }; }
}
function pvIntrusa(e) {
  if (e !== 'lagoa' || !J.pv1 || J.pv1.st !== 'guia') return;
  J.pv1.st = 'portao'; salvaJ(); setorCtl && setorCtl.portao('A', true);
  dialogo((J.herois || []).includes('damiao') ? 'damiao' : 'robo', 'Pronto, ela voltou para a lagoa pelo portão de acesso. Agora feche o portão! Se ele ficar aberto, outros bichos entram no distrito.', () =>
    guiaT('Toque no portão da lagoa para fechar.', 'Fechar o portão da lagoa', null, () => setorCtl && setorCtl.portao('A', true)));
}
function pvPortao(id) {
  if (!J.pv1 || J.pv1.st !== 'portao' || id !== 'A') return;
  J.pv1.st = 'ok'; conta('capivara1'); salvaJ(); setorCtl && setorCtl.portao('A', false);
  if (sfxLigado()) try { const c = sfxCtx(), t = c.currentTime; tom(c, t, 180, .25, .18, 'square', 90); tom(c, t + .12, 120, .3, .15, 'square', 70); } catch (e) { }
  faixa('🔒 Portão da lagoa fechado', 0);
  const r = { cristais: 15, polen: 10, metal: 5, madeira: 5 };
  setTimeout(() => celebraCapitulo('Capivara salva!', r, () => { daPremio(r); popForca(120);
    setTimeout(() => dialogo((J.herois || []).includes('damiao') ? 'damiao' : 'robo', 'Com calma e capim, todo bicho volta pra casa. E portão de acesso sempre fechado, combinado? Assim a fauna fica na reserva e a estufa fica inteira.', () => barraMissao()), 900); }, 'Primeira vitória'), 900);
}

// ---- Iara: primeira exploração guiada logo depois que ela chega
{ const ci = chegadaIara; chegadaIara = function () { const antes = J.iaraVem; ci(); if (!antes && J.iaraVem) J.pvIara = 'vem'; }; }
setInterval(() => { try { if (J && J.pvIara === 'vem' && (J.herois || []).includes('iara') && !pvOcupado()) { J.pvIara = 'convite'; salvaJ();
  dialogo('iara', 'Os três batedores que vieram na minha nave já estão prontos. Vamos espiar o portão do domo lacrado agora mesmo?', () => { painelExplorar('domo'); setTimeout(() => { const b = document.querySelector('.xp-ir'); if (b) b.classList.add('pv-aponta'); }, 400); }, 'neutra'); } } catch (e) { } }, 3000);
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { capi: p => painelCapivara(p), portao: id => pvPortao(id), pvj: () => J.pv1 }); }, 0);
