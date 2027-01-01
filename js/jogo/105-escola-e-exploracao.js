// ---------- Capítulo 4: a Iara, a Escola de Pilotos e a exploração do domo lacrado ----------
const DRONES = {
  bat: { nome: 'Batedores', ic: '🛰️', txt: 'Rápidos, com sensores: enxergam na fumaça e acham curtos-circuitos.' },
  car: { nome: 'Cargueiros', ic: '🚁', txt: 'Fortes, com garras: tiram escombros e forçam portas emperradas.' },
  res: { nome: 'Resgatadores', ic: '🛸', txt: 'Delicados, com redes macias: resgatam animais assustados.' }
};
const OBST = {
  escombro: { nome: 'Escombros', ic: '🧱' }, fumaca: { nome: 'Fumaça', ic: '🌫️' }, curto: { nome: 'Curto-circuito', ic: '⚡' },
  porta: { nome: 'Porta emperrada', ic: '🚪' }, pet: { nome: 'Animal assustado', ic: '🐕' }
};
const EFIC = { bat: { fumaca: 1.6, curto: 1.4, escombro: .5, porta: .5, pet: .7 }, car: { escombro: 1.6, porta: 1.5, fumaca: .5, curto: .7, pet: .5 }, res: { pet: 1.8, curto: .8, fumaca: .8, escombro: .6, porta: .6 } };
const AREAS = ['Portão do domo', 'Praça abandonada', 'Moradias vazias', 'Estufa esquecida', 'Laboratório trancado'];
const PISTAS_DOMO = [
  'Nos registros do portão: o domo foi lacrado às pressas. Ninguém levou nada.',
  'Um cartaz na praça: "Reunião com o líder CANCELADA de novo". Os moradores reclamavam e ninguém ouvia.',
  'Num quarto, um diário: "O doutor do bloco C trabalha a noite toda. Ouvi rugidos lá embaixo."',
  'Na estufa, potes etiquetados com DNA de espécies extintas. Mamute? Isso não é permitido…',
  'A porta do laboratório tem marcas de garras do lado de DENTRO. O que saiu daqui?'
];
const escolaOk = () => (J.herois || []).includes('iara') && (J.mods || []).includes('hangar');
function tropas() { J.tropas = J.tropas || { bat: 0, car: 0, res: 0 }; return J.tropas; }
const capTropa = () => 12 + 6 * (nv('hangar') - 1);
const totTropa = () => Object.values(tropas()).reduce((a, b) => a + b, 0) + ((J.treino && J.treino.n) || 0);
function verTreino() { const T = J.treino; if (T && Date.now() >= T.fim) { tropas()[T.k] += T.n; J.treino = null; salvaJ(); aviso(`🛰️ ${T.n} ${DRONES[T.k].nome.toLowerCase()} prontos!`); conta('drones_tr', T.n); } }
function fase(s) {   // fase s (1..20): obstáculos e resistência
  const tipos = ['escombro', 'fumaca', 'porta', 'curto', 'pet'], ob = {};
  const n = s < 3 ? 1 : s < 9 ? 2 : 3;
  for (let i = 0; i < n; i++) { const t = tipos[(s * 3 + i * 2) % 5]; ob[t] = (ob[t] || 0) + (s <= 2 ? 2 : Math.round(4 * Math.pow(1.22, s - 1) * (1 + i * .25))); }
  return { s, area: AREAS[Math.min(4, Math.floor((s - 1) / 4))], ob };
}
const herMult = (hs, t) => { let m = 1; if (hs.includes('iara')) m *= 1.2; if (hs.includes('tome') && t === 'fumaca') m *= 1.4; if (hs.includes('cida')) m *= t === 'pet' ? 1.3 : 1.05; if (hs.includes('lia') && t === 'curto') m *= 1.2; return m; };
function forcaContra(sq, hs, t) { return Object.entries(sq).reduce((a, [k, n]) => a + n * EFIC[k][t], 0) * herMult(hs, t); }
function domo() { J.domo = J.domo || { max: 0, bauT: Date.now(), pets: 0 }; return J.domo; }
function bauDomo() { const D = domo(), h = Math.min(8, (Date.now() - D.bauT) / 3600e3); const f = pq('scanner-domo') ? 1.15 : 1; return { h, metal: Math.floor(h * (1 + D.max * .6) * f), cred: Math.floor(h * (4 + D.max * 3) * f), madeira: Math.floor(h * (1 + D.max * .4) * f) }; }
// chegada da Iara: começo do capítulo 4 (se o hangar já existe) ou quando o hangar for construído no cap. 4+
function chegadaIara() {
  if ((J.herois || []).includes('iara') || J.iaraVem) return;
  if (!(J.cap && J.cap.i >= 2) || !(J.mods || []).includes('hangar')) return;
  J.iaraVem = true; salvaJ();
  const vai = () => dialogo('cmd', 'Liderança! Uma nave de resgate foi atingida por uma tempestade na subida e chegou avariada ao porto. A tripulação está bem, mas a piloto pediu para falar com você.', () =>
    revelaHeroi('iara', () => dialogo('iara', 'Eu sou a Iara. Eu era piloto do distrito vizinho… aquele que ficou vazio. Quando tudo desmoronou, fui eu que tirei o pessoal de lá.', () =>
      dialogo('iara', 'O Comando lacrou o domo em quarentena. Ninguém entra a pé. Mas drones entram. Deixaram sementes, equipamentos… e bichinhos lá dentro. Me deixa treinar pilotos no seu hangar?', () => {
        const T = tropas(); T.bat = Math.max(T.bat, 3); salvaJ(); faixa('🛰️ Novo: Escola de Pilotos e Exploração! (+3 batedores da nave)', 0); necessidades(); }), 'neutra')), 'preocupada');
  quandoCarregar(vai);
}
function painelExplorar(aba) {
  verTreino();
  if (!escolaOk()) return abreMapa();
  aba = aba || 'domo';
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev xpp';
  document.getElementById('setor').appendChild(ov);
  let tm = null;
  const pinta = () => {
    verTreino(); const T = tropas(), D = domo(), F = fase(D.max + 1), B = bauDomo(), tr = J.treino;
    let corpo = '';
    if (aba === 'escola') {
      corpo = `<p class="ph-txt">A Iara treina os pilotos. Cada tipo de drone é bom contra obstáculos diferentes. Vagas no hangar: <b>${totTropa()}/${capTropa()}</b></p>
        ${tr ? `<div class="xp-tr">⏳ Treinando ${tr.n} ${DRONES[tr.k].nome.toLowerCase()} · <b class="xp-t">${fmtResta(tr.fim - Date.now())}</b></div>` : ''}
        <div class="xp-l">${Object.entries(DRONES).map(([k, d]) => `<div class="xp-d"><i>${d.ic}</i><div><b>${d.nome} · ${T[k]}</b><span>${d.txt}</span></div><button class="btn" data-k="${k}" ${tr || totTropa() + 3 > capTropa() ? 'disabled' : ''}>+3<small>⚙️ 3 · ${MOEDA} 15</small></button></div>`).join('')}</div>`;
    } else if (aba === 'fauna') corpo = abaFauna(ov, pinta);
    else if (aba === 'coleta') corpo = abaColeta(ov, pinta);
    else {
      const sq = { ...T }, hs = (J.herois || []).filter(h => ['iara', 'tome', 'cida', 'lia'].includes(h));
      corpo = `<div class="xp-bau"><span>📦 Coleta dos drones (${B.h.toFixed(1).replace('.', ',')} h de 8)</span><button class="btn ${B.cred ? '' : 'claro'}" ${B.cred ? '' : 'disabled'}>Coletar</button></div>
        <div class="xp-fase"><small>${F.area}</small><b>Fase ${F.s}</b>
        ${Object.entries(F.ob).map(([t, r]) => { const p = forcaContra(sq, hs, t), ok = p >= r; return `<div class="xp-o"><i>${OBST[t].ic}</i><span>${OBST[t].nome}</span><div class="xp-b"><em style="width:${Math.min(100, 100 * p / r)}%" class="${ok ? 'ok' : ''}"></em></div><small>${Math.round(p)}/${r}</small></div>`; }).join('')}
        <p class="xp-her">Heróis em campo: ${hs.length ? hs.map(h => HEROIS[h].nome.split(' ')[0]).join(', ') : 'nenhum'} ${hs.includes('iara') ? '· Voo rasante +20%' : ''}</p>
        <button class="btn xp-ir" ${Object.values(T).some(n => n) ? '' : 'disabled'}>🚀 Mandar os drones</button></div>
        <p class="cx-dica">Fases vencidas: ${D.max} · Pets resgatados: ${D.pets}. Treine o tipo certo de drone para cada obstáculo.</p>`;
    }
    ov.innerHTML = aba === 'escola' ? `<div class="ph-tit">🪖 Escola de Pilotos</div>${corpo}<button class="btn claro xp-x">Fechar</button>` : `<div class="ph-tit">🛰️ Exploração</div><div class="ev-abas cor-abas"><button data-a="domo" class="${aba === 'domo' ? 'on' : ''}">Domo</button><button data-a="coleta" class="${aba === 'coleta' ? 'on' : ''} ${J.colFora && Date.now() >= J.colFora.fim ? 'dot' : ''}">Coleta</button>${faunaLib() ? `<button data-a="fauna" class="${aba === 'fauna' ? 'on' : ''} ${fauna().oc && !fauna().oc.jaula ? 'dot' : ''}">Fauna</button>` : ''}</div>${corpo}<button class="btn claro xp-x">Fechar</button>`;
    ov.querySelector('.xp-x').onclick = () => { clearInterval(tm); ov.remove(); };
    ov.querySelectorAll('.ev-abas button').forEach(b => b.onclick = () => { if (b.dataset.a === 'terra') { clearInterval(tm); ov.remove(); abreMapa(); return; } aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.xp-d .btn').forEach(b => b.onclick = () => { const M = J.mochila = J.mochila || {};
      if ((M.metal || 0) < 3 || J.cred < 15) { aviso('Faltam metal ou créditos para treinar.'); return; }
      M.metal -= 3; J.cred -= 15; J.treino = { k: b.dataset.k, n: pq('treino-pilotos') ? 4 : 3, fim: Date.now() + 20e3 }; salvaJ(); hud(); pinta(); });
    const bc = ov.querySelector('.xp-bau .btn'); if (bc) bc.onclick = () => { const B2 = bauDomo(); daPremio({ metal: B2.metal, cred: B2.cred, madeira: B2.madeira }); domo().bauT = Date.now(); salvaJ(); aviso(`📦 ${txtSimples({ metal: B2.metal, madeira: B2.madeira, cred: B2.cred })}`); pinta(); necessidades(); };
    const bi = ov.querySelector('.xp-ir'); if (bi) bi.onclick = () => missaoDomo(ov, pinta);
  };
  pinta(); tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); const fr = ov.querySelector('.fa-r'); if (fr && J.colFora && aba === 'coleta') { fr.textContent = fmtSeg(J.colFora.fim - Date.now()); if (Date.now() >= J.colFora.fim) pinta(); } else if (fr && fauna().oc) fr.textContent = fauna().oc.jaula ? fmtSeg(fauna().oc.jaula - Date.now()) : fmtResta(fauna().oc.prazo - Date.now()); if (fauna().oc && fauna().oc.jaula && Date.now() >= fauna().oc.jaula) { verFauna(); pinta(); } const t = ov.querySelector('.xp-t'); if (t && J.treino) t.textContent = fmtResta(J.treino.fim - Date.now()); if (J.treino && Date.now() >= J.treino.fim) pinta(); }, 1000);
}
function missaoDomo(ov, depois) {   // animação curta: os drones vencem (ou não) cada obstáculo
  const D = domo(), F = fase(D.max + 1), sq = { ...tropas() }, hs = (J.herois || []).filter(h => ['iara', 'tome', 'cida', 'lia'].includes(h));
  const res = Object.entries(F.ob).map(([t, r]) => ({ t, r, p: forcaContra(sq, hs, t) })), vence = res.every(x => x.p >= x.r);
  const cena = document.createElement('div'); cena.className = 'xp-cena';
  cena.innerHTML = `<div class="xp-voo">${Object.entries(sq).flatMap(([k, n]) => Array(Math.min(n, 6)).fill(DRONES[k].ic)).map((ic, i) => `<i style="animation-delay:${i * .12}s">${ic}</i>`).join('')}</div>
    ${res.map(x => `<div class="xp-o"><i>${OBST[x.t].ic}</i><span>${OBST[x.t].nome}</span><div class="xp-b"><em data-alvo="${Math.min(100, 100 * x.p / x.r)}"></em></div></div>`).join('')}<b class="xp-res"></b>`;
  ov.appendChild(cena);
  requestAnimationFrame(() => cena.querySelectorAll('.xp-b em').forEach(e => { e.style.width = e.dataset.alvo + '%'; if (+e.dataset.alvo >= 100) e.classList.add('ok'); }));
  setTimeout(() => {
    const r = cena.querySelector('.xp-res');
    if (vence) {
      D.max = F.s; const pr = { metal: 3 + F.s, madeira: 2 + F.s, cred: 20 + 8 * F.s }; if (F.s % 2 === 0) pr.polen = 5; if (F.s === 1) { J.pvIara = 'ok'; setTimeout(() => celebraCapitulo('Portão do domo', pr, null, 'Primeira exploração'), 1600); }
      if (F.ob.pet) D.pets += 1;
      daPremio(pr); conta('domo'); salvaJ(); somConquista(true);
      r.innerHTML = `✅ Fase ${F.s} vencida! ${txtSimples(pr)}${F.ob.pet ? ' · 🐕 Um pet resgatado!' : ''}`;
      if (F.s % 4 === 0) { const txt = PISTAS_DOMO[F.s / 4 - 1]; if (txt) setTimeout(() => { correio('relatorios', `Pista no domo: ${F.area}`, txt); dialogo('iara', '🔍 ' + txt, null, 'neutra'); }, 1800); }
    } else r.innerHTML = '❌ Os drones voltaram: algum obstáculo foi forte demais. Treine o tipo certo e tente de novo.';
    r.classList.add('on');
    setTimeout(() => { cena.remove(); depois(); necessidades(); }, 2600);
  }, 2400);
}

// a Escola de Pilotos ganha prédio próprio no Deck 2 (arte V31) quando a Iara chega
function poeEscola() {
  if (!escolaOk()) return; J.mods = J.mods || [];
  if (!J.mods.includes('escola')) { J.mods.push('escola'); salvaJ(); if (setorCtl && setorCtl.religar) setorCtl.religar('escola', 3); }
  if (setorCtl && setorCtl.escola) setorCtl.escola(tropas(), (J.herois || []).includes('iara'));
}
setInterval(() => { try { if (J.fase === 'fim1') { poeEscola(); if (setorCtl && setorCtl.herois) setorCtl.herois(heroisMapaLista() || []); } } catch (e) { } }, 6e3);
