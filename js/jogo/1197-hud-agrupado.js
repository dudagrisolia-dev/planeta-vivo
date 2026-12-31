// ---------- HUD agrupado (estilo WOS) + gaveta da esquerda + painéis-resumo ----------
// Todo número do topo é um botão: rotina → Resumo (Rotina | Produção), moradores → Status, força → Força, O₂ → Produção.
const HW_DIA = 2 * 3600e3;
function horaJ() { const HQ = /[?&]hora=([\d.]+)/.exec(location.search), ofs = HQ ? ((+HQ[1] / 24 * HW_DIA) - (Date.now() % HW_DIA) + HW_DIA) % HW_DIA : 0; return ((Date.now() + ofs) % HW_DIA) / HW_DIA * 24; }
const ROTINA = [
  { k: 'sono', ic: '💤', t: 'Dormir', d: 'O alojamento fica em silêncio. Uma noite inteira de sono deixa todo mundo pronto para o dia.', a: 0, b: 6 },
  { k: 'lazer', ic: '🌿', t: 'Despertar', d: 'Café passado, alongamento e uma volta pela agrofloresta.', a: 6, b: 7 },
  { k: 'comer', ic: '🍽️', t: 'Café da manhã', d: 'Quem come bem trabalha melhor.', a: 7, b: 8 },
  { k: 'trab', ic: '🛠️', t: 'Trabalho', d: 'Os turnos rendem mais. Quem não tem posto aproveita o tempo livre.', a: 8, b: 12 },
  { k: 'comer', ic: '🍽️', t: 'Almoço', d: 'O refeitório lota: hora de conversar e repor as energias.', a: 12, b: 13 },
  { k: 'trab', ic: '🛠️', t: 'Trabalho', d: 'Segunda parte do dia de trabalho.', a: 13, b: 18.5 },
  { k: 'comer', ic: '🍽️', t: 'Jantar', d: 'A última refeição do dia, com o pôr do sol no domo.', a: 18.5, b: 19.5 },
  { k: 'lazer', ic: '🎵', t: 'Convivência', d: 'Música, piquenique e conversa nas praças.', a: 19.5, b: 22 },
  { k: 'sono', ic: '💤', t: 'Dormir', d: 'Luzes baixas. Evite incomodar quem descansa.', a: 22, b: 24 }];
const ROT_IC = { sono: 'sono', comer: 'refeicao', trab: 'trabalho', lazer: 'lazer' }, hic = (n, c = '') => `<img class="hi ${c}" src="img/hud/${n}.webp" alt="">`;
const rotinaAgora = () => { const h = horaJ(); return ROTINA.find(r => h >= r.a && h < r.b) || ROTINA[0]; };
const hhmm = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + 'K' : Number(n).toLocaleString('pt-BR');

