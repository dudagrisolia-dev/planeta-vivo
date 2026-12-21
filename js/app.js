{
const $ = i => document.getElementById(i);
const STARS = { M: { n: 'anã vermelha', L: 0.04, c: [255, 150, 100], uv: 2.5, life: 15000, vida: 1e6, pico: 780 }, K: { n: 'estrela laranja', L: 0.3, c: [255, 200, 140], uv: 0.8, life: 15000, vida: 30000, pico: 640 }, G: { n: 'estrela amarela', L: 1, c: [255, 246, 228], uv: 1, life: 10000, vida: 10000, pico: 520 }, F: { n: 'estrela branca', L: 2.5, c: [215, 228, 255], uv: 1.8, life: 3000, vida: 3000, pico: 470 } };
const WN = ['seco', 'pouca água', 'água como a Terra', 'oceânico'], AN = ['fina', 'como a da Terra', 'densa'], SPN = ['', 'Lento', 'Normal', 'Rápido', 'Muito rápido', 'Máximo'];
const NUC = { au: 0.32, eq: 0.5, gc: 0.68 };
const st = { star: 'G', bin: '1', dist: 76, mass: 4, water: '2', atm: '1', nuc: 'eq', cod: 'terra', imag: '1', solv: 'auto', mod: 'janelas', orig: 'local', speed: 3, dia: '24', incl: '23', lua: '2', nome: '', hist: '0' };
const nm = () => (st.nome || '').trim();
const dAU = t => 0.03 * Math.pow(10, t / 50);
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
// ---------- motor de plausibilidade: que química este planeta permite? ----------
const SOLV = [
  { id: 'agua', nome: 'Água', fus: 273, eb: 373, dh: 40700, tc: 647, ev: 1, tag: '🔬', imag: 0, nota: 'a única química com vida conhecida' },
  { id: 'amonia', nome: 'Amônia', fus: 195, eb: 240, dh: 23350, tc: 405, ev: 0.35, tag: '🧪', imag: 1, nota: 'hipótese levada a sério; lembra o mundo dos eridianos' },
  { id: 'metano', nome: 'Metano', fus: 91, eb: 112, dh: 8190, tc: 191, ev: 0.08, tag: '✨', imag: 2, nota: 'como em Titã; membranas provavelmente não se formam' },
  { id: 'acido', nome: 'Ácido sulfúrico nas nuvens', ev: 0.15, tag: '✨', imag: 2, nuvem: true, nota: 'bases do RNA resistem a ele em laboratório' }
];
function bioquimica(T, a, m, w) {
  const Patm = [0.1, 1, 30][a] * Math.pow(clamp(m, 0.3, 3), 0.5);
  return SOLV.map(s => {
    let liq, Tl, faixa;
    if (s.nuvem) { liq = a === 2 && T > 330; Tl = 300; faixa = liq ? 'gotículas numa camada de nuvens temperada' : 'precisa de atmosfera densa e superfície quente'; }
    else {
      const eb = Math.min(s.tc, 1 / (1 / s.eb - 8.314 * Math.log(Patm) / s.dh));
      liq = w > 0 && T >= s.fus && T <= eb; Tl = T;
      if (s.id === 'agua' && w > 0 && T < s.fus && T > 150 && +st.imag >= 1) { liq = true; Tl = 273; faixa = 'sob o gelo, aquecida por dentro do planeta'; }
      else faixa = `líquida de ${Math.round(s.fus - 273)} a ${Math.round(eb - 273)} °C nesta pressão` + (w === 0 ? ', mas o planeta é seco' : '');
    }
    const vel = Math.min(1, Math.exp(-1200 * (1 / Tl - 1 / 300)));
    return { ...s, liq, vel, faixa, score: liq ? s.ev * vel : 0, livre: +st.imag >= s.imag };
  });
}
function calc() {
  const s = STARS[st.star], m = st.mass * 0.25, d = dAU(st.dist); const Lt = s.L * (st.bin === '3' ? 2 : 1); const S = Lt / (d * d);
  let a = +st.atm; const small = m < 0.5; if (small) a = Math.max(0, a - 1); const gh = [8, 33, 90][a] * (small ? 0.5 : 1); const T = 255 * Math.pow(S, 0.25) + gh; const w = +st.water;
  const reg = w === 0 ? 'dry' : T < 273 ? 'frozen' : T > 373 ? 'steam' : 'liquid';
  const tf = Math.exp(-(((T - 300) / 45) ** 2)), wf = [0, 0.6, 1, 1][w];
  const sub = reg === 'dry' && +st.imag >= 1 && T > 240 && T < 400;
  const dens = reg === 'liquid' ? 0.25 + 0.35 * tf * wf : reg === 'frozen' && +st.imag >= 1 ? (T > 200 ? 0.3 : 0.22) : sub ? 0.24 : 0;
  const mut = Math.min(0.0015, Math.max(0.00005, 0.00024 * s.uv * Math.sqrt(Math.min(4, Math.max(0.2, S))) * [2, 1, 0.6][a]));
  const lock = (st.star === 'M' && d < 0.25) || (st.star === 'K' && d < 0.15);
  const bio = bioquimica(T, a, m, w); let solv = null, dens2 = dens;
  const forc = st.solv !== 'auto' && bio.find(b => b.id === st.solv && b.liq && b.livre);
  if (forc) { solv = forc.id; dens2 = forc.id === 'agua' ? (dens || 0.3) : 0.22 + 0.3 * forc.score; }
  else if (dens > 0) solv = 'agua';
  else { const alt = bio.filter(b => b.id !== 'agua' && b.livre && b.score > 0).sort((p, q) => q.score - p.score)[0]; if (alt) { solv = alt.id; dens2 = 0.22 + 0.3 * alt.score; } }
  // física: tectônica, dia, e o tempo até a estrela esquentar demais (brilho cresce com a idade, Gough 1981; estufa úmida perto de 1,1× a luz da Terra, Kasting 1993)
  const tect = m >= 0.5 && w > 0, dia = lock ? '0' : st.dia;
  let tEstufa = null, tEsteril = null;
  if (solv === 'agua' && !sub && reg !== 'frozen') { const tn = 0.457 * s.vida, tx = x => tn * (1 - (S / x - 1) / 0.4); tEstufa = Math.max(1200, tx(1.1)); tEsteril = Math.max(tEstufa + 800, tx(1.3)); if (tEstufa >= s.life) tEstufa = tEsteril = null; }
  return { tect, dia, tEstufa, tEsteril, s, m, d, Lt, S, T, reg, dens: dens2, mut, lock, a, sub, bio, solv, solvB: bio.find(b => b.id === solv), hzIn: Math.sqrt(Lt / 1.1), hzOut: Math.sqrt(Lt / 0.36), tc: 100 * Math.sqrt(m), maxAge: s.life, small };
}
let P = calc();
// parâmetros da simulação de vida a partir do planeta
function simParams() {
  const Tc = clamp(P.T, 240, 370), mr = P.mut / 0.00024, frozen = P.reg === 'frozen', alt = P.solv && P.solv !== 'agua';
  if (alt) {
    const v = P.solvB.vel, lz = P.solv === 'acido' ? clamp(Math.sqrt(P.S), 0.3, 2) : P.solv === 'metano' ? 0.1 : P.a === 2 ? 0.05 : clamp(Math.sqrt(P.S), 0.2, 1.5);
    return {
      seed: 1 + Math.floor(Math.random() * 999999), codigo: 'sorteado', gc: NUC[st.nuc], solv: P.solv,
      forma: clamp((0.003 + 0.006 * P.dens) * v, 0.0002, 0.012), hidro: clamp(0.0015 * v, 0.0002, 0.006),
      mu: clamp(0.01 * Math.pow(mr, 0.7), 0.003, 0.06), hasteMin: 5, pico: P.s.pico, luz: lz,
      uv: { amonia: 0.2, metano: 0.05, acido: 0.6 }[P.solv], quimio: P.solv === 'acido' ? 0 : clamp(0.6 + 0.4 * P.m, 0.5, 1.8), organico: P.dens,
      muCel: clamp(0.004 * Math.sqrt(mr), 0.0015, 0.02), maxT: Math.floor((P.maxAge - P.tc) / 0.5), tc: P.tc, aceptor: { amonia: 0.2, metano: 0.05, acido: 0.25 }[P.solv],
      opt: { imag: st.imag, dia: +P.dia, saz: Math.sin(+st.incl * Math.PI / 180), lua: [0, 0.5, 1][+st.lua], tect: P.tect, tEstufa: P.tEstufa, tEsteril: P.tEsteril, janelas: st.mod === 'janelas', escuro: escuro(), corpoSemO2: +st.imag >= 2, vulcao: P.m, frio: false, vapor: P.solv === 'acido', anaVermelha: st.star === 'M', temTerra: false, semO2: true, semMemb: P.solv === 'metano', nuvens: false, seco: false }
    };
  }
  return {
    seed: 1 + Math.floor(Math.random() * 999999), codigo: st.cod, gc: NUC[st.nuc],
    forma: clamp((0.003 + 0.006 * P.dens) * Math.exp((Tc - 300) / 60), 0.0015, 0.012),
    hidro: clamp(0.0015 * Math.exp((Tc - 300) / 40), 0.0008, 0.006),
    mu: clamp(0.01 * Math.pow(mr, 0.7), 0.003, 0.06), hasteMin: P.T > 340 ? 6 : 5,
    pico: P.s.pico, luz: P.sub ? 0 : frozen ? 0.02 : clamp(Math.sqrt(P.S), 0.3, 2.5) * (P.a === 2 ? 0.8 : 1),
    uv: frozen || P.sub ? 0 : clamp(P.s.uv * [2, 1, 0.6][P.a] * Math.sqrt(Math.min(4, P.S)) * 0.4, 0, 3),
    quimio: clamp(0.6 + 0.4 * P.m, 0.5, 1.8), organico: P.dens, muCel: clamp(0.004 * Math.sqrt(mr), 0.0015, 0.02),
    maxT: Math.floor((P.maxAge - P.tc) / 0.5), tc: P.tc, aceptor: 0.1, solv: 'agua',
    opt: { imag: st.imag, dia: +P.dia, saz: Math.sin(+st.incl * Math.PI / 180), lua: [0, 0.5, 1][+st.lua], tect: P.tect, tEstufa: P.tEstufa, tEsteril: P.tEsteril, janelas: st.mod === 'janelas', escuro: escuro(), vulcao: P.m, frio: P.T < 275, vapor: P.reg === 'steam', anaVermelha: st.star === 'M', temTerra: P.reg === 'liquid' || (P.reg === 'frozen' && +st.imag >= 1), congelado: P.reg === 'frozen', nuvens: P.a === 2 && +st.imag >= 2 && P.reg !== 'dry', seco: P.sub }
  };
}
// ---------- textura do planeta ----------
const TW = 512, TH = 256;
function h3(x, y, z, s) { let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 144665) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vn(x, y, z, s) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf); const L = (a, b, t) => a + (b - a) * t; const c = (i, j, k) => h3(xi + i, yi + j, zi + k, s); return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w); }
function fbm(x, y, z, s, o) { let a = 0, f = 1, am = 0.5, t = 0; for (let i = 0; i < o; i++) { a += vn(x * f, y * f, z * f, s + i) * am; t += am; f *= 2; am *= 0.5; } return a / t; }
function tex(seed, sc, o) { const t = new Float32Array(TW * TH); for (let j = 0; j < TH; j++) { const la = (j + 0.5) / TH * Math.PI - Math.PI / 2; for (let i = 0; i < TW; i++) { const lo = i / TW * 2 * Math.PI; const x = Math.cos(la) * Math.cos(lo), y = Math.sin(la), z = Math.cos(la) * Math.sin(lo); t[j * TW + i] = fbm(x * sc + 5, y * sc + 5, z * sc + 5, seed, o); } } return t; }
const HT = tex(11, 1.6, 6), CL = tex(99, 2.6, 4), CR = tex(7, 7, 2), HT0 = Float32Array.from(HT), HTS = Float32Array.from(HT).sort();
// continentes que andam: o relevo vem das placas do motor de clima, mantendo a mesma fração de terra
let placasUlt = null, climaAtual = null, climaHist = null;
const TLAT = new Float32Array(TH), TLON = new Float32Array(TW); for (let j = 0; j < TH; j++) TLAT[j] = (j + 0.5) / TH * Math.PI - Math.PI / 2; for (let i = 0; i < TW; i++) TLON[i] = i / TW * 2 * Math.PI - Math.PI;
let placasT = 0;
function placas(pl) {
  if (!pl || !pl.length || !pl.every(p => Array.isArray(p) && p.length >= 3)) return;
  const agora = performance.now(); if (placasUlt && agora - placasT < 1500) return;
  if (placasUlt && placasUlt.length === pl.length && pl.every((p, k) => Math.abs(p[0] - placasUlt[k][0]) + Math.abs(p[1] - placasUlt[k][1]) < 4)) return;
  placasT = agora; placasUlt = pl.map(p => p.slice()); const N = TW * TH, D = Math.PI / 180;
  // campo das placas calculado em meia resolução (rápido) e somado ao relevo fino
  const w2 = TW >> 1, h2 = TH >> 1, G = new Float32Array(w2 * h2), P2 = pl.map(([lo, la, r]) => [Math.sin(la * D), Math.cos(la * D), lo * D, 1 / (r * D)]);
  for (let j = 0; j < h2; j++) { const la = TLAT[j * 2], sl = Math.sin(la), cl = Math.cos(la); for (let i = 0; i < w2; i++) { const lo = TLON[i * 2]; let m = -1.5; for (const [s2, c2, l2, ir] of P2) { const cd = sl * s2 + cl * c2 * Math.cos(lo - l2), v = 1 - Math.acos(cd > 1 ? 1 : cd < -1 ? -1 : cd) * ir; if (v > m) m = v; } G[j * w2 + i] = m; } }
  const F = new Float32Array(N); let mn = 1e9, mx = -1e9;
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const k = j * TW + i, v = G[(j >> 1) * w2 + (i >> 1)] + 0.9 * (HT0[k] - 0.5); F[k] = v; if (v < mn) mn = v; if (v > mx) mx = v; }
  // transforma por quantis (histograma) para manter a mesma fração de terra e mar
  const NB = 2048, hist = new Uint32Array(NB), sc = (NB - 1) / (mx - mn || 1); for (let k = 0; k < N; k++) hist[((F[k] - mn) * sc) | 0]++;
  const cdf = new Float32Array(NB); let acc = 0; for (let b = 0; b < NB; b++) { cdf[b] = acc + hist[b] / 2; acc += hist[b]; }
  for (let k = 0; k < N; k++) { const q = cdf[((F[k] - mn) * sc) | 0] / N; HT[k] = HTS[Math.min(N - 1, (q * N) | 0)]; }
}
const sorted = Float32Array.from(HT).sort(); const q = f => sorted[Math.min(sorted.length - 1, Math.floor(f * sorted.length))];
const SEA = [null, q(0.3), q(0.62), q(0.92)];
const N = 448, R = 146, CX = 224, CY = 235, off = document.createElement('canvas'); off.width = off.height = N; const ox = off.getContext('2d'), img = ox.createImageData(N, N);
const pix = []; const Ld = [-0.78, -0.12, 0.62]; { const l = Math.hypot(...Ld); Ld[0] /= l; Ld[1] /= l; Ld[2] /= l; }
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (x - CX) / R, ny = (y - CY) / R, r2 = nx * nx + ny * ny; if (r2 >= 1) continue; const nz = Math.sqrt(1 - r2); const lat = Math.asin(-ny), lon = Math.atan2(nx, nz); const v = Math.min(TH - 1, Math.floor((lat + Math.PI / 2) / Math.PI * TH)); const dl = nx * Ld[0] + ny * Ld[1] + nz * Ld[2]; pix.push(y * N + x, v, lon / (2 * Math.PI), Math.max(0, Math.min(1, dl * 1.1 + 0.05)), lat); }
const NP = pix.length / 5;
const mix = (a, b, t) => a + (b - a) * t;
let extN = 0, extM = 0, marchaPedida = false, marchaLista = null, perfilDom = null, envHist = [], geoN = {}, fimR = null, fimCalor = false, rot = 0, cloudRot = 0, lifeK = 0, lifeCol = [20, 110, 112], o2 = false, terraK = 0, terraCol = [70, 120, 60], lago = false, nuvemVida = false;
function render(age) {
  const d = img.data; const reg = fimR === 'calor' ? 'steam' : fimR === 'gelo' ? 'frozen' : P.reg, w = +st.water, k = Math.min(1, Math.max(0, age / P.tc)); const marAlt = P.solv === 'amonia' || P.solv === 'metano'; const sea = fimR ? null : reg === 'steam' && !marAlt ? null : w === 0 && lago ? q(0.05) : SEA[w]; const sc = P.s.c;
  const Tbs = climaAtual && Array.isArray(climaAtual.Tb) && climaAtual.Tb.length === 18 && Array.isArray(climaAtual.Pb) && phase !== 'setup' && P.reg === 'liquid' && !fimR ? climaAtual.Tb : null, Pbs = Tbs ? climaAtual.Pb : null, Tg = climaAtual && phase !== 'setup' && P.reg === 'liquid' ? climaAtual.T + 273.15 : P.T, bola = climaAtual && climaAtual.gelo && P.reg === 'liquid' && phase !== 'setup'; const capLat = bola ? 0 : Math.PI / 2 * Math.min(1, Math.max(0.12, (Tg - 250) / 60)); const cA = k < 1 || fimR === 'gelo' ? 0 : reg === 'steam' ? 0.85 : reg === 'liquid' ? 0.35 + (P.a === 2 ? 0.15 : 0) : reg === 'frozen' ? 0.15 : P.a === 2 ? 0.25 : 0;
  for (let p = 0; p < NP; p++) {
    const o = p * 5, idx = pix[o], v = pix[o + 1], ul = pix[o + 2], sh = pix[o + 3], lat = pix[o + 4];
    let u = ul + rot; u -= Math.floor(u); const i = v * TW + Math.floor(u * TW) % TW, h = HT[i]; let r, g, b, em = 0, fr, fg, fb;
    const isSea = sea !== null && h < sea;
    const bi = Tbs ? Math.max(0, Math.min(17, Math.round((lat * 57.2958 + 85) / 10))) : 0;
    let iced = reg === 'frozen' || bola || (Tbs ? Tbs[bi] + (h - 0.5) * 12 < (isSea ? -10 : -5) : reg === 'liquid' && Math.abs(lat) > capLat + (h - 0.5) * 0.6);
    if (P.lock && reg === 'liquid') { const c = Math.cos((u - 0.75) * 2 * Math.PI); if (c < -0.15 + (h - 0.5) * 0.9) iced = true; }
    if (fimR === 'gelo') { fr = 196 + h * 40; fg = 204 + h * 36; fb = 218 + h * 30; }
    else if (isSea && marAlt && k >= 1) { const dd = (sea - h) / 0.25; const A0 = P.solv === 'amonia' ? [70, 120, 125] : [70, 56, 34], A1 = P.solv === 'amonia' ? [26, 60, 72] : [30, 22, 14]; fr = mix(A0[0], A1[0], dd); fg = mix(A0[1], A1[1], dd); fb = mix(A0[2], A1[2], dd); if (lifeK > 0) { fr = mix(fr, lifeCol[0], lifeK * 0.4); fg = mix(fg, lifeCol[1], lifeK * 0.4); fb = mix(fb, lifeCol[2], lifeK * 0.4); } }
    else if (isSea) { if (iced) { fr = 212; fg = 230; fb = 244; } else { const dd = (sea - h) / 0.25; fr = mix(40, 14, dd); fg = mix(96, 44, dd); fb = mix(165, 104, dd); if (lifeK > 0) { const kk = lifeK * (0.35 + 0.4 * (1 - dd)); fr = mix(fr, lifeCol[0], kk); fg = mix(fg, lifeCol[1], kk); fb = mix(fb, lifeCol[2], kk); } } }
    else if (reg === 'steam') { fr = 176; fg = 124; fb = 82; }
    else if (iced) { fr = 205; fg = 210; fb = 220; }
    else { const e = Math.min(1, (h - (sea ?? 0.3)) * 4), seco = Pbs ? Math.max(0, Math.min(1, (0.7 - Pbs[bi]) / 0.5)) : 0; fr = mix(176, 104, e); fg = mix(128, 80, e); fb = mix(84, 66, e); if (seco > 0) { fr = mix(fr, 214, seco * 0.6); fg = mix(fg, 172, seco * 0.6); fb = mix(fb, 110, seco * 0.6); } if (terraK > 0) { const kv = terraK * Math.max(0, 0.9 - e * 0.8) * (0.6 + 0.4 * CR[i]) * (1 - 0.85 * seco); fr = mix(fr, terraCol[0], kv); fg = mix(fg, terraCol[1], kv); fb = mix(fb, terraCol[2], kv); } }
    if (k < 1) { const cr = CR[i]; const lava = Math.max(0, 1 - Math.abs(cr - 0.5) * 7) * (1 - k); r = mix(48, fr, k); g = mix(22, fg, k); b = mix(14, fb, k); em = lava; } else { r = fr; g = fg; b = fb; }
    const cl = cA ? Math.min(1, Math.max(0, (CL[v * TW + Math.floor(((u + cloudRot) % 1) * TW) % TW] - 0.53) * 7)) * cA * 1.6 : 0;
    const cc = P.solv === 'acido' ? [236, 214, 150] : nuvemVida ? [240, 220, 170] : [250, 250, 252]; r = mix(r, cc[0], Math.min(1, cl)); g = mix(g, cc[1], Math.min(1, cl)); b = mix(b, cc[2], Math.min(1, cl));
    const L = 0.04 + 0.96 * sh + (isSea && !iced && k >= 1 ? Math.pow(sh, 24) * 0.6 : 0); const pp = idx * 4;
    d[pp] = Math.min(255, r * L * sc[0] / 255 + em * 255); d[pp + 1] = Math.min(255, g * L * sc[1] / 255 + em * 120); d[pp + 2] = Math.min(255, b * L * sc[2] / 255 + em * 30); d[pp + 3] = 255;
  }
  ox.putImageData(img, 0, 0);
}
const pc = $('pc'), px = pc.getContext('2d'); const starsBg = []; { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 160; i++) starsBg.push([r() * 640, r() * 640, r() * 1.3 + 0.3, r()]); }
function sun(x, y, rad, c) { const g = px.createRadialGradient(x, y, 0, x, y, rad * 4); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(0.25, `rgba(${c},0.9)`); g.addColorStop(1, `rgba(${c},0)`); px.fillStyle = g; px.beginPath(); px.arc(x, y, rad * 4, 0, 7); px.fill(); }
function scene(age) {
  px.clearRect(0, 0, 640, 640); for (const s of starsBg) { px.fillStyle = `rgba(220,230,255,${0.3 + s[3] * 0.6})`; px.fillRect(s[0], s[1], s[2], s[2]); }
  const c = fimR === 'gelo' ? '235,242,255' : P.s.c.join(','), rad = fimR === 'gelo' ? 2.2 : Math.max(5, Math.min(30, 11 * Math.sqrt(P.s.L) / P.d)) * (fimR === 'calor' ? 1.4 : 1);
  if (st.bin === '3') { sun(10, 300, rad * 0.85, c); sun(34, 372, rad * 0.85, c); } else sun(14, 330, rad, c);
  if (st.bin === '2') sun(604, 560, 2.4, c);
  render(age); px.save(); px.imageSmoothingEnabled = true; px.drawImage(off, 0, 0, 640, 640); px.restore();
  const k = Math.min(1, age / P.tc); const ac = fimR === 'gelo' ? '200,210,230' : fimR === 'calor' ? '235,190,130' : k < 1 ? '255,110,40' : o2 ? '120,180,255' : P.a === 2 ? (P.reg === 'steam' ? '235,190,130' : '200,215,240') : P.a === 1 ? '110,170,255' : '150,170,200'; const aa = fimR === 'gelo' ? 0.05 : k < 1 ? 0.35 * (1 - k) + 0.1 : [0.12, 0.35, 0.6][P.a] + (o2 ? 0.1 : 0);
  const SR = R * 640 / N, SC = CY * 640 / N; const g = px.createRadialGradient(320, SC, SR * 0.9, 320, SC, SR * 1.1); g.addColorStop(0, `rgba(${ac},0)`); g.addColorStop(0.43, `rgba(${ac},${aa})`); g.addColorStop(1, `rgba(${ac},0)`); px.fillStyle = g; px.beginPath(); px.arc(320, SC, SR * 1.1, 0, 7); px.fill();
}
function orbit() {
  const sv = $('orbit'), w = sv.clientWidth || 320, h = 120; const X = a => 12 + (w - 24) * (Math.log10(a / 0.03) / 2); const c = `rgb(${P.s.c.join(',')})`;
  const i1 = Math.max(12, Math.min(w - 12, X(P.hzIn))), o1 = Math.max(12, Math.min(w - 12, X(P.hzOut)));
  sv.setAttribute('viewBox', `0 0 ${w} ${h}`);
  sv.innerHTML = `<rect x="${i1}" y="22" width="${Math.max(0, o1 - i1)}" height="60" fill="#46f0c3" opacity=".22" rx="6"/><text x="${(i1 + o1) / 2}" y="16" fill="#46f0c3" font-size="12" text-anchor="middle">zona habitável</text>` +
    `<circle cx="12" cy="52" r="8" fill="${c}"/>` + (st.bin === '3' ? `<circle cx="20" cy="44" r="6" fill="${c}"/>` : '') +
    [0.1, 0.3, 1, 3].map(a => `<line x1="${X(a)}" y1="88" x2="${X(a)}" y2="94" stroke="#94a8c6"/><text x="${X(a)}" y="110" fill="#94a8c6" font-size="11" text-anchor="middle">${String(a).replace('.', ',')} UA</text>`).join('') +
    `<circle cx="${X(P.d)}" cy="52" r="7" fill="#ffb347" stroke="#050a14" stroke-width="2"/><text x="${X(P.d)}" y="76" fill="#ffb347" font-size="12" text-anchor="middle">planeta</text>` +
    `<text x="${w - 8}" y="34" fill="#94a8c6" font-size="11" text-anchor="end">Terra = 1 UA</text>`;
}
new ResizeObserver(orbit).observe($('orbit'));
const fmtAge = ma => ma < 1000 ? Math.round(ma) + ' milhões de anos' : (ma / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + (ma < 2000 ? ' bilhão de anos' : ' bilhões de anos');
const fmtT = T => Math.round(T - 273) + ' °C';
function verdictText() {
  const inHZ = P.d >= P.hzIn && P.d <= P.hzOut; let t = (inHZ ? 'Dentro da zona habitável. ' : P.d < P.hzIn ? 'Perto demais da estrela. ' : 'Longe demais da estrela. ') + `Temperatura prevista: ${fmtT(P.T)}. `;
  t += { dry: P.sub ? 'Seco na superfície, mas pode haver bolsões de água no subsolo (hipótese científica).' : 'Sem água, não há química pré-biótica.', frozen: 'A superfície congela, mas pode haver oceano sob o gelo, escuro, onde só a química das fontes hidrotermais sustenta vida.', steam: 'Quente demais: a água vira vapor.', liquid: 'Água líquida na superfície!' }[P.reg];
  if (P.solv && P.solv !== 'agua') t += ` Química escolhida: ${P.solvB.nome.toLowerCase()} (${P.solvB.tag}).`;
  if (P.lock) t += ' Tão perto que fica com um lado sempre virado para a estrela: um dia eterno de um lado e noite eterna do outro.'; if (P.small) t += ' Pequeno demais para segurar bem a atmosfera.';
  t += P.tect ? ' Placas tectônicas ativas: os continentes se movem e reciclam nutrientes.' : P.m < 0.5 ? ' Pequeno demais para ter placas tectônicas: o interior esfria rápido e a crosta trava, como em Marte.' : ' Sem água, as placas tectônicas emperram e a crosta trava, como em Vênus.';
  if (+st.lua === 0) t += ' Sem lua grande, o eixo balança de forma caótica e o clima muda muito.';
  if (P.tEstufa) t += ` A estrela fica mais brilhante com a idade: com ${fmtAge(P.tEstufa)} os oceanos começam a evaporar.`;
  if (st.star === 'G' || st.star === 'F') t += ` A estrela morre com ${fmtAge(P.s.vida)}.`;
  return t;
}
function labels() {
  $('dv').textContent = P.d.toLocaleString('pt-BR', { maximumFractionDigits: P.d < 0.1 ? 3 : 2 }) + ' UA'; $('mv').textContent = P.m.toLocaleString('pt-BR') + '× a Terra'; $('spv').textContent = SPN[st.speed];
  $('bio').innerHTML = P.bio.map(b => { const on = b.id === P.solv, pct = Math.round(b.score * 100); return `<div role="button" tabindex="0" data-s="${b.id}" class="${on ? 'on' : ''}${!b.livre ? ' off' : ''}"><b>${b.tag} ${esc(b.nome)}</b>${on ? (st.solv === b.id ? ' · escolhida por você' : ' · escolhida automaticamente') : b.liq && b.livre ? ' · toque para escolher' : ''}<span>${esc(b.faixa)}${b.liq ? ` · química ${b.vel >= 0.9 ? 'rápida' : Math.round(1 / Math.max(0.001, b.vel)) + '× mais lenta'}` : ''}</span><span>${esc(b.nota)}${!b.livre ? ' · libere em Imaginação' : ''}</span><i style="width:${Math.max(0, pct)}%"></i></div>`; }).join('');
  for (const id of ['star', 'bin', 'water', 'atm', 'nuc', 'cod', 'imag', 'mod', 'incl', 'lua', 'orig']) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === st[id]); for (const b of $('dia').children) { b.setAttribute('aria-pressed', b.dataset.v === P.dia); b.disabled = P.lock || b.dataset.v === '0'; } for (const b of $('orig').children) b.disabled = b.dataset.v === 'pans' && +st.imag < 1; $('verdict').textContent = verdictText();
}
// ---------- microscópio ----------
const mic = $('mic'), mx = mic.getContext('2d'), MW = 960, MH = 640;
let lastFrame = null;
function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return `rgb(${f(0) * 255 | 0},${f(8) * 255 | 0},${f(4) * 255 | 0})`; }
function drawRNA(f) {
  mx.fillStyle = '#062029'; mx.fillRect(0, 0, MW, MH);
  const cw = MW / f.W, ch = MH / f.H;
  for (let i = 0; i < f.grid.length; i++) {
    const v = f.grid[i]; if (v === -2) continue; const x = (i % f.W) * cw, y = ((i / f.W) | 0) * ch;
    if (v >= 1000) { mx.fillStyle = hsl(v - 1000, 60, 35); mx.fillRect(x + 3, y + ch / 2 - 2, cw - 6, 4); }
    else if (v >= 0) { mx.fillStyle = hsl(v, 95, 62); mx.beginPath(); mx.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.42, 0, 7); mx.fill(); mx.strokeStyle = '#fff8'; mx.stroke(); }
    else { const len = (-1 - v) * 100; mx.strokeStyle = `rgba(140,200,210,${0.25 + len / 60})`; mx.lineWidth = 2; mx.beginPath(); mx.moveTo(x + cw * 0.15, y + ch / 2); mx.quadraticCurveTo(x + cw / 2, y + ch * (0.2 + (i % 3) * 0.3), x + cw * (0.15 + 0.7 * Math.min(1, len / 32)), y + ch / 2); mx.stroke(); }
  }
}
function drawCells(f) {
  const sx = MW / 240, sy = MH / 160, pico = P.s.pico, sc = P.s.c, frozen = P.reg === 'frozen';
  const g = mx.createLinearGradient(0, 0, 0, MH);
  if (frozen) { g.addColorStop(0, '#cfe3ef'); g.addColorStop(0.06, '#163142'); g.addColorStop(1, '#050d16'); }
  else { g.addColorStop(0, `rgb(${sc[0] * 0.35 | 0},${sc[1] * 0.55 | 0},${sc[2] * 0.75 | 0})`); g.addColorStop(0.45, '#0b2a3d'); g.addColorStop(1, '#040b12'); }
  mx.fillStyle = g; mx.fillRect(0, 0, MW, MH);
  for (const vx of f.vents || []) { const vg = mx.createRadialGradient(vx * sx, MH, 4, vx * sx, MH, 140); vg.addColorStop(0, 'rgba(255,140,60,0.55)'); vg.addColorStop(1, 'rgba(255,140,60,0)'); mx.fillStyle = vg; mx.fillRect(vx * sx - 160, MH - 160, 320, 160); mx.fillStyle = '#2a1a14'; mx.beginPath(); mx.moveTo(vx * sx - 26, MH); mx.lineTo(vx * sx - 8, MH - 30); mx.lineTo(vx * sx + 8, MH - 30); mx.lineTo(vx * sx + 26, MH); mx.fill(); }
  const F = f.cel, n = f.pop, cols = new Map();
  for (let i = 0; i < n; i++) { const o = i * 16; if (F[o + 12]) { const k = F[o + 12]; if (!cols.has(k)) cols.set(k, []); cols.get(k).push(i); } }
  mx.strokeStyle = 'rgba(210,230,200,0.3)'; mx.lineWidth = 1.5;
  for (const lst of cols.values()) if (lst.length > 1) { mx.beginPath(); const o0 = lst[0] * 16; for (const i of lst) { mx.moveTo(F[o0] * sx, F[o0 + 1] * sy); mx.lineTo(F[i * 16] * sx, F[i * 16 + 1] * sy); } mx.stroke(); }
  const det = n < 260, big = new Set();
  for (const [k, lst] of cols) if (lst.length >= 6) { let cx = 0, cy = 0; for (const i of lst) { cx += F[i * 16]; cy += F[i * 16 + 1]; } cx /= lst.length; cy /= lst.length; const o = lst[0] * 16; const t = { tam: F[o + 2], foto: F[o + 3], quimio: F[o + 4], preda: F[o + 5], mov: F[o + 6], ades: F[o + 7], memb: F[o + 8], lc: F[o + 9], larg: F[o + 10] }; t.mito = F[o + 14]; const c = corpoDe(t, lst.length); Desenho.criatura(mx, cx * sx, cy * sy, 26 + 40 * c.tam, t, c, pico, k, c.forma === 'animal' ? (k % 2 ? 0 : Math.PI) : 0); for (const i of lst) big.add(i); }
  for (let i = 0; i < n; i++) { if (big.has(i)) continue; const o = i * 16; const t = { tam: F[o + 2], foto: F[o + 3], quimio: F[o + 4], preda: F[o + 5], mov: F[o + 6], ades: F[o + 7], memb: F[o + 8], lc: F[o + 9], larg: F[o + 10], mito: F[o + 14], cloro: F[o + 15] };
    Desenho.celula(mx, F[o] * sx, F[o + 1] * sy, 5.5 * t.tam, t, pico, (i * 2.4) % 6.28, i, det); }
}
function stats(f) {
  if (f.fase === 'rna') $('stats').innerHTML = `<span>Ribozimas replicases: <b>${f.ativas}</b></span>` + (f.top ? `<span>Maior linhagem: <b>${f.top.n}</b> cópias</span>` : '');
  else $('stats').innerHTML = `<span>Células: <b>${f.pop}</b></span><span>Espécies vivas: <b>${f.nsp}</b></span><span>Já existiram: <b>${f.ntot}</b></span><span>Sopa orgânica: <b>${Math.round(f.O)}</b></span>`;
}

