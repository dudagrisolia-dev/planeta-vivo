// Worker da simulação: era 3 (lagoa de RNA) e era 4 (células). Roda fora da tela.
importScripts('codigo.js?v=15', 'rna.js?v=15', 'celulas.js?v=15', 'ecos.js?v=15', 'clima.js?v=15', 'rapido.js?v=15');
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let S = null, running = false, speed = 3;
const PW = 48, PH = 32, PER = [0, 1, 2, 5, 12, 40];

function start(p) {
  const r = rng(p.seed);
  const tab = p.codigo === 'terra' ? Codigo.TERRA : Codigo.sortear(r, 20);
  S = { p, r, tab, fase: 'rna', t: 0, vidaT: -1, encT: -1, ev: [] };
  S.K = Clima.criar({ agua: p.agua, tect: p.opt && p.opt.tect, T0: p.T0, tn: p.tn, tc: p.tc, congelado: p.opt && p.opt.congelado, saz: p.opt && p.opt.saz, dia: p.opt && p.opt.dia }, rng(p.seed + 77));
  if (p.rapido) { S.fase = 'rap'; S.encT = 0; S.W = Rapido.criar(p, r); S.vidaT = -1; frame(); return; }
  S.L = RNA.criar({ W: PW, H: PH, r, forma: p.forma, hidro: p.hidro, mu: p.mu, gc: p.gc, hasteMin: p.hasteMin });
  postMessage({ type: 'codigo', tab, perc: Codigo.percentil(tab), percTerra: Codigo.percentil(Codigo.TERRA), modo: p.codigo });
  frame();
}
function evento(e) { S.ev.push(e); }
function climaPasso() {
  const K = S.K, W = S.W, idade = S.p.tc + S.t * 0.5;
  Clima.passo(K, idade, { vida: S.vidaT >= 0 || S.fase === 'cel' || !!(W && W.rapido && W.marcos.vida), o2: !!(W && W.marcos.o2), plantas: !!(W && W.marcos.terraP) });
  if (W) { W.clima = K; W.lzC = K.gelo ? 0.35 : 1; }
  for (const e of K.ev.splice(0)) {
    if (e === 'bolaneve') { evento({ k: 'geo:bolaneve', t: S.t, titulo: 'Terra bola de neve', texto: `A temperatura caiu tanto que o gelo avançou dos polos até o equador. O gelo reflete a luz da estrela e esfria ainda mais: o planeta inteiro congela. A vida resiste no fundo do mar e em fendas do gelo, enquanto os vulcões, devagar, enchem o ar de CO₂.${K.gelos > 1 ? '' : ' Na Terra isso aconteceu pelo menos duas vezes, há 2,4 bilhões e há 700 milhões de anos.'}`, sp: 0 }); if (W) { if (W.rapido) { if (W.eco) Eco.catastrofe(W, 'gelo', 0.7); } else Celulas.catastrofe(W, 'gelo'); } }
    else if (e === 'ferro') evento({ k: 'geo:ferro', t: S.t, titulo: 'O ferro enferruja o oceano', texto: 'Com o oxigênio chegando ao mar, o ferro que estava dissolvido na água vira ferrugem e afunda em camadas listradas no fundo. Na Terra, essas formações ferríferas são de onde vem quase todo o ferro que usamos hoje.', sp: 0 });
    else if (e === 'anoxia') { if (W) W.ultCat = { tipo: 'anoxia', t: S.t }; evento({ k: 'geo:anoxia', t: S.t, titulo: K.euxinia ? 'O oceano apodrece' : 'Os oceanos perdem o oxigênio', texto: K.euxinia ? 'O calor e o excesso de nutrientes acabam com o oxigênio do mar, e bactérias passam a soltar gás sulfídrico, venenoso, que chega até o ar. A vida marinha e até a terrestre sofrem. É uma das explicações para a maior extinção da Terra, no fim do Permiano.' : 'Com o mar quente e cheio de nutrientes, as algas crescem demais, morrem e apodrecem, gastando o oxigênio da água. Animais marinhos sufocam em grandes áreas do oceano.', sp: 0 }); }
    else if (e === 'fimanoxia') evento({ k: 'geo:fimanoxia', t: S.t, titulo: 'O oxigênio volta ao mar', texto: 'As correntes voltam a misturar o oceano e o oxigênio retorna às águas profundas.', sp: 0 });
    else if (e === 'degelo') evento({ k: 'geo:degelo', t: S.t, titulo: 'O grande degelo', texto: 'O CO₂ dos vulcões finalmente esquenta o planeta o bastante: o gelo derrete em poucos milhares de anos, e o calor que sobra dispara chuvas fortes, que lavam nutrientes para o mar. Depois de cada bola de neve, a vida costuma florescer.', sp: 0 });
    else if (e === 'junta' && W) { W.O += 600; W.gelo = Math.max(W.gelo, 40); evento({ k: 'geo:junta', t: S.t, titulo: 'Um supercontinente se forma', texto: 'O movimento das placas junta os continentes num só, como a Pangeia. A costa diminui, o interior vira deserto e espécies de continentes diferentes passam a se encontrar e competir.', sp: 0 }); }
    else if (e === 'parte' && W) { W.O += 1500; W.mutB = 150; K.riftT = 100; evento({ k: 'geo:parte', t: S.t, titulo: 'O supercontinente se parte', texto: 'Fendas abrem novos oceanos e mares rasos. Vulcões nas fendas soltam CO₂ e devolvem nutrientes ao mar, e as populações separadas pelos continentes evoluem cada uma para um lado.', sp: 0 }); }
  }
  // frio ou calor extremo matam células expostas
  if (W && W.cel.length && (K.T < -15 || K.T > 55)) { const p = K.T < -15 ? 0.002 * Math.min(10, -15 - K.T) : 0.004 * Math.min(10, K.T - 55); W.cel = W.cel.filter(() => W.r() > p); }
  if (S.t % 30 === 0) { K.hist.push([S.t, +K.T.toFixed(1), +K.C.toFixed(3), +K.M.toFixed(3), +K.O.toFixed(3), K.gelo ? 1 : 0]); if (K.hist.length > 800) K.hist = K.hist.filter((_, i) => i % 2 === 0); }
}
function sexoCheck() { const W = S.W; if (W && W.marcos && W.marcos.mito != null && !W.marcos.sexo && W.t - W.marcos.mito >= 60) { W.marcos.sexo = W.t; evento({ k: 'marco:sexo', t: S.t, titulo: 'A reprodução sexuada', texto: 'Algumas células complexas passam a fazer gametas: em vez de se dividir em duas cópias iguais, produzem células com metade do genoma, que se fundem com as de outro indivíduo. Cada filho é uma mistura nova dos pais, e a evolução acelera.', sp: 0 }); } }
function passo() {
  if (S.K) climaPasso(); if (S.t % 10 === 0) sexoCheck();
  if (S.fase === 'rap') {
    const fim = Rapido.passo(S.W); S.t = S.W.t;
    for (const e of S.W.ev.splice(0)) { e.t = S.t; if (!String(e.k).startsWith('cat:') && !String(e.k).startsWith('geo:') && e.k !== 'extincao') e.k = 'marco:' + e.k; S.ev.push(e); }
    if (fim || S.t >= S.p.maxT || (S.W.eco && S.W.estufa && !Eco.vivas(S.W).length)) S.fase = 'fim';
    return;
  }
  if (S.fase === 'rna') {
    RNA.passo(S.L); S.t++;
    // panspermia (modo hipótese): esporos chegam de fora numa rocha e pulam a era do RNA
    if (S.p.panspermia && S.vidaT < 0) { if (S.chegada == null) S.chegada = 40 + ((S.r() * 600) | 0);
      if (S.t >= S.chegada) { let g = ''; for (let i = 0; i < 260; i++) g += 'ACGU'[(S.r() * 4) | 0]; for (let k = 0; k < 5; k++) { const p = 10 + k * 50; g = g.slice(0, p) + 'AUG' + g.slice(p + 3); }
        S.vidaT = S.t; S.fase = 'cel'; S.encT = S.t; evento({ k: 'panspermia', t: S.t });
        S.W = Celulas.criar({ r: S.r, tab: S.tab, pico: S.p.pico, luz: S.p.luz, uv: S.p.uv, organico: S.p.organico, quimio: S.p.quimio, muRNA: S.p.muCel, genoma: g, opt: S.p.opt, idade0: S.p.tc + S.t * 0.5, aceptor: S.p.aceptor });
        evento({ k: 'celula', t: S.t, g }); return; } }
    if (S.t % 5 === 0) {
      const c = RNA.censo(S.L); S.top = c;
      if (S.vidaT < 0 && !S.p.panspermia && c.top && c.top.n >= 30) {
        S.vidaT = S.t; const d = RNA.dobra(c.top.seq);
        evento({ k: 'vida', t: S.t, seq: c.top.seq, haste: d ? d.haste : 0, pos: d ? d.pos : -1 });
      }
      if (S.vidaT >= 0 && (S.t - S.vidaT > 80 || (c.top && c.top.n >= 90))) {
        const g = RNA.encapsular(S.L, c.top ? c.top.id : -1);
        if (g) {
          S.fase = 'cel'; S.encT = S.t;
          S.W = Celulas.criar({ r: S.r, tab: S.tab, pico: S.p.pico, luz: S.p.luz, uv: S.p.uv, organico: S.p.organico, quimio: S.p.quimio, muRNA: S.p.muCel, genoma: g, opt: S.p.opt, idade0: S.p.tc + S.t * 0.5, aceptor: S.p.aceptor });
          evento({ k: 'celula', t: S.t, g });
        } else if (c.top == null || c.top.n === 0) { S.vidaT = -1; evento({ k: 'perdeu', t: S.t }); }
      }
    }
  } else if (S.fase === 'cel') {
    Celulas.passo(S.W); S.t++;
    { const W = S.W; // era dos ecossistemas: começa com a primeira vida multicelular complexa
      if ((W.marcos.mito || W.marcos.multi) && (!W.eco || S.t % 100 === 0)) { const sem = [...W.sp.values()].filter(s => s.mito && s.n >= 2).sort((a, b) => b.n - a.n).slice(0, 6); if (sem.length) { const novo = !W.eco; Eco.iniciar(W, sem); if (novo) evento({ k: 'eco', t: S.t }); } }
      if (W.eco) { Eco.passo(W); W.ecoN = Eco.vivas(W).filter(s => s.N >= 0.05).length; } }
    while (S.W.ev.length) { const e = S.W.ev.shift(); e.t = S.t; if (e.k === 'mito' && e.sp && S.W.sp.get(e.sp)) { const novo = !S.W.eco; Eco.iniciar(S.W, [S.W.sp.get(e.sp)]); if (novo) evento({ k: 'eco', t: S.t }); } if (!e.k.startsWith('cat:') && !e.k.startsWith('geo:') && e.k !== 'extincao') e.k = 'marco:' + e.k; if (e.sp) e.spInfo = spInfo(spGet(e.sp)); evento(e); }
    if (S.seg && S.t % 20 === 0) seguir();
    if (S.W.eco && S.t % 300 === 150 && (S.natN || 0) < 8) natureza();
    if (S.p.historia && !S.seg && !S.segFeito && S.W && S.W.sp.size) { S.segFeito = true; iniciarSeg([...S.W.sp.keys()][0]); }
    if (!S.W.cel.length && S.fase !== 'fim') { S.fase = 'fim'; evento({ k: 'extinta', t: S.t }); }
  }
}
// ---------- seguir uma linhagem no documentário ----------
function spGet(id) { return S.W.sp.get(id) || (S.W.eco && S.W.eco.sp.get(id)); }
function todas() { return S.W.eco ? [...S.W.sp.values(), ...S.W.eco.sp.values()] : [...S.W.sp.values()]; }
const nOf = s => s.eco ? (s.N > 0.05 ? Math.max(3, Math.round(s.N * 10)) : 0) : s.n;
function linhagem(raiz) { const lin = new Set([raiz]); for (const s of todas()) { let p = s, k = 0; while (p && p.pai && k++ < 400) { if (lin.has(p.pai)) { lin.add(s.id); break; } p = spGet(p.pai); } } return lin; }
const TRACOS = s => s.eco ? { multi: true, mito: true, cloro: s.prod, terra: s.hab >= 1, ar: s.hab === 2, intel: s.cer >= 0.7, animal: !s.prod && s.loc >= 0.4, tec: !!s.tec } : ({ multi: s.colMax >= 6, mito: s.mito, cloro: s.cloro, terra: !!s.terrestre, ar: !!s.nuvem, intel: !!s.intel, animal: s.mito && s.colMax >= 6 && (s.f.preda >= 0.3 || s.f.mov >= 0.3), tec: false });
// ---------- a história de uma linhagem ----------
// O protagonista é sempre o ramo mais "avançado" da linhagem (célula → corpo → animal → terra → mãos → cérebro → ferramentas),
// e só muda quando um descendente dá um passo a mais. Cada capítulo é um indivíduo novo, gerações depois.
const NOMES = ['Kira', 'Tami', 'Lumi', 'Odo', 'Zaya', 'Nilo', 'Bia', 'Ravi', 'Iara', 'Teo', 'Mali', 'Juno', 'Cora', 'Davi', 'Nina', 'Ayla', 'Rui', 'Lia', 'Caio', 'Maia', 'Tupã', 'Jaci'];
const nivel = s => s.eco ? (s.fungo ? 0 : s.tec ? 7 : !s.prod && s.cer >= 0.7 ? 6 : s.plano === 'bipede' ? 5 : s.multi && !s.prod && s.hab >= 1 ? 4 : s.multi && !s.prod && s.loc >= 0.4 ? 3 : s.multi ? 2 : 1) : s.colMax >= 6 ? 2 : s.mito ? 1 : 0;
const PASSO = { 1: s => [`${s.nome}: uma célula complexa`, `Na linhagem que você segue, ${s.nome} engoliu outra célula, que virou uma mitocôndria. Agora tem muito mais energia.`], 2: s => [`${s.nome} ganha um corpo`, `Os descendentes não se separam mais depois de dividir: ${s.nome} vive com as células grudadas, num corpo só.`], 3: s => [`${s.nome} vira um animal`, `${s.nome} tem músculos e nervos: agora nada atrás de comida.`], 4: s => [`${s.nome} sai da água`, `Um ramo da linhagem, ${s.nome}, sobe para a terra firme.`], 5: s => [`${s.nome} fica de pé`, `${s.nome} anda sobre duas pernas e usa as mãos para pegar e carregar coisas.`], 6: s => [`${s.nome} desenvolve um cérebro grande`, `A linhagem chega a ${s.nome}, com um cérebro grande para o tamanho do corpo e uma vida social complexa.`], 7: s => [`${s.nome} usa ferramentas`, `A linhagem que você seguiu desde o começo chegou lá: ${s.nome} lasca pedras e controla o fogo.`] };
function iniciarSeg(id) { S.seg = { raiz: id, id, cap: 0, ult: S.t }; S.segLin = linhagem(id); const s = spGet(id); evento({ k: 'seg', t: S.t, titulo: `Seguindo ${s.nome}`, texto: `A partir de agora o documentário acompanha ${s.nome}, ${spInfo(s).tipo}, e o ramo mais avançado dos seus descendentes.`, sp: s.id, spInfo: spInfo(s) }); capitulo(); }
function capitulo() {
  const g = S.seg, W = S.W, r = W.r, h = spGet(g.id); if (!h || nOf(h) === 0) return;
  const info = spInfo(h); g.ult = S.t; g.cap++;
  const nome = NOMES[(r() * NOMES.length) | 0], ant = g.heroi; g.heroi = nome;
  const V = W.eco && h.eco ? Eco.vivas(W).filter(s => s.N > 0.1 && s.hab === h.hab && s.multi && !s.prod) : [];
  const pred = h.eco && h.multi ? V.filter(s => s.carn > 0.55 && s.tam > h.tam + 0.3).sort((a, b) => b.N - a.N)[0] : null;
  const presa = h.eco && h.multi && h.carn > 0.45 ? V.filter(s => s.tam < h.tam - 0.3 && s.loc > 0.2).sort((a, b) => b.N - a.N)[0] : null;
  const temCorpo = !!(info && info.corpo && info.corpo.forma === 'animal');
  const ops = !temCorpo ? ['micro'] : ['passeio', 'filhotes']; if (temCorpo && presa) ops.push('caca', 'caca'); if (temCorpo && pred) ops.push('fuga', 'fuga'); if (temCorpo && h.soc > 0.5) ops.push('bando');
  const acao = ops[(r() * ops.length) | 0], outro = acao === 'caca' ? presa : acao === 'fuga' ? pred : null;
  const quem = `${nome}, da espécie ${h.nome}`, meio = h.eco && h.hab >= 1 ? 'correr' : 'nadar';
  const abre = g.cap === 1 ? `Conheça ${nome}` : `Capítulo ${g.cap}: ${nome}`;
  const ger = g.cap === 1 ? '' : `Muitas gerações depois de ${ant}, `;
  const tx = { micro: `${ger}${quem}: ${info.tipo}. Ela se divide em duas, e cada filha leva uma cópia do genoma, com um ou outro erro. Os erros que ajudam passam adiante.`,
    passeio: `${ger}${quem}: ${info.tipo}. Um dia comum: procurar comida, evitar perigos e sobreviver até amanhã.`,
    caca: `${ger}${quem} sai para caçar. O alvo de hoje: ${outro && outro.nome}, ${outro && Eco.tipoDe(outro)}.`,
    fuga: `${ger}${quem} se alimenta distraído até que surge ${outro && outro.nome}, ${outro && Eco.tipoDe(outro)}. Agora é ${meio} pela vida.`,
    bando: `${ger}${quem} nunca anda sozinho: o grupo se move junto, e juntos eles se protegem e encontram comida.`,
    filhotes: `${ger}${quem} cuida dos filhotes. Se eles sobreviverem, a linhagem continua.` }[acao];
  evento({ k: 'seg', t: S.t, titulo: abre, texto: tx, sp: h.id, spInfo: info, acao: acao === 'micro' ? null : acao, outroInfo: outro ? spInfo(outro) : null, heroi: nome });
}
// cenas da natureza para o documentário: caçadas e brigas entre espécies reais do ecossistema
function natureza() {
  const W = S.W, r = W.r, V = Eco.vivas(W).filter(s => s.N > 0.2 && s.multi && !s.prod && !s.fungo && s.loc >= 0.3);
  if (V.length < 2) return;
  const preds = V.filter(s => s.carn > 0.55).sort((a, b) => b.tam - a.tam);
  const ops = [];
  for (const p of preds.slice(0, 4)) { const presa = V.filter(q => q.hab === p.hab && q.tam < p.tam - 0.3 && q.tam > p.tam - 2.5).sort((a, b) => b.N - a.N)[0]; if (presa) ops.push(['caca', p, presa]); }
  const terr = preds.filter(s => s.hab === 1 && s.tam > 0.5), mar = preds.filter(s => s.hab === 0 && s.tam > 0.5);
  if (terr.length && mar.length) ops.push(['luta', terr[0], mar[0]]);
  if (preds.length >= 2 && preds[0].hab === preds[1].hab && Math.abs(preds[0].tam - preds[1].tam) < 1) ops.push(['luta', preds[0], preds[1]]);
  if (!ops.length) return;
  const [acao, a, b] = ops[(r() * ops.length) | 0]; S.natN = (S.natN || 0) + 1;
  const tit = acao === 'caca' ? `A caçada de ${a.nome}` : a.hab !== b.hab ? 'Duelo na beira do rio' : 'Dois predadores, uma presa';
  const tx = acao === 'caca' ? `${a.nome}, ${Eco.tipoDe(a)}, persegue ${b.nome}, ${Eco.tipoDe(b)}. Na maior parte das vezes, a presa escapa. Basta uma vez para o caçador sobreviver mais um dia.`
    : a.hab !== b.hab ? `${a.nome} vem beber água. Na margem, ${b.nome} espera parado, quase invisível. Quando os dois predadores se encontram, ninguém recua.`
    : `${a.nome} e ${b.nome} disputam o mesmo território. A briga é rápida e violenta: quem perde vai caçar em outro lugar.`;
  evento({ k: 'nat', t: S.t, titulo: tit, texto: tx, sp: a.id, spInfo: spInfo(a), acao, outroInfo: spInfo(b) });
}
function seguir() {
  const g = S.seg, W = S.W;
  S.segLin = linhagem(g.raiz);
  const melhor = ids => [...ids].map(spGet).filter(s => s && nOf(s) > 0).sort((a, b) => nivel(b) - nivel(a) || nOf(b) - nOf(a))[0];
  const atual = spGet(g.id), na = atual && nOf(atual) > 0 ? nivel(atual) : -1;
  // só descendentes diretos do protagonista atual podem assumir (uma linha de descendência, sem pular para primos)
  let best = melhor(linhagem(g.id)), parente = false;
  if (!best) { let a = atual, k = 0; while (a && a.pai && k++ < 500 && !best) { a = spGet(a.pai); if (a) { best = melhor(linhagem(a.id)); parente = true; } } }
  if (!best) { evento({ k: 'seg', t: S.t, titulo: 'A linhagem chegou ao fim', texto: `Nenhum descendente de ${spGet(g.raiz).nome} sobreviveu. A linhagem que você seguia foi extinta.`, sp: 0 }); S.seg = null; return; }
  if (best.id !== g.id && (na < 0 || nivel(best) > na)) {
    const lv = nivel(best); g.id = best.id;
    if (PASSO[lv] && lv > (g.maxNivel || 0)) { const [t, x] = PASSO[lv](best); evento({ k: 'seg', passo: true, t: S.t, titulo: t, texto: x, sp: best.id, spInfo: spInfo(best) }); capitulo(); }
    else if (na < 0) evento({ k: 'seg', t: S.t, titulo: `A linhagem continua em ${best.nome}`, texto: `${atual ? atual.nome : 'A espécie seguida'} desapareceu, mas ${parente ? 'um ramo parente' : 'um descendente'} continua: ${best.nome}, ${spInfo(best).tipo}.`, sp: best.id, spInfo: spInfo(best) });
    g.maxNivel = Math.max(g.maxNivel || 0, lv);
  } else if (S.t - g.ult >= (na < 2 ? 1400 : 500) && g.cap < 14) capitulo();
}
// a árvore da espécie mais avançada, de volta até a primeira célula (para o documentário da linhagem)
// perfil da espécie que chegou mais longe: nicho, presa, predador e quantas extinções a linhagem atravessou
function perfilDe(s, lista) {
  if (!s) return null; const W = S.W, nic = s.eco ? Eco.nicho(W, s) : nichoCel(s), por = nome => todas().find(q => q.nome === nome);
  const pm = (lista || []).find(a => a.info && a.info.corpo && a.info.corpo.forma === 'animal'), t0 = pm ? pm.t - S.encT : s.nasc;
  const ext = (W.ext || []).filter(x => x.t >= t0), grandes = ext.filter(x => x.massa).length;
  const presa = nic.come && nic.come[0] ? por(nic.come.find(c => !/alga|planta|produtor/.test(c.tipo || '')) ? nic.come.find(c => !/alga|planta|produtor/.test(c.tipo || '')).nome : nic.come[0].nome) : null, pred = nic.predadores && nic.predadores[0] ? por(nic.predadores[0].nome) : null;
  return { nome: s.nome, tipo: s.eco ? Eco.tipoDe(s) : '', info: spInfo(s), nicho: nic, presa: presa ? spInfo(presa) : null, presaTipo: presa && presa.eco ? Eco.tipoDe(presa) : '', pred: pred ? spInfo(pred) : null, predTipo: pred && pred.eco ? Eco.tipoDe(pred) : '', ext: ext.length, grandes, vivo: nOf(s) > 0, idadeLin: (S.t - (lista && lista[0] ? lista[0].t : 0)) };
}
function ancestrais(id) {
  const W = S.W; let alvo = id ? spGet(id) : null;
  if (!alvo) { const viva = s => nOf(s) > 0 && (!s.eco || !s.fim), sc = s => nivel(s) + (s.eco && !s.prod && !s.fungo ? 2.5 * (s.cer || 0) : 0) + (viva(s) ? 0.6 : 0); const eco = todas().filter(s => s.eco && s.multi); alvo = (eco.length ? eco : todas().filter(viva)).sort((a, b) => sc(b) - sc(a) || nOf(b) - nOf(a))[0]; }
  if (!alvo) return [];
  S.ultAlvo = alvo;
  const cad = []; let s = alvo, k = 0; while (s && k++ < 3000) { cad.push(s); s = s.pai ? spGet(s.pai) : null; }
  cad.reverse();
  const E = W.eco ? [...W.eco.sp.values()] : [];
  return cad.map(s => { const inf = spInfo(s); let outro = null, acao = null;
    if (s.eco && s.multi && !s.prod && inf.corpo && inf.corpo.forma === 'animal') { const viva = q => q.nasc <= s.nasc + 200 && (!q.fim || q.fim >= s.nasc) && q.hab === s.hab && q.multi && !q.prod && q.id !== s.id;
      const pred = E.filter(q => viva(q) && q.carn > 0.55 && q.tam > s.tam + 0.3)[0], presa = s.carn > 0.45 ? E.filter(q => viva(q) && q.tam < s.tam - 0.3 && q.loc > 0.2)[0] : null;
      const ops = ['passeio', 'filhotes']; if (presa) ops.push('caca', 'caca'); if (pred) ops.push('fuga'); if (s.soc > 0.5) ops.push('bando'); acao = ops[(W.r() * ops.length) | 0]; outro = acao === 'caca' ? presa : acao === 'fuga' ? pred : null; }
    return { info: inf, nivel: nivel(s), t: s.nasc + S.encT, acao, outro: outro ? spInfo(outro) : null, outroTipo: outro ? Eco.tipoDe(outro) : '', vivo: nOf(s) > 0 }; });
}
function nichoCel(s) { const f = s.f; return { hab: s.terrestre ? 'em terra firme úmida' : s.nuvem ? 'nas gotículas das nuvens' : f.quimio >= 0.3 ? 'perto das fontes hidrotermais do fundo do mar' : f.foto >= 0.3 ? 'perto da superfície, onde chega luz' : 'na água', papel: f.foto >= 0.3 ? 'produtor: faz o próprio alimento com luz' : f.quimio >= 0.3 ? 'produtor: tira energia da química das rochas' : f.preda >= 0.3 ? 'predador de outras células' : 'decompositor: vive da matéria orgânica dissolvida', massa: 'microscópica', pop: s.n + ' células', tend: '', come: [], predadores: [], rivais: [], traços: null }; }
function corpo(s) {
  const gs = Codigo.genes(S.tab, s.g), vist = new Set(); let dup = 0;
  for (const x of gs) { const k = x.prot.slice(0, 6); if (vist.has(k)) dup++; else vist.add(k); }
  const f = s.f, forma = f.foto >= 0.3 && f.mov < 0.3 ? 'planta' : (f.preda >= 0.3 || f.mov >= 0.3) ? 'animal' : f.preda >= 0.15 ? 'aguaviva' : 'esponja';
  return { plano: forma !== 'animal' ? null : s.terrestre ? (s.colMax >= 20 ? 'tetrapode' : 'inseto') : f.mov >= 0.3 && s.colMax >= 12 ? 'peixe' : 'artropode', forma, seg: Math.min(7, 1 + dup + (gs.length > 4 ? 1 : 0)), olhos: f.foto >= 0.12 && f.mov >= 0.25 && S.p.luz >= 0.1, som: S.p.luz < 0.1 && f.mov >= 0.2, bilateral: f.mov >= 0.3, tam: Math.min(1, s.colMax / 40), terrestre: !!s.terrestre, nuvem: !!s.nuvem, tecidos: s.mito ? [['foto', 'fotossintetizante'], ['quimio', 'quimiossintetizante'], ['preda', 'digestivo'], ['mov', 'muscular'], ['memb', 'pele protetora']].filter(t => f[t[0]] >= 0.25).map(t => t[1]).concat(s.intel ? ['nervoso (cérebro)'] : []) : [], intel: !!s.intel };
}
function spInfo(s) { if (s && s.eco) return ecoInfo(s); return s && { tax: s.dom ? { dom: s.dom, gen: s.gen } : null, seg: !!(S.seg && S.segLin && S.segLin.has(s.id)), corpo: s.colMax >= 6 ? corpo(s) : null, id: s.id, nome: s.nome, tipo: s.tipo, nasc: s.nasc + S.encT, n: s.n, pico: s.pico, fim: s.fim ? s.fim + S.encT : 0, dna: s.dna, mito: s.mito, cloro: s.cloro, v: s.v, lc: s.f.lc, larg: s.f.larg, ef: s.f.ef, colMax: s.colMax, pai: s.pai, glen: s.g.length }; }
function ecoInfo(s) { return { tax: s.tax ? { dom: s.tax.dom, reino: s.tax.reino, filo: s.tax.filo, classe: s.tax.classe, ordem: s.tax.ordem, fam: s.tax.fam, gen: s.tax.gen, ep: s.tax.ep } : null, eco: true, seg: !!(S.seg && S.segLin && S.segLin.has(s.id)), corpo: Eco.corpo(s, S.p.luz), id: s.id, nome: s.nome, tipo: Eco.tipoDe(s), nasc: s.nasc + S.encT, n: s.N > 0.05 ? Math.max(1, Math.round(s.N * 10)) : 0, popTxt: Eco.popTxt(s), massa: Eco.massa(s.tam), pico: s.pico, fim: s.fim ? s.fim + S.encT : 0, dna: s.dna, mito: true, cloro: s.prod, v: [s.prod ? 0.8 : 0, 0, s.carn, s.loc, 1, 0.5], tr: s.prod || s.fungo || !s.multi ? { cer: 0, soc: 0, man: 0 } : { cer: s.cer, soc: s.soc, man: s.man }, lc: s.lc, larg: s.larg, ef: s.ef, colMax: s.multi ? 64 : 1, pai: s.pai, glen: s.g.length, origem: s.origem }; }
function climaInfo() { const K = S.K; return K ? { T: K.T, C: K.C, M: K.M, O: K.O, gelo: K.gelo, chuva: K.chuva, Tb: K.Tb.map(v => +v.toFixed(1)), Pb: K.Pb.map(v => +v.toFixed(2)), Pf: K.Pf, prod: K.prodMar, anox: K.anoxT > 0, eux: !!K.euxinia, placas: K.placas.map(p => [p.lon, p.lat, p.r]) } : null; }
function frame() {
  const m = { type: 'frame', fase: S.fase, t: S.t, ev: S.ev.splice(0), clima: climaInfo() };
  if (S.fase !== 'cel' && S.K && (!S.lastCH || S.t - S.lastCH >= 30)) { S.lastCH = S.t; m.chist = S.K.hist; }
  if (S.fase === 'rap' || (S.fase === 'fim' && S.W && S.W.rapido)) { postMessage(m); return; }
  if (S.fase === 'rna') {
    const L = S.L, n = L.n, a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const f = L.fita[i]; a[i] = !f ? -2 : L.ativa[i] ? (L.lin[i] * 47) % 360 : L.lin[i] > 0 ? 1000 + (L.lin[i] * 47) % 360 : -1 - Math.min(f.length, 40) / 100; }
    m.grid = a; m.W = PW; m.H = PH; const c = S.top || RNA.censo(L); m.ativas = c.ativas; m.top = c.top ? { n: c.top.n, seq: c.top.seq } : null;
    postMessage(m, [a.buffer]); return;
  }
  if (S.fase === 'cel' || S.fase === 'fim') {
    const W = S.W, N = W.cel.length, F = new Float32Array(N * 16);
    for (let i = 0; i < N; i++) { const c = W.cel[i], f = c.f, o = i * 16; F[o] = c.x; F[o + 1] = c.y; F[o + 2] = f.tam; F[o + 3] = f.foto; F[o + 4] = f.quimio; F[o + 5] = f.preda; F[o + 6] = f.mov; F[o + 7] = f.ades; F[o + 8] = f.memb; F[o + 9] = f.lc; F[o + 10] = f.larg; F[o + 11] = c.sp; F[o + 12] = c.col; F[o + 13] = c.dna ? 1 : 0; F[o + 14] = c.mito ? 1 : 0; F[o + 15] = c.cloro ? 1 : 0; }
    m.cel = F; m.pop = N; m.O = W.O;
    let fo = 0; for (const c of W.cel) fo += c.f.foto * c.f.ef; m.foto = fo / Math.max(1, N); m.vents = W.vents.map(v => v.x);
    const vivas = [...W.sp.values()].filter(s => s.n > 0);
    m.fungos = W.eco ? W.eco.fungos || 0 : 0; m.rede = W.eco ? W.eco.rede || 0 : 0;
    m.nsp = vivas.length + (W.ecoN || 0); m.ntot = W.sp.size + (W.eco ? W.eco.sp.size : 0);
    // galeria: vivas mais numerosas + extintas que foram importantes
    const ev = W.eco ? Eco.vivas(W).filter(s => s.N >= 0.05).sort((a, b) => (b.cer + (b.prod ? 0 : 0.3) + Math.min(1, b.N / 5) * 0.3) - (a.cer + (a.prod ? 0 : 0.3) + Math.min(1, a.N / 5) * 0.3)).slice(0, 9) : [];
    const ex = W.eco ? [...W.eco.sp.values()].filter(s => s.N <= 0.05 && s.pico >= 3).sort((a, b) => b.pico - a.pico).slice(0, 3) : [];
    const lst = ev.concat(vivas.filter(s => s.n >= 3).sort((a, b) => b.n - a.n).slice(0, 12 - ev.length)).concat(ex, [...W.sp.values()].filter(s => s.n === 0 && s.pico >= 40).sort((a, b) => b.pico - a.pico).slice(0, 6 - ex.length));
    m.sp = lst.map(spInfo);
    if (!S.lastHist || S.t - S.lastHist >= 30 || W.ext.length !== S.nExt) { m.chist = S.K ? S.K.hist : null; S.lastHist = S.t; S.nExt = W.ext.length; m.hist = W.hist.map(h => [h[0] + S.encT, h[1]]); m.ext = W.ext.map(e => ({ ...e, t: e.t + S.encT })); m.cats = W.cats.map(c => ({ tipo: c.tipo, t: c.t + S.encT })); }
    m.terra = W.terra; m.lago = !!W.marcos.lago; m.nuvem = !!W.marcos.nuvem; m.o2 = !!W.marcos.o2;
    const pl = [...W.sp.values()].filter(s => s.terrestre && s.n > 0 && s.f.foto >= 0.3).sort((a, b) => b.n - a.n)[0]; if (pl) m.planta = { foto: pl.f.foto, quimio: 0, preda: 0, lc: pl.f.lc, larg: pl.f.larg };
    postMessage(m, [F.buffer]);
  }
}
function loop() {
  if (!running || !S) return;
  const t0 = performance.now(); let k = 0;
  while (k < PER[speed] && S.fase !== 'fim' && S.t < S.p.maxT) { try { passo(); } catch (e) { console.error(e); S.t++; if ((S.erros = (S.erros || 0) + 1) > 200) { S.fase = 'fim'; } } k++; if (performance.now() - t0 > 60) break; }
  frame();
  if (S.fase === 'fim' || S.t >= S.p.maxT) { running = false; postMessage({ type: 'fim', t: S.t }); return; }
  setTimeout(loop, Math.max(0, 33 - (performance.now() - t0)));
}
// ---------- lote: muitas histórias seguidas, sem tela, para estimar probabilidades ----------
const MARCOS = ['vida', 'celula', 'foto', 'o2', 'mito', 'multi', 'animal', 'terraP', 'voo', 'intel', 'tec', 'civ', 'ia'];
let lote = null;
function loteNova() { const p = { ...lote.p, seed: lote.seed0 + lote.i * 7919 }; start(p); lote.m = {}; postMessage({ type: 'lotei', i: lote.i }); }
function lotePasso() {
  if (!lote || !lote.on) return;
  const t0 = performance.now();
  while (performance.now() - t0 < 200) {
    passo();
    for (const e of S.ev.splice(0)) { const k = String(e.k).replace('marco:', ''); if (MARCOS.includes(k) && !(k in lote.m)) lote.m[k] = S.p.tc + e.t * 0.5; }
    if (S.fase === 'fim' || S.t >= S.p.maxT) { postMessage({ type: 'lote', i: lote.i, m: lote.m, st: S.W && S.W.eco ? Eco.estat(S.W) : null }); lote.i++; if (lote.i >= lote.n) { lote.on = false; postMessage({ type: 'lotefim' }); return; } loteNova(); }
  }
  postMessage({ type: 'loteprog', i: lote.i, idade: S.p.tc + S.t * 0.5 });
  setTimeout(lotePasso, 0);
}
onmessage = e => {
  const d = e.data;
  if (d.cmd === 'start') { running = false; start(d.p); }
  else if (d.cmd === 'run') { if (!running && S) { running = true; loop(); } }
  else if (d.cmd === 'pause') running = false;
  else if (d.cmd === 'speed') speed = d.v;
  else if (d.cmd === 'seguir') { if (S && S.W && spGet(d.id)) { iniciarSeg(d.id); if (!running) frame(); } }
  else if (d.cmd === 'lote') { running = false; lote = { on: true, n: d.n, i: 0, p: d.p, seed0: d.p.seed, m: {} }; loteNova(); lotePasso(); }
  else if (d.cmd === 'lotestop') { if (lote) lote.on = false; }
  else if (d.cmd === 'ancestrais' && S && S.W) { const lista = ancestrais(d.id); postMessage({ type: 'ancestrais', lista, perfil: perfilDe(S.ultAlvo, lista) }); }
  else if (d.cmd === 'genoma' && S && S.W) {
    const s = spGet(d.id); if (!s || !s.g) return;
    const gs = Codigo.genes(S.tab, s.g);
    const papel = k => ({ foto: 'pigmento que capta luz', quimio: 'enzima ferro-enxofre', preda: 'enzima digestiva', mov: 'flagelo', ades: 'proteína adesiva', memb: 'proteína de membrana' })[k];
    const funcs = Celulas.FUN.filter(k => s.f.gene[k] && s.f[k] > 0.1).map(k => ({ k, papel: papel(k), forca: s.f[k], ini: s.f.gene[k].ini, prot: s.f.gene[k].prot }));
    postMessage({ type: 'genoma', id: s.id, eco: !!s.eco, nicho: s.eco ? Eco.nicho(S.W, s) : nichoCel(s), g: s.g, dna: s.dna, genes: gs.map(x => ({ ini: x.ini, fim: x.fim, prot: x.prot })), funcs });
  }
};
