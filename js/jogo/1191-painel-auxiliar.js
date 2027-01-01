// ---------- Capítulo 1: "Estabilizar o distrito" (painel auxiliar de energia) ----------
// Depois do alojamento, o painel auxiliar desarma (as casas puxaram energia demais). Minijogo de girar os cabos:
// a energia sai do reator (esquerda) e precisa chegar às três luzes (direita). Tocar num quadrado gira 90°.
// Diferente do gravidade zero: é um quebra-cabeça calmo, de lógica, de uns 30 s.
// Máscaras de conexão: N=1, L=2, S=4, O=8.
const AUX_SOL = [[0, 6, 10, 10], [10, 11, 10, 14], [0, 0, 0, 5], [0, 0, 0, 3]];   // solução (0 = enfeite aleatório)
const AUX_ALVOS = [0, 1, 3];   // linhas com luz na borda direita
const auxRot = m => ((m << 1) | (m >> 3)) & 15;
function painelAuxInicio() {
  if (J.painelAux || !setorCtl) return;
  dialogo('robo', 'Opa! As luzes das casas piscaram: o alojamento novo puxou energia demais e o painel auxiliar desarmou. Vamos religar?', () => {
    if (setorCtl.evMis) setorCtl.evMis('aux', 'img/npc-mis/reparo.webp', 'bld:alojamento');
    guiaT('Toque na chave 🔧 em cima do alojamento.', 'Religar o painel auxiliar', null, () => painelAux());
  }, 'preocupada');
}
function painelAux() {
  document.querySelectorAll('.ax-ov').forEach(x => x.remove());
  // monta o tabuleiro: solução embaralhada + enfeites
  const Q = AUX_SOL.map(l => l.map(m => m || [3, 5, 6, 10, 12][Math.floor(Math.random() * 5)]));
  const R = Q.map(l => l.map(() => 0)); let voltas = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) Q[r][c] = auxRot(Q[r][c]); R[r][c] = k * 90; }
  const ov = document.createElement('div'); ov.className = 'hw-sh ax-ov';
  ov.innerHTML = `<div class="ax-cx mj-moldura"><div class="ax-top"><b>⚡ Painel auxiliar</b><button class="pr-x ax-x">✕</button></div>
    <p class="ax-dica">Gire os cabos para levar a energia do <b>reator</b> até as <b>3 luzes</b>.</p>
    <div class="ax-area"><div class="ax-fonte mj-spr" style="background-image:url(${MJ}aux-fonte.webp)"></div><div class="ax-grade">${Q.map((l, r) => l.map((m, c) => `<button class="ax-q" data-r="${r}" data-c="${c}"><div class="ax-pc mj-spr" style="background-image:url(${MJ}aux-pecas.webp)"></div></button>`).join('')).join('')}</div>
    <div class="ax-luzes">${[0, 1, 2, 3].map(r => `<i class="ax-luz mj-spr${AUX_ALVOS.includes(r) ? '' : ' nada'}" data-r="${r}" style="background-image:url(${MJ}aux-luz.webp);background-size:200% 100%;background-position:0 0"></i>`).join('')}</div></div>
    <p class="ax-cont">0 / 3 luzes acesas</p></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ov.querySelector('.ax-x').onclick = () => ov.remove();
  const btn = (r, c) => ov.querySelector(`.ax-q[data-r="${r}"][data-c="${c}"]`);
  // desenha o quadrado na orientação "zero" (a máscara original antes de girar); a rotação CSS mostra a orientação atual
  const base = Q.map((l, r) => l.map((m, c) => { let b = m; for (let i = 0; i < ((4 - (R[r][c] / 90) % 4) % 4); i++) b = auxRot(b); return b; }));
  const ARTE = [5, 3, 11];   // reto N+S, curva N+L, T N+L+O (orientação do desenho do GPT)
  const TIPO = base.map(l => l.map(m => { for (let t = 0; t < 3; t++) { let a = ARTE[t]; for (let o = 0; o < 4; o++) { if (a === m) return [t, o]; a = auxRot(a); } } return [0, 0]; }));
  const gira = (r, c) => { const el = btn(r, c).querySelector('.ax-pc'); el.style.transform = `rotate(${TIPO[r][c][1] * 90 + R[r][c]}deg)`; };
  const desenha = (r, c, lig) => mjFrame(btn(r, c).querySelector('.ax-pc'), 6, TIPO[r][c][0] * 2 + (lig ? 1 : 0));
  const energia = () => { const lig = Q.map(l => l.map(() => false)); if (!(Q[1][0] & 8)) return lig; const fila = [[1, 0]]; lig[1][0] = true;
    while (fila.length) { const [r, c] = fila.shift(); for (const [b, dr, dc, op] of [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]]) { const r2 = r + dr, c2 = c + dc; if (r2 < 0 || r2 > 3 || c2 < 0 || c2 > 3 || lig[r2][c2]) continue; if ((Q[r][c] & b) && (Q[r2][c2] & op)) { lig[r2][c2] = true; fila.push([r2, c2]); } } }
    return lig; };
  const atualiza = () => { const lig = energia(); let acesas = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) desenha(r, c, lig[r][c]);
    for (const r of AUX_ALVOS) { const on = lig[r][3] && (Q[r][3] & 2); const lz = ov.querySelector(`.ax-luz[data-r="${r}"]`); lz.classList.toggle('on', !!on); lz.style.backgroundPosition = on ? '100% 0' : '0 0'; if (on) acesas++; }
    ov.querySelector('.ax-cont').textContent = `${acesas} / 3 luzes acesas`; return acesas; };
  let fim = false;
  ov.querySelectorAll('.ax-q').forEach(b => b.onclick = () => { if (fim) return; const r = +b.dataset.r, c = +b.dataset.c; Q[r][c] = auxRot(Q[r][c]); R[r][c] += 90; voltas++;
    gira(r, c); try { somClique(); } catch (e) { }
    const a0 = +ov.querySelector('.ax-cont').textContent[0], a = atualiza(); if (a > a0) try { somMoedas(); } catch (e) { }
    if (a === 3) { fim = true; setTimeout(() => venceu(), 700); } });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) gira(r, c); mjAnima(ov.querySelector('.ax-fonte'), 6, 140, true);
  atualiza(); if (atualiza() === 3) { /* raro: já resolvido ao embaralhar */ Q[1][0] = auxRot(Q[1][0]); R[1][0] += 90; gira(1, 0); atualiza(); }
  function venceu() {
    ov.classList.add('ok'); mjEfeito(ov.querySelector('.ax-grade'), 'aux'); try { somConquista(); } catch (e) { }
    setTimeout(() => { ov.remove(); J.painelAux = true; salvaJ();
      Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim('aux') : null).then(p => premioEm({ metal: 5, cred: 30 }, p));
      faixa('⚡ Energia estabilizada! As casas acenderam.', 0); popForca(80);
      const meu = meuPosto(); setTimeout(() => guiaT('Agora, ar e comida: vamos à estufa!', `Construir ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}`, meu.mod), 1600); }, 900);
  }
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.aux = () => painelAux(); window.__pv.dlg = (q, t, e) => dialogo(q, t, null, e); }, 0);
