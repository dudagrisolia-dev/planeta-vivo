// ---------- missão do nível 1 ----------
const MISSAO = [
  { k: 'alcool', fala: 'Regra número 1 de todo laboratório: <b>limpe a bancada</b>. Toque no álcool 70%.' },
  { k: 'luvas', fala: 'Agora <b>calce as luvas</b>, para proteger você e a amostra.' },
  { k: 'pipeta', fala: 'Eu trouxe uma amostra de água de um lago que está secando. <b>Pegue a pipeta.</b>' },
  { k: 'ponteiras', fala: 'Toda amostra pede <b>ponteira nova</b>, senão contamina. Toque na caixa de ponteiras.' },
  { k: 'microscopio', fala: 'Perfeito! Pingue uma gota na lâmina e <b>olhe no microscópio</b>.' }
];
const guia = document.createElement('div'); guia.id = 'guia';
guia.innerHTML = `<div class="av"></div><div class="bal"></div>`;
// o balão fica sobre a gaveta, para não cobrir a bancada
const gav = document.querySelector('.gaveta'); gav.style.position = 'relative'; gav.appendChild(guia);
guia.querySelector('.bal').addEventListener('click', () => { guia.style.display = 'none'; });
function mostraGuia(html) {
  guia.querySelector('.av').innerHTML = robo(J.cor);
  guia.querySelector('.bal').innerHTML = html;
  guia.style.display = 'flex';
}
function marca() {
  document.querySelectorAll('.item').forEach(e => e.classList.remove('brilha'));
  const p = MISSAO[J.passo];
  if (J.fase === 'missao1' && p) { const e = document.querySelector(`.item[data-k="${p.k}"]`); if (e) e.classList.add('brilha'); }
}
// redesenhar a bancada apaga o brilho; refaz depois de cada desenho
const desenhaOrig = B.desenha;
B.desenha = function () { desenhaOrig(); marca(); };
function passoMissao() {
  if (typeof tiraCapa === 'function') tiraCapa();
  if (J.fase !== 'missao1') { guia.style.display = 'none'; marca(); return; }
  const p = MISSAO[J.passo];
  if (!p) return;
  B.vira(0);
  mostraGuia(p.fala); marca();
}
B.onToque = (k) => {
  if (J.fase !== 'missao1') return false;
  const p = MISSAO[J.passo];
  if (!p) return false;
  if (k !== p.k) { mostraGuia(`Esse é ${B.ITENS[k].nome.toLowerCase()}. Agora precisamos de outra coisa: ${p.fala}`); return true; }
  ganha(10, 5); B.pop(k);
  J.passo++; salvaJ();
  if (J.passo >= MISSAO.length) { microscopio(); return true; }
  passoMissao();
  return true;
};

