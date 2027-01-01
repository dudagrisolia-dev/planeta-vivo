// ---------- Pesquisa Tecnológica (kit do estúdio "pesquisa-tecnologica") ----------
// Três árvores sem batalha: Crescimento, Ecologia e Exploração. Uma pesquisa por vez, no Laboratório.
// Custa créditos de pesquisa (que o próprio laboratório produz) e metal; cada linha pede um nível maior do Laboratório.
// Os efeitos são aplicados nas regras com pq('id') (produção, obras, drones, prosperidade etc.).
function pq(id) { return !!(J.pesq && J.pesq.feitas && J.pesq.feitas.includes(id)); }
const PQ_ARVORES = [
  ['crescimento', 'Crescimento', [
    ['obras-rapidas', 'Obras rápidas', 'Obras dos prédios 10% mais rápidas.'],
    ['estufa-produtiva', 'Estufa produtiva', 'A estufa produz 15% mais biocompósito.'],
    ['oficina', 'Oficina afinada', 'A oficina produz 15% mais metal reciclado.'],
    ['reciclagem-metal', 'Reciclagem de metal', 'O reciclador do reator produz 15% mais.'],
    ['armazenamento', 'Armazenamento', 'A produção parada acumula até 10 h, em vez de 8 h.'],
    ['logistica', 'Logística', 'Os cargueiros trazem 15% mais carga das coletas.'],
    ['eficiencia-energia', 'Eficiência de energia', 'O laboratório rende 15% mais créditos de pesquisa.'],
    ['mais-vagas', 'Mais vagas', 'Beliches novos custam 20% menos.']]],
  ['ecologia', 'Ecologia', [
    ['mudas-fortes', 'Mudas fortes', 'Lagoa, viveiro e jardins crescem 25% mais rápido.'],
    ['polinizacao', 'Polinização', 'Todo pólen recebido vale 20% a mais.'],
    ['captacao-chuva', 'Captação de chuva', 'Quando chove, a estufa produz 20% a mais.'],
    ['regeneracao-solo', 'Regeneração do solo', '+2 de prosperidade no distrito.'],
    ['filtracao-agua', 'Filtração da água', '+2 de prosperidade no distrito.'],
    ['habitat-fauna', 'Habitat de fauna', '+2 de prosperidade: mais bichos aparecem.'],
    ['corredor-ecologico', 'Corredor ecológico', '+2 de prosperidade e fauna mais frequente.'],
    ['monitoramento-clima', 'Monitoramento do clima', 'Avisa a mudança do tempo 20 min antes.']]],
  ['exploracao', 'Exploração', [
    ['cartografia', 'Cartografia', 'Coletas fora do distrito 15% mais rápidas.'],
    ['drones-rapidos', 'Drones rápidos', 'Voos dos drones 15% mais curtos.'],
    ['treino-pilotos', 'Treino de pilotos', 'Cada turma da Escola forma 4 pilotos, em vez de 3.'],
    ['tanque-maior', 'Tanque maior', '+2 de combustível máximo no hangar.'],
    ['scanner-domo', 'Scanner do domo', 'O baú do domo rende 15% a mais.'],
    ['drone-cargueiro', 'Drone extra', '+1 drone no hangar.'],
    ['radio-longo-alcance', 'Rádio de longo alcance', '+1 sinal misterioso por dia (com a torre).'],
    ['baliza-resgate', 'Baliza de resgate', 'Prepara a baliza para os resgates na Terra (quando a rota abrir).']]]];
// posição na árvore (coluna 0–2, linha 0–4) e pré-requisitos, iguais nas três árvores
const PQ_POS = [[1, 0], [0, 1], [2, 1], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]];
const PQ_REQ = [[], [0], [0], [1], [2], [3, 4], [5], [5]];
const PQ_CUSTO = [{ cred: 60, metal: 0, min: 10, lab: 1 }, { cred: 150, metal: 5, min: 30, lab: 2 }, { cred: 300, metal: 10, min: 60, lab: 3 }, { cred: 500, metal: 20, min: 120, lab: 4 }, { cred: 800, metal: 30, min: 240, lab: 5 }];
function pqEst() { J.pesq = J.pesq || { feitas: [], em: null }; J.pesq.feitas = J.pesq.feitas || []; return J.pesq; }
function pqNo(id) { for (const [a, , L] of PQ_ARVORES) { const i = L.findIndex(x => x[0] === id); if (i >= 0) return { arv: a, i, id, nome: L[i][1], txt: L[i][2], req: PQ_REQ[i].map(k => L[k][0]), c: PQ_CUSTO[PQ_POS[i][1]] }; } return null; }
const pqMin = c => c.min * ((J.herois || []).includes('lia') ? .8 : 1);
function pqEstado(id) { const P = pqEst(), N = pqNo(id); if (P.feitas.includes(id)) return 'feita'; if (P.em && P.em.id === id) return 'andando';
  if (!N.req.every(r => P.feitas.includes(r))) return 'travada'; if (nv('laboratorio') < N.c.lab) return 'lab'; return 'livre'; }
