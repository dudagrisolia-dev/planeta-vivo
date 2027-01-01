// ---------- hangar e sinais diários (como o farol do WOS) ----------
const LUGARES = [[255, 470, 'Grandes Lagos'], [180, 610, 'Deserto de Sonora'], [300, 690, 'México'], [430, 880, 'Rio Amazonas'], [570, 960, 'Cerrado'], [480, 1010, 'Pantanal'], [320, 1060, 'Andes'], [350, 1210, 'Patagônia'], [520, 250, 'Groenlândia'], [840, 340, 'Europa'], [820, 640, 'Deserto do Saara'], [900, 900, 'Bacia do Congo']];
const SINAIS = {
  amostra: { ic: '🧪', nome: 'Amostra ambiental', txt: 'Coletar água e solo para o laboratório analisar.', min: 4, prem: 'Uma amostra para o freezer' },
  sucata: { ic: '⚙️', nome: 'Sucata e suprimentos', txt: 'Restos de uma cidade abandonada pelo calor.', min: 2, prem: 'Metal, madeira e créditos' },
  resgate: { ic: '🆘', nome: 'Pedido de resgate', txt: 'Um grupo de sobreviventes pede socorro pelo rádio.', min: 8, prem: '+1 sobrevivente para o setor' },
  misterio: { ic: '📡', nome: 'Sinal misterioso', txt: 'Uma transmissão antiga, repetida sem parar...', min: 10, prem: 'Uma pista e muitos créditos' },
  tempestade: { ic: '🌪️', nome: 'Tempestade', txt: 'Recursos valiosos no meio de uma tempestade de areia. Quanto mais heróis, mais chance de o drone voltar.', min: 6, prem: 'Créditos e XP, se der certo' }
};
const PISTAS = ['A transmissão vem de uma antiga estação de pesquisa na Antártida. Alguém ainda está lá?', 'O sinal repete coordenadas de um banco de sementes no gelo da Noruega.', 'É a voz da própria Comandante, gravada há 10 anos: "Se alguém ouvir isto, a Estação Semente é a nossa chance."'];
const hoje = () => new Date().toISOString().slice(0, 10); // dia pelo relógio universal (UTC)
function expl() {
  const d = hoje();
  if (!J.expl || J.expl.dia !== d || (J.expl.torre === false && (J.mods || []).includes('comunicacao'))) {
    const velhos = (J.expl && J.expl.sinais || []).filter(x => x.est === 'indo' || x.est === 'pronto');
    let sem = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const rnd = () => (sem = (sem * 1103515245 + 12345) >>> 0) / 4294967296;
    const lug = LUGARES.map((l, i) => i).sort(() => rnd() - .5).filter(i => !velhos.some(v => v.lug === i));
    const torre = (J.mods || []).includes('comunicacao');
    // sem a torre de comunicação os drones só alcançam a mata aqui perto (sucata). Resgate de gente só existe na Terra, não aqui
    const tipos = torre ? ['amostra', 'sucata', 'misterio', 'amostra', 'misterio', 'tempestade', 'sucata'] : ['sucata', 'sucata'];
    const extra = !torre ? [] : ['amostra', 'sucata', 'amostra', 'sucata', 'amostra', 'misterio'].slice(0, Math.min(5, nv('comunicacao') - 1)); tipos.push(...extra); if (torre && pq('radio-longo-alcance')) tipos.push('misterio');
    J.expl = { dia: d, torre, comb: Math.max(combMax(), (J.expl && J.expl.comb) || 0), combT: Date.now(), sinais: velhos.concat(tipos.map((t, k) => ({ id: d + k, tipo: t, lug: lug[k], est: 'livre' }))) };
    salvaJ();
  }
  // o combustível também se refaz aos poucos: +1 a cada 90 min, até o máximo
  const E = J.expl, mx = combMax(); E.combT = E.combT || Date.now();
  if (E.comb >= mx) E.combT = Date.now();
  else { const n = Math.floor((Date.now() - E.combT) / COMB_REGEN); if (n > 0) { E.comb = Math.min(mx, E.comb + n); E.combT += n * COMB_REGEN; if (E.comb >= mx) E.combT = Date.now(); salvaJ(); } }
  return E;
}
const COMB_REGEN = 90 * 60000;
const combFalta = () => { const E = expl(); return E.comb >= combMax() ? '' : ` (+1 em ${Math.ceil((E.combT + COMB_REGEN - Date.now()) / 60000)} min)`; };
const drones = () => 2 + Math.floor((nv('hangar') - 1) / 2) + (pq('drone-cargueiro') ? 1 : 0) + ((J.droneExtra || 0) > Date.now() ? 1 : 0), combMax = () => 6 + (nv('hangar') - 1) + (pq('tanque-maior') ? 2 : 0);
const dronesLivres = () => drones() - expl().sinais.filter(x => x.est === 'indo').length;
const atualizaSinais = () => { let mud = false; for (const x of expl().sinais) if (x.est === 'indo' && Date.now() >= x.fim) { x.est = 'pronto'; mud = true; } if (mud) salvaJ(); };
const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function enviaDrone(x) {
  const E = expl(); if (E.comb <= 0 || dronesLivres() <= 0 || x.est !== 'livre') return false;
  const rap = ((J.herois || []).includes('iara') ? .75 : 1) * (pq('drones-rapidos') ? .85 : 1);
  x.est = 'indo'; x.fim = Date.now() + SINAIS[x.tipo].min * 60000 * rap; E.comb--; salvaJ(); conta('drones'); return true;
}
function recolhe(x) {
  const L = LUGARES[x.lug][2]; let msg = '';
  J.mochila = J.mochila || {};
  if (x.tipo === 'amostra') { iniciaFreezer(); J.freezer.push({ id: x.id, nome: `Água e solo · ${L}`, de: L, t: Date.now() }); ganha(15, 5); msg = `Amostra de ${L} guardada no freezer do laboratório!`; }
  else if (x.tipo === 'sucata') { J.mochila.metal = (J.mochila.metal || 0) + 3; J.mochila.madeira = (J.mochila.madeira || 0) + 2; ganha(10, 15); msg = 'O drone trouxe 3 de metal e 2 de madeira para as obras.'; }
  else if (x.tipo === 'resgate' && (J.sobreviventes || 12) >= capAloj()) { ganha(10, 20); msg = `Encontramos uma pessoa em ${L}, mas o alojamento está cheio (${capAloj()} vagas). Ela foi levada para outro setor. Melhore o alojamento!`; }
  else if (x.tipo === 'resgate') { J.sobreviventes = (J.sobreviventes || 12) + 1; const ks = Object.keys(J.grupo || { pesq: 1 }); const k = ks[Math.floor(Math.random() * ks.length)]; J.grupo[k] = (J.grupo[k] || 0) + 1; ganha(25, 10); msg = `Resgatamos uma pessoa em ${L}! Ela já está a caminho da plataforma.`; }
  else if (x.tipo === 'misterio') { J.pistas = (J.pistas || 0) + 1; ganha(30, 40); msg = PISTAS[(J.pistas - 1) % PISTAS.length]; }
  else { const ok = Math.random() < .4 + .12 * (J.herois || []).length; if (ok) { ganha(30, 30); msg = 'O drone atravessou a tempestade e voltou carregado!'; } else msg = 'A tempestade foi forte demais. O drone voltou vazio, mas inteiro.'; }
  x.est = 'feito'; correio('relatorios', `Drone voltou de ${L}`, msg); salvaJ(); hud(); ganhaAf('iara'); ganhaPista('iara', 1);
  return msg;
}
function abreHangar() {
  atualizaSinais();
  let ov = document.getElementById('posto'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'posto'; ov.className = 'hg';
  const H = { mapa: [170, 515, 140], d1: [575, 1235, 160], d2: [775, 1060, 135], nave: [350, 800, 210] };
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/postos/hangar.webp" alt="">${Object.entries(H).map(([k, [x, y, r]]) => `<button class="po-h" data-k="${k}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></button><div class="hg-tag" data-t="${k}" style="left:${x}px;top:${y - r * .8}px"></div>`).join('')}</div></div>
    <div class="po-top"><button class="po-volta">← Distrito</button><b>Hangar</b><span class="hg-st"></span></div>
    <div class="po-guia"><div class="av">${robo(J.cor)}</div><div class="bal"></div></div>`;
  app.appendChild(ov);
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); pim.style.transform = `translate(${Math.min(0, Math.max(w - 941 * e, w / 2 - 470 * e))}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  const bal = ov.querySelector('.bal');
  bal.innerHTML = !(J.mods || []).includes('comunicacao') ? 'Sem a <b>torre de comunicação</b> não recebemos os sinais da Terra. Os drones só buscam sucata aqui perto. <b>Toque no mapa</b>.' : (J.herois || []).includes('iara') ? 'A Iara deixou os drones prontos. <b>Toque na tela do mapa</b> para ver os sinais de hoje!' : '<b>Toque na tela do mapa</b> para ver os sinais de hoje!';
  const pinta = () => {
    atualizaSinais(); const E = expl(), indo = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto');
    ov.querySelector('.hg-st').innerHTML = `<img class="ic" src="img/ic/combustivel.webp" alt=""> ${E.comb}/${combMax()}${combFalta()} · 🛸 ${dronesLivres()}/${drones()} livres`;
    ['d1', 'd2'].forEach((k, i) => { const x = indo[i]; ov.querySelector(`[data-t=${k}]`).textContent = !x ? 'Livre' : x.est === 'pronto' ? '✅ Voltou!' : `Volta em ${fmt(x.fim - Date.now())}`; });
    ov.querySelector('[data-t=mapa]').textContent = `📡 ${E.sinais.filter(x => x.est === 'livre').length} sinais`;
    ov.querySelector('[data-t=nave]').textContent = '🔒 Nave: hangar nível 3';
  };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  ov.querySelector('.po-volta').onclick = () => { clearInterval(tm); ro.disconnect(); ov.remove(); abreSetor(); };
  ov.querySelectorAll('.po-h').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'mapa') return abreMapa();
    if (k === 'nave') { bal.innerHTML = 'A nave tripulada precisa da piloto e do <b>hangar no nível 3</b>. Por enquanto, os drones fazem o trabalho.'; return; }
    const E = expl(), indo = E.sinais.filter(x => x.est === 'indo' || x.est === 'pronto'), x = indo[k === 'd1' ? 0 : 1];
    if (!x) { bal.innerHTML = 'Este drone está livre. Escolha um sinal no <b>mapa</b> para mandá-lo.'; return; }
    if (x.est === 'pronto') { bal.innerHTML = recolhe(x); pinta(); return; }
    bal.innerHTML = `Este drone foi atender: <b>${SINAIS[x.tipo].nome}</b> em ${LUGARES[x.lug][2]}. Volta em ${fmt(x.fim - Date.now())}.`;
  });
}
function abreMapa() {
  atualizaSinais();
  let ov = document.getElementById('mapa'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'mapa';
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/setor/mapa.webp" alt=""><div class="mp-pins"></div></div></div>
    <div class="po-top"><button class="po-volta">← Voltar</button><b>Sinais de hoje</b><span class="hg-st"></span></div>
    <div class="mp-card" style="display:none"></div>`;
  app.appendChild(ov);
  if (!(J.mods || []).includes('comunicacao')) { const c = ov.querySelector('.mp-card'); c.style.display = 'block'; c.dataset.msg = '1'; c.innerHTML = `<button class="mp-x">×</button><p>📡 <b>Sem a torre de comunicação, os sinais da Terra não chegam.</b> Por enquanto os drones só conseguem buscar sucata aqui perto. Construa a torre para liberar as missões do farol!</p>`; c.querySelector('.mp-x').onclick = () => { c.style.display = 'none'; }; }
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); pim.style.transform = `translate(${(w - 941 * e) / 2}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  const card = ov.querySelector('.mp-card'); let sel = null;
  const pinta = () => {
    atualizaSinais(); const E = expl();
    ov.querySelector('.hg-st').innerHTML = `<img class="ic" src="img/ic/combustivel.webp" alt=""> ${E.comb}/${combMax()}${combFalta()} · 🛸 ${dronesLivres()}/${drones()}`;
    ov.querySelector('.mp-pins').innerHTML = E.sinais.map(x => { const [lx, ly] = LUGARES[x.lug];
      return `<button class="mp-pin ${x.est}" data-id="${x.id}" style="left:${lx}px;top:${ly}px"><i><b>${x.est === 'feito' ? '✓' : SINAIS[x.tipo].ic}</b></i>${x.est === 'indo' ? `<img class="mp-drone" src="img/setor/drone.webp" alt=""><u>${fmt(x.fim - Date.now())}</u>` : x.est === 'pronto' ? '<u>Voltou!</u>' : ''}</button>`; }).join('');
    ov.querySelectorAll('.mp-pin').forEach(b => b.onclick = () => { sel = b.dataset.id; mostra(); });
    if (sel) mostra(true);
  };
  const mostra = (soAtualiza) => {
    const x = expl().sinais.find(y => y.id === sel); if (!x) return; const S = SINAIS[x.tipo], L = LUGARES[x.lug][2];
    const acao = x.est === 'livre' ? (expl().comb <= 0 ? `<button class="btn" disabled>Sem combustível${combFalta()}</button>` : dronesLivres() <= 0 ? '<button class="btn" disabled>Os dois drones estão fora</button>' : `<button class="btn" data-a="vai">Enviar drone · ${Math.round(S.min * ((J.herois || []).includes('iara') ? .75 : 1))} min</button>`)
      : x.est === 'indo' ? `<button class="btn" data-a="acel">⏩ Acelerar · volta em ${fmt(x.fim - Date.now())}</button>` : x.est === 'pronto' ? '<button class="btn" data-a="pega">Recolher</button>' : '<button class="btn" disabled>Concluído ✓</button>';
    if (soAtualiza && card.dataset.msg) return;
    card.style.display = 'block'; card.dataset.msg = '';
    card.innerHTML = `<button class="mp-x">×</button><div class="mp-t"><i>${S.ic}</i><div><b>${S.nome}</b><span>${L}</span></div></div><p>${S.txt}</p><p class="mp-p">Recompensa: ${S.prem}</p>${acao}`;
    card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; };
    const a = card.querySelector('[data-a]');
    if (a) a.onclick = () => {
      if (a.dataset.a === 'acel') { acelerar(x, `Drone para ${L}`, () => pinta()); return; }
      if (a.dataset.a === 'vai') { if (enviaDrone(x)) { pinta(); } }
      else { const m = recolhe(x); pinta(); card.dataset.msg = '1'; card.innerHTML = `<button class="mp-x">×</button><div class="mp-t"><i>${S.ic}</i><div><b>${S.nome}</b><span>${L}</span></div></div><p>${m}</p>`; card.querySelector('.mp-x').onclick = () => { card.style.display = 'none'; sel = null; card.dataset.msg = ''; }; }
    };
  };
  pinta(); const tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); pinta(); }, 1000);
  ov.querySelector('.po-volta').onclick = () => { clearInterval(tm); ro.disconnect(); ov.remove(); };
}