function corpoDe(t, n) { return { forma: t.foto >= 0.3 && t.mov < 0.3 ? 'planta' : (t.preda >= 0.3 || t.mov >= 0.3) ? 'animal' : t.preda >= 0.15 ? 'aguaviva' : 'esponja', seg: 2 + (n > 16 ? 2 : n > 10 ? 1 : 0), olhos: t.foto >= 0.12 && t.mov >= 0.25 && !escuro(), som: escuro() && t.mov >= 0.2, bilateral: t.mov >= 0.3, tam: Math.min(1, n / 40) }; }
function escuro() { return (P.solv === 'amonia' && P.a === 2) || P.solv === 'metano' || P.sub || P.reg === 'frozen'; }
// ---------- registro fóssil ----------
let fosD = null;
const CATN = { meteoro: 'asteroide', vulcao: 'supervulcão', gelo: 'glaciação', flare: 'erupção da estrela', o2: 'oxigênio' };
function climaGrafico() {
  const cv = $('climacv'); if (!cv || !climaHist || climaHist.length < 2) return;
  const w = cv.clientWidth || 600, h = 200, dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  const Hh = climaHist, A = t => P.tc + t * 0.5, a0 = A(Hh[0][0]), a1 = Math.max(A(Hh[Hh.length - 1][0]), a0 + 1), L = 38, R = 38, T = 10, B = 24;
  const X = t => L + (w - L - R) * (A(t) - a0) / (a1 - a0), Ts = Hh.map(x => x[1]), tmin = Math.min(-10, ...Ts), tmax = Math.max(40, ...Ts), Y = v => T + (h - T - B) * (1 - (v - tmin) / (tmax - tmin));
  g.fillStyle = 'rgba(200,225,255,0.14)'; for (let k = 1; k < Hh.length; k++) if (Hh[k][5]) g.fillRect(X(Hh[k - 1][0]), T, X(Hh[k][0]) - X(Hh[k - 1][0]) + 1, h - T - B);
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.fillStyle = '#94a8c6'; g.font = '11px Outfit, sans-serif';
  for (let v = Math.ceil(tmin / 10) * 10; v <= tmax; v += 10) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); g.fillText(v + '°', 4, Y(v) + 4); }
  const linha = (f, cor, lw) => { g.strokeStyle = cor; g.lineWidth = lw; g.beginPath(); Hh.forEach((x, k) => { const px = X(x[0]), py = f(x); k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); };
  linha(x => Y(x[1]), '#ff8a5c', 2);
  linha(x => T + (h - T - B) * (1 - Math.min(1, x[4])), '#7fd4ff', 1.5);
  linha(x => T + (h - T - B) * (1 - Math.min(1, Math.max(0, (Math.log10(x[2]) + 4) / 6))), '#c8a6ff', 1.5);
  g.fillStyle = '#94a8c6'; g.fillText(fmtAge(a0), L, h - 6); const t1 = fmtAge(a1); g.fillText(t1, w - R - g.measureText(t1).width, h - 6);
  const c = climaAtual; if (c) $('climatxt').textContent = `Agora: ${c.T.toFixed(0)} °C de média${c.gelo ? ' (planeta congelado)' : ''} · CO₂ ${c.C >= 1 ? c.C.toFixed(1) + ' vezes o do início' : c.C >= 0.1 ? c.C.toFixed(2) + ' do início' : '1/' + Math.round(1 / c.C).toLocaleString('pt-BR') + ' do início'} · metano ${c.M > 0.3 ? 'alto' : c.M > 0.05 ? 'baixo' : 'quase nenhum'} · oxigênio ${Math.round(c.O * 100)}% do nível atual da Terra · chuvas ${c.chuva > 1.3 ? 'fortes' : c.chuva < 0.6 ? 'fracas' : 'moderadas'}.`;
}
function fossil() {
  const cv = $('fos'); if (!fosD || !fosD.hist || fosD.hist.length < 2) return;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = devicePixelRatio || 1; if (!w) return; cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const H = fosD.hist, A = t => P.tc + t * 0.5, a0 = A(H[0][0]), a1 = Math.max(A(H[H.length - 1][0]), a0 + 1), mx = Math.max(5, ...H.map(x => x[1]));
  const L = 40, Rr = 12, T = 14, B = 34, X = t => L + (w - L - Rr) * (A(t) - a0) / (a1 - a0), Y = v => T + (h - T - B) * (1 - v / mx);
  g.clearRect(0, 0, w, h); g.font = '12px Outfit,sans-serif'; g.fillStyle = '#94a8c6'; g.strokeStyle = '#1f3555';
  for (let k = 0; k <= 4; k++) { const v = Math.round(mx * k / 4), y = Y(v); g.beginPath(); g.moveTo(L, y); g.lineTo(w - Rr, y); g.stroke(); g.fillText(v, 6, y + 4); }
  const step = (a1 - a0) > 3000 ? 1000 : 500; for (let a = Math.ceil(a0 / step) * step; a <= a1; a += step) { const x = L + (w - L - Rr) * (a - a0) / (a1 - a0); g.fillText((a / 1000).toLocaleString('pt-BR') + ' bi', x - 12, h - 14); }
  g.fillText('espécies vivas', L + 4, T + 10);
  g.beginPath(); H.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineTo(X(H[H.length - 1][0]), Y(0)); g.lineTo(X(H[0][0]), Y(0)); g.closePath(); g.fillStyle = 'rgba(70,240,195,0.18)'; g.fill();
  g.beginPath(); H.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = '#46f0c3'; g.lineWidth = 2; g.stroke();
  for (const c of fosD.cats || []) { const x = X(c.t); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(x, h - B + 2); g.lineTo(x - 4, h - B + 9); g.lineTo(x + 4, h - B + 9); g.fill(); }
  g.fillStyle = '#94a8c6'; for (const [k, n, ta] of TERRA) { if (ta < a0 || ta > a1) continue; const x = L + (w - L - Rr) * (ta - a0) / (a1 - a0); g.beginPath(); g.moveTo(x, T - 2); g.lineTo(x - 4, T - 9); g.lineTo(x + 4, T - 9); g.fill(); }
  for (const e of fosD.ext || []) { const x = X(e.t); g.strokeStyle = e.massa ? '#ff5f6d' : '#ff8f8f'; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, T); g.lineTo(x, h - B); g.stroke(); g.setLineDash([]); g.fillStyle = '#ff5f6d'; g.font = '600 12px Outfit,sans-serif'; g.fillText(e.n, x + 4, T + 12); g.font = '12px Outfit,sans-serif'; }
}
new ResizeObserver(fossil).observe($('fos'));
function catalogo(d) {
  const el = $('cat'); if (!d.ext || !d.ext.length) { el.innerHTML = '<p class="note">Nenhuma extinção registrada ainda.</p>'; return; }
  el.innerHTML = d.ext.slice().reverse().map(e => `<div class="ex${e.massa ? ' massa' : ''}"><b>${e.massa ? 'Extinção em massa' : 'Extinção'} nº ${e.n}</b><span>${esc(fmtAge(P.tc + e.t * 0.5))} · perdeu <strong>${Math.round(e.perda * 100)}%</strong> das ${e.antes} espécies</span><span>Causa provável: ${esc(e.causa)}</span><span>${e.sob.length ? 'Sobreviventes: ' + esc(e.sob.join(', ')) : ''}</span><span>${e.rec != null ? 'Diversidade recuperada em ' + esc(fmtAge(e.rec * 0.5)) : 'Ainda se recuperando'}</span></div>`).join('');
}
// ---------- galeria ----------
const FUN = [['foto', 'Fotossíntese'], ['quimio', 'Quimiossíntese'], ['preda', 'Predação'], ['mov', 'Movimento'], ['ades', 'Adesão'], ['memb', 'Membrana']];
let galT = 0, spCache = new Map();
function traitsOf(s) { return { foto: s.v[0], quimio: s.v[1], preda: s.v[2], mov: s.v[3], ades: s.v[4], memb: s.v[5], lc: s.lc, larg: s.larg, tam: 1 + s.glen / 260, mito: s.mito, cloro: s.cloro, cer: s.tr ? s.tr.cer : 0 }; }
function gallery(list) {
  const box = $('sp'); if (!list || !list.length) return;
  const ids = list.map(s => s.id + (s.corpo ? 'c' + s.corpo.forma + (s.corpo.terrestre ? 't' : '') : '')).join(',');
  if (box.dataset.ids !== ids) {
    box.dataset.ids = ids;
    box.innerHTML = list.map(s => `<article class="sp${s.n ? '' : ' ext'}" data-id="${s.id}"><canvas width="220" height="220"></canvas><h3></h3><div class="tp"></div><div class="mt"></div><div class="bars">${FUN.map(fn => `<span>${fn[1]}</span><s><i style="width:0"></i></s>`).join('')}</div><button class="btn" data-g="${s.id}">Ver genoma</button></article>`).join('');
    list.forEach((s, i) => { const el = box.children[i], cv = el.querySelector('canvas'); if (s.corpo) Desenho.retratoCriatura(cv, traitsOf(s), s.corpo, P.s.pico, s.id); else Desenho.retrato(cv, traitsOf(s), P.s.pico, s.id, s.colMax); });
  }
  list.forEach((s, i) => {
    const el = box.children[i]; el.classList.toggle('ext', !s.n);
    el.querySelector('h3').textContent = s.nome; el.querySelector('.tp').textContent = s.tipo + (s.corpo && s.corpo.terrestre && !s.eco ? ', vive fora da água' : '') + (s.corpo && s.corpo.nuvem ? ', vive nas nuvens' : '');
    el.querySelector('.mt').textContent = s.eco ? `Surgiu com ${fmtAge(P.tc + s.nasc * 0.5)} · ${s.n ? s.popTxt : 'extinta com ' + fmtAge(P.tc + s.fim * 0.5)}${s.origem ? ' · descende de ' + s.origem : ''}${s.corpo && s.corpo.tecidos ? ' · tecidos: ' + s.corpo.tecidos.join(', ') : ''}${s.seg ? ' · 🎬 da linhagem seguida' : ''}` : `Surgiu com ${fmtAge(P.tc + s.nasc * 0.5)} · ${s.n ? s.n + ' células vivas' : 'extinta com ' + fmtAge(P.tc + s.fim * 0.5)} · genoma de ${s.glen} nt em ${s.dna ? 'DNA' : 'RNA'}${s.mito ? ' · célula complexa, com mitocôndria' + (s.cloro ? ' e cloroplasto' : '') : ''}${s.corpo && s.corpo.tecidos && s.corpo.tecidos.length ? ' · tecidos: ' + s.corpo.tecidos.join(', ') : ''}${s.seg ? ' · 🎬 da linhagem seguida' : ''}`;
    const bv = s.eco && s.tr ? (s.cloro ? [s.v[0], 0, 0, 0, 0, 0] : [s.v[0], s.v[2], s.v[3], s.tr.cer, s.tr.soc, s.tr.man]) : s.v; el.querySelectorAll('.bars span').forEach((b, k) => b.textContent = s.eco && s.tr ? ['Fotossíntese', 'Predação', 'Movimento', 'Cérebro', 'Vida em grupo', 'Manipulação'][k] : FUN[k][1]); el.querySelectorAll('.bars i').forEach((b, k) => b.style.width = Math.round(bv[k] * 100) + '%');
    spCache.set(s.id, s);
  });
}
$('sp').onclick = e => { const b = e.target.closest('button[data-g]'); if (b) worker.postMessage({ cmd: 'genoma', id: +b.dataset.g }); };
function taxHTML(t, nome) { const e = x => esc(String(x)); const p = [['Domínio', t.dom], ['Reino', t.reino], ['Filo', t.filo], ['Classe', t.classe], ['Ordem', t.ordem], ['Família', t.fam]].filter(x => x[1]).map(([k, v]) => `${k} <b>${e(v)}</b>`); if (t.gen) p.push(`Gênero <b><i>${e(t.gen)}</i></b>`); p.push(`Espécie <b><i>${e(nome)}</i></b>`); return p.join(' · '); }
function nichoHTML(d) {
  const n = d.nicho; if (!n) return '';
  const lst = l => l.length ? l.map(q => `<b>${esc(q.nome)}</b> (${esc(q.tipo)})`).join('; ') : '—';
  const pc = x => Math.round(x * 100) + '%';
  return `<h4 style="margin:14px 0 6px">Nicho ecológico</h4><ul class="note" style="margin:0;padding-left:18px;line-height:1.55">
    <li>Vive ${esc(n.hab)}. Peso típico: ${esc(n.massa)}. População: ${esc(n.pop)}${n.tend ? ', ' + n.tend : ''}.</li>
    <li>Papel: ${esc(n.papel)}.</li>
    ${n.come.length ? `<li>Come: ${lst(n.come)}.</li>` : ''}
    ${d.eco ? `<li>Predadores: ${lst(n.predadores)}.</li><li>Disputa comida com: ${lst(n.rivais)}.</li>` : ''}
    ${n.traços ? `${n.traços.res ? '<li>Quase indestrutível: entra em dormência e espera as catástrofes passarem, como os tardígrados.</li>' : ''}<li>Cérebro ${pc(n.traços.cer)}, vida em grupo ${pc(n.traços.soc)}, manipulação ${pc(n.traços.man)}. Para usar ferramentas, uma espécie precisa de uns 70% de cérebro, 55% de manipulação, 45% de vida em grupo e viver em terra firme.</li>` : ''}</ul>`;
}
function showGenome(d) {
  const s = spCache.get(d.id); const T = x => d.dna ? x.replace(/U/g, 'T') : x;
  let seq = '', last = 0; for (const g of d.genes) { seq += esc(T(d.g.slice(last, g.ini))) + '<mark>' + esc(T(d.g.slice(g.ini, g.fim))) + '</mark>'; last = g.fim; } seq += esc(T(d.g.slice(last)));
  const grp = new Map(); for (const f of d.funcs) { if (!grp.has(f.ini)) grp.set(f.ini, { ini: f.ini, prot: f.prot, papeis: [] }); grp.get(f.ini).papeis.push(f.papel + ' ' + Math.round(f.forca * 100) + '%'); }
  const fx = [...grp.values()].map(f => { const cod = []; for (let i = 0; i < Math.min(f.prot.length, 24); i++) cod.push(`<span>${T(d.g.substr(f.ini + i * 3, 3))}<b>${f.prot[i]}</b></span>`);
    return `<h4 style="margin:14px 0 6px">Gene na posição ${f.ini + 1}: ${esc(f.papeis.join(', '))}</h4><div class="cod">${cod.join('')}${f.prot.length > 24 ? '<span>…</span>' : ''}</div><p class="note" style="margin:6px 0 0">Proteína completa (${f.prot.length} aminoácidos): <code>${esc(f.prot)}</code></p>`; }).join('');
  $('genbox').innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><h3></h3><div class="row"><button class="btn main" id="genseg">🎬 Seguir no documentário</button><button class="btn" id="genhist">🧬 História desta espécie</button><button class="btn" id="genx">Fechar</button></div></div>${s && s.tax ? `<p class="note" style="margin:8px 0 0;line-height:1.6">${taxHTML(s.tax, s.nome)}</p>` : ''}${nichoHTML(d)}<h4 style="margin:16px 0 6px">Genoma${d.eco ? ' do ancestral que deu origem a esta linhagem' : ''}</h4><p class="note">Genoma em ${d.dna ? 'DNA (T no lugar de U)' : 'RNA'}, ${d.g.length} nucleotídeos, ${d.genes.length} ${d.genes.length === 1 ? 'gene' : 'genes'} (destacado${d.genes.length === 1 ? '' : 's'}, de cada AUG até um códon de parada).</p><div class="seq">${seq}</div>${fx || '<p class="note">Nenhuma proteína com função marcante ainda: esta célula vive da sopa orgânica.</p>'}`;
  $('genbox').querySelector('h3').textContent = (s ? s.nome : 'Espécie') + ': genoma';
  $('gen').classList.add('on'); $('genx').focus(); $('genx').onclick = () => $('gen').classList.remove('on'); $('genseg').disabled = !s || !s.n || ended; $('genseg').onclick = () => { worker.postMessage({ cmd: 'seguir', id: d.id }); $('gen').classList.remove('on'); }; $('genhist').onclick = () => { setRun(false); worker.postMessage({ cmd: 'ancestrais', id: d.id }); $('gen').classList.remove('on'); };
}
$('gen').onclick = e => { if (e.target.id === 'gen') $('gen').classList.remove('on'); };
addEventListener('keydown', e => { if (e.key === 'Escape') $('gen').classList.remove('on'); });
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function showCode(d) {
  const pct = v => (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: v > 0.99 ? 2 : 0 }) + '%';
  $('codv').innerHTML = d.modo === 'terra' ? `Código da Terra: mais robusto que <em>${pct(d.percTerra)}</em> dos códigos sorteados.` : `Código sorteado: mais robusto que <em>${pct(d.perc)}</em> dos códigos sorteados. O da Terra fica em ${pct(d.percTerra)}.`;
  let h = ''; for (let i = 0; i < 64; i++) { const c = Codigo.codon(i), a = d.tab[i]; h += `<div class="${a !== Codigo.TERRA[i] ? 'dif' : ''}"><span>${c}</span><b>${a === '*' ? 'fim' : a}</b></div>`; }
  $('tab').innerHTML = h;
}


// ---------- mundos reais e relógio da Terra ----------
// Fluxo de luz (Terra = 1) e massa (Terra = 1): lista de exoplanetas potencialmente habitáveis (Habitable Worlds Catalog / NASA Exoplanet Archive)
const MUNDOS = {
  terra: { nome: 'Terra', star: 'G', S: 1, m: 1, water: '2', nota: 'Nosso planeta, a 1 UA de uma estrela amarela.' },
  proxima: { nome: 'Proxima b', star: 'M', S: 0.70, m: 1.07, water: '2', nota: 'O exoplaneta mais próximo, a 4,2 anos-luz. Massa mínima de 1,07 Terra, recebe 70% da luz que a Terra recebe e sofre fortes erupções da estrela.' },
  trappist: { nome: 'TRAPPIST-1e', star: 'M', S: 0.65, m: 0.69, water: '2', nota: 'Rochoso, com 0,69 massa da Terra e 65% da luz da Terra, ao redor de uma estrela ultrafria a 40 anos-luz.' },
  toi700: { nome: 'TOI-700 d', star: 'M', S: 0.87, m: 1.72, water: '2', nota: 'Cerca de 1,7 massa da Terra e 87% da luz da Terra, a 101 anos-luz.' },
  teegarden: { nome: 'Teegarden b', star: 'M', S: 1.15, m: 1.05, water: '2', nota: 'Massa mínima de 1,05 Terra; recebe 15% mais luz que a Terra. Fica a 12,5 anos-luz.' },
  lhs1140: { nome: 'LHS 1140 b', star: 'M', S: 0.43, m: 5.6, water: '3', nota: 'Provável mundo oceânico, com 5,6 massas da Terra (o jogo vai até 3) e 43% da luz da Terra, a 49 anos-luz.' },
  kepler186: { nome: 'Kepler-186f', star: 'M', S: 0.29, m: 1.71, water: '2', nota: 'Do tamanho da Terra, na borda fria da zona habitável: recebe só 29% da luz da Terra. Fica a 580 anos-luz.' }
};
// idade da Terra (milhões de anos desde a formação) em cada marco, estimativas aproximadas
const TERRA = [['vida', 'Primeira vida', 750], ['celula', 'Primeira célula', 800], ['foto', 'Fotossíntese com oxigênio', 1600], ['o2', 'Oxigênio no ar', 2100], ['mito', 'Célula complexa (mitocôndria)', 2600], ['multi', 'Vida multicelular', 3400], ['animal', 'Primeiros animais', 3950], ['terraP', 'Vida na terra firme', 4070], ['voo', 'Animais que voam', 4215], ['intel', 'Cérebro grande', 4490], ['tec', 'Espécie que usa ferramentas', 4537], ['civ', 'Civilização', 4540], ['ia', 'Mente artificial', 4540]];
let marcosT = {};
function marcoT(k) { if (!(k in marcosT)) { marcosT[k] = age; comparar(); } }
function comparar() {
  const el = $('cmp'); if (!el) return;
  el.innerHTML = '<thead><tr><th>Marco</th><th>Seu planeta</th><th>Terra</th><th>Diferença</th></tr></thead><tbody>' + TERRA.map(([k, n, ta]) => {
    const v = marcosT[k]; const dif = v == null ? '' : (v < ta ? '−' : '+') + fmtAge(Math.abs(v - ta)).replace(' de anos', '');
    return `<tr><td>${n}</td><td>${v == null ? (phase === 'end' ? 'não aconteceu' : '—') : fmtAge(v)}</td><td>${fmtAge(ta)}</td><td>${dif}</td></tr>`; }).join('') + '</tbody>';
}
function mundo(id) {
  const w = MUNDOS[id], L = STARS[w.star].L, d = Math.sqrt(L / w.S);
  Object.assign(st, { star: w.star, bin: '1', dist: Math.round(50 * Math.log10(d / 0.03)), mass: Math.max(1, Math.min(12, Math.round(w.m / 0.25))), water: w.water, atm: '1', nuc: 'eq', cod: 'terra', solv: 'auto' }, id === 'terra' ? { dia: '24', incl: '23', lua: '2' } : { incl: '0', lua: '0' });
  $('dist').value = st.dist; $('mass').value = st.mass;
  $('mnota').textContent = w.nota + (id === 'terra' ? '' : ' Atmosfera e água são desconhecidas: o jogo supõe iguais às da Terra. Um planeta tão perto de uma anã vermelha dificilmente segura uma lua grande, então ele começa sem lua.');
  for (const b of $('mundos').children) b.setAttribute('aria-pressed', b.dataset.v === id);
  changed();
}
// ---------- paisagem viva e documentário ----------
let lastSp = [];
function envAtual() {
  const marAlt = P.solv === 'amonia' || P.solv === 'metano';
  const fase = phase !== 'setup' && age < P.tc * 0.97 ? 'magma' : P.solv === 'acido' || (P.reg === 'steam' && !marAlt) ? 'vapor' : P.reg === 'dry' ? 'seco' : P.reg === 'frozen' && !marAlt ? 'gelo' : 'oceano';
  return { grav: P.m, placas: climaAtual ? climaAtual.placas : null, Tb: climaAtual ? climaAtual.Tb : null, Pb: climaAtual ? climaAtual.Pb : null, chuva: climaAtual ? climaAtual.chuva : 1, geloT: !!(climaAtual && climaAtual.gelo), Tc: climaAtual ? climaAtual.T : 15, fungos: lastFrame && lastFrame.fungos > 0.2, rede: lastFrame ? lastFrame.rede || 0 : 0, lua: +st.lua, travado: P.lock, fase, solv: P.solv, estrela: P.s.c, bin: st.bin, atm: P.a, o2, terra: terraK, terraCol, lifeCol, lifeK, lago, pico: P.s.pico, sol: Math.min(3, Math.sqrt(P.s.L) / P.d), vents: P.solv !== 'acido' };
}
function espAtual() {
  const vivas = lastSp.filter(s => s.n > 0);
  const corpos = vivas.filter(s => s.corpo && s.corpo.forma !== 'fungo').sort((p, q) => (q.corpo.forma === 'animal') - (p.corpo.forma === 'animal') || q.n - p.n).slice(0, 4).concat(vivas.filter(s => s.corpo && s.corpo.forma === 'fungo').slice(0, 1));
  const cels = vivas.filter(s => !s.corpo).sort((p, q) => q.n - p.n).slice(0, corpos.length ? 2 : 4);
  return corpos.concat(cels).map(s => ({ t: traitsOf(s), corpo: s.corpo, nome: s.nome }));
}
// narração: uma frase de abertura dramática para os grandes momentos (o planeta é o protagonista)
const ABRE = { nasce: ['Toda história começa no fogo.'], oceanos: ['E então chove. Por milhões de anos, sem parar.'], vida: ['Num canto qualquer do oceano, acontece o improvável.', 'Ninguém está olhando. Mas algo, pela primeira vez, copia a si mesmo.'], celula: ['Pela primeira vez, existe um dentro e um fora.'], foto: ['A vida aprende a comer a luz da estrela.'], o2: ['O céu muda de cor. Seres microscópicos acabaram de transformar um planeta inteiro.'], mito: ['Um engolir que não termina em digestão. Duas vidas viram uma só.'], multi: ['Sozinhas, as células seriam só poeira viva. Juntas, viram um corpo.'], animal: ['E algo começa a se mover com vontade própria.'], terraP: ['Por bilhões de anos, a terra foi só pedra. Agora, ela fica verde.'], terraA: ['Atrás das plantas, vêm os primeiros passos fora da água.'], voo: ['E o céu, enfim, deixa de ser vazio.'], fungo: ['Debaixo da terra, começa um mundo que quase ninguém vê.'], micorriza: ['Debaixo dos pés de todos, as raízes começam a conversar.'], bolaneve: ['O branco toma conta de tudo.'], resistente: ['Alguns preferem não lutar contra o fim do mundo: só esperam ele passar.'], extincao: ['Em pouco tempo, quase tudo o que a vida construiu desaparece.', 'É o fim de um mundo. Mas a vida sempre encontra uma brecha.'], cat: ['Do céu, sem aviso nenhum.'], intel: ['Pela primeira vez, alguém neste planeta olha para o céu e se pergunta o que existe lá.'], tec: ['Uma faísca. Depois outra. E a noite deixa de ser escura.'], civ: ['Num piscar de olhos geológico, cidades cobrem os continentes.'], ia: ['E a espécie cria algo que também pensa.'], estufa: ['Mas nada dura para sempre. A estrela que deu a vida começa a tirá-la.'], ferve: ['O último ser vivo morre sem saber que é o último.'], fim: ['O planeta que um dia foi azul agora congela no escuro.'], rede: ['E a floresta, de repente, sente.'] };
function cena(titulo, texto, extra, op = {}) {
  if (!op.tipo && titulo === 'A primeira vida') op.tipo = 'vida'; if (!op.tipo && titulo === 'A primeira célula') op.tipo = 'celula';
  if (ABRE[op.tipo]) { const l = ABRE[op.tipo]; texto = l[(Documentario.total() + (age | 0)) % l.length] + ' ' + texto; }
  const EDU = { celula: ' Ela é um procarionte: uma célula simples, sem núcleo, como as bactérias e as arqueias de hoje. Na classificação, fica no domínio Bacteria ou Archaea.', mito: ' Nasce o primeiro eucarionte: uma célula com núcleo e organelas, como a mitocôndria. Todos os animais, plantas e fungos que vierem depois serão eucariontes, do domínio Eukarya.', multi: ' Com um corpo de muitas células, a linhagem pode abrir caminho para novos reinos: animais, plantas e fungos.' };
  if (EDU[op.tipo] && !texto.includes('procarionte') && !texto.includes('eucarionte')) texto += EDU[op.tipo];
  if (op.tipo === 'terraP') { const cn = corNome(lifeCol); texto = texto.replace('fica verde.', `fica ${cn}.`) + (cn === 'verde' ? '' : ` E não verde como na Terra: a cor das plantas depende dos pigmentos que captam a luz de cada estrela. Aqui, eles absorvem outras cores e refletem ${cn === 'roxa' ? 'vermelho e azul, como talvez fizessem os primeiros micróbios da Terra (a hipótese da "Terra roxa")' : 'esse tom'}.`); }
  if (Documentario.total() > 220) return;
  let foto = ''; try { const c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(pc, 0, 0, 200, 200); foto = c.toDataURL('image/jpeg', 0.7); } catch (e) { }
  let esp = espAtual();
  if (extra && extra.corpo) esp = [{ t: traitsOf(extra), corpo: extra.corpo, nome: extra.nome }].concat(esp.filter(e => e.nome !== extra.nome)).slice(0, 6);
  if (op.outro && op.outro.corpo) esp = esp.filter(e => e.nome !== op.outro.nome);
  const amb = envAtual(), n = Documentario.total() + 1, seed = n * 7919 + (age | 0), R = (k => () => ((k = (k * 16807) % 2147483647) / 2147483647))(seed % 2147483646 + 1);
  const tp = op.tipo || '', micro = !esp.some(e => e.corpo), ter = esp.some(e => e.corpo && e.corpo.terrestre);
  let plano = op.plano;
  if (!plano && tp === 'placas') plano = 'mapa';
  if (!plano && (tp === 'multi' || tp === 'animal')) plano = 'submarino';
  if (!plano && (tp === 'mito' || tp === 'sexo' || tp === 'foto' || tp === 'celula')) plano = 'micro';
  if (tp === 'terraP' || tp === 'terraA') amb.terra = Math.max(amb.terra || 0, 0.35);
  if (!plano && op.efeito === 'anoxia') plano = 'submarino';
  if (!plano) plano = phase === 'forming' || age < P.tc || ['nasce', 'oceanos', 'hoje', 'fim', 'geo', 'estufa', 'ferve', 'epilogo'].includes(tp) || tp === 'cat' && op.efeito === 'meteoro' ? 'espaco' : ['placas', 'vulcao', 'o2'].includes(tp) || tp === 'cat' ? 'panorama' : tp === 'extincao' ? (R() < 0.5 ? 'panorama' : 'submarino') : tp === 'tec' ? 'fogo' : tp === 'civ' || tp === 'ia' ? 'cidade' : (tp === 'seg' || tp === 'nat') && op.acao && extra && extra.corpo ? 'protagonista' : micro ? 'micro' : ['tec', 'civ', 'ia', 'terraP', 'terraA', 'voo', 'micorriza', 'rede', 'fungo'].includes(tp) || ter && R() < 0.5 ? 'panorama' : ['panorama', 'mergulho', 'submarino', 'submarino'][(R() * 4) | 0];
  const hora = amb.travado ? 1 : tp === 'civ' || tp === 'ia' ? 3 : tp === 'tec' ? 2 : [0, 1, 1, 1, 2, 3][(R() * 6) | 0];
  const clima = op.efeito === 'gelo' || amb.geloT || amb.Tc < -2 ? 'neve' : op.efeito === 'vulcao' ? 'cinzas' : amb.atm === 0 || amb.fase === 'magma' ? 'limpo' : R() < Math.min(0.7, 0.18 * (amb.chuva || 1)) ? 'chuva' : R() < 0.5 ? 'nuvens' : 'limpo';
  Documentario.gravar({ ceuTrans: tp === 'o2' || undefined, ageMa: age, tipo: tp, idade: phase === 'setup' ? '' : fmtAge(age), titulo, texto, amb, esp, micro, foto, plano: tp === 'o2' ? 'panorama' : plano, seed, hora: tp === 'o2' ? 1 : hora, clima: tp === 'o2' ? 'limpo' : clima, dur: tp === 'o2' ? 9 : undefined, efeito: op.efeito, fim: op.fim, acao: op.acao, heroi: op.heroi, construindo: tp === 'civ', ia: tp === 'ia',
    outro: op.outro && op.outro.corpo ? { t: traitsOf(op.outro), corpo: op.outro.corpo, nome: op.outro.nome } : null, fogo: marcosT.tec != null, cidade: marcosT.civ != null, camDir: R() < 0.5 ? -1 : 1, zoom: 0.03 + 0.1 * R() });
  $('docbtn').disabled = Documentario.total() < 2; $('docbtn').textContent = `🎬 Assistir ao documentário`;
}
const pais = $('pais'), pctx = pais.getContext('2d'); let paisT = 0;
function paisagem(t) {
  if (t - paisT < 40) return; paisT = t;
  const r = pais.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(2, devicePixelRatio || 1);
  if (pais.width !== (r.width * dpr | 0)) { pais.width = r.width * dpr | 0; pais.height = r.height * dpr | 0; }
  const esp = espAtual();
  Paisagem.desenha(pctx, pais.width, pais.height, { amb: envAtual(), esp, micro: !esp.some(e => e.corpo) }, t / 1000);
}

// ---------- probabilidades: muitas histórias seguidas ----------
let loteOn = false, loteRes = [], loteN = 0;
// probabilidade bayesiana: com k sucessos em n histórias, a chance verdadeira (dentro do modelo) segue uma Beta(k+½, n−k+½) (priori de Jeffreys)
function betaIC(k, n) { const a = k + 0.5, b = n - k + 0.5, G = 2000, c = new Float64Array(G + 1); let s = 0; for (let i = 1; i < G; i++) { const p = i / G; s += Math.exp((a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p)); c[i] = s; } c[G] = s; const q = f => { for (let i = 0; i <= G; i++) if (c[i] >= f * s) return i / G; return 1; }; return [q(0.025), q(0.5), q(0.975)]; }
function paleo() {
  const el = $('pal'); if (!el) return; const S = loteRes.map(r => r._st).filter(Boolean); if (!S.length) { el.innerHTML = ''; return; }
  const med = v => { v = v.filter(x => x != null).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : null; };
  const dur = med(S.map(s => s.durMed)), rec = med(S.flatMap(s => s.rec)), fe = med(S.map(s => s.fracExt)), sk = S.map(s => s.skew).filter(x => x != null), skPos = sk.length ? sk.filter(x => x > 0).length / sk.length : null;
  // expoente da distribuição de intensidades de extinção (histograma em escala log)
  const all = S.flatMap(s => s.ints).filter(x => x > 0.005); let exp = null;
  if (all.length >= 30) { const bins = [], E0 = Math.log10(0.01), E1 = 0, nb = 8; for (let b = 0; b < nb; b++) bins.push(0); for (const x of all) { const b = Math.min(nb - 1, Math.floor((Math.log10(x) - E0) / (E1 - E0) * nb)); if (b >= 0) bins[b]++; }
    const pts = bins.map((c, b) => { const lo = Math.pow(10, E0 + b * (E1 - E0) / nb), hi = Math.pow(10, E0 + (b + 1) * (E1 - E0) / nb); return [Math.log10(Math.sqrt(lo * hi)), c > 2 ? Math.log10(c / (hi - lo)) : null]; }).filter(p => p[1] != null);
    if (pts.length >= 3) { const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0); exp = -(n * sxy - sx * sy) / (n * sxx - sx * sx); } }
  const ok = b => b == null ? '—' : b ? '✓' : '✗';
  const L = [
    ['Duração típica de uma espécie', dur == null ? '—' : fmtAge(dur), '1 a 10 milhões de anos (Raup 1991)', ok(dur == null ? null : dur >= 1 && dur <= 10)],
    ['Espécies que já se extinguiram', fe == null ? '—' : Math.round(fe * 100) + '%', 'mais de 99%', ok(fe == null ? null : fe >= 0.95)],
    ['Forma das extinções (expoente)', exp == null ? '—' : exp.toFixed(1), 'perto de 2: extinções pequenas muito mais comuns que grandes (Newman 1996)', ok(exp == null ? null : exp >= 1.4 && exp <= 2.6)],
    ['Tamanhos de corpo', skPos == null ? '—' : Math.round(skPos * 100) + '% das histórias com cauda de gigantes', 'muitas espécies pequenas e poucas gigantes', ok(skPos == null ? null : skPos >= 0.6)],
    ['Recuperação após extinção em massa', rec == null ? '—' : fmtAge(rec), '5 a 30 milhões de anos', ok(rec == null ? null : rec >= 5 && rec <= 30)]];
  const nota = L.filter(x => x[3] === '✓').length, tot = L.filter(x => x[3] !== '—').length;
  el.innerHTML = `<thead><tr><th>Padrão</th><th>No modelo</th><th>Na Terra</th><th></th></tr></thead><tbody>${L.map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</tbody><caption class="note" style="caption-side:bottom;text-align:left;padding-top:8px">Nota de realismo: ${nota} de ${tot} padrões reproduzidos, sem nenhum ajuste para eles.</caption>`;
}
function loteMostrar() { paleo();
  const n = loteRes.length; if (!n) { $('prob').innerHTML = ''; return; }
  $('prob').innerHTML = '<thead><tr><th>Marco</th><th>Aconteceu em</th><th>Chance provável (95%)</th><th>Idade mediana</th><th>Terra</th></tr></thead><tbody>' + TERRA.map(([k, nm, ta]) => {
    const v = loteRes.map(r => r[k]).filter(x => x != null).sort((p, q) => p - q), [lo, me, hi] = betaIC(v.length, n);
    return `<tr><td>${nm}</td><td><b>${v.length} de ${n}</b></td><td>${Math.round(me * 100)}% <span class="note">(${Math.round(lo * 100)}–${Math.round(hi * 100)}%)</span></td><td>${v.length ? fmtAge(v[v.length >> 1]) : '—'}</td><td>${fmtAge(ta)}</td></tr>`; }).join('') + '</tbody>' + `<caption class="note" style="caption-side:bottom;text-align:left;padding-top:8px">A faixa entre parênteses é onde a chance verdadeira deve estar, com 95% de confiança, dentro deste modelo. Ela estreita conforme você roda mais histórias: com ${n} histórias ainda é larga.</caption>`;
}
$('lote').onclick = () => {
  if (loteOn) return; P = calc(); if (!(P.dens > 0)) { $('lotest').textContent = 'Este planeta não tem química possível com as escolhas atuais.'; return; }
  if (phase !== 'setup') { worker.postMessage({ cmd: 'pause' }); setRun(false); phase = 'setup'; chem = false; ended = false; $('pause').disabled = true; $('go').textContent = '▶ Começar a história'; setState('A história foi interrompida para rodar as probabilidades'); }
  loteOn = true; loteRes = []; loteN = +$('loten').value; loteMostrar();
  const p = simParams(); Object.assign(p, { agua: +st.water, T0: P.T - 273.15, tn: 0.457 * P.s.vida, rapido: $('loterap').checked, panspermia: st.orig === 'pans' && +st.imag >= 1 }); worker.postMessage({ cmd: 'lote', n: loteN, p });
  $('lotest').textContent = 'Começando…'; $('lote').disabled = true; $('lotestop').disabled = false;
};
$('lotestop').onclick = () => { worker.postMessage({ cmd: 'lotestop' }); loteOn = false; $('lote').disabled = false; $('lotestop').disabled = true; $('lotest').textContent = `Parado depois de ${loteRes.length} histórias.`; };

// ---------- documentário da linhagem: da primeira célula até a espécie escolhida ----------
const NOMES2 = ['Kira', 'Tami', 'Lumi', 'Odo', 'Zaya', 'Nilo', 'Bia', 'Ravi', 'Iara', 'Teo', 'Mali', 'Juno', 'Cora', 'Davi', 'Nina', 'Ayla', 'Rui', 'Lia', 'Caio', 'Maia', 'Tupã', 'Jaci'];
const SUBIU = { 1: ['Uma célula complexa', 'engole outra célula, que vira uma mitocôndria. Agora tem muito mais energia.'], 2: ['Um corpo', 'não se separa mais depois de dividir: as células ficam grudadas e formam um corpo só.'], 3: ['Um animal', 'tem músculos e nervos e nada atrás de comida.'], 4: ['Fora da água', 'sobe para a terra firme.'], 5: ['De pé', 'anda sobre duas pernas e usa as mãos para pegar coisas.'], 6: ['Um cérebro grande', 'tem um cérebro grande para o tamanho do corpo e vive em grupos complexos.'], 7: ['Ferramentas', 'lasca pedras e controla o fogo. A cultura começa a se acumular.'] };
function historia(lista) {
  if (!lista || !lista.length) return;
  const n = lista.length, sel = new Set([0, n - 1]); let mx = lista[0].nivel;
  lista.forEach((a, i) => { if (a.nivel > mx) { sel.add(i); mx = a.nivel; } });
  for (let k = 1; sel.size < Math.min(14, n); k++) { const i = Math.round(k * (n - 1) / 13); if (i < n) sel.add(i); if (k > 40) break; }
  const ids = [...sel].sort((a, b) => a - b), alvo = lista[n - 1], cenas = [];
  const R = (k => () => ((k = (k * 16807) % 2147483647) / 2147483647))(n * 7919 + 13);
  let ant = null, mxv = lista[0].nivel;
  ids.forEach((i, c) => {
    const a = lista[i], inf = a.info, ag = P.tc + a.t * 0.5, nome = NOMES2[(R() * NOMES2.length) | 0];
    const env = envHist.reduce((m, e) => Math.abs(e.age - ag) < Math.abs(m.age - ag) ? e : m, envHist[0] || { age: 0, amb: envAtual(), foto: '' });
    const sobe = a.nivel > mxv && SUBIU[a.nivel]; if (a.nivel > mxv) mxv = a.nivel;
    let titulo, texto;
    if (c === 0) { titulo = 'No começo, uma célula'; texto = `Toda esta história começa com ${inf.nome}, ${inf.tipo}. Vamos acompanhar os seus descendentes, geração após geração, por um caminho só: o que leva até ${alvo.info.nome}.`; }
    else if (i === n - 1) { titulo = `${inf.nome}`; texto = `Depois de ${ids.length > 2 ? n - 1 : 1} espécies e ${fmtAge(ag - (P.tc + lista[0].t * 0.5))}, a linhagem chega a ${inf.nome}: ${inf.tipo}. ${a.vivo ? 'Ela ainda vive no planeta.' : 'Ela já foi extinta.'}`; }
    else if (sobe) { titulo = `Capítulo ${c}: ${sobe[0]}`; texto = `${nome}, da espécie ${inf.nome}, ${sobe[1]}`; }
    else { titulo = `Capítulo ${c}: ${nome}`; texto = `${ant ? 'Muitas gerações depois de ' + ant + ', ' : ''}${nome}, da espécie ${inf.nome}: ${inf.tipo}.` + (a.acao === 'caca' && a.outro ? ` Sai para caçar ${a.outro.nome}, ${a.outroTipo}.` : a.acao === 'fuga' && a.outro ? ` Precisa fugir de ${a.outro.nome}, ${a.outroTipo}.` : a.acao === 'bando' ? ' Vive em grupo, e o grupo se protege junto.' : a.acao === 'filhotes' ? ' Cuida dos filhotes: se eles sobreviverem, a linhagem continua.' : ''); }
    ant = nome;
    const corpo = inf.corpo, animal = corpo && corpo.forma === 'animal', esp = [{ t: traitsOf(inf), corpo, nome: inf.nome }];
    const plano = !corpo ? 'micro' : 'protagonista';
    cenas.push({ idade: fmtAge(ag), titulo, texto, amb: env.amb, esp, micro: !corpo, foto: env.foto, plano, seed: i * 31 + 7, hora: env.amb.travado ? 1 : [0, 1, 1, 1, 2, 3][(R() * 6) | 0], clima: ['limpo', 'limpo', 'nuvens', 'nuvens', 'chuva'][(R() * 5) | 0], acao: animal ? (a.acao || 'passeio') : null, heroi: i === n - 1 ? inf.nome : nome, outro: a.outro && a.outro.corpo ? { t: traitsOf(a.outro), corpo: a.outro.corpo, nome: a.outro.nome } : null, fogo: env.fogo, cidade: env.cidade && i === n - 1 });
  });
  Documentario.abrirCom(cenas);
}

// ---------- o documentário editado: só os momentos marcantes, com saltos no tempo ----------
function idadeCurta(m) { return m < 1000 ? Math.round(m) + ' Ma' : (m / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bi'; }
function escolheMarcha(l) {
  if (!l || !l.length) return null; const sel = [0]; let mx = l[0].nivel; l.forEach((a, i) => { if (a.nivel > mx) { sel.push(i); mx = a.nivel; } }); if (sel[sel.length - 1] !== l.length - 1) sel.push(l.length - 1);
  return sel.slice(-7).map(i => ({ t: traitsOf(l[i].info), corpo: l[i].info.corpo, nome: l[i].info.nome, ageMa: P.tc + l[i].t * 0.5, nivel: l[i].nivel, idade: idadeCurta(P.tc + l[i].t * 0.5) }));
}
const MARCOS_DOC = ['foto', 'o2', 'mito', 'sexo', 'multi', 'animal', 'terraP', 'terraA', 'voo', 'micorriza', 'intel', 'tec', 'civ', 'ia', 'rede'];
const NOVIDADE = ['mito', 'sexo', 'multi', 'animal', 'terraA', 'intel', 'tec'];
function fichaPlaneta() {
  const ag = ['Seco', 'Pouca água', 'Oceanos como a Terra', 'Mundo oceânico'][+st.water] || '', lu = ['Nenhuma', 'Pequena', 'Grande'][+st.lua] || '';
  return { dados: [['Estrela', P.s.n + (st.bin === '3' ? ' (dupla)' : '')], ['Distância', P.d.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' UA'], ['Tamanho', (P.m).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '× a Terra'], ['Dia', P.lock ? 'travado' : st.dia + ' horas'], ['Lua', lu], ['Água', ag], ['Temperatura', Math.round(P.T - 273) + ' °C']],
    regras: [['Código genético', st.cod === 'terra' ? 'igual ao da Terra' : 'sorteado'], ['Origem da vida', st.orig === 'pans' ? 'do espaço' : 'aqui mesmo'], ['Placas tectônicas', P.tect ? 'ligadas' : 'desligadas'], ['Meteoros e vulcões', 'ligados'], ['Interferência humana', 'desligada']].concat(ultSemente ? [['Código', codigoPlaneta(ultSemente)]] : []) };
}
function corNome(c) { const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (mx < 0.18) return 'quase preta'; if (d < 0.08) return 'acinzentada'; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  return h < 20 || h >= 340 ? 'vermelha' : h < 45 ? (mx < 0.5 ? 'marrom' : 'laranja') : h < 70 ? 'amarela' : h < 160 ? 'verde' : h < 200 ? 'verde-azulada' : h < 255 ? 'azul' : h < 300 ? 'roxa' : 'rosada'; }
function lapso(de, ate) { return envHist.filter(e => e.foto && e.age >= de - 1 && e.age <= ate + 1).map(e => ({ a: e.age, f: e.foto })); }
function montarDoc(raw) {
  const L = raw.slice().sort((a, b) => (a.ageMa ?? 0) - (b.ageMa ?? 0)), out = [], conta = (f, i) => L.slice(i + 1).filter(f).length;
  const vistos = {}; let nat = 0, seg = 0;
  L.forEach((c, i) => {
    const tp = c.tipo || '', tit = c.titulo || '';
    const um = (chave, f, frase) => { if (vistos[chave]) return; vistos[chave] = 1; const n = conta(f, i); out.push(Object.assign({}, c, { texto: c.texto + (n ? ' ' + frase(n) : '') })); };
    if (['nasce', 'oceanos', 'hoje', 'fim', 'epilogo', 'estufa', 'ferve'].includes(tp)) out.push(c);
    else if (tp === 'vida') out.push(c);
    else if (tp === 'celula') { let cel = null; for (const x of L.slice(i)) { cel = (x.esp || []).find(e => e && e.t && !e.corpo); if (cel) break; } const raiz = marchaLista && marchaLista.length > 2 && !marchaLista[0].corpo ? marchaLista[0] : null; if (raiz) cel = { t: raiz.t, nome: raiz.nome }; out.push(Object.assign({}, c, raiz ? { texto: c.texto + ` Guarde este nome: ${raiz.nome}. Vamos seguir os descendentes dela por bilhões de anos.` } : {}, { plano: 'retrato', esp: [cel || { t: { foto: 0, quimio: 0.6, preda: 0, mov: 0.4, ades: 0, memb: 0.5, lc: 560, larg: 80, tam: 1 }, nome: 'a primeira célula' }] })); }
    else if (MARCOS_DOC.includes(tp)) out.push(tp === 'sexo' ? Object.assign({}, c, { plano: 'sexo', dur: 9 }) : c);
    else if (tp === 'cat' && /bola de neve/i.test(tit)) um('bola', x => /bola de neve/i.test(x.titulo || ''), n => `E não será a única: este planeta ainda vai congelar inteiro mais ${n} ${n > 1 ? 'vezes' : 'vez'}.`);
    else if (tp === 'cat' && c.efeito === 'meteoro') um('met', x => x.tipo === 'cat' && x.efeito === 'meteoro', n => `Mais ${n} ${n > 1 ? 'grandes impactos ainda vão' : 'grande impacto ainda vai'} atingir este mundo.`);
    else if (tp === 'vulcao') um('vul', x => x.tipo === 'vulcao', n => `Mais ${n} ${n > 1 ? 'erupções gigantes ainda virão' : 'erupção gigante ainda virá'}.`);
    else if (tp === 'cat') um('gel', x => x.tipo === 'cat' && x.efeito === 'gelo' && !/bola de neve/i.test(x.titulo || ''), n => `Outras ${n} glaciações ainda virão.`);
    else if (tp === 'extincao') { if (!vistos.ext && (/em massa/i.test(tit) || !L.slice(i + 1).some(x => x.tipo === 'extincao' && /em massa/i.test(x.titulo || '')))) um('ext', x => x.tipo === 'extincao', n => `Esta não será a última: este mundo ainda vai passar por mais ${n} ${n > 1 ? 'extinções' : 'extinção'}.`); }
    else if (tp === 'placas') um('pla', x => x.tipo === 'placas', n => `Os continentes ainda vão se juntar e se separar mais ${Math.ceil(n / 2)} vezes.`);
    else if (tp === 'geo' && /ferro|meteorito|anox|oxigênio volta|apodrece|perdem o oxig/i.test(tit + c.texto)) { if (/oxigênio volta/i.test(tit)) return; if (/perdem o oxig|apodrece/i.test(tit)) um('anox', x => /perdem o oxig|apodrece/i.test(x.titulo || ''), n => `Isso ainda vai se repetir ${n} ${n > 1 ? 'vezes' : 'vez'}.`); else out.push(c); }
    else if (tp === 'geo') out.push(c);
    else if (tp === 'nat') { if (nat++ < 2) out.push(c); }
    else if (tp === 'passo' || tp === 'seg') { if (tp === 'passo' || seg++ < 3) out.push(c); }
  });
  // o herói: capítulos da linhagem que vamos seguir
  if (marchaLista && marchaLista.length > 2) {
    const raiz = marchaLista[0].nome, mudou = e => { const c = e.corpo; if (!c) return 'ainda são células soltas, mas cada vez mais complexas'; if (c.forma !== 'animal') return 'viram um corpo feito de muitas células'; return { peixe: 'ganham nadadeiras e olhos, e nadam atrás de comida', enguia: 'ficam compridos e ondulam pelo fundo', cefalopode: 'ganham tentáculos', artropode: 'ganham uma armadura e patas articuladas', inseto: 'ganham seis patas', tetrapode: 'saem da água sobre quatro patas', voador: 'ganham asas', bipede: 'ficam de pé sobre duas pernas e usam as mãos' }[c.plano] || 'mudam de forma'; };
    const caps = marchaLista.slice(1).filter((e, k, l) => k === l.length - 1 || e.nivel > (k ? l[k - 1].nivel : marchaLista[0].nivel)).slice(-4);
    let ultT = ''; caps.forEach((e, k) => { let mt = mudou(e); if (mt === ultT) mt = 'continuam mudando, geração após geração, cada vez mais adaptados'; else ultT = mt; const ref = out.reduce((m, c) => c.ageMa != null && Math.abs(c.ageMa - e.ageMa) < Math.abs((m.ageMa ?? 1e9) - e.ageMa) ? c : m, out[0]);
      out.push({ ageMa: e.ageMa + 0.01, tipo: 'heroi', plano: 'retrato', idade: fmtAge(e.ageMa), titulo: `Nossa linhagem: ${e.nome}`, texto: `Os descendentes de ${raiz} ${mt}. Agora se chamam ${e.nome}.`, amb: ref.amb, foto: ref.foto, esp: [{ t: e.t, corpo: e.corpo, nome: e.nome }], seed: 40 + k, dur: 6 }); });
    out.sort((a, b) => (a.ageMa ?? 0) - (b.ageMa ?? 0));
    out.forEach((c, k) => { if (c.tipo === 'extincao' && out.slice(k + 1).some(x => x.tipo === 'heroi')) { out[k] = Object.assign({}, c, { texto: c.texto + ` E os descendentes de ${raiz}? Será que sobrevivem?` }); const j = out.findIndex((x, q) => q > k && x.tipo === 'heroi'); out[j] = Object.assign({}, out[j], { texto: 'Eles sobreviveram. ' + out[j].texto }); } });
  }
  // ficha do planeta logo depois do nascimento; lupas antes da primeira vida e dos primeiros animais
  const iN = out.findIndex(c => c.tipo === 'nasce'); if (iN >= 0) out.splice(iN, 0, { ageMa: (out[iN].ageMa ?? 0) - 0.01, tipo: 'ficha', plano: 'ficha', idade: 'Ano zero', titulo: `A ficha de ${(st.nome || '').trim() || 'um novo planeta'}`, texto: 'Estas são as regras deste mundo. Daqui para frente, ninguém mexe em mais nada: só o tempo, a física e o acaso. Vamos observar desde o ano zero.', amb: out[iN].amb, foto: (out.find(c => c.tipo === 'oceanos') || out[iN]).foto, ficha: fichaPlaneta(), esp: [], seed: 8, dur: 8 });
  [['vida', 'micro', 'Vamos mergulhar num oceano deste planeta…'], ['animal', 'submarino', 'De volta ao oceano, milhões de anos depois…']].forEach(([tp, dentro, tit]) => { const k = out.findIndex(c => c.tipo === tp); if (k < 0) return; const c = out[k], prox = tp === 'vida' ? { esp: [] } : out.slice(k).find(x => x.esp && x.esp.length) || c; out.splice(k, 0, { ageMa: c.ageMa - 0.01, tipo: tp === 'vida' ? 'vida' : 'lupa', plano: 'lupa', dentro, idade: c.idade, titulo: tit, texto: '', amb: c.amb, foto: c.foto, esp: prox.esp, seed: 21, dur: 3.5 }); });
  // perfil da espécie dominante: um bloco de documentário de natureza antes da marcha
  const pd = perfilDom; if (pd && pd.info && pd.info.corpo && marcosT.animal != null) {
    const iH = out.findIndex(c => c.tipo === 'hoje'), ref = out[iH >= 0 ? iH : out.length - 1], cp = pd.info.corpo, tr = pd.info.tr || {}, n = pd.nicho || {}, H = { t: traitsOf(pd.info), corpo: cp, nome: pd.nome }, cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
    const corpoTxt = cp.forma !== 'animal' ? 'um corpo sem forma fixa' : ({ peixe: 'corpo de peixe, com nadadeiras', enguia: 'corpo comprido que ondula', cefalopode: 'tentáculos, como um polvo', artropode: 'armadura e patas articuladas', inseto: 'seis patas', tetrapode: 'quatro patas', voador: 'asas', bipede: 'duas pernas e as mãos livres' }[cp.plano] || 'um corpo próprio');
    const cer = tr.cer > 0.7 ? 'um cérebro enorme para o tamanho do corpo' : tr.cer > 0.4 ? 'um cérebro grande' : 'um cérebro modesto', soc = tr.soc > 0.7 ? 'Vive em grupos grandes e organizados' : tr.soc > 0.4 ? 'Vive em pequenos grupos de parentes' : 'Passa a maior parte da vida sozinha';
    const terra = !!cp.terrestre, base = { ageMa: (ref.ageMa ?? age) - 0.02, idade: ref.idade, amb: ref.amb, foto: ref.foto, tipo: 'perfil', heroi: pd.nome, hora: 1, clima: 'limpo' }, P2 = [];
    const outroDe = (i) => i && i.corpo ? { t: traitsOf(i), corpo: i.corpo, nome: i.nome } : null;
    const vv = pd.vivo, v1 = vv ? 'Vive' : 'Viveu', ep = vv ? 'é' : 'era';
    P2.push(Object.assign({}, base, { plano: 'retrato', titulo: `Conheça ${pd.nome}`, texto: `${cap(pd.tipo)}. Tem ${corpoTxt} e ${cer}. ${cp.olhos ? 'Enxerga bem.' : 'Quase não enxerga: se guia pelo cheiro e pelas vibrações.'}${tr.man > 0.6 ? ' E manipula objetos com precisão.' : ''}`, esp: [H], seed: 81, dur: 7 }));
    const tx = pd.info.tax; if (tx && tx.reino) P2.push(Object.assign({}, base, { plano: 'ficha', especie: H, titulo: `A ficha de ${pd.nome}`, texto: `Como ler a ficha: o domínio diz o tipo de célula (Eukarya: com núcleo); o reino, o modo de vida (${tx.reino === 'Animalia' ? 'animal' : tx.reino === 'Plantae' ? 'planta' : tx.reino === 'Fungi' ? 'fungo' : 'protista'}); o filo, o plano do corpo; classe, ordem e família reúnem parentes cada vez mais próximos. Gênero e espécie formam o nome científico, ${pd.nome}, escrito em itálico.`, ficha: { tit1: 'Classificação', tit2: 'Como é', dados: [['Domínio', tx.dom], ['Reino', tx.reino], ['Filo', tx.filo], ['Classe', tx.classe], ['Ordem', tx.ordem], ['Família', tx.fam], ['Gênero', tx.gen], ['Espécie', pd.nome]], regras: [['Tamanho', n.massa || '?'], ['Habitat', terra ? 'terra firme' : 'mar'], ['Dieta', (n.papel || '').split(/[:.]/)[0]], ['Cérebro', tr.cer > 0.7 ? 'enorme' : tr.cer > 0.4 ? 'grande' : 'modesto'], ['Vida social', tr.soc > 0.7 ? 'grupos grandes' : tr.soc > 0.4 ? 'pequenos grupos' : 'solitária']] }, esp: [H], seed: 86, dur: 8 }));
    P2.push(Object.assign({}, base, { plano: 'protagonista', acao: 'passeio', titulo: `Onde vive ${pd.nome}`, texto: `${v1} ${n.hab || (terra ? 'em terra firme' : 'no mar')}.` + (vv ? ` A população está ${n.tend || 'estável'}: ${n.pop || ''}.` : ' Hoje, só restam os fósseis.'), esp: [H], seed: 82, dur: 7 }));
    const planta = pd.presa && (!pd.presa.corpo || pd.presa.corpo.forma !== 'animal');
    if (pd.presa) P2.push(Object.assign({}, base, { plano: 'protagonista', acao: planta ? 'passeio' : 'caca', outro: planta ? null : outroDe(pd.presa), titulo: `O que ${pd.nome} come`, texto: `${cap(n.papel || 'predador')}. ${planta ? 'Come principalmente' : 'Uma das suas presas ' + ep} ${pd.presa.nome}${pd.presaTipo ? ', ' + pd.presaTipo : ''}.`, esp: [H], seed: 83, dur: 7 }));
    else if (n.papel) P2.push(Object.assign({}, base, { plano: 'protagonista', acao: 'passeio', titulo: `O que ${pd.nome} come`, texto: `${cap(n.papel)}${n.come && n.come.length ? ': ' + n.come.map(c => c.nome).join(', ') + '.' : /predador/.test(n.papel) ? '. Caça o que for menor que ele e estiver por perto.' : '.'}`, esp: [H], seed: 83, dur: 7 }));
    if (pd.pred) P2.push(Object.assign({}, base, { plano: 'protagonista', acao: 'fuga', outro: outroDe(pd.pred), titulo: `Quem caça ${pd.nome}`, texto: `O maior perigo ${ep} ${pd.pred.nome}${pd.predTipo ? ', ' + pd.predTipo : ''}. Sobreviver a ele moldou o corpo e o comportamento de ${pd.nome}.`, esp: [H], seed: 84, dur: 7 }));
    P2.push(Object.assign({}, base, { plano: 'protagonista', acao: tr.soc > 0.5 ? 'bando' : 'filhotes', titulo: 'Família e sobrevivência', texto: `${soc}. ${marcosT.sexo != null ? 'Se reproduz por sexo: cada filhote é uma mistura dos pais. ' : ''}A linhagem de ${pd.nome} atravessou ${pd.ext} ${pd.ext === 1 ? 'extinção' : 'extinções'}${pd.grandes ? `, ${pd.grandes} delas em massa` : ''}, e chegou até aqui.`, esp: [H], seed: 85, dur: 7 }));
    const iF = out.findIndex(c => ['ferve', 'fim', 'hoje', 'epilogo'].includes(c.tipo)), k = iF >= 0 ? iF : out.length; P2.forEach(c => { c.ageMa = out[k] ? (out[k].ageMa ?? age) - 0.03 : age; c.idade = out[k] ? out[k].idade : c.idade; c.amb = out[k - 1] ? out[k - 1].amb : c.amb; c.foto = out[k - 1] ? out[k - 1].foto : c.foto; }); out.splice(k, 0, ...P2);
  }
  // comparação com a Terra, marco a marco
  { const ev = TERRA.filter(([k]) => !['celula', 'foto'].includes(k)).map(([k, n, ta]) => [n.replace(' (mitocôndria)', '').replace('Vida na terra firme', 'Vida em terra'), ta, marcosT[k] ?? null]), comuns = ev.filter(e => e[2] != null);
    if (comuns.length >= 3) { const iH = out.findIndex(c => c.tipo === 'hoje'), ref = out[iH >= 0 ? iH : out.length - 1], nm = (st.nome || '').trim() || 'Seu planeta', mx = Math.max(4600, ...comuns.map(e => e[2])) * 1.02;
      const d = comuns.map(([n, ta, v]) => [n, v - ta]), maior = d.slice().sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0], ult = comuns[comuns.length - 1], dt = ult[2] - ult[1];
      const fr = (n, x) => `${n.toLowerCase()} chegou ${fmtAge(Math.abs(x))} ${x < 0 ? 'antes' : 'depois'} do que na Terra`;
      const texto = `Em ${nm}, ${fr(ult[0], dt)}. A maior diferença: ${fr(maior[0], maior[1])}.` + (Math.abs(dt) < 300 ? ' Um ritmo parecidíssimo com o nosso.' : '');
      const iF2 = out.findIndex(c => ['ferve', 'fim', 'hoje', 'epilogo'].includes(c.tipo)), kc = iF2 >= 0 ? iF2 : out.length; out.splice(kc, 0, { ageMa: (out[kc] ? out[kc].ageMa ?? age : age) - 0.01, tipo: 'comparar', plano: 'comparar', idade: ref.idade, titulo: `${nm} e a Terra`, texto, amb: ref.amb, comp: { ev, max: mx, nome: nm }, esp: [], seed: 90, dur: 9 }); } }
  { const iTA = out.findIndex(c => c.tipo === 'terraA'), iAn = out.findIndex(c => c.tipo === 'animal');
    if (iTA >= 0 && (iAn < 0 || (out[iAn].ageMa ?? 0) > (out[iTA].ageMa ?? 0))) { out[iTA] = Object.assign({}, out[iTA], { titulo: 'Pequenos seres saem da água', texto: 'Atrás das plantas, saem os primeiros bichinhos: seres pequenos e simples, que comem restos e algas na beira da água. Os animais grandes ainda estão por vir.' });
      if (iAn >= 0) out[iAn] = Object.assign({}, out[iAn], { titulo: 'Surgem os animais grandes' }); } }
  // mapas do mundo: no começo e no fim
  const comMapa = out.filter(c => c.amb && c.amb.placas && c.amb.placas.length);
  const mapaCena = (c, tit) => ({ ageMa: c.ageMa, tipo: 'mapa', plano: 'mapa', idade: c.idade, titulo: tit, texto: (c.amb.terra || 0) < 0.05 ? `Ainda não existe vida em terra firme: os continentes são só rocha nua, areia e gelo. As cores do mar mostram onde ele é raso e onde é profundo. Temperatura média de ${Math.round(c.amb.Tc ?? 15)} °C.` : `Cada cor é um tipo de paisagem, definido pela temperatura e pela chuva de cada latitude: florestas onde chove muito, desertos onde o ar desce seco, gelo perto dos polos. Temperatura média de ${Math.round(c.amb.Tc ?? 15)} °C.`, amb: c.amb, esp: [], seed: 3, dur: 7 });
  if (comMapa.length) { const k = out.findIndex(c => c.tipo === 'oceanos'); const m = mapaCena(comMapa[0], 'O mapa deste mundo'); out.splice(k >= 0 ? k + 1 : Math.min(2, out.length), 0, m); }
  // marcha da evolução da linhagem que chegou mais longe
  const iHoje = (k => k >= 0 ? k : out.findIndex(c => c.tipo === 'hoje'))(out.findIndex(c => ['ferve', 'fim', 'hoje', 'epilogo'].includes(c.tipo)));
  if (marchaLista && marchaLista.length > 2) { const ref = out[iHoje >= 0 ? iHoje : out.length - 1]; out.splice(iHoje >= 0 ? iHoje : out.length, 0, { ageMa: ref.ageMa, tipo: 'marcha', plano: 'marcha', idade: ref.idade, titulo: `Da primeira célula a ${marchaLista[marchaLista.length - 1].nome}`, texto: 'Bilhões de anos em poucos segundos: cada figura é um ancestral da linhagem que chegou mais longe, do mais antigo ao mais recente.', amb: ref.amb, esp: [], marcha: marchaLista, seed: 5, dur: 10 }); }
  const hj = out.find(x => x.tipo === 'hoje'), ateHoje = comMapa.filter(c => !hj || c.ageMa <= hj.ageMa);
  if (ateHoje.length > 1) { const c = ateHoje[ateHoje.length - 1], k = out.findIndex(x => x.tipo === 'hoje'); out.splice(k >= 0 ? k : out.length, 0, mapaCena(c, 'O mapa no fim')); }
  // saltos no tempo entre momentos distantes
  const FR = [g => `Longos ${g} de evolução tediosa…`, g => `Nada de muito emocionante acontece por ${g}…`, g => `Milhões de gerações depois…`, g => `O tempo passa: ${g}…`];
  const fim = []; let nf = 0;
  out.forEach((c, i) => { const ant = fim[fim.length - 1];
    if (ant && c.ageMa != null && ant.ageMa != null && c.ageMa - ant.ageMa >= 400 && c.tipo !== 'mapa') { const g = fmtAge(c.ageMa - ant.ageMa); fim.push({ ageMa: c.ageMa, tipo: 'salto', plano: 'salto', idade: c.idade, titulo: FR[nf++ % FR.length](g), texto: '', amb: c.amb, esp: [], foto: c.foto, de: ant.ageMa, ate: c.ageMa, fotos: lapso(ant.ageMa, c.ageMa), seed: 11 + nf, dur: 3.4 });
      if (NOVIDADE.includes(c.tipo)) c = Object.assign({}, c, { texto: 'Então, algo que este mundo nunca viu acontece. ' + c.texto }); }
    fim.push(c); });
  return fim;
}
// ---------- história ----------
const worker = new Worker('js/sim-worker.js?v=15');
let phase = 'setup', age = P.tc * 1.2, running = false, lastT = 0, chem = false, simT = 0, ended = false;
function tl(title, text, cls, html) { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = `<b></b><span></span>`; li.firstChild.textContent = title; if (html) li.lastChild.innerHTML = html; else li.lastChild.textContent = text; $('tl').prepend(li); }
function setState(t, life) { $('statet').textContent = t; $('state').className = life ? 'life' : ''; }
function hud() { $('age').textContent = phase === 'setup' ? '—' : fmtAge(age); $('temp').textContent = phase === 'setup' ? fmtT(P.T) : climaAtual && P.reg === 'liquid' && age >= P.tc && !fimR ? Math.round(climaAtual.T) + ' °C' + (climaAtual.gelo ? ' ❄' : '') : fmtT(age < P.tc ? mix(2273, P.T, Math.min(1, age / P.tc) ** 0.5) : P.T); }
function start() {
  marcosT = {}; geoN = {}; envHist = []; marchaLista = null; perfilDom = null; extN = 0; extM = 0; enviado = false; climaHist = null; climaAtual = null; $('histbtn').disabled = true; fimR = null; fimCalor = false; P = calc(); phase = 'forming'; age = 0; lifeK = 0; o2 = false; terraK = 0; lago = false; nuvemVida = false; $('fos').innerHTML = ''; $('cat').innerHTML = '<p class="note">Nenhuma extinção registrada ainda.</p>'; fosD = null; chem = false; ended = false; simT = 0; $('tl').innerHTML = ''; $('sp').innerHTML = '<p class="note">As primeiras células aparecem depois do primeiro replicador.</p>'; $('sp').dataset.ids = ''; $('stats').innerHTML = '';
  const txt0 = `Uma bola de magma a uns 2.000 °C orbitando uma ${P.s.n}${st.bin === '3' ? ' (junto com sua gêmea)' : st.bin === '2' ? ' que tem uma companheira distante' : ''}.`;
  tl('0 anos: nasce ' + (nm() || 'o planeta'), txt0); Documentario.limpar(); lastSp = []; requestAnimationFrame(() => requestAnimationFrame(() => cena(nm() ? 'Nasce ' + nm() : 'Nasce um planeta', txt0 + ' Vamos acelerar o tempo e ver o que acontece com ele.', null, { tipo: 'nasce' })));
  setState('Oceano de magma'); $('go').textContent = '↺ Recomeçar'; $('pause').disabled = false; worker.postMessage({ cmd: 'pause' }); setRun(true);
  mx.fillStyle = '#04161c'; mx.fillRect(0, 0, MW, MH); $('micl').textContent = 'O planeta ainda está esfriando.';
}
function coolDone() {
  const Rr = { dry: ['Crosta sólida, sem água', 'A superfície esfriou, mas não há água para formar oceanos.'], frozen: ['O mundo congela', 'A água congelou na superfície. Embaixo do gelo pode existir um oceano escuro.'], steam: ['Estufa descontrolada', 'Quente demais: toda a água fica no céu como vapor.'], liquid: ['Chegam os oceanos', 'Milhões de anos de chuva enchem as bacias. Água líquida na superfície!'] }[P.reg];
  tl(fmtAge(age) + ': ' + Rr[0].toLowerCase(), Rr[1]); cena(Rr[0], Rr[1], null, { tipo: 'oceanos' });
  if (P.dens > 0) {
    chem = true; phase = 'chem'; const sp = simParams(); if (semente) sp.seed = semente; semente = null; ultSemente = sp.seed; mostraCodigo();
    if (P.sub) tl(fmtAge(age) + ': bolsões de água no subsolo', 'Sem oceanos, mas com água presa em rochas e minerais, como no deserto do Atacama. A química acontece no escuro, longe da luz. 🧪 Hipótese científica.');
    if (sp.solv !== 'agua') tl(fmtAge(age) + ': começa uma química diferente', `As moléculas se encontram em ${P.solvB.nome.toLowerCase()} (${P.solvB.tag} ${P.solvB.nota}). A vida aqui não usaria RNA, mas um polímero genético análogo, com seu próprio código. A química é ${Math.round(1 / Math.max(0.001, P.solvB.vel))} vezes mais lenta que na água a 27 °C.`);
    else tl(fmtAge(age) + ': começa a química do RNA', `Nucleotídeos (${{ au: 'ricos em A e U', eq: 'equilibrados', gc: 'ricos em G e C' }[st.nuc]}) se ligam ao acaso formando fitas. Erro de cópia por radiação: ${(sp.mu * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% por nucleotídeo.`);
    setState('Química do RNA em andamento'); sp.historia = false; sp.agua = +st.water; sp.T0 = P.T - 273.15; sp.tn = 0.457 * P.s.vida; sp.panspermia = st.orig === 'pans' && +st.imag >= 1; worker.postMessage({ cmd: 'start', p: sp }); worker.postMessage({ cmd: 'speed', v: st.speed }); if (running) worker.postMessage({ cmd: 'run' });
    $('micl').textContent = (P.solv === 'agua' ? 'Lagoa de RNA' : 'Lagoa de ' + P.solvB.nome.toLowerCase()) + ': linhas finas são fitas soltas; círculos coloridos são ribozimas que copiam fitas; traços escuros são cópias de uma linhagem.';
  } else { phase = 'barren'; setState(Rr[0]); $('micl').textContent = 'Sem água líquida, nenhuma molécula se forma aqui.'; }
}
function finish(t1, t2, life) { if (ended) return; ended = true; setTimeout(comparar, 0);
  { const vivas = lastSp.filter(s => s.n > 0), top = vivas.find(s => s.corpo && s.corpo.intel) || vivas.find(s => s.corpo && s.corpo.forma === 'animal') || vivas.find(s => s.corpo) || vivas[0]; const ne = (fosD && fosD.ext) ? fosD.ext.length : 0;
    cena(nm() ? nm() + ' hoje' : 'O planeta hoje', `${fmtAge(age)} depois de nascer. ${life ? `A vida segue com ${lastFrame ? lastFrame.nsp : vivas.length} espécies` + (lastFrame ? `, de ${lastFrame.ntot} que já existiram` : '') + `. O planeta passou por ${ne} ${ne === 1 ? 'extinção' : 'extinções'}.` + (top ? ` Entre os sobreviventes está ${top.nome}, ${top.tipo}.` : '') : t2} Fim desta história.`, null, { tipo: 'hoje' }); } phase = 'end'; worker.postMessage({ cmd: 'pause' }); setRun(false); $('pause').disabled = true; tl(fmtAge(age) + ': ' + t1, t2, life ? 'life' : ''); setState(t1, life); epilogo(); }
function fecho() {
  const N = nm() || 'Este planeta', m = marcosT, tot = lastFrame ? lastFrame.ntot : 0;
  const ate = m.ia != null ? 'chegou a criar mentes artificiais' : m.civ != null ? 'construiu cidades' : m.tec != null ? 'aprendeu a fazer fogo' : m.intel != null ? 'chegou a ter cérebros grandes' : m.animal != null ? 'chegou aos animais' : m.multi != null ? 'chegou aos seres com muitas células' : m.celula != null ? 'nunca passou das células' : null;
  const tx = ate ? `${N} viveu ${fmtAge(age)}. Nesse tempo, ${tot ? tot.toLocaleString('pt-BR') + ' espécies' : 'muitas espécies'} nasceram, e quase todas desapareceram. A vida aqui ${ate}. Nenhum desses seres soube que estava sendo observado. Mas alguém viu tudo. E, em algum lugar, outro planeta talvez esteja começando agora.` : `${N} viveu ${fmtAge(age)} sem que a vida aparecesse. Mesmo assim, foi um mundo inteiro, com oceanos, tempestades e auroras que ninguém viu. Em algum lugar, outro planeta talvez esteja começando agora.`;
  cena('Epílogo', tx, null, { tipo: 'epilogo' });
}
function epilogo() {
  $('histbtn').disabled = false; marchaPedida = true; worker.postMessage({ cmd: 'ancestrais' });
  const N = nm() || 'O planeta';
  if (fimCalor) { fimR = 'calor'; snap('Os oceanos fervem', `${N} com ${fmtAge(age)}: a estrela ficou brilhante demais, a água virou vapor e a vida acabou.`); }
  if (st.star === 'G' || st.star === 'F') setTimeout(() => { if (phase !== 'end') return; fimR = 'gelo'; age = Math.max(age, P.s.vida);
    const tx = `Com ${fmtAge(P.s.vida)}, a estrela incha e vira uma gigante vermelha, que queima a superfície${P.d < 1 ? ' e talvez engula o planeta' : ''}. Depois solta as camadas de fora e sobra só o núcleo: uma anã branca do tamanho da Terra, que vai esfriando. Sem calor, ${N.toLowerCase() === 'o planeta' ? 'o planeta' : N} congela para sempre.`;
    tl(fmtAge(age) + ': a estrela morre', tx, 'cat'); cena('Gelo eterno', tx, null, { tipo: 'fim', fim: 'gelo' }); snap('Gelo eterno', tx); fecho(); }, 1800);
  else { const tx = st.star === 'M' ? 'Anãs vermelhas vivem trilhões de anos: a estrela ainda vai brilhar muito depois de todas as estrelas como o Sol terem morrido.' : 'Estrelas laranja vivem dezenas de bilhões de anos: esta ainda tem muito tempo pela frente.'; tl(fmtAge(age) + ': a estrela continua', tx); fecho(); }
}
function photo(title, sub) {
  const url = pc.toDataURL('image/jpeg', 0.85); const el = document.createElement('div'); el.className = 'card';
  const facts = [[fmtAge(age), 'idade do planeta'], [fimR === 'gelo' ? 'abaixo de −200 °C' : fimR === 'calor' ? 'acima de 100 °C' : fmtT(P.T), 'temperatura média'], [P.d.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' UA', 'da ' + P.s.n + (st.bin === '3' ? ' dupla' : '')], [WN[+st.water], 'água'], ['atmosfera ' + AN[P.a], 'massa ' + P.m.toLocaleString('pt-BR') + '× Terra'], [st.cod === 'terra' ? 'da Terra' : 'sorteado', 'código genético']];
  el.innerHTML = `<img alt="Fotografia do planeta"><div><h3 style="margin:0 0 4px;font-size:24px"></h3><p class="note" style="margin:0 0 12px"></p><div class="facts">${facts.map(() => '<div><b></b><span></span></div>').join('')}</div></div>`;
  el.querySelector('img').src = url; el.querySelector('h3').textContent = title; el.querySelector('p').textContent = sub;
  el.querySelectorAll('.facts div').forEach((d, i) => { d.querySelector('b').textContent = facts[i][0]; d.querySelector('span').textContent = facts[i][1]; });
  const al = $('album'); if (al.firstElementChild && al.firstElementChild.tagName === 'P') al.innerHTML = ''; al.prepend(el);
}
function snap(title, sub) { requestAnimationFrame(() => requestAnimationFrame(() => photo(title, sub))); }
worker.onmessage = e => {
  const d = e.data;
  if (d.clima) { climaAtual = d.clima; placas(d.clima.placas); } if (d.chist) { climaHist = d.chist; climaGrafico(); }
  if (d.type === 'codigo') { showCode(d); return; }
  if (d.type === 'genoma') { showGenome(d); return; }
  if (d.type === 'ancestrais') { if (marchaPedida) { marchaPedida = false; marchaLista = escolheMarcha(d.lista); perfilDom = d.perfil; conquistas(); enviarResultado(); } else historia(d.lista); return; }
  if (d.type === 'lote') { loteRes.push(Object.assign({ _st: d.st }, d.m)); loteMostrar(); return; }
  if (d.type === 'lotei') { $('lotest').textContent = `Rodando a história ${d.i + 1} de ${loteN}…`; return; }
  if (d.type === 'loteprog') { $('lotest').textContent = `Rodando a história ${d.i + 1} de ${loteN} (idade ${fmtAge(d.idade)})…`; return; }
  if (d.type === 'lotefim') { loteOn = false; $('lote').disabled = false; $('lotestop').disabled = true; $('lotest').textContent = `Pronto: ${loteRes.length} histórias.`; return; }
  if (loteOn) return;
  if (phase === 'setup' || !chem) return;
  if (d.type === 'fim') { if (!ended) finish('fim desta história', lastFrame && lastFrame.pop ? `A vida segue com ${lastFrame.nsp} espécies e ${lastFrame.pop} células. ${st.star === 'F' ? 'A estrela branca está envelhecendo.' : ''}` : 'Nenhuma vida se estabeleceu. Tente outras condições.', !!(lastFrame && lastFrame.pop)); return; }
  if (d.type !== 'frame' || ended) return;
  lastFrame = d; simT = d.t; age = P.tc + d.t * 0.5;
  if (!envHist.length || age - envHist[envHist.length - 1].age >= 100) { let foto = ''; try { const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(pc, 0, 0, 160, 160); foto = c.toDataURL('image/jpeg', 0.65); } catch (e) { } envHist.push({ age, amb: envAtual(), foto, fogo: marcosT.tec != null, cidade: marcosT.civ != null }); }
  const ageFrame = age;
  for (const v of d.ev) {
    if (v.t != null) age = P.tc + v.t * 0.5; const A = fmtAge(P.tc + v.t * 0.5);
    if (v.k === 'vida' || v.k === 'celula') marcoT(v.k); else if (v.k.startsWith('marco:')) marcoT(v.k.slice(6));
    if (v.k === 'panspermia') { marcoT('vida'); const tx = 'Uma rocha arrancada de outro mundo cai no oceano. Dentro dela, esporos que dormiram por milhões de anos acordam. A vida não nasceu aqui: chegou de fora. (Hipótese da panspermia.)'; tl(A + ': a vida chega do espaço', tx, 'life'); setState('A vida chegou do espaço!', true); lifeK = 0.02; cena('A vida chega do espaço', 'Às vezes, a vida não começa: ela chega. ' + tx, null, { tipo: 'geo', efeito: 'meteoritos' }); snap('A vida chega do espaço', tx); }
    else if (v.k === 'vida') { const s = v.seq; const p = v.pos, hs = v.haste; const fmt = p >= 0 ? esc(s.slice(0, p - hs)) + '<mark>' + esc(s.slice(p - hs, p)) + '</mark><b>' + esc(s.slice(p, p + 4)) + '</b><mark>' + esc(s.slice(p + 4, p + 4 + hs)) + '</mark>' + esc(s.slice(p + 4 + hs)) : esc(s);
      tl(A + ': surgiu vida!', '', 'life', `Uma fita ${P.solv === 'agua' ? 'de RNA' : 'do polímero genético'} de ${s.length} nucleotídeos se dobrou num grampo (haste de ${hs} pares, alça <b>${esc(s.slice(p, p + 4))}</b>) e passou a copiar a si mesma: <code>${fmt}</code>`);
      setState('Surgiu vida!', true); lifeK = 0.02; cena('A primeira vida', `Uma fita de ${P.solv === 'agua' ? 'RNA' : 'polímero genético'} com ${s.length} letras se dobra sobre si mesma e passa a copiar a si mesma. Nenhuma molécula foi escolhida para isso: foi o acaso, depois de ${fmtAge(P.tc + v.t * 0.5 - P.tc)} de química.`); snap('Vida! O primeiro replicador', `Uma ribozima de RNA começou a copiar a si mesma, ${fmtAge(P.tc + v.t * 0.5 - P.tc)} depois dos oceanos.`); }
    else if (v.k === 'perdeu') tl(A + ': o replicador sumiu', 'Erros de cópia e a quebra das fitas acabaram com a linhagem. A química continua.');
    else if (v.k === 'celula') { tl(A + ': a primeira protocélula', `${P.solv === 'metano' ? 'Sem membrana possível no metano, a ribozima e fitas vizinhas se organizam numa gota estruturada' : P.solv === 'agua' ? 'Uma bolha de lipídios envolveu a ribozima e fitas vizinhas' : 'Uma bolha de moléculas que se organizam em ' + P.solvB.nome.toLowerCase() + ' envolveu a ribozima e fitas vizinhas'}: um genoma de ${v.g.length} nucleotídeos. Agora ele é lido em códons.`, 'life'); setState('Células no oceano', true); cena('A primeira célula', `Uma bolha envolve a ribozima e outras fitas. Nasce a primeira célula, com um genoma de ${v.g.length} letras, lido em trincas.`); $('micl').textContent = 'Oceano visto de lado: a luz da estrela vem de cima, as fontes hidrotermais brilham no fundo. Cada célula é desenhada a partir do genoma dela.'; }
    else if (v.k.startsWith('geo:')) { if (v.k === 'geo:ferve') fimCalor = true; if (v.k === 'geo:meteoritos') { tl(A + ': chuva de meteoritos', v.texto); cena(v.titulo, v.texto, null, { tipo: 'geo', efeito: 'meteoritos' }); continue; } tl(A + ': ' + v.titulo.toLowerCase(), v.texto, 'cat'); geoN[v.k] = (geoN[v.k] || 0) + 1; if (!/junta|parte|degelo|bolaneve/.test(v.k) || geoN[v.k] <= 2) cena(v.titulo, v.texto, null, { tipo: v.k === 'geo:estufa' ? 'estufa' : v.k === 'geo:ferve' ? 'ferve' : v.k === 'geo:bolaneve' ? 'cat' : /junta|parte/.test(v.k) ? 'placas' : 'geo', efeito: v.k === 'geo:bolaneve' ? 'gelo' : v.k === 'geo:anoxia' ? 'anoxia' : undefined }); }
    else if (v.k === 'eco') { tl(A + ': começa a era dos ecossistemas', 'Surgem as células complexas. Daqui em diante o jogo acompanha também espécies inteiras de algas, plantas e animais, cada uma com milhões de indivíduos, e não só células.', 'life'); }
    else if (v.k === 'nat') { tl(A + ': ' + v.titulo.toLowerCase(), v.texto, 'life'); cena(v.titulo, v.texto, v.spInfo, { tipo: 'nat', acao: v.acao, outro: v.outroInfo, heroi: v.spInfo && v.spInfo.nome }); }
    else if (v.k === 'seg') { tl(A + ': 🎬 ' + v.titulo, v.texto, 'life'); cena(v.titulo, v.texto, v.spInfo, { tipo: v.passo ? 'passo' : 'seg', acao: v.acao, outro: v.outroInfo, heroi: v.heroi }); }
    else if (v.k.startsWith('cat:')) { tl(A + ': ' + v.titulo.toLowerCase(), v.texto, 'cat'); if (v.k === 'cat:meteoro' || v.k === 'cat:gelo' || v.k === 'cat:vulcao') cena(v.titulo, v.texto, null, { tipo: v.k === 'cat:vulcao' ? 'vulcao' : 'cat', efeito: v.k.slice(4) }); }
    else if (v.k === 'extincao') { extN++; if (/massa/.test(v.titulo)) extM++; tl(A + ': ' + v.titulo.toLowerCase(), v.texto, 'ext'); cena(v.titulo, v.texto, null, { tipo: 'extincao' }); if (/massa/.test(v.titulo)) snap(v.titulo, v.texto); }
    else if (v.k === 'extinta') { if (fimCalor) finish('fim da vida', 'O planeta voltou a ser estéril.', false); else finish('a vida foi extinta', 'Todas as células morreram. O planeta voltou a ser estéril.', false); }
    else if (v.k === 'marco:dna' && P.solv !== 'agua') tl(A + ': um polímero genético mais estável', 'O genoma cresceu, e uma versão mais estável do polímero genético reduz os erros de cópia, como o DNA fez na Terra.', 'life');
    else if (v.k.startsWith('marco:')) { tl(A + ': ' + v.titulo[0].toLowerCase() + v.titulo.slice(1), v.texto + (v.spInfo ? ` Espécie: ${v.spInfo.nome}.` : ''), 'life'); if (v.k !== 'marco:hgt') cena(v.titulo, v.texto + (v.spInfo ? ` A espécie se chama ${v.spInfo.nome}.` : ''), v.spInfo, { tipo: v.k.slice(6) });
      if (v.k === 'marco:multi') snap('Multicelularidade!', `${v.spInfo ? v.spInfo.nome : 'Uma espécie'} passou a viver em colônias de células grudadas.`);
      if (v.k === 'marco:o2') o2 = true;
      if (v.k === 'marco:terraP') snap(v.titulo, v.texto);
      if (v.k === 'marco:terraA') snap(v.titulo, v.texto);
      if (v.k === 'marco:nuvem') { nuvemVida = true; snap(v.titulo, v.texto); }
      if (v.k === 'marco:lago') { lago = true; snap(v.titulo, v.texto); } }
  }
  age = ageFrame;
  if (d.fase === 'rna') drawRNA(d); else if (d.cel) { drawCells(d); if (d.foto > 0.02) { lifeK = clamp(d.foto * 2.5, 0.02, 1); const f = d.cel; let rr = 0, gg = 0, bb = 0, n = 0; for (let i = 0; i < d.pop; i += 3) { const o = i * 16; if (f[o + 3] > 0.3) { const c = Desenho.cor({ foto: f[o + 3], quimio: f[o + 4], preda: f[o + 5], lc: f[o + 9], larg: f[o + 10] }, P.s.pico); rr += c[0]; gg += c[1]; bb += c[2]; n++; } } if (n) lifeCol = [rr / n * 0.6, gg / n * 0.6, bb / n * 0.6]; } }
  stats(d);
  if (d.terra != null) { terraK = d.terra * 0.8; if (d.planta) { const c = Desenho.cor(d.planta, P.s.pico); terraCol = c.map(v => v * 0.75); } }
  if (d.hist) { fosD = d; fossil(); catalogo(d); }
  if (d.sp) lastSp = d.sp;
  const now = performance.now(); if (d.sp && now - galT > 900) { galT = now; gallery(d.sp); }
};
const FORM = [0, 9000, 6000, 4000, 2500, 1200], BAR = [0, 20, 40, 80, 160, 400];
function tick(t) {
  const dt = Math.min(100, t - (lastT || t)); lastT = t;
  if (running) {
    if (phase === 'forming') { age += P.tc * 1.1 * dt / FORM[st.speed]; if (age >= P.tc) { age = P.tc; coolDone(); } }
    else if (phase === 'barren') { age += BAR[st.speed] * dt / 16; if (age >= P.maxAge) { age = P.maxAge; finish('planeta estéril', `${fmtAge(age)} sem água líquida: a química nunca começou.`, false); } }
    if (!P.lock) rot += dt * 0.00004 * (st.speed + 1); cloudRot += dt * 0.00002 * (st.speed + 1);
  } else if (phase === 'setup') { if (!P.lock) rot += dt * 0.00004; }
  scene(phase === 'setup' ? P.tc * 2 : age); hud(); paisagem(t); requestAnimationFrame(tick);
}
function setRun(v) { running = v; $('pause').textContent = v ? '❚❚ Pausar' : '▶ Continuar'; if (chem && !ended) worker.postMessage({ cmd: v ? 'run' : 'pause' }); }
$('histbtn').onclick = () => { setRun(false); worker.postMessage({ cmd: 'ancestrais' }); };
$('go').onclick = start; $('docvideo').onclick = () => { const nm = ($('nome') && $('nome').value.trim()) || 'Planeta vivo', lk = /claude|localhost|^$/.test(location.hostname) ? '' : location.host + location.pathname.replace(/index\.html$/, ''); const hj = Documentario.todas().reduce((m, c) => c.tipo === 'hoje' || c.tipo === 'ferve' ? Math.max(m, c.ageMa || 0) : m, 0) || age, anos = hj >= 1000 ? (hj / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' bilhões de anos' : Math.round(hj) + ' milhões de anos'; Documentario.abrirVideo({ codigo: codigoPlaneta(ultSemente), nome: nm, link: lk, titulo: `Deixei ${nm === 'Planeta vivo' ? 'um planeta' : nm} evoluir por ${anos}`, sub: marcoNovo(), fotos: lapso(0, 1e9) }); };
function marcoNovo() { return marcosT.ia != null ? 'Da primeira célula à inteligência artificial' : marcosT.tec != null ? 'Da primeira célula ao fogo' : marcosT.animal != null ? 'Da primeira célula aos animais' : 'Bilhões de anos de evolução'; }
$('docbtn').onclick = () => { setRun(false); Documentario.abrirCom(montarDoc(Documentario.todas())); }; Documentario.init(); $('pause').onclick = () => setRun(!running);
function changed() { fimR = null; fimCalor = false; P = calc(); if (P.lock) rot = 0; labels(); orbit(); save(); if (phase !== 'setup') { phase = 'setup'; chem = false; ended = false; lifeK = 0; o2 = false; terraK = 0; lago = false; nuvemVida = false; worker.postMessage({ cmd: 'pause' }); setRun(false); $('pause').disabled = true; $('go').textContent = '▶ Começar a história'; setState('Condições mudaram: comece uma nova história'); } }
for (const id of ['star', 'bin', 'water', 'atm', 'nuc', 'cod', 'imag', 'mod', 'dia', 'incl', 'lua', 'orig']) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; st[id] = b.dataset.v; changed(); };
$('mundos').onclick = e => { const b = e.target.closest('button'); if (b) mundo(b.dataset.v); };
$('bio').onclick = e => { const d = e.target.closest('[data-s]'); if (!d) return; const b = P.bio.find(x => x.id === d.dataset.s); if (!b || !b.liq || !b.livre) return; st.solv = st.solv === b.id ? 'auto' : b.id; changed(); };
$('bio').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('bio').onclick(e); } };
$('dist').oninput = () => { st.dist = +$('dist').value; changed(); }; $('mass').oninput = () => { st.mass = +$('mass').value; changed(); };
$('nome').oninput = () => { st.nome = $('nome').value.slice(0, 40); save(); };
$('speed').oninput = () => { st.speed = +$('speed').value; labels(); worker.postMessage({ cmd: 'speed', v: st.speed }); save(); };

// ---------- código do planeta: as regras + a semente da história ----------
const CAMPOS = ['star', 'bin', 'water', 'atm', 'nuc', 'cod', 'imag', 'mod', 'dia', 'incl', 'lua', 'orig'];
let semente = null, ultSemente = null;
function codigoPlaneta(seed) {
  if (!seed) return ''; let c = CAMPOS.map(id => { const k = [...$(id).children].findIndex(b => b.dataset.v === st[id]); return Math.max(0, k).toString(36); }).join('');
  c += (+st.dist).toString(36).padStart(2, '0') + (+st.mass).toString(36) + seed.toString(36).padStart(4, '0');
  c = c.toUpperCase(); return 'PV-' + c.match(/.{1,4}/g).join('-');
}
function aplicarCodigo(txt) {
  const c = (txt || '').toUpperCase().replace(/^PV/, '').replace(/[^0-9A-Z]/g, '').toLowerCase(); if (c.length !== CAMPOS.length + 7) return false;
  const vals = CAMPOS.map((id, i) => { const b = $(id).children[parseInt(c[i], 36)]; return b ? b.dataset.v : null; }); if (vals.some(v => v == null)) return false;
  const n = CAMPOS.length, dist = parseInt(c.slice(n, n + 2), 36), mass = parseInt(c[n + 2], 36), seed = parseInt(c.slice(n + 3), 36); if (!(dist >= 0 && dist <= 100 && mass >= 1 && mass <= 12 && seed > 0)) return false;
  CAMPOS.forEach((id, i) => st[id] = vals[i]); st.dist = dist; st.mass = mass; $('dist').value = dist; $('mass').value = mass; for (const b of $('mundos').children) b.setAttribute('aria-pressed', 'false');
  changed(); semente = seed; return true;
}
function mostraCodigo() { const cod = codigoPlaneta(ultSemente); if (!cod) return; $('codnota').innerHTML = `Código desta história: <b style="font-family:monospace;letter-spacing:.5px">${cod}</b> <button class="btn" id="codcopy" style="min-height:36px;padding:0 10px;margin-left:6px">Copiar</button>`;
  $('codcopy').onclick = () => { let ok = false; try { navigator.clipboard.writeText(cod); ok = true; } catch (e) { } $('codcopy').textContent = ok ? '✓ Copiado' : cod; }; }
$('codusar').onclick = () => { const ok = aplicarCodigo($('codin').value); $('codnota').textContent = ok ? 'Código carregado! Toque em começar: a história vai se repetir igualzinha.' : 'Esse código não parece certo. Ele começa com PV- e tem 19 letras e números.'; };

// ---------- conquistas ----------
const CONQ = [
  ['vida', '🦠', 'Está vivo!', 'A vida surgiu'], ['terraP', '🌿', 'Terra verde', 'Plantas em terra firme'], ['terraA', '🐾', 'Primeiros passos', 'Animais saem da água'], ['voo', '🪽', 'Dono do céu', 'Animais que voam'],
  ['rede', '🍄', 'Mente em rede', 'Fungos ligam a floresta'], ['intel', '🧠', 'Uma mente', 'Surge um cérebro grande'], ['tec', '🔥', 'Fogo!', 'Uma espécie usa ferramentas'], ['civ', '🏙️', 'Civilização', 'Cidades no planeta'], ['ia', '🤖', 'Nova vida', 'Surge uma inteligência artificial'],
  ['aqua', '🐙', 'Inteligência aquática', 'A espécie mais inteligente vive na água'], ['sobre', '☄️', 'Sobrevivente', 'Linhagem atravessa 3 extinções em massa'], ['anaV', '🔴', 'Luz vermelha', 'Tecnologia sob uma anã vermelha'],
  ['gemeo', '🌍', 'Gêmeo da Terra', 'Tecnologia a menos de 300 milhões de anos da data da Terra'], ['bola', '❄️', 'Degelo', 'A vida sobrevive a uma bola de neve'], ['pans', '🌠', 'Semente das estrelas', 'Vida vinda do espaço']];
let conqFeitas = {}; try { conqFeitas = JSON.parse(localStorage.getItem('pv-conq') || '{}'); } catch (e) { }
function conquistas() {
  const m = marcosT, pd = perfilDom, novas = [];
  const tem = { vida: m.vida != null, terraP: m.terraP != null, terraA: m.terraA != null, voo: m.voo != null, rede: m.rede != null, intel: m.intel != null, tec: m.tec != null, civ: m.civ != null, ia: m.ia != null,
    aqua: m.intel != null && pd && pd.info && pd.info.corpo && !pd.info.corpo.terrestre && (pd.info.tr || {}).cer > 0.6, sobre: !!(pd && pd.grandes >= 3), anaV: m.tec != null && st.star === 'M', gemeo: m.tec != null && Math.abs(m.tec - 4540) < 300, bola: (geoN['geo:degelo'] || 0) > 0 && m.vida != null, pans: st.orig === 'pans' && m.vida != null };
  CONQ.forEach(([k, ic, nm]) => { if (tem[k] && !conqFeitas[k]) { conqFeitas[k] = { em: Date.now(), planeta: (st.nome || '').trim() || null }; novas.push(ic + ' ' + nm); } });
  if (novas.length) { try { localStorage.setItem('pv-conq', JSON.stringify(conqFeitas)); } catch (e) { } tl('🏆 Conquista: ' + novas.join(', '), 'Veja todas na seção Conquistas.', 'life'); }
  desenhaConq();
}
function desenhaConq() { const el = $('conq'); if (!el) return; el.innerHTML = CONQ.map(([k, ic, nm, ds]) => { const f = conqFeitas[k]; return `<div style="border:1px solid var(--line);border-radius:12px;padding:10px;${f ? '' : 'opacity:.45;filter:grayscale(1)'}"><div style="font-size:24px">${ic}</div><b style="font-size:14px">${nm}</b><div class="note" style="font-size:12px">${ds}${f && f.planeta ? ' · ' + f.planeta : ''}</div></div>`; }).join(''); }
desenhaConq();

// ---------- ciência cidadã: resumo anônimo de cada história vai para o banco (Baserow) ----------
const VERSAO = 'v1.0', BASEROW_FORM = '-gdKaPfMVhrs24IJG80P0BQ8vGZBYy8tzikz_7YgVwc'; // slug do formulário público do Baserow
let enviado = false, contribuir = true; try { contribuir = localStorage.getItem('pv-contribuir') !== '0'; } catch (e) { }
function resumoHistoria() {
  const m = marcosT, pd = perfilDom, r = x => x == null ? null : Math.round(x), F = id => 'field_' + id, tx = pd && pd.info && pd.info.tax;
  const terra = st.star === 'G' && +st.dist === 76 && +st.mass === 4 && st.water === '2' && st.dia === '24' && st.incl === '23' && st.lua === '2' && st.cod === 'terra' && st.orig === 'local';
  return { [F(13324615)]: codigoPlaneta(ultSemente), [F(13324616)]: VERSAO, [F(13324617)]: new Date().toISOString(), [F(13324618)]: { M: 9996767, K: 9996768, G: 9996769, F: 9996770 }[st.star] || null,
    [F(13324619)]: +P.m.toFixed(2), [F(13324620)]: +P.d.toFixed(3), [F(13324621)]: st.water, [F(13324622)]: st.lua, [F(13324623)]: P.lock ? 'travado' : String(st.dia), [F(13324624)]: String(st.incl), [F(13324625)]: st.cod, [F(13324626)]: st.orig, [F(13324627)]: terra,
    [F(13324628)]: r(age), [F(13324629)]: r(m.vida), [F(13324630)]: r(m.foto), [F(13324631)]: r(m.o2), [F(13324632)]: r(m.mito), [F(13324633)]: r(m.sexo), [F(13324634)]: r(m.multi), [F(13324635)]: r(m.animal), [F(13324636)]: r(m.terraP), [F(13324637)]: r(m.terraA), [F(13324638)]: r(m.voo), [F(13324639)]: r(m.intel), [F(13324640)]: r(m.tec), [F(13324641)]: r(m.civ), [F(13324642)]: r(m.ia),
    [F(13324643)]: extN, [F(13324644)]: extM, [F(13324645)]: geoN['geo:bolaneve'] || 0, [F(13324646)]: pd ? pd.nome : '', [F(13324647)]: tx && tx.reino ? [tx.dom, tx.reino, tx.filo, tx.classe, tx.ordem, tx.fam].join(' > ') : '', [F(13324648)]: pd && pd.info && pd.info.corpo ? (pd.info.corpo.terrestre ? 'terra' : 'mar') : '',
    [F(13324649)]: JSON.stringify(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, r(v)]))) };
}
function enviarResultado() {
  if (enviado || !contribuir || !BASEROW_FORM || !ultSemente) return; enviado = true;
  const cod = codigoPlaneta(ultSemente) + '|' + VERSAO; let ja = []; try { ja = JSON.parse(localStorage.getItem('pv-enviados') || '[]'); } catch (e) { } if (ja.includes(cod)) return;
  fetch(`https://api.baserow.io/api/database/views/form/${BASEROW_FORM}/submit/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resumoHistoria()) })
    .then(res => { if (!res.ok) throw new Error(res.status); ja.push(cod); try { localStorage.setItem('pv-enviados', JSON.stringify(ja.slice(-200))); } catch (e) { } tl('🔬 Obrigado! O resumo desta história entrou no banco de dados do Planeta vivo.', 'Só números e nomes da simulação: nada sobre você. Dá para desligar em Conquistas.', 'life'); })
    .catch(() => { enviado = false; });
}
if ($('contrib')) { $('contrib').checked = contribuir; $('contrib').onchange = () => { contribuir = $('contrib').checked; try { localStorage.setItem('pv-contribuir', contribuir ? '1' : '0'); } catch (e) { } }; }
window.pvDebug = () => ({ marcosT, ultSemente, perfilDom });
function save() { window.claude?.hot?.snapshot?.(() => ({ ...st })); }
function boot(d) { if (d && d.star) Object.assign(st, d); $('dist').value = st.dist; $('mass').value = st.mass; $('speed').value = st.speed; $('nome').value = st.nome || ''; P = calc(); labels(); orbit(); save(); comparar(); requestAnimationFrame(tick); }
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
