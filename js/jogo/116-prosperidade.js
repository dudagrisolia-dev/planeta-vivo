// ---------- Prosperidade: segurança e bem-estar da cidade; libera a natureza aos poucos ----------
// média ponderada, mas travada pelo pior item (uma falta grave não se esconde atrás de uma média alta)
const FASES_P = [[0, 'Sobrevivência', '🥀', 'Nenhum bicho se arrisca por aqui. As plantas sofrem.'], [40, 'Estável', '🌱', 'Borboletas visitam as flores.'], [60, 'Crescendo', '🌿', 'Aves nos jardins, piabas na lagoa e capivaras.'], [75, 'Florescendo', '🌸', 'Garça, libélulas, perereca e cágado.'], [90, 'Próspero', '🌳', 'Toda a fauna e a flora, festa na praça. A cidade é um santuário.']];
function prospItens() {
  const n = J.nec || {}, A = agroEst(), pop = Math.max(1, J.sobreviventes || 12);
  return [['o2', '💨 Oxigênio', Math.round(n.o2 || 0), .2], ['comida', '🍲 Comida', Math.round(n.comida || 0), .2], ['saude', '❤️ Saúde', Math.round(n.saude || 0), .15],
    ['sat', '🙂 Satisfação', satisfacao(), .2], ['camas', '🛏️ Camas', Math.min(100, Math.round(100 * capAloj() / pop)), .1], ['agro', '🌳 Agrofloresta', Math.round(100 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0) / 12), .15]];
}
function prospAlvo() { const it = prospItens(), med = it.reduce((a, x) => a + x[2] * x[3], 0), pior = Math.min(...it.filter(x => x[0] !== 'agro').map(x => x[2])); const eco = ['habitat-fauna', 'corredor-ecologico', 'regeneracao-solo', 'filtracao-agua'].filter(pq).length * 2; return Math.max(0, Math.min(100, Math.round(Math.min(med, pior + 25)) + eco)); }
function prosp() { if (J.prospV === undefined) J.prospV = prospAlvo(); return Math.round(J.prospV); }
const faseP = v => FASES_P.filter(f => v >= f[0]).pop();
function passoProsp() {   // anda devagar até o alvo: a natureza reage com o tempo, não na hora
  const alvo = prospAlvo(); if (J.prospV === undefined) J.prospV = alvo; const ant = faseP(Math.round(J.prospV));
  J.prospV += Math.sign(alvo - J.prospV) * Math.min(Math.abs(alvo - J.prospV), 2);
  const nova = faseP(Math.round(J.prospV)); if (nova !== ant && J.fase === 'fim1') faixa(`${nova[2]} Prosperidade: ${nova[1]}`, 0);
  if (setorCtl && setorCtl.prosp) setorCtl.prosp(J.prospV);
}
setInterval(() => { try { if (J.fase === 'fim1') { passoProsp(); pontoCaixa(); } } catch (e) { } }, 20e3);
// botão da lateral passa a mostrar a prosperidade
pontoCaixa = function () { const b = document.querySelector('#setor .s-cx'); if (!b) return; const v = prosp(), F = faseP(v), S = J.sos, tp = S && SOS_TIPOS.find(x => x.k === S.k);
  b.querySelector('span').textContent = v + '%'; const ic = b.querySelector('.cx-ic'); if (ic) ic.textContent = F[2]; b.title = F[1]; b.classList.toggle('tem', !!(S && !S.pego && tp && tp.ok(S))); b.classList.toggle('mal', v < 30); };
function abaProsp() {
  const v = prosp(), F = faseP(v), it = prospItens(), alvo = prospAlvo(), pior = it.filter(x => x[0] !== 'agro').sort((a, b) => a[2] - b[2])[0];
  return `<div class="pp-top"><i>${F[2]}</i><div><b>${F[1]} · ${v}%</b><span>${F[3]}</span></div></div>
    ${alvo !== v ? `<p class="cx-dica">${alvo > v ? '⬆️ Subindo' : '⬇️ Caindo'} aos poucos até ${alvo}%. A natureza leva um tempo para reagir.</p>` : ''}
    <div class="pp-l">${it.map(x => `<div class="pp-i ${x === pior && x[2] < 60 ? 'pior' : ''}"><span>${x[1]}</span><div class="xp-b"><em class="${x[2] >= 60 ? 'ok' : ''}" style="width:${x[2]}%;transition:none"></em></div><small>${x[2]}%</small></div>`).join('')}</div>
    ${pior && pior[2] < 60 ? `<p class="cx-dica">⚠️ O que mais puxa para baixo agora: <b>${pior[1]}</b>. A prosperidade nunca passa muito do pior item.</p>` : ''}
    <div class="pp-f">${FASES_P.map(f => `<div class="${f === F ? 'on' : v >= f[0] ? 'ja' : ''}"><i>${f[2]}</i><b>${f[0]}%+ ${f[1]}</b><span>${f[3]}</span></div>`).join('')}</div>
    <p class="cx-dica">Com 97% a 100% por um bom tempo, as famílias podem crescer.</p>`;
}
