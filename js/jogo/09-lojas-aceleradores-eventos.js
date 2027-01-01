// ---------- Cristais Semente: moeda especial, loja com limite semanal ----------
const LOJA_CR = [
  { id: 'c_acel60', ic: '⏩', nome: '2 aceleradores de 1 hora', txt: 'Para obras e drones', preco: 15, lim: 2, efeito: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 2; } },
  { id: 'c_mat', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: 'Carga de materiais', txt: '+10 metal e +10 madeira', preco: 20, lim: 1, efeito: () => { J.mochila.metal = (J.mochila.metal || 0) + 10; J.mochila.madeira = (J.mochila.madeira || 0) + 10; } },
  { id: 'c_drone', ic: '<img class="ic" src="img/ic/drone.webp" alt="">', nome: 'Drone extra por 7 dias', txt: 'Mais um drone voando ao mesmo tempo', preco: 30, lim: 1, efeito: () => { J.droneExtra = Math.max(Date.now(), J.droneExtra || 0) + 7 * 864e5; } },
  { id: 'c_fila', ic: '🏗️', nome: 'Fila de obra extra por 7 dias', txt: 'Uma obra a mais ao mesmo tempo', preco: 40, lim: 1, efeito: () => { J.filaExtra = Math.max(Date.now(), J.filaExtra || 0) + 7 * 864e5; } }
];
const semana = () => { const d = new Date(); const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); return Math.floor((t / 864e5 + 3) / 7); };
function lojaCristais() {
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'lcr';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    if (!J.compraCr || J.compraCr.sem !== semana()) J.compraCr = { sem: semana() };
    const ativo = (t, n) => t > Date.now() ? `<small class="lcr-at">Ativo: ${n} · faltam ${Math.ceil((t - Date.now()) / 864e5)} dia(s)</small>` : '';
    ov.innerHTML = `<div class="ph-tit">${CRISTAL} Loja dos Cristais</div>${saldoHTML()}
      <p class="ph-txt">Cristais Semente vêm do baú diário, de subir de nível e de eventos. Cada item tem limite por semana, para ninguém disparar na frente.</p>
      ${ativo(J.droneExtra || 0, 'drone extra')}${ativo(J.filaExtra || 0, 'fila extra')}
      <div class="lj">${LOJA_CR.map(it => { const usado = J.compraCr[it.id] || 0, acabou = usado >= it.lim;
        return `<div class="lj-i"><i>${it.ic}</i><div><b>${it.nome}</b><span>${it.txt} · ${usado}/${it.lim} esta semana</span></div><button data-id="${it.id}" ${acabou ? 'disabled' : ''}>${acabou ? 'Esgotado' : CRISTAL + ' ' + it.preco}</button></div>`; }).join('')}</div>
      <p class="ph-txt lcr-em">Em breve: roupas para os heróis, visuais do Faísca e decorações.</p>
      <button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => ov.remove();
    ov.querySelectorAll('.lj-i button[data-id]').forEach(b => b.onclick = () => {
      const it = LOJA_CR.find(x => x.id === b.dataset.id);
      if ((J.cristais || 0) < it.preco) { b.textContent = 'Faltam cristais'; setTimeout(pinta, 1200); return; }
      J.mochila = J.mochila || {}; J.cristais -= it.preco; J.compraCr[it.id] = (J.compraCr[it.id] || 0) + 1; it.efeito(); salvaJ(); hud(); somConquista(); pinta();
    });
  };
  pinta();
}

// ---------- aceleradores: grátis nas missões, ou ${MOEDA} para terminar na hora ----------
const PRECO_MIN = 2; // ${MOEDA} por minuto restante
function acelerar(alvo, nome, depois) {
  const ov = document.createElement('div'); ov.id = 'acel';
  const pinta = () => {
    const M = J.mochila = J.mochila || {}, resta = Math.max(0, alvo.fim - Date.now()), min = Math.ceil(resta / 60000), preco = Math.max(1, min * PRECO_MIN);
    if (resta <= 0) { ov.remove(); depois && depois(); return; }
    ov.innerHTML = `<div class="ac-cx"><b>⏩ Acelerar</b><span>${nome} · faltam ${fmt(resta)}</span>
      ${[['acel5', 5, '5 min'], ['acel15', 15, '15 min'], ['acel60', 60, '1 hora']].map(([k, m, n]) => `<button class="btn claro" data-k="${k}" data-m="${m}" ${M[k] ? '' : 'disabled'}>Usar acelerador de ${n} (você tem ${M[k] || 0})</button>`).join('')}
      <button class="btn ac-ja" ${J.cred >= preco ? '' : 'disabled'}>Terminar agora · ${MOEDA} ${preco}</button>
      <small>Aceleradores grátis vêm das missões diárias, do baú e do progresso do novato.</small>
      <button class="btn claro ac-x">Fechar</button></div>`;
    ov.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { M[b.dataset.k]--; alvo.fim -= +b.dataset.m * 60000; salvaJ(); fim(); });
    ov.querySelector('.ac-ja').onclick = () => { J.cred -= preco; alvo.fim = Date.now(); salvaJ(); hud(); fim(); };
    ov.querySelector('.ac-x').onclick = () => ov.remove();
  };
  const fim = () => { verificaObras(); atualizaSinais(); somConquista(); pinta(); depois && depois(); };
  app.appendChild(ov); pinta();
}

// ---------- eventos: progresso do novato e missões diárias ----------
const NOVATO = [
  { ir: 'religar', t: 'Religar 3 prédios do setor', v: () => (J.mods || []).length, meta: 3, r: { cred: 30 } },
  { ir: 'turnos', t: 'Fazer 1 turno no seu posto', cr: 1, v: () => (J.stats || {}).turnos || 0, meta: 1, r: { metal: 3, madeira: 3 } },
  { get ir() { return dronesLib() ? 'drones' : 'coleta'; }, get t() { return dronesLib() ? 'Mandar 3 drones atrás de sinais' : 'Recolher a produção 3 vezes'; }, v: () => (J.stats || {})[dronesLib() ? 'drones' : 'coletas'] || 0, meta: 3, r: { reparo: 1, acel15: 2 } },
  { ir: 'conversas', t: 'Conversar com heróis 2 vezes', v: () => (J.stats || {}).conversas || 0, meta: 2, r: { cred: 40 } },
  { ir: 'reator', t: 'Melhorar o reator para o nível 2', v: () => nv('reator'), meta: 2, r: { metal: 5, madeira: 5 } },
  { ir: 'freezer', t: 'Guardar 3 amostras no freezer', v: () => (J.freezer || []).length, meta: 3, r: { cred: 50 } },
  { ir: 'melhorias', t: 'Concluir 3 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 3, r: { cred: 60, metal: 4, acel60: 1 } },
  { ir: 'nivel', t: 'Chegar ao nível 4', v: () => J.nivel || 1, meta: 4, r: { cred: 150, reparo: 2, cristais: 40 } },
  // dias 2 a 7 (evento de 7 dias; os índices acima não mudam por causa dos saves)
  { dia: 2, ir: 'agroB', t: 'Plantar o viveiro (estágio 1)', v: () => (J.agro || {}).B || 0, meta: 1, r: { cred: 40, polen: 5 } },
  { dia: 2, ir: 'estufa', t: 'Estufa no nível 2', v: () => (J.mods || []).includes('estufa') ? nv('estufa') : 0, meta: 2, r: { metal: 4, madeira: 4 } },
  { dia: 2, ir: 'turnos', t: 'Fazer 3 turnos de trabalho', v: () => (J.stats || {}).turnos || 0, meta: 3, r: { acel15: 2 } },
  { dia: 2, ir: 'conversas', t: 'Conversar com heróis 4 vezes', v: () => (J.stats || {}).conversas || 0, meta: 4, r: { cred: 40 } },
  { dia: 3, ir: 'religar', t: 'Ter 5 prédios funcionando', v: () => (J.mods || []).length, meta: 5, r: { cred: 60 } },
  { dia: 3, ir: 'agroC', t: 'Agrofloresta produtiva (estágio 1)', v: () => (J.agro || {}).C || 0, meta: 1, r: { metal: 5, madeira: 5 } },
  { dia: 3, ir: 'mercador', t: 'Comprar 1 item no Mercador do Porto', v: () => (J.stats || {}).merc || 0, meta: 1, r: { polen: 20 } },
  { dia: 3, ir: 'freezer', t: 'Guardar 4 amostras no freezer', v: () => (J.freezer || []).length, meta: 4, r: { cred: 50 } },
  { dia: 4, ir: 'reator', t: 'Melhorar o reator para o nível 3', v: () => nv('reator'), meta: 3, r: { metal: 6, madeira: 6, acel60: 1 } },
  { dia: 4, ir: 'alojamento', t: 'Mobiliar o alojamento', v: () => mobPronta() ? 1 : 0, meta: 1, r: { cred: 60 } },
  { dia: 4, ir: 'melhorias', t: 'Concluir 6 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 6, r: { reparo: 2 } },
  { dia: 4, ir: 'eventos', t: 'Abrir o baú do dia 2 vezes', v: () => (J.stats || {}).baus || 0, meta: 2, r: { cristais: 10 } },
  { dia: 5, ir: 'drones', t: 'Mandar 6 drones', v: () => (J.stats || {}).drones || 0, meta: 6, r: { acel15: 3 } },
  { dia: 5, ir: 'religar', t: 'Construir o refeitório', v: () => (J.mods || []).includes('refeitorio') ? 1 : 0, meta: 1, r: { cred: 60 } },
  { dia: 5, ir: 'resgate', t: 'Acolher uma onda de resgate', v: () => J.resg ? J.resg.salvos : 0, meta: 1, r: { polen: 20, cred: 50 } },
  { dia: 5, ir: 'freezer', t: 'Guardar 6 amostras no freezer', v: () => (J.freezer || []).length, meta: 6, r: { cred: 60 } },
  { dia: 6, ir: 'agroB', t: 'Viveiro no estágio 2', v: () => (J.agro || {}).B || 0, meta: 2, r: { metal: 6, madeira: 8 } },
  { dia: 6, ir: 'conversas', t: 'Ter 2 heróis na equipe', v: () => (J.herois || []).length, meta: 2, r: { cristais: 15 } },
  { dia: 6, ir: 'melhorias', t: 'Concluir 10 melhorias de prédios', v: () => (J.stats || {}).melhorias || 0, meta: 10, r: { acel60: 2 } },
  { dia: 6, ir: 'turnos', t: 'Fazer 10 turnos de trabalho', v: () => (J.stats || {}).turnos || 0, meta: 10, r: { cred: 80 } },
  { dia: 7, ir: 'reator', t: 'Melhorar o reator para o nível 4', v: () => nv('reator'), meta: 4, r: { metal: 8, madeira: 8, acel60: 2 } },
  { dia: 7, ir: 'nivel', t: 'Chegar ao nível 6', v: () => J.nivel || 1, meta: 6, r: { cristais: 30 } },
  { dia: 7, ir: 'resgate', t: 'Chegar a 20 moradores', v: () => J.sobreviventes || 12, meta: 20, r: { polen: 30 } },
  { dia: 7, ir: 'drones', t: 'Mandar 12 drones', v: () => (J.stats || {}).drones || 0, meta: 12, r: { reparo: 3 } }
];
const NOV_DIA = 24 * 3600e3, PTS_MIS = 10;
const NOV_MARCOS = [
  { p: 40, r: { cred: 80, acel15: 2 } }, { p: 100, r: { polen: 40, metal: 8, madeira: 8 } },
  { p: 160, heroi: true, r: { cristais: 30 } }, { p: 240, r: { polen: 60, acel60: 3 } },
  { p: 320, flor: true, r: { cristais: 60, polen: 80 } }
];
function novIni() { if (!J.novIni) { J.novIni = Date.now(); salvaJ(); } return J.novIni; }
const diaNov = () => Math.floor((Date.now() - novIni()) / NOV_DIA) + 1;
const novAtivo = () => J.fase === 'fim1' && (diaNov() <= 7 || NOV_MARCOS.some((m, i) => ptsNov() >= m.p && !(J.novMarcos || []).includes(i)) || NOVATO.some((m, i) => (m.dia || 1) <= 7 && !(J.novato || []).includes(i) && m.v() >= m.meta && diaNov() <= 8));
const ptsNov = () => (J.novato || []).length * PTS_MIS;
function heroiDoMarco() { return ['lia', 'tome', 'jaci', 'damiao'].find(h => !(J.herois || []).includes(h)); }
const IR = {
  religar: () => { const bl = bloqueados(), id = ['alojamento', 'estufa', 'enfermaria', 'oficina', 'laboratorio', 'refeitorio', 'hangar', 'comunicacao', 'escuta'].find(m => !(J.mods || []).includes(m) && !bl[m]); if (!id) { aviso('Os próximos lotes estão sem oxigênio. Suba de nível para liberar!'); return; } if (id) { apontaLote(id, `Toque no lote com 🔨 para construir (${MOEDA} ${custoNovo()}).`); } },
  turnos: () => { if (!irPosto) return; const ks = [J.profissao || 'pesq', 'pesq', 'med', 'eng', 'agr'].filter(k => (J.mods || []).includes(POSTO[k].mod)); irPosto(ks.find(k => descansaAte(k) <= Date.now()) || ks[0]); },
  agroB: () => { painelAgro('agro-B'); }, agroC: () => { painelAgro('agro-C'); },
  estufa: () => (J.mods || []).includes('estufa') ? painelPredio('estufa', null) : apontaLote('estufa', 'Toque no lote com 🔨 para construir a estufa.'),
  alojamento: () => painelPredio('alojamento', null), mercador: () => mercador(), eventos: () => painelEventos('diarias'), resgate: () => painelResgate(),
  coleta: () => aviso('Toque nas bolhas sobre os prédios para recolher a produção.'),
  coletas: () => aviso('Toque nas bolhas sobre os prédios para recolher a produção.'),
  drones: () => (J.mods || []).includes('hangar') ? abreMapa() : apontaLote('hangar', 'Construa o hangar para mandar drones.'),
  conversas: () => painelHerois(),
  reator: () => painelPredio('reator', null),
  freezer: () => IR.drones(),
  melhorias: () => painelPredio('reator', null),
  nivel: () => aviso('Ganhe XP com turnos, drones, obras e missões para subir de nível!')
};
const DIARIAS = [
  { k: 'turnos', t: 'Fazer 1 turno no seu posto', meta: 1, r: { cred: 15, polen: 5 } },
  { k: 'drones', t: 'Mandar 2 drones', meta: 2, r: { cred: 10, acel5: 2, polen: 5 } },   // antes do hangar vira 'Recolher a produção' (ver diario())
  { k: 'conversas', t: 'Conversar com 1 herói', meta: 1, r: { cred: 10, polen: 5 } }
];
const txtPremio = r => [r.cred && `${MOEDA} ${r.cred}`, r.metal && `${r.metal} metal`, r.madeira && `${r.madeira} madeira`, r.reparo && `${r.reparo} kit${r.reparo > 1 ? 's' : ''} de reparo`, r.acel5 && `${r.acel5}× ⏩5min`, r.acel15 && `${r.acel15}× ⏩15min`, r.acel60 && `${r.acel60}× ⏩1h`, r.cristais && `${CRISTAL} ${r.cristais}`, r.polen && `${POLEN} ${r.polen}`].filter(Boolean).join(' · ');
function daPremio(r) { J.mochila = J.mochila || {}; if (r.polen && pq('polinizacao')) r = Object.assign({}, r, { polen: Math.round(r.polen * 1.2) }); if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const k of ['metal', 'madeira', 'reparo', 'acel5', 'acel15', 'acel60']) if (r[k]) J.mochila[k] = (J.mochila[k] || 0) + r[k]; salvaJ(); hud(); somConquista(); }
// drones só existem depois do hangar: antes disso a missão diária é recolher produção
const dronesLib = () => (J.mods || []).includes('hangar');
const DIA_DRONE = { k: 'drones', t: 'Mandar 2 drones', meta: 2, r: { cred: 10, acel5: 2, polen: 5 } }, DIA_COLETA = { k: 'coletas', t: 'Recolher a produção 3 vezes', meta: 3, r: { cred: 10, acel5: 2, polen: 5 } };
function diario() { DIARIAS[1] = dronesLib() ? DIA_DRONE : DIA_COLETA; const d = hoje(); if (!J.diario || J.diario.dia !== d) J.diario = { dia: d, pegos: [] }; return J.diario; }
function temPremio() {
  const nov = J.novato || [], D = diario();
  return (novAtivo() && (NOVATO.some((m, i) => (m.dia || 1) <= diaNov() && !nov.includes(i) && m.v() >= m.meta) || NOV_MARCOS.some((m, i) => ptsNov() >= m.p && !(J.novMarcos || []).includes(i)))) || DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau);
}
function pontoEventos() { const b = document.querySelector('#setor .s-ev'); if (b) b.classList.toggle('tem', temPremio()); pontoCorreio(); barraMissao(); }
function painelEventos(aba) {
  if (!aba) { const D = diario(); aba = (DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau)) && !NOVATO.some((m, i) => !(J.novato || []).includes(i) && m.v() >= m.meta) ? 'diarias' : 'novato'; }
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const nov = J.novato = J.novato || [], D = diario();
    const linha = (t, v, meta, r, pego, id, ir) => `<div class="ev-i ${pego ? 'ok' : v >= meta ? 'pronto' : ''}"><div class="ev-t"><b>${t}</b><div class="ev-b"><i style="width:${Math.min(100, v / meta * 100)}%"></i></div><span>${Math.min(v, meta)}/${meta} · ${txtPremio(r)}</span></div>${pego ? '<em>✓</em>' : v >= meta ? `<button class="btn" data-id="${id}">Pegar</button>` : `<button class="btn ir" data-ir="${ir}">Ir</button>`}</div>`;
    const dotN = NOVATO.some((m, i) => !nov.includes(i) && m.v() >= m.meta), dotD = DIARIAS.some(m => !D.pegos.includes(m.k) && (D[m.k] || 0) >= m.meta) || (DIARIAS.every(m => D.pegos.includes(m.k)) && !D.bau);
    if (!novAtivo() && aba === 'novato') aba = 'diarias';
    const hoje7 = Math.min(7, diaNov()), dSel = ov.dSel = Math.min(ov.dSel || hoje7, 7), pts = ptsNov(), mx = NOV_MARCOS[NOV_MARCOS.length - 1].p, pegM = J.novMarcos = J.novMarcos || [];
    const resta = novIni() + 7 * NOV_DIA - Date.now();
    const corpo = aba === 'novato'
      ? `<div class="nv-top"><span>🌸 <b>${pts}</b> pontos de florescer</span><small>${resta > 0 ? 'Termina em ' + fmtResta(resta) : 'Último dia para pegar os prêmios'}</small></div>
         <div class="nv-barra"><i style="width:${Math.min(100, pts / mx * 100)}%"></i>${NOV_MARCOS.map((m, i) => `<button class="nv-m${pts >= m.p ? ' ok' : ''}${pegM.includes(i) ? ' pego' : ''}" data-m="${i}" style="left:${m.p / mx * 100}%">${m.flor ? '🌺' : m.heroi ? '🦸' : '🎁'}<small>${m.p}</small></button>`).join('')}</div>
         <div class="nv-fim">🌺 <div><b>Prêmio final: Distrito em Flor</b><span>Flores e trepadeiras nos prédios e +5% de produção para sempre. Só sai neste evento!</span></div></div>
         <div class="nv-dias">${[1, 2, 3, 4, 5, 6, 7].map(d => { const ab = d <= hoje7, pend = ab && NOVATO.some((m, i) => (m.dia || 1) === d && !nov.includes(i) && m.v() >= m.meta);
           return `<button data-d="${d}" class="${d === dSel ? 'on' : ''}${ab ? '' : ' tr'}${pend ? ' dot' : ''}">${ab ? '' : '🔒'}Dia ${d}</button>`; }).join('')}</div>
         ${dSel <= hoje7 ? NOVATO.map((m, i) => (m.dia || 1) === dSel ? linha(m.t, m.v(), m.meta, m.r, nov.includes(i), 'n' + i, m.ir) : '').join('') : `<p class="ph-txt">🔒 Abre em ${fmtResta(novIni() + (dSel - 1) * NOV_DIA - Date.now())}. Quem perder um dia pode fazer as tarefas atrasadas até o fim do evento.</p>`}`
      : `<p class="ph-txt">Renovam todo dia à meia-noite UTC (20h em Manaus).</p>${DIARIAS.map(m => linha(m.t, D[m.k] || 0, m.meta, m.r, D.pegos.includes(m.k), 'd' + m.k, m.k)).join('')}
         <div class="ev-bau ${D.bau ? 'ok' : ''}">🎁 <div><b>Baú do dia</b><span>Complete as 3 missões: 3 metal, 3 madeira, ⏩15min e 💎 2</span></div>${D.bau ? '<em>✓</em>' : `<button class="btn" data-id="bau" ${DIARIAS.every(m => D.pegos.includes(m.k)) ? '' : 'disabled'}>Abrir</button>`}</div>`;
    ov.innerHTML = `<div class="ph-tit">🎉 Eventos</div><div class="ev-abas">${novAtivo() ? '' : '<!--'}<button data-a="novato" class="${aba === 'novato' ? 'on' : ''}${dotN ? ' dot' : ''}">Progresso do novato</button>${novAtivo() ? '' : '-->'}<button data-a="diarias" class="${aba === 'diarias' ? 'on' : ''}${dotD ? ' dot' : ''}">Missões diárias</button></div><div class="ev-l">${corpo}</div><button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => { ov.remove(); pontoEventos(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.nv-dias button').forEach(b => b.onclick = () => { ov.dSel = +b.dataset.d; pinta(); });
    ov.querySelectorAll('.nv-m').forEach(b => b.onclick = () => { const i = +b.dataset.m, M = NOV_MARCOS[i];
      if (pegM.includes(i)) return; if (ptsNov() < M.p) { aviso(`Faltam ${M.p - ptsNov()} pontos de florescer para este baú.`); return; }
      pegM.push(i); daPremio(M.r); let extra = '';
      if (M.heroi) { const h = heroiDoMarco(); if (h) { ganhaPista(h, metaPista(h)); extra = ` e todas as pistas de ${HEROIS[h].nome}!`; } }
      if (M.flor) { J.florDistrito = true; extra = ' O seu distrito agora está em flor! 🌺'; }
      aviso(`🎁 ${txtSimples(M.r)}${extra}`); salvaJ(); pinta(); necessidades(); });
    ov.querySelectorAll('.ev-l button[data-ir]').forEach(b => b.onclick = () => { ov.remove(); IR[b.dataset.ir] && IR[b.dataset.ir](); });
    ov.querySelectorAll('.ev-l button[data-id]').forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      if (id === 'bau') { D.bau = true; J.stats = J.stats || {}; J.stats.baus = (J.stats.baus || 0) + 1; daPremio({ metal: 3, madeira: 3, acel15: 1, cristais: 2, polen: 15 }); aviso('🎁 Baú do dia: +3 metal, +3 madeira, um acelerador, 💎 2 e ✦ 15 de pólen estelar!'); }
      else if (id[0] === 'n') { const i = +id.slice(1); nov.push(i); daPremio(NOVATO[i].r); aviso(`✅ ${txtPremio(NOVATO[i].r)}`); }
      else { const k = id.slice(1); D.pegos.push(k); daPremio(DIARIAS.find(m => m.k === k).r); }
      salvaJ(); pinta();
    });
  };
  pinta();
}

