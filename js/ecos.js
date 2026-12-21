// Era dos ecossistemas: quando surge a vida multicelular complexa, o motor passa a simular ESPÉCIES
// (populações de milhões) em vez de células. Base: macroevolução por traços contínuos
// (movimento browniano + Ornstein-Uhlenbeck), nascimento e morte de espécies, regra de Cope,
// tecido caro (Aiello & Wheeler 1995), cérebro social (Dunbar 1998), seleção por variabilidade (Potts 1998).
const Eco = (() => {
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const SYL = ['ka', 'lo', 'mi', 'zu', 'ta', 'ri', 'on', 'be', 'qu', 'xe', 'fa', 'du', 'ne', 'por', 'sil', 'van', 'mor', 'gu', 'ar', 'te'];
  const nome = r => { const n = 2 + ((r() * 2) | 0); let s = ''; for (let i = 0; i < n; i++) s += SYL[(r() * SYL.length) | 0]; return s[0].toUpperCase() + s.slice(1); };
  const gauss = r => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) * 1.73; };
  const HAB = ['mar', 'terra', 'ar'];
  const K = { 0: 100, 1: 70, 2: 0 };

  function iniciar(W, sementes) {
    const E = W.eco = W.eco || { sp: new Map(), next: 100000, sementes: new Set(), snaps: [], marcos: {}, tecT: 0 };
    for (const c of sementes) adicionar(W, c);
    return E;
  }

  // ---------- classificação (Domínio, Reino, Filo, Classe, Ordem, Família, Gênero, Espécie) e forma do corpo ----------
  // usa um sorteio próprio (derivado do id da espécie), para não mudar a simulação nem os códigos de planeta
  const hrnd = k => { let a = (k ^ 0x9E3779B9) >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const gh = r => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) * 1.73; };
  const palavra = r => { const n = 2 + ((r() * 2) | 0); let s = ''; for (let i = 0; i < n; i++) s += SYL[(r() * SYL.length) | 0]; return s; };
  const junta = (raiz, suf) => (/[aeiou]$/.test(raiz) && /^[aeiou]/.test(suf) ? raiz.slice(0, -1) : raiz) + suf;
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  const SUF = { Animalia: ['zoa', 'ia', 'iformes', 'idae'], Plantae: ['phyta', 'opsida', 'ales', 'aceae'], Fungi: ['mycota', 'mycetes', 'ales', 'aceae'], Protista: ['monada', 'phyceae', 'ales', 'aceae'] };
  const EPI = ['us', 'a', 'is', 'ensis', 'ii', 'oides', 'ata', 'ella'];
  const reinoDe = s => s.fungo ? 'Fungi' : s.prod ? (s.multi ? 'Plantae' : 'Protista') : s.multi ? 'Animalia' : 'Protista';
  function nomeia(W, s, pai) {
    const E = W.eco, r = hrnd((E.sal || 7) * 31 + s.id * 2654435761), reino = reinoDe(s), su = SUF[reino];
    if (!s.morf) { const sg = pai && pai.morf ? 0.2 * Math.sqrt(1 + Math.max(0, W.t - pai.nasc) / 150) : 0; s.morf = pai && pai.morf ? pai.morf.map(v => clamp(v * 0.95 + gh(r) * sg, -1, 1)) : Array.from({ length: 8 }, () => r() * 2 - 1); }
    let T = pai && pai.tax ? Object.assign({}, pai.tax, { acc: Object.assign({}, pai.tax.acc) }) : null, nv = 5;
    if (T) { if (T.reino !== reino) nv = 5; else if (!!pai.multi !== !!s.multi || (pai.fungo || '') !== (s.fungo || '')) nv = 4; else if (pai.hab !== s.hab) nv = 3;
      else { let d = 0; for (let i = 0; i < 8; i++) d += (s.morf[i] - pai.morf[i]) ** 2; d = Math.sqrt(d / 8) + 0.25 * Math.abs(s.tam - pai.tam) + 0.6 * Math.abs(s.carn - pai.carn) + 0.5 * Math.abs((s.cer || 0) - (pai.cer || 0));
        for (const k of ['g', 'f', 'o', 'c']) T.acc[k] += d; nv = T.acc.c > 20 ? 4 : T.acc.o > 10 ? 3 : T.acc.f > 4.5 ? 2 : T.acc.g > 0.6 ? 1 : 0; } }
    T = T || { dom: 'Eukarya', acc: { g: 0, f: 0, o: 0, c: 0 } }; T.reino = reino;
    if (nv >= 5) T.filo = Cap(junta(palavra(r), su[0]));
    if (nv >= 4) { T.classe = Cap(junta(palavra(r), su[1])); T.acc.c = 0; }
    if (nv >= 3) { T.ordem = Cap(junta(palavra(r), su[2])); T.acc.o = 0; }
    if (nv >= 2) { T.fam = Cap(junta(palavra(r), su[3])); T.acc.f = 0; }
    if (nv >= 1) { T.gen = s.nome; T.acc.g = 0; }
    T.ep = junta(palavra(r), EPI[(r() * EPI.length) | 0]); s.tax = T; s.nome = T.gen + ' ' + T.ep;
  }
  function adicionar(W, c) {
    const E = W.eco; if (E.sementes.has(c.id)) return; E.sementes.add(c.id);
    const prod = c.f.foto >= 0.3 && c.f.preda < 0.3, multi = c.colMax >= 6;
    const s = novo(W, null, { prod, multi, hab: 0, tam: multi ? -4 + (c.colMax / 64) * 1.5 : -11, cer: 0.02, soc: 0.05, man: 0.02, loc: prod ? 0 : clamp(c.f.mov), carn: prod ? 0 : clamp(c.f.preda), N: 4 });
    s.pai = c.id; s.g = c.g; s.dna = c.dna; s.f = c.f; s.lc = c.f.lc; s.larg = c.f.larg; s.ef = c.f.ef; s.origem = c.nome; if (!E.sal) E.sal = [...c.nome].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 17) >>> 0; nomeia(W, s, null);
  }
  function novo(W, pai, t) {
    const E = W.eco, id = E.next++;
    const s = { id, nome: nome(W.r), nasc: W.t, fim: 0, pai: pai ? pai.id : 0, eco: true, pico: t.N, ...t };
    if (pai) { s.g = pai.g; s.dna = pai.dna; s.f = pai.f; s.lc = pai.lc; s.larg = pai.larg; s.ef = pai.ef; }
    E.sp.set(id, s); return s;
  }
  const vivas = W => W.eco ? [...W.eco.sp.values()].filter(s => s.N > 0) : [];
  function marco(W, k, titulo, texto, s) { if (W.marcos[k]) return; W.marcos[k] = W.t; W.ev.push({ k, t: W.t, titulo, texto, sp: s ? s.id : 0 }); }

  function passo(W) {
    const E = W.eco; if (!E || W.t % 2) return;
    const r = W.r, o = W.opt || {}, V = vivas(W);
    if (!V.length) return;
    const landOk = o.temTerra && (W.marcos.o2 || W.uv < 0.15), lua = o.lua ?? 1, mare = [0.08, 0.3, 1][lua * 2];
    const instab = clamp(0.6 * (W.saz ?? 0.4) + (W.gelo > 0 ? 0.3 : 0) + (W.mutB > 0 ? 0.2 : 0) + (W.escuro > 0 ? 0.2 : 0));
    const o2 = !!W.marcos.o2;
    // recursos de cada habitat
    const P = [0, 0, 0], C = [0, 0, 0];
    // geografia e clima: cada espécie de terra vive numa placa (continente), com o clima local dela
    const KC = W.clima || { T: 15, placas: [{ area: 1, lat: 0 }], terra: 1, conexoes: [[false]], gelo: false, O: o2 ? 1 : 0 };
    const nPl = KC.placas.length, Ppl = new Array(nPl).fill(0), Cpl = new Array(nPl).fill(0);
    const Tloc = s => s.hab === 0 ? (KC.gelo ? 2 : KC.T + 4) : W.clima ? Clima.Tlocal(KC, s.pl) : KC.T;
    for (const s of V) { if (s.hab >= 1 && (s.pl == null || s.pl >= nPl)) s.pl = W.clima ? Clima.escolhePlaca(KC, r) : 0; if (s.tOpt == null) s.tOpt = Tloc(s); if (s.hab >= 1 && !s.fungo) (s.prod ? Ppl : Cpl)[s.pl] += s.N; }
    // fungos: decompositores, micorrizas (parceiros das raízes) e parasitas
    const F = { dec: 0, mic: 0, par: 0 };
    for (const s of V) { if (s.fungo) F[s.fungo] += s.N; else (s.prod ? P : C)[s.hab] += s.N; }
    const micK = clamp(F.mic / 8), decK = clamp(F.dec / 8);
    E.fungos = F.dec + F.mic + F.par;
    // a rede subterrânea (wood wide web): cresce com micorrizas e florestas
    E.rede = clamp((E.rede || 0) + 0.003 * micK * clamp(P[1] / 40) - 0.001, 0, +o.imag >= 2 ? 1.2 : 0.9);
    // algas e plantas também soltam oxigênio
    if (!W.marcos.o2) W.fotoT = (W.fotoT || 0) + 0.004 * (P[0] + P[1]);
    for (const s of V) {
      const gd = q => q.fungo ? 'f' : q.prod ? 'p' : 'c', gs = gd(s), dentro = V.filter(q => q.hab === s.hab && gd(q) === gs && (s.hab === 0 || q.pl === s.pl));
      let comp = 0; for (const q of dentro) { const d = (q.tam - s.tam) ** 2 + (s.prod ? 0 : 9 * (q.carn - s.carn) ** 2); comp += q.N * Math.exp(-d / 2); }
      let cap;
      const terra = s.hab >= 1, Pl = terra ? Ppl[s.pl] : P[0], Cl = terra ? Cpl[s.pl] : C[0], Tl = Tloc(s);
      const geloK = KC.gelo ? (terra ? 0.05 : 0.35) : terra && Tl < -15 ? 0.15 : 1, areaK = terra && W.clima ? nPl * KC.placas[s.pl].area / KC.terra : 1;
      if (s.fungo) cap = Math.max(0.01, s.fungo === 'dec' ? 0.08 * (Pl + Cl) : s.fungo === 'mic' ? 0.12 * Pl : 0.05 * Cl);
      else if (s.prod) cap = (s.hab === 0 ? K[0] * Math.min(1, (W.luz ?? 1) / 0.3) * (KC.prodMar ?? 1) : landOk ? K[1] * (o.seco ? 0.4 : 1) * (1 + 0.6 * micK) * areaK / nPl * (W.clima ? clamp(0.25 + 0.6 * Clima.chuvaLocal(KC, s.pl), 0.15, 1.6) : 1) : 0) * geloK;
      else { const comida = (1 - s.carn) * 0.15 * (Pl + (s.hab === 2 ? 0.3 * Pl : 0)) + s.carn * 0.15 * Cl + (s.hab === 0 ? 8 * (s.tam < -3 ? 1 : 0.25) * geloK * Math.max(0.3, Math.min(1, (W.luz ?? 1) / 0.3)) : 0); cap = Math.max(0.01, comida); }
      // cérebro é caro; compensa com vida social, mãos, dieta rica e um ambiente que muda (escolhas difíceis)
      const brain = s.cer * (0.05 * s.soc + 0.04 * s.man + 0.03 * s.carn + 0.04 * instab) - 0.06 * s.cer * s.cer;
      const rr = 0.12 + brain + (o2 ? 0 : -0.02 * s.loc) + 0.01 * decK - 0.03 * (s.res || 0) - (1 - 0.6 * (s.res || 0)) * 0.0012 * Math.min(400, (Tl - s.tOpt) ** 2);
      s.N += rr * s.N * (1 - comp / cap);
      if (KC.anoxNovo && s.multi && !s.prod && !s.fungo && (s.hab === 0 || KC.euxinia) && r() < (KC.euxinia ? 0.45 : 0.2) * (s.hab === 0 ? 1 : 0.5) * (1 - 0.7 * (s.res || 0))) { s.N = 0; s.fim = W.t; continue; }
      if (KC.anoxT > 0 && s.multi && !s.prod && !s.fungo) s.N *= 1 - (s.hab === 0 ? (KC.euxinia ? 0.04 : 0.02) : KC.euxinia ? 0.01 : 0) * (1 - 0.7 * (s.res || 0));
      if (s.N > s.pico) s.pico = s.N;
      // calor da estrela no fim: a vida grande morre primeiro
      if (W.estufa) { const h = clamp((W.idade0 + W.t * 0.5 - o.tEstufa) / (o.tEsteril - o.tEstufa)); s.N *= 1 - (1 - 0.85 * (s.res || 0)) * (0.01 + 0.15 * h) * (0.5 + clamp((s.tam + 2) / 6)); }
    }
    if (KC.anoxNovo) KC.anoxNovo = false;
    // evolução dos traços: cada espécie é puxada para um ótimo que depende da ecologia, com ruído
    for (const s of V) {
      s.tOpt += 0.03 * (Tloc(s) - s.tOpt) + 0.4 * gauss(r);
      if (!s.multi) { if (!s.prod) s.carn = clamp(s.carn + 0.03 * gauss(r)); continue; }
      const ter = s.hab === 1;
      const en = s.hab === 0 ? Math.min(1, (W.luz ?? 1) / 0.3) * (KC.prodMar ?? 1) : W.clima ? clamp(0.25 + 0.6 * Clima.chuvaLocal(KC, s.pl), 0.15, 1.6) : 1;
      const tamMax = (s.hab === 0 ? (o2 ? 5 : 0) : s.hab === 1 ? (o2 ? 4 : -1) : 1) + 2 * Math.log10(clamp(en, 0.05, 1.5));
      if (s.alvo == null) s.alvo = s.prod ? (ter ? 1 : -1) : -2;
      s.tam += 0.01 * (Math.min(s.alvo, tamMax) - s.tam) + 0.06 * gauss(r) + (s.prod ? 0 : 0.002);
      s.tam = Math.min(s.tam, tamMax);
      if (s.prod || s.fungo) continue;
      const optSoc = clamp(0.1 + 0.25 * (s.tam > 0) + 0.2 * s.carn * s.loc + 0.3 * s.cer);
      const optMan = clamp(ter ? 0.08 + 0.3 * s.soc + 0.35 * s.cer : s.hab === 0 ? 0.08 + 0.25 * s.cer : 0.03);
      const optCer = clamp(0.03 + 0.35 * s.soc + (ter ? 0.35 : 0.15) * s.man + 0.08 * s.carn + 0.25 * instab * (s.tam > -1) - 0.1 * (s.tam < -2));
      const optLoc = 0.7, optCarn = s.carn > 0.5 ? 0.85 : 0.2;
      const sk = o.sigK ?? 1.08; s.soc = clamp(s.soc + 0.025 * (optSoc - s.soc) + 0.042 * sk * gauss(r));
      s.man = clamp(s.man + 0.025 * (optMan - s.man) + 0.04 * sk * gauss(r));
      s.cer = clamp(s.cer + 0.025 * (optCer - s.cer) + 0.04 * sk * gauss(r));
      s.loc = clamp(s.loc + 0.02 * (optLoc - s.loc) + 0.03 * gauss(r));
      s.carn = clamp(s.carn + 0.01 * (optCarn - s.carn) + 0.03 * gauss(r));

    }
    if (F.par > 0.05) { const alvo = V.filter(q => !q.prod && !q.fungo && q.multi && q.N > 0.3).sort((a, b) => b.N - a.N)[0]; if (alvo) alvo.N *= 1 - 0.004 * clamp(F.par / 2); }
    for (const s of V) if (s.multi) estabiliza(s);
    // especiação, mudança de habitat e extinção
    const nV = V.length;
    for (const s of V) {
      if (s.N < 0.03 || r() < 0.012) { s.N = 0; s.fim = W.t; continue; }
      const lam = 0.04 * (W.mutB > 0 ? 2 : 1) * (s.N / (s.N + 2)) * (nV > 140 ? 0.2 : nV < 50 ? 2.5 : 1); // radiação adaptativa: com nichos vazios depois de uma extinção, novas espécies surgem mais rápido
      if (r() < lam) {
        const f = novo(W, s, { fungo: s.fungo, prod: s.prod, hab: s.hab, tam: s.tam + 0.3 * gauss(r), cer: s.prod || s.fungo || !s.multi ? 0 : clamp(s.cer + 0.08 * gauss(r)), soc: s.prod || s.fungo || !s.multi ? 0 : clamp(s.soc + 0.1 * gauss(r)), man: s.prod || s.fungo || !s.multi ? 0 : clamp(s.man + 0.08 * gauss(r)), loc: s.loc, carn: clamp(s.carn + 0.15 * gauss(r)), res: s.res || 0, N: s.N * 0.3, plano: s.plano, pl: s.pl, tOpt: s.tOpt + 1.5 * gauss(r), alvo: s.alvo == null ? null : s.prod ? s.alvo + 0.6 * gauss(r) + 0.005 : Math.max(-6, s.alvo + 0.6 * gauss(r) - 0.03 * (s.alvo + 3) + 0.004) }); // tamanho: limite mínimo, muitos pequenos e poucos gigantes
        f.multi = s.multi; if (!s.multi && r() < (o2 ? 0.03 : 0.006) * (o.janelas ? 1 : 0.4) * (o.multiK ?? 0.5)) { f.multi = true; f.tam = -6; f.N = 1; if (!W.marcos.multi) marco(W, 'multi', 'Multicelularidade', `Os descendentes de ${s.nome} não se separam depois de dividir: as células ficam grudadas, se especializam e formam um corpo só.`, f); }
        s.N *= 0.7;
        // algumas algas de uma célula perdem o cloroplasto e passam a comer outras células (aconteceu várias vezes na Terra)
        if (!s.multi && s.prod && r() < 0.03) { f.prod = false; f.carn = 0.3 + 0.4 * r(); f.loc = 0.3; }
        // dormência (esporos, sementes, criptobiose): inovação rara, comum em micróbios e plantas, raríssima em animais pequenos, impossível em grandes
        if (!f.res) { const pr = !s.multi ? 0.02 : s.fungo ? 0.05 : s.prod ? 0.03 : s.tam < -2 ? 0.0015 : s.tam < 0 ? 0.0002 : 0; if (r() < pr) f.res = 1; }
        else if (r() < (W.ultCat && W.t - W.ultCat.t < 600 ? 0.01 : 0.05) || (!s.prod && !s.fungo && s.multi && f.tam >= 0)) f.res = 0;
        if (s.fungo) { if (r() < 0.25) f.fungo = ['dec', 'mic', 'mic', 'par'][(r() * 4) | 0]; }
        else if (!s.prod && s.loc < 0.4 && W.marcos.terraP && r() < 0.12) { f.fungo = 'dec'; f.multi = true; f.hab = 1; f.tam = -3; f.loc = 0; f.carn = 0; f.cer = f.soc = f.man = 0; f.alvo = -1; }
        else if (!f.multi) { }
        else if (s.hab === 0 && landOk && r() < 0.25 * mare && (s.prod || W.marcos.terraP)) { f.hab = 1; f.pl = W.clima ? Clima.escolhePlaca(KC, r) : 0; f.tOpt = Tloc(f); }
        else if (f.hab >= 1 && W.clima && r() < 0.15) { const viz = KC.conexoes[s.pl] ? KC.conexoes[s.pl].map((c, j) => c ? j : -1).filter(j => j >= 0) : []; if (viz.length) f.pl = viz[(r() * viz.length) | 0]; }
        else if (s.hab === 1 && !s.prod && s.tam < 1 && s.loc > 0.5 && r() < 0.15) f.hab = 2;
        nomeia(W, f, s);
      }
    }
    // marcos
    for (const s of vivas(W)) {
      if (s.N < 0.3) continue;
      if (!s.prod && s.loc >= 0.4 && s.tam >= -2.5) marco(W, 'animal', 'Os primeiros animais', `Organismos com muitas células, mitocôndria e tecido muscular passam a nadar e ${s.carn > 0.5 ? 'caçar' : 'pastar'}: os primeiros seres que podemos chamar de animais.`, s);
      if (s.hab === 1 && s.prod) { marco(W, 'terraP', 'A vida conquista a terra firme', o.congelado ? 'Algas multicelulares passam a viver presas ao gelo. (Hipótese científica)' : 'Plantas saem da água para a terra firme' + (lua > 0 ? ', ajudadas pelas faixas que as marés molham e secam.' : '.'), s); s.terrestre = true; }
      if (s.fungo) {
        marco(W, 'fungo', 'Os fungos chegam à terra', `${s.nome} espalha fios microscópicos, as hifas, pelo solo. Os fungos decompõem a matéria morta e devolvem os nutrientes para a vida.`, s);
        if (s.fungo === 'mic') marco(W, 'micorriza', 'Raízes e fungos fazem um acordo', `${s.nome} se liga às raízes das plantas: dá água e minerais e recebe açúcar. As plantas ficam ligadas umas às outras por uma rede subterrânea de fungos, a "wood wide web".`, s);
        if (s.fungo === 'par') marco(W, 'parasita', 'Um fungo que ataca animais', `${s.nome} infecta animais e cresce dentro deles, como o Cordyceps da Terra, que muda o comportamento dos insetos antes de matá-los. Ele ataca sempre a espécie mais numerosa.`, s);
        if (s.tam > 1.2) marco(W, 'prototaxites', 'Fungos gigantes', `${s.nome} cresce em colunas de vários metros, as maiores coisas vivas em terra. Na Terra, há 400 milhões de anos, existiam torres assim: os Prototaxites, provavelmente parentes dos fungos.`, s);
        continue; }
      if (!s.prod && !s.fungo && s.multi && s.res && s.tam < -1.5) marco(W, 'resistente', 'Seres quase indestrutíveis', `${s.nome} aprende a secar o corpo e parar o metabolismo quando o ambiente fica ruim, e volta à vida quando melhora. Como os tardígrados da Terra, que sobrevivem ao vácuo do espaço, à radiação e a temperaturas extremas.`, s);
      if (s.hab === 1 && !s.prod) marco(W, 'terraA', 'Os primeiros animais saem da água', 'Seres que comem ou se movem seguem as plantas para fora da água.', s);
      if (s.hab === 2) marco(W, 'voo', 'Animais que voam', `${s.nome}, um animal pequeno e ágil, ganha asas e passa a voar.`, s);
      if (!s.prod && s.cer >= 0.7 && s.tam >= -0.5) marco(W, 'intel', 'Um cérebro grande', `${s.nome} desenvolve um cérebro grande para o tamanho do corpo. Vive ${s.soc > 0.5 ? 'em grupos e ' : ''}${s.hab === 0 ? 'no mar, como os golfinhos e os polvos' : 'em terra firme'}.`, s);
    }
    if (+o.imag >= 2 && E.rede >= 1.15) { E.redeT = (E.redeT || 0) + 1; if (E.redeT >= 25) marco(W, 'rede', 'A floresta desperta', 'A rede de raízes e fungos ficou tão densa que os sinais químicos e elétricos passam a se comportar como pensamentos. Uma mente sem cérebro e sem mãos, espalhada por continentes inteiros, sente cada árvore. (Fantasia: na Terra, a rede existe, mas não há sinal de que ela pense.)', null); } else E.redeT = 0;
    if (W.marcos.intel && !W.marcos.tec) {
      const t = vivas(W).find(s => s.hab === 1 && s.cer >= 0.7 && s.man >= 0.55 && s.soc >= 0.45 && s.N > 0.3);
      E.tecT = t && (W.clima ? W.clima.O >= 0.7 : o2) ? E.tecT + 1 : 0;
      if (E.tecT >= 3) { t.tec = true; E.tecSp = t.id; marco(W, 'tec', 'Uma espécie começa a usar ferramentas', `${t.nome} vive em grupo, tem cérebro grande e partes do corpo que agarram e manipulam. Em terra firme, com oxigênio no ar para manter o fogo, começa a lascar pedras e a controlar o fogo. A cultura passa a se acumular de geração em geração.`, t); }
    }
    if (W.marcos.tec) {
      const t = E.sp.get(E.tecSp);
      if (t && t.N > 0) {
        if (!W.marcos.civ && r() < 0.15) marco(W, 'civ', 'Nasce uma civilização', `Em poucos milhares de anos, ${t.nome} passa a plantar, construir cidades e escrever. Uma única espécie começa a mudar o planeta inteiro.`, t);
        else if (W.marcos.civ && !W.marcos.ia && r() < 0.15) marco(W, 'ia', 'Uma mente artificial', `${t.nome} constrói máquinas que aprendem com tudo o que a espécie escreveu, e elas começam a pensar e conversar. Na Terra, isso já existe: é o tempo de agora.`, t);
      }
    }
    // extinções em massa entre as espécies do ecossistema
    if (W.t % 10 === 0) {
      const ids = vivas(W).filter(s => s.N >= 0.05).map(s => s.id);
      E.snaps.push({ t: W.t, ids }); if (E.snaps.length > 8) E.snaps.shift();
      (E.serie = E.serie || []).push([W.t, ids.length]); if (!W.estufa) E.tPre = W.t;
      let pk = null; for (const sn of E.snaps) if (!pk || sn.ids.length > pk.ids.length) pk = sn;
      const atual = new Set(ids), ult = W.ext[W.ext.length - 1];
      if (pk && pk.ids.length >= 6 && (!ult || W.t - ult.t > 200)) {
        const frac = pk.ids.filter(id => !atual.has(id)).length / pk.ids.length;
        if (frac >= 0.5) {
          const c = W.ultCat && W.t - W.ultCat.t <= 80 ? W.ultCat.tipo : null;
          const causa = W.estufa ? 'a estrela esquentou demais' : c ? { meteoro: 'impacto de asteroide', vulcao: 'supervulcão', gelo: 'glaciação', flare: 'erupção da estrela', virus: 'epidemia', o2: 'crise do oxigênio', anoxia: 'oceanos sem oxigênio' }[c] || c : 'sem causa externa: competição e mudanças no ecossistema';
          const sob = vivas(W).sort((a, b) => b.N - a.N).slice(0, 3).map(s => s.nome);
          const e = { n: W.ext.length + 1, t: W.t, perda: frac, antes: pk.ids.length, causa, massa: frac >= 0.75, sob, rec: null, pico: pk.ids.length };
          W.ext.push(e); W.ev.push({ k: 'extincao', t: W.t, titulo: (e.massa ? 'Extinção em massa' : 'Extinção') + ` nº ${e.n}`, texto: `${Math.round(frac * 100)}% das espécies de plantas e animais desapareceram. Causa provável: ${causa}.${sob.length ? ' Sobreviventes que dominam agora: ' + sob.join(', ') + '.' : ''}`, sp: 0 });
        }
      }
    }
  }
  // catástrofes atingem mais os corpos grandes (como na extinção dos dinossauros)
  function catastrofe(W, tipo, sev) {
    if (!W.eco) return; const r = W.r, o = W.opt || {};
    if (tipo === 'meteoro' && +o.imag >= 1 && !W.eco.semeou && vivas(W).some(s => s.res && s.N > 0.1)) { W.eco.semeou = true; const s = vivas(W).filter(q => q.res && q.N > 0.1).sort((a, b) => b.N - a.N)[0]; W.ev.push({ k: 'geo:sementes', t: W.t, titulo: 'Sementes de vida lançadas ao espaço', texto: `O impacto arranca rochas do planeta e as joga no espaço. Dentro de algumas, dormem seres resistentes, como ${s.nome}. Se uma dessas rochas cair num planeta vizinho daqui a milhões de anos, a vida pode começar de novo lá. (Hipótese da panspermia: possível, mas nunca observada.)`, sp: s.id }); }
    for (const s of vivas(W)) {
      let p = tipo === 'meteoro' ? sev : tipo === 'vulcao' ? sev * 0.6 : tipo === 'gelo' ? sev * (s.hab === 0 ? 0.4 : 0.8) : tipo === 'flare' ? sev * (s.hab === 0 ? 0.1 : 0.7) : 0;
      p *= (0.4 + 0.25 * clamp(s.tam + 1, 0, 4)) * (0.5 + r());
      if (s.prod && s.hab === 1) p *= 1 - 0.35 * clamp((W.eco.rede || 0));
      p *= 1 - 0.8 * (s.res || 0);
      // além de diminuir populações, a catástrofe extingue espécies inteiras (mais as grandes e as de área pequena)
      if (r() < clamp(p * 0.9 - 0.1 * Math.log10(1 + s.N), 0, 0.97)) { s.N = 0; s.fim = W.t; continue; }
      s.N *= 1 - clamp(p, 0, 0.995);
    }
  }
  // nicho ecológico: onde vive, o que come, quem a come, com quem disputa comida
  function nicho(W, s) {
    const V = vivas(W).filter(q => q.N > 0.05 && q.id !== s.id && q.hab === s.hab), nm = q => ({ nome: q.nome, tipo: tipoDe(q) });
    const KC = W.clima, hab = ['no mar', 'em terra firme', 'no ar (e pousa em terra)'][s.hab] + (KC && s.hab >= 1 && s.pl != null ? `, no continente ${s.pl + 1} (latitude ${Math.round(KC.placas[s.pl].lat)}°, clima local de ${Math.round(Clima.Tlocal(KC, s.pl))} °C)` : '') + (s.tOpt != null ? `; prefere uns ${Math.round(s.tOpt)} °C` : '');
    let papel, come = [], predadores = [], rivais = [];
    if (s.fungo) papel = { dec: 'decompositor: desmancha plantas e animais mortos e devolve os nutrientes ao solo', mic: 'parceiro das plantas: troca água e minerais por açúcar e liga as raízes numa rede', par: 'parasita: cresce dentro de animais vivos e ataca a espécie mais numerosa' }[s.fungo];
    else if (s.prod) { papel = 'produtor: faz o próprio alimento com a luz da estrela e é a base da cadeia alimentar' + ((W.eco.rede || 0) > 0.3 && s.hab === 1 ? `. Está ligado a outras plantas pela rede de fungos (força da rede: ${Math.round(Math.min(1, W.eco.rede) * 100)}%), que repassa nutrientes quando uma planta é atacada` : ''); }
    else { papel = s.carn > 0.65 ? 'predador' : s.carn > 0.35 ? 'onívoro: come plantas e outros animais' : 'herbívoro: come algas e plantas';
      come = s.carn > 0.35 ? V.filter(q => !q.prod && q.multi && q.tam < s.tam - 0.3).sort((a, b) => b.N - a.N).slice(0, 3) : [];
      if (s.carn < 0.65) come = V.filter(q => q.prod).sort((a, b) => b.N - a.N).slice(0, 3 - Math.min(2, come.length)).concat(come);
      if (s.carn > 0.65 && !V.some(q => !q.prod && q.carn > 0.55 && q.tam > s.tam + 0.3)) papel = 'predador de topo: ninguém o caça'; }
    predadores = V.filter(q => !q.prod && q.multi && q.carn > 0.55 && q.tam > s.tam + 0.3).sort((a, b) => b.N - a.N).slice(0, 3);
    rivais = V.filter(q => q.prod === s.prod && q.multi === s.multi).map(q => [q, (q.tam - s.tam) ** 2 + 9 * (q.carn - s.carn) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
    const tend = s.N <= 0.05 ? 'extinta' : s.N > s.pico * 0.8 ? 'no auge' : s.N > s.pico * 0.3 ? 'estável' : 'em declínio';
    return { hab, papel, massa: massa(s.tam), pop: s.N > 0.05 ? popTxt(s) : 'extinta', tend, come: come.map(nm), predadores: predadores.map(nm), rivais: rivais.map(nm), traços: s.prod || s.fungo || !s.multi ? null : { cer: s.cer, soc: s.soc, man: s.man, res: s.res || 0 } };
  }
  // padrões medidos como os paleontólogos medem
  function estat(W) {
    const E = W.eco; if (!E) return null;
    const S = [...E.sp.values()].filter(s => s.multi && s.pico >= 0.3), tPre = E.tPre ?? W.t;
    const dur = S.filter(s => s.fim && s.fim <= tPre).map(s => (s.fim - s.nasc) * 0.5).sort((a, b) => a - b);
    const ints = []; const t0 = Math.min(...S.map(s => s.nasc)); if (isFinite(t0)) for (let t = t0; t + 40 <= tPre; t += 40) { const vivas = S.filter(s => s.nasc <= t && (!s.fim || s.fim > t)); if (vivas.length < 10) continue; ints.push(vivas.filter(s => s.fim && s.fim <= t + 40).length / vivas.length); }
    const tams = S.filter(s => !s.prod && !s.fungo).map(s => s.tam), n = tams.length, m = n ? tams.reduce((a, b) => a + b, 0) / n : 0, sd = n ? Math.sqrt(tams.reduce((a, b) => a + (b - m) ** 2, 0) / n) : 0;
    const skew = n >= 8 && sd > 0 ? tams.reduce((a, b) => a + ((b - m) / sd) ** 3, 0) / n : null;
    const rec = []; const ser = E.serie || []; for (const x of W.ext.filter(x => x.sob && x.t <= tPre)) { const k = ser.findIndex(p => p[0] > x.t && p[1] >= x.antes); if (k >= 0) rec.push((ser[k][0] - x.t) * 0.5); }
    const antes = S.filter(s => s.nasc <= tPre), extintas = antes.filter(s => s.fim && s.fim <= tPre).length;
    return { durMed: dur.length ? dur[dur.length >> 1] : null, ints, skew, rec, fracExt: antes.length ? extintas / antes.length : null };
  }
  function massa(t) { const kg = Math.pow(10, t); return kg < 0.001 ? Number((kg * 1e6).toPrecision(2)).toLocaleString('pt-BR') + ' mg' : kg < 1 ? Math.round(kg * 1000) + ' g' : kg < 1000 ? Math.round(kg) + ' kg' : (kg / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' toneladas'; }
  function tipoDe(s) {
    if (s.fungo) return { dec: 'fungo decompositor', mic: 'fungo que vive ligado às raízes (micorriza)', par: 'fungo parasita de animais' }[s.fungo] + (s.tam > 1.2 ? `, em colunas gigantes de ${massa(s.tam)}` : '');
    if (!s.multi) return s.prod ? 'alga de uma célula só, com cloroplasto' : s.carn > 0.5 ? 'célula complexa caçadora' : 'célula complexa que come restos';
    if (s.prod) return (s.hab === 1 ? (s.tam > 1.5 ? 'árvore' : 'planta terrestre') : 'alga multicelular') + ` de ${massa(s.tam)}`;
    const hab = ['marinho', 'terrestre', 'voador'][s.hab], dieta = s.carn > 0.65 ? 'caçador' : s.carn > 0.35 ? 'onívoro' : 'herbívoro';
    const x = [s.loc < 0.3 ? 'animal fixo' : 'animal ' + hab, dieta, 'de ' + massa(s.tam)];
    if (s.res) x.push('quase indestrutível'); if (s.soc > 0.5) x.push('vive em grupo'); if (s.cer >= 0.7) x.push('cérebro grande'); else if (s.cer >= 0.4) x.push('cérebro médio');
    if (s.man >= 0.55) x.push(s.hab === 0 ? 'com tentáculos que manipulam' : 'com mãos que manipulam'); if (s.tec) x.push('usa ferramentas');
    return x.join(', ');
  }
  function planoDe(s) { return s.prod || s.loc < 0.3 ? null : s.hab === 2 ? (s.tam < -1 ? 'inseto' : 'voador') : s.hab === 1 ? (s.tec || s.cer >= 0.5 && s.man >= 0.5 ? 'bipede' : s.tam < -1.5 ? 'inseto' : 'tetrapode') : s.man >= 0.5 ? 'cefalopode' : s.tam < -2 ? 'artropode' : s.id % 4 === 0 ? 'enguia' : 'peixe'; }
  function estabiliza(s) { const c = planoDe(s); if (s.plano === undefined || s.plano === c) { s.plano = c; s.planoN = 0; return; } if (s.planoC === c) { if (++s.planoN >= 10) { s.plano = c; s.planoN = 0; } } else { s.planoC = c; s.planoN = 1; } }
  function corpo(s, luz) {
    const animal = !s.prod;
    if (!s.multi) return null;
    const plano = s.plano !== undefined ? s.plano : planoDe(s);
    return { morf: s.morf, plano, tec: !!s.tec, forma: s.fungo ? 'fungo' : s.prod ? 'planta' : s.loc < 0.3 ? 'esponja' : 'animal', seg: Math.max(1, Math.min(7, Math.round((s.tam + 6) / 1.6))), olhos: animal && s.loc >= 0.3 && luz >= 0.1, som: animal && luz < 0.1 && s.loc >= 0.3, bilateral: animal && s.loc >= 0.3, tam: clamp((s.tam + 6) / 10), terrestre: s.hab >= 1, nuvem: false, voa: s.hab === 2,
      tecidos: s.fungo ? ['hifas', 'corpo de frutificação'] : s.prod ? ['fotossintetizante', 'de sustentação'] : ['muscular', 'digestivo'].concat(s.cer >= 0.4 ? ['nervoso (cérebro)'] : ['nervoso']).concat(s.man >= 0.55 ? ['membros que agarram'] : []), intel: s.cer >= 0.7 };
  }
  function popTxt(s) { const ind = s.N * 1e9 / Math.pow(10, Math.max(-6, s.tam) * 0.75 + 4.5); return ind >= 1e9 ? 'bilhões de indivíduos' : ind >= 1e6 ? (ind < 2e6 ? '1 milhão de indivíduos' : Math.round(ind / 1e6).toLocaleString('pt-BR') + ' milhões de indivíduos') : ind >= 1000 ? Math.round(ind / 1000).toLocaleString('pt-BR') + ' mil indivíduos' : Math.max(2, Math.round(ind)) + ' indivíduos'; }
  return { estat, nicho, planoDe, iniciar, adicionar, passo, catastrofe, vivas, tipoDe, corpo, popTxt, massa };
})();
