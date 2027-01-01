// ---------- menu inferior (estilo WOS) ----------
const LOJA = [
  { id: 'o2', ic: '<img class="ic" src="img/ic/oxigenio.webp" alt="">', nome: 'Cilindro de oxigênio', txt: '+25 de oxigênio', preco: 15, efeito: () => { J.nec.o2 = Math.min(100, J.nec.o2 + 25); } },
  { id: 'comida', ic: '<img class="ic" src="img/ic/comida.webp" alt="">', nome: 'Ração extra', txt: '+25 de comida', preco: 15, efeito: () => { J.nec.comida = Math.min(100, J.nec.comida + 25); } },
  { id: 'remedio', ic: '<img class="ic" src="img/ic/kitmed.webp" alt="">', nome: 'Kit de remédios', txt: '+25 de saúde', preco: 15, efeito: () => { J.nec.saude = Math.min(100, J.nec.saude + 25); } },
  { id: 'materiais', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: 'Caixa de materiais', txt: '+3 de metal e +3 de madeira para as obras', preco: 25, efeito: () => { J.mochila = J.mochila || {}; J.mochila.metal = (J.mochila.metal || 0) + 3; J.mochila.madeira = (J.mochila.madeira || 0) + 3; } },
  { id: 'acel15', ic: '⏩', nome: 'Acelerador 15 min', txt: 'Adianta 15 minutos de uma obra ou de um drone', preco: 20, efeito: () => { J.mochila = J.mochila || {}; J.mochila.acel15 = (J.mochila.acel15 || 0) + 1; } },
  { id: 'acel60', ic: '⏩', nome: 'Acelerador 1 hora', txt: 'Adianta 1 hora de uma obra ou de um drone', preco: 60, efeito: () => { J.mochila = J.mochila || {}; J.mochila.acel60 = (J.mochila.acel60 || 0) + 1; } },
  { id: 'reparo', ic: '<img class="ic" src="img/ic/caixaferr.webp" alt="">', nome: 'Kit de obra', txt: 'Usado para construir módulos novos e melhorar prédios', preco: 30, efeito: () => { J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; } }
];
const saldoHTML = () => { const M = J.mochila || {}, ac = (M.acel5 || 0) + (M.acel15 || 0) + (M.acel60 || 0);
  return `<div class="saldo"><span><img src="img/ic/moeda.webp" alt="">${J.cred}</span><span class="cr"><img src="img/ic/cristal.webp" alt="">${J.cristais || 0}</span><span><img src="img/ic/metal.webp" alt="">${M.metal || 0}</span><span><img src="img/ic/madeira.webp" alt="">${M.madeira || 0}</span><span>⏩ ${ac}</span></div>`; };
