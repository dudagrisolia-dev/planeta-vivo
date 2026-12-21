// Modo rápido: troca a era das células (a parte cara, célula por célula) por um modelo estatístico
// que sorteia quando surgem a vida, a fotossíntese, o oxigênio no ar e a célula complexa.
// Daí em diante tudo segue igual: era dos ecossistemas, clima, placas e catástrofes.
// Serve para rodar milhares de histórias (probabilidades e calibração bayesiana por ABC).
var Rapido = (() => {
  const exp = (r, taxa) => -Math.log(1 - r()) / Math.max(1e-9, taxa); // espera exponencial (Ga) para uma taxa por Ga
  const DEF = { lv: 3.5, lf: 1.3, lo: 1.0, lm: 0.66 }; // taxas por bilhão de anos: medianas da posterior do ABC (720 histórias, calibradas com a Terra até os animais)
  function criar(p, r) {
    const q = Object.assign({}, DEF, p.rap || {}), o = p.opt || {};
    const W = { rapido: true, r, t: 0, idade0: p.tc, opt: o, marcos: {}, ev: [], ext: [], cats: [], hist: [], ultCat: null, saz: null, gelo: 0, mutB: 0, escuro: 0, uv: p.uv, luz: p.luz, estufa: false, fotoT: 0, cel: [1], sp: new Map(), nextSp: 1 };
    const fator = (p.organico || 0.575) / 0.575;
    W.tVida = p.tc + 1000 * exp(r, q.lv * fator);
    // fotossíntese precisa de luz: sob gelo grosso ou com pouca luz ela é muito mais difícil
    W.tFoto = W.tVida + 1000 * exp(r, q.lf * Math.min(1, (p.luz ?? 1) / 0.3));
    W.atrasoO2 = 1000 * exp(r, q.lo);
    W.q = q;
    return W;
  }
  function fundador(W, nome, f) { const id = W.nextSp++; let g = ''; for (let i = 0; i < 240; i++) g += 'ACGT'[(W.r() * 4) | 0]; const s = { id, nome, g, dna: true, colMax: 1, mito: true, n: 50, pico: 50, f: Object.assign({ foto: 0, quimio: 0, preda: 0, mov: 0, ades: 0, memb: 0.5, lc: 560, larg: 80, ef: 1 }, f) }; W.sp.set(id, s); return s; }
  function cat(W, tipo, sev) { const fala = sev >= (tipo === 'vulcao' ? 0.5 : tipo === 'meteoro' ? 0.45 : 0.3); if (fala) { W.ultCat = { tipo, t: W.t }; W.cats.push({ tipo, t: W.t, sev }); W.ev.push({ k: 'cat:' + tipo, t: W.t, titulo: tipo, texto: '', sp: 0 }); } if (tipo === 'gelo') W.gelo = Math.max(W.gelo, 60); if (tipo === 'vulcao' && W.clima) Clima.lip(W.clima, sev); if (W.eco) Eco.catastrofe(W, tipo, sev); }
  // devolve true quando a história acabou
  function passo(W) {
    const r = W.r, o = W.opt, idade = W.idade0 + W.t * 0.5;
    W.t++;
    if (W.gelo > 0) W.gelo--; if (W.mutB > 0) W.mutB--; if (W.escuro > 0) W.escuro--;
    if (W.saz == null) W.saz = o.saz ?? 0.4; const lua = o.lua ?? 1;
    if (lua < 1 && W.t % 300 === 0) W.saz = lua === 0 ? 0.05 + 0.95 * r() : Math.min(1, Math.max(0, (o.saz ?? 0.4) + (r() - 0.5) * 0.6));
    // marcos sorteados
    if (!W.marcos.vida && idade >= W.tVida) { W.marcos.vida = W.t; W.ev.push({ k: 'vida', t: W.t }); W.ev.push({ k: 'celula', t: W.t }); }
    if (W.marcos.vida && !W.marcos.foto && idade >= W.tFoto) { W.marcos.foto = W.t; W.ev.push({ k: 'foto', t: W.t }); }
    if (W.marcos.foto && !W.marcos.o2 && (idade >= W.tFoto + W.atrasoO2 || W.fotoT > 60)) { W.marcos.o2 = W.t; W.ev.push({ k: 'o2', t: W.t }); }
    if (W.marcos.vida && !W.marcos.mito && r() < W.q.lm * (W.marcos.o2 ? 1 : 0.2) * 0.0005) {
      W.marcos.mito = W.t; W.ev.push({ k: 'mito', t: W.t });
      const fs = [fundador(W, 'Caçadora', { preda: 0.5, mov: 0.5 }), fundador(W, 'Pastadora', { preda: 0.2, mov: 0.4 })];
      if (W.marcos.foto) fs.push(fundador(W, 'Alga', { foto: 0.6 }));
      Eco.iniciar(W, fs);
    }
    // catástrofes (mesmas taxas do motor completo)
    const cedo = idade < 700, tect = o.tect !== false;
    if (r() < (cedo ? 1 / 600 : 1 / 200)) cat(W, 'meteoro', cedo ? 0.05 + 0.9 * Math.pow(r(), 3) : 0.02 + 0.95 * Math.pow(r(), 5));
    if (r() < (o.vulcao ?? 1) / 80) cat(W, 'vulcao', 0.03 + 0.9 * Math.pow(r(), 4));
    if (r() < (o.frio ? 1 / 7000 : 1 / 20000) * (tect ? 0.6 : 2) * (0.6 + W.saz) && !o.vapor) cat(W, 'gelo', 0.3 + 0.6 * r());
    if (o.anaVermelha && r() < 1 / 1500) cat(W, 'flare', 0.3 + 0.6 * r());
    // a estrela esquenta demais no fim
    if (o.tEstufa && idade >= o.tEstufa && !W.estufa) { W.estufa = true; W.ev.push({ k: 'geo:estufa', t: W.t, titulo: '', texto: '', sp: 0 }); }
    if (o.tEsteril && idade >= o.tEsteril) return true;
    if (W.eco) { Eco.passo(W); W.ecoN = Eco.vivas(W).filter(s => s.N >= 0.05).length; }
    return false;
  }
  return { criar, passo, DEF };
})();