necessidades = function () {
  const n = J.nec || (J.nec = { o2: 20, comida: 70, saude: 80 }), tx = taxas();
  const h = document.querySelector('#setor .s-hud'); if (!h) return;
  const R = J.fase === 'fim1' ? resg() : null, resta = R ? Math.max(0, R.t0 + 7 * ANO_MS - Date.now()) : 7 * ANO_MS, a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  const ro = rotinaAgora(), cap = capAloj(), pop = J.sobreviventes || 12, o2 = Math.round(n.o2), cls = v => v < 30 ? ' mal' : v < 60 ? ' med' : '';
  const alerta = [['comida', 'comida', n.comida], ['saude', 'kitmed', n.saude]].filter(x => x[2] < 35).map(([c, ic, v]) => `<button class="hw-al" data-l="prod"><img src="img/ic/${ic}.webp" alt="">${c === 'comida' ? 'Comida' : 'Saúde'} ${Math.round(v)}%</button>`).join('');
  const rl = document.querySelector('#setor .spx-relogio');
  h.innerHTML = `<div class="s-barra hw"><div class="s-av">${avatar(J.av, 44)}</div><div class="hw-ls">
    <div class="hw-l1"><button class="hw-ch hw-rot" data-l="rot">${hic(ROT_IC[ro.k])}<span class="hw-rt">${ro.t}</span><span class="s-hr"></span></button><button class="hw-ch" data-l="mor">${hic('moradores')}<b class="${pop > cap ? 'neg' : ''}">${pop}/${cap}</b></button><span class="s-moe"><span data-l="cr">${CRISTAL}${J.cristais || 0}</span><span data-l="po">${POLEN}${J.polen || 0}<i>+</i></span></span></div>
    <div class="hw-l2"><button class="hw-ch hw-forca" data-l="for">${hic('forca')}<b>${kfmt(forcaDistrito())}</b></button><span class="s-anos">⏳<b>${a}a ${me}m</b>${R ? `<small>🚀 ${fmtResta(R.prox - Date.now())}</small>` : ''}</span></div>
  </div><button class="hw-o2g${cls(n.o2)}" data-l="prod" style="--p:${Math.max(0, Math.min(100, o2))}" aria-label="Oxigênio ${o2}%"><span class="hw-o2r"></span><b>${o2}<small>%</small></b><em>O₂ ${tx.o2 > 0 ? '+' : ''}${String(tx.o2).replace('.', ',')}</em></button><button class="s-cfg" aria-label="Configurações"><img src="img/expl/configuracao.webp" alt=""></button><i id="nuvem" hidden>${(window.PVNuvem && window.PVNuvem.estado) || ''}</i></div>${alerta ? `<div class="hw-als">${alerta}</div>` : ''}`;
  const sl = h.querySelector('.s-hr'); if (rl && sl) sl.appendChild(rl);
  hwGaveta(); hwIcones();
};
document.addEventListener('click', e => { const st = document.getElementById('setor'); if (!st || !st.contains(e.target)) return; const b = e.target.closest('.s-hud [data-l]'); if (!b) return;
  const l = b.dataset.l; if (l === 'rot') hwResumo('rot'); else if (l === 'prod') hwResumo('prod'); else if (l === 'mor') hwMoradores(); else if (l === 'for') hwForca(); });