function painel(titulo, html) {
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">${titulo}</div>${['Loja', 'Mochila'].includes(titulo) ? saldoHTML() : ''}${html}<button class="btn claro">Fechar</button>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('.btn.claro').onclick = () => ov.remove();
  return ov;
}
// ---------- menu com cadeados (abre aos poucos, como no WOS) ----------
const MENU_LIB = {
  herois: [() => (J.herois || []).length >= 1, 'Chega com o primeiro herói.'],
  mochila: [() => J.fase === 'fim1', 'Abre depois do primeiro turno.'],
  loja: [() => J.fase === 'fim1' && ((J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3), 'Abre no capítulo 3.'],
  explorar: [() => (J.mods || []).includes('hangar'), 'Abre quando o hangar for construído.'],
  alianca: [() => false, 'Abre no nível 7.'],
  mundo: [() => false, 'Em breve: o mapa da estação.']
};
const NOME_MENU = { herois: 'Heróis', mochila: 'Mochila', loja: 'Loja', explorar: 'Explorar', alianca: 'Aliança', mundo: 'Mundo' };
function atualizaMenu(primeira) {
  J.menuVisto = J.menuVisto || {};
  document.querySelectorAll('#setor .s-menu button').forEach(b => { const k = b.dataset.m, L = MENU_LIB[k]; if (!L) return; const ok = L[0]();
    b.classList.toggle('trava', !ok);
    if (ok && !J.menuVisto[k]) { J.menuVisto[k] = true; salvaJ(); if (!primeira) { faixa(`✨ Novo: ${NOME_MENU[k]}!`, 0); b.classList.add('novo'); setTimeout(() => b.classList.remove('novo'), 6000); } } });
  if (J.fase === 'fim1' && !J.menuVisto.eventos) { J.menuVisto.eventos = true; salvaJ(); if (!primeira) faixa('✨ Novo: Eventos, Correio e Capítulos!', 0); }
}
// guia do tutorial: a Faísca fala num balão, a patinha aponta e a barra mostra o passo (sem caixas de diálogo)
function guiaT(fala, passo, alvo, acao) {
  const st = document.getElementById('setor'); if (!st) return;
  if (fala) { let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
    f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 5500); f.onclick = () => f.classList.remove('on'); }
  if (alvo) maozinha(alvo);
  let b = st.querySelector('.s-mis'); if (!b) { b = document.createElement('button'); b.className = 's-mis'; st.appendChild(b); }
  b.style.display = ''; b.className = 's-mis'; b.innerHTML = `<i>📜</i><span><small>Primeiros passos</small>${passo}</span>`;
  b.onclick = acao || (() => { if (alvo) maozinha(alvo); const f = st.querySelector('.s-fala'); if (f && fala) { f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 4500); } });
}
function abreMenu(m) {
  if (MENU_LIB[m] && !MENU_LIB[m][0]()) { aviso(`🔒 ${NOME_MENU[m]}: ${MENU_LIB[m][1]}`); return; }
  J.mods = J.mods || []; J.mochila = J.mochila || {};
  if (m === 'herois') return painelHerois();
  if (m === 'explorar') { if (J.mods.includes('hangar')) return abreMapa();
    const ov = painel('Explorar', `<p class="ph-txt">🔒 As expedições saem do <b>Hangar</b>. Religue o Hangar (${MOEDA} 20) para mandar drones atrás dos sinais da Terra.</p>`);
    ov.querySelector('.btn.claro').addEventListener('click', () => apontaLote('hangar')); return ov; }
  if (m === 'alianca') return painel('Aliança', `<p class="ph-txt">🔒 Libera no <b>nível 7</b>, quando o seu treinamento terminar. Ninguém faz ciência sozinho!</p>`);
  if (m === 'mundo') return painel('Mundo', `<p class="ph-txt">🔒 Em breve: o mapa do <b>Sistema 1</b>, com a base orbital, os outros setores e os planetas.</p>`);
  if (m === 'mochila') {
    iniciaFreezer();
    const cat = (J.catalogo || []).map(c => `<div class="mo-i"><i><img class="ic" src="img/ic/microscopio.webp" alt=""></i><b>${c === 'cianobacteria' ? 'Cianobactérias (grupo)' : c}</b><span>Catálogo</span></div>`).join('');
    const ovm = painel('Mochila', `<div class="mo-g"><div class="mo-i"><i><img class="ic" src="img/ic/moeda.webp" alt=""></i><b>${J.cred}</b><span>Créditos</span></div><div class="mo-i"><i><img class="ic" src="img/ic/caixaferr.webp" alt=""></i><b>${J.mochila.reparo || 0}</b><span>Kits de reparo</span></div><div class="mo-i"><i><img class="ic" src="img/ic/metal.webp" alt=""></i><b>${J.mochila.metal || 0}</b><span>Metal</span></div><div class="mo-i"><i><img class="ic" src="img/ic/madeira.webp" alt=""></i><b>${J.mochila.madeira || 0}</b><span>Madeira</span></div><div class="mo-i"><i>⏩</i><b>${(J.mochila.acel5 || 0)}·${(J.mochila.acel15 || 0)}·${(J.mochila.acel60 || 0)}</b><span>Aceleradores 5m·15m·1h</span></div>${cat}</div>`);
    const bf = document.createElement('button'); bf.className = 'btn'; bf.style.margin = '12px 0'; bf.textContent = `🧊 Freezer de amostras (${J.freezer.length})`; bf.onclick = painelFreezer;
    ovm.insertBefore(bf, ovm.querySelector('.btn.claro')); return ovm;
  }
  if (m === 'loja') {
    const ov = painel('Loja', `<button class="btn lj-cr">${CRISTAL} Loja dos Cristais</button><p class="ph-txt">Tudo aqui é comprado com créditos ganhos jogando.</p><div class="lj">${LOJA.map(it => `<div class="lj-i"><i>${it.ic}</i><div><b>${it.nome}</b><span>${it.txt}</span></div><button data-id="${it.id}">${MOEDA} ${it.preco}</button></div>`).join('')}</div>`);
    ov.querySelector('.lj-cr').onclick = () => { ov.remove(); lojaCristais(); };
    ov.querySelectorAll('.lj-i button').forEach(b => b.onclick = () => {
      const it = LOJA.find(x => x.id === b.dataset.id);
      if (J.cred < it.preco) { b.textContent = 'Sem créditos'; setTimeout(() => b.innerHTML = `${MOEDA} ${it.preco}`, 1200); return; }
      J.cred -= it.preco; it.efeito(); salvaJ(); hud(); necessidades(); ov.querySelector('.saldo').outerHTML = saldoHTML(); b.textContent = '✓ Comprado'; setTimeout(() => b.innerHTML = `${MOEDA} ${it.preco}`, 1200);
    });
    return ov;
  }
}