const pqTempo = m => m < 60 ? Math.round(m) + ' min' : (m / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h';
const pqRest = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${String(m).padStart(2, '0')}min` : m ? `${m}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
function pqChecar() {
  const P = pqEst(); if (!P.em || Date.now() < P.em.fim) return false;
  const N = pqNo(P.em.id); P.feitas.push(P.em.id); P.em = null; conta('pesquisas'); salvaJ(); hud();
  try { somConquista(); } catch (e) { } faixa(`🔬 Pesquisa concluída: ${N.nome}`, 0);
  try { popForca(40 + 20 * PQ_POS[N.i][1]); } catch (e) { }
  return true;
}
setInterval(() => { try { if (J.fase === 'fim1' && pqChecar()) { const o = document.querySelector('.pq-ov'); if (o) o.pinta(); } } catch (e) { } }, 5000);
// previsão do tempo (Monitoramento do clima): mesma regra do clima, 20 min à frente
{ let avisado = 0; setInterval(() => { try { if (J.fase !== 'fim1' || !pq('monitoramento-clima') || typeof tempoAgora !== 'function') return;
  const i = Math.floor(Date.now() / (3 * 36e5)), prox = (i + 1) * 3 * 36e5; if (prox - Date.now() > 20 * 60e3 || avisado === i) return;
  const chuva = estacaoAgora()[2], r = ((Math.sin((i + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1, tp = r < chuva * .08 ? 'chuva-forte' : r < chuva * .32 ? 'chuva' : r < chuva * .32 + .14 ? 'vento' : 'sol';   // mesma regra de tempoAgora(), no próximo bloco de 3 h
  avisado = i; if (tp !== tempoAgora()) faixa('📡 Previsão: ' + { sol: 'o tempo vai abrir em breve', vento: 'ventania chegando', chuva: 'chuva em 20 minutos', 'chuva-forte': 'chuva forte em 20 minutos' }[tp], 0); } catch (e) { } }, 30e3); }

function painelPesquisa(aba) {
  pqChecar(); document.querySelectorAll('.pq-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh pq-ov'; let sel = null;
  aba = aba || (pqEst().em ? pqNo(pqEst().em.id).arv : 'crescimento');
  const fecha = () => { clearInterval(ov.tk); ov.remove(); };
  ov.pinta = () => {
    const P = pqEst(), L = PQ_ARVORES.find(a => a[0] === aba)[2], M = J.mochila || {}, lab = nv('laboratorio'), em = P.em && pqNo(P.em.id);
    const feitas = L.filter(x => P.feitas.includes(x[0])).length;
    // conectores: cotovelo (desce, atravessa, desce); dourado quando os dois lados já foram pesquisados
    const X = c => 17 + c * 33, Y = r => 7 + r * 21.5;
    let svg = ''; L.forEach((x, i) => PQ_REQ[i].forEach(k => { const [c1, r1] = PQ_POS[k], [c2, r2] = PQ_POS[i], ym = (Y(r1) + Y(r2)) / 2, ok = P.feitas.includes(L[k][0]), ok2 = P.feitas.includes(x[0]);
      svg += `<path d="M${X(c1)} ${Y(r1)} V${ym} H${X(c2)} V${Y(r2)}" class="${ok && ok2 ? 'ou' : ok ? 'te' : ''}"/>`; }));
    const nos = L.map((x, i) => { const st = pqEstado(x[0]), [c, r] = PQ_POS[i], bor = st === 'feita' ? 'concluido' : st === 'livre' || st === 'andando' ? 'disponivel' : 'travado';
      return `<button class="pq-no pq-${st}${sel === x[0] ? ' sel' : ''}" data-id="${x[0]}" style="left:${X(c)}%;top:${Y(r)}%"><img class="pq-bor" src="img/pq/no-${bor}.webp" alt=""><img class="pq-ic" src="img/pq/ic/${aba}-${x[0]}.webp" alt="">${st === 'andando' ? '<i class="pq-rel">⏳</i>' : st === 'feita' ? '<i class="pq-ok">✓</i>' : st === 'travada' || st === 'lab' ? '<i class="pq-cad">🔒</i>' : ''}<span>${x[1]}</span></button>`; }).join('');
    let det = '';
    if (sel) { const N = pqNo(sel), st = pqEstado(sel), c = N.c, falta = J.cred < c.cred ? 'créditos' : (M.metal || 0) < c.metal ? 'metal' : '';
      const req = N.req.filter(r => !P.feitas.includes(r)).map(r => pqNo(r).nome);
      det = `<div class="pq-det"><img src="img/pq/ic/${aba}-${sel}.webp" alt=""><div class="pq-dt"><b>${N.nome}</b><p>${N.txt}</p>
        ${st === 'feita' ? '<em class="ok">✓ Pesquisado</em>' : st === 'andando' ? `<em>Pesquisando… ${pqRest(P.em.fim - Date.now())}</em>`
        : st === 'travada' ? `<em>Precisa antes: ${req.join(' e ')}</em>` : st === 'lab' ? `<em>Precisa do Laboratório nível ${c.lab}</em>`
        : `<div class="pq-custo"><span class="${J.cred < c.cred ? 'f' : ''}"><img src="img/ic/moeda.webp" alt="">${c.cred}</span>${c.metal ? `<span class="${(M.metal || 0) < c.metal ? 'f' : ''}"><img src="img/ic/metal.webp" alt="">${c.metal}</span>` : ''}<span>⏱ ${pqTempo(pqMin(c))}</span></div>
          <button class="btn pq-ir" ${P.em || falta ? 'disabled' : ''}>${P.em ? 'Laboratório ocupado' : falta ? 'Faltam ' + falta : 'Pesquisar'}</button>`}</div></div>`; }
    const barra = em ? (() => { const pc = Math.max(2, Math.min(100, 100 - (P.em.fim - Date.now()) / P.em.dur * 100)), acs = [['acel5', 5], ['acel15', 15], ['acel60', 60]].filter(([k]) => M[k]);
      return `<div class="pq-em"><img src="img/pq/ic/${em.arv}-${em.id}.webp" alt=""><div><b>${em.nome}</b><div class="pq-bar"><i style="width:${pc}%"></i><s>${pqRest(P.em.fim - Date.now())}</s></div></div>${acs.length ? `<button class="pq-acel" data-k="${acs[0][0]}" data-m="${acs[0][1]}">⏩ ${acs[0][1]} min <small>×${M[acs[0][0]]}</small></button>` : ''}</div>`; })()
      : `<div class="pq-em vazio">🔬 Laboratório livre: escolha uma pesquisa</div>`;
    ov.innerHTML = `<div class="pq-cx"><div class="pq-top"><b>Pesquisa</b><span class="pq-lab">Laboratório nv. ${lab} · <img src="img/ic/moeda.webp" alt="">${J.cred}</span><button class="pr-x pq-x" aria-label="Fechar">✕</button></div>
      ${barra}<div class="pq-abas">${PQ_ARVORES.map(([a, n, LL]) => `<button data-a="${a}" class="${a === aba ? 'on' : ''}">${n} <small>${LL.filter(x => P.feitas.includes(x[0])).length}/8</small></button>`).join('')}</div>
      <div class="pq-arv"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg>${nos}</div>${det}</div>`;
    ov.querySelector('.pq-x').onclick = fecha;
    ov.querySelectorAll('.pq-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; sel = null; ov.pinta(); });
    ov.querySelectorAll('.pq-no').forEach(b => b.onclick = () => { sel = sel === b.dataset.id ? null : b.dataset.id; ov.pinta(); });
    const ir = ov.querySelector('.pq-ir'); if (ir) ir.onclick = () => { const N = pqNo(sel), c = N.c, P2 = pqEst(); if (P2.em || pqEstado(sel) !== 'livre' || J.cred < c.cred || ((J.mochila || {}).metal || 0) < c.metal) return;
      J.cred -= c.cred; J.mochila.metal = (J.mochila.metal || 0) - c.metal; const dur = pqMin(c) * 60e3; P2.em = { id: sel, fim: Date.now() + dur, dur }; salvaJ(); hud();
      try { somConquista(); } catch (e) { } faixa(`🔬 Pesquisa iniciada: ${N.nome}`, 0); ov.pinta(); };
    const ac = ov.querySelector('.pq-acel'); if (ac) ac.onclick = () => { const P2 = pqEst(), k = ac.dataset.k; if (!P2.em || !(J.mochila[k] > 0)) return; J.mochila[k]--; P2.em.fim -= ac.dataset.m * 60e3; salvaJ(); if (!pqChecar()) ov.pinta(); else ov.pinta(); };
    ov.onclick = e => { if (e.target === ov) fecha(); };
  };
  document.getElementById('setor').appendChild(ov); ov.pinta();
  ov.tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(ov.tk); const e = ov.querySelector('.pq-bar s'), P = pqEst(); if (e && P.em) { e.textContent = pqRest(P.em.fim - Date.now()); ov.querySelector('.pq-bar i').style.width = Math.max(2, Math.min(100, 100 - (P.em.fim - Date.now()) / P.em.dur * 100)) + '%'; } }, 1000);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.pesq = a => painelPesquisa(a); }, 0);