// ---- painel-resumo que sobe de baixo, com abas embaixo
function hwSheet(tit, extra, corpo, abas, ativa, aoAba) {
  document.querySelectorAll('.hw-sh').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh';
  ov.innerHTML = `<div class="hw-cx"><div class="hw-top"><b>${tit}</b>${extra || ''}<button class="hw-x" aria-label="Fechar">✕</button></div><div class="hw-corpo">${corpo}</div>${abas ? `<div class="hw-abas">${abas.map(([k, t]) => `<button data-a="${k}" class="${k === ativa ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}</div>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.hw-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelectorAll('.hw-abas button').forEach(b => b.onclick = () => aoAba(b.dataset.a));
  return ov;
}
function hwResumo(aba = 'rot') {
  const h = horaJ(), ro = rotinaAgora(), n = J.nec || {}, tx = taxas(), M = J.mochila || {};
  let corpo;
  if (aba === 'rot') {
    const i0 = ROTINA.indexOf(ro), lista = ROTINA.slice(i0).concat(ROTINA.slice(0, i0)).filter((r, i, L) => !(i === L.length - 1 && r.k === 'sono' && L[0].k === 'sono' && r.a === 0));
    corpo = lista.map((r, i) => i === 0 ? `<div class="hw-ro on"><i>${hic(ROT_IC[r.k])}</i><div><b>${r.t}</b><span>${r.d}</span><div class="hw-pb"><small>${hhmm(r.a)}</small><p><s style="width:${Math.round(100 * (h - r.a) / (r.b - r.a))}%"></s></p><small>${hhmm(r.b)}</small></div></div></div>`
      : `<div class="hw-ro"><i>${hic(ROT_IC[r.k])}</i><div><b>${r.t}</b><span>${r.d}</span></div><em>${hhmm(r.a)}<br>–<br>${hhmm(r.b)}</em></div>`).join('');
  } else {
    const lin = (ic, nome, taxa, tot, falta) => `<div class="hw-pr"><img src="img/ic/${ic}.webp" alt=""><span>${nome}</span><em class="${String(taxa).startsWith('-') ? 'neg' : ''}">${taxa}</em><b class="${falta ? 'neg' : ''}">${tot}</b></div>`;
    const t = v => (v > 0 ? '+' : '') + String(v).replace('.', ',') + '/h';
    corpo = `<div class="hw-prh"><span>Recurso</span><em>Produção</em><b>Tem</b></div>
      ${lin('oxigenio', 'Oxigênio', t(tx.o2), Math.round(n.o2 || 0) + '%', n.o2 < 35)}${lin('comida', 'Comida', t(tx.comida), Math.round(n.comida || 0) + '%', n.comida < 35)}${lin('kitmed', 'Saúde', t(tx.saude), Math.round(n.saude || 0) + '%', n.saude < 35)}
      ${lin('metal', 'Metal', 'turnos e bolhas', kfmt(M.metal || 0))}${lin('madeira', 'Madeira', 'turnos e bolhas', kfmt(M.madeira || 0))}${lin('moeda', 'Créditos', 'missões e turnos', kfmt(J.cred || 0))}
      <p class="hw-nota">A produção dos prédios aparece em bolhas no mapa: toque nelas para recolher.</p>`;
  }
  hwSheet('Resumo', `<span class="hw-rel">🕐 ${hhmm(h)}</span>`, corpo, [['rot', 'Rotina'], ['prod', 'Produção']], aba, a => hwResumo(a));
}
function hwMoradores() {
  const pop = J.sobreviventes || 12, ro = rotinaAgora(), n = J.nec || {}, turnos = Object.keys(J.turnoAt || {}).length;
  const doente = (n.saude || 100) < 60 ? Math.min(pop, Math.ceil((60 - n.saude) / 12)) : 0, sono = ro.k === 'sono';
  const trab = sono ? 0 : Math.min(pop - doente, turnos * 3 + (ro.k === 'trab' ? 2 : 0)), lazer = Math.max(0, pop - doente - trab);
  const mods = [...new Set((J.mods || []).filter(m => NOMEP[m]))];
  const corpo = `<div class="hw-st"><div class="hw-sth"><b>Resumo do status</b><span>${hic('moradores')} ${pop}</span></div><div class="hw-stn">
      <div><i class="v">${hic('trabalho')}</i><small>Trabalhando</small><b>${trab}</b></div><div><i class="r">${hic('doente')}</i><small>Doentes</small><b>${doente}</b></div><div><i class="c">${hic(sono ? 'sono' : 'lazer')}</i><small>${sono ? 'Dormindo' : 'Ao lazer'}</small><b>${lazer}</b></div></div></div>
    <div class="hw-gr">${mods.map(m => { const ch = Object.keys(HEROIS).find(k => HEROIS[k].mod === m && (J.herois || []).includes(k));
      return `<button class="hw-pd" data-m="${m}"><span class="hw-pdi"><img src="${PW_ART(m, nv(m))}" alt="" onerror="this.style.visibility='hidden'">${ch ? `<img class="hw-ch2" src="img/heroi-${ch}.webp?v=2" alt="${HEROIS[ch].nome}">` : ''}</span><span class="hw-pdt"><b>${NOMEP[m]}</b><small>Nv. ${nv(m)}${ch ? ' · ' + HEROIS[ch].nome.replace(/^(Seu|Dona|Dra?\.?) /, '').split(' ')[0] : ''}</small></span></button>`; }).join('')}</div>`;
  const ov = hwSheet('Moradores', '', corpo);
  ov.querySelectorAll('.hw-pd').forEach(b => b.onclick = () => { ov.remove(); painelPredio(b.dataset.m, null); });
}
function hwForca() {
  const P = J.pred || {}, A = J.agro || {}, mods = J.mods || [];
  const fp = mods.reduce((s, m) => s + 300 + 150 * ((P[m] || 1) - 1), 0), fr = 500 * ((P.reator || 1) - 1), fm = 40 * (J.sobreviventes || 12), fa = 250 * ['A', 'B', 'C', 'D'].reduce((s, k) => s + (A[k] || 0), 0), fh = 600 * (J.herois || []).length, tot = fp + fr + fm + fa + fh || 1;
  const nota = v => { const p = v / tot; return p > .35 ? 'S' : p > .2 ? 'A' : p > .1 ? 'B' : 'C'; };
  const L = [['🏗️', 'Prédios', fp, 'pred'], ['⚛️', 'Reator', fr, 'reator'], ['👥', 'Moradores', fm, 'mor'], ['🌳', 'Agrofloresta', fa, 'agro'], ['🦸', 'Heróis', fh, 'her']];
  const corpo = `<div class="hw-fz">${hic('forca', 'g')}<div><small>Força do distrito</small><b>⚡ ${tot.toLocaleString('pt-BR')}</b></div></div>
    ${L.map(([ic, t, v, k]) => `<div class="hw-fl"><div><span>${ic} ${t}</span><p><s style="width:${Math.max(4, Math.round(100 * v / tot))}%"></s><u>${v.toLocaleString('pt-BR')}</u></p></div><em>${nota(v)}</em><button data-k="${k}">Ir</button></div>`).join('')}`;
  const ov = hwSheet('Força', '', corpo);
  ov.querySelectorAll('.hw-fl button').forEach(b => b.onclick = () => { ov.remove(); const k = b.dataset.k;
    if (k === 'reator' || k === 'pred') painelPredio('reator', null); else if (k === 'mor') hwMoradores(); else if (k === 'agro') painelAgro('B'); else painelHerois(); });
}

// ---- gaveta da esquerda (como a do WOS): atalhos do que dá para fazer agora
function hwItens(aba) {
  const L = [], M = J.mods || [];
  if (aba === 'dist') {
    for (const o of (J.obras || [])) L.push(['🔨', NOMEP[o.id] || o.id, `Obra · ${fmt(o.fim - Date.now())}`, () => painelPredio(o.id, null), 'ir']);
    for (const id of Object.keys(PROD)) { const q = prodTem(id); if (q > 0) L.push(['📦', NOMEP[id] || id, `Produção pronta: ${q}`, () => coletaProd(id), 'ok']); }
    for (const id of Object.keys(MOD2K)) if (M.includes(id) && !(J.turnoAt || {})[MOD2K[id]] && !(descansaAte(MOD2K[id]) > Date.now())) L.push(['🛠️', NOMEP[id], 'Turno disponível', () => IR.turnos(), 'ir']);
    if (M.includes('alojamento') && !mobPronta()) L.push(['🛏️', 'Alojamento', 'Mobília para montar', () => painelPredio('alojamento', null), 'ir']);
    if (M.includes('refeitorio') && !mobRefPronta()) L.push(['🍽️', 'Refeitório', 'Mobília para montar', () => painelPredio('refeitorio', null), 'ir']);
  } else if (aba === 'mata') {
    if (M.includes('hangar')) { const E = expl(), pr = E.sinais.filter(x => x.est === 'pronto').length, lv = E.sinais.filter(x => x.est === 'livre').length, fo = E.sinais.filter(x => x.est === 'indo').length;
      if (pr) L.push(['🛸', 'Drones', `${pr} voltaram com recompensa`, () => abreMapa(), 'ok']);
      if (lv) L.push(['📡', 'Sinais na mata', `Disponíveis: ${lv}`, () => abreMapa(), 'ir']);
      if (fo) L.push(['🛸', 'Drones no ar', `${fo} em missão`, () => abreMapa(), 'ir']); }
    else L.push(['🛸', 'Drones', 'Construa o hangar', () => apontaLote('hangar', 'Construa o hangar para mandar drones.'), 'ir']);
    if (M.includes('escola')) L.push(['🪖', 'Escola de Pilotos', 'Treinar pilotos', () => painelExplorar('escola'), 'ir']);
    L.push(['🦫', 'Fauna', 'Contenção de animais', () => painelExplorar('fauna'), 'ir']);
  } else {
    const D = diario(); for (const m of DIARIAS) { const v = D[m.k] || 0, pego = D.pegos.includes(m.k); if (!pego) L.push(['📋', m.t, v >= m.meta ? 'Recompensa pronta!' : `${v}/${m.meta}`, () => painelEventos('diarias'), v >= m.meta ? 'ok' : 'ir']); }
    if (typeof cxLib === 'function' && cxLib()) L.push(['💌', 'Caixa de Sugestões', 'Cartinhas dos moradores', () => painelCaixa('sos'), 'ir']);
  }
  return L;
}
function hwGaveta() {
  const st = document.getElementById('setor'); if (!st || J.fase !== 'fim1') return;
  let t = st.querySelector('.hw-gv-tab'); if (!t) { t = document.createElement('button'); t.className = 'hw-gv-tab'; t.innerHTML = '<span>▶</span>'; t.setAttribute('aria-label', 'Atalhos'); st.appendChild(t); t.onclick = () => hwAbreGaveta(); }
  const tem = ['dist', 'mata', 'dia'].some(a => hwItens(a).some(x => x[4] === 'ok')); t.classList.toggle('tem', tem);
}
function hwAbreGaveta(aba = 'dist') {
  const st = document.getElementById('setor'); st.querySelectorAll('.hw-gv').forEach(x => x.remove());
  const g = document.createElement('div'); g.className = 'hw-gv'; const L = hwItens(aba);
  g.innerHTML = `<div class="hw-gva">${[['dist', 'Distrito'], ['mata', 'Mata'], ['dia', 'Diário']].map(([k, t]) => `<button data-a="${k}" class="${k === aba ? 'on' : ''}">${t}${hwItens(k).some(x => x[4] === 'ok') ? '<em></em>' : ''}</button>`).join('')}</div>
    <div class="hw-gvl">${L.length ? L.map(([ic, t, s, , tipo], i) => `<div class="hw-gi"><i>${ic}</i><div><b>${t}</b><span class="${tipo === 'ok' ? 'ok' : ''}">${s}</span></div><button data-i="${i}" class="${tipo}">${tipo === 'ok' ? '✓' : '➜'}</button></div>`).join('') : '<p class="hw-vz">Tudo em dia por aqui ✨</p>'}</div><button class="hw-gvx">◀</button>`;
  st.appendChild(g); requestAnimationFrame(() => g.classList.add('on'));
  const fecha = () => { g.classList.remove('on'); setTimeout(() => g.remove(), 220); };
  g.querySelector('.hw-gvx').onclick = fecha;
  g.querySelectorAll('.hw-gva button').forEach(b => b.onclick = () => hwAbreGaveta(b.dataset.a));
  g.querySelectorAll('.hw-gi button').forEach(b => b.onclick = () => { const it = L[+b.dataset.i]; if (it[4] === 'ok') { it[3](); setTimeout(() => hwAbreGaveta(aba), 300); } else { fecha(); it[3](); } });
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { resumo: a => hwResumo(a), mor: () => hwMoradores(), forca: () => hwForca(), gaveta: a => hwAbreGaveta(a) }); }, 0);

// ícones novos do kit nos botões laterais (Eventos, Mercador, Correio)
function hwIcones() { const st = document.getElementById('setor'); if (!st) return;
  st.querySelectorAll('.s-ev').forEach(b => { const im = b.querySelector('img'); if (!im || im.dataset.hw) return;
    const n = b.classList.contains('s-mer') ? 'mercador' : b.classList.contains('s-cor') ? 'correio' : b.classList.contains('s-cx') ? '' : 'eventos'; if (n) { im.src = `img/hud/${n}.webp`; im.dataset.hw = 1; } }); }
// a gaveta só existe no mapa: some (e fecha) quando qualquer painel ou menu está aberto
const HW_OVS = '#predio,#painel-herois,#momento,#posto,#mapa,#ficha,#dossie,#dlg-wos,#micro,#grupo,#guia,#revela,#zerog,.hw-sh,.rv-cap,.cfg-ov,.xp-cena';
setInterval(() => { try { const st = document.getElementById('setor'); if (!st) return; const t = st.querySelector('.hw-gv-tab'), outro = [...document.querySelectorAll(HW_OVS)].some(e => e.offsetWidth > 0);
  if (t) t.style.display = outro || st.querySelector('.hw-gv') ? 'none' : '';
  if (outro) st.querySelectorAll('.hw-gv').forEach(g => g.remove()); } catch (e) { } }, 300);