// passagem curta ao entrar num posto que já tem ilustração
function entrada(mod, tit, depois) {
  const e = document.createElement('div'); e.id = 'entrada';
  e.innerHTML = `<img src="img/postos/${mod}.webp" alt=""><b>${tit}</b>`;
  app.appendChild(e);
  let foi = false; const vai = () => { if (foi) return; foi = true; e.style.opacity = 0; setTimeout(() => e.remove(), 600); depois && depois(); };
  e.onclick = vai; setTimeout(vai, 1100);
}
// ---------- postos da enfermaria, oficina e estufa (nível 1) ----------
const POSTO_MISSAO = {
  pesq: { tit: 'Laboratório', mod: 'laboratorio', bar: 'o2', itens: {"microscopio": [265, 800, 115, "Microscópio"], "pipeta": [560, 765, 95, "Pipetas"], "ponteiras": [435, 890, 70, "Caixa de ponteiras"], "alcool": [685, 875, 70, "Álcool 70%"], "luvas": [740, 980, 85, "Luvas"], "tubos": [835, 880, 70, "Tubos de ensaio"], "placa": [140, 965, 60, "Placa de Petri"], "caderno": [360, 985, 70, "Caderno de anotações"], "tela": [100, 645, 90, "Tela do computador"]},
    passos: [
      ['alcool', 'Regra número 1 de todo laboratório: <b>limpe a bancada</b>. Toque no álcool 70%.'],
      ['luvas', 'Agora <b>calce as luvas</b>, para proteger você e a amostra.'],
      ['pipeta', 'Eu trouxe uma amostra de água de um lago que está secando. <b>Pegue a pipeta.</b>'],
      ['ponteiras', 'Toda amostra pede <b>ponteira nova</b>, senão contamina. Toque na caixa de ponteiras.'],
      ['microscopio', 'Perfeito! Pingue uma gota na lâmina e <b>olhe no microscópio</b>.']] },
  med: { tit: 'Enfermaria', mod: 'enfermaria', bar: 'saude', itens: {"alcool": [70, 960, 65, "Álcool em gel"], "termometro": [240, 1065, 75, "Termômetro"], "kit": [360, 945, 90, "Kit de primeiros socorros"], "soro": [340, 555, 75, "Soro"], "copo": [755, 1010, 65, "Copo d'água do paciente"], "estetoscopio": [710, 1110, 80, "Estetoscópio"], "maca": [650, 785, 140, "Maca"], "monitor": [110, 625, 85, "Monitor cardíaco"]},
    passos: [
      ['alcool', 'Chegou um sobrevivente com dor de barriga e enjoo. Primeiro, <b>higienize as mãos</b> com o álcool em gel.'],
      ['termometro', 'Agora <b>meça a temperatura</b> dele com o termômetro.'],
      ['estetoscopio', 'Febre alta. <b>Escute o coração e o pulmão</b> com o estetoscópio.'],
      ['soro', 'Ele está desidratado. <b>Ligue o soro</b> para repor a água.'],
      ['copo', 'Ele contou que bebeu água do tanque do setor. <b>Pegue o copo</b> para a gente analisar essa água.']] },
  eng: { tit: 'Oficina', mod: 'oficina', bar: 'o2', itens: {"oculos": [560, 915, 85, "Óculos de proteção"], "chave": [465, 1045, 95, "Chave inglesa"], "lanterna": [810, 980, 80, "Lanterna"], "filtro": [330, 790, 110, "Filtro de água"], "caixa": [810, 745, 90, "Caixa de ferramentas"], "morsa": [585, 760, 70, "Morsa"], "fita": [130, 1030, 60, "Fita isolante"], "fenda": [85, 920, 60, "Chaves de fenda"]},
    passos: [
      ['oculos', 'O sistema de água do setor está falhando. Segurança primeiro: <b>coloque os óculos</b>.'],
      ['chave', 'O problema parece estar no filtro. <b>Pegue a chave inglesa</b> para abrir o cano.'],
      ['lanterna', 'Está escuro aí dentro. <b>Acenda a lanterna</b>.'],
      ['filtro', 'Olha isso: uma gosma verde entupindo o filtro! <b>Toque no filtro</b> para tirá-lo.'],
      ['filtro', 'Precisamos saber o que é essa gosma. <b>Raspe uma amostra</b> do filtro.']] },
  agr: { tit: 'Estufa', mod: 'estufa', bar: 'comida', itens: {"luvas": [815, 1060, 85, "Luvas"], "mudas": [465, 975, 100, "Bandeja de mudas"], "regador": [195, 915, 95, "Regador"], "tanque": [190, 690, 130, "Tanque de irrigação"], "pa": [640, 1030, 85, "Pá"], "canteiro": [800, 730, 110, "Canteiro de tomates"]},
    passos: [
      ['luvas', 'Hora de produzir comida para o setor! <b>Calce as luvas</b>.'],
      ['mudas', 'Agora <b>plante as mudas</b> de feijão no canteiro.'],
      ['regador', 'Ótimo! <b>Regue</b> as mudas.'],
      ['tanque', 'Hmm, a água saiu verde e com cheiro ruim. <b>Olhe o tanque de irrigação</b>.'],
      ['tanque', 'O tanque está tomado por uma camada verde. <b>Colete uma amostra</b> da água.']] }
};
function abrePosto(turno = false, kp) {
  const KP = kp || J.profissao || 'pesq', M1 = POSTO_MISSAO[KP]; if (!M1) return passoMissao();
  if (turno) J.passo = 0;
  let ov = document.getElementById('posto'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'posto';
  ov.innerHTML = `<div class="po-cena"><div class="po-img"><img src="img/postos/${M1.mod}.webp" alt="">${Object.entries(M1.itens).map(([k, [x, y, r]]) => `<button class="po-h" data-k="${k}" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></button>`).join('')}</div></div>
    <div class="po-top"><button class="po-volta">← Distrito</button><b>${M1.tit}</b><span>${KP === (J.profissao || 'pesq') ? '⭐ Especialidade' : 'Turno extra'}</span></div>
    <div class="po-guia"><div class="av">${robo(J.cor)}</div><div class="bal"></div></div>`;
  app.appendChild(ov);
  // a ilustração cobre a tela; os pontos de toque acompanham a escala
  const cena = ov.querySelector('.po-cena'), pim = ov.querySelector('.po-img');
  let alvoX = 470;
  const ajusta = () => { const w = cena.clientWidth, h = cena.clientHeight, e = Math.max(w / 941, h / 1672); const tx = Math.min(0, Math.max(w - 941 * e, w / 2 - alvoX * e)); pim.style.transform = `translate(${tx}px,${(h - 1672 * e) / 2}px) scale(${e})`; };
  pim.style.transition = 'transform .7s ease';
  const ro = new ResizeObserver(ajusta); ro.observe(cena); ajusta();
  J.passo = J.passo || 0;
  const bal = ov.querySelector('.bal');
  const mostra = () => {
    ov.querySelectorAll('.po-h').forEach(b => b.classList.toggle('brilha', !!M1.passos[J.passo] && b.dataset.k === M1.passos[J.passo][0]));
    if (M1.passos[J.passo]) { bal.innerHTML = (turno && J.passo === 0 ? '<b>Turno de trabalho!</b> ' : '') + M1.passos[J.passo][1]; alvoX = M1.itens[M1.passos[J.passo][0]][0]; ajusta(); }
  };
  mostra();
  ov.querySelector('.po-volta').onclick = () => { ro.disconnect(); ov.remove(); abreSetor(); };
  ov.querySelectorAll('.po-h').forEach(b => b.onclick = () => {
    const p = M1.passos[J.passo]; if (!p) return;
    if (b.dataset.k !== p[0]) { bal.innerHTML = `Isso é ${M1.itens[b.dataset.k][3].toLowerCase()}. Agora precisamos de outra coisa: ${p[1]}`; return; }
    ganha(10, 5); b.classList.remove('feito'); void b.offsetWidth; b.classList.add('feito');
    J.passo++; J.nec = J.nec || {}; J.nec[M1.bar] = Math.min(100, (J.nec[M1.bar] || 50) + 4); salvaJ();
    if (J.passo >= M1.passos.length && turno) {
      ov.querySelectorAll('.po-h').forEach(x => x.classList.remove('brilha'));
      const nb = { o2: 'oxigênio', comida: 'comida', saude: 'saúde' }[M1.bar];
      const espec = KP === (J.profissao || 'pesq'), bonus = Math.round((20 + 5 * (nv(M1.mod) - 1)) * (1 + descanso() / 100) * (espec ? 1.2 : 1)); J.nec[M1.bar] = Math.min(100, J.nec[M1.bar] + bonus); J.turnos = J.turnos || {}; J.turnos[KP] = Date.now(); if (espec) J.turnoT = Date.now(); setTimeout(() => { ganhaPista(HEROI_DO(M1.mod), espec ? 2 : 1); if ((J.mods || []).includes('escuta')) ganhaPista('cida', 1, true); if (M1.mod === 'estufa' && (J.mods || []).includes('refeitorio')) ganhaPista('bento', 1, true); }, 3000); J.mochila = J.mochila || {}; J.mochila.metal = (J.mochila.metal || 0) + 1; J.mochila.madeira = (J.mochila.madeira || 0) + 1; salvaJ(); ganha(20, Math.round(15 * (1 + descanso() / 100))); ganhaAf(meuPosto().heroi, 2); conta('turnos'); somConquista();
      bal.innerHTML = `Turno concluído! <b>+${bonus} de ${nb}</b>, 1 metal e 1 madeira para o setor. A equipe descansa 2 horas.`;
      setTimeout(() => { ro.disconnect(); ov.remove(); abreSetor(); }, 2600); return;
    }
    if (J.passo >= M1.passos.length) {
      ov.querySelectorAll('.po-h').forEach(x => x.classList.remove('brilha'));
      bal.innerHTML = ehCientista() ? 'Gire o foco do microscópio até a imagem ficar nítida!' : 'Vou usar a minha lente de aumento. Vamos ver o que tem nessa água!';
      setTimeout(() => microscopio(), 1400); return;
    }
    mostra();
  });
}

// ---------- microscópio ----------
function microscopio() {
  guia.style.display = 'none'; marca();
  let ov = document.getElementById('micro');
  if (!ov) { ov = document.createElement('div'); ov.id = 'micro'; app.appendChild(ov); }
  ov.innerHTML = `<p>Arraste o foco até a imagem ficar nítida.</p><canvas></canvas><div class="foco-cx"><span>🔍</span><input class="foco" type="range" min="0" max="100" value="8"><span>🔬</span></div><p class="dica2">&nbsp;</p>`;
  ov.style.display = 'flex';
  const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'), foco = ov.querySelector('.foco'), d2 = ov.querySelector('.dica2');
  const S = 340; cv.width = S * 2; cv.height = S * 2; ctx.scale(2, 2);
  let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const cel = Array.from({ length: 22 }, () => ({ x: rnd() * S, y: rnd() * S, a: rnd() * 6.28, l: 18 + rnd() * 26, v: .2 + rnd() * .4 }));
  const alvoFoco = 60 + Math.round(Math.random() * 20); let achou = false, vivo = true, quaseT = 0;
  function quadro() {
    if (!vivo) return;
    const f = +foco.value, borr = Math.abs(f - alvoFoco) / 7;
    ctx.fillStyle = '#e9f5d8'; ctx.fillRect(0, 0, S, S);
    ctx.filter = `blur(${borr.toFixed(1)}px)`;
    for (const c of cel) {
      c.x += Math.cos(c.a) * c.v; c.y += Math.sin(c.a) * c.v; c.a += (Math.sin(c.x * .05) * .02);
      if (c.x < -30) c.x = S + 30; if (c.x > S + 30) c.x = -30; if (c.y < -30) c.y = S + 30; if (c.y > S + 30) c.y = -30;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
      ctx.fillStyle = '#3f9a55'; ctx.strokeStyle = '#2a6e3b'; ctx.lineWidth = 1.5;
      for (let k = 0; k < c.l / 9; k++) { ctx.beginPath(); ctx.arc(k * 9 - c.l / 2, Math.sin(k * .9 + c.x * .02) * 2, 4.5, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    ctx.filter = 'none';
    if (!achou) { const dist = Math.abs(f - alvoFoco); if (dist < 11) { quaseT += 1 / 60; if (quaseT > .35) d2.textContent = 'Quase… segure aí!'; } else { quaseT = 0; d2.textContent = dist < 25 ? (f < alvoFoco ? 'Está melhorando, continue →' : '← Passou um pouco, volte') : '\u00a0'; } }
    if (!achou && Math.abs(f - alvoFoco) < 11 && quaseT > .6) { achou = true; d2.textContent = 'Nítido! Olha só quanta vida numa gota.'; ganha(20, 10); setTimeout(() => { vivo = false; ov.style.display = 'none'; descoberta(); }, 1600); }
    requestAnimationFrame(quadro);
  }
  quadro();
}

// ---------- cartão de descoberta ----------
function descoberta() {
  let ov = document.getElementById('carta');
  if (!ov) { ov = document.createElement('div'); ov.id = 'carta'; app.appendChild(ov); }
  ov.innerHTML = `<div class="card"><div class="tag">Novo registro no catálogo · nº 001</div><h2>Cianobactérias</h2><i>Filo Cyanobacteria · identificação até grupo, pela forma das células</i><canvas></canvas>
  <details><summary>Toque para saber mais</summary>Cianobactérias foram as primeiras a fazer fotossíntese liberando oxigênio, há mais de 2,4 bilhões de anos. Foram elas que encheram o ar de oxigênio e mudaram o planeta para sempre. Hoje, numa água quente e parada, podem crescer demais e formar florações tóxicas.</details>
  <button class="btn" id="cOk">Guardar no catálogo</button></div>`;
  ov.style.display = 'flex';
  const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); cv.width = 560; cv.height = 400; ctx.scale(2, 2);
  ctx.fillStyle = '#f6efc9'; ctx.fillRect(0, 0, 280, 200);
  for (let k = 0; k < 12; k++) { ctx.fillStyle = '#3f9a55'; ctx.strokeStyle = '#2a6e3b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(30 + k * 20, 100 + Math.sin(k * .8) * 18, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  ov.querySelector('#cOk').onclick = () => {
    ov.style.display = 'none';
    J.catalogo = J.catalogo || []; if (!J.catalogo.includes('cianobacteria')) J.catalogo.push('cianobacteria');
    ganha(30, 20);
    J.fase = 'fim1'; J.nivel = Math.max(J.nivel || 1, 2); iniciaFreezer(); salvaJ();
    try { B.est.nivel = Math.max(B.est.nivel || 1, 2); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {}
    { const P = document.getElementById('posto'); if (P) P.remove(); }
    if (!ehCientista()) {
      J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; salvaJ();
      J.batizado = true; conta('turnos'); salvaJ(); abreSetor(); correio('relatorios', 'Primeiro turno concluído!', 'A equipe catalogou cianobactérias na água da estufa. Um kit de reparo foi para a sua mochila.'); quandoCarregar(() => faixa('🎉 Primeiro turno concluído! O distrito está funcionando.', 0));
      return;
    }
    // equipamento novo entra sozinho na bancada
    if (!B.est.tem.includes('vortex')) { B.est.tem.push('vortex'); B.autoColoca('vortex'); B.salva(); B.desenha(); B.pop('vortex'); }
    momentoRobo(() => { mostraGuia(`<b>Alerta da estação:</b> florações de cianobactérias estão se espalhando nos lagos que esquentam. Você ganhou um <b>vórtex</b> novo, já coloquei na sua bancada. O nível 2 vem aí!`);
    guia.querySelector('.bal').onclick = () => { guia.style.display = 'none'; }; });
  };
}

// ---------- momentos curtos, espalhados pelo jogo (no lugar da entrevista) ----------
function caixaRobo(html) {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.innerHTML = `<div class="mm-card"><div class="mm-robo">${robo(J.cor)}</div><div class="mm-corpo">${html}</div></div>`;
  app.appendChild(ov); return ov;
}
// depois da primeira descoberta: uma pergunta rápida e o robô ganha nome e cor
function momentoRobo(depois) {
  if (J.batizado) return depois();
  const P = PERGUNTAS[0];
  const ov = caixaRobo(`<p>Que descoberta! Me conta uma coisa: ${P.q.toLowerCase()}</p><div class="mm-ops">${P.o.map(([r, k], i) => `<button data-i="${i}">${r}</button>`).join('')}</div>`);
  ov.querySelectorAll('.mm-ops button').forEach(b => b.onclick = () => {
    J.perfil[P.o[+b.dataset.i][1]] += 1; salvaJ();
    const corpo = ov.querySelector('.mm-corpo');
    corpo.innerHTML = `<p>Anotado! E já que somos parceiros agora… quer me dar um nome?</p><input maxlength="16" value="${J.robo || 'Faísca'}"><p class="mm-p">E qual visual combina mais comigo?</p>${escolheModelo()}<button class="btn">Pronto!</button>`;
    ligaModelos(corpo, () => { ov.querySelector('.mm-robo').innerHTML = robo(J.cor); });
    corpo.querySelector('.btn').onclick = () => {
      J.robo = (corpo.querySelector('input').value.trim() || 'Faísca').slice(0, 16); J.batizado = true; salvaJ(); hud();
      corpo.innerHTML = `<p><b>${J.robo}</b>! Adorei. Ah, e toque no seu retrato lá em cima quando quiser mudar o seu visual.</p><button class="btn">Combinado</button>`;
      corpo.querySelector('.btn').onclick = () => { ov.remove(); depois(); };
    };
  });
}
function escolheModelo() { return `<div class="mm-mods">${MODELOS.map(m => `<img src="img/faisca2/${m}-normal.webp" data-m="${m}" class="${m === formaFaisca() ? 'on' : ''}" alt="">`).join('')}</div>`; }
function ligaModelos(el, depois) { el.querySelectorAll('.mm-mods img').forEach(i => i.onclick = () => { J.modelo = i.dataset.m; salvaJ(); el.querySelectorAll('.mm-mods img').forEach(x => x.classList.toggle('on', x === i)); depois && depois(); }); }
// visual e nome do líder: tocando no retrato, a qualquer momento
function editarPerfil() {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.innerHTML = `<div class="mm-card col"><div class="mm-corpo"><p><b>Seu perfil</b></p><input maxlength="18" placeholder="Seu nome no jogo" value="${J.nome || ''}"><div class="av-ed"></div><p class="mm-p">Visual do ${J.robo || 'Faísca'}</p>${escolheModelo()}<button class="btn">Salvar</button></div></div>`;
  app.appendChild(ov); ligaModelos(ov);
  editorAvatar(ov.querySelector('.av-ed'));
  ov.querySelector('.btn').onclick = () => { J.nome = ov.querySelector('input').value.trim().slice(0, 18); salvaJ(); hud(); if (document.getElementById('setor')) necessidades(); ov.remove(); };
}
function abreConfig() {
  const ov = document.createElement('div'); ov.id = 'momento';
  ov.className = 'cfg-ov'; ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">⚙️ Configurações</div><div class="cfg-corpo"></div><button class="btn claro cfg-x">Fechar</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); const corpo = ov.querySelector('.cfg-corpo');
  const cf = document.createElement('div'); cf.className = 'pf-cfg'; cf.innerHTML = '<p class="mm-p">🎮 Jogo</p>';
  const lin = (txt, on, fn) => { const b = document.createElement('button'); b.className = 'pf-sw'; const pin = () => { b.innerHTML = `<span>${txt}</span><i class="${on() ? 'on' : ''}"></i>`; }; b.onclick = e => { e.preventDefault(); fn(); pin(); }; pin(); cf.appendChild(b); };
  lin('<img class="cfg-ic" src="img/mg/icone-musica.webp" alt="">Música', () => !M().mudo, () => { M().alternaMudo(); if (!M().mudo && J.fase === 'fim1') { M().inicia(); M().cena('calmo'); } });
  lin('<img class="cfg-ic" src="img/mg/icone-efeitos-sonoros.webp" alt="">Efeitos sonoros', () => sfxLigado(), () => alternaSfx());
  if ('vibrate' in navigator) lin('<img class="cfg-ic" src="img/mg/icone-vibracao.webp" alt="">Vibração', () => J.vibra !== false, () => { J.vibra = J.vibra === false; salvaJ(); if (J.vibra) navigator.vibrate(120); });
  // ☁️ conta: conectar um e-mail para não perder o progresso ao trocar de aparelho
  const ct = document.createElement('div'); ct.className = 'pf-conta'; corpo.appendChild(ct); corpo.appendChild(cf);
  const N = window.PVNuvem;
  const pintaConta = (modo) => {
    if (!N || !N.conta) { ct.innerHTML = ''; return; }
    const c = N.conta();
    if (!c.anonima) { ct.innerHTML = `<p class="mm-p"><img class="cfg-ic" src="img/mg/icone-conta-nuvem.webp" alt="">Sua conta</p><div class="pf-ok">✅ Conectada: <b>${c.email}</b><small>Em outro aparelho, use “Já tenho conta” com este e-mail.</small></div>`; return; }
    const entrar = modo === 'entrar';
    ct.innerHTML = `<p class="mm-p">☁️ ${entrar ? 'Entrar na minha conta' : 'Conectar sua conta'}</p>
      <small class="pf-exp">${entrar ? 'Use o e-mail que você conectou no outro aparelho. Vamos mandar um link de entrada.' : (c.pendente ? `Enviamos um link para <b>${c.pendente}</b>. Abra o e-mail neste aparelho para confirmar.` : 'Salve seu progresso com seu e-mail para jogar em qualquer aparelho. 🎁 Presente: ✦ 50 de pólen e 💎 20!')}</small>
      <div class="pf-em"><input type="email" placeholder="seu@email.com" value="${c.pendente || ''}"><button class="pf-env">${entrar ? 'Mandar link' : 'Conectar'}</button></div>
      <button class="pf-troca">${entrar ? '← Conectar este aparelho' : 'Já tenho conta'}</button>`;
    ct.querySelector('.pf-troca').onclick = e => { e.preventDefault(); pintaConta(entrar ? '' : 'entrar'); };
    if (N.provedores) N.provedores().then(l => { if (!l.length || !document.body.contains(ct)) return; const NOME = { google: 'Google', facebook: 'Facebook', apple: 'Apple' };
      const box = document.createElement('div'); box.className = 'pf-prov'; box.innerHTML = l.map(p => `<button data-p="${p}" class="pf-p-${p}"><img src="img/mg/login-${p}.svg" alt="" onerror="this.remove()">${entrar ? 'Entrar' : 'Continuar'} com ${NOME[p]}</button>`).join('') + '<small>ou com e-mail:</small>';
      ct.insertBefore(box, ct.querySelector('.pf-em'));
      box.querySelectorAll('button').forEach(b => b.onclick = async ev => { ev.preventDefault(); b.disabled = true; try { if (entrar) N.entrarProvedor(b.dataset.p); else await N.conectaProvedor(b.dataset.p); } catch (er) { b.disabled = false; aviso('Não deu: ' + er.message); } }); });
    ct.querySelector('.pf-env').onclick = async e => { e.preventDefault(); const em = ct.querySelector('input').value.trim(), b = e.target;
      if (!/^\S+@\S+\.\S+$/.test(em)) { aviso('Confira o e-mail.'); return; }
      b.disabled = true; b.textContent = '…';
      try { if (entrar) { await N.entrarEmail(em); aviso('📧 Link enviado! Abra o e-mail neste aparelho para entrar.'); } else { await N.conecta(em); aviso('📧 Enviamos um link para ' + em + '. Abra para confirmar.'); } pintaConta(modo); }
      catch (er) { aviso('Não deu: ' + er.message); b.disabled = false; b.textContent = entrar ? 'Mandar link' : 'Conectar'; } };
  };
  pintaConta();
  const rz = document.createElement('button'); rz.className = 'pf-zera'; rz.textContent = '🔄 Começar de novo';
  rz.onclick = async e => { e.preventDefault();
    if (!rz.dataset.ok) { rz.dataset.ok = 1; rz.textContent = '⚠️ Toque de novo para apagar todo o progresso'; rz.classList.add('perigo'); setTimeout(() => { if (document.body.contains(rz)) { delete rz.dataset.ok; rz.textContent = '🔄 Começar de novo'; rz.classList.remove('perigo'); } }, 5000); return; }
    rz.disabled = true; rz.textContent = 'Apagando…';
    try { if (window.PVNuvem && window.PVNuvem.zera) await window.PVNuvem.zera(); } catch (er) {}
    location.href = location.pathname + '?novo'; };
  const at = document.createElement('button'); at.className = 'pf-zera'; at.textContent = '✨ Atualizar o jogo';
  at.onclick = e => { e.preventDefault(); at.textContent = 'Atualizando…'; location.reload(); };
  cf.insertBefore(at, rz.parentNode === cf ? rz : null);
  cf.appendChild(rz);
  ov.querySelector('.cfg-x').onclick = () => ov.remove();
}
const forcaDistrito = () => { const P = J.pred || {}, A = J.agro || {}; let f = 0;
  for (const m of (J.mods || [])) f += 300 + 150 * ((P[m] || 1) - 1);
  f += 500 * ((P.reator || 1) - 1) + 40 * (J.sobreviventes || 12) + 250 * ['A', 'B', 'C', 'D'].reduce((a, k) => a + (A[k] || 0), 0) + 600 * (J.herois || []).length + (J.forcaExtra || 0);   // forcaExtra: conquistas, vitórias e pesquisas
  return f; };
function painelPerfil() {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'perf';
  (document.getElementById('setor') || app).appendChild(ov);
  const pinta = () => {
    const c = window.PVNuvem && window.PVNuvem.conta ? window.PVNuvem.conta() : { anonima: true };
    let uid = ''; try { const ss = JSON.parse(localStorage.getItem('pv-sessao')); uid = ss && ss.user && ss.user.id ? ss.user.id.replace(/-/g, '').slice(0, 8).toUpperCase() : ''; } catch (e) {}
    const nvl = J.nivel || 1, xp = J.xp || 0, pct = nvl >= NV_MAX ? 100 : Math.round((xp % 250) / 2.5), st = J.stats || {}, dias = J.novIni ? Math.floor((Date.now() - J.novIni) / 864e5) + 1 : 1;
    const F = n => n.toLocaleString('pt-BR');
    ov.innerHTML = `<div class="pf-cab"><div class="pf-av">${avatar(J.av, 96)}<em>${nvl}</em></div>
        <div class="pf-id"><b>${J.nome || 'Líder'}</b><span>Líder do distrito${uid ? ` · ID ${uid}` : ''}</span><span>${c.anonima ? '☁️ Conta não conectada' : '☁️ ' + c.email}</span>
        <div class="pf-xp"><i style="width:${pct}%"></i><small>Nível ${nvl}${nvl < NV_MAX ? ` · ${xp % 250}/250 XP` : ' · máximo'}</small></div></div></div>
      <div class="pf-forca"><span>⚡ Força do distrito</span><b>${F(forcaDistrito())}</b></div>
      <div class="pf-st">
        <div><i>👥</i><b>${J.sobreviventes || 12}</b><small>Moradores</small></div>
        <div><i>🚀</i><b>${J.resg ? J.resg.salvos : 0}</b><small>Resgatados</small></div>
        <div><i>🦸</i><b>${(J.herois || []).length}</b><small>Heróis</small></div>
        <div><i>🏗️</i><b>${st.melhorias || 0}</b><small>Melhorias</small></div>
        <div><i>🤖</i><b>${st.drones || 0}</b><small>Drones</small></div>
        <div><i>📅</i><b>${dias}</b><small>Dias no distrito</small></div>
      </div>
      <div class="pf-bts"><button data-b="ed"><i><img class="cfg-ic" src="img/mg/icone-editar-visual.webp" alt=""></i>Editar visual</button><button data-b="con"><i><img class="cfg-ic" src="img/hud/conquistas.webp" alt=""></i>Conquistas</button><button data-b="cfg"><i><img class="cfg-ic" src="img/expl/configuracao.webp" alt=""></i>Configurações</button></div>
      <button class="btn claro pf-x">Fechar</button>`;
    ov.querySelector('.pf-x').onclick = () => ov.remove();
    ov.querySelector('[data-b=ed]').onclick = () => { editarPerfil(); const t = setInterval(() => { if (!document.getElementById('momento')) { clearInterval(t); if (document.body.contains(ov)) pinta(); } }, 400); };
    ov.querySelector('[data-b=cfg]').onclick = () => { abreConfig(); const t = setInterval(() => { if (!document.getElementById('momento')) { clearInterval(t); if (document.body.contains(ov)) pinta(); } }, 400); };
    ov.querySelector('[data-b=con]').onclick = () => aviso('🏆 Conquistas chegam em breve!');
  };
  pinta();
}
