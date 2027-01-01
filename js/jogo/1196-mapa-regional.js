// ---------- Mapa regional de exploração (kit do estúdio "exploracao-regional") ----------
// A floresta ao redor do domo: os drones voam daqui até os sinais. A Terra fica para o "Mundo".
LUGARES.splice(0, LUGARES.length,
  [870, 175, 'Lagoa das Ilhas'], [150, 150, 'Campo do Norte'], [110, 410, 'Cachoeira Alta'], [720, 345, 'Clareira Leste'],
  [130, 680, 'Corredeira'], [930, 760, 'Igarapé Leste'], [225, 945, 'Poço da Cachoeira'], [880, 905, 'Campo dos Ipês'],
  [655, 1040, 'Queda do Sul'], [265, 1120, 'Clareira Sul'], [120, 1300, 'Lago dos Seixos'], [640, 1270, 'Trilha do Sul']);
Object.assign(SINAIS.sucata, { txt: 'Restos de um módulo de obra que caiu na mata durante a tempestade solar.' });
Object.assign(SINAIS.resgate, { txt: 'Moradores do domo vizinho, lacrado desde a pane, pedem ajuda pelo rádio.' });
Object.assign(SINAIS.tempestade, { txt: 'Recursos valiosos no meio de uma tempestade tropical. Quanto mais heróis, mais chance de o drone voltar.' });
const MR_W = 1086, MR_H = 1448, MR_DOMO = [530, 680], MR_LAC = [720, 340];   // o distrito vizinho, lacrado em quarentena
const mrIc = tipo => tipo === 'misterio' ? '<img src="img/expl/sinal.webp" alt="">' : tipo === 'amostra' ? '🧪' : tipo === 'resgate' ? '🆘' : tipo === 'tempestade' ? '🌪️' : '⚙️';
abreMapa = function () {
  atualizaSinais();
  let ov = document.getElementById('mapa'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'mapa'; ov.className = 'mr';
  ov.innerHTML = `<div class="po-cena"><div class="po-img mr-img"><img class="mr-terr" src="img/expl/terreno.webp" alt=""><svg class="mr-rotas" viewBox="0 0 ${MR_W} ${MR_H}"></svg>
      <button class="mr-domo" style="left:${MR_DOMO[0]}px;top:${MR_DOMO[1]}px"><img src="img/expl/domo.webp" alt="Distrito"></button>${escolaOk() ? `<button class="mr-lacrado" style="left:${MR_LAC[0]}px;top:${MR_LAC[1]}px"><img src="img/expl/domo.webp" alt=""><span>Domo lacrado</span></button>` : ""}<div class="mp-pins"></div></div><div class="mr-nevoa"></div></div>
    <div class="mr-top"><button class="po-volta mr-volta" aria-label="Voltar"><img src="img/expl/voltar.webp" alt=""></button><b>Explorar</b><span class="hg-st"></span></div>
    <div class="mr-lado"><button class="mr-lb" data-l="centro"><img src="img/expl/distrito.webp" alt=""><span>Distrito</span></button><button class="mr-lb" data-l="lista"><img src="img/expl/relatorio.webp" alt=""><span>Sinais</span></button>${escolaOk() ? '<button class="mr-lb" data-l="domo"><img src="img/expl/radar.webp" alt=""><span>Domo</span></button>' : ''}</div>
    <div class="mp-card" style="display:none"></div>`;
  app.appendChild(ov);
  if (!(J.mods || []).includes('comunicacao')) { const c = ov.querySelector('.mp-card'); c.style.display = 'block'; c.dataset.msg = '1'; c.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i><img src="img/expl/radar.webp" alt=""></i><div><b>Sinais fracos</b><span>Sem a torre de comunicação</span></div></div><p>Por enquanto os drones só alcançam a mata aqui perto. Construa a torre para captar mais sinais.</p>`; c.querySelector('.mp-x').onclick = () => { c.style.display = 'none'; c.dataset.msg = ''; }; }
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  // câmera: cobre a tela na vertical e arrasta na horizontal (e na vertical se sobrar)
  let esc = 1, ox = 0, oy = 0;
  const lim = () => { const w = cena.clientWidth, h = cena.clientHeight; ox = Math.min(0, Math.max(w - MR_W * esc, ox)); oy = Math.min(0, Math.max(h - MR_H * esc, oy)); pim.style.transform = `translate(${ox}px,${oy}px) scale(${esc})`; };
  const centra = (x, y, anim) => { const w = cena.clientWidth, h = cena.clientHeight; ox = w / 2 - x * esc; oy = h * .46 - y * esc; pim.style.transition = anim ? 'transform .45s ease' : ''; lim(); if (anim) setTimeout(() => pim.style.transition = '', 480); };
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight; esc = Math.max(w / MR_W, h / MR_H) * 1.12; lim(); };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta(); centra(...MR_DOMO);
  let arr = null; cena.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; arr = { x: e.clientX, y: e.clientY, ox, oy, m: 0 }; cena.setPointerCapture(e.pointerId); });
  cena.addEventListener('pointermove', e => { if (!arr) return; ox = arr.ox + e.clientX - arr.x; oy = arr.oy + e.clientY - arr.y; arr.m = Math.max(arr.m, Math.abs(e.clientX - arr.x) + Math.abs(e.clientY - arr.y)); lim(); });
  cena.addEventListener('pointerup', () => { arr = null; });
  const card = ov.querySelector('.mp-card'); let sel = null;
  const pinta = () => {
    atualizaSinais(); const E = expl();
    ov.querySelector('.hg-st').innerHTML = `<span><img src="img/expl/energia.webp" alt="">${E.comb}/${combMax()}</span><span><img src="img/expl/drone.webp" alt="">${dronesLivres()}/${drones()}</span>`;
    ov.querySelector('.mp-pins').innerHTML = E.sinais.map(x => { const [lx, ly] = LUGARES[x.lug] || LUGARES[0];
      return `<button class="mp-pin mr-pin ${x.est}${sel === x.id ? ' sel' : ''}" data-id="${x.id}" style="left:${lx}px;top:${ly}px"><i><b>${x.est === 'feito' ? '✓' : mrIc(x.tipo)}</b></i>${x.est === 'indo' ? `<u>${fmt(x.fim - Date.now())}</u>` : x.est === 'pronto' ? '<u class="ok">Voltou!</u>' : ''}</button>`; }).join('');
    // rotas tracejadas do domo até cada drone no ar, com o drone voando sobre a linha
    ov.querySelector('.mr-rotas').innerHTML = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto').map(x => { const [lx, ly] = LUGARES[x.lug] || LUGARES[0], S = SINAIS[x.tipo], tot = S.min * 60000, k = x.est === 'pronto' ? 1 : Math.max(0, Math.min(1, 1 - (x.fim - Date.now()) / tot)), ida = k < .5 ? k * 2 : 2 - k * 2, dx = MR_DOMO[0] + (lx - MR_DOMO[0]) * ida, dy = MR_DOMO[1] - 20 + (ly - 40 - MR_DOMO[1] + 20) * ida;
      return `<line x1="${MR_DOMO[0]}" y1="${MR_DOMO[1] - 20}" x2="${lx}" y2="${ly - 40}" class="mr-l ${x.est}"/>${x.est === 'indo' ? `<image href="img/expl/drone.webp" x="${dx - 32}" y="${dy - 32}" width="64" height="64" class="mr-dr"/>` : ''}`; }).join('');
    ov.querySelectorAll('.mp-pin').forEach(b => b.onclick = () => { sel = b.dataset.id; mostra(); pinta(); });
    if (sel) mostra(true);
  };
  const mostra = (soAtualiza) => {
    const x = expl().sinais.find(y => y.id === sel); if (!x) return; const S = SINAIS[x.tipo], L = (LUGARES[x.lug] || LUGARES[0])[2], iara = (J.herois || []).includes('iara');
    const acao = x.est === 'livre' ? (expl().comb <= 0 ? `<button class="mr-bt" disabled>Sem combustível</button>` : dronesLivres() <= 0 ? '<button class="mr-bt" disabled>Drones fora</button>' : `<button class="mr-bt cobre" data-a="vai">Enviar drone<small>⏱ ${Math.round(S.min * (iara ? .7 : 1))} min</small></button>`)
      : x.est === 'indo' ? `<button class="mr-bt teal" data-a="acel">⏩ Acelerar<small>volta em ${fmt(x.fim - Date.now())}</small></button>` : x.est === 'pronto' ? '<button class="mr-bt cobre" data-a="pega">Recolher</button>' : (() => { const prox = expl().sinais.find(y => y.est === 'livre' || y.est === 'pronto'), falta = 864e5 - Date.now() % 864e5;   // feito: mostra quando voltam os sinais e leva ao próximo livre
        return prox ? `<button class="mr-bt cobre" data-a="prox" data-id="${prox.id}">Próximo sinal ➜<small>este já foi coletado ✓</small></button>` : `<button class="mr-bt" disabled>Coletado ✓<small>novos sinais em ${fmt(falta)}</small></button>`; })();
    if (soAtualiza && card.dataset.msg) return;
    card.style.display = 'block'; card.dataset.msg = '';
    card.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i>${mrIc(x.tipo)}</i><div><b>${S.nome}</b><span>📍 ${L}</span></div></div><p>${S.txt}</p><div class="mr-pe"><span class="mr-pr"><img src="img/expl/recompensa.webp" alt="">${S.prem}</span>${acao}</div>`;
    card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; pinta(); };
    const a = card.querySelector('[data-a]');
    if (a) a.onclick = () => {
      if (a.dataset.a === 'prox') { sel = a.dataset.id; card.dataset.msg = ''; mostra(); pinta(); const y = expl().sinais.find(q => q.id === sel), L2 = y && (LUGARES[y.lug] || LUGARES[0]); if (L2) centra(L2[0], L2[1], true); return; }
      if (a.dataset.a === 'acel') { acelerar(x, `Drone para ${L}`, () => pinta()); return; }
      if (a.dataset.a === 'vai') { if (enviaDrone(x)) { pinta(); faixa(`🛸 Drone a caminho de ${L}`, 0); } }
      else { const m = recolhe(x); pinta(); card.dataset.msg = '1'; card.innerHTML = `<button class="mp-x">✕</button><div class="mp-t"><i>${mrIc(x.tipo)}</i><div><b>${S.nome}</b><span>📍 ${L}</span></div></div><p>${m}</p>`; card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; card.dataset.msg = ''; pinta(); }; }
    };
  };
  ov.querySelectorAll('.mr-lb').forEach(b => b.onclick = () => { const l = b.dataset.l;
    if (l === 'centro') centra(...MR_DOMO, true);
    else if (l === 'domo') { fecha(); painelExplorar('domo'); }
    else { const E = expl(), x = E.sinais.find(y => y.est === 'pronto') || E.sinais.find(y => y.est === 'livre') || E.sinais.find(y => y.est === 'indo'); if (!x) return aviso('Nenhum sinal hoje. Novos sinais chegam à meia-noite UTC.'); sel = x.id; const [lx, ly] = LUGARES[x.lug]; centra(lx, ly, true); mostra(); pinta(); } });
  ov.querySelector('.mr-domo').onclick = () => fecha();
  const lac = ov.querySelector('.mr-lacrado'); if (lac) lac.onclick = () => { fecha(); painelExplorar('domo'); };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  const fecha = () => { clearInterval(tm); ro.disconnect(); ov.remove(); };
  ov.querySelector('.po-volta').onclick = fecha;
};
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.mapa = () => abreMapa(); }, 0);
// sem pedidos de resgate na mata (só na Terra, num futuro distante): some com os que já tinham sido sorteados hoje
{ const ex = expl; expl = function () { const E = ex(); if (E && E.sinais && E.sinais.some(x => x.tipo === 'resgate' && x.est === 'livre')) { E.sinais = E.sinais.filter(x => !(x.tipo === 'resgate' && x.est === 'livre')); salvaJ(); } return E; }; }
