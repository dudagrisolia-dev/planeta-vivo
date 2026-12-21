// Clima e geografia vivos.
// - Clima por latitude: modelo de balanço de energia com 18 faixas (Budyko 1969; North 1975). O calor viaja do equador
//   aos polos levado pelo vento e pelas correntes; um oceano aberto em volta de um polo isola esse polo (como a corrente
//   circumpolar antártica). O gelo reflete luz e pode avançar até o equador (Terra bola de neve).
// - Chuva por latitude: faixa chuvosa no equador, desertos por volta de 30°, chuva nas latitudes médias; mais calor,
//   mais chuva (~7% por °C); supercontinentes nos trópicos ganham monções.
// - Termostato do carbono (Walker, Hays & Kasting 1981): vulcões soltam CO2, a chuva sobre rochas quentes o retira;
//   plantas aceleram o desgaste das rochas (Berner 1997). Metano dos micróbios antes da Grande Oxidação (Kasting 2005).
// - Nutrientes: fósforo vem do desgaste das rochas; ferro dissolvido até o oxigênio chegar; nitrogênio limitado pela
//   falta de molibdênio antes do oxigênio (Anbar & Knoll 2002); oceanos sem oxigênio com calor + excesso de nutrientes.
// - Placas continentais que andam, com ciclo de supercontinente.
var Clima = (() => {
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, DEG = Math.PI / 180;
  const NB = 18, LAT = Array.from({ length: NB }, (_, i) => -85 + i * 10), XB = LAT.map(l => Math.sin(l * DEG)), WB = LAT.map(l => Math.cos(l * DEG));
  const SW = WB.reduce((a, b) => a + b, 0);
  const P2 = x => (3 * x * x - 1) / 2;
  const B = 2.09, D0 = 3.8, Q0 = 340;
  function dist(a, b) { const c = Math.sin(a.lat * DEG) * Math.sin(b.lat * DEG) + Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.cos((a.lon - b.lon) * DEG); return Math.acos(clamp(c, -1, 1)) / DEG; }
  const media = arr => arr.reduce((s, v, i) => s + v * WB[i], 0) / SW;
  function criar(p, r) {
    const water = p.agua ?? 2, terra = [0.6, 0.45, 0.3, 0.08][water] ?? 0.3, n = water === 3 ? 3 : 5 + ((r() * 3) | 0);
    const pesos = Array.from({ length: n }, () => 0.5 + r()), sw = pesos.reduce((a, b) => a + b, 0);
    const placas = pesos.map(w => { const f = terra * w / sw, rad = Math.acos(1 - 2 * f) / DEG; return { lon: r() * 360 - 180, lat: (r() - 0.5) * 140, r: rad, vlon: (r() - 0.5) * 0.9, vlat: (r() - 0.5) * 0.5, area: f }; });
    const T0 = p.T0 ?? 15, Lq0 = 1 / (1 + 0.4 * (1 - (p.tc || 100) / (p.tn || 4570))), sen2 = (p.saz ?? Math.sin(23.4 * DEG)) ** 2, travado = p.dia === 0;
    const K = { placas, terra, C: 1, M: 0, O: 0.001, T: T0, T0, gelo: false, tnE: p.tn || 4570, idade0: p.tc || 100, Lrel: 1, hist: [], conexoes: [], tect: p.tect !== false, congelado: !!p.congelado || T0 < 3, ev: [], chuva: 1, gelos: 0,
      s2: travado ? -0.625 : 5 / 16 * (3 * sen2 - 2), Tb: new Array(NB).fill(T0), Pb: new Array(NB).fill(1), Lb: new Array(NB).fill(terra), gb: new Array(NB).fill(false), Pf: 1, Fe: 1, N: 0.6, anox: 0, anoxT: 0, anoxCd: 0, prodMar: 1, riftT: 0, lipT: 0, Lq: Lq0 };
    faixas(K); K.A = 0; K.A = Q0 * media(XB.map((x, i) => (1 + K.s2 * P2(x)) * (1 - albedo(K, i, T0)))) - B * T0; // calibra para começar em T0
    for (let k = 0; k < 8; k++) { energia(K, 0); K.A += (K.T - T0) * B; } energia(K, 0); K.W0 = intemp(K, false);
    return K;
  }
  function albedo(K, i, T) { const L = K.Lb[i], gelo = T < (L > 0.3 ? -5 : -10); return gelo ? 0.62 : 0.29 * (1 - L) + L * (K.Pb[i] < 0.4 ? 0.38 : 0.32); }
  // terra firme em cada faixa (amostrando longitudes dentro das placas)
  function faixas(K) { for (let i = 0; i < NB; i++) { let n = 0; for (let k = 0; k < 36; k++) { const pt = { lat: LAT[i], lon: -175 + k * 10 }; if (K.placas.some(pl => dist(pl, pt) < pl.r)) n++; } K.Lb[i] = n / 36; } }
  // balanço de energia por faixa, com transporte de calor (vento + correntes) e retroalimentação do gelo
  function energia(K, forc) {
    const Q = Q0 * (K.Lq ?? 1), A = K.A - forc; // Q0 = fluxo de hoje na Terra; o planeta recebe Lq vezes isso
    // passagem oceânica em volta de um polo (faixas de 55° a 65°) isola esse polo
    const sul = K.Lb[3] < 0.05, norte = K.Lb[14] < 0.05;
    for (let it = 0; it < 4; it++) {
      const al = K.Tb.map((T, i) => albedo(K, i, T)), Tm = media(K.Tb);
      for (let i = 0; i < NB; i++) { const polar = (i <= 2 && sul) || (i >= 15 && norte), D = D0 * (polar ? 0.6 : 1); K.Tb[i] = (Q * (1 + K.s2 * P2(XB[i])) * (1 - al[i]) - A + D * Tm) / (B + D); }
    }
    K.gb = K.Tb.map((T, i) => T < (K.Lb[i] > 0.3 ? -5 : -10));
    // chuva: equador chuvoso, desertos em ~30°, latitudes médias úmidas, polos secos; monção sobre terra tropical
    for (let i = 0; i < NB; i++) { const a = Math.abs(LAT[i]), base = a < 12 ? 1.7 : a < 20 ? 1.1 : a < 37 ? 0.35 : a < 62 ? 1.0 : 0.3, mon = a < 32 ? 1 + 0.7 * K.Lb[i] : 1; K.Pb[i] = base * mon * clamp(Math.exp(0.07 * (K.Tb[i] - 15)), 0.1, 3) * (K.gb[i] ? 0.2 : 1); }
    K.T = media(K.Tb); K.gelo = K.gb.every(g => g); K.chuva = media(K.Pb);
  }
  // intemperismo: rochas expostas, quentes e molhadas consomem CO2
  function intemp(K, plantas) { let s = 0; for (let i = 0; i < NB; i++) if (!K.gb[i]) s += K.Lb[i] * WB[i] * Math.exp(0.077 * (K.Tb[i] - K.T0)) * Math.sqrt(K.Pb[i]); return Math.max(1e-4, s / SW * (plantas ? 1.8 : 1) * (K.tect ? 1 : 0.6)); }
  const Lg = (t, tn) => 1 / (1 + 0.4 * (1 - t / tn));
  function passo(K, idade, vida) {
    // placas e ciclo de supercontinente (~500 milhões de anos)
    if (K.tect) {
      const fase = ((idade - K.idade0) % 500) / 500, junta = fase > 0.5;
      if (K.fase0 != null && K.fase0 < 0.8 && fase >= 0.8) K.ev.push('junta'); if (K.fase0 != null && K.fase0 > fase) K.ev.push('parte'); K.fase0 = fase;
      let cx = 0, cy = 0, cz = 0; for (const pl of K.placas) { cx += Math.cos(pl.lat * DEG) * Math.cos(pl.lon * DEG) * pl.area; cy += Math.cos(pl.lat * DEG) * Math.sin(pl.lon * DEG) * pl.area; cz += Math.sin(pl.lat * DEG) * pl.area; }
      const c = { lon: Math.atan2(cy, cx) / DEG, lat: Math.atan2(cz, Math.hypot(cx, cy)) / DEG };
      for (const pl of K.placas) { const dlon = ((c.lon - pl.lon + 540) % 360) - 180, dlat = c.lat - pl.lat, d = Math.hypot(dlon, dlat) || 1, k = junta ? 0.35 : -0.25; if (!junta || dist(pl, c) > pl.r * 0.8) { pl.lon += (pl.vlon + k * dlon / d) * 0.5; pl.lat += (pl.vlat + k * dlat / d) * 0.5; } pl.lat = clamp(pl.lat, -80, 80); pl.lon = ((pl.lon + 540) % 360) - 180; }
      if (K.t5 == null || ++K.t5 >= 10) { K.t5 = 0; faixas(K); K.conexoes = K.placas.map((a, i) => K.placas.map((b, j) => i !== j && dist(a, b) < (a.r + b.r) * 0.85)); }
    } else if (!K.conexoes.length) K.conexoes = K.placas.map(() => K.placas.map(() => false));
    K.Lrel = Lg(idade, K.tnE) / Lg(K.idade0, K.tnE); K.Lq = Lg(idade, K.tnE);
    // metano e oxigênio
    const alvoM = vida.vida ? (vida.o2 ? 0.04 : 1) : 0; K.M += (alvoM < K.M ? 0.12 : 0.04) * (alvoM - K.M);
    const alvoO = !vida.o2 ? 0.001 : vida.plantas ? 1 : 0.25, O0 = K.O; K.O += 0.015 * (alvoO - K.O);
    if (O0 < 0.05 && K.O >= 0.05) K.ev.push('ferro');
    // clima: forçante do CO2 (~3 °C por dobra) e do metano (até ~10 °C)
    const gelo0 = K.gelo; energia(K, 6.0 * Math.log2(K.C) + 20 * K.M);
    if (K.congelado) { } else if (!gelo0 && K.gelo) { K.gelos++; K.ev.push('bolaneve'); } else if (gelo0 && !K.gelo) K.ev.push('degelo');
    // termostato do carbono
    const V = (K.tect ? 1 : 0.45) * (1 + (K.riftT > 0 ? 0.4 : 0)) * (K.lipT > 0 ? K.lipF || 3 : 1), Wt = intemp(K, vida.plantas) / K.W0;
    K.C = clamp(K.C * Math.exp((K.gelo ? 0.05 : 0.12) * (V - Wt)), 1e-5, 3000); if (K.riftT > 0) K.riftT--; if (K.lipT > 0) K.lipT--;
    // nutrientes e produtividade do mar
    K.Pf += 0.02 * (Math.pow(Wt, 0.7) * (vida.plantas ? 1.3 : 1) - K.Pf);
    K.Fe = K.O < 0.05 ? 1 : Math.max(0, K.Fe - 0.01); K.N = K.O < 0.1 ? 0.6 : 1;
    const grad = K.Tb[9] - (K.Tb[0] + K.Tb[17]) / 2, ress = 0.8 + 0.4 * clamp(grad / 40, 0, 1);
    K.prodMar = clamp(Math.pow(K.Pf, 0.7) * K.N * (0.9 + 0.1 * K.Fe) * ress * (K.gelo ? 0.3 : 1), 0.05, 2.5);
    // oceanos sem oxigênio: calor + excesso de nutrientes + pouco oxigênio
    K.anox = clamp(0.5 * clamp((K.T - 22) / 10, 0, 1) + 0.5 * clamp(K.Pf - 1, 0, 1) + (K.O < 0.4 ? 0.15 : 0), 0, 1);
    if (K.anoxCd > 0) K.anoxCd--;
    if (K.O >= 0.2 && K.anoxT === 0 && K.anoxCd === 0 && K.anox > 0.65) { K.anoxT = 60; K.anoxCd = 400; K.anoxNovo = true; K.euxinia = K.anox > 0.85; K.ev.push('anoxia'); }
    else if (K.anoxT > 0 && --K.anoxT === 0) K.ev.push('fimanoxia');
  }
  // derrame vulcânico gigante: muito CO2 de uma vez (como o que precedeu a extinção do Permiano)
  function lip(K, sev = 0.5) { K.lipT = Math.max(K.lipT, Math.round(10 + 60 * sev)); K.lipF = Math.max(K.lipT > 0 ? K.lipF || 1 : 1, 1 + 4 * sev); }
  const Tlat = (K, lat) => { const f = clamp((lat + 85) / 10, 0, NB - 1), i = Math.floor(f), j = Math.min(NB - 1, i + 1); return K.Tb[i] + (K.Tb[j] - K.Tb[i]) * (f - i); };
  const Plat = (K, lat) => K.Pb[clamp(Math.round((lat + 85) / 10), 0, NB - 1)];
  const Tlocal = (K, i) => Tlat(K, K.placas[i].lat);
  // chuva no continente: a da latitude, menor no interior de continentes grandes
  const chuvaLocal = (K, i) => Plat(K, K.placas[i].lat) / Math.pow(1 + K.placas[i].area / 0.08, 0.3);
  function escolhePlaca(K, r) { let x = r() * K.terra; for (let i = 0; i < K.placas.length; i++) { x -= K.placas[i].area; if (x <= 0) return i; } return 0; }
  return { criar, passo, lip, Tlocal, Tlat, Plat, chuvaLocal, escolhePlaca, dist, LAT };
})();
