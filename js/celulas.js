// Era 4: células. O genoma é lido em códons (Codigo), as proteínas viram características
// pela composição de aminoácidos, e a seleção natural age sobre energia, predação e radiação.
// Regras inspiradas em fatos reais, simplificadas:
//  - membrana: proteínas hidrofóbicas (escala de Kyte & Doolittle) protegem da radiação
//  - pigmento: aminoácidos aromáticos (W, Y, F) absorvem luz; a cor absorvida depende de qual domina
//  - quimiossíntese: cisteínas e cargas lembram os centros ferro-enxofre das fontes hidrotermais
//  - predação: serina, histidina e aspartato juntos lembram a tríade catalítica das proteases
//  - movimento: proteínas longas ricas em formadores de hélice (A, L, E, K, M, Q), como flagelos
//  - adesão: proteínas ricas em glicina, prolina, serina e treonina, como o colágeno e as mucinas
var Celulas = (function () {
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const SYL = ['ka', 'lo', 'mi', 'zu', 'ra', 'te', 'vo', 'ni', 'sa', 'qu', 'li', 'po', 'xe', 'du', 'ar', 'on', 'fi', 'gu', 'be', 'tal', 'mor', 'sil', 'van', 'cre'];
  const FUN = ['foto', 'quimio', 'preda', 'mov', 'ades', 'memb'];
  // espectro aproximado da estrela (pico em nm) e eficiência de um pigmento
  function espectro(lam, pico) { return Math.exp(-(((lam - pico) / 150) ** 2)); }
  function eficiencia(lc, larg, pico) { let s = 0, n = 0; for (let l = 380; l <= 900; l += 10) { const st = espectro(l, pico); n += st; s += st * Math.exp(-(((l - lc) / (larg / 2)) ** 2)); } return clamp(s / n * 2.2); }

  function fenotipo(W, g) {
    const tab = W.tab, gs = Codigo.genes(tab, g), KD = Codigo.KD;
    const f = { foto: 0, quimio: 0, preda: 0, mov: 0, ades: 0, memb: 0, lc: 550, larg: 80, ef: 0, genes: gs.length, gene: {} };
    for (const ge of gs) {
      const p = ge.prot, L = p.length; const c = {}; let hyd = 0;
      for (const a of p) { c[a] = (c[a] || 0) + 1; hyd += KD[a] || 0; }
      const fr = k => [...k].reduce((s, a) => s + (c[a] || 0), 0) / L, sat = clamp((L - 8) / 40);
      const sc = {
        memb: clamp((hyd / L - 0.2) / 1.4) * sat,
        foto: clamp((fr('FWY') - 0.08) / 0.16) * sat,
        quimio: Math.min(clamp((fr('C') - 0.035) / 0.09), clamp((fr('DEKR') - 0.12) / 0.18)) * sat,
        preda: (c.S && c.H && c.D) ? clamp((fr('DEKRSH') - 0.36) / 0.18) * clamp((L - 15) / 40) : 0,
        mov: clamp((fr('ALEKMQ') - 0.3) / 0.22) * clamp((L - 16) / 36),
        ades: clamp((fr('GPST') - 0.30) / 0.2) * clamp((L - 6) / 18)
      };
      for (const k of FUN) if (sc[k] > f[k]) {
        f[k] = sc[k]; f.gene[k] = ge;
        if (k === 'foto') { const y = c.Y || 0, ff = c.F || 0, w = c.W || 0, t = y + ff + w || 1; f.lc = (450 * y + 550 * ff + 690 * w) / t; f.larg = clamp(70 + 1400 * (c.H || 0) / L, 70, 320); }
      }
    }
    f.ef = f.foto > 0 ? eficiencia(f.lc, f.larg, W.pico) : 0;
    const k = ['foto', 'quimio', 'preda'].filter(x => f[x] >= 0.3).length; f.pen = k >= 2 ? 1 / (1 + 0.6 * (k - 1)) : 1;
    if (W.opt && W.opt.semMemb) f.memb = 0;
    f.tam = 1 + g.length / 260;
    return f;
  }
  function tipo(f, colonia) {
    if (colonia >= 6) return f.foto >= 0.3 && f.mov < 0.3 ? 'multicelular, tipo planta' : (f.preda >= 0.3 || f.mov >= 0.3) ? 'multicelular, tipo animal' : f.preda >= 0.15 ? 'multicelular, tipo água-viva' : f.quimio >= 0.3 ? 'multicelular, tipo esponja das fontes hidrotermais' : 'multicelular, tipo esponja';
    if (f.preda >= 0.35 && f.mov >= 0.35) return 'tipo animal: predador nadador';
    if (f.foto >= 0.35 && f.mov < 0.35) return 'tipo planta: fotossintetizante';
    if (f.foto >= 0.35) return 'fotossintetizante nadadora';
    if (f.quimio >= 0.35) return 'quimiossintetizante das fontes hidrotermais';
    if (f.preda >= 0.35) return 'predadora de emboscada';
    if (f.mov >= 0.35) return 'nadadora que vive da sopa';
    return 'célula simples que vive da sopa orgânica';
  }
  function nome(r) { const n = 2 + ((r() * 2) | 0); let s = ''; for (let i = 0; i < n; i++) s += SYL[(r() * SYL.length) | 0]; return s[0].toUpperCase() + s.slice(1); }

  function criar(o) {
    // o: {r, tab, pico (nm), luz, uv, organico, quimio, muRNA, genoma, gelo}
    const W = { ...o, w: 240, h: 160, cel: [], t: 0, O: 2000 + 4000 * o.organico, nextSp: 1, sp: new Map(), nextCol: 1, ev: [], marcos: {}, fotoT: 0, colTam: new Map(), escuro: 0, gelo: 0, hist: [], snaps: [], ext: [], cats: [], terra: 0, terraA: 0, lagoT: 0, ultCat: null };
    W.vents = o.quimio > 0 ? [{ x: 60, s: o.quimio }, { x: 170, s: o.quimio * 0.7 }] : []; W.aceptor = o.aceptor ?? 0.1;
    for (let i = 0; i < 16; i++) nasce(W, null, o.genoma, 40 + o.r() * 160, 60 + o.r() * 80, 5);
    return W;
  }
  function especie(W, c, pai) {
    const f = c.f, v = FUN.map(k => f[k]);
    if (pai) { const sp = W.sp.get(pai.sp); let d = 0; for (let i = 0; i < 6; i++) d += Math.abs(v[i] - sp.v[i]); if (d < 0.45 && (c.col > 0) === (sp.colonial) && !!c.mito === !!sp.mito && !!c.cloro === !!sp.cloro) { c.sp = pai.sp; return; } }
    const id = W.nextSp++, sp = { id, nome: nome(W.r), nasc: W.t, v, f, g: c.g, dna: c.dna, n: 0, pico: 0, tipo: tipo(f, 0), colonial: c.col > 0, pai: pai ? pai.sp : 0, colMax: 0, mito: !!c.mito, cloro: !!c.cloro };
    // nome científico: Gênero espécie; o gênero continua o do ancestral se o tipo de célula não mudou
    const dom = c.mito ? 'Eukarya' : f.quimio >= 0.3 ? 'Archaea' : 'Bacteria', ps = pai ? W.sp.get(pai.sp) : null, hr = (k => () => ((k = (k * 16807) % 2147483647) / 2147483647))((id * 7919 + W.t * 31) % 2147483646 + 1);
    const ep = (() => { let s = ''; const n = 2 + ((hr() * 2) | 0); for (let i = 0; i < n; i++) s += SYL[(hr() * SYL.length) | 0]; const su = ['us', 'a', 'is', 'ensis', 'ii', 'oides', 'ella'][(hr() * 7) | 0]; return (/[aeiou]$/.test(s) && /^[aeiou]/.test(su) ? s.slice(0, -1) : s) + su; })();
    const gen = ps && ps.dom === dom && ps.tipo === sp.tipo && ps.gen && hr() < 0.8 ? ps.gen : sp.nome; sp.dom = dom; sp.gen = gen; sp.nome = gen + ' ' + ep;
    W.sp.set(id, sp); c.sp = id;
  }
  function nasce(W, pai, g, x, y, e) {
    const c = { g, x, y, e, dna: pai ? pai.dna : false, col: 0, sp: 0, idade: 0, mito: pai ? pai.mito : false, cloro: pai ? pai.cloro : false, ep: pai && pai.ep ? { foto: 1 + (pai.ep.foto - 1) * 0.7, quimio: 1 + (pai.ep.quimio - 1) * 0.7, memb: 1 + (pai.ep.memb - 1) * 0.7, mov: 1 } : { foto: 1, quimio: 1, memb: 1, mov: 1 }, imun: pai && pai.imun ? pai.imun.slice(-5) : null };
    c.f = fenotipo(W, g);
    // sem mitocôndria, só tapetes pequenos; com ela, corpos maiores; corpos grandes exigem oxigênio
    const cap = c.mito ? (W.marcos.o2 || (W.opt && W.opt.corpoSemO2) ? 64 : 12) : 5;
    const la = c.mito ? 0.04 : 0.2;
    // modelo de janelas ambientais: células complexas às vezes não se separam após a divisão (multicelularidade clonal)
    const gruda = c.mito && W.opt && W.opt.janelas && W.r() < 0.2;
    if (pai && pai.col && ((pai.f.ades >= la && c.f.ades >= la) || gruda)) { const cs = W.colTam.get(pai.col) || 1; c.col = cs < cap ? pai.col : W.nextCol++; W.colTam.set(c.col, (W.colTam.get(c.col) || 0) + 1); }
    else if (pai && ((pai.f.ades >= la && c.f.ades >= la) || gruda)) { pai.col = pai.col || W.nextCol++; c.col = pai.col; }
    especie(W, c, pai); W.cel.push(c); return c;
  }
  const BASES = 'ACGU';
  function muta(W, g, dna) {
    const r = W.r, mu = W.muRNA * (dna ? 0.3 : 1) * (W.mutB > 0 ? 1.5 : 1);
    let a = g.split('');
    const m = Math.floor(mu * a.length + r()); for (let i = 0; i < m; i++) a[(r() * a.length) | 0] = BASES[(r() * 4) | 0];
    g = a.join('');
    if (r() < 0.06) { const p = (r() * g.length) | 0; let ins = ''; const n = 1 + ((r() * 3) | 0); for (let i = 0; i < n; i++) ins += BASES[(r() * 4) | 0]; g = g.slice(0, p) + ins + g.slice(p); }
    if (r() < 0.05 && g.length > 40) { const p = (r() * (g.length - 3)) | 0; g = g.slice(0, p) + g.slice(p + 1 + ((r() * 3) | 0)); }
    if (r() < 0.03 && g.length < 520) { const p = (r() * g.length) | 0, n = 12 + ((r() * 60) | 0); g = g.slice(0, p) + g.slice(p, p + n) + g.slice(p); }
    if (r() < 0.015 && g.length > 90) { const p = (r() * g.length) | 0; g = g.slice(0, p) + g.slice(p + 10 + ((r() * 40) | 0)); }
    return g;
  }
  const luz = (W, y, x) => { let l = W.luz * (W.lz || 1) * (W.lzC || 1) * (W.escuro > 0 ? 0.25 : 1) * (W.gelo > 0 ? 0.35 : 1) * Math.exp(-y / 45); if (W.sombra && x !== undefined) { const col = W.sombra[((x / 10) | 0) % 24], b = Math.min(15, (y / 10) | 0); l *= Math.exp(-0.035 * col[b]); } return l; };
  const uv = (W, y) => W.uv * Math.exp(-y / 14);
  const quim = (W, x, y) => { let s = 0; for (const v of W.vents) { const dx = Math.min(Math.abs(x - v.x), W.w - Math.abs(x - v.x)), dy = W.h - y; s += v.s * Math.exp(-(dx * dx + dy * dy) / 900) / (1 + (v.n || 0) / 12); } return s; };
  const UM = { foto: 1, quimio: 1, memb: 1, mov: 1 };
  function ganho(W, c, x, y) { const f = c.f, e = c.ep || UM; return f.foto * e.foto * f.ef * luz(W, y, x) * 2.5 + f.quimio * e.quimio * quim(W, x, y) * 0.7 - uv(W, y) * (1 - Math.min(1, f.memb * e.memb)) * 2; }
  // direção de nado: o organismo inteiro decide junto
  function direcao(W, c, f, r, vel) { let bx = 0, by = 0, bg = ganho(W, c, c.x, c.y); for (let k = 0; k < 4; k++) { const ax = c.x + [6, -6, 0, 0][k], ay = c.y + [0, 0, 6, -6][k]; const gg = ganho(W, c, ax, ay); if (gg > bg) { bg = gg; bx = [1, -1, 0, 0][k]; by = [0, 0, 1, -1][k]; } } if (f.preda > 0.3 && !bx && !by) { bx = r() - 0.5; by = r() - 0.5; } return [bx * vel, by * vel]; }
  function passo(W) {
    const r = W.r, cel = W.cel, N = cel.length;
    // colônias: tamanho e centro
    const colT = new Map(), colX = new Map(), colY = new Map();
    for (const c of cel) if (c.col) { colT.set(c.col, (colT.get(c.col) || 0) + 1); colX.set(c.col, (colX.get(c.col) || 0) + c.x); colY.set(c.col, (colY.get(c.col) || 0) + c.y); }
    W.colTam = colT;
    // grade para vizinhança (predação)
    const G = new Map(), key = (x, y) => ((x / 10) | 0) * 1000 + ((y / 10) | 0);
    for (const c of cel) { const k = key(c.x, c.y); if (!G.has(k)) G.set(k, []); G.get(k).push(c); }
    // sombreamento: células fotossintetizantes acima tiram luz das de baixo (24 colunas x 16 faixas)
    const sh = Array.from({ length: 24 }, () => new Float32Array(16));
    for (const c of cel) if (c.f.foto > 0.1) sh[((c.x / 10) | 0) % 24][Math.min(15, (c.y / 10) | 0)] += c.f.foto;
    for (const col of sh) { let acc = 0; for (let b = 0; b < 16; b++) { const v = col[b]; col[b] = acc; acc += v; } }
    W.sombra = sh;
    for (const v of W.vents) v.n = 0;
    for (const c of cel) if (c.f.quimio > 0.1) for (const v of W.vents) { const dx = Math.min(Math.abs(c.x - v.x), W.w - Math.abs(c.x - v.x)); if (dx < 35 && c.y > W.h - 40) v.n += c.f.quimio; }
    const upt = 0.3 * W.O / (W.O + 400);
    let comido = 0; const colDir = new Map();
    const unid = c => c.col ? (colT.get(c.col) || 1) : 1;
    for (let i = 0; i < N; i++) {
      const c = cel[i]; if (c.e <= -99) continue; const f = c.f;
      c.idade++;
      // orgânicos da sopa
      const resp = c.mito ? 1 + 2.5 * (W.marcos.o2 ? 1 : W.aceptor) : 1;
      const u = upt * (1 + f.preda * 0.3); c.e += u * resp; comido += u;
      const ct0 = c.col ? (colT.get(c.col) || 1) : 1;
      // tecidos: num organismo com mitocôndria, cada função vira um tecido especializado
      const tec = c.mito && ct0 >= 6 ? ['foto', 'quimio', 'preda', 'mov', 'memb'].filter(k => f[k] >= 0.25).length : 0;
      const bonusTec = 1 + 0.15 * Math.min(tec, 4);
      const eMito = c.mito ? 1 + 0.6 * (W.marcos.o2 ? 1 : W.aceptor) : 1;
      c.e += ganho(W, c, c.x, c.y) * eMito * (ct0 >= 2 ? (1 + 0.12 * Math.min(ct0 - 1, 5)) * (W.marcos.o2 ? 1.15 : 1) * bonusTec : f.pen);
      // plasticidade epigenética: a célula regula seus genes conforme o ambiente (herdada por algumas gerações)
      { const e = c.ep, L = luz(W, c.y, c.x), Q = quim(W, c.x, c.y), U = uv(W, c.y);
        e.foto += ((f.foto > 0.05 ? 0.6 + 0.8 * clamp(L) : 1) - e.foto) * 0.02;
        e.quimio += ((f.quimio > 0.05 ? 0.6 + 0.8 * clamp(Q) : 1) - e.quimio) * 0.02;
        e.memb += ((0.8 + 0.8 * clamp(U * 4)) - e.memb) * 0.02;
        c.e -= 0.01 * Math.max(0, e.foto + e.quimio + e.memb - 3); }
      c.e -= 0.045 + (c.mito ? 0.0001 : 0.00025) * c.g.length + 0.03 * f.mov - 0.04 * f.memb + 0.03 * f.preda + 0.008 * f.genes + (c.mito ? 0.02 : 0);
      // predação
      // predação por tamanho: organismos grandes comem os bem menores (corrida armamentista)
      if (f.preda > 0.3 && r() < f.preda * 0.5 * bonusTec) {
        const lst = G.get(key(c.x, c.y)), su = ct0 * c.f.tam, rr = 6 + 1.5 * Math.sqrt(ct0);
        if (lst) for (const v of lst) { if (v === c || v.e <= -99 || v.sp === c.sp || (c.col && v.col === c.col)) continue; const nv = unid(v), sv = nv * v.f.tam;
          const pode = ct0 === 1 && nv === 1 ? v.f.tam <= c.f.tam * 1.2 : sv <= su * 0.6;
          if (pode && Math.abs(v.x - c.x) < rr && Math.abs(v.y - c.y) < rr) { c.e += (Math.max(0, v.e) * 0.6 + 1.5) * resp; v.e = -100;
            // "você é o que você come" (Doolittle, 1998): células complexas às vezes ficam com um gene da presa
            if (c.mito && r() < 0.03 && c.g.length < 520) { const k = FUN.filter(q => v.f[q] >= 0.3 && v.f.gene[q])[0]; if (k) { const ge = v.f.gene[k]; c.g = c.g + 'AA' + v.g.slice(ge.ini, ge.fim); c.f = fenotipo(W, c.g); especie(W, c, c); } }
            break; } }
      }
      // transferência horizontal de genes (bactérias pegam genes prontos das vizinhas)
      if (!c.mito && r() < 2e-4 && c.g.length < 500) {
        const lst = G.get(key(c.x, c.y));
        if (lst) for (const v of lst) { if (v === c || v.e <= -99 || v.sp === c.sp) continue; const k = FUN.filter(q => v.f[q] >= 0.3 && v.f.gene[q])[0]; if (!k) continue;
          const ge = v.f.gene[k]; c.g = c.g + 'AA' + v.g.slice(ge.ini, ge.fim); c.f = fenotipo(W, c.g); especie(W, c, c);
          if (!W.marcos.hgt) marco(W, 'hgt', 'Genes trocados entre vizinhas', 'Uma bactéria incorporou um gene pronto de outra espécie: transferência horizontal de genes, um mecanismo quase lamarckiano que é dominante entre os micróbios da Terra.', c);
          break; }
      }
      // endossimbiose: raríssimo, uma célula engolida sobrevive dentro de outra
      if ((!c.mito || (!c.cloro && W.r() < 0.5)) && r() < ((W.opt && W.opt.janelas ? 3e-6 : 1.5e-6) * (W.marcos.o2 ? 1.5 : 0.15) + 1e-5 * f.preda)) {
        const lst = G.get(key(c.x, c.y));
        if (lst) for (const v of lst) if (v !== c && v.e > -99 && v.sp !== c.sp && Math.abs(v.x - c.x) < 6 && Math.abs(v.y - c.y) < 6) { endo(W, c, v); break; }
      }
      // radiação
      if (r() < uv(W, c.y) * 0.03 * (1 - Math.min(1, f.memb * c.ep.memb))) c.e = -100;
      // vírus
      if (W.virus && c.sp === W.virus.sp && r() < 0.06) { if (c.imun && c.imun.includes(W.virus.id)) { } else if (r() < 0.8) c.e = -100; else if (!c.mito) { c.imun = (c.imun || []).concat(W.virus.id); if (!W.marcos.crispr) marco(W, 'crispr', 'Imunidade herdada', 'Bactérias que sobreviveram ao vírus guardaram um pedaço do genoma dele, e os filhos já nascem imunes, como no sistema CRISPR da Terra: um mecanismo genuinamente lamarckiano.', c); } }
      // movimento
      let dx = (r() - 0.5) * 0.8, dy = (r() - 0.5) * 0.8 + 0.08 * f.tam * (1 - Math.min(1, f.foto * 2)); // fotossintetizantes flutuam (como as cianobactérias com vesículas de gás)
      if (ct0 > 1) {
        // o organismo nada como um corpo só
        let d = colDir.get(c.col); if (!d) { d = f.mov > 0.05 ? direcao(W, c, f, r, 0.3 + 2.4 * f.mov * bonusTec) : [0, 0]; colDir.set(c.col, d); }
        const mx = colX.get(c.col) / ct0, my = colY.get(c.col) / ct0; dx = dx * 0.3 + d[0] + (mx - c.x) * 0.1; dy = dy * 0.3 + d[1] + (my - c.y) * 0.1;
      } else if (f.mov > 0.05) { const d = direcao(W, c, f, r, 0.3 + 2.4 * f.mov); dx += d[0]; dy += d[1]; }
      c.x = (c.x + dx + W.w) % W.w; c.y = clamp(c.y + dy, 1, W.h - 1);
      // reprodução
      if (c.e >= 10 && cel.length < 700) {
        c.e /= 2; let gb = c.g;
        // reprodução sexuada nas células complexas: mistura o genoma com um parceiro da mesma espécie
        if (c.mito && r() < 0.5) { const lst = G.get(key(c.x, c.y)); if (lst) for (const m of lst) if (m !== c && m.sp === c.sp && m.e > -99 && m.g !== c.g) { const p = (r() * Math.min(c.g.length, m.g.length)) | 0; gb = c.g.slice(0, p) + m.g.slice(p); if (!W.marcos.sexo) marco(W, 'sexo', 'Surge a reprodução sexuada', 'Células complexas passam a misturar seus genomas ao se reproduzir. Misturar genes acelera a adaptação e limpa mutações ruins (hipóteses da Rainha Vermelha e da catraca de Muller).', c); break; } }
        const g2 = muta(W, gb, c.dna);
        const fi = nasce(W, c, g2, (c.x + (r() - 0.5) * 3 + W.w) % W.w, clamp(c.y + (r() - 0.5) * 3, 1, W.h - 1), c.e);
        if (!c.dna && g2.length > 230 && r() < 0.03) { fi.dna = true; if (!W.marcos.dna) marco(W, 'dna', 'Uma linhagem passou a guardar o genoma em DNA', 'Com mais de 230 nucleotídeos, o RNA erra demais. O DNA, com T no lugar do U, é mais estável e reduz os erros de cópia.', fi); }
      }
      // morte natural, mais frequente quando o oceano está lotado (renova a população e acelera a evolução)
      if (r() < 0.003 + (cel.length > 600 ? 0.006 : 0)) c.e = -100;
      if (c.e < 0) c.e = -100;
    }
    W.cel = cel.filter(c => c.e > -99);
    // colônias dividem energia entre as células (divisão de trabalho primitiva)
    const colE = new Map(), colN = new Map();
    for (const c of W.cel) if (c.col) { colE.set(c.col, (colE.get(c.col) || 0) + c.e); colN.set(c.col, (colN.get(c.col) || 0) + 1); }
    for (const c of W.cel) if (c.col && colN.get(c.col) > 1) c.e = c.e * 0.5 + 0.5 * colE.get(c.col) / colN.get(c.col);
    W.O = Math.max(0, W.O - comido + W.organico * 40);
    // censo e marcos
    let fotoN = 0; for (const s of W.sp.values()) s.n = 0;
    for (const c of W.cel) { const s = W.sp.get(c.sp); s.n++; fotoN += c.f.foto * c.f.ef * (c.ep ? c.ep.foto : 1); const ct = c.col ? (colT.get(c.col) || 1) : 1; if (ct > s.colMax) s.colMax = ct; }
    for (const s of W.sp.values()) { if (s.n > s.pico) s.pico = s.n; if (s.n === 0 && !s.fim) s.fim = W.t; if (s.colMax >= 6) s.tipo = tipo(s.f, s.colMax); }
    for (const c of W.cel) {
      const f = c.f, ok = (k, t) => f[k] >= t && !W.marcos[k];
      if (ok('foto', 0.4)) marco(W, 'foto', 'Surge a fotossíntese', 'Uma célula com proteínas ricas em aminoácidos aromáticos passou a captar a luz da estrela.', c);
      if (ok('quimio', 0.4)) marco(W, 'quimio', 'Vida nas fontes hidrotermais', 'Proteínas ricas em cisteína, como os centros ferro-enxofre, tiram energia da química do fundo do mar.', c);
      if (ok('preda', 0.4)) marco(W, 'preda', 'O primeiro predador', 'Uma proteína com serina, histidina e aspartato, como as proteases, permite digerir outras células.', c);
      if (ok('mov', 0.4)) marco(W, 'mov', 'Células que nadam', 'Uma proteína longa, rica em hélices, funciona como um flagelo primitivo.', c);
      if (c.col && (colT.get(c.col) || 0) >= 6 && !W.marcos.multi) marco(W, 'multi', 'Multicelularidade', 'Células com proteínas adesivas, ricas em glicina, prolina, serina e treonina como o colágeno e as mucinas, ficam grudadas e vivem em colônia.', c);
    }
    // o oxigênio se acumula aos poucos, proporcional à biomassa fotossintetizante
    W.fotoT = Math.max(0, W.fotoT + fotoN / 250 - 0.05);
    if (W.fotoT > 60 && !W.marcos.o2 && !(W.opt && W.opt.semO2)) { marco(W, 'o2', 'O oxigênio começa a se acumular', 'Depois de muito tempo de fotossíntese, o gás liberado muda a atmosfera do planeta. Para quem não tem proteção, o oxigênio é veneno. Com o tempo, ele forma uma camada de ozônio que filtra a radiação.', null); crise(W); }
    extras(W);
    W.t++;
  }

  // ---------- catástrofes, crise do oxigênio, habitats e extinções ----------
  const CAT = {
    meteoro: ['Impacto de asteroide', 'Um asteroide de vários quilômetros atinge o planeta. A poeira escurece o céu por anos e o frio e a escuridão derrubam as cadeias de comida. Foi um impacto assim que acabou com os dinossauros.'],
    vulcao: ['Erupção de supervulcões', 'Derrames de lava e gases mudam o clima e envenenam a água.'],
    gelo: ['Glaciação global', 'O planeta congela quase inteiro: a luz mal chega ao oceano.'],
    flare: ['Supererupção da estrela', 'Uma explosão de radiação da anã vermelha esteriliza a superfície do oceano.'],
    virus: ['Epidemia viral', '']
  };
  function catastrofe(W, tipo, sevIn) {
    const r = W.r; let sev = 0.3 + r() * 0.6; const vul = new Map();
    // impactos seguem lei de potência: a maioria é pequena, poucos são do tamanho do que extinguiu os dinossauros
    if (tipo === 'meteoro') sev = 0.3 + 0.65 * Math.pow(r(), 3);
    if (sevIn != null) sev = sevIn; const fala = sev >= (tipo === 'vulcao' ? 0.5 : tipo === 'meteoro' ? 0.45 : 0.3);
    if (tipo === 'vulcao' && W.clima && typeof Clima !== 'undefined') Clima.lip(W.clima, sev);
    for (const c of W.cel) {
      if (!vul.has(c.sp)) vul.set(c.sp, 0.3 + r() * 1.1);
      let p = 0;
      if (tipo === 'meteoro') p = sev;
      else if (tipo === 'vulcao') p = sev * 0.6 * (c.y > W.h - 50 ? 0.5 : 1);
      else if (tipo === 'gelo') p = c.y < 40 ? sev : sev * 0.3;
      else if (tipo === 'flare') p = c.y < 45 ? sev * (1 - c.f.memb * 0.8) : 0.02;
      if (r() < Math.min(0.995, p * vul.get(c.sp))) c.e = -100;
    }
    W.cel = W.cel.filter(c => c.e > -99);
    if (tipo === 'meteoro') { W.escuro = 60; W.O += 1500; }
    if (tipo === 'vulcao') { W.escuro = 30; }
    if (tipo === 'gelo') { W.gelo = 220; }
    W.ultCat = { tipo, t: W.t };
    if (W.eco && typeof Eco !== 'undefined') Eco.catastrofe(W, tipo, sev);
    if (fala) W.cats.push({ tipo, t: W.t, sev });
    if (fala) W.ev.push({ k: 'cat:' + tipo, t: W.t, titulo: CAT[tipo][0], texto: CAT[tipo][1] + ` Cerca de ${Math.round(sev * 100)}% das células ${tipo === 'flare' ? 'perto da superfície ' : ''}morreram.`, sp: 0 });
  }
  function crise(W) {
    let m = 0; for (const c of W.cel) if (c.f.foto < 0.3 && c.f.memb < 0.3 && W.r() < 0.75) { c.e = -100; m++; }
    W.cel = W.cel.filter(c => c.e > -99); W.uv *= 0.3; W.ultCat = { tipo: 'o2', t: W.t };
  }
  function riqueza(W) { const ids = []; for (const s of W.sp.values()) if (s.n >= 2) ids.push(s.id); return ids; }
  function extras(W) {
    const r = W.r, o = W.opt || {};
    if (W.escuro > 0) W.escuro--; if (W.gelo > 0) W.gelo--; if (W.mutB > 0) W.mutB--;
    const idade = W.idade0 + W.t * 0.5, tect = o.tect !== false, lua = o.lua ?? 1;
    // ---- camada física do planeta ----
    // estações: a inclinação do eixo faz a luz variar ao longo do ano. Sem uma lua grande, a inclinação muda de forma caótica (Laskar, 1993)
    if (W.saz == null) W.saz = o.saz ?? 0.4;
    if (lua < 1 && W.t % 300 === 0) W.saz = lua === 0 ? 0.05 + 0.95 * r() : clamp((o.saz ?? 0.4) + (r() - 0.5) * 0.6, 0, 1);
    const fDia = { 8: 1, 24: 1, 240: 0.8, 0: 0.9 }[o.dia ?? 24] ?? 1;
    W.lz = fDia * (1 + 0.5 * W.saz * Math.sin(W.t * Math.PI / 20));
    // tectônica de placas: sem ela, as fontes hidrotermais se apagam aos poucos e o clima perde o termostato do carbono
    if (!tect && W.t % 10 === 0) for (const v of W.vents) { v.s0 = v.s0 ?? v.s; v.s = v.s0 * Math.exp(-(idade - W.idade0) / 4000); }
    if (!W.clima && tect && W.t > 0 && W.t % 1000 === 0) { W.O += 600; W.ev.push({ k: 'geo:junta', t: W.t, titulo: 'Um supercontinente se forma', texto: 'O movimento das placas junta os continentes num só, como a Pangeia. A costa diminui, o interior vira deserto e o clima fica mais extremo.', sp: 0 }); W.gelo = Math.max(W.gelo, 40); }
    if (!W.clima && tect && W.t % 1000 === 500) { W.O += 1500; W.mutB = 150; W.ev.push({ k: 'geo:parte', t: W.t, titulo: 'O supercontinente se parte', texto: 'Fendas abrem novos oceanos e mares rasos. Vulcões nas fendas devolvem nutrientes ao mar, e as populações separadas pelos continentes evoluem cada uma para um lado.', sp: 0 }); }
    // a estrela fica mais brilhante com a idade: em algum momento os oceanos começam a evaporar (estufa úmida) e depois fervem
    if (o.tEstufa && idade >= o.tEstufa) {
      if (!W.estufa) { W.estufa = true; W.ev.push({ k: 'geo:estufa', t: W.t, titulo: 'A estrela esquenta demais', texto: 'A estrela brilha cada vez mais forte com a idade. Os oceanos começam a evaporar e o vapor no ar prende ainda mais calor. Na Terra, isso deve começar daqui a cerca de 1 bilhão de anos.', sp: 0 }); }
      const h = clamp((idade - o.tEstufa) / (o.tEsteril - o.tEstufa));
      W.luz *= 1 - 0.0004; W.uv = Math.min(3, W.uv * 1.0004 + 0.0002);
      for (const c of W.cel) { const comp = c.mito || c.col; if (r() < (comp ? 0.002 + 0.03 * h : 0.006 * h * h)) c.e = -100; }
      W.cel = W.cel.filter(c => c.e > -99);
      if (idade >= o.tEsteril && W.cel.length) { W.cel.length = 0; W.ev.push({ k: 'geo:ferve', t: W.t, titulo: 'Os oceanos fervem', texto: 'O calor ficou grande demais: a água toda vira vapor e a última célula morre. O planeta volta a ser estéril.', sp: 0 }); }
    }
    // catástrofes aleatórias (taxas por época de meio milhão de anos)
    const cedo = idade < 700;
    // meteoritos pequenos caem o tempo todo e trazem fósforo e matéria orgânica (sem matar ninguém); asteroides grandes são raros
    W.O += cedo ? 2 : 0.3;
    if (cedo && !W.avisoMeteoritos && W.t > 40) { W.avisoMeteoritos = true; W.ev.push({ k: 'geo:meteoritos', t: W.t, titulo: 'Chuva de meteoritos', texto: 'Nesta fase jovem, pedrinhas do espaço caem o tempo todo. Quase todas são pequenas e não fazem mal: trazem água, matéria orgânica e fósforo, um ingrediente do RNA e do DNA que é raro na crosta.', sp: 0 }); }
    // impactos e derrames vulcânicos seguem leis de potência: frequentes e pequenos, raros e enormes
    if (r() < (cedo ? 1 / 600 : 1 / 200)) catastrofe(W, 'meteoro', cedo ? 0.05 + 0.9 * Math.pow(r(), 3) : 0.02 + 0.95 * Math.pow(r(), 5));
    else if (r() < (o.vulcao || 0) / 80) catastrofe(W, 'vulcao', 0.03 + 0.9 * Math.pow(r(), 4));
    else if (r() < (o.frio ? 1 / 7000 : 1 / 20000) * (tect ? 0.6 : 2) * (0.6 + W.saz) && !o.vapor) catastrofe(W, 'gelo');
    else if (o.anaVermelha && r() < 1 / 1500) catastrofe(W, 'flare');
    // vírus: "mate o vencedor" (atacam a espécie mais abundante)
    if (W.virus && W.t - W.virus.t > 60) W.virus = null;
    if (!W.virus && W.cel.length > 150 && r() < 1 / 900) { let top = null; for (const s of W.sp.values()) if (!top || s.n > top.n) top = s; if (top && top.n > 40) { W.virus = { id: (W.nvir = (W.nvir || 0) + 1), sp: top.id, t: W.t }; W.ev.push({ k: 'cat:virus', t: W.t, titulo: 'Epidemia viral', texto: `Um vírus ataca a espécie mais abundante, ${top.nome}. Na hipótese "mate o vencedor", vírus impedem que uma só espécie domine e ajudam a manter a diversidade.`, sp: top.id }); W.ultCat = { tipo: 'virus', t: W.t }; } }
    if (W.t % 10 !== 0) return;
    // registro fóssil
    const ids = riqueza(W); W.hist.push([W.t, ids.length + (W.ecoN || 0), W.cel.length]); if (W.hist.length > 1500) W.hist = W.hist.filter((_, i) => i % 2 === 0);
    W.snaps.push({ t: W.t, ids }); if (W.snaps.length > 8) W.snaps.shift();
    // extinção: compara com o maior momento das últimas 8 amostras (40 milhões de anos)
    let pk = null; for (const sn of W.snaps) if (!pk || sn.ids.length > pk.ids.length) pk = sn;
    const atual = new Set(ids), ultima = W.ext[W.ext.length - 1];
    if (pk && pk.ids.length >= 4 && (!ultima || W.t - ultima.t > 200)) {
      const perdidas = pk.ids.filter(id => !atual.has(id) && !(W.sp.get(id).n > 0)).length, frac = perdidas / pk.ids.length;
      if (frac >= 0.5) {
        const c = W.ultCat && W.t - W.ultCat.t <= 80 ? W.ultCat.tipo : null;
        const causa = c === 'o2' ? 'crise do oxigênio' : c === 'anoxia' ? 'oceanos sem oxigênio' : c && CAT[c] ? CAT[c][0].toLowerCase() : c ? String(c) : 'sem causa externa: competição e mudanças no ecossistema';
        const sob = [...W.sp.values()].filter(s => s.n > 0).sort((a, b) => b.n - a.n).slice(0, 3).map(s => s.nome);
        const e = { n: W.ext.length + 1, t: W.t, perda: frac, antes: pk.ids.length, causa, massa: frac >= 0.75, sob, rec: null, pico: pk.ids.length };
        W.ext.push(e); W.ev.push({ k: 'extincao', t: W.t, titulo: (e.massa ? 'Extinção em massa' : 'Extinção') + ` nº ${e.n}`, texto: `${Math.round(frac * 100)}% das espécies desapareceram. Causa provável: ${causa}.${sob.length ? ' Sobreviventes que dominam agora: ' + sob.join(', ') + '.' : ''}`, sp: 0 });
      }
    }
    for (const e of W.ext) if (e.rec == null && ids.length >= e.pico) e.rec = W.t - e.t;
    // habitats
    const multi = [...W.sp.values()].filter(s => s.n > 0 && s.colMax >= 6);
    const terraOk = (W.uv < 0.15 || W.marcos.o2) && o.temTerra;
    if (terraOk && !W.eco) for (const s of multi) {
      if (!W.marcos.terraP && s.f.foto >= 0.2 && r() < [0.01, 0.05, 1][lua * 2]) { s.terrestre = true; marco(W, 'terraP', o.congelado ? 'A vida conquista o gelo' : 'A vida conquista a terra firme', o.congelado ? 'Algas multicelulares passam a viver presas ao gelo, como as algas do gelo marinho da Terra. (Hipótese científica)' : 'Com a camada de ozônio filtrando a radiação, seres multicelulares fotossintetizantes saem da água e cobrem os continentes.', { sp: s.id }); }
      else if (W.marcos.terraP && !W.marcos.terraA && (s.f.preda >= 0.25 || s.f.mov >= 0.3) && r() < [0.01, 0.05, 1][lua * 2]) { s.terrestre = true; marco(W, 'terraA', o.congelado ? 'Animais sobem para o gelo' : 'Os primeiros animais saem da água', 'Seres que comem ou se movem seguem as algas para fora da água.', { sp: s.id }); }
    }
    if (W.marcos.terraP) W.terra = Math.min(1, W.terra + 0.004);
    if (o.nuvens && !W.marcos.nuvem) { const cand = [...W.sp.values()].find(s => s.n > 20 && s.f.memb >= 0.35 && s.f.mov < 0.3); if (cand && r() < 0.01) { cand.nuvem = true; marco(W, 'nuvem', 'Vida nas nuvens', 'Células leves e resistentes, levadas pelo vento, passam a viver nas gotículas das nuvens da atmosfera densa. (Especulação com base científica: hipótese já proposta para Vênus.)', { sp: cand.id }); } }
    if (!W.marcos.animal && !W.eco) { const a = multi.find(s => s.mito && (s.f.preda >= 0.3 || s.f.mov >= 0.3) && s.n >= 6); if (a) marco(W, 'animal', 'Os primeiros animais', 'Organismos com mitocôndria, muitas células e tecido muscular ou digestivo passam a nadar e caçar: os primeiros seres que podemos chamar de animais.', { sp: a.id }); }
    // depois dos primeiros, outros animais e plantas também se adaptam à terra firme
    if (W.marcos.terraA && !W.eco) for (const s of multi) if (!s.terrestre && r() < 0.01) s.terrestre = true;
    // extrapolação: corpos grandes, móveis, caçadores e com sentidos favorecem um sistema nervoso centralizado
    if (!W.marcos.intel && !W.eco) { const cand = multi.find(s => s.mito && s.colMax >= 28 && s.f.mov >= 0.3 && s.f.preda >= 0.25 && s.n >= 25); if (cand) { cand.intelT = (cand.intelT || 0) + 1; if (cand.intelT > 30) { cand.intel = true; marco(W, 'intel', 'Um cérebro primitivo', (o.escuro ? 'Num mundo sem luz, uma espécie grande e caçadora passa a perceber tudo por sons e vibrações, como os eridianos de Devoradores de Estrelas. ' : 'Uma espécie grande, nadadora e caçadora desenvolve um sistema nervoso centralizado para coordenar o corpo e os sentidos, como polvos e vertebrados na Terra. ') + '(Extrapolação com base científica: inteligência não é garantida, mas essas pressões a favorecem.)', { sp: cand.id }); } } }
    // extrapolação: inteligência em terra firme, com oxigênio para o fogo, pode virar tecnologia
    if (W.marcos.intel && !W.marcos.tec && !W.eco) { const sp = [...W.sp.values()].find(s => s.intel && s.n > 0 && s.terrestre); if (sp && W.marcos.o2) { sp.tecT = (sp.tecT || 0) + 1; if (sp.tecT > 40) marco(W, 'tec', 'Uma espécie inteligente começa a usar ferramentas', 'Em terra firme, com oxigênio no ar para manter o fogo, uma espécie de cérebro grande passa a fabricar ferramentas. Na Terra, foi o caminho que levou aos humanos. (Extrapolação com base científica: fogo e metalurgia são muito difíceis debaixo d\'água.)', { sp: sp.id }); } }
    if (o.seco && !W.marcos.lago) { const q = W.cel.filter(c => c.f.quimio > 0.3).length; W.lagoT = q > 60 ? W.lagoT + 1 : 0; if (W.lagoT > 40) marco(W, 'lago', 'Um lago criado pela vida', 'Micróbios que transformam gás carbônico e hidrogênio em metano liberam água. Ao longo de milhões de anos, ela se acumula num lago na superfície. (Hipótese científica em escala local.)', null); }
  }

  function endo(W, c, v) {
    // genes da engolida passam para o hospedeiro (transferência de genes do endossimbionte)
    const gv = v.f.foto >= 0.3 ? v.f.gene.foto : (v.f.gene.quimio || v.f.gene.memb || v.f.gene.mov);
    const vira = v.f.foto >= 0.3 && c.mito ? 'cloro' : 'mito';
    if (vira === 'cloro' && c.cloro) return;
    v.e = -100; c.e += 8;
    const seg = gv ? v.g.slice(gv.ini, gv.fim) : '';
    c.g = (c.g + 'AA' + seg).slice(0, 560); c.f = fenotipo(W, c.g);
    if (vira === 'mito') c.mito = true; else c.cloro = true;
    c.col = 0; especie(W, c, c);
    const k = vira === 'mito' ? 'mito' : 'cloro';
    if (!W.marcos[k]) marco(W, k, vira === 'mito' ? 'Nasce a mitocôndria' : 'Nasce o cloroplasto',
      vira === 'mito' ? 'Uma célula engoliu outra, e a engolida sobreviveu lá dentro. Ela vira uma fábrica de energia que respira, como as mitocôndrias da Terra (teoria de Lynn Margulis). Agora corpos com muitas células são possíveis.' + (W.marcos.o2 ? '' : ' Mas sem oxigênio no ar, a vantagem ainda é pequena.')
        : 'Uma célula com mitocôndria engoliu uma alga, e a alga virou um cloroplasto. O hospedeiro passa a fazer fotossíntese, como as plantas e algas da Terra.', c);
  }
  function marco(W, k, titulo, texto, c) { W.marcos[k] = W.t; W.ev.push({ k, t: W.t, titulo, texto, sp: c ? c.sp : 0 }); }
  return { criar, passo, fenotipo, tipo, FUN, espectro, eficiencia, catastrofe, genes: f => f.genes };
})();
if (typeof module !== 'undefined') module.exports = Celulas;
