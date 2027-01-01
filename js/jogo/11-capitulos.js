// ---------- capítulos da campanha (até o Reator 7) ----------
const tem = id => (J.mods || []).includes(id);
const vaiPred = id => () => { if (tem(id) || id === 'reator') painelPredio(id, null); else apontaLote(id, `Toque no lote com 🔨 para construir ${NOMEP[id]}.`); };
const vaiAgro = k => () => { if (setorCtl && setorCtl.focar) setorCtl.focar('agro-' + k); painelAgro('agro-' + k); };
const mReligar = (id) => ({ t: `Construir ${NOMEP[id]}`, v: () => tem(id) ? 1 : 0, meta: 1, ir: vaiPred(id) });
const mNivel = (id, n) => ({ t: `${NOMEP[id]} no nível ${n}`, v: () => tem(id) || id === 'reator' ? nv(id) : 0, meta: n, ir: vaiPred(id) });
const mAgro = (k, n) => ({ t: `${AGRO[k].nome}: estágio ${n}`, v: () => agroEst()[k] || 0, meta: n, ir: vaiAgro(k) });
const st = k => (J.stats || {})[k] || 0;
const CAPS = [
  { tit: 'Mãos à obra', txt: 'O alojamento está de pé e todos dormiram em segurança. Agora o distrito precisa produzir: comida, ar e gente trabalhando junto.', fim: 'Primeiro turno, primeira muda, primeiro herói. É assim que um distrito começa a respirar sozinho!',
    m: [mReligar('estufa'), { t: 'Fazer 1 turno de trabalho', v: () => st('turnos'), meta: 1, ir: () => IR.turnos() }, { t: 'Conversar com um herói', v: () => st('conversas'), meta: 1, ir: () => painelHerois() }, mAgro('B', 1), mNivel('alojamento', 2), mNivel('reator', 2)],
    r: { polen: 30, cristais: 20, acel15: 2, cred: 60 } },
  { tit: 'Respirar', txt: 'Com tanta gente, o ar pesa e a comida aperta. Os moradores começaram a deixar cartinhas na Caixa de Sugestões: leia o que eles sentem, atenda os pedidos e amplie a estufa e a agrofloresta.', fim: 'O ar está mais leve e a comida não falta. Os moradores já sorriem pelos corredores.',
    m: [{ t: 'Ter 4 prédios funcionando', v: () => (J.mods || []).length, meta: 4, ir: () => IR.religar() }, mAgro('C', 1), mNivel('estufa', 3), { t: 'Atender 1 pedido dos moradores (Caixa de Sugestões)', v: () => (J.stats || {}).sos || 0, meta: 1, ir: () => (typeof painelCaixa === 'function' && cxLib() ? painelCaixa('sos') : aviso('A Caixa de Sugestões abre neste capítulo.')) }, { t: 'Mobiliar o alojamento', v: () => mobPronta() ? 1 : 0, meta: 1, ir: vaiPred('alojamento') }, mNivel('reator', 3)],
    r: { polen: 40, cristais: 25, acel60: 1, metal: 10, madeira: 10 } },
  { tit: 'A Piloto', txt: 'Uma nave de resgate está chegando avariada ao porto. O hangar precisa estar pronto para receber a tripulação, e quem pilota essa nave vai mudar a história do distrito.', fim: 'A Iara chegou, os drones voam e o domo lacrado começa a revelar seus segredos. Bom trabalho, liderança.',
    m: [mReligar('hangar'), { t: 'Receber a piloto da nave avariada', v: () => (J.herois || []).includes('iara') ? 1 : 0, meta: 1, ir: () => (J.mods || []).includes('hangar') ? chegadaIara() : apontaLote('hangar', 'Construa o hangar para receber a nave.') },
      { t: 'Treinar 6 drones na Escola de Pilotos', v: () => Object.values(J.tropas || {}).reduce((a, b) => a + b, 0), meta: 6, ir: () => painelExplorar('escola') },
      { t: 'Vencer a fase 4 do domo lacrado', v: () => (J.domo || {}).max || 0, meta: 4, ir: () => painelExplorar('domo') },
      { t: 'Mobiliar o refeitório', v: () => mobRefPronta() ? 1 : 0, meta: 1, ir: vaiPred('refeitorio') }, mNivel('reator', 4)],
    r: { polen: 50, cristais: 30, acel60: 1, reparo: 2 } },
  { tit: 'Explorar', txt: 'Lá fora há gelo, amostras e sinais de gente pedindo ajuda. Hora de mandar os drones e receber a primeira nave de resgate.', fim: 'A primeira onda chegou e encontrou casa, ar e comida. Cada vaga preparada foi uma vida salva.',
    m: [{ t: 'Conter 1 animal fora do corredor ecológico', v: () => st('fauna'), meta: 1, ir: () => painelExplorar('fauna') }, { t: 'Guardar 3 amostras no freezer', v: () => (J.freezer || []).length, meta: 3, ir: () => IR.drones() }, mReligar('comunicacao'), mAgro('A', 1), { t: 'Acolher uma onda de resgate', v: () => J.resg ? J.resg.salvos : 0, meta: 1, ir: () => painelResgate() }, mNivel('reator', 5)],
    r: { polen: 60, cristais: 40, acel60: 2, cred: 120 } },
  { tit: 'Conectar', txt: 'Nenhum distrito vive sozinho. A sala de escuta cuida das pessoas, e os heróis trazem o que você não consegue fazer só.', fim: 'O distrito tem voz, ouvidos e amigos. Agora ele faz parte da estação.',
    m: [mReligar('escuta'), { t: 'Ter 2 heróis na equipe', v: () => (J.herois || []).length, meta: 2, ir: () => painelHerois() }, mAgro('D', 1), mNivel('laboratorio', 4), { t: 'Chegar a 24 moradores', v: () => J.sobreviventes || 12, meta: 24, ir: () => painelResgate() }, mNivel('reator', 6)],
    r: { polen: 80, cristais: 50, acel60: 3, reparo: 2 } },
  { tit: 'Acolher', txt: 'As naves vão chegar cada vez mais cheias. Um distrito forte tem floresta viva, casa para todos e um reator capaz de sustentar tudo.', fim: 'Você transformou um terreno degradado num lar com floresta. A Terra ainda precisa de nós, mas o seu distrito está pronto.',
    m: [{ t: 'Todas as áreas da agrofloresta no estágio 2', v: () => Math.min(...['A', 'B', 'C', 'D'].map(k => agroEst()[k] || 0)), meta: 2, ir: () => vaiAgro(['A', 'B', 'C', 'D'].find(k => (agroEst()[k] || 0) < 2) || 'A')() }, mNivel('alojamento', 5), { t: 'Chegar a 30 moradores', v: () => J.sobreviventes || 12, meta: 30, ir: () => painelResgate() }, { t: 'Concluir 15 melhorias de prédios', v: () => st('melhorias'), meta: 15, ir: () => painelPredio('reator', null) }, mNivel('reator', 7)],
    r: { polen: 120, cristais: 80, acel60: 4 } }
];
function cap() { J.cap = J.cap || { i: 0, pegos: [] }; return J.cap; }
const capAtivo = () => J.fase === 'fim1' && cap().i < CAPS.length;
const premioMis = i => ({ cred: 10 + 5 * i, polen: 3 });
function painelCap() {
  if (!capAtivo()) return painelEventos();
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev capp';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const C = cap(), K = CAPS[C.i]; if (!K) { ov.remove(); barraMissao(); return; }
    const feitas = K.m.filter((m, i) => C.pegos.includes(i) || m.v() >= m.meta).length, tudo = feitas === K.m.length;   // a barra conta a tarefa feita, não o prêmio resgatado
    ov.innerHTML = `<div class="ph-tit">Capítulo ${C.i + 2}</div><div class="cp-nome">${K.tit}</div>
      <div class="cp-txt"><img src="img/comandante-neutra.webp" alt=""><p>${K.txt}</p></div>
      <div class="cp-prog"><i style="width:${Math.round(100 * feitas / K.m.length)}%"></i><span>${feitas}/${K.m.length}</span></div>
      <div class="cp-l">${K.m.map((m, i) => { const v = Math.min(m.v(), m.meta), ok = v >= m.meta, pego = C.pegos.includes(i);
        return `<div class="cp-i${pego ? ' pego' : ok ? ' ok' : ''}" data-i="${i}"><div><b>${m.t}</b><small>${m.meta > 1 ? `${v}/${m.meta} · ` : ''}${txtPremio(premioMis(C.i))}</small></div><button>${pego ? '✓' : ok ? 'Pegar' : 'Ir'}</button></div>`; }).join('')}</div>
      <div class="cp-fim${tudo ? ' pronto' : ''}"><span>🎁 Prêmio do capítulo</span><small>${txtPremio(K.r)}</small><button class="btn" ${tudo ? '' : 'disabled'}>${tudo ? 'Concluir capítulo' : 'Conclua todas as missões'}</button></div>
      <button class="btn claro cp-x">Fechar</button>`;
    ov.querySelector('.cp-x').onclick = () => { ov.remove(); barraMissao(); };
    ov.querySelectorAll('.cp-i').forEach(el => el.querySelector('button').onclick = () => { const i = +el.dataset.i, m = K.m[i];
      if (C.pegos.includes(i)) return;
      if (m.v() >= m.meta) { C.pegos.push(i); daPremio(premioMis(C.i)); salvaJ(); pinta(); necessidades(); }
      else { ov.remove(); m.ir(); } });
    ov.querySelector('.cp-fim .btn').onclick = () => { if (!tudo) return; K.m.forEach((m, i) => { if (!C.pegos.includes(i)) { C.pegos.push(i); daPremio(premioMis(C.i)); } }); ov.remove(); celebraCapitulo(K.tit, K.r, () => { daPremio(K.r); C.i++; C.pegos = []; salvaJ(); ov.remove(); necessidades(); somConquista(true); if (C.i === 2) setTimeout(chegadaIara, 4000);
      dialogo('cmd', K.fim + (CAPS[C.i] ? ` Próximo capítulo: ${CAPS[C.i].tit}.` : ' A campanha terminou: agora são as missões diárias, os eventos e a aliança.'), () => barraMissao(), 'orgulhosa'); }); };
  };
  pinta();
}