// ---------- freezer de amostras ----------
function iniciaFreezer() {
  J.freezer = J.freezer || [];
  if ((J.catalogo || []).includes('cianobacteria') && !J.freezer.some(a => a.id === 'ciano'))
    J.freezer.unshift({ id: 'ciano', nome: 'Água com cianobactérias', de: 'Tanque do distrito', t: Date.now() });
}
function painelFreezer() {
  iniciaFreezer(); salvaJ();
  const host = document.getElementById('setor') || app;
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">🧊 Freezer de amostras</div>
    <p class="ph-txt">${J.freezer.length ? 'Amostras guardadas para analisar. Na capela (nível 3) você prepara o DNA de cada uma.' : 'Nenhuma amostra ainda. Mande drones atrás dos sinais de amostra no hangar!'}</p>
    <div class="fz">${J.freezer.map(a => `<div class="fz-i"><i>🧪</i><div><b>${a.nome}</b><span>${a.de}</span></div></div>`).join('')}</div>
    <button class="btn claro">Fechar</button>`;
  host.appendChild(ov); ov.querySelector('.btn.claro').onclick = () => ov.remove();
}
window.PVFreezer = painelFreezer;
if (J.fase === 'fim1' && (J.nivel || 1) < 2) { J.nivel = 2; iniciaFreezer(); salvaJ(); try { B.est.nivel = Math.max(B.est.nivel || 1, 2); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {} }