// ---------- Setor 7 (vista de cima) ----------
let setorCtl = null, irPosto = null;
function dialogo(quem, txt, depois, expr = 'neutra') {
  // personagem de meio corpo entrando pela lateral, como no WOS
  let d = document.getElementById('dlg-wos');
  if (!d) { d = document.createElement('div'); d.id = 'dlg-wos'; (document.getElementById('setor') || document.getElementById('zerog') || app).appendChild(d); }
  const HER = { lia: 'Lia · pesquisadora', tome: 'Dr. Tomé · médico', jaci: 'Jaci · engenheira', damiao: 'Seu Damião · agricultor', iara: 'Iara · piloto', cida: 'Cida · escuta', guarda: 'Capitã Ester · guarda' };
  const rosto = quem === 'cmd' ? `<img src="img/comandante-${expr}.webp" alt="Comandante">` : HER[quem] ? `<img src="img/heroi-${quem}.webp?v=2" alt="${HER[quem]}">` : robo(J.cor, '', expr);
  const nome = quem === 'cmd' ? 'Comandante' : HER[quem] || J.robo || 'Faísca';
  d.className = HER[quem] ? 'cmd heroi' : quem; d.innerHTML = `<div class="dw-pers">${rosto}</div><div class="dw-caixa"><div class="dw-nome">${nome}</div><div class="dw-txt"></div><div class="dw-seta">▼</div></div>`;
  d.style.display = 'block';
  const el = d.querySelector('.dw-txt'); let i = 0, fim = false;
  const tm = setInterval(() => { el.textContent = txt.slice(0, ++i); blip(quem, txt[i - 1] || ''); if (i >= txt.length) { clearInterval(tm); fim = true; } }, 14);
  d.onclick = () => { if (!fim) { clearInterval(tm); el.textContent = txt; fim = true; return; } d.style.display = 'none'; depois && depois(); };
}
// aponta para um lote; se ele ainda estiver travado pelo nível, só explica (evita mandar tocar num lote travado)
function apontaLote(id, txt) {
  const nb = id !== 'reator' && !(J.mods || []).includes(id) && typeof bloqueados === 'function' ? bloqueados()[id] : 0;
  if (nb) { aviso(`🔒 ${NOMEP[id] || id} libera quando você chegar ao nível ${nb}. Ganhe XP com turnos, obras e missões!`); maozinha(null); return false; }
  maozinha(id); if (txt) aviso(txt); return true;
}
// ---- 3 decks (aprovados pela Duda em 30/12/2026; ?decks=0 volta ao mapa de um andar)
function decksOn() { try { const q = new URLSearchParams(location.search).get('decks'); if (q === '0') localStorage.setItem('pv-decks', '0'); if (q === '1') localStorage.removeItem('pv-decks'); return localStorage.getItem('pv-decks') !== '0'; } catch (e) { return false; } }
let maoPend = null;
if (/[?&]teste/.test(location.search)) window.__pv = { maozinha: id => maozinha(id), apontaLote: (id, t) => apontaLote(id, t) };
function guiaFala(fala) { const st = document.getElementById('setor'); if (!st) return; let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
  f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 5500); f.onclick = () => f.classList.remove('on'); }
