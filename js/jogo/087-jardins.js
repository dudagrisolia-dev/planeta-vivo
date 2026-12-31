// ---------- Jardins da cidade: mudas do viveiro plantadas pelo jogador (9 lugares no Deck 0) ----------
// o viveiro (zona B) libera as mudas: estágio 1 árvore verde, 2 ipê-rosa, 3 acácia-amarela
const ARTE_M = { copa: ['copa-tropical-refino'], ipe: ['ipe-folhas', 'ipe-flores'], acacia: ['acacia-folhas', 'acacia-flores'] };
const imgMuda = k => `<span class="jd-img">${ARTE_M[k].map(f => `<img src="planta/v3/px/v2/${f}.webp" alt="">`).join('')}</span>`;
const MUDAS = {
  copa: { nome: 'Árvore verde', ic: '🌳', B: 1, custo: { madeira: 4, cred: 20 }, txt: 'Copa larga, sombra fresca para os bancos.' },
  ipe: { nome: 'Ipê-rosa', ic: '🌸', B: 2, custo: { madeira: 6, cred: 40 }, txt: 'Floresce em rosa e atrai abelhas e beija-flores.' },
  acacia: { nome: 'Acácia-amarela', ic: '🌼', B: 3, custo: { madeira: 8, cred: 60 }, txt: 'Cachos amarelos; os moradores adoram descansar embaixo.' }
};
const NOME_JARD = { L01: 'Jardim dos polinizadores', L07: 'Jardim botânico', L09: 'Jardim de lazer', G01: 'Jardim da chegada', G02: 'Bosque de convivência', G03: 'Jardim do mirante', G04: 'Piquenique do nascente', G05: 'Recanto de leitura', G06: 'Jardim dos sonhos' };
const mudasLib = () => (agroEst().B || 0) >= 1;
function jardins() { J.jardins = J.jardins || {}; return J.jardins; }
const estJard = e => { const m = (Date.now() - e.t0) / 60e3; return m < 10 ? 1 : m < 60 ? 2 : 3; };
function mandaJardins() { if (!setorCtl || !setorCtl.jardins) return; const o = {}; for (const [id, e] of Object.entries(jardins())) { const m = (Date.now() - e.t0) / 60e3; o[id] = { k: e.k, st: estJard(e), tam: Math.round(m < 10 ? 30 + 25 * m / 10 : m < 60 ? 55 + 40 * (m - 10) / 50 : Math.min(140, 95 + 45 * (m - 60) / 60)) }; } setorCtl.jardins(o, mudasLib()); }
setInterval(() => { try { if (J.fase === 'fim1') mandaJardins(); } catch (e) { } }, 4e3);
// árvores adultas deixam os moradores mais felizes
const _satJ = satisfacao; satisfacao = function () { const n = Object.values(jardins()).filter(e => estJard(e) === 3).length; return Math.min(100, _satJ() + Math.round(n * 1.5)); };
function painelJardim(id) {
  document.querySelectorAll('.ta-ov').forEach(x => x.remove());
  const e = jardins()[id], B = agroEst().B || 0, ov = document.createElement('div'); ov.className = 'cfg-ov ta-ov';
  let corpo;
  if (e) { const M = MUDAS[e.k], st = estJard(e), fal = st === 1 ? 10 - (Date.now() - e.t0) / 60e3 : st === 2 ? 60 - (Date.now() - e.t0) / 60e3 : 0;
    corpo = `<div class="jd-top">${imgMuda(e.k)}<p class="ta-t"><b>${M.nome}</b> · ${['', 'muda', 'árvore jovem', 'árvore adulta'][st]}</p></div>${fal > 0 ? `<p class="ta-t ta-s">Cresce de novo em ${fmtResta(fal * 60e3)}.</p>` : '<p class="ta-t">🌿 Adulta: deixa os moradores mais felizes.</p>'}
      ${['G01', 'G02', 'G03', 'G04', 'G05', 'G06'].includes(id) ? `<p class="ta-t ta-s">${st >= 2 ? 'O recanto já está montado: os moradores vêm aqui no tempo livre.' : 'Quando a árvore crescer, os moradores montam um recanto aqui.'}</p>` : ''}`; }
  else if (!B) corpo = '<p class="ta-t">As mudas vêm do <b>viveiro</b> (zona B da agrofloresta). Plante o viveiro para liberar.</p>';
  else corpo = `<p class="ta-t">Escolha uma muda do viveiro:</p><div class="xp-l">${Object.entries(MUDAS).map(([k, M]) => `<div class="xp-d ${B >= M.B ? '' : 'trava'}">${imgMuda(k)}<div><b>${M.nome}</b><span>${B >= M.B ? M.txt : `Libera com o viveiro no estágio ${M.B}.`}</span></div><button class="btn" data-k="${k}" ${B >= M.B ? '' : 'disabled'}>Plantar<small>🪵 ${M.custo.madeira} · ${MOEDA} ${M.custo.cred}</small></button></div>`).join('')}</div>`;
  ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">🌳 Cultivar jardim</div><p class="ta-t ta-s">${NOME_JARD[id] || 'Jardim'}</p>${corpo}<div class="jd-bt"><button class="btn claro jd-perto">🔍 Ver de perto</button><button class="btn claro ta-x">Fechar</button></div></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.style.zIndex = 40;
  ov.querySelector('.jd-perto').onclick = () => { ov.remove(); if (setorCtl && setorCtl.focar) setorCtl.focar('jardim-' + id); };
  ov.querySelector('.ta-x').onclick = () => ov.remove(); ov.onclick = ev => { if (ev.target === ov) ov.remove(); };
  ov.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const M = MUDAS[b.dataset.k], Mo = J.mochila = J.mochila || {};
    if ((Mo.madeira || 0) < M.custo.madeira || J.cred < M.custo.cred) { aviso('Faltam madeira ou créditos.'); return; }
    Mo.madeira -= M.custo.madeira; J.cred -= M.custo.cred; jardins()[id] = { k: b.dataset.k, t0: Date.now() }; conta('mudas'); salvaJ(); hud(); ov.remove(); faixa(`${M.ic} ${M.nome} plantada no ${NOME_JARD[id] || 'jardim'}!`, 0); mandaJardins(); });
}
