// ---------- evolução dos prédios (níveis 1 a 7) ----------
const NOMEP = { escola: 'Escola de Pilotos', reator: 'Reator', laboratorio: 'Laboratório', enfermaria: 'Enfermaria', oficina: 'Oficina', estufa: 'Estufa', alojamento: 'Alojamento', comunicacao: 'Central de comunicação', hangar: 'Hangar', escuta: 'Sala de Escuta', refeitorio: 'Refeitório' };
const nv = id => (J.pred || {})[id] || 1;
// nível em que cada lote recebe oxigênio (depende da profissão do líder)
const LIBERA = () => { const meu = meuPosto().mod, o = ['estufa', 'enfermaria', 'oficina', 'laboratorio'].filter(x => x !== meu); return { reator: 1, alojamento: 1, [meu]: 1, [o[0]]: 2, [o[1]]: 2, [o[2]]: 3, hangar: 3, comunicacao: 4, escuta: 4, refeitorio: 3 }; };
const bloqueados = () => { const L = LIBERA(), n = nivelJog(), m = {}; for (const [id, v] of Object.entries(L)) if (v > n && !(J.mods || []).includes(id)) m[id] = v; return m; };
const custoNovo = () => { const meu = meuPosto().mod, extra = (J.mods || []).filter(x => x !== 'alojamento' && x !== meu).length; return Math.min(320, 20 * 2 ** extra); };
const atualizaO2 = () => { try { if (setorCtl && setorCtl.bloqueio) setorCtl.bloqueio(bloqueados()); } catch (e) {} };
const nivelJog = () => Math.min(NV_MAX, Math.max(J.nivel || 1, 1 + Math.floor((J.xp || 0) / 250)));
// alojamento: nível 1 = 6 beliches (2 por quarto) = 12 vagas; cada nível acrescenta 2 beliches
const nBeliches = (n = nv('alojamento')) => 6 + 2 * (n - 1);
const capAloj = () => (J.mods || []).includes('alojamento') ? 2 * nBeliches() : 12;
const beliches = () => { J.beliches = J.beliches || []; while (J.beliches.length < nBeliches()) J.beliches.push(1); return J.beliches; };
// mobília do alojamento N1 (kit modular do GPT): 0 = não montado, 1 = montado, 2 = melhorado
const MOBILIA = [
  ['beliche-1', 'Beliche 1', '🛏️', 1], ['beliche-2', 'Beliche 2', '🛏️', 1], ['beliche-3', 'Beliche 3', '🛏️', 1], ['beliche-4', 'Beliche 4', '🛏️', 1], ['beliche-5', 'Beliche 5', '🛏️', 1], ['beliche-6', 'Beliche 6', '🛏️', 1],
  ['tapete', 'Tapete', '🧶', 1], ['convivencia', 'Sofá e mesa de descanso', '🛋️', 1], ['higiene', 'Banheiro', '🚿', 1], ['decoracao', 'Plantas e lembranças', '🪴', 0]];