const NOME_DECK = ['Deck 0', 'Deck 1', 'Deck 2'];
function aoDeck(n) { if (maoPend && setorCtl && setorCtl.deckDe(maoPend) === n) { const id = maoPend; maoPend = null; setorCtl.alvoDeck(null); maozinha(id); } else if (maoPend) maozinha(maoPend); }
function aoElevador() { if (maoPend) { const h = document.getElementById('mao'); if (h) h.style.display = 'none'; } }
function maozinha(id) {
  if (id && setorCtl && setorCtl.temDecks && !/^E\d$/.test(id)) { const d = setorCtl.deckDe(id);
    if (d !== setorCtl.deckAt) { maoPend = id; setorCtl.alvoDeck(d); guiaFala(`Pegue o elevador 🛗 e escolha o ${NOME_DECK[d]}.`); id = 'E3'; } else { maoPend = null; setorCtl.alvoDeck(null); } }
  else if (!id) { maoPend = null; if (setorCtl && setorCtl.alvoDeck) setorCtl.alvoDeck(null); }
  let h = document.getElementById('mao'); const st = document.getElementById('setor');
  if (!h) { h = document.createElement('div'); h.id = 'mao'; st.appendChild(h); }
  h.innerHTML = pataSVG();
  if (!id) { h.style.display = 'none'; return; }
  h.style.display = 'block'; if (setorCtl && setorCtl.focar) setorCtl.focar(id);
  const atualiza = () => { if (h.style.display === 'none' || !setorCtl) return; const p = setorCtl.naTela(id); if (p) { h.style.left = p.x + 'px'; h.style.top = p.y + 'px'; } requestAnimationFrame(atualiza); };
  atualiza();
}
// ---------- relógio dos 7 anos e ondas de resgate ----------
// 1 ano do jogo = 30 dias reais (o dia do jogo dura 2 h); 7 anos ≈ uma temporada
const ANO_MS = 30 * 864e5, ONDA_INTERVALO = 3 * 864e5;
const DISTRITOS_VIZ = ['Castanheira', 'Ipê', 'Andiroba', 'Acácia', 'Araucária', 'Bétula'];
const resg = () => { if (!J.resg) { const t0 = Date.now(); J.resg = { t0, prox: t0 + 2 * 864e5, onda: 1, salvos: 0, desv: 0 }; salvaJ(); } return J.resg; };
const ondaN = o => Math.min(6, 2 + Math.floor((o - 1) / 2));
const fmtResta = ms => { if (ms <= 0) return 'agora'; const tm = Math.ceil(ms / 6e4), d = Math.floor(tm / 1440), h = Math.floor(tm % 1440 / 60), m = tm % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${m}min` : `${m}min`; };
function relogioHUD() {
  if (J.fase !== 'fim1') return '⏳ 7 anos';
  const R = resg(), resta = Math.max(0, R.t0 + 7 * ANO_MS - Date.now()), a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  return `⏳ ${a} ano${a === 1 ? '' : 's'}${me ? ` ${me} m` : ''}<small>🚀 resgate em ${fmtResta(R.prox - Date.now())}</small>`;
}
const vagasLivres = () => Math.max(0, capAloj() - (J.sobreviventes || 12));
function reqResgate() {
  const R = resg(), n = ondaN(R.onda), N = J.nec || {};
  return [
    { ok: vagasLivres() >= n, txt: `Vagas no alojamento: ${vagasLivres()}/${n}`, dica: 'Suba o alojamento ou melhore os beliches.' },
    { ok: (N.o2 || 0) >= 40, txt: `Oxigênio: ${Math.round(N.o2 || 0)}% (mínimo 40%)`, dica: 'Reator, estufa e a agrofloresta produzem oxigênio.' },
    { ok: (N.comida || 0) >= 40, txt: `Comida: ${Math.round(N.comida || 0)}% (mínimo 40%)`, dica: 'Estufa, agrofloresta produtiva e o refeitório ajudam.' }];
}
function checaResgate() {
  if (J.fase !== 'fim1') return; const R = resg(); let voltas = 0;
  while (Date.now() >= R.prox && voltas++ < 3) {
    const n = ondaN(R.onda), ok = reqResgate().every(r => r.ok), viz = DISTRITOS_VIZ[R.onda % DISTRITOS_VIZ.length];
    if (ok) { J.sobreviventes = (J.sobreviventes || 12) + n; J.grupo = J.grupo || {}; const ks = ['agr', 'med', 'eng', 'pesq']; for (let i = 0; i < n; i++) { const k = ks[(R.onda + i) % 4]; J.grupo[k] = (J.grupo[k] || 0) + 1; } R.salvos += n; ganha(20 * n, 10 * n); somConquista(true); correio('relatorios', `Onda ${R.onda}: ${n} pessoas acolhidas`, `A nave de resgate chegou e o distrito estava pronto. Bônus da Comandante pela recepção.`, { polen: 10 + 2 * n });
      if (document.getElementById('setor')) dialogo('cmd', `A nave de resgate chegou e o seu distrito estava pronto: ${n} pessoas acolhidas no distrito! Cada vaga preparada é uma vida a mais.`, null, 'orgulhosa'); }
    else { R.desv += n; correio('relatorios', `Onda ${R.onda}: grupo desviado`, `Faltaram condições (camas, oxigênio ou comida). As ${n} pessoas foram levadas para o Distrito ${viz}.`); if (document.getElementById('setor')) dialogo('cmd', `A nave de resgate chegou, mas o distrito não tinha condições de receber ninguém. As ${n} pessoas foram levadas para o Distrito ${viz}. Prepare-se melhor para a próxima.`, null, 'preocupada'); }
    R.onda++; R.prox += ONDA_INTERVALO; salvaJ();
  }
  if (document.getElementById('setor')) necessidades();
}
function painelResgate() {
  const R = resg(), n = ondaN(R.onda), req = reqResgate(), ok = req.every(r => r.ok);
  painel('Resgates da Terra', `<div style="padding:4px 14px 10px;font-size:14px;line-height:1.45">
    <p style="margin:6px 0 10px">Restam <b>${relogioHUD().split('<small>')[0].replace('⏳ ', '')}</b> antes que a Terra passe do ponto sem volta. As naves trazem mais gente a cada poucos dias.</p>
    <div style="background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px;margin-bottom:10px"><b>🚀 Onda ${R.onda}: ${n} pessoas</b><br><span style="opacity:.8">Chega em ${fmtResta(R.prox - Date.now())}</span>
    ${req.map(r => `<div style="margin-top:6px">${r.ok ? '✅' : '⚠️'} ${r.txt}${r.ok ? '' : `<br><small style="opacity:.75">${r.dica}</small>`}</div>`).join('')}
    <div style="margin-top:8px;font-weight:700;color:${ok ? '#7fe0b0' : '#ffb27a'}">${ok ? 'Tudo pronto para receber!' : 'Se não estiver pronto, o grupo vai para outro distrito.'}</div></div>
    <div style="display:flex;gap:10px"><div style="flex:1;background:rgba(63,184,168,.18);border-radius:12px;padding:8px;text-align:center"><b style="font-size:20px">${R.salvos}</b><br><small>pessoas acolhidas</small></div>
    <div style="flex:1;background:rgba(208,87,77,.16);border-radius:12px;padding:8px;text-align:center"><b style="font-size:20px">${R.desv}</b><br><small>levadas a outros distritos</small></div></div></div>`);
}
// o que os moradores comentam nos balões, conforme a situação do distrito
function falasMoradores() {
  const n = J.nec || {}, L = [], A = agroEst(), R = J.fase === 'fim1' ? resg() : null;
  if (!(J.mods || []).includes('alojamento')) return ['Tô com frio…', 'Onde a gente vai dormir?', 'Fica perto de mim, filha.', 'Alguém sabe se vai ter cama pra todo mundo?'];
  if ((n.o2 || 100) < 35) L.push('Tá ficando difícil respirar…', 'Precisamos de mais oxigênio, liderança!');
  if ((n.comida || 100) < 35) L.push('Meu estômago está roncando.', 'A comida está acabando…');
  if ((n.saude || 100) < 35) L.push('Muita gente tossindo por aqui.', 'A enfermaria está lotada.');
  if (R && R.prox - Date.now() < 864e5) L.push('A nave de resgate chega amanhã! Será que tem lugar pra todos?', 'Minha prima vem na próxima nave!');
  if (R && R.desv > 0) L.push('Uma nave inteira foi para outro distrito… que pena.');
  if (R && R.salvos > 0) L.push('Chegou gente nova! O distrito está ficando vivo.');
  if (A.B > 0) L.push('As mudas do viveiro estão lindas!');
  if (A.C > 0) L.push('Já dá pra colher banana na agrofloresta!');
  if (A.A >= 2) L.push('Vi capivaras na lagoa hoje!');
  if (!A.B && !A.C) L.push(['Essa terra lá fora ainda está tão seca…', 'Um dia essa terra vai ficar verdinha.', 'Será que o Seu Damião tem sementes sobrando?'][Math.floor(Math.random() * 3)]);
  // vida do dia a dia: várias falas curtas para a mesma frase não aparecer o tempo todo
  const DIA = ['Bom dia, liderança!', 'Dormi tão bem essa noite.', 'Alguém viu minha garrafinha?', 'Hoje tem reunião depois do jantar?', 'A Faísca passou correndo por aqui!', 'Saudade do cheiro de café…', 'Esse domo é lindo de noite.', 'Vou ajudar na obra depois do almoço.', 'Meu filho quer ser piloto de drone!', 'Tô aprendendo o nome das plantas.'];
  for (let i = 0; i < 3; i++) L.push(DIA[Math.floor(Math.random() * DIA.length)]);
  if ((J.obras || []).length) L.push('Ouviu o barulho da obra? Vem coisa boa por aí.');
  return L;
}
function necessidades() {
  const n = J.nec || (J.nec = { o2: 20, comida: 70, saude: 80 });
  const tx = taxas();
  const barra = (ic, nome, v, c) => `<div class="nb"><span>${ic}</span><div class="nb-b"><i style="width:${Math.round(v)}%;background:${v < 30 ? '#d0574d' : v < 60 ? '#e0a93a' : '#3fb8a8'}"></i></div><em class="${tx[c] < 0 ? 'neg' : ''}">${tx[c] > 0 ? '+' : ''}${tx[c].toFixed(1).replace('.0', '').replace('.', ',')}/h</em></div>`;
  const h = document.querySelector('#setor .s-hud');
  if (!h) return;
  const R = J.fase === 'fim1' ? resg() : null, resta = R ? Math.max(0, R.t0 + 7 * ANO_MS - Date.now()) : 7 * ANO_MS, a = Math.floor(resta / ANO_MS), me = Math.floor(resta % ANO_MS / (ANO_MS / 12));
  const pill = (ic, v, c) => `<span class="s-r${v < 30 ? ' mal' : v < 60 ? ' med' : ''}">${ic}<b>${Math.round(v)}%</b>${Math.abs(tx[c]) < .05 ? '' : `<em class="${tx[c] < 0 ? 'neg' : ''}">${tx[c] > 0 ? '+' : ''}${tx[c].toFixed(1).replace('.0', '').replace('.', ',')}</em>`}</span>`;
  h.innerHTML = `<div class="s-barra"><div class="s-av">${avatar(J.av, 40)}</div><div class="s-ls">
    <div class="s-l">${pill('<img class="ic" src="img/ic/oxigenio.webp" alt="Oxigênio">', n.o2, 'o2')}${pill('<img class="ic" src="img/ic/comida.webp" alt="Comida">', n.comida, 'comida')}${pill('<img class="ic" src="img/ic/kitmed.webp" alt="Saúde">', n.saude, 'saude')}<span class="s-r s-pop">👥<b>${J.sobreviventes || 12}</b></span></div>
    <div class="s-l"><span class="s-anos">⏳ <b>${a}a ${me}m</b>${R ? ` · 🚀 <b>${fmtResta(R.prox - Date.now())}</b>` : ''}</span><span class="s-hr"></span><span class="s-moe"><span data-l="cr">${CRISTAL}${J.cristais || 0}</span><span data-l="po">${POLEN}${J.polen || 0}<i>+</i></span></span></div>
  </div><button class="s-cfg" aria-label="Configurações"><img src="img/expl/configuracao.webp" alt=""></button><i id="nuvem" hidden>${(window.PVNuvem && window.PVNuvem.estado) || ''}</i></div>`;
  const rl = document.querySelector('#setor .spx-relogio'), sl = h.querySelector('.s-hr'); if (rl && sl) sl.appendChild(rl);
}
function quandoCarregar(fn, t0 = Date.now()) { setTimeout(() => { const st = document.getElementById('setor'); if (!st) return; if (st.querySelector('.spx-carrega') && Date.now() - t0 < 30000) return quandoCarregar(fn, t0); setTimeout(fn, 700); }, 400); }
function abreSetor() {
  if (document.getElementById('setor')) return;
  const ausencia = passaTempo();
  if (ausencia && ausencia.h >= 1 && J.fase === 'fim1') quandoCarregar(() => {
    const d = c => Math.round(J.nec[c] - ausencia.antes[c]), f = v => (v > 0 ? '+' : '') + v;
    aviso(`🕐 Fora por ${ausencia.h >= 47.9 ? 'mais de 2 dias' : Math.floor(ausencia.h) + ' h'} · O₂ ${f(d('o2'))}, comida ${f(d('comida'))}, saúde ${f(d('saude'))}.${ausencia.perdas ? ` Sem recursos, ${ausencia.perdas === 1 ? 'uma pessoa adoeceu e foi levada' : ausencia.perdas + ' pessoas adoeceram e foram levadas'} para a base orbital.` : ''} ${alerta() || ''}`);
  });
  const ov = document.createElement('div'); ov.id = 'setor'; ov.classList.add('carregando'); quandoCarregar(() => ov.classList.remove('carregando'));
  ov.innerHTML = `<div class="s-3d"></div><div class="s-hud"></div><nav class="s-menu">${[["explorar","foguete","Explorar"],["herois","bandeira","Heróis"],["mochila","mochila","Mochila"],["loja","moeda","Loja"],["alianca","escudo","Aliança"],["mundo","mundo2","Mundo"]].map(([k,i,n])=>`<button data-m="${k}"><i><img src="img/ic/${i}.webp?v=2" alt=""></i><span>${n}</span></button>`).join("")}</nav><button class="btn s-lab" style="display:none">Entrar ${meuPosto().no}</button>`;
  app.appendChild(ov);
  necessidades(); quandoCarregar(necessidades); setInterval(() => { if (!document.getElementById('setor')) return; if (!document.querySelector('#setor .s-hr .spx-relogio')) necessidades(); atualizaMenu(); if (J.fase === 'fim1') barraMissao(); }, 3000); atualizaMenu(true);
  ov.querySelector('.s-hud').addEventListener('click', e => { if (e.target.closest('.s-cfg')) abreConfig(); else if (e.target.closest('.s-av')) painelPerfil(); else if (e.target.closest('.s-anos') && J.fase === 'fim1') painelResgate(); else if (e.target.closest('[data-l=cr]')) lojaCristais(); else if (e.target.closest('[data-l=po]')) mercador(); });
  setTimeout(checaResgate, 2500);
  const fecha = () => { sireneDesliga(); vibraAlarme(false); maozinha(null); if (setorCtl) setorCtl.dispose(); setorCtl = null; ov.remove(); };
  const vaiLab = (kk) => {
    const ev = document.getElementById('painel-herois'); if (ev) ev.remove();
    if (J.fase === 'fim1') {
      const k = typeof kk === 'string' ? kk : (J.profissao || 'pesq'), PT = POSTO[k];
      const falta = descansaAte(k) - Date.now();
      if (falta > 0 && !turnosAt()[k]) { aviso(`😴 A equipe ${PT.no} está descansando: volta em ${Math.floor(falta / 3600000)} h ${Math.ceil(falta % 3600000 / 60000)} min.`); return; }
      turnoAuto(k); return;
    }
    fecha();
    if (J.fase === 'setor1') { J.fase = 'missao1'; J.passo = 0; salvaJ(); }
    entrada(meuPosto().mod, POSTO_MISSAO[J.profissao || 'pesq'].tit, abrePosto);
  };
  ov.querySelector('.s-lab').onclick = () => { ov.querySelector('.s-lab').style.display = 'none'; vaiLab(); };
  ov.querySelectorAll('.s-menu button').forEach(b => b.onclick = () => abreMenu(b.dataset.m));
  irPosto = vaiLab;
  if (J.fase === 'fim1') { const ev = document.createElement('button'); ev.className = 's-ev'; ev.innerHTML = '<img src="img/ic/bandeira.webp" alt=""><span>Eventos</span>'; ev.onclick = () => painelEventos(); ov.appendChild(ev); laterais(ov); pontoEventos(); setTimeout(verificaObras, 50); setTimeout(() => { kitChegada(); bolhasProd(); }, 2500); }
  const aoTocar = (id) => {
    if (id === 'intrusa') return painelCapivara();
    if (String(id).startsWith('portao-')) return pvPortao(id.slice(7));
    if (String(id).startsWith('caixa-')) return pegaCaixa(+id.slice(6));
    if (String(id).startsWith('npc-')) return npcToque(id.slice(4));
    if (id === 'escola') { painelExplorar('escola'); return; }
    if (String(id).startsWith('jardim-')) { painelJardim(id.slice(7)); return; }
    if (String(id).startsWith('heroi-')) { const k = id.slice(6); if ((J.herois || []).includes(k)) fichaHeroi(k); return; }
    if (String(id).startsWith('agro-')) { if (J.fase === 'fim1') painelAgro(id); else dialogo('robo', 'Essa terra está degradada. Depois de religar o setor, a gente começa a plantar e recuperar tudo!'); return; }
    if (J.fase === 'setor1' && J.setorPasso === 1 && id === 'reator') {
      J.setorPasso = 2; salvaJ(); maozinha(null);
      const temEng = (J.grupo && J.grupo.eng) > 0;
      if (temEng) dialogo('robo', 'Engenheiros a caminho do reator!', () => {}); else dialogo('robo', 'Você não trouxe engenheiros... eu mesmo vou tentar consertar. Pode demorar!', () => {});
      setorCtl.consertar(temEng ? 3 : 7);
      return;
    }
    const religa = (mid, seg, custo) => {
      const nk = kitsNovo(mid); if (kits() < nk) { faltaKits(nk); return; }   // prédio novo pede kits de obra (o Comando deu o estoque inicial)
      if (custo && J.cred < custo) { aviso(`Faltam créditos: a obra custa ${MOEDA} ${custo}. Faça um turno ou complete missões.`); return; }
      if (custo) { J.cred -= custo; salvaJ(); hud(); } gastaKits(nk); hud();
      maozinha(null); J.herois = J.herois || []; if (setorCtl && setorCtl.balao) setorCtl.balao(J.herois.includes('jaci') ? 'Bora construir! Me dá uns segundos.' : (J.grupo && J.grupo.eng) ? 'Engenheiros a caminho!' : 'Eu mesmo vou construir!', J.herois.includes('jaci') ? 'morador' : 'faisca', 3);
      setorCtl.religar(mid, (J.grupo && J.grupo.eng) ? seg : seg * 2, () => {
        if (!J.mods.includes(mid)) J.mods.push(mid); salvaJ(); ganha(15, 5); ganhaAf('jaci'); somConquista(); if (mid === 'hangar') setTimeout(chegadaIara, 1500);
        const d = document.getElementById('dlg-wos'); if (d) d.style.display = 'none';
        const novo = Object.keys(HEROIS).find(k => k !== 'iara' && HEROIS[k].mod === mid && !(J.herois || []).includes(k));
        const meu = meuPosto();
        if (mid === 'alojamento' && J.fase === 'setor1') { faixa('🛏️ Alojamento pronto! Todos têm onde dormir.', 0); setTimeout(() => J.painelAux ? guiaT('Agora, ar e comida: vamos à estufa!', `Construir ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}`, meu.mod) : painelAuxInicio(), 1800); return; }
        if (mid === meu.mod && J.fase === 'setor1') { J.setorPasso = 4; salvaJ(); revelaHeroi(meu.heroi, () => guiaT('Vamos ao primeiro turno?', `Fazer o primeiro turno ${meu.no}`, meu.mod, () => vaiLab())); return; }
        if (mid === 'oficina' && novo === 'jaci') { faixa('🔧 Oficina pronta! Agora dá para fabricar kits de obra.', 0); setTimeout(() => revelaHeroi('jaci', () => dialogo('jaci', 'Oficina de pé! Aqui a gente fabrica os kits de obra para todos os outros prédios. É só me chamar na oficina.', null, 'feliz')), 1200); return; }
        if (novo) { if (pistasDe(novo) >= metaPista(novo)) revelaHeroi(novo); else ganhaPista(novo, 3); return; }
      });
    };
    if (setorCtl && setorCtl.ligado && !J.mods.includes(id) && id !== 'reator') {
      const meu = meuPosto(), nb = bloqueados()[id];
      if (nb) { aviso(`🔒 Este lote libera quando você chegar ao nível ${nb}.`); return; }
      const to = travaOficina(id); if (to && J.fase === 'fim1') { aviso('🔧 ' + to); if (!(J.mods || []).includes('oficina')) setTimeout(() => guiaT('Primeiro a oficina!', 'Construir a oficina', 'oficina'), 500); return; }
      if (J.fase === 'setor1' && id === 'alojamento' && !J.mods.includes('alojamento')) { religa('alojamento', 4, 0); return; }
      if (J.fase === 'setor1' && !J.mods.includes('alojamento')) { guiaT('Primeiro o alojamento!', 'Construir o alojamento', 'alojamento'); return; }
      if (J.fase === 'setor1' && id !== meu.mod) { aviso(`Primeiro ${meu.nome === 'laboratório' ? 'o laboratório' : 'a ' + meu.nome}: é o mais urgente.`); maozinha(meu.mod); return; }
      religa(id, 3, id === meu.mod && J.fase === 'setor1' ? 0 : custoNovo()); return;
    }
    if (J.fase === 'fim1' && (J.mods.includes(id) || id === 'reator')) { painelPredio(id, MOD2K[id] ? () => vaiLab(MOD2K[id]) : id === 'hangar' ? abreHangar : null); return; }
    if (id === meuPosto().mod && J.mods.includes(id)) { vaiLab(); return; }
    if (id === 'hangar' && J.mods.includes('hangar')) { abreHangar(); return; }
    const dono = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
    if (dono && J.mods.includes(id)) { dialogo(dono, HEROIS[dono].fala); return; }
    if (J.fase !== 'setor1') {
      const nomes = { estufa: 'A estufa ainda vai ser construída. É dela que vem a comida.', enfermaria: 'A enfermaria abre no nível 2.', alojamento: 'Seu grupo descansa no alojamento.', oficina: 'Na oficina, os engenheiros consertam e constroem.', hangar: 'Do hangar saem os drones de exploração. Religue para atender os sinais da Terra!', reator: 'O reator mantém o oxigênio e as luzes do setor.', comunicacao: 'A torre de comunicação recebe os sinais da Terra para as missões do farol, e fala com os outros setores. É por ela que nascem as alianças.', escuta: 'Na Sala de Escuta, a Cida acolhe os moradores. Cuidar da cabeça também é sobreviver.', refeitorio: 'No refeitório, a comida da estufa vira refeição de verdade. E comer junto faz bem para todo mundo!' };
      if (nomes[id]) aviso(nomes[id]);
    }
  };
  const ligado = J.fase !== 'setor1' || J.setorPasso >= 3;
  J.mods = J.mods || [];
  const chegada = J.fase === 'setor1' && !J.setorPasso;
  const criaS = window.PVSetorPx && window.PIXI && !/[?&]mapa=antigo/.test(location.search) ? window.PVSetorPx.cria : window.PVSetor2D ? window.PVSetor2D.cria : (window.PV3D && window.PV3D.criaSetor);   // mapa novo (PixiJS, artes 3D pintadas); ?mapa=antigo volta ao desenho anterior
  nevUlt = '';
  if (criaS) setorCtl = criaS(ov.querySelector('.s-3d'), { grupo: J.grupo, ligado, aoTocar, aoColetar: coletaGeral, aoIntrusa: e => pvIntrusa(e), decks: decksOn(), aoDeck, aoElevador, herois: heroisMapaLista(), prosp: typeof prosp === 'function' && J.fase === 'fim1' ? prosp() : 100, modulos: J.mods, chegada, bloqueio: bloqueados(), agro: agroStr(), faisca: J.modelo, falas: falasMoradores, mob: mob(), mobRef: mobRef(),
    aoLigar: () => {
      J.setorPasso = 3; J.nec.o2 = 95; salvaJ(); necessidades(); ganha(30, 20);
      const rl = document.createElement('div'); rl.id = 'reat-liga'; rl.innerHTML = '<img src="img/setor/reator-liga.webp" alt=""><b>Reator religado!</b>';
      ov.appendChild(rl); setTimeout(() => { rl.style.opacity = 0; setTimeout(() => rl.remove(), 500); }, 2400);
      setTimeout(() => dialogo('cmd', 'Excelente! O oxigênio voltou. Mas cada módulo do setor precisa ser reconstruído, um por um. E cuide bem da sua equipe: se faltar oxigênio, comida ou saúde, você perde pessoas.', () =>
        dialogo('robo', 'Bip, bip! Energia restabelecida! Mas dormir no chão não parece confortável para humanos. Vamos construir um alojamento?', () => { maozinha('alojamento'); }), 'orgulhosa'), 2900);
    } });
  // (falha de gravidade removida em 28/12/2026: a estação é um corpo único e o giro se mantém por inércia)
  if (J.fase === 'setor1') {
    J.setorPasso = J.setorPasso || 0;
    if (J.setorPasso < 2) setTimeout(() => dialogo('cmd', 'Bem-vindo ao seu distrito. Uma tempestade solar desligou o reator, e o oxigênio está acabando.', () =>
      dialogo('cmd', 'Mande sua equipe religar o reator agora. Toque nele!', () => { J.setorPasso = 1; salvaJ(); maozinha('reator'); }, 'determinada'), 'preocupada'), chegada ? 5200 : 900);
    else if (J.setorPasso === 1) setTimeout(() => maozinha('reator'), 600);
    else if (J.setorPasso === 3 && !J.mods.includes('alojamento') && (J.caixas0 || 0) < 3) quandoCarregar(() => caixasInicio());
    else if (J.setorPasso === 3 && !J.mods.includes('alojamento')) quandoCarregar(() => { if (setorCtl && setorCtl.balao) setTimeout(() => setorCtl.balao('Ufa… que viagem! Onde a gente vai dormir?', 'morador', 3.5), 400); setTimeout(() => guiaT('Chegamos! Primeiro: camas para todo mundo.', 'Construir o alojamento', 'alojamento'), 3800); });
    else if (J.setorPasso === 3 && !J.painelAux && !J.mods.includes(meuPosto().mod)) quandoCarregar(() => painelAuxInicio());
    else if (J.setorPasso === 3) quandoCarregar(() => guiaT('Agora, ar e comida!', `Construir ${meuPosto().nome === 'laboratório' ? 'o laboratório' : 'a ' + meuPosto().nome}`, meuPosto().mod));
    else if (J.setorPasso >= 4) quandoCarregar(() => guiaT('Vamos ao primeiro turno?', `Fazer o primeiro turno ${meuPosto().no}`, meuPosto().mod, () => vaiLab()));
  }
}

// ---------- alarmes (sirene e vibração) ----------
function botaoVibra(pai) {
  if (!('vibrate' in navigator)) return;
  const b = document.createElement('button'); b.className = 'som vib';
  const at = () => { b.textContent = '📳'; b.classList.toggle('off', J.vibra === false); b.setAttribute('aria-label', J.vibra === false ? 'Ligar vibração' : 'Desligar vibração'); };
  b.onclick = (e) => { e.stopPropagation(); J.vibra = J.vibra === false; salvaJ(); at(); if (J.vibra) navigator.vibrate(120); }; at(); pai.appendChild(b);
}
const diaUTC = () => Math.floor(Date.now() / 86400000);
const diaDeFalha = () => diaUTC() % 2 === 0;
let sirene = null;
function sireneLiga() {
  if (!sfxLigado() || sirene) return;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)(); if (blipCtx.state === 'suspended') blipCtx.resume();
    const o = blipCtx.createOscillator(), o2 = blipCtx.createOscillator(), g = blipCtx.createGain(), lfo = blipCtx.createOscillator(), lg = blipCtx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 640; o2.frequency.value = 643; lfo.frequency.value = .55; lg.gain.value = 260;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.value = 0; g.gain.linearRampToValueAtTime(.13, blipCtx.currentTime + .3);
    o.connect(g); o2.connect(g); g.connect(blipCtx.destination); [o, o2, lfo].forEach(x => x.start());
    sirene = { para: () => { const t = blipCtx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .5); [o, o2, lfo].forEach(x => x.stop(t + .6)); } };
  } catch (e) {}
}
function sireneDesliga() { if (sirene) { sirene.para(); sirene = null; } }
let vibraTm = null;
function vibraAlarme(on) {
  clearInterval(vibraTm); vibraTm = null;
  if (!('vibrate' in navigator) || J.vibra === false) return;
  if (!on) { navigator.vibrate(0); return; }
  navigator.vibrate([400, 200, 400, 200, 800]); vibraTm = setInterval(() => navigator.vibrate([300, 250, 300]), 3500);
}
