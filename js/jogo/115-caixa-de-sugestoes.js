// ---------- Caixa de Sugestões: satisfação e confiança dos moradores (abre no capítulo 3) ----------
const cxLib = () => J.fase === 'fim1' && ((J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3);
function satisfacao() {
  const n = J.nec || {}, A = agroEst(), m = J.mods || [];
  let s = 45 * ((n.o2 || 0) + (n.comida || 0) + (n.saude || 0)) / 300;
  s += capAloj() >= (J.sobreviventes || 12) ? 10 : -12;
  s += Math.min(10, descanso() / 2);
  if (m.includes('refeitorio')) s += 6 + (mobRefPronta() ? 4 : 0);
  if (m.includes('escuta')) s += 6;
  s += 1.5 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0);
  s += J.opi || 0;
  return Math.max(0, Math.min(100, Math.round(s)));
}
const fraseSat = v => v < 25 ? 'Seus moradores estão pensando em pedir transferência…' : v < 45 ? 'Seus moradores acham que a liderança precisa melhorar.' : v < 65 ? 'Seus moradores veem você como uma liderança aceitável.' : v < 85 ? 'Seus moradores confiam em você!' : 'Seus moradores admiram a sua liderança! 🌟';
function cartas() {
  const n = J.nec || {}, A = agroEst(), m = J.mods || [], L = [];
  const add = (bom, quem, txt) => L.push({ bom, quem, txt });
  if ((n.comida || 0) < 50) add(false, 'Rosa', 'A comida anda pouca. As crianças perguntam quando tem mais.'); else add(true, 'Rosa', 'Barriga cheia, coração tranquilo. Obrigada!');
  if ((n.o2 || 0) < 50) add(false, 'Tião', 'O ar está pesado… cansa só de subir a escada.'); else add(true, 'Tião', 'Esse ar fresquinho da estufa é outra coisa!');
  if ((n.saude || 0) < 50) add(false, 'Dra. Bia', 'Muita gente gripada. A enfermaria precisa de reforço.');
  if (capAloj() < (J.sobreviventes || 12)) add(false, 'Juca', 'Estamos dormindo apertados, liderança.'); else if (descanso() >= 10) add(true, 'Juca', 'Minha cama nova é a melhor coisa desde a Terra.');
  if (m.includes('refeitorio')) add(true, 'Dona Neide', 'Comer todo mundo junto no refeitório faz a gente se sentir em família.'); else add(false, 'Dona Neide', 'Sinto falta de um lugar para comer junto com todo mundo.');
  if ((A.B || 0) + (A.C || 0) > 0) add(true, 'Kauê', 'Plantei minha primeira muda no viveiro hoje!'); else add(false, 'Kauê', 'Aquela terra seca lá fora me deixa triste.');
  if (J.resg && J.resg.desv > 0) add(false, 'Lena', 'Ouvi dizer que uma nave foi para outro distrito… e se fosse a minha família?');
  if (J.resg && J.resg.salvos > 0) add(true, 'Lena', 'Chegou gente nova e eles já estão ajudando. Que bom!');
  return L.slice(0, 7);
}
const SOS_TIPOS = [
  { k: 'comida', t: 'Comida curta! Leve a comida a 70% ou mais.', ok: () => (J.nec.comida || 0) >= 70, ir: () => painelPredio('estufa', null) },
  { k: 'o2', t: 'O ar está pesado. Leve o oxigênio a 75% ou mais.', ok: () => (J.nec.o2 || 0) >= 75, ir: () => painelPredio('estufa', null) },
  { k: 'obra', t: 'Querem ver o distrito crescer: conclua 1 melhoria de prédio.', base: 'melhorias', ok: S => ((J.stats || {}).melhorias || 0) > S.b, ir: () => painelPredio('reator', null) },
  { k: 'planta', t: 'Plantem mais! Avance 1 estágio da agrofloresta.', base: 'plantios', ok: S => ((J.stats || {}).plantios || 0) > S.b, ir: () => painelAgro('agro-B') },
  { k: 'turno', t: 'A equipe quer trabalhar: faça 2 turnos.', base: 'turnos', ok: S => ((J.stats || {}).turnos || 0) >= S.b + 2, ir: () => IR.turnos() }
];
function sos() {
  const S = J.sos;
  if (S && !S.pego && Date.now() > S.prazo) { S.pego = true; J.opi = Math.max(-20, (J.opi || 0) - 3); correio('relatorios', 'Pedido dos moradores não atendido', 'O prazo do pedido passou. A opinião pública caiu 3%.'); }
  if (!J.sos || (J.sos.pego && Date.now() > (J.sos.prox || 0))) {
    const tp = SOS_TIPOS[Math.floor(Math.random() * SOS_TIPOS.length)];
    J.sos = { k: tp.k, t0: Date.now(), prazo: Date.now() + 12 * 3600e3, b: tp.base ? ((J.stats || {})[tp.base] || 0) : 0, pego: false };
    salvaJ();
  }
  return J.sos;
}
function painelCaixa(aba = 'prosp') {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev cx';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const v = satisfacao(), S = sos(), tp = SOS_TIPOS.find(x => x.k === S.k), pronto = !S.pego && tp.ok(S);
    ov.innerHTML = `<div class="ph-tit">${aba === 'prosp' ? '🌿 Prosperidade do Distrito' : '💬 Caixa de Sugestões'}</div>
      ${aba === 'prosp' ? '' : `<div class="cx-sat"><span>😟</span><div class="cx-b"><i style="left:${v}%"></i><b>${v}%</b></div><span>😊</span></div>
      <p class="cx-fr">${fraseSat(v)}</p>`}
      <div class="ev-abas cor-abas"><button data-a="prosp" class="${aba === 'prosp' ? 'on' : ''}">Prosperidade</button><button data-a="cartas" class="${aba === 'cartas' ? 'on' : ''}">Cartas</button><button data-a="sos" class="${aba === 'sos' ? 'on' : ''}${pronto ? ' dot' : ''}">SOS</button></div>
      ${aba === 'prosp' ? abaProsp() : aba === 'cartas' ? `<div class="cx-l">${cartas().map(c => `<div class="cx-c"><div><b>${c.quem}</b><span>${c.txt}</span></div><i>${c.bom ? '👍' : '👎'}</i></div>`).join('')}</div>
        <p class="cx-dica">Cada 👎 mostra o que melhorar. Satisfação acima de 75% dá +10% de produção; abaixo de 25%, moradores pedem transferência.</p>`
      : `<div class="cx-l">${S.pego ? `<p class="ph-txt">Nenhum pedido agora. O próximo chega em ${fmtResta((S.prox || Date.now()) - Date.now())}.</p>` : `<div class="cx-c sos"><div><b>🆘 Pedido dos moradores</b><span>${tp.t}</span><small>Prazo: ${fmtResta(S.prazo - Date.now())} · Prêmio: ✦ 15, 30 créditos e opinião +3%</small></div><button class="btn ${pronto ? '' : 'claro'}">${pronto ? 'Resolver' : 'Ir'}</button></div>`}</div>`}
      <button class="btn claro cx-x">Fechar</button>`;
    ov.querySelector('.cx-x').onclick = () => { ov.remove(); pontoCaixa(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    const bs = ov.querySelector('.cx-c.sos .btn');
    if (bs) bs.onclick = () => { if (tp.ok(S)) { S.pego = true; S.prox = Date.now() + 8 * 3600e3; J.stats = J.stats || {}; J.stats.sos = (J.stats.sos || 0) + 1; J.opi = Math.min(20, (J.opi || 0) + 3); daPremio({ polen: 15, cred: 30 }); salvaJ(); somConquista(); faixa('🆘 Pedido atendido! Opinião pública +3%', 0); pinta(); necessidades(); } else { ov.remove(); tp.ir(); } };
  };
  pinta();
}
let pontoCaixa = function () { const b = document.querySelector('#setor .s-cx'); if (!b) return; const v = satisfacao(), S = J.sos, tp = S && SOS_TIPOS.find(x => x.k === S.k);
  b.querySelector('span').textContent = v + '%'; const ic = b.querySelector('.cx-ic'); if (ic) ic.textContent = v < 25 ? '😟' : v < 45 ? '😐' : v < 75 ? '🙂' : '😄'; b.classList.toggle('tem', !!(S && !S.pego && tp && tp.ok(S))); b.classList.toggle('mal', v < 30); };
function liberaCaixa() {
  const st = document.getElementById('setor'); if (!st || !cxLib()) return;
  if (!st.querySelector('.s-cx')) { const b = document.createElement('button'); b.className = 's-ev s-cx'; b.innerHTML = '<em class="cx-ic">😊</em><span>--</span>'; b.onclick = () => { b.classList.remove('nova'); painelCaixa(); }; st.appendChild(b);
    if (!J.cxVisto) { J.cxVisto = true; salvaJ(); b.classList.add('nova'); faixa('💬 Novo: Caixa de Sugestões!', 0); } }
  sos(); pontoCaixa();
}
// moradores muito insatisfeitos pedem transferência (devagar: em média 1 a cada ~6 h abaixo de 25%)
setInterval(() => {
  if (!cxLib() || (J.sobreviventes || 12) <= 6) return;
  if (satisfacao() < 25 && Math.random() < 30 / 21600) { J.sobreviventes -= 1; J.stats = J.stats || {}; J.stats.transf = (J.stats.transf || 0) + 1; salvaJ(); correio('relatorios', 'Um morador pediu transferência', 'Insatisfeito com as condições do distrito, um morador se mudou para outro distrito. Veja a Caixa de Sugestões para saber o que melhorar.'); aviso('😟 Um morador pediu transferência. Veja a Caixa de Sugestões.'); if (document.getElementById('setor')) necessidades(); }
}, 30000);