const MOB_UP = { 'beliche': 'enxoval novo', tapete: 'tapete macio', convivencia: 'sofá confortável', higiene: 'banheiro reformado' };
const MOB_REF = [['mesa-1', 'Mesa 1 (4 lugares)', '🍽️', 1], ['mesa-2', 'Mesa 2 (4 lugares)', '🍽️', 1], ['cozinha', 'Cozinha', '🍳', 1], ['balcao', 'Balcão de servir', '🥗', 1], ['despensa', 'Despensa', '🥫', 1], ['conforto', 'Plantas e passadeira', '🪴', 0]];
const MOB_UP_REF = { mesa: 'almofadas e refeição na mesa', cozinha: 'panelas e temperos', balcao: 'bandejas de comida', despensa: 'caixas e frutas' };
const mobRef = () => { if (!J.mobRef) { J.mobRef = {}; for (const [k] of MOB_REF) J.mobRef[k] = 0; } if (!J.mobRefOk && (J.mods || []).includes('refeitorio')) { J.mobRef['mesa-1'] = Math.max(1, J.mobRef['mesa-1'] || 0); J.mobRefOk = true; } return J.mobRef; };
const mobRefPronta = () => { const m = mobRef(); return MOB_REF.every(([k, , , req]) => !req || m[k] >= 2); };
const mob = () => { if (!J.mob) { J.mob = {}; for (const [k] of MOBILIA) J.mob[k] = 0; } if (!J.mobOk && (J.mods || []).includes('alojamento')) { for (const [k] of MOBILIA) if (k.startsWith('beliche')) J.mob[k] = Math.max(1, J.mob[k] || 0); J.mobOk = true; } return J.mob; };
const custoMob = (k, e) => k === 'decoracao' ? { madeira: 2, metal: 0, cred: 30 } : e === 1 ? { madeira: k.startsWith('beliche') ? 3 : 4, metal: 1, cred: 10 } : { madeira: k.startsWith('beliche') ? 4 : 5, metal: 2, cred: 25 };
const mobPronta = () => { const m = mob(); return MOBILIA.every(([k, , , req]) => !req || m[k] >= 2); };
const descanso = () => { if (!(J.mods || []).includes('alojamento')) return 0; const m = mob(); return MOBILIA.reduce((a, [k]) => a + (k === 'decoracao' ? (m[k] ? 3 : 0) : k.startsWith('beliche') ? (m[k] >= 2 ? 2 : 0) : [0, 2, 4][m[k] || 0]), 0); };   // % a mais nos turnos
const mobStr = () => JSON.stringify(mob());
const custoBeliche = l => { const f = pq('mais-vagas') ? .8 : 1; return { madeira: Math.ceil(2 * l * f), metal: Math.ceil(l * f), cred: Math.ceil(10 * l * f) }; };
const NV_MAX = 10;
const TEMPO_OBRA = [0, 0, .1, 1, 2, 5, 10, 20, 40, 90, 180]; // minutos para chegar ao nível N (começo rápido, como no WOS)
const GRATIS_MS = 0;   // sem "concluir grátis": a obra termina no tempo dela ou com aceleradores
const custoObra = n => ({ kit: kitsNivel(n), metal: 4 * (n - 1), madeira: 3 * (n - 1), cred: 25 * (n - 1), min: TEMPO_OBRA[n] * Math.max(.5, 1 - .07 * (nv('oficina') - 1)) * ((J.herois || []).includes('jaci') ? .7 : 1) * (pq('obras-rapidas') ? .9 : 1) });
const obrasMax = () => (nv('reator') >= 3 ? 2 : 1) + ((J.filaExtra || 0) > Date.now() ? 1 : 0) + (J.solar && J.solar.ok ? 1 : 0);   // a tempestade solar (cap. 5) libera a segunda fila
function efeito(id, n) {
  switch (id) {
    case 'reator': return `Oxigênio +${2 + n}/h · prédios até o nível ${n}${n >= 3 ? ' · 2 obras ao mesmo tempo' : ''}`;
    case 'estufa': return `Comida +${2 + n}/h · turno +${15 + 5 * n} de comida`;
    case 'enfermaria': return `Saúde +${(1 + .5 * n).toString().replace('.', ',')}/h · turno +${15 + 5 * n} de saúde`;
    case 'laboratorio': return `Turno +${15 + 5 * n} · descobertas mais ricas`;
    case 'oficina': return `${n > 1 ? `Obras ${Math.min(50, 7 * (n - 1))}% mais rápidas` : 'Obras no ritmo normal'} · turno +${15 + 5 * n}`;
    case 'alojamento': return `${nBeliches(n)} beliches · ${2 * nBeliches(n)} vagas`;
    case 'comunicacao': return `+${Math.min(5, n - 1)} sinais extras por dia no mapa`;
    case 'refeitorio': return `Refeições: a turma gasta ${10 + 5 * (n - 1)}% menos comida${n >= 3 ? ' · mais conversa e bem-estar' : ''}`;
    case 'escuta': return n >= 3 ? 'Atendimento, café e convivência para os moradores' : 'Atendimento individual e acolhimento dos moradores';
    case 'hangar': return `${2 + Math.floor((n - 1) / 2)} drones · tanque de ${6 + n - 1} · +1 combustível a cada 90 min`;
  }
  return '';
}
function aviso(t) { const g = document.createElement('div'); g.className = 'aviso'; if (/<img class="ic/.test(t) && !/<(?!img class="ic)/.test(t.replace(/<img class="ic[^>]*>/g, ""))) g.innerHTML = t; else g.textContent = t; app.appendChild(g); setTimeout(() => g.remove(), 3800); }
function conta(k, n = 1) {
  J.stats = J.stats || {}; J.stats[k] = (J.stats[k] || 0) + n;
  const d = hoje(); if (!J.diario || J.diario.dia !== d) J.diario = { dia: d, pegos: [] };
  J.diario[k] = (J.diario[k] || 0) + n; salvaJ(); pontoEventos();
}
// ---------- agrofloresta em sucessão (4 áreas em volta do deck, estágios 0 a 3) ----------
const AGRO = {
  A: { nome: 'Lagoa e margem', ic: '💧', ef: e => e ? `Saúde +${[0, .2, .5, 1][e].toString().replace('.', ',')}/h · ${['', 'brejo com plantas pioneiras', 'lagoa com água: chegam capivaras e peixes', 'lagoa madura com vitórias-régias'][e]}` : 'Depressão seca, solo exposto' },
  B: { nome: 'Viveiro de mudas', ic: '🌱', ef: e => e ? `Mudas para o plantio: libera o estágio ${e + 1} das outras áreas · plantio ${15 * e}% mais rápido${e >= 2 ? ' · as araras passam a visitar' : ''}` : 'Sem mudas: nada pode ser plantado além do primeiro estágio' },
  C: { nome: 'Agrofloresta produtiva', ic: '🍌', ef: e => e ? `Comida +${[0, .5, 1, 2][e].toString().replace('.', ',')}/h · oxigênio +${[0, .2, .4, .6][e].toString().replace('.', ',')}/h · ${['', 'adubação verde e mudas', 'bananas, mamões e canteiros', 'cacau, frutíferas e sombra'][e]}` : 'Terra degradada' },
  D: { nome: 'Recuperação ambiental', ic: '🦋', ef: e => e ? `Oxigênio +${[0, .3, .6, 1][e].toString().replace('.', ',')}/h · ${['', 'pioneiras segurando o solo', 'mata jovem: voltam pássaros e insetos', 'mata recuperada, cheia de vida'][e]}` : 'Solo erodido' } };
const ESTAGIO = ['vazio', 'pioneiras', 'secundárias', 'madura'];
const agroEst = () => { J.agro = J.agro || { A: 0, B: 0, C: 0, D: 0 }; return J.agro; };
const agroStr = () => { const a = agroEst(); return 'ABCD'.split('').map(k => k + (a[k] || 0)).join(''); };
const custoAgro = (k, e) => ({ madeira: [0, 3, 8, 16][e], metal: [0, 0, 3, 8][e], cred: [0, 15, 50, 140][e], min: [0, .5, 3, 30][e] * (1 - (k === 'B' ? 0 : .15 * agroEst().B)) * ((J.herois || []).includes('damiao') ? .7 : 1) * (pq('mudas-fortes') ? .75 : 1) });
let nevUlt = '';
const nevoaAgro = () => { if (!setorCtl || !setorCtl.nevoa) return; const A = agroEst(), m = {}; for (const k of 'ABCD') m[k] = J.fase !== 'fim1' || (!(A[k] > 0) && !!agroLib(k, 1) && !(J.obras || []).some(o => o.id === 'agro-' + k)); const sg = JSON.stringify(m); if (sg !== nevUlt) { nevUlt = sg; setorCtl.nevoa(m); } };
const obraAgro = () => (J.obras || []).find(o => String(o.id).startsWith('agro-'));
const obrasPred = () => (J.obras || []).filter(o => !String(o.id).startsWith('agro-'));
// liberação da agrofloresta por etapas (a "ilha" do distrito)
const agroLib = (k, e) => { const r = nv('reator'), m = J.mods || [], A = agroEst(), dr = (J.stats || {}).drones || 0;
  if (e === 1 && A[k] >= 1) return '';
  if (k === 'B') { if (!m.includes('estufa')) return 'O viveiro precisa da estufa funcionando: é de lá que saem as primeiras mudas.'; if (r < 2) return 'Libera com o Reator no nível 2.'; }
  if (k === 'C' && e === 1) { if (r < 3) return 'Libera com o Reator no nível 3.'; if (A.B < 1) return 'Plante primeiro o viveiro: sem mudas não tem agrofloresta.'; }
  if (k === 'A' && e === 1) { if (r < 5) return 'Libera com o Reator no nível 5. A água da lagoa vem do gelo que os drones trazem de fora.'; if (!m.includes('hangar') || dr < 1) return 'Mande os drones do hangar buscar gelo: é dessa água que a lagoa vai encher.'; }
  if (k === 'D' && e === 1) { if (r < 6) return 'Libera com o Reator no nível 6, quando a estação começa a receber espécies resgatadas.'; if (!m.includes('laboratorio')) return 'Precisa do laboratório monitorando a área por DNA ambiental.'; }
  if (e === 3 && r < 6) return 'O estágio maduro libera com o Reator no nível 6.';
  return ''; };
function painelAgro(id) {
  const k = id.slice(5), A = AGRO[k], e = agroEst()[k] || 0, prox = e + 1, c = prox <= 3 ? custoAgro(k, prox) : null, M = J.mochila || {};
  const obra = (J.obras || []).find(o => o.id === id), outra = obraAgro();
  let trava = '';
  if (!c) trava = 'Estágio máximo: área recuperada!';
  else if (agroLib(k, prox)) trava = agroLib(k, prox);
  else if (k !== 'B' && prox > 1 && agroEst().B < prox - 1) trava = `Precisa do Viveiro de mudas no estágio ${prox - 1} para ter mudas.`;
  else if (!obra && outra) trava = 'A equipe de plantio já está trabalhando em outra área. Espere terminar.';
  const falta = c && (M.madeira || 0) < c.madeira ? 'madeira' : c && (M.metal || 0) < c.metal ? 'metal' : c && J.cred < c.cred ? 'créditos' : '';
  const chip = (ic, v, tem) => v ? `<span class="pr-c ${tem < v ? 'falta' : ''}"><img src="img/ic/${ic}.webp" alt="">${tem}/${v}</span>` : '';
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio';
  ov.innerHTML = `<div class="pr-cx"><button class="pr-x">×</button>
    <div class="pr-cab"><div style="font-size:34px">${A.ic}</div><div><b>${A.nome}</b><span>Estágio ${e} de 3 · ${ESTAGIO[e]}</span></div></div>
    <div class="pr-ef"><div><small>Agora</small>${A.ef(e)}</div>${c ? `<div class="pr-nx"><small>Estágio ${prox} · ${ESTAGIO[prox]}</small>${A.ef(prox)}</div>` : ''}</div>
    ${obra ? `<div class="pr-obra">🌱 Plantando o estágio ${obra.para} · termina em <b class="pr-t">${fmt(obra.fim - Date.now())}</b></div><button class="btn pr-acel">${obra.fim - Date.now() <= GRATIS_MS ? '✨ Concluir grátis' : '⏩ Acelerar plantio'}</button>`
      : c ? `<div class="pr-custo">${chip('madeira', c.madeira, M.madeira || 0)}${chip('metal', c.metal, M.metal || 0)}${chip('moeda', c.cred, J.cred)}<span class="pr-c">⏱️ ${c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h'}</span></div>
      ${trava ? `<p class="pr-trava">🔒 ${trava}</p>` : falta ? `<p class="pr-trava">Falta ${falta}. Ela vem dos turnos, dos drones e da Loja.</p>` : ''}
      <button class="btn pr-sobe" ${trava || falta ? 'disabled' : ''}>🌱 Plantar estágio ${prox}</button>` : `<p class="pr-trava">🌳 ${trava}</p>`}
    <p style="font-size:12px;opacity:.75;margin:8px 0 0">A agrofloresta é do lote: se o distrito se mudar, ela fica e vira área de regeneração.</p></div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove();
  ov.querySelector('.pr-x').onclick = fecha; ov.onclick = ev => { if (ev.target === ov) fecha(); };
  const sb = ov.querySelector('.pr-sobe');
  if (sb && !sb.disabled) sb.onclick = () => {
    J.mochila.madeira = (J.mochila.madeira || 0) - c.madeira; J.mochila.metal = (J.mochila.metal || 0) - c.metal; J.cred -= c.cred;
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras();
    if ((J.herois || []).includes('damiao')) dialogo('damiao', `Bora plantar! ${A.nome}: estágio ${prox} vem aí. Terra boa é terra coberta.`); else aviso(`🌱 Plantio iniciado: ${A.nome}`);
  };
  const ac = ov.querySelector('.pr-acel'); if (ac) ac.onclick = () => { fecha(); if (obra.fim - Date.now() <= GRATIS_MS) { obra.fim = Date.now(); verificaObras(); } else acelerar(obra, `${A.nome} · estágio ${obra.para}`); };
}
function verificaObras() {
  J.obras = J.obras || []; let mud = false; const f0 = typeof forcaDistrito === 'function' ? forcaDistrito() : 0, feitas = [];
  for (const o of J.obras.slice()) if (Date.now() >= o.fim) {
    J.obras = J.obras.filter(x => x !== o); mud = true;
    if (String(o.id).startsWith('agro-')) { const k = o.id.slice(5); agroEst()[k] = o.para; ganha(8 * o.para, 5); conta('plantios'); somConquista(true); feitas.push(`🌳 ${AGRO[k].nome}: estágio ${o.para}`); if (setorCtl && setorCtl.agro) setorCtl.agro(agroStr()); continue; }
    J.pred = J.pred || {}; J.pred[o.id] = o.para;
    ganha(10 * o.para, 5); conta('melhorias'); somConquista(true); feitas.push(`🏗️ ${NOMEP[o.id]} chegou ao nível ${o.para}`); correio('relatorios', `Obra concluída: ${NOMEP[o.id]}`, `${NOMEP[o.id]} chegou ao nível ${o.para}.`); if (setorCtl && setorCtl.flash) setorCtl.flash(o.id);
  }
  if (mud) { salvaJ(); if (document.getElementById('setor')) necessidades(); }
  if (feitas.length) faixa(feitas.join(' · '), typeof forcaDistrito === 'function' ? forcaDistrito() - f0 : 0);
  if (setorCtl && setorCtl.badge && document.getElementById('setor') && J.fase === 'fim1')
    for (const id of Object.keys(NOMEP)) {
      const o = J.obras.find(x => x.id === id), ativo = id === 'reator' || (J.mods || []).includes(id);
      setorCtl.badge(id, o ? `🔨 ${fmt(o.fim - Date.now())}` : ativo ? `Nv ${nv(id)}` : '');
      if (ativo && setorCtl.visual) setorCtl.visual(id, nv(id));
    }
  if (setorCtl && setorCtl.badge && document.getElementById('setor') && J.fase === 'fim1') for (const k of 'ABCD') { const o = J.obras.find(x => x.id === 'agro-' + k); setorCtl.badge('agro-' + k, o ? `🔨 ${fmt(o.fim - Date.now())}` : ''); }
  if (document.getElementById('setor')) nevoaAgro();
  const pp = document.getElementById('predio'); if (pp && pp.dataset.obra) pp.querySelector('.pr-t').textContent = fmt(+pp.dataset.obra - Date.now());
}
setInterval(verificaObras, 1000);
function painelPredio(id, entrar) {
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio';
  const n = nv(id), prox = n + 1, c = prox <= NV_MAX ? custoObra(prox) : null, M = J.mochila || {};
  const chefe = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
  const obra = (J.obras || []).find(o => o.id === id);
  let trava = '';
  if (!c) trava = 'Nível máximo!';
  else if (id === 'reator' && prox > nivelJog()) trava = `Precisa do jogador no nível ${prox} (você está no ${nivelJog()}). Ganhe XP jogando!`;
  else if (id !== 'reator' && prox > nv('reator')) trava = `Precisa do Reator no nível ${prox}.`;
  else if (id === 'refeitorio' && prox === 3 && !mobRefPronta()) trava = 'Mobilie o refeitório: mesas com almofadas e refeição, cozinha, balcão e despensa melhorados.';
  else if (id === 'alojamento' && prox === 3 && !mobPronta()) trava = 'Mobilie o alojamento: todos os beliches com enxoval novo, tapete, sofá e banheiro melhorados.';
  else if (!obra && obrasPred().length >= obrasMax()) trava = `Sua equipe já está numa obra${obrasMax() > 1 ? 's' : ''}. Espere terminar.`;
  const falta = c && (M.metal || 0) < c.metal ? 'metal' : c && (M.madeira || 0) < c.madeira ? 'madeira' : c && J.cred < c.cred ? 'créditos' : '';
  const chip = (ic, v, tem) => `<span class="pr-c ${tem < v ? 'falta' : ''}"><img src="img/ic/${ic}.webp" alt="">${tem}/${v}</span>`;
  ov.innerHTML = `<div class="pr-cx"><button class="pr-x">×</button>
    <div class="pr-cab">${chefe ? `<img src="img/heroi-${chefe}.webp?v=2" alt="">` : ''}<div><b>${NOMEP[id]}</b><span>Nível ${n}${chefe ? ` · chefe: ${HEROIS[chefe].nome.split(' ')[0]}` : ''}</span></div></div>
    <div class="pr-ef"><div><small>Agora</small>${efeito(id, n)}</div>${c ? `<div class="pr-nx"><small>Nível ${prox}</small>${efeito(id, prox)}</div>` : ''}</div>
    ${obra ? `<div class="pr-obra">🔨 Em obra para o nível ${obra.para} · termina em <b class="pr-t">${fmt(obra.fim - Date.now())}</b></div><button class="btn pr-acel">${obra.fim - Date.now() <= GRATIS_MS ? '✨ Concluir grátis' : '⏩ Acelerar obra'}</button>`
      : c ? `<div class="pr-custo">${chip('metal', c.metal, M.metal || 0)}${chip('madeira', c.madeira, M.madeira || 0)}${chip('moeda', c.cred, J.cred)}<span class="pr-c">⏱️ ${c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h'}</span></div>
      ${trava ? `<p class="pr-trava">🔒 ${trava}</p>` : falta ? `<p class="pr-trava">Falta ${falta}. Metal e madeira vêm dos drones de sucata, dos turnos e da Loja.</p>` : ''}
      <button class="btn pr-sobe" ${trava || falta ? 'disabled' : ''}>Melhorar para o nível ${prox}</button>` : ''}
    ${id === 'alojamento' && (J.mods || []).includes('alojamento') && nv('alojamento') <= 2 ? (() => { const m = mob();
      return `<div class="pr-bel"><b>🛏️ Mobília do alojamento</b><span>Descanso: +${descanso()}% nos turnos · ${mobPronta() ? 'pronto para crescer!' : 'melhore tudo para liberar o nível 3'}</span><button class="btn claro pr-dentro">👀 Ver por dentro</button>
        <div class="pr-mob">${MOBILIA.map(([k, nome, ic, req]) => { const e = m[k] || 0, max = req ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred;
          return `<div class="pr-mi"><span>${ic} ${nome}${req ? '' : ' <small>(opcional)</small>'}<br><small>${'●'.repeat(e)}${'○'.repeat(max - e)} ${e === 0 ? 'não montado' : e === max ? 'completo' : 'montado'}</small></span>${cm ? `<button class="btn claro pr-mb" data-k="${k}" ${tem ? '' : 'disabled'}>${e === 0 ? 'Montar' : 'Melhorar'}<small>${cm.madeira}🪵${cm.metal ? ' ' + cm.metal + '⚙️' : ''} ${cm.cred}🪙</small></button>` : '<i>✅</i>'}</div>`; }).join('')}</div></div>`; })() : ''}
    ${id === 'refeitorio' && (J.mods || []).includes('refeitorio') && nv('refeitorio') <= 2 ? (() => { const m = mobRef();
      return `<div class="pr-bel"><b>🍽️ Mobília do refeitório</b><span>${mobRefPronta() ? 'Pronto para crescer!' : 'Monte e melhore tudo para liberar o nível 3'}</span><button class="btn claro pr-dentro">👀 Ver por dentro</button>
        <div class="pr-mob">${MOB_REF.map(([k, nome, ic, req]) => { const e = m[k] || 0, max = req ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred;
          return `<div class="pr-mi"><span>${ic} ${nome}${req ? '' : ' <small>(enfeite)</small>'}<br><small>${'●'.repeat(e)}${'○'.repeat(max - e)} ${e === 0 ? 'não montado' : e === max ? 'completo' : 'montado'}</small></span>${cm ? `<button class="btn claro pr-mb" data-k="${k}" data-b="refeitorio" ${tem ? '' : 'disabled'}>${e === 0 ? 'Montar' : 'Melhorar'}<small>${cm.madeira}🪵${cm.metal ? ' ' + cm.metal + '⚙️' : ''} ${cm.cred}🪙</small></button>` : '<i>✅</i>'}</div>`; }).join('')}</div></div>`; })() : ''}
    <div class="pr-acoes">${entrar ? `<button class="btn claro pr-ent">${id === 'hangar' ? 'Entrar no hangar' : MOD2K[id] ? ((J.turnoAt || {})[MOD2K[id]] ? '👷 Equipe trabalhando' : descansaAte(MOD2K[id]) > Date.now() ? '😴 Equipe descansando' : '🛠️ Trabalhar ' + POSTO[MOD2K[id]].no + (MOD2K[id] === (J.profissao || 'pesq') ? ' ⭐' : '')) : 'Entrar'}</button>` : ''}${chefe ? `<button class="btn claro pr-fala">Falar com ${HEROIS[chefe].nome.split(' ')[0]}</button>` : ''}</div></div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove();
  ov.querySelector('.pr-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const sb = ov.querySelector('.pr-sobe');
  if (sb && !sb.disabled) sb.onclick = () => {
    J.mochila.metal -= c.metal; J.mochila.madeira -= c.madeira; J.cred -= c.cred;
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras();
    if ((J.herois || []).includes('jaci')) dialogo('jaci', `Deixa comigo! ${NOMEP[id]} nível ${prox} saindo do forno.`); else aviso(`🔨 Obra iniciada: ${NOMEP[id]} nível ${prox}`);
  };
  const vd = ov.querySelector('.pr-dentro'); if (vd) vd.onclick = () => { fecha(); if (setorCtl && setorCtl.zoomEm) setorCtl.zoomEm(id, 1.7); else alojamentoDentro(); };
  ov.querySelectorAll('.pr-mb[data-b="refeitorio"]').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, m = mobRef(), e = (m[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; m[k] = e; salvaJ(); hud(); somConquista();
    if (setorCtl && setorCtl.mob) setorCtl.mob('refeitorio', mobRef()); const nome = MOB_REF.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome} montado!` : `✨ ${nome}: ${MOB_UP_REF[k.startsWith('mesa') ? 'mesa' : k] || 'melhorado'}!`); if (mobRefPronta() && e === 2 && (J.herois || []).includes('bento')) dialogo('bento', 'Agora sim, isso é um refeitório de verdade! Dá pra crescer e servir mais gente.'); painelPredio(id, entrar); }; });
  ov.querySelectorAll('.pr-mb:not([data-b])').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, m = mob(), e = (m[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; m[k] = e; salvaJ(); hud(); somConquista();
    if (setorCtl && setorCtl.aloj) setorCtl.aloj(mob()); const nome = MOBILIA.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome} montado!` : `✨ ${nome}: ${MOB_UP[k.startsWith('beliche') ? 'beliche' : k] || 'melhorado'}!`); if (mobPronta() && e === 2) dialogo('robo', 'O alojamento ficou aconchegante de verdade! Agora dá para subir para o nível 3 e abrir mais vagas para os resgatados.'); painelPredio(id, entrar); }; });
  const en = ov.querySelector('.pr-ent'); if (en) en.onclick = () => { fecha(); entrar(); };
  const ac = ov.querySelector('.pr-acel'); if (ac) ac.onclick = () => { fecha(); if (obra.fim - Date.now() <= GRATIS_MS) { obra.fim = Date.now(); verificaObras(); } else acelerar(obra, `${NOMEP[id]} nível ${obra.para}`); };
  const fl = ov.querySelector('.pr-fala'); if (fl) fl.onclick = () => { fecha(); dialogo(chefe, HEROIS[chefe].fala); };
}

// alojamento por dentro: 3 quartos com 2 beliches cada (nível 1)
function alojamentoDentro() {
  const B = beliches(), V = [[31, 60], [41, 66], [44, 44], [56, 44], [59, 66], [69, 60]];  // % do centro da base de cada beliche
  const ov = document.createElement('div'); ov.id = 'aloj-in';
  ov.innerHTML = `<div class="ai-cx"><button class="ai-x">×</button><b>Alojamento por dentro</b><span>${B.length} beliches · ${capAloj()} vagas · descanso +${descanso()}%</span>
    <div class="ai-cena"><img class="ai-f" src="img/setor7/alojamento-dentro.webp" alt="">${B.slice(0, 6).map((l, i) => `<img class="ai-b" src="img/beliche/b${l}.webp?v=2" style="left:${V[i][0]}%;top:${V[i][1]}%;z-index:${V[i][1]}" alt="">`).join('')}</div>
    ${B.length > 6 ? `<p>+${B.length - 6} beliches nos módulos novos</p>` : ''}</div>`;
  document.getElementById('setor').appendChild(ov);
  ov.onclick = e => { if (e.target === ov || e.target.classList.contains('ai-x')) ov.remove(); };
}


// faixa de conclusão no meio da tela (como no WOS: "Aprimoramento concluído… Poder +40")
function faixa(txt, forca) {
  const st = document.getElementById('setor'); if (!st) { aviso(txt); return; }
  const f = document.createElement('div'); f.className = 's-faixa';
  f.innerHTML = `<b>${txt}</b><span>Aguardando sua próxima ordem.</span>${forca > 0 ? `<em>⚡ Força +${forca.toLocaleString('pt-BR')}</em>` : ''}`;
  st.appendChild(f); setTimeout(() => f.classList.add('sai'), 2600); setTimeout(() => f.remove(), 3200);
}
