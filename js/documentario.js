// Paisagem viva e modo documentário "cineasta".
// Cada cena tem um PLANO (espaço, panorama, mergulho, submarino, microscópio ou protagonista),
// uma hora do dia, um clima e uma câmera que se move. As camadas da paisagem se deslocam
// em velocidades diferentes (paralaxe), o que dá profundidade.
var Paisagem = (function () {
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  const rnd = seed => { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const fotos = new Map();
  function foto(src) { if (!src) return null; let im = fotos.get(src); if (!im) { im = new Image(); im.src = src; fotos.set(src, im); } return im.complete && im.naturalWidth ? im : null; }

  // ---------- céu ----------
  function cores(amb, hora) {
    const s = amb.estrela;
    if (amb.fase === 'magma') return { top: [40, 10, 8], hor: [150, 45, 18], luz: 0.8 };
    if (amb.fase === 'vapor') return { top: [150, 120, 70], hor: [225, 195, 130], luz: 0.8 };
    if (amb.atm === 0) return { top: [3, 4, 12], hor: mixc([16, 18, 32], s, 0.15), luz: 1 };
    let top = amb.o2 ? [40, 92, 172] : [125, 92, 70], hor = amb.o2 ? [160, 200, 236] : [218, 164, 112];
    if (amb.atm === 2) { top = mixc(top, [150, 130, 90], 0.5); hor = mixc(hor, [220, 200, 150], 0.5); }
    if (hora === 0 || hora === 2) { top = mixc(top, [70, 50, 110], 0.55); hor = mixc(hor, [255, 140, 80], 0.6); }
    if (hora === 3) { top = [4, 7, 20]; hor = [18, 26, 52]; }
    return { top: mixc(top, s, 0.12), hor: mixc(hor, s, 0.2), luz: hora === 3 ? 0.35 : hora === 1 ? 1 : 0.75 };
  }
  function ceu(ctx, W, hz, amb, cena, t, R, px) {
    let k = cores(amb, cena.hora);
    if (cena.ceuTrans) { const a = cores(Object.assign({}, amb, { o2: false }), cena.hora), b = cores(Object.assign({}, amb, { o2: true }), cena.hora), w = ease(clamp(((cena._u ?? 1) - 0.15) / 0.6)); k = { top: mixc(a.top, b.top, w), hor: mixc(a.hor, b.hor, w), luz: a.luz + (b.luz - a.luz) * w }; }
    let g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, rgb(k.top)); g.addColorStop(1, rgb(k.hor)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 2);
    if (cena.hora === 3 || amb.atm === 0 || amb.fase === 'magma') { const r = rnd(7); ctx.fillStyle = '#fff'; for (let i = 0; i < 140; i++) { const x = ((r() * W * 1.6 - px * 0.05) % W + W) % W, y = r() * hz * 0.95; ctx.globalAlpha = 0.3 + 0.7 * r() * (0.7 + 0.3 * Math.sin(t * 2 + i)); ctx.fillRect(x, y, 1.4, 1.4); } ctx.globalAlpha = 1; }
    // sol: nasce à esquerda, alto ao meio-dia, se põe à direita
    if (amb.fase !== 'vapor' && cena.hora !== 3) {
      const hx = [0.15, 0.62, 0.86][cena.hora] ?? 0.6, hy = [0.82, 0.25, 0.8][cena.hora] ?? 0.3;
      const sr = Math.max(6, Math.min(W * 0.07, W * 0.028 * amb.sol)) * (cena.hora === 1 ? 1 : 1.3), sx = W * hx - px * 0.03, sy = hz * hy;
      const sol = (x, y, r, c) => { const sg = ctx.createRadialGradient(x, y, 0, x, y, r * 5); sg.addColorStop(0, rgb(c)); sg.addColorStop(0.2, rgb(c, 0.9)); sg.addColorStop(1, rgb(c, 0)); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 7); ctx.fill(); };
      const c = cena.hora === 1 ? amb.estrela : mixc(amb.estrela, [255, 120, 60], 0.5);
      sol(sx, sy, sr, c); if (amb.bin === '3') sol(sx - sr * 3.4, sy + sr * 1.3, sr * 0.8, c); if (amb.bin === '2') sol(W * 0.2, hz * 0.18, 2, [255, 255, 255]);
    }
    if (cena.hora !== 3 && amb.lua > 0 && amb.atm > 0 && amb.fase !== 'vapor' && amb.fase !== 'magma') { const mx = W * 0.78 - px * 0.03, my = hz * 0.22, mr = W * (amb.lua === 2 ? 0.045 : 0.02); ctx.fillStyle = 'rgba(240,240,250,0.35)'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,205,220,0.25)'; ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.25, 0, 7); ctx.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.18, 0, 7); ctx.fill(); }
    if (cena.hora === 3 && amb.lua > 0 && amb.fase !== 'vapor') { const mx = W * 0.25 - px * 0.03, my = hz * 0.3, mr = W * (amb.lua === 2 ? 0.03 : 0.014); ctx.fillStyle = '#e8e6dc'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill(); ctx.fillStyle = rgb(k.top, 0.9); ctx.beginPath(); ctx.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.9, 0, 7); ctx.fill(); }
    // nuvens
    if (amb.atm > 0 && amb.fase !== 'magma') {
      const nc = cena.clima === 'limpo' ? 3 : 7, cc = cena.hora === 3 ? [50, 60, 90] : cena.hora === 1 ? [255, 255, 255] : [255, 190, 150];
      for (let i = 0; i < nc; i++) { const x = ((R.n[i] * W * 2 + t * 6 * (0.5 + R.n[i + 9]) - px * 0.15) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, y = hz * (0.12 + 0.5 * R.n[i + 4]), w = W * (0.12 + 0.12 * R.n[i + 2]);
        ctx.fillStyle = rgb(cc, cena.clima === 'chuva' ? 0.55 : 0.35); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + (k - 1.5) * w * 0.35, y + Math.sin(k * 2) * w * 0.05, w * 0.32, w * 0.12, 0, 0, 7); ctx.fill(); } }
    }
    return k;
  }
  // relevo: soma de senos com fases sorteadas
  function cume(ctx, W, base, alt, px, f, R, i0, cor, topo) {
    const h = x => { const X = x + px * f; let y = 0, a = 1, fr = 0.0035; for (let k = 0; k < 5; k++) { y += a * Math.sin(X * fr + R.n[i0 + k] * 6.28); a *= 0.5; fr *= 2.3; } return y / 1.9; };
    const Y = x => base - alt * (0.55 + 0.5 * h(x));
    ctx.beginPath(); ctx.moveTo(0, base + 4); for (let x = 0; x <= W; x += 4) ctx.lineTo(x, Y(x)); ctx.lineTo(W, base + 4); ctx.closePath();
    ctx.fillStyle = cor; ctx.fill();
    if (topo) { ctx.save(); ctx.clip(); const sl = base - alt * 0.78; const g = ctx.createLinearGradient(0, sl - alt * 0.3, 0, sl + alt * 0.06); g.addColorStop(0, topo); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sl + alt * 0.06); ctx.restore(); }
  }
  function nevoa(k, a) { return rgb(k.hor, a); }
  function clima(ctx, W, H, cena, t) {
    const c = cena.clima;
    if (c === 'chuva') { ctx.strokeStyle = 'rgba(200,215,235,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 160; i++) { const x = ((i * 73.1 + t * 30) % (W + 40)) - 20, y = ((i * 41.7 + t * 700) % (H + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 1.5, y + 10); } ctx.stroke(); }
    if (c === 'neve' || c === 'cinzas') { ctx.fillStyle = c === 'neve' ? 'rgba(255,255,255,0.8)' : 'rgba(70,60,55,0.7)'; for (let i = 0; i < 110; i++) { const x = ((i * 91.3 + Math.sin(t + i) * 20 + t * 10) % W + W) % W, y = (i * 57.9 + t * (30 + (i % 5) * 8)) % H; ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3), 0, 7); ctx.fill(); } }
  }
  let T = 0;
  function dir(ctx, x, y, S, e, pico, seed, esq, ang, vel) { ctx.save(); ctx.translate(x, y); if (esq) ctx.scale(-1, 1); Desenho.criatura(ctx, 0, 0, S, e.t, e.corpo, pico, seed, ang || 0, T * (vel || 1) + seed * 0.37); ctx.restore(); }
  function etiqueta(ctx, x, y, txt, W) { if (!txt) return; const fs = Math.max(12, W * 0.024); ctx.font = `600 ${fs}px Outfit, sans-serif`; const w = ctx.measureText(txt).width + fs; ctx.fillStyle = 'rgba(10,15,30,0.75)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - fs * 2.1, w, fs * 1.5, fs * 0.5) : ctx.rect(x - w / 2, y - fs * 2.1, w, fs * 1.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 5, y - fs * 0.62); ctx.lineTo(x + 5, y - fs * 0.62); ctx.lineTo(x, y - fs * 0.1); ctx.fill(); ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y - fs * 0.95); ctx.textAlign = 'left'; }

  // ---------- planos ----------
  const R0 = i => (Math.sin(i * 127.1) * 43758.5453) % 1 * (Math.sin(i * 127.1) < 0 ? -1 : 1);
  function espaco(ctx, W, H, cena, u, t) {
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, W, H);
    const r = rnd(cena.seed || 3); ctx.fillStyle = '#fff'; for (let i = 0; i < 220; i++) { ctx.globalAlpha = 0.2 + 0.8 * r(); ctx.fillRect((r() * W - u * 30 + W) % W, r() * H, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1); } ctx.globalAlpha = 1;
    const amb = cena.amb, sg = ctx.createRadialGradient(W * 1.05, H * 0.1, 0, W * 1.05, H * 0.1, W * 0.7); sg.addColorStop(0, rgb(cena.fim === 'gelo' ? [230, 240, 255] : amb.estrela, cena.fim === 'gelo' ? 0.25 : 0.55)); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    const yMax = H > W * 1.2 ? H * 0.55 : H * 0.82, R = Math.min(W, yMax) * (0.3 + 0.12 * ease(u)), cx = W * (0.5 - 0.05 * (u - 0.5)), cy = (H > W * 1.2 ? H * 0.32 : H * 0.45);
    const im = foto(cena.foto);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    if (im) ctx.drawImage(im, cx - R * 1.06, cy - R * 1.06, R * 2.12, R * 2.12); else { ctx.fillStyle = '#345'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    const sh = ctx.createLinearGradient(cx + R, cy - R, cx - R, cy + R); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.55, 'rgba(0,0,0,0.1)'); sh.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (cena.efeito === 'gelo') { ctx.fillStyle = `rgba(235,245,255,${0.55 * ease(u)})`; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    ctx.restore();
    if (amb.atm > 0 && cena.fim !== 'gelo') { ctx.strokeStyle = amb.o2 ? 'rgba(140,190,255,0.45)' : 'rgba(255,190,140,0.4)'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, 7); ctx.stroke(); }
    if (cena.efeito === 'meteoritos') { for (let i = 0; i < 14; i++) { const ph = (t * 0.6 + i * 0.37) % 1, a = R0(i) * 6.28, d0 = R * (2.2 - 1.2 * ph), mx = cx + Math.cos(a) * d0, my = cy + Math.sin(a) * d0; if (d0 < R * 1.05) continue; ctx.strokeStyle = `rgba(255,230,180,${0.8 * (1 - ph)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * R * 0.15, my + Math.sin(a) * R * 0.15); ctx.stroke(); } }
    if (cena.efeito === 'meteoro') {
      const k = clamp(u * 1.6), mx = cx + R * 2.2 - R * 2.9 * k, my = cy - R * 1.8 + R * 2.1 * k;
      if (k < 1) { const tg = ctx.createLinearGradient(mx, my, mx + R * 0.9, my - R * 0.65); tg.addColorStop(0, 'rgba(255,240,200,1)'); tg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.strokeStyle = tg; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + R * 0.9, my - R * 0.65); ctx.stroke(); }
      else { const f = clamp((u - 0.62) * 3), fx = cx - R * 0.7, fy = cy + R * 0.3, fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, R * (0.2 + 1.2 * f)); fg.addColorStop(0, `rgba(255,250,220,${1 - f})`); fg.addColorStop(0.4, `rgba(255,140,50,${0.8 * (1 - f)})`); fg.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, R * 1.5, 0, 7); ctx.fill(); }
    }
  }
  function micro(ctx, W, H, cena, u, t) {
    const esp = (cena.esp || []).filter(e => !e.corpo); const pico = cena.amb.pico;
    const [w0, w1] = cena.amb.solv === 'amonia' ? [[30, 80, 85], [5, 20, 25]] : [[20, 70, 90], [3, 14, 24]];
    let g = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.max(W, H) * 0.7); g.addColorStop(0, rgb(w0)); g.addColorStop(1, rgb(w1)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const z = 1 + 0.25 * ease(u), lista = esp.length ? esp : (cena.esp || []).slice(0, 3);
    ctx.save(); ctx.translate(W / 2, H * 0.4); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.4);
    const r = rnd(cena.seed || 1); ctx.fillStyle = 'rgba(220,240,255,0.18)'; for (let i = 0; i < 90; i++) { const x = (r() * W + t * 8 * (0.3 + r())) % W, y = (r() * H + t * 4) % H; ctx.beginPath(); ctx.arc(x, y, 0.6 + r() * 1.6, 0, 7); ctx.fill(); }
    if (!lista.length || cena.tipo === 'vida') { const NU = [[255, 120, 110], [120, 200, 255], [255, 220, 110], [140, 240, 160]]; for (let j = 0; j < 7; j++) { const cx0 = W * (0.15 + 0.7 * ((j * 0.37) % 1)), cy0 = H * (0.18 + 0.55 * ((j * 0.61) % 1)), n = 10 + j * 3, big = j === 3; for (let q = 0; q < n; q++) { const a = q * 0.55 + t * (big ? 0.6 : 0.3) + j, rr = (big ? 0.012 : 0.007) * Math.min(W, H) * (big ? 1 : 0.8), x = cx0 + (big ? Math.cos(a) * (q * 1.2 + 6) * rr * 0.35 : (q - n / 2) * rr * 1.6), y = cy0 + (big ? Math.sin(a) * (q * 1.2 + 6) * rr * 0.35 : Math.sin(q * 0.8 + t + j) * rr * 2); ctx.fillStyle = rgb(NU[(q * 7 + j) % 4], big ? 0.95 : 0.6); ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); } } }
    ctx.globalAlpha = 0.3; lista.slice(0, 3).forEach((e, i) => { if (!e.t) return; for (let k = 0; k < 14; k++) { const x = (r() * W * 1.2 + t * 6 * (k % 2 ? 1 : -1)) % W, y = r() * H; Desenho.celula(ctx, (x + W) % W, y, Math.min(W, H) * 0.012, e.t, pico, k, k, false); } }); ctx.globalAlpha = 1;
    lista.slice(0, 5).forEach((e, i) => { if (!e.t) return; for (let k = 0; k < 8; k++) { const a = r() * 6.28 + t * (0.12 + 0.12 * (e.t.mov || 0)) * (k % 2 ? 1 : -1), d = Math.min(W, H) * (0.12 + 0.32 * r()), x = W / 2 + Math.cos(a) * d * 1.3, y = H * 0.38 + Math.sin(a * 1.2) * d * 0.7, rr = Math.min(W, H) * 0.026 * Math.min(1.5, e.t.tam || 1);
      if (i === 0 && k === 0) { const s = clamp((u - 0.35) * 2.5), off = rr * 1.15 * ease(s); Desenho.celula(ctx, x - off, y, rr, e.t, pico, a, i * 7 + k, true); if (s > 0) Desenho.celula(ctx, x + off, y, rr, e.t, pico, a + 1, i * 7 + k + 1, true); }
      else Desenho.celula(ctx, x, y, rr, e.t, pico, a, i * 7 + k, true); } });
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H * 0.4, Math.min(W, H) * 0.3, W / 2, H * 0.4, Math.max(W, H) * 0.65); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(230,240,255,0.8)'; ctx.font = `${Math.max(11, W * 0.02)}px Outfit, sans-serif`; ctx.fillText('ampliado mil vezes', W * 0.05, H * 0.08);
  }
  // ---------- biomas: cada cena mostra um lugar do planeta, escolhido pelo clima daquela latitude ----------
  const NOMEB = { gelo: 'manto de gelo', tundra: 'tundra', deserto: 'deserto', estepe: 'planalto rochoso', savana: 'savana', floresta: 'floresta', selva: 'floresta tropical' };
  function corBioma(tipo, amb, ruido) {
    const v = amb.lifeCol || [60, 140, 70], z = ruido || 0, sh = c => c.map(x => clamp(x + z, 0, 255));
    if (!['gelo', 'tundra'].includes(tipo) && (amb.terra || 0) < 0.05) return sh(tipo === 'deserto' ? [196, 150, 100] : [140, 112, 88]);
    return sh({ gelo: [232, 240, 247], tundra: [168, 166, 150], deserto: mixc([214, 172, 112], amb.estrela || [255, 240, 220], 0.12), estepe: [158, 120, 92], savana: mixc(v, [196, 176, 96], 0.6), floresta: mixc(v, [30, 50, 30], 0.35), selva: mixc(v, [10, 40, 25], 0.45) }[tipo]);
  }
  function tipoBioma(T, P) { return T < -6 ? 'gelo' : T < 4 ? 'tundra' : P < 0.45 ? (T > 15 ? 'deserto' : 'estepe') : P > 1.25 && T > 18 ? 'selva' : P > 0.75 ? 'floresta' : 'savana'; }
  function bioma(cena) {
    if (cena._b) return cena._b; const a = cena.amb, r = rnd((cena.seed || 1) * 31 + 7);
    let T = a.Tc ?? 15, P = a.chuva ?? 1, lat = 0;
    if (a.Tb && a.Pb && a.placas && a.placas.length) { const pl = a.placas[(r() * a.placas.length) | 0]; lat = clamp(pl[1] + (r() - 0.5) * pl[2] * 0.9, -85, 85); const bi = clamp(Math.round((lat + 85) / 10), 0, 17); T = a.Tb[bi]; P = a.Pb[bi]; }
    if (cena.efeito === 'gelo' || a.fase === 'gelo') T = Math.min(T, -10);
    let tipo = a.fase === 'seco' ? (T > 15 ? 'deserto' : 'estepe') : tipoBioma(T, P);
    const hp = a.placas && a.placas.length ? Math.abs(Math.round(a.placas[0][0] * 7 + a.placas.length * 13)) : 1, estilos = ['colinas', 'mesas', 'agulhas'];
    const relevo = tipo === 'gelo' ? 'gelo' : tipo === 'deserto' ? (hp % 2 ? 'dunas' : 'mesas') : tipo === 'estepe' ? estilos[1 + hp % 2] : tipo === 'selva' ? 'colinas' : tipo === 'floresta' ? estilos[hp % 2] : estilos[hp % 3];
    const verde = (a.terra || 0) > 0.05 && !['gelo'].includes(tipo), veg = verde ? { tundra: 0.35, deserto: 0.15, estepe: 0.25, savana: 0.55, floresta: 1.1, selva: 1.5 }[tipo] || 0 : 0;
    return (cena._b = { tipo, T, P, lat, relevo, nome: (a.terra || 0) < 0.05 && !['gelo', 'tundra', 'deserto'].includes(tipo) ? 'terra nua, sem plantas' : tipo === 'savana' && T < 18 ? 'campos' : NOMEB[tipo], solo: corBioma(tipo, a), veg, esc: { tundra: 0.5, savana: 1, floresta: 1.2, selva: 1.8 }[tipo] || 0.8, semMar: tipo === 'deserto' || tipo === 'estepe' || a.fase === 'seco', alt: clamp(1 / Math.sqrt(a.grav || 1), 0.6, 1.8) });
  }
  // relevo com estilos: colinas, mesas (topo plano), agulhas (torres de pedra), dunas, gelo (picos serrilhados)
  function serra(ctx, W, base, alt, px, f, R, i0, cor, estilo, topo) {
    if (estilo === 'colinas' || !estilo) return cume(ctx, W, base, alt, px, f, R, i0, cor, topo);
    const n = (X, fr) => { let y = 0, a = 1; for (let k = 0; k < 4; k++) { y += a * Math.sin(X * fr + R.n[i0 + k] * 6.28); a *= 0.5; fr *= 2.2; } return y / 1.8; };
    const Y = x => { const X = x + px * f; let h;
      if (estilo === 'mesas') { const s = n(X, 0.007), p = Math.round(s * 2.5) / 2.5; h = 0.4 + 0.55 * (p + (s - p) * 0.2) + 0.04 * n(X, 0.05); }
      else if (estilo === 'agulhas') { const s = Math.abs(Math.sin(X * 0.011 + R.n[i0] * 6)) ** 9 + 0.6 * Math.abs(Math.sin(X * 0.023 + R.n[i0 + 1] * 6)) ** 14; h = 0.25 + 1.1 * s + 0.08 * n(X, 0.01); }
      else if (estilo === 'dunas') { const s = Math.sin(X * 0.006 + R.n[i0] * 6); h = 0.25 + 0.35 * (1 - Math.abs(s)) ** 1.5 + 0.1 * n(X, 0.003); }
      else { const s = ((X * 0.012 + R.n[i0] * 9) % 1 + 1) % 1, saw = s < 0.5 ? s * 2 : 2 - s * 2; h = 0.35 + 0.55 * saw * (0.6 + 0.4 * n(X, 0.002)); }
      return base - alt * h; };
    ctx.beginPath(); ctx.moveTo(0, base + 4); for (let x = 0; x <= W; x += 3) ctx.lineTo(x, Y(x)); ctx.lineTo(W, base + 4); ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
    if (topo) { ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, base - alt * 1.2, 0, base - alt * 0.5); g.addColorStop(0, topo); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, base); ctx.restore(); }
    if (estilo === 'mesas' || estilo === 'agulhas') { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, base - alt * k * 0.22); ctx.lineTo(W, base - alt * k * 0.22 + 3); ctx.stroke(); } ctx.restore(); }
  }
  // plantas genéricas por bioma (quando ainda não há espécie de planta terrestre desenhável)
  function plantaBioma(ctx, x, y, S, B, amb, i, t) {
    const v = amb.lifeCol || [60, 140, 70], esc = mixc(v, [0, 0, 0], 0.35), cl = mixc(v, [255, 255, 255], 0.2), tr = '#5a4030';
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + i) * 0.03);
    if (B.tipo === 'deserto') { ctx.fillStyle = rgb(mixc(v, [90, 120, 60], 0.5)); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-S * 0.06, -S * 0.6, S * 0.12, S * 0.6, S * 0.06) : ctx.rect(-S * 0.06, -S * 0.6, S * 0.12, S * 0.6); ctx.fill(); ctx.fillRect(-S * 0.2, -S * 0.38, S * 0.14, S * 0.06); ctx.fillRect(-S * 0.2, -S * 0.5, S * 0.06, S * 0.14); ctx.fillRect(S * 0.06, -S * 0.3, S * 0.13, S * 0.06); ctx.fillRect(S * 0.13, -S * 0.42, S * 0.06, S * 0.14); }
    else if (B.tipo === 'tundra' || B.tipo === 'estepe') { ctx.fillStyle = rgb(B.tipo === 'tundra' ? mixc(v, [120, 110, 80], 0.5) : mixc(v, [150, 130, 80], 0.5)); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc((k - 1.5) * S * 0.09, -S * 0.08 - (k % 2) * S * 0.04, S * 0.09, 0, 7); ctx.fill(); } }
    else if (B.tipo === 'savana') { ctx.strokeStyle = tr; ctx.lineWidth = S * 0.05; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(S * 0.05, -S * 0.4, -S * 0.02, -S * 0.7); ctx.stroke(); ctx.fillStyle = rgb(esc); ctx.beginPath(); ctx.ellipse(0, -S * 0.74, S * 0.42, S * 0.11, 0, 0, 7); ctx.fill(); ctx.fillStyle = rgb(v); ctx.beginPath(); ctx.ellipse(-S * 0.05, -S * 0.79, S * 0.34, S * 0.08, 0, 0, 7); ctx.fill(); }
    else if (B.tipo === 'selva') { ctx.fillStyle = '#3d2c22'; ctx.beginPath(); ctx.moveTo(-S * 0.09, 0); ctx.quadraticCurveTo(-S * 0.04, -S * 0.6, -S * 0.05, -S * 1.1); ctx.lineTo(S * 0.05, -S * 1.1); ctx.quadraticCurveTo(S * 0.04, -S * 0.6, S * 0.09, 0); ctx.fill(); for (let k = 0; k < 6; k++) { ctx.fillStyle = rgb(k % 2 ? v : esc); ctx.beginPath(); ctx.arc((k - 2.5) * S * 0.13, -S * 1.12 - Math.sin(k * 2) * S * 0.08, S * 0.2, 0, 7); ctx.fill(); } ctx.strokeStyle = rgb(cl, 0.6); ctx.lineWidth = 1.2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo((k - 1) * S * 0.2, -S * 1.0); ctx.quadraticCurveTo((k - 1) * S * 0.25, -S * 0.6, (k - 1) * S * 0.18 + Math.sin(t + k) * 3, -S * 0.35); ctx.stroke(); } }
    else { ctx.fillStyle = tr; ctx.fillRect(-S * 0.03, -S * 0.3, S * 0.06, S * 0.3); ctx.fillStyle = rgb(esc); ctx.beginPath(); ctx.moveTo(0, -S * 0.95); ctx.lineTo(S * 0.2, -S * 0.25); ctx.lineTo(-S * 0.2, -S * 0.25); ctx.fill(); ctx.fillStyle = rgb(v); ctx.beginPath(); ctx.moveTo(0, -S * 0.95); ctx.lineTo(S * 0.12, -S * 0.5); ctx.lineTo(-S * 0.14, -S * 0.45); ctx.fill(); }
    ctx.restore();
  }
  // panorama da superfície (com terra firme, mar, montanhas); também usado no protagonista terrestre
  function superficie(ctx, W, H, cena, u, t, cam) {
    const amb = cena.amb, esp = cena.esp || [], pico = amb.pico, R = cena.R, px = cam.x * W;
    if (amb.fase === 'magma') { ceu(ctx, W, H * 0.45, amb, cena, t, R, px); cume(ctx, W, H * 0.45, H * 0.1, px, 0.2, R, 0, '#2a0c06'); let g = ctx.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, '#3a1208'); g.addColorStop(1, '#120403'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.45, W, H); ctx.strokeStyle = 'rgba(255,120,30,0.9)'; ctx.lineWidth = 2; for (let i = 0; i < 22; i++) { const y = H * 0.45 + H * 0.55 * (i / 22) ** 1.4 + 4, x0 = ((i * 131 + t * 10 - px * (0.5 + i / 22)) % W + W) % W; ctx.beginPath(); ctx.moveTo(x0, y); for (let k = 1; k < 6; k++) ctx.lineTo(x0 + k * W * 0.05, y + Math.sin(k * 2 + i + t) * 6); ctx.stroke(); } return; }
    const B = bioma(cena), seco = B.semMar, gelo = amb.fase === 'gelo' || cena.efeito === 'gelo' || B.tipo === 'gelo', hz = H * (seco ? 0.5 : 0.42);
    if (seco) cam.todaTerra = true;
    const k = ceu(ctx, W, hz, amb, cena, t, R, px);
    if (amb.fase === 'vapor') { ctx.fillStyle = 'rgba(250,235,190,0.55)'; for (let i = 0; i < 14; i++) { const x = ((i * 173 + t * 14 - px * 0.3) % (W + 200) + W + 200) % (W + 200) - 100, y = H * (0.2 + (i % 5) * 0.15); ctx.beginPath(); ctx.ellipse(x, y, W * 0.2, H * 0.05, 0, 0, 7); ctx.fill(); } return; }
    // montanhas ao longe, com névoa
    const rocha = gelo ? [200, 215, 230] : B.tipo === 'deserto' ? [176, 118, 76] : B.tipo === 'estepe' ? mixc([150, 92, 80], amb.estrela, 0.15) : B.tipo === 'tundra' ? [112, 112, 124] : B.tipo === 'selva' ? [60, 80, 70] : [92, 84, 92];
    const neve = (gelo || B.tipo === 'tundra' || (amb.o2 && B.relevo !== 'dunas' && B.T < 14)) ? 'rgba(245,250,255,0.85)' : null;
    serra(ctx, W, hz, H * 0.17 * B.alt, px, 0.12, R, 0, rgb(mixc(rocha, k.hor, 0.6)), B.relevo, neve);
    serra(ctx, W, hz, H * 0.1 * B.alt, px, 0.3, R, 4, rgb(mixc(rocha, k.hor, 0.3)), B.relevo === 'agulhas' ? 'mesas' : B.relevo);
    if (cena.efeito === 'vulcao' || cena.tipo === 'vulcao') { const vx = W * 0.62 - px * 0.15, vh = H * 0.2, vb = W * 0.28; ctx.fillStyle = '#3a2a26'; ctx.beginPath(); ctx.moveTo(vx - vb, hz + 2); ctx.lineTo(vx - vb * 0.12, hz - vh); ctx.lineTo(vx + vb * 0.12, hz - vh); ctx.lineTo(vx + vb, hz + 2); ctx.fill();
      for (let q = 0; q < 3; q++) { ctx.strokeStyle = `rgba(255,${120 + q * 40},40,0.9)`; ctx.lineWidth = Math.max(2, W * 0.006); ctx.beginPath(); ctx.moveTo(vx + (q - 1) * vb * 0.06, hz - vh); ctx.quadraticCurveTo(vx + (q - 1) * vb * 0.3, hz - vh * 0.5, vx + (q - 1) * vb * 0.5, hz); ctx.stroke(); }
      const gl = ctx.createRadialGradient(vx, hz - vh, 0, vx, hz - vh, vb * 0.6); gl.addColorStop(0, 'rgba(255,160,60,0.9)'); gl.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(vx, hz - vh, vb * 0.6, 0, 7); ctx.fill();
      for (let q = 0; q < 16; q++) { const ph = (t * 0.25 + q / 16) % 1, rr = vb * (0.08 + 0.3 * ph); ctx.fillStyle = `rgba(${60 + 40 * (1 - ph)},${50 + 30 * (1 - ph)},${50 + 30 * (1 - ph)},${0.55 * (1 - ph)})`; ctx.beginPath(); ctx.arc(vx + Math.sin(q * 2.1) * vb * 0.4 * ph + ph * vb * 0.5, hz - vh - ph * H * 0.35, rr, 0, 7); ctx.fill(); } }
    if (B.tipo === 'selva' || B.tipo === 'floresta') { ctx.fillStyle = nevoa(k, B.tipo === 'selva' ? 0.35 : 0.2); ctx.fillRect(0, hz - H * 0.06, W, H * 0.08); }
    if (B.tipo === 'deserto') { ctx.fillStyle = rgb(mixc(k.hor, [230, 190, 140], 0.5), 0.25); ctx.fillRect(0, hz - H * 0.1, W, H * 0.12); }
    // mar (ou deserto)
    const base = H * 0.72;
    if (!seco) {
      const [w0, w1] = amb.solv === 'amonia' ? [[60, 120, 125], [10, 34, 44]] : amb.solv === 'metano' ? [[70, 54, 34], [12, 9, 6]] : [mixc([40, 110, 165], k.hor, 0.35), [6, 26, 50]];
      let g = ctx.createLinearGradient(0, hz, 0, H); g.addColorStop(0, rgb(gelo ? [215, 228, 238] : w0)); g.addColorStop(1, rgb(gelo ? [150, 175, 195] : w1)); ctx.fillStyle = g; ctx.fillRect(0, hz, W, H - hz);
      if (!gelo) { const sx = W * ([0.15, 0.62, 0.86][cena.hora] ?? 0.6) - px * 0.03; ctx.fillStyle = cena.hora === 3 ? 'rgba(230,230,255,0.12)' : rgb(amb.estrela, 0.25); for (let i = 0; i < 26; i++) { const y = hz + (H - hz) * (i / 26) ** 1.6, w = 6 + i * 2.5; ctx.fillRect(sx - w / 2 + Math.sin(t * 2 + i) * 6, y, w, 1.5); }
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; for (let j = 0; j < 7; j++) { const y = hz + (H - hz) * ((j + 1) / 8) ** 1.5; ctx.beginPath(); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, y + Math.sin((x + px * (0.4 + j * 0.15)) * 0.04 + t * 1.6 + j) * (1 + j * 0.6)); ctx.stroke(); } }
    } else { let g = ctx.createLinearGradient(0, hz, 0, H); g.addColorStop(0, rgb(mixc(B.solo, k.hor, 0.3))); g.addColorStop(1, rgb(B.solo.map(v => v * 0.4))); ctx.fillStyle = g; ctx.fillRect(0, hz, W, H - hz); }
    // terra firme: uma costa que sobe à direita (ou terra por toda parte no plano do protagonista terrestre)
    const verde = amb.terra > 0.05, terraCor = gelo ? [225, 235, 242] : B.solo.map(v => v * 0.85);
    const shoreX = cam.todaTerra ? -1e9 : W * (0.75 + 0.15 * R.n[14]);
    const dd = x => (x + px - shoreX) / W;
    const solo = x => { const d = dd(x); if (d < 0) return Math.min(H + 20, base + (H - base) * Math.min(1.1, -d * 3.5)); const X = x + px, rise = cam.todaTerra ? 0.18 : 0.34 * Math.min(1, Math.sqrt(d * 1.6)); return base - H * rise - H * 0.035 * Math.sin(X * 0.009 + R.n[12] * 6) - H * 0.015 * Math.sin(X * 0.031 + R.n[13] * 6); };
    ctx.fillStyle = rgb(terraCor); ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 4) ctx.lineTo(x, Math.min(H, solo(x))); ctx.lineTo(W, H); ctx.fill();
    if (amb.fungos && !gelo) { const k2 = clamp(amb.rede || 0, 0, 1.2); ctx.strokeStyle = `rgba(250,245,225,${0.07 + 0.12 * Math.min(1, k2)})`; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 40; i++) { let x = ((R.n[i % 40] * W * 1.6 - px) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15; let y = solo(x); if (y > H - 10) continue; y += (H - y) * (0.35 + 0.5 * R.n[(i + 7) % 40]); ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R.n[(i + k) % 40] - 0.5) * W * 0.06; y += (R.n[(i * 3 + k) % 40] - 0.4) * H * 0.04; ctx.lineTo(x, y); } } ctx.stroke();
      if (k2 > 1) { for (let i = 0; i < 18; i++) { const x = ((R.n[i] * W * 1.6 - px + t * 40) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, y = solo(x); if (y > H - 10) continue; const yy = y + (H - y) * (0.2 + 0.5 * R.n[(i + 5) % 40]), gl = ctx.createRadialGradient(x, yy, 0, x, yy, 10); gl.addColorStop(0, 'rgba(180,255,220,0.9)'); gl.addColorStop(1, 'rgba(180,255,220,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, yy, 10, 0, 7); ctx.fill(); } } }
    // camadas de rocha e areia na beira
    ctx.strokeStyle = rgb(terraCor.map(v => v * 0.75), 0.6); ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); let on = false; for (let x = 0; x <= W; x += 6) { const y = solo(x); if (y > H) { on = false; continue; } const yy = y + (H - y) * k * 0.22; if (!on) { ctx.moveTo(x, yy); on = true; } else ctx.lineTo(x, yy); } ctx.stroke(); }
    { const dec = rnd((cena.seed || 1) * 5 + 3); ctx.save(); ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, Math.min(H, solo(x))); ctx.lineTo(W, H); ctx.clip();
      if (B.relevo === 'dunas' || B.tipo === 'deserto') { ctx.strokeStyle = rgb(B.solo.map(v => v * 0.7), 0.45); ctx.lineWidth = 1.5; for (let j = 0; j < 14; j++) { const y0r = H * (0.55 + 0.45 * dec()); ctx.beginPath(); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, y0r + Math.sin((x + px * (0.6 + j * 0.03)) * 0.03 + j) * 4); ctx.stroke(); } }
      if (gelo) { ctx.strokeStyle = 'rgba(120,160,200,0.6)'; ctx.lineWidth = 1.5; for (let j = 0; j < 12; j++) { let x = dec() * W * 1.3 - px * 0.7 % W, y = H * (0.6 + 0.4 * dec()); ctx.beginPath(); ctx.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (dec() - 0.5) * W * 0.12; y += (dec() - 0.3) * H * 0.03; ctx.lineTo(x, y); } ctx.stroke(); } }
      if (B.tipo === 'tundra') { ctx.fillStyle = 'rgba(240,245,250,0.85)'; for (let j = 0; j < 16; j++) { const x = ((dec() * W * 1.6 - px * 0.9) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, y = H * (0.62 + 0.38 * dec()); ctx.beginPath(); ctx.ellipse(x, y, W * (0.03 + 0.05 * dec()), H * 0.008, 0, 0, 7); ctx.fill(); } }
      if (B.tipo === 'savana' || B.tipo === 'floresta' || B.tipo === 'selva') { ctx.strokeStyle = rgb(mixc(amb.lifeCol || [60, 140, 70], [0, 0, 0], 0.25), 0.7); ctx.lineWidth = 1.2; for (let j = 0; j < 60; j++) { const x = ((dec() * W * 1.6 - px) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, y = H * (0.6 + 0.4 * dec()); if (!verde) break; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 7 - dec() * 6); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 6 - dec() * 6); ctx.stroke(); } }
      ctx.restore(); }
    if (B.relevo === 'agulhas' && !gelo) { const dr = rnd((cena.seed || 1) * 11); for (let j = 0; j < 3; j++) { const x = ((dr() * W * 2 - px * 1.2) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * 0.25, y = solo(x), hh = H * (0.16 + 0.18 * dr()) * B.alt, ww = W * (0.06 + 0.05 * dr()); if (y > H) continue; ctx.fillStyle = rgb(mixc(rocha, [60, 40, 30], 0.35)); ctx.beginPath(); ctx.moveTo(x - ww, y + 4); ctx.lineTo(x - ww * 0.55, y - hh * 0.75); ctx.lineTo(x - ww * 0.3, y - hh); ctx.lineTo(x + ww * 0.35, y - hh * 0.95); ctx.lineTo(x + ww * 0.55, y - hh * 0.6); ctx.lineTo(x + ww, y + 4); ctx.fill(); ctx.fillStyle = rgb(mixc(rocha, [255, 230, 200], 0.15), 0.6); ctx.beginPath(); ctx.moveTo(x - ww * 0.3, y - hh); ctx.lineTo(x - ww * 0.05, y - hh * 0.97); ctx.lineTo(x + ww * 0.1, y + 4); ctx.lineTo(x - ww * 0.75, y + 4); ctx.lineTo(x - ww * 0.55, y - hh * 0.75); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; for (let q = 1; q < 5; q++) { ctx.beginPath(); ctx.moveTo(x - ww * 0.9, y - hh * q * 0.18); ctx.lineTo(x + ww * 0.8, y - hh * q * 0.18 + 2); ctx.stroke(); } } }
    if (!cam.todaTerra && !seco) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); let on = false; for (let x = 0; x <= W; x += 5) { const dv = dd(x); if (dv > 0.02 || dv < -0.3) { on = false; continue; } const y = solo(x) + 2 + Math.sin(t * 2 + x * 0.05) * 1.5; if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y); } ctx.stroke(); }
    const fungos = esp.filter(e => e.corpo && e.corpo.forma === 'fungo');
    fungos.slice(0, 2).forEach((e, i) => { for (let k = 0; k < 3; k++) { const x = shoreX - px + W * (0.1 + 0.33 * k + 0.13 * i), y = solo(x); if (y > H || dd(x) < 0.03) continue; const S = Math.min(W, H) * (e.corpo.tam > 0.7 ? 0.35 : 0.09); Desenho.criatura(ctx, x, y - S * 0.48, S, e.t, e.corpo, pico, 50 + i * 3 + k, 0); } });
    const plantas = esp.filter(e => e.corpo && e.corpo.terrestre && e.corpo.forma === 'planta'), animais = esp.filter(e => e.corpo && e.corpo.terrestre && e.corpo.forma !== 'planta');
    if (verde && !gelo && B.veg > 0) { for (let i = 0; i < Math.round((cam.todaTerra ? 14 : 34) * B.veg); i++) { const wx = shoreX + (cam.todaTerra ? (R.n[(i * 3) % 40] - 0.3) * 3 * W - shoreX + 0 : W * (0.05 + 1.3 * R.n[(i * 3) % 40])), x = cam.todaTerra ? ((wx - px * 0.999) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2 : wx - px; if (x < -60 || x > W + 60) continue; const y = solo(x); if (y > H || dd(x) < 0.03) continue; const e = B.tipo === 'deserto' || B.tipo === 'tundra' ? null : plantas[i % Math.max(1, plantas.length)], S = Math.min(W, H) * (0.07 + 0.13 * (e ? e.corpo.tam : 0.35)) * (0.6 + 0.7 * R.n[(i * 7) % 40]) * B.esc;
      if (e) Desenho.criatura(ctx, x, y - S * 0.45, S, e.t, e.corpo, pico, i + 5, Math.sin(t * 0.9 + i) * 0.04); else plantaBioma(ctx, x, y + 2, S, B, amb, i, t); } }
    if (cena.hora === 3 && (B.tipo === 'selva' || B.tipo === 'floresta') && verde) { const bl = rnd((cena.seed || 1) * 17); for (let i = 0; i < 40; i++) { const x = ((bl() * W * 1.6 - px) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, y0 = solo(x); if (y0 > H) continue; const y = y0 - bl() * H * 0.25, r2 = 3 + bl() * 6, gl = ctx.createRadialGradient(x, y, 0, x, y, r2 * 2); const c0 = bl() < 0.5 ? [120, 240, 255] : [200, 120, 255]; gl.addColorStop(0, rgb(c0, 0.9 * (0.6 + 0.4 * Math.sin(t * 2 + i)))); gl.addColorStop(1, rgb(c0, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r2 * 2, 0, 7); ctx.fill(); } }
    // vida aquática perto da costa (vista de cima: sombras e saltos)
    const aqu = esp.filter(e => e.corpo && !e.corpo.terrestre && e.corpo.forma === 'animal');
    aqu.slice(0, 2).forEach((e, i) => { const ph = (t * 0.35 + i * 1.7) % 4; if (ph < 1) { const x = W * (0.18 + 0.25 * i) - px * 0.6 % W, y = hz + (H - hz) * 0.35 - Math.sin(ph * Math.PI) * H * 0.08, S = Math.min(W, H) * 0.08; dir(ctx, ((x % W) + W) % W, y, S, e, pico, i + 2, false, -0.6 + ph * 1.2); } });
    // fogo e cidades da espécie inteligente
    if (cena.fogo || cena.cidade) { for (let i = 0; i < (cena.cidade ? 30 : 5); i++) { const x = shoreX + W * (0.08 + 1.2 * R.n[(i * 5) % 40]) - px, y = solo(x) - 4; if (y > H || x < -20 || x > W + 20) continue; const fl = ctx.createRadialGradient(x, y, 0, x, y, 18); fl.addColorStop(0, cena.cidade ? 'rgba(255,230,160,0.95)' : 'rgba(255,170,60,0.95)'); fl.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(x, y, 18 * (0.8 + 0.2 * Math.sin(t * 9 + i)), 0, 7); ctx.fill(); } }
    cam.solo = solo; cam.animais = animais;
    // animais terrestres passeando
    if (!cam.semAnimais) animais.slice(0, 3).forEach((e, i) => { const sp = 0.025 + 0.03 * e.t.mov, ph = (t * sp + i * 0.4) % 2, ida = ph < 1, uu = ida ? ph : 2 - ph, x = shoreX - px + W * (0.12 + 0.5 * uu + 0.1 * i), S = Math.min(W, H) * (0.1 + 0.1 * e.corpo.tam), y = solo(x); if (y < H) dir(ctx, x, y - S * 0.18, S, e, pico, i + 3, !ida); });
  }
  function submarino(ctx, W, H, cena, u, t, cam, y0) {
    const amb = cena.amb, esp = cena.esp || [], pico = amb.pico, R = cena.R, px = cam.x * W; y0 = y0 || 0;
    const [w0, w1] = amb.solv === 'amonia' ? [[60, 120, 125], [6, 22, 30]] : amb.solv === 'metano' ? [[70, 54, 34], [10, 7, 5]] : [[30, 105, 150], [2, 10, 24]];
    const lc = amb.lifeK > 0.05 ? mixc(w0, amb.lifeCol, amb.lifeK * 0.4) : w0, dark = cena.hora === 3 ? 0.4 : 1;
    let g = ctx.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, rgb(lc.map(v => v * dark))); g.addColorStop(1, rgb(w1)); ctx.fillStyle = g; ctx.fillRect(0, y0, W, H);
    // raios de luz e cáusticas
    if (amb.fase !== 'gelo') { ctx.fillStyle = rgb(amb.estrela, 0.05 * dark); for (let i = 0; i < 7; i++) { const x = ((W * (0.05 + i * 0.16) - px * 0.2 + Math.sin(t * 0.3 + i) * 25) % W + W) % W; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 50, y0); ctx.lineTo(x - 40, y0 + H); ctx.lineTo(x - 110, y0 + H); ctx.fill(); }
      ctx.strokeStyle = `rgba(255,255,255,${0.12 * dark})`; ctx.lineWidth = 1; for (let i = 0; i < 18; i++) { const x = ((i * 67 - px * 0.3) % W + W) % W; ctx.beginPath(); ctx.ellipse(x, y0 + 8 + (i % 3) * 6, 18 + Math.sin(t * 2 + i) * 6, 4, 0, 0, 7); ctx.stroke(); } }
    else { ctx.fillStyle = 'rgba(220,235,245,0.9)'; ctx.fillRect(0, y0, W, H * 0.06); }
    // fundo com rochas em duas profundidades e fontes hidrotermais
    const fundo = (f, cor, alt, seed) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, y0 + H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, y0 + H - alt - Math.sin((x + px * f) * 0.012 + seed) * alt * 0.5 - Math.sin((x + px * f) * 0.031 + seed * 2) * alt * 0.25); ctx.lineTo(W, y0 + H); ctx.fill(); };
    fundo(0.4, rgb(mixc(w1, [40, 30, 25], 0.4)), H * 0.12, R.n[20] * 6); fundo(1, '#1a120d', H * 0.06, R.n[21] * 6);
    if (amb.vents) for (const vx of [0.3, 1.1]) { const x = ((W * vx - px) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3; if (x < -80 || x > W + 80) continue; const vg = ctx.createRadialGradient(x, y0 + H - 25, 2, x, y0 + H - 25, 80); vg.addColorStop(0, 'rgba(255,140,60,0.45)'); vg.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = vg; ctx.fillRect(x - 80, y0 + H - 110, 160, 110); ctx.fillStyle = '#2d1d15'; ctx.beginPath(); ctx.moveTo(x - 16, y0 + H - 8); ctx.lineTo(x - 5, y0 + H - 48); ctx.lineTo(x + 5, y0 + H - 48); ctx.lineTo(x + 16, y0 + H - 8); ctx.fill(); ctx.fillStyle = 'rgba(200,200,200,0.22)'; for (let k = 0; k < 5; k++) { const yy = y0 + H - 52 - ((t * 22 + k * 25) % 120); ctx.beginPath(); ctx.arc(x + Math.sin(yy * 0.1) * 6, yy, 3 + k, 0, 7); ctx.fill(); } }
    // algas e esponjas no fundo
    const fixos = esp.filter(e => e.corpo && !e.corpo.terrestre && (e.corpo.forma === 'planta' || e.corpo.forma === 'esponja'));
    for (let i = 0; i < 9 && fixos.length; i++) { const e = fixos[i % fixos.length], x = ((R.n[i + 22] * W * 2 - px) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, S = Math.min(W, H) * (0.12 + 0.12 * e.corpo.tam); Desenho.criatura(ctx, x, y0 + H - H * 0.07 - S * 0.4, S, e.t, e.corpo, pico, i + 1, Math.sin(t * 0.8 + i) * 0.06); }
    // neve marinha
    ctx.fillStyle = 'rgba(230,240,255,0.35)'; for (let i = 0; i < 70; i++) { const x = ((i * 97.7 - px * (0.5 + (i % 3) * 0.3)) % W + W) % W, y = y0 + ((i * 53.3 + t * (6 + i % 7)) % H); ctx.fillRect(x, y, 1.5, 1.5); }
    // nadadores, em profundidades diferentes (os de trás mais apagados)
    const nad = esp.filter(e => e.corpo && !e.corpo.terrestre && (e.corpo.forma === 'animal' || e.corpo.forma === 'aguaviva'));
    const ymax = cam.yMax ? Math.min(y0 + H, cam.yMax) : y0 + H;
    if (!cam.semAnimais) nad.filter(e => e.corpo.forma === 'animal').slice(0, 2).forEach((e, i) => { const S = Math.min(W, H) * (0.05 + 0.03 * e.corpo.tam), cx = ((W * (0.3 + 0.5 * i) + t * W * 0.04 * (i ? -1 : 1) - px * 0.15) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, cy = y0 + (ymax - y0) * (0.3 + 0.25 * i); ctx.globalAlpha = 0.45; for (let k = 0; k < 14; k++) { const a = k * 2.4 + i, rr = (k % 5 + 1) * S * 0.7; dir(ctx, cx + Math.cos(a + t * 0.3) * rr * 1.6, cy + Math.sin(a * 1.3 + t * 0.4) * rr * 0.6, S, e, pico, 50 + k, !!i, 0, 1.4); } ctx.globalAlpha = 1; });
    if (!cam.semAnimais) nad.slice(0, 5).forEach((e, i) => { for (let k = 0; k < (i ? 1 : 2); k++) { const prof = (i + k) % 3, sc = [1, 0.7, 0.45][prof], S = Math.min(W, H) * (0.16 + 0.12 * e.corpo.tam) * sc, sp = (0.03 + 0.04 * e.t.mov), ph = ((t * sp + i * 0.37 + k * 0.5) % 2), ida = ph < 1, uu = ida ? ph : 2 - ph, x = W * (-0.1 + 1.2 * uu) - px * (0.3 * sc), xs = ((x % (W * 1.3)) + W * 1.3) % (W * 1.3) - W * 0.15, y = y0 + (ymax - y0) * (0.25 + 0.2 * prof + 0.08 * Math.sin(t * 0.9 + i)); ctx.globalAlpha = [1, 0.75, 0.5][prof]; if (e.corpo.forma === 'aguaviva') Desenho.criatura(ctx, xs, y + Math.sin(t + i) * 10, S, e.t, e.corpo, pico, i + 1, 0); else dir(ctx, xs, y, S, e, pico, i + 1, !ida); ctx.globalAlpha = 1; } });
    const micros = esp.filter(e => !e.corpo && e.t); micros.slice(0, 3).forEach((e, i) => { for (let k = 0; k < 8; k++) Desenho.celula(ctx, ((R.n[(i * 8 + k) % 40] * W * 1.3 - px * 0.8 + t * 5) % W + W) % W, y0 + H * (0.15 + 0.7 * R.n[(i * 8 + k + 3) % 40]), 2.5, e.t, pico, k, k, false); });
    cam.nad = nad;
  }
  function mergulho(ctx, W, H, cena, u, t, cam) {
    const k = ease(clamp((u - 0.15) / 0.7)), dy = -k * H * 0.9;
    ctx.save(); ctx.translate(0, dy); superficie(ctx, W, H, cena, u, t, Object.assign(cam, { semAnimais: false })); ctx.restore();
    // a superfície do mar vista de baixo
    ctx.save(); ctx.translate(0, dy); submarino(ctx, W, H * 1.1, cena, u, t, cam, H * 0.78); ctx.restore();
    const ly = H * 0.78 + dy; if (ly > -10 && ly < H) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, ly + Math.sin(x * 0.05 + t * 2) * 3); ctx.stroke(); }
  }
  // o protagonista: a câmera acompanha um indivíduo
  function protagonista(ctx, W, H, cena, u, t, cam) {
    const esp = cena.esp || [], heroi = esp[0], pico = cena.amb.pico, ac = cena.acao || 'passeio';
    if (!heroi || !heroi.corpo) return micro(ctx, W, H, cena, u, t);
    const terra = heroi.corpo.terrestre, outro = cena.outro, yMax = H > W * 1.2 ? H * 0.58 : H * 0.8;
    cam.x = u * 1.2; cam.semAnimais = true; cam.yMax = yMax; cam.todaTerra = terra;
    if (terra) superficie(ctx, W, H, cena, u, t, cam); else submarino(ctx, W, H, cena, u, t, cam);
    if (heroi.corpo.forma !== 'animal') { const S2 = Math.min(W, H) * (H > W * 1.2 ? 1.5 : 1.1) * (0.3 + 0.15 * heroi.corpo.tam), x2 = W * 0.5, y2 = (H > W * 1.2 ? H * 0.36 : H * 0.5); if (heroi.corpo.forma === 'aguaviva') Desenho.criatura(ctx, x2, y2 + Math.sin(t) * S2 * 0.08, S2, heroi.t, heroi.corpo, pico, 9, 0); else { ctx.fillStyle = 'rgba(30,22,16,0.9)'; ctx.beginPath(); ctx.ellipse(x2, y2 + S2 * 0.5, S2 * 0.5, S2 * 0.09, 0, 0, 7); ctx.fill(); Desenho.criatura(ctx, x2, y2, S2, heroi.t, heroi.corpo, pico, 9, Math.sin(t * 0.8) * 0.06); } etiqueta(ctx, x2, y2 - S2 * 0.55, cena.heroi, W); return; }
    const S = Math.min(W, H) * (H > W * 1.2 ? 1.35 : 1) * (0.27 + 0.12 * heroi.corpo.tam), vel = ac === 'fuga' ? 1 + 1.5 * clamp((u - 0.3) * 2) : ac === 'caca' ? 1 + clamp((u - 0.2) * 2) : 1;
    const hx = W * (0.42 + 0.1 * Math.sin(u * 3)) + (ac === 'fuga' ? W * 0.1 * clamp((u - 0.5) * 3) : 0);
    const yH = x => terra ? (cam.solo ? cam.solo(x) : H * 0.7) - S * 0.18 : (H > W * 1.2 ? H * 0.33 : H * 0.48) + Math.sin(t * 1.4) * S * 0.12;
    const bob = Math.sin(t * 6 * vel) * S * 0.03;
    // companheiros e filhotes
    if (ac === 'bando') for (let i = 1; i <= 5; i++) { const x = hx - S * (0.6 + i * 0.55) + Math.sin(t * 2 + i) * S * 0.15, sc = 0.75 + 0.2 * Math.sin(i * 7); dir(ctx, x, yH(x) - (terra ? 0 : Math.sin(i * 2.3) * S * 0.5), S * sc, heroi, pico, 20 + i, false); }
    if (ac === 'filhotes') for (let i = 1; i <= 3; i++) { const x = hx - S * (0.5 + i * 0.42), s2 = S * 0.42; dir(ctx, x, (terra ? yH(x) + S * 0.1 : yH(x) + Math.sin(t * 3 + i) * s2 * 0.3), s2, heroi, pico, 40 + i, false); }
    if (ac === 'luta' && outro && outro.corpo) {
      const So = 1.3 * Math.min(W, H) * (H > W * 1.2 ? 1.35 : 1) * (0.27 + 0.12 * outro.corpo.tam), cx = W * 0.5, gy = x => terra ? (cam.solo ? cam.solo(x) : H * 0.7) : yH(x);
      const ph = Math.sin(t * 2.6), at = Math.max(0, ph), at2 = Math.max(0, -ph), gap = (S + So) * 0.42;
      const xa = cx - gap + at * gap * 0.55 - at2 * gap * 0.15, xb = cx + gap - at2 * gap * 0.55 + at * gap * 0.15;
      const rio = terra && !outro.corpo.terrestre, wy = gy(W * 0.6) - S * 0.02;
      const poca = () => { ctx.beginPath(); ctx.ellipse(W * 0.74, wy + So * 0.18, W * 0.34, So * 0.32, 0, 0, 7); }; if (rio) { const g = ctx.createLinearGradient(0, wy, 0, wy + So * 0.5); g.addColorStop(0, 'rgba(80,130,150,0.95)'); g.addColorStop(1, 'rgba(25,55,70,1)'); ctx.fillStyle = g; poca(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(W * 0.74, wy + So * 0.18, W * 0.34 * k / 4, So * 0.32 * k / 4, 0, Math.PI + 0.3, -0.3); ctx.stroke(); } }
      dir(ctx, xa, gy(xa) - S * 0.23 - at * S * 0.12, S * 1.3, heroi, pico, 9, false, -at * 0.25, 1 + at);
      const yb = rio ? wy + So * 0.08 : gy(xb) - So * 0.18 - at2 * So * 0.12;
      dir(ctx, xb, yb, So, outro, pico, 77, true, -at2 * 0.25, 1 + at2);
      if (rio) { ctx.save(); poca(); ctx.clip(); ctx.fillStyle = 'rgba(60,110,130,0.78)'; ctx.fillRect(0, wy + So * 0.05, W, H); ctx.restore(); }
      const imp = Math.abs(ph) > 0.85; if (imp) { const ix = (xa + xb) / 2, iy = Math.min(gy(xa), yb) - S * 0.1; ctx.fillStyle = rio ? 'rgba(220,240,255,0.8)' : 'rgba(200,170,120,0.55)'; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + t * 3, d2 = S * (0.15 + 0.3 * ((t * 4 + k) % 1)); ctx.beginPath(); ctx.arc(ix + Math.cos(a) * d2, iy + Math.sin(a) * d2 * 0.5 - S * 0.05, S * 0.02, 0, 7); ctx.fill(); } }
      etiqueta(ctx, xa, gy(xa) - S * 0.5, heroi.nome, W); etiqueta(ctx, xb, yb - So * 0.35, outro.nome, W);
      return;
    }
    // presa à frente ou predador atrás
    if (outro && outro.corpo) {
      const So = Math.min(W, H) * (0.2 + 0.1 * outro.corpo.tam) * (ac === 'caca' ? 0.65 : 1.25);
      if (ac === 'caca') { const pegou = u > 0.82, ox = hx + S * (1.6 - 1.1 * clamp((u - 0.25) / 0.6)); if (!pegou) dir(ctx, ox, terra ? (cam.solo ? cam.solo(ox) : H * 0.7) - So * 0.18 : yH(ox) - S * 0.2 + Math.sin(t * 5) * 6, So, outro, pico, 77, false); else { const f = clamp((u - 0.82) * 6); ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - f)})`; ctx.beginPath(); ctx.arc(hx + S * 0.5, yH(hx), S * (0.3 + f * 0.5), 0, 7); ctx.fill(); } }
      if (ac === 'fuga') { const ox = hx - S * (2.8 - 1.4 * Math.sin(clamp((u - 0.1) / 0.6) * Math.PI)) - (u > 0.7 ? W * (u - 0.7) * 2 : 0); dir(ctx, ox, terra ? (cam.solo ? cam.solo(ox) : H * 0.7) - So * 0.18 : yH(ox) - S * 0.1, So, outro, pico, 78, false); }
    }
    dir(ctx, hx, yH(hx) + bob, S, heroi, pico, 9, false, 0, vel);
    etiqueta(ctx, hx, yH(hx) - S * 0.35, cena.heroi, W);
  }
  function fogo(ctx, W, H, cena, u, t, cam) {
    cena.hora = 3; cam.todaTerra = true; cam.semAnimais = true; cam.x = 0.2 + u * 0.15; superficie(ctx, W, H, cena, u, t, cam);
    const esp = cena.esp || [], h = esp.find(e => e.corpo && e.corpo.plano === 'bipede') || esp.find(e => e.corpo && e.corpo.forma === 'animal'), pico = cena.amb.pico;
    const fx = W * 0.5, fy = cam.solo ? cam.solo(fx) : H * 0.7, Sf = Math.min(W, H) * 0.12, acende = clamp(u * 2.5);
    const gl = ctx.createRadialGradient(fx, fy - Sf * 0.3, 0, fx, fy - Sf * 0.3, Sf * 5 * acende); gl.addColorStop(0, 'rgba(255,170,70,0.55)'); gl.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    if (h) { const S = Math.min(W, H) * (H > W * 1.2 ? 0.55 : 0.4); [[-1.9, false], [1.9, true], [-3.3, false]].forEach(([k, esq], i) => { const x = fx + k * Sf, y = cam.solo ? cam.solo(x) : fy; dir(ctx, x, y - S * 0.18, S * (i === 2 ? 0.8 : 1), h, pico, 30 + i, esq, 0, i === 2 ? 1 : 0.15); }); }
    ctx.strokeStyle = '#4a3020'; ctx.lineWidth = Sf * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - Sf * 0.6, fy); ctx.lineTo(fx + Sf * 0.5, fy - Sf * 0.15); ctx.moveTo(fx + Sf * 0.6, fy); ctx.lineTo(fx - Sf * 0.5, fy - Sf * 0.15); ctx.stroke();
    if (acende < 0.2) { ctx.fillStyle = `rgba(255,230,150,${0.5 + 0.5 * Math.sin(t * 30)})`; for (let k = 0; k < 6; k++) ctx.fillRect(fx + (Math.random() - 0.5) * Sf * 0.4, fy - Sf * 0.1 - Math.random() * Sf * 0.3, 2, 2); }
    for (let i = 0; i < 7; i++) { const fl = Sf * (0.6 + 0.6 * Math.sin(t * 9 + i * 1.7) * 0.3 + 0.4 * ((i * 37) % 7) / 7) * acende, ox = (i - 3) * Sf * 0.12; const g = ctx.createLinearGradient(fx, fy, fx, fy - fl); g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(0.5, 'rgba(255,150,40,0.85)'); g.addColorStop(1, 'rgba(200,40,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx + ox - Sf * 0.12, fy); ctx.quadraticCurveTo(fx + ox - Sf * 0.1, fy - fl * 0.6, fx + ox + Math.sin(t * 7 + i) * Sf * 0.08, fy - fl); ctx.quadraticCurveTo(fx + ox + Sf * 0.1, fy - fl * 0.6, fx + ox + Sf * 0.12, fy); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,200,90,0.9)'; for (let k = 0; k < 16 * acende; k++) { const ph = (t * 0.5 + k * 0.13) % 1, x = fx + Math.sin(k * 3 + t) * Sf * 0.4 * ph, y = fy - Sf * 0.5 - ph * Sf * 3; ctx.globalAlpha = 1 - ph; ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1;
  }
  function cidade(ctx, W, H, cena, u, t, cam) {
    if (cena.hora !== 2) cena.hora = 3; cam.todaTerra = true; cam.semAnimais = true; cam.x = 0.1 + u * 0.2; superficie(ctx, W, H, cena, u, t, cam);
    const R = cena.R, base = H > W * 1.2 ? H * 0.62 : H * 0.72, cresce = cena.construindo ? ease(clamp(u * 1.3)) : 1, px = cam.x * W;
    for (const camada of [0, 1]) { const n = camada ? 14 : 22; for (let i = 0; i < n; i++) { const wx = ((R.n[(i * 3 + camada * 7) % 40] * W * 1.5 - px * (camada ? 0.9 : 0.5)) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, bw = W * (camada ? 0.05 : 0.035) * (0.7 + R.n[(i + 5) % 40]), bh = H * (camada ? 0.32 : 0.22) * (0.3 + R.n[(i * 7 + 3) % 40]) * Math.min(1, cresce * (1.4 - (i % 3) * 0.2)), by = base + (camada ? H * 0.1 : -H * 0.03);
      if (bh < 2) continue; ctx.fillStyle = camada ? '#1b2233' : '#262f45'; ctx.fillRect(wx, by - bh, bw, bh);
      ctx.fillStyle = cena.ia ? 'rgba(140,230,255,0.85)' : 'rgba(255,215,130,0.85)'; for (let y = by - bh + 4; y < by - 3; y += 6) for (let x = wx + 2; x < wx + bw - 3; x += 5) if (R.n[((x * 7 + y * 3) | 0) % 40] > 0.45) ctx.fillRect(x, y, 2.2, 3);
      if (cena.construindo && camada && i === 3 && cresce < 1) { ctx.strokeStyle = '#d9a640'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + bw / 2, by - bh); ctx.lineTo(wx + bw / 2, by - bh - H * 0.08); ctx.lineTo(wx + bw * 2.5, by - bh - H * 0.08); ctx.stroke(); } } }
    if (cena.ia) { ctx.strokeStyle = `rgba(120,230,255,${0.35 + 0.25 * Math.sin(t * 3)})`; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 16; i++) { const x1 = W * R.n[i], x2 = W * R.n[(i + 9) % 40], y1 = base - H * 0.15 * R.n[(i + 3) % 40], y2 = base - H * 0.2 * R.n[(i + 13) % 40]; ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - H * 0.12, x2, y2); } ctx.stroke();
      const cx = W * 0.5, cy = base - H * 0.32, gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * 0.12); gl.addColorStop(0, `rgba(200,250,255,${0.7 + 0.2 * Math.sin(t * 2)})`); gl.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, H * 0.12, 0, 7); ctx.fill(); }
    const h = (cena.esp || []).find(e => e.corpo && e.corpo.plano === 'bipede'); if (h) { const S = Math.min(W, H) * (H > W * 1.2 ? 0.2 : 0.14); for (let k = 0; k < 3; k++) { const x = W * (0.25 + 0.25 * k) + (u - 0.5) * W * 0.15 * (k % 2 ? -1 : 1), y = base + H * 0.17; dir(ctx, x, y - S * 0.18, S, h, cena.amb.pico, 60 + k, !!k, 0, 1); } }
  }
  // ---------- planos novos: mapa, salto no tempo, retrato, reprodução sexuada, marcha da evolução ----------
  function mapa(ctx, W, H, cena, u, t) {
    const amb = cena.amb, pl = amb.placas || [], Tb = amb.Tb, Pb = amb.Pb, D = Math.PI / 180;
    ctx.fillStyle = '#04060d'; ctx.fillRect(0, 0, W, H); { const r = rnd(9); for (let i = 0; i < 150; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.5 * r()})`; ctx.fillRect(r() * W, r() * H, 1.4, 1.4); } }
    // textura do planeta (equiretangular), com costas suavizadas e biomas pela temperatura e chuva de cada latitude
    if (!cena._tex) { const nx = 256, ny = 128, m = new Float32Array(nx * ny), P = pl.map(([lo, la, r]) => [Math.sin(la * D), Math.cos(la * D), lo * D, r * D]), rr = rnd((cena.seed || 3) * 13), fase = [rr() * 6, rr() * 6, rr() * 6];
      for (let j = 0; j < ny; j++) { const la = (90 - (j + 0.5) * 180 / ny) * D, sl = Math.sin(la), cl = Math.cos(la); for (let i = 0; i < nx; i++) { const lo = (-180 + (i + 0.5) * 360 / nx) * D; let v = -2; for (const [s2, c2, l2, r] of P) { const d = Math.acos(clamp(sl * s2 + cl * c2 * Math.cos(lo - l2), -1, 1)); v = Math.max(v, 1 - d / r); } const ru = 0.06 * Math.sin(lo * 7 + fase[0]) * Math.cos(la * 6 + fase[1]) + 0.04 * Math.sin(lo * 17 + la * 13 + fase[2]) + 0.025 * Math.sin(lo * 31 - la * 27 + fase[0]); m[j * nx + i] = v + ru; } }
      const b = new Float32Array(nx * ny); for (let it = 0; it < 2; it++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s2 = 0, n = 0; for (let dj = -1; dj <= 1; dj++) { const jj = j + dj; if (jj < 0 || jj >= ny) continue; for (let di = -1; di <= 1; di++) { s2 += m[jj * nx + (i + di + nx) % nx]; n++; } } b[j * nx + i] = s2 / n; } m.set(b); }
      const c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d'), id = g.createImageData(nx, ny), usados = {};
      for (let j = 0; j < ny; j++) { const latD = 90 - (j + 0.5) * 180 / ny, f = clamp((latD + 85) / 10, 0, 17), b0 = Math.floor(f), b1 = Math.min(17, b0 + 1), w = f - b0, T = Tb ? Tb[b0] * (1 - w) + Tb[b1] * w : amb.Tc ?? 15, Pr = Pb ? Pb[b0] * (1 - w) + Pb[b1] * w : 1;
        for (let i = 0; i < nx; i++) { const v = m[j * nx + i], z = (Math.sin(i * 1.7 + j * 2.3) + Math.sin(i * 0.37 - j * 0.91)) * 6; let col, k;
          if (v > 0.08) { const Tl = T + (v - 0.5) * -6, Pl = Pr * (0.8 + 0.4 * Math.sin(i * 0.05 + j * 0.03)), nua = (amb.terra || 0) < 0.05; const tp = nua ? (Tl < -6 ? 'gelo' : Pl < 0.45 && Tl > 15 ? 'deserto' : 'rocha') : amb.fase === 'seco' ? (T > 15 ? 'deserto' : 'estepe') : tipoBioma(Tl, Pl); k = tp; col = corBioma(tp === 'rocha' ? 'estepe' : tp, amb, z); if (v > 0.55 && tp !== 'gelo') col = mixc(col, [120, 110, 100], 0.25); }
          else if (T < -10 || amb.fase === 'gelo') { k = 'banquisa'; col = [210, 225, 238]; }
          else { const raso = v > 0.0; k = raso ? 'raso' : 'oceano'; const tc = clamp((T + 5) / 35); col = raso ? mixc([60, 140, 170], [90, 190, 200], tc) : mixc([16, 44, 90], [24, 84, 140], tc); col = col.map(x => x + z * 0.15); }
          usados[k] = (usados[k] || 0) + 1; const q = (j * nx + i) * 4; id.data[q] = col[0]; id.data[q + 1] = col[1]; id.data[q + 2] = col[2]; id.data[q + 3] = 255; } }
      g.putImageData(id, 0, 0); cena._tex = { c, px: id.data, nx, ny, usados }; }
    const X = cena._tex, port = H > W * 1.2, R = port ? Math.min(W * 0.4, H * 0.21) : Math.min(H * 0.36, W * 0.24), cx = port ? W / 2 : W * 0.32, cy = port ? H * 0.34 : H * 0.48;
    // globo girando (projeção ortográfica), desenhado em resolução menor e ampliado
    const N = 200; if (!cena._gl) { cena._gl = document.createElement('canvas'); cena._gl.width = cena._gl.height = N; } const gc = cena._gl.getContext('2d'), gi = gc.createImageData(N, N), lo0 = t * 0.25, inc = 0.35;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx2 = (x + 0.5) / N * 2 - 1, ny2 = 1 - (y + 0.5) / N * 2, rr2 = nx2 * nx2 + ny2 * ny2, q = (y * N + x) * 4; if (rr2 > 1) { gi.data[q + 3] = 0; continue; } const nz = Math.sqrt(1 - rr2), yy = ny2 * Math.cos(inc) + nz * Math.sin(inc), zz = -ny2 * Math.sin(inc) + nz * Math.cos(inc), la = Math.asin(clamp(yy, -1, 1)), lo = Math.atan2(nx2, zz) + lo0;
      const ti = (((lo / (2 * Math.PI) + 0.5) % 1 + 1) % 1) * X.nx | 0, tj = clamp((0.5 - la / Math.PI) * X.ny | 0, 0, X.ny - 1), p = (tj * X.nx + ti) * 4, luz = 0.35 + 0.75 * clamp(nx2 * -0.45 + ny2 * 0.35 + nz * 0.82);
      gi.data[q] = X.px[p] * luz; gi.data[q + 1] = X.px[p + 1] * luz; gi.data[q + 2] = X.px[p + 2] * luz; gi.data[q + 3] = 255; }
    gc.putImageData(gi, 0, 0);
    const at = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.18); at.addColorStop(0, 'rgba(120,180,255,0.5)'); at.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, 7); ctx.fill();
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(cena._gl, cx - R, cy - R, R * 2, R * 2); ctx.restore();
    // legenda: só o que existe neste planeta
    const L = [['oceano', 'Oceano profundo', [20, 60, 115]], ['raso', 'Mar raso', [75, 165, 185]], ['banquisa', 'Mar congelado', [210, 225, 238]], ['gelo', 'Gelo', [232, 240, 247]], ['tundra', 'Tundra', corBioma('tundra', amb)], ['floresta', 'Floresta', corBioma('floresta', amb)], ['selva', 'Floresta tropical', corBioma('selva', amb)], ['savana', 'Savana e campos', corBioma('savana', amb)], ['estepe', 'Planalto seco', corBioma('estepe', amb)], ['rocha', 'Rocha nua (ainda sem plantas)', corBioma('estepe', amb)], ['deserto', (amb.terra || 0) < 0.05 ? 'Areia e rocha seca' : 'Deserto', corBioma('deserto', amb)]].filter(([k]) => (X.usados[k] || 0) > 40);
    const fs = Math.max(11, Math.min(W * (port ? 0.032 : 0.02), 24)), lh = fs * 1.6, cols = port ? 2 : 1, lx0 = port ? W * 0.08 : W * 0.6, ly0 = port ? cy + R + fs * 2.4 : H * 0.2, cw = port ? W * 0.42 : W * 0.35;
    ctx.font = `${fs}px Outfit, sans-serif`; L.forEach(([k, nome, c], n) => { const ap = clamp(u * 5 - n * 0.25); ctx.globalAlpha = ap; const x = lx0 + (n % cols) * cw, y = ly0 + Math.floor(n / cols) * lh; ctx.fillStyle = rgb(c); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - fs * 0.8, fs * 1.1, fs * 1.1, 3) : ctx.rect(x, y - fs * 0.8, fs * 1.1, fs * 1.1); ctx.fill(); ctx.fillStyle = 'rgba(235,240,255,0.92)'; ctx.fillText(nome, x + fs * 1.6, y + fs * 0.15); ctx.globalAlpha = 1; });
    if (Tb) { const yq = ly0 + Math.ceil(L.length / cols) * lh + fs * 0.6, te = Math.round((Tb[8] + Tb[9]) / 2), tp = Math.round((Tb[0] + Tb[17]) / 2); ctx.fillStyle = '#ffd98a'; ctx.font = `600 ${fs}px Outfit, sans-serif`; ctx.fillText(`Equador: ${te} °C   ·   Polos: ${tp} °C`, lx0, yq); ctx.fillStyle = 'rgba(235,240,255,0.75)'; ctx.font = `${fs * 0.9}px Outfit, sans-serif`; ctx.fillText(`${pl.length} continentes, que se movem ao longo da história`, lx0, yq + lh); }
  }

  function salto(ctx, W, H, cena, u, t) {
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, W, H); const r = rnd(cena.seed || 9);
    for (let i = 0; i < 260; i++) { const a = r() * 6.28, d0 = r(), d = ((d0 + t * 0.35) % 1), x = W / 2 + Math.cos(a) * d * W * 0.7, y = H * 0.4 + Math.sin(a) * d * H * 0.6; ctx.fillStyle = `rgba(255,255,255,${d})`; ctx.fillRect(x, y, 1 + d * 2, 1 + d * 2); }
    const F = cena.fotos || [], R = Math.min(W, H) * (F.length > 1 ? 0.3 : 0.18), cy = H * (F.length > 1 ? 0.36 : 0.38);
    if (F.length > 1) { const p = Math.min(1, u * 1.1) * (F.length - 1), k = Math.floor(p), fr = p - k, a = foto(F[k].f), b = foto(F[Math.min(F.length - 1, k + 1)].f);
      ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, R, 0, 7); ctx.clip(); if (a) ctx.drawImage(a, W / 2 - R * 1.06, cy - R * 1.06, R * 2.12, R * 2.12); if (b && fr > 0) { ctx.globalAlpha = fr; ctx.drawImage(b, W / 2 - R * 1.06, cy - R * 1.06, R * 2.12, R * 2.12); ctx.globalAlpha = 1; } ctx.restore();
      const g2 = ctx.createRadialGradient(W / 2, cy, R * 0.9, W / 2, cy, R * 1.25); g2.addColorStop(0, 'rgba(120,170,255,0.35)'); g2.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(W / 2, cy, R * 1.25, 0, 7); ctx.fill();
      const v = F[k].a + (F[Math.min(F.length - 1, k + 1)].a - F[k].a) * fr, txt = v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bilhões de anos' : Math.round(v) + ' milhões de anos';
      ctx.fillStyle = '#ffd98a'; ctx.font = `700 ${Math.max(18, W * 0.05)}px Outfit, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(txt, W / 2, cy + R + Math.max(34, W * 0.07)); ctx.textAlign = 'left'; return; }
    const im = foto(cena.foto); if (im) { ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.38, R, 0, 7); ctx.clip(); ctx.translate(W / 2, H * 0.38); ctx.rotate(t * 3); ctx.drawImage(im, -R * 1.06, -R * 1.06, R * 2.12, R * 2.12); ctx.restore(); }
    const ini = cena.de || 0, fim = cena.ate || 0, v = ini + (fim - ini) * Math.min(1, u * 1.15), txt = v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bilhões de anos' : Math.round(v) + ' milhões de anos';
    ctx.fillStyle = '#ffd98a'; ctx.font = `700 ${Math.max(18, W * 0.05)}px Outfit, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(txt, W / 2, H * 0.38 + R + Math.max(30, W * 0.06)); ctx.textAlign = 'left';
  }
  function retrato(ctx, W, H, cena, u, t) {
    const e = (cena.esp || [])[0]; ctx.fillStyle = '#04101a'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.38, 0, W / 2, H * 0.38, Math.min(W, H) * 0.5); g.addColorStop(0, 'rgba(60,140,170,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!e) return; const S = Math.min(W, H) * (0.15 + 0.04 * ease(u)), y = H > W * 1.2 ? H * 0.34 : H * 0.42;
    try { if (e.corpo) Desenho.criatura(ctx, W / 2, y, S * 2, e.t, e.corpo, cena.amb.pico, 7, Math.sin(t * 0.6) * 0.08, t); else Desenho.celula(ctx, W / 2, y, S, e.t, cena.amb.pico, t * 0.2, 7, true); } catch (er) { }
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, y, S * 1.35, 0, 7); ctx.stroke();
    etiqueta(ctx, W / 2, y - S * 1.3, e.nome, W);
  }
  function sexo(ctx, W, H, cena, u, t) {
    const e = (cena.esp || [])[0] || { t: { foto: 0.3, mov: 0.5, tam: 1, lc: 560, larg: 80 } }, pico = cena.amb.pico, cy = H > W * 1.2 ? H * 0.34 : H * 0.42, S = Math.min(W, H) * 0.09;
    ctx.fillStyle = '#04121c'; ctx.fillRect(0, 0, W, H);
    const fase = u < 0.3 ? 0 : u < 0.6 ? 1 : u < 0.85 ? 2 : 3, k = fase === 0 ? u / 0.3 : fase === 1 ? (u - 0.3) / 0.3 : fase === 2 ? (u - 0.6) / 0.25 : (u - 0.85) / 0.15;
    const pais = [W * 0.27, W * 0.73], lab = ['meiose: cada célula faz gametas com metade do genoma', 'os gametas nadam', 'fecundação', 'um filho com mistura nova'][fase];
    if (fase === 0) pais.forEach((x, p) => { const sep = S * 1.3 * ease(k); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + 0.6, r = (q < 2 ? 1 : 1) * S * (1 - 0.4 * ease(k)); Desenho.celula(ctx, x + Math.cos(a) * sep, cy + Math.sin(a) * sep, r, e.t, pico, t + q, 10 + p * 4 + q, true); } });
    else if (fase < 3) { const mx = W / 2, junta = fase === 2 ? ease(k) : 0; pais.forEach((x, p) => { for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + 0.6, sx = x + Math.cos(a) * S * 1.3, sy = cy + Math.sin(a) * S * 1.3; const f = q === 0 ? (fase === 1 ? ease(k) : 1) : 0.15 * Math.sin(t + q), gx = sx + (mx - sx) * (q === 0 ? f : 0) + (q ? Math.sin(t * 2 + q) * 4 : 0), gy = sy + (cy - sy) * (q === 0 ? f : 0); if (q === 0 && junta > 0.95) continue; Desenho.celula(ctx, gx, gy, S * 0.6, e.t, pico, t * 3 + q, 10 + p * 4 + q, true); if (q === 0) { ctx.strokeStyle = 'rgba(230,240,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx - (p ? -1 : 1) * S * 0.6, gy); for (let z = 1; z < 6; z++) ctx.lineTo(gx - (p ? -1 : 1) * (S * 0.6 + z * S * 0.18), gy + Math.sin(t * 12 + z) * S * 0.12); ctx.stroke(); } } }); if (fase === 2 && junta > 0.6) { ctx.fillStyle = `rgba(255,240,200,${(junta - 0.6) * 2})`; ctx.beginPath(); ctx.arc(mx, cy, S * 1.2, 0, 7); ctx.fill(); } }
    else { const r = S * (0.8 + 0.4 * ease(k)); Desenho.celula(ctx, W / 2, cy, r, e.t, pico, t, 99, true); ctx.strokeStyle = 'rgba(255,217,138,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, cy, r * 1.5, 0, 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(230,240,255,0.9)'; ctx.font = `${Math.max(12, W * 0.024)}px Outfit, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(lab, W / 2, cy + S * 3); ctx.textAlign = 'left';
  }
  function marcha(ctx, W, H, cena, u, t) {
    const L = cena.marcha || [], n = L.length; ctx.fillStyle = '#0a0f1c'; ctx.fillRect(0, 0, W, H); if (!n) return;
    const port = H > W * 1.2, gy0 = port ? H * 0.36 : H * 0.62, pico = cena.amb.pico, gy = gy0;
    const g = ctx.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#2c3a2a'); g.addColorStop(1, '#0e140e'); ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy);
    const vis = Math.min(n, Math.floor(u * (n + 1.2)) + 1);
    for (let i = 0; i < vis; i++) { const e = L[i], x = W * (0.1 + 0.8 * (n === 1 ? 0.5 : i / (n - 1))), sc = Math.min(W * (port ? 1.5 : 0.8) / n, H * (port ? 0.16 : 0.3)) * (0.7 + 0.3 * i / Math.max(1, n - 1)), gy = gy0 + (port && i % 2 ? sc * 0.95 : 0), ap = Math.min(1, (u * (n + 1.2) - i) * 1.5); ctx.globalAlpha = Math.max(0, ap);
      if (e.corpo && e.corpo.forma === 'animal') { ctx.save(); ctx.translate(x, gy - sc * 0.18); Desenho.criatura(ctx, 0, 0, sc, e.t, e.corpo, pico, 30 + i, 0, t); ctx.restore(); }
      else if (e.corpo) Desenho.criatura(ctx, x, gy - sc * 0.45, sc, e.t, e.corpo, pico, 30 + i, 0, t);
      else Desenho.celula(ctx, x, gy - sc * 0.4, sc * 0.3, e.t, pico, t, 30 + i, true);
      ctx.fillStyle = 'rgba(230,240,255,0.85)'; ctx.font = `${Math.max(10, W * 0.018)}px Outfit, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(e.idade || '', x, gy + Math.max(16, H * 0.025)); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
  }

  // ficha do planeta: foto, dados e regras, como num painel de jogo
  function ficha(ctx, W, H, cena, u, t) {
    ctx.fillStyle = '#03050c'; ctx.fillRect(0, 0, W, H); const r = rnd(cena.seed || 3); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; ctx.fillRect(r() * W, r() * H, 1.5, 1.5); }
    const port = H > W * 1.2, R = Math.min(W, H) * (port ? 0.14 : 0.24), cx = port ? W / 2 : W * 0.28, cy = port ? H * 0.23 : H * 0.42, im = foto(cena.foto);
    const e0 = cena.especie; if (e0 && e0.t) { const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.3); g.addColorStop(0, 'rgba(90,130,170,0.35)'); g.addColorStop(1, 'rgba(90,130,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, 7); ctx.fill(); try { if (e0.corpo) Desenho.criatura(ctx, cx, cy, R * 2.2, e0.t, e0.corpo, cena.amb.pico, 7, Math.sin(t * 0.6) * 0.05, t); else Desenho.celula(ctx, cx, cy, R * 0.8, e0.t, cena.amb.pico, t * 0.2, 7, true); } catch (er) { } }
    else if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.translate(cx, cy); ctx.rotate(t * 0.15); ctx.drawImage(im, -R * 1.06, -R * 1.06, R * 2.12, R * 2.12); ctx.restore(); }
    const F = cena.ficha || { dados: [], regras: [] }, x0 = port ? W * 0.08 : W * 0.52, pw = port ? W * 0.84 : W * 0.42, fs = Math.max(11, Math.min(W * (port ? 0.028 : 0.02), 24)), lh = fs * 1.55;
    let y = port ? cy + R + fs * 2.2 : H * 0.14; const linha = (k, v, n, cor) => { const ap = clamp(u * 6 - n * 0.35); ctx.globalAlpha = ap; ctx.fillStyle = 'rgba(200,215,240,0.75)'; ctx.font = `${fs}px Outfit, sans-serif`; ctx.fillText(k, x0 + 14, y); ctx.fillStyle = cor || '#fff'; ctx.font = `600 ${fs}px Outfit, sans-serif`; ctx.textAlign = 'right'; ctx.fillText(v, x0 + pw - 14, y); ctx.textAlign = 'left'; ctx.globalAlpha = 1; y += lh; };
    const caixa = (tit, n) => { const h = lh * (n + 1) + fs * 0.6; ctx.fillStyle = 'rgba(10,20,40,0.82)'; ctx.strokeStyle = 'rgba(140,180,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y - fs * 1.3, pw, h, 12) : ctx.rect(x0, y - fs * 1.3, pw, h); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd98a'; ctx.font = `700 ${fs * 0.85}px Outfit, sans-serif`; ctx.fillText(tit.toUpperCase(), x0 + 14, y); y += lh; };
    let n = 0; caixa(F.tit1 || 'Ficha do planeta', F.dados.length); F.dados.forEach(([k, v]) => linha(k, v, n++)); y += fs * 0.9;
    caixa(F.tit2 || 'Regras do mundo', F.regras.length); F.regras.forEach(([k, v]) => linha(k, v, n++, /^(ligad|ON|sim)/i.test(v) ? '#7dffa8' : /^(deslig|OFF|não)/i.test(v) ? '#ff8a8a' : '#fff'));
  }
  // zoom de lupa: do globo até a vida, com o aumento subindo
  function lupa(ctx, W, H, cena, u, t) {
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, W, H); const im = foto(cena.foto), cy = H * 0.4, R = Math.min(W, H) * 0.36;
    if (im) { const z = 1 + 2.5 * ease(clamp(u * 1.4)); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, R * z, 0, 7); ctx.clip(); ctx.drawImage(im, W / 2 - R * z * 1.06, cy - R * z * 1.06, R * z * 2.12, R * z * 2.12); ctx.restore(); }
    const k = ease(clamp((u - 0.15) / 0.75)), L = Math.min(W, H) * 0.1 + k * Math.hypot(W, H) * 0.62, lx = W / 2 + (1 - k) * W * 0.08, ly = cy + (1 - k) * H * 0.02;
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, L, 0, 7); ctx.clip(); const dentro = Object.assign({}, cena, { plano: cena.dentro || 'micro' }); if (dentro.plano === 'submarino') submarino(ctx, W, H, dentro, u, t, { x: 0.3 + u * 0.2, yMax: H }); else micro(ctx, W, H, dentro, u, t); ctx.restore();
    ctx.strokeStyle = 'rgba(255,217,138,0.9)'; ctx.lineWidth = Math.max(3, W * 0.008); ctx.beginPath(); ctx.arc(lx, ly, L, 0, 7); ctx.stroke();
    const aum = Math.round(Math.pow(10, 0.5 + k * (cena.dentro === 'submarino' ? 1.5 : 3))), txt = 'AUMENTO ' + aum.toLocaleString('pt-BR') + '×', fs = Math.max(13, W * 0.032);
    ctx.font = `700 ${fs}px Outfit, sans-serif`; const tw = ctx.measureText(txt).width + fs * 1.4, bx = W / 2 - tw / 2, by = Math.min(H * 0.78, ly + Math.min(L, H * 0.3) + fs); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(bx, by - fs * 1.1, tw, fs * 1.6); ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.fillText(txt, W / 2, by); ctx.textAlign = 'left';
  }
  // duas linhas do tempo lado a lado: a Terra e o planeta do jogador
  function comparar(ctx, W, H, cena, u, t) {
    ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); const C = cena.comp || { ev: [], max: 4600 }, port = H > W * 1.1, fs = Math.max(10, Math.min(W * (port ? 0.03 : 0.016), 22));
    const ev = C.ev, mx = C.max, prog = ease(clamp(u * 1.3)), corT = [110, 170, 255], corS = [255, 200, 110];
    const pos = v => (port ? H * 0.3 + (H * 0.44) * v / mx : W * 0.1 + W * 0.8 * v / mx);
    const ax = port ? [W * 0.2, W * 0.8] : [H * 0.3, H * 0.62];
    ctx.lineWidth = Math.max(3, fs * 0.25); [[corT, ax[0], C.nomeT || 'Terra'], [corS, ax[1], C.nome]].forEach(([c, a, nm]) => { ctx.strokeStyle = rgb(c, 0.6); ctx.beginPath(); if (port) { ctx.moveTo(a, pos(0)); ctx.lineTo(a, pos(mx * prog)); } else { ctx.moveTo(pos(0), a); ctx.lineTo(pos(mx * prog), a); } ctx.stroke(); ctx.fillStyle = rgb(c); ctx.font = `700 ${fs * 1.2}px Outfit, sans-serif`; ctx.textAlign = 'center'; if (port) ctx.fillText(nm, a, pos(0) - fs * 1.2); else { ctx.textAlign = 'left'; ctx.fillText(nm, pos(0), a - fs * 1.3); } ctx.textAlign = 'left'; });
    ctx.font = `${fs}px Outfit, sans-serif`;
    ev.forEach(([nome, vt, vs], i) => { const lim = mx * prog; const pT = vt != null && vt <= lim, pS = vs != null && vs <= lim; if (!pT && !pS) return;
      const a = pT ? pos(vt) : null, b = pS ? pos(vs) : null;
      if (pT && pS) { ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); if (port) { ctx.moveTo(ax[0], a); ctx.lineTo(ax[1], b); } else { ctx.moveTo(a, ax[0]); ctx.lineTo(b, ax[1]); } ctx.stroke(); }
      [[pT, a, ax[0], corT], [pS, b, ax[1], corS]].forEach(([ok, p, q, c]) => { if (!ok) return; ctx.fillStyle = rgb(c); ctx.beginPath(); if (port) ctx.arc(q, p, fs * 0.35, 0, 7); else ctx.arc(p, q, fs * 0.35, 0, 7); ctx.fill(); });
      const m = pT && pS ? (a + b) / 2 : (a ?? b); ctx.fillStyle = 'rgba(235,240,255,0.9)'; ctx.textAlign = 'center';
      if (port) ctx.fillText(nome, W / 2, m + fs * 0.35); else { ctx.save(); ctx.translate(m, (ax[0] + ax[1]) / 2 + ((i % 2) - 0.5) * fs * 1.3); ctx.fillText(nome, 0, fs * 0.35); ctx.restore(); }
      ctx.textAlign = 'left'; });
    ctx.fillStyle = 'rgba(200,210,230,0.6)'; ctx.font = `${fs * 0.85}px Outfit, sans-serif`; ctx.textAlign = 'center'; const tx = port ? W / 2 : W / 2, ty = port ? pos(mx) + fs * 2 : ax[1] + fs * 3; ctx.fillText(`tempo desde o nascimento do planeta (0 a ${(mx / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} bilhões de anos)`, tx, ty); ctx.textAlign = 'left';
  }
  // ---------- desenha uma cena ----------
  function desenha(ctx, W, H, cena, t, dur) {
    const amb = cena.amb; ctx.clearRect(0, 0, W, H); T = t;
    if (!cena.R) { const r = rnd((cena.seed || 1) * 977); cena.R = { n: Array.from({ length: 40 }, r) }; }
    const plano = cena.plano || 'panorama', vivo = !dur, u = vivo ? 0.5 + 0.5 * Math.sin(t * 0.04) : clamp(t / dur); cena._u = u;
    const cam = { x: vivo ? u * 0.8 : (cena.camDir || 1) * (u - 0.5) * 0.5 + 0.3, yMax: H > W * 1.2 ? H * 0.6 : H };
    if (cena.hora == null) cena.hora = 1;
    const z = vivo ? 1 : 1 + (cena.zoom || 0.06) * ease(u);
    ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45);
    if (plano === 'espaco') espaco(ctx, W, H, cena, u, t);
    else if (plano === 'micro') micro(ctx, W, H, cena, u, t);
    else if (plano === 'protagonista') protagonista(ctx, W, H, cena, u, t, cam);
    else if (plano === 'fogo') fogo(ctx, W, H, cena, u, t, cam);
    else if (plano === 'mapa') mapa(ctx, W, H, cena, u, t);
    else if (plano === 'salto') salto(ctx, W, H, cena, u, t);
    else if (plano === 'ficha') ficha(ctx, W, H, cena, u, t);
    else if (plano === 'comparar') comparar(ctx, W, H, cena, u, t);
    else if (plano === 'lupa') lupa(ctx, W, H, cena, u, t);
    else if (plano === 'retrato') retrato(ctx, W, H, cena, u, t);
    else if (plano === 'sexo') sexo(ctx, W, H, cena, u, t);
    else if (plano === 'marcha') marcha(ctx, W, H, cena, u, t);
    else if (plano === 'cidade') cidade(ctx, W, H, cena, u, t, cam);
    else if (plano === 'mergulho' && amb.fase === 'oceano') mergulho(ctx, W, H, cena, u, t, cam);
    else if (plano === 'submarino' && (amb.fase === 'oceano' || amb.fase === 'gelo')) submarino(ctx, W, H, cena, u, t, cam);
    else superficie(ctx, W, H, cena, u, t, cam);
    ctx.restore();
    if (!['espaco', 'micro', 'mapa', 'salto', 'retrato', 'sexo', 'marcha', 'ficha', 'lupa', 'comparar'].includes(plano)) clima(ctx, W, H, cena, t);
    if (cena.tipo === 'extincao' && !vivo) { const w = clamp(u * 1.6); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.85 * w})`; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = `rgba(20,10,10,${0.3 * w})`; ctx.fillRect(0, 0, W, H); }
    if (cena.efeito === 'anoxia') { const w = clamp(u * 1.5); ctx.fillStyle = `rgba(70,40,90,${0.35 * w})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(90,120,40,${0.25 * w})`; ctx.fillRect(0, 0, W, H); const r2 = rnd(23); for (let q = 0; q < 40; q++) { ctx.fillStyle = `rgba(200,230,150,${0.25 * w})`; ctx.beginPath(); ctx.arc(r2() * W, (r2() * H - t * 6 * (0.5 + r2())) % H + H * (r2() < 0 ? 1 : 0), 1 + r2() * 3, 0, 7); ctx.fill(); } }
    if (cena._b && cam.solo && amb.fase !== 'magma') { const B = cena._b, txt = `📍 ${B.nome} · ${Math.round(B.T)} °C`, fs = Math.max(11, Math.min(W * 0.03, 24)); ctx.font = `600 ${fs}px Outfit, sans-serif`; const tw = ctx.measureText(txt).width + fs * 1.2, y = H * (H > W * 1.2 ? 0.215 : 0.24); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W * 0.04, y, tw, fs * 1.8, fs * 0.9) : ctx.rect(W * 0.04, y, tw, fs * 1.8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(txt, W * 0.04 + fs * 0.6, y + fs * 1.25); }
    if (!vivo) {
      // barras de cinema, vinheta e transição
      const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000'; const b = H * 0.045; ctx.fillRect(0, 0, W, b);
      const f = cena.semFade ? 0 : 1 - clamp(t / 0.7); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    }
  }
  return { desenha, pre: foto, bioma, tipoBioma, NOMEB };
})();

var Documentario = (function () {
  let cenas = [], i = 0, tocando = false, voz = false, t0 = 0, raf = 0, cv = null, ctx = null, timer = 0, dur = 8;
  const DUR = 6;
  function gravar(c) { cenas.push(c); }
  function limpar() { cenas = []; }
  function total() { return cenas.length; }
  function abrir() {
    if (!cenas.length) return;
    const el = document.getElementById('doc'); el.classList.add('on'); cv = document.getElementById('doccv'); ctx = cv.getContext('2d');
    i = 0; tocando = true; mostrar(); loop(); document.getElementById('docx').focus();
  }
  let salvas = null;
  function preparar(l) { l.forEach(c => { if (c.foto) Paisagem.pre(c.foto); (c.fotos || []).forEach(f => Paisagem.pre(f.f)); }); }
  function abrirCom(l) { if (!l.length) return; preparar(l); if (!salvas) salvas = cenas; cenas = l; abrir(); }
  function fechar() { if (salvas) { cenas = salvas; salvas = null; } tocando = false; cancelAnimationFrame(raf); clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) { } document.getElementById('doc').classList.remove('on'); }
  let snap = null, snapT = 0;
  function mostrar() {
    try { if (cv && cv.width) { if (!snap) snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); snapT = performance.now(); } } catch (e) { snap = null; }
    { const bot = document.querySelector('.docbot'); if (bot) { bot.classList.add('troca'); setTimeout(() => bot.classList.remove('troca'), 60); } }
    const c = cenas[i]; t0 = performance.now(); dur = c.dur || Math.max(DUR, c.texto.length / 18);
    document.getElementById('docidade').textContent = c.idade;
    document.getElementById('doctit').textContent = c.titulo;
    document.getElementById('doctxt').textContent = c.texto;
    const fo = document.getElementById('docfoto'); fo.src = c.foto || ''; fo.style.display = c.foto && c.plano !== 'espaco' ? 'block' : 'none';
    document.getElementById('docprog').innerHTML = cenas.map((_, k) => `<i class="${k < i ? 'f' : k === i ? 'a' : ''}"></i>`).join('');
    clearTimeout(timer);
    try { speechSynthesis.cancel(); } catch (e) { }
    if (voz && tocando) falar(c.titulo + '. ' + c.texto, () => { if (tocando) timer = setTimeout(prox, 900); });
    else if (tocando) timer = setTimeout(prox, dur * 1000);
  }
  // voz: escolhe a voz em português mais natural do aparelho e fala frase por frase, com pausas
  let vozEsc = null;
  function vozes() { try { return speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang)).sort((a, b) => nota(b) - nota(a)); } catch (e) { return []; } }
  function nota(v) { let n = /BR/i.test(v.lang) ? 10 : 0; if (/natural|neural|premium|enhanced|aprimorad|online/i.test(v.name)) n += 8; if (/google/i.test(v.name)) n += 5; if (/luciana|francisca|thalita|antonio|felipe|daniel|fernanda/i.test(v.name)) n += 3; if (/compact|espeak/i.test(v.name)) n -= 6; return n; }
  function falar(txt, fim) {
    try { const vs = vozes(), v = vs.find(x => x.name === vozEsc) || vs[0]; const frases = txt.match(/[^.!?…]+[.!?…]*/g) || [txt];
      speechSynthesis.cancel(); dur = Math.max(dur, txt.length / 13);
      frases.forEach((f, k) => { const u = new SpeechSynthesisUtterance(f.trim()); u.lang = 'pt-BR'; u.rate = 0.93; u.pitch = 0.95; if (v) u.voice = v; if (k === frases.length - 1) { u.onend = fim; u.onerror = fim; } speechSynthesis.speak(u); }); }
    catch (e) { fim(); }
  }
  function listaVozes() { const sel = document.getElementById('docvozsel'); if (!sel) return; const vs = vozes(); sel.innerHTML = vs.map(v => `<option${v.name === vozEsc ? ' selected' : ''}>${v.name}</option>`).join('') || '<option>Voz padrão</option>'; if (!vozEsc && vs[0]) vozEsc = vs[0].name; }
  function prox() { if (i < cenas.length - 1) { i++; mostrar(); } else { tocando = false; document.getElementById('docplay').textContent = '▶'; } }
  function ant() { if (i > 0) { i--; mostrar(); } }
  function loop() {
    if (!document.getElementById('doc').classList.contains('on')) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== (r.width * dpr | 0)) { cv.width = r.width * dpr | 0; cv.height = r.height * dpr | 0; }
    const t = (performance.now() - t0) / 1000;
    const fz = snap ? (performance.now() - snapT) / 900 : 1; if (fz < 1) cenas[i].semFade = true;
    try { Paisagem.desenha(ctx, cv.width, cv.height, cenas[i], Math.min(t, dur), dur); } catch (e) { cv.width = cv.width; }
    if (snap && fz < 1 && snap.width === cv.width) { ctx.save(); ctx.globalAlpha = 1 - fz * fz * (3 - 2 * fz); ctx.drawImage(snap, 0, 0); ctx.restore(); }
    raf = requestAnimationFrame(loop);
  }
  function init() {
    document.getElementById('docx').onclick = fechar;
    { const b = document.getElementById('docleg'), fr = document.querySelector('.docf'); let sem = false; try { sem = localStorage.getItem('pv-semleg') === '1'; } catch (e) { }
      const ap = () => { fr.classList.toggle('semleg', sem); b.setAttribute('aria-pressed', String(!sem)); b.style.opacity = sem ? '0.55' : '1'; b.style.textDecoration = sem ? 'line-through' : 'none'; }; ap();
      b.onclick = () => { sem = !sem; try { localStorage.setItem('pv-semleg', sem ? '1' : '0'); } catch (e) { } ap(); }; }
    document.getElementById('docnext').onclick = () => { tocando = true; document.getElementById('docplay').textContent = '❚❚'; prox(); };
    document.getElementById('docprev').onclick = ant;
    document.getElementById('docplay').onclick = () => { tocando = !tocando; document.getElementById('docplay').textContent = tocando ? '❚❚' : '▶'; if (tocando) mostrar(); else { clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) { } } };
    document.getElementById('docvoz').onclick = () => { voz = !voz; document.getElementById('docvoz').textContent = voz ? '🔊' : '🔈'; mostrar(); };
    addEventListener('keydown', e => { if (!document.getElementById('doc').classList.contains('on')) return; if (e.key === 'Escape') fechar(); if (e.key === 'ArrowRight') { tocando = true; prox(); } if (e.key === 'ArrowLeft') ant(); });
    if (!('speechSynthesis' in window)) { document.getElementById('docvoz').style.display = 'none'; const s = document.getElementById('docvozsel'); if (s) s.style.display = 'none'; }
    else { listaVozes(); speechSynthesis.onvoiceschanged = listaVozes; const s = document.getElementById('docvozsel'); if (s) s.onchange = () => { vozEsc = s.value; if (voz) mostrar(); }; }
  }
  function todas() { return cenas.slice(); }

  // ---------- gerar vídeo vertical (9:16) para postar ----------
  function linhas(ctx, txt, larg) { const ws = txt.split(/\s+/), out = []; let l = ''; ws.forEach(w => { const t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > larg && l) { out.push(l); l = w; } else l = t; }); if (l) out.push(l); return out; }
  function legenda(txt) { const fr = (txt || '').split(/(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ"“])/); let s = (fr[0] || '').trim(); if (s.length < 45 && fr[1]) s += ' ' + fr[1].trim(); return s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, '') + '…' : s; }
  function durV(c, yt) { return (yt && c.plano !== 'lapso' ? 1.7 : 1) * ( c.plano === 'ficha' ? 5.5 : c.plano === 'lupa' ? 3 : c.plano === 'lapso' ? 1.3 : c.plano === 'salto' ? 3 : c.plano === 'marcha' ? 7 : c.plano === 'sexo' ? 7 : c.plano === 'retrato' || c.plano === 'mapa' ? 4.2 : c.tipo === 'perfil' ? 5 : c.plano === 'comparar' ? 7 : 3.6); }
  function musica(ac, dest) {
    const g = ac.createGain(); g.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.connect(lp); lp.connect(dest);
    const acordes = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]], osc = [0, 1, 2, 3].map(() => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; og.gain.value = 0.06; o.connect(og); og.connect(g); o.start(); return o; });
    let k = 0; const troca = () => { const a = acordes[k++ % 4]; osc.forEach((o, j) => o.frequency.setTargetAtTime(j < 3 ? a[j] : a[0] / 2, ac.currentTime, 0.8)); }; troca();
    g.gain.setTargetAtTime(0.5, ac.currentTime, 1.5); const id = setInterval(troca, 4200);
    return { fim: () => { g.gain.setTargetAtTime(0, ac.currentTime, 0.6); clearInterval(id); setTimeout(() => osc.forEach(o => { try { o.stop(); } catch (e) { } }), 2500); } };
  }
  // para o vídeo: só o essencial, cerca de 1 minuto e meio
  function selVideo(yt) {
    const fora = yt ? ['passo', 'hoje'] : ['passo', 'seg', 'geo', 'placas', 'hoje'], l = []; let nat = 0, mapas = 0, seg = 0;
    cenas.forEach(c => { if (fora.includes(c.tipo)) return; if (c.tipo === 'nat' && nat++ >= (yt ? 2 : 1)) return; if (c.tipo === 'seg' && seg++ >= 3) return; if (c.plano === 'mapa' && mapas++ >= (yt ? 2 : 1)) return; l.push(c); });
    const pri = c => c.plano === 'salto' ? 5 : ['nasce', 'vida', 'celula', 'sexo', 'animal', 'intel', 'tec', 'ia', 'fim', 'marcha', 'mapa', 'heroi', 'ficha', 'lupa', 'perfil', 'comparar'].includes(c.tipo) || c.plano === 'marcha' ? 9 : ['multi', 'terraA', 'terraP', 'mito', 'foto', 'civ'].includes(c.tipo) ? 6 : 3;
    let x = l.slice(); while (x.reduce((a, c) => a + durV(c, yt), 0) > (yt ? 720 : cenas.some(c => c.tipo === 'perfil') ? 115 : 95)) { let m = -1, mv = 99; x.forEach((c, k) => { const v = pri(c) + k * 0.001; if (v < mv) { mv = v; m = k; } }); if (mv >= 9) break; x.splice(m, 1); }
    return x.filter((c, k) => !(c.plano === 'salto' && (k === x.length - 1 || x[k + 1].plano === 'salto')));
  }
  function montarVideo(op) {
      const esc = op.escala || 1, F = op.fotos || [], yt = op.formato === 'yt', sel = selVideo(yt), meio = [];
      sel.forEach((c, k) => { const ant = sel[k - 1]; if (ant && F.length && ant.plano !== 'salto' && c.plano !== 'salto' && ant.ageMa != null && c.ageMa != null && c.ageMa - ant.ageMa >= 60) { const fs = F.filter(f => f.a >= ant.ageMa && f.a <= c.ageMa); if (fs.length >= 2) meio.push({ plano: 'lapso', titulo: '', texto: '', fotos: fs, amb: c.amb, seed: 70 + k, semFade: true }); }
        meio.push(Object.assign({}, c, { R: null, semFade: k > 0, zoom: 0.12 + 0.06 * ((k * 7) % 3) })); });
      meio.forEach(c => { c.dur = durV(c, yt) * esc; if (c.foto) Paisagem.pre(c.foto); (c.fotos || []).forEach(f => Paisagem.pre(f.f)); });
      return meio;
  }
  function legendaLonga(txt) { const s = (txt || '').trim(); return s.length > 240 ? s.slice(0, 237).replace(/\s+\S*$/, '') + '…' : s; }
  function capitulo(c, op) { const t = c.tipo; return t === 'nasce' ? 'O nascimento do planeta' : t === 'ficha' ? 'A ficha do planeta' : t === 'vida' || (t === 'lupa' && c.dentro === 'micro') ? 'A primeira vida' : t === 'mito' || t === 'sexo' ? 'Células complexas' : t === 'multi' ? 'Os primeiros corpos' : t === 'terraP' || t === 'terraA' ? 'A conquista da terra' : t === 'animal' ? 'Os animais' : t === 'extincao' ? 'Extinções' : t === 'intel' || t === 'tec' ? 'A mente' : t === 'perfil' ? 'Conheça ' + (c.heroi || 'a espécie dominante') : t === 'civ' || t === 'ia' ? 'A civilização' : t === 'marcha' ? 'A linhagem' : t === 'comparar' ? 'Comparando com a Terra' : t === 'fim' || t === 'ferve' || t === 'epilogo' ? 'O fim do planeta' : null; }
  function gerarVideo(op = {}) {
    return new Promise((ok, falha) => {
      const yt = op.formato === 'yt', W = yt ? 1280 : 720, H = yt ? 720 : 1280, cvv = document.createElement('canvas'); cvv.width = W; cvv.height = H; const c2 = cvv.getContext('2d');
      const tipos = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], mime = window.MediaRecorder ? tipos.find(t => MediaRecorder.isTypeSupported(t)) : null;
      if (!mime || !cvv.captureStream) { falha(new Error('Este navegador não consegue gravar vídeo. Tente no Chrome ou no Safari atualizado.')); return; }
      const nome = op.nome || 'Planeta vivo', link = op.link || '';
      const esc = op.escala || 1, meio = montarVideo(op);
      const lista = [{ tipo: 'capa', dur: 3.2 * esc }].concat(meio).concat([{ tipo: 'final', dur: 4 * esc }]);
      const ini = []; let tot = 0; lista.forEach(c => { ini.push(tot); tot += c.dur; });
      const caps = []; lista.forEach((c, k) => { const nm = k === 0 ? 'Introdução' : capitulo(c, op); if (!nm || caps.some(x => x[1] === nm)) return; const tseg = ini[k] / esc; if (caps.length && tseg - caps[caps.length - 1][0] < 10) return; caps.push([tseg, nm]); });
      const mmss = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0'), capTxt = caps.length >= 3 ? caps.map(([t0, nm]) => mmss(t0) + ' ' + nm).join('\n') : '';
      const stream = cvv.captureStream(30); let ac = null, mus = null;
      if (op.musica) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const dest = ac.createMediaStreamDestination(); mus = musica(ac, dest); dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr)); } catch (e) { }
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5e6 }), pedacos = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) pedacos.push(e.data); };
      rec.onstop = () => { try { ac && ac.close(); } catch (e) { } ok({ blob: new Blob(pedacos, { type: mime.split(';')[0] }), ext: mime.includes('mp4') ? 'mp4' : 'webm', capitulos: capTxt }); };
      let cancelado = false; gerarVideo.cancelar = () => { cancelado = true; try { rec.stop(); } catch (e) { } };
      const fonte = (p, w) => `${w || 400} ${p}px Outfit, sans-serif`;
      function cartao(titulo, sub, u) { c2.fillStyle = '#02030a'; c2.fillRect(0, 0, W, H); let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let q = 0; q < 220; q++) { c2.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; c2.fillRect(r() * W, r() * H, 2, 2); }
        c2.globalAlpha = Math.min(1, u * 3); c2.textAlign = 'center'; c2.fillStyle = '#fff'; c2.font = fonte(64, 700); linhas(c2, titulo, W * 0.84).forEach((l, k) => c2.fillText(l, W / 2, H * 0.42 + k * 72)); c2.fillStyle = '#ffd98a'; c2.font = fonte(32); linhas(c2, sub, W * 0.8).forEach((l, k) => c2.fillText(l, W / 2, H * 0.56 + k * 42)); c2.textAlign = 'left'; c2.globalAlpha = 1; }
      const t0v = performance.now();
      let ultK = -1, vsnapOk = false; const vsnap = document.createElement('canvas');
      function quadro() { let fimQ = false; try { fimQ = quadro0(); } catch (e) { console.error(e); try { cvv.width = W; } catch (e2) { } } if (!fimQ && !cancelado) requestAnimationFrame(quadro); }
      function quadro0() {
        if (cancelado) return true; const tt = (performance.now() - t0v) / 1000; if (tt >= tot) { mus && mus.fim(); setTimeout(() => rec.stop(), 300); op.prog && op.prog(1); return true; }
        let k = 0; while (k < lista.length - 1 && ini[k + 1] <= tt) k++; const c = lista[k], ts = tt - ini[k], u = ts / c.dur;
        if (k !== ultK) { if (ultK >= 0) { vsnap.width = W; vsnap.height = H; vsnap.getContext('2d').drawImage(cvv, 0, 0); vsnapOk = true; } ultK = k; } const fd = vsnapOk ? ts / (0.55 * Math.min(1, esc * 2 + 0.5)) : 1;
        if (c.tipo === 'capa') cartao(op.titulo || nome, op.sub || 'Bilhões de anos de evolução em um minuto', u);
        else if (c.tipo === 'final') cartao('Crie o seu planeta', (op.codigo ? 'Jogue este mesmo planeta com o código ' + op.codigo + '. ' : '') + (link ? 'Grátis em ' + link : 'Planeta vivo · simulação de evolução'), u);
        else if (c.plano === 'lapso') { try { if (!c._s) c._s = Object.assign({}, c, { plano: 'salto' }); Paisagem.desenha(c2, W, H, c._s, ts, c.dur); } catch (e) { cvv.width = W; } }
        else { try { Paisagem.desenha(c2, W, H, c, ts, c.dur); } catch (e) { cvv.width = W; c2.fillStyle = '#06101c'; c2.fillRect(0, 0, W, H); }
          if (vsnapOk && fd < 1) { c2.save(); c2.globalAlpha = 1 - fd; c2.drawImage(vsnap, 0, 0); c2.restore(); }
          if (!op.semLeg) { const g = c2.createLinearGradient(0, H * (yt ? 0.5 : 0.58), 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0.9)'); c2.fillStyle = g; c2.fillRect(0, H * (yt ? 0.5 : 0.58), W, H); }
          if (c.idade) { c2.font = fonte(yt ? 24 : 28, 600); const w = c2.measureText(c.idade).width + 36, py = yt ? 96 : 190, ph = yt ? 46 : 52; c2.fillStyle = 'rgba(0,0,0,0.6)'; c2.beginPath(); c2.roundRect ? c2.roundRect(30, py, w, ph, ph / 2) : c2.rect(30, py, w, ph); c2.fill(); c2.fillStyle = '#fff'; c2.fillText(c.idade, 48, py + ph * 0.68); }
          if (c.plano !== 'ficha' && !op.semLeg) { c2.globalAlpha = Math.min(1, ts * 2.5); const tf = c.plano === 'salto' ? (yt ? 40 : 46) : (yt ? 44 : 56), tl = tf * 1.12, cf = yt ? 26 : 30, cl = cf * 1.35, larg = yt ? W * 0.66 : W - 80;
            c2.font = fonte(tf, 700); const lt = linhas(c2, c.titulo || '', larg); c2.font = fonte(cf); const lc = c.plano === 'salto' ? [] : linhas(c2, yt ? legendaLonga(c.texto) : legenda(c.texto), larg).slice(0, yt ? 3 : 4);
            const y0 = H - (yt ? 50 : 110) - lc.length * cl - (lt.length - 1) * tl - (lc.length ? cf * 0.6 : 0); c2.fillStyle = '#fff'; c2.font = fonte(tf, 700); lt.forEach((l, q) => c2.fillText(l, 40, y0 + q * tl));
            c2.font = fonte(cf); c2.fillStyle = 'rgba(235,240,255,0.92)'; lc.forEach((l, q) => c2.fillText(l, 40, y0 + (lt.length - 1) * tl + cf * 1.5 + q * cl)); }
          c2.globalAlpha = 1; }
        if (c.tipo !== 'capa' && op.titulo) { c2.font = fonte(yt ? 30 : 40, 800); const ls = linhas(c2, op.titulo, yt ? W * 0.7 : W - 140), lh = yt ? 38 : 48, bh = ls.length * lh + (yt ? 22 : 30), bw = Math.max(...ls.map(l => c2.measureText(l).width)) + 50, bx = yt ? 30 : W / 2 - bw / 2, by = yt ? 26 : 60; c2.fillStyle = '#fff'; c2.beginPath(); c2.roundRect ? c2.roundRect(bx, by, bw, bh, 10) : c2.rect(bx, by, bw, bh); c2.fill(); c2.fillStyle = '#0b0b10'; c2.textAlign = 'center'; ls.forEach((l, q) => c2.fillText(l, bx + bw / 2, by + (yt ? 11 : 15) + lh * 0.8 + q * lh)); c2.textAlign = 'left'; }
        c2.font = fonte(22, 600); c2.fillStyle = 'rgba(255,255,255,0.55)'; c2.textAlign = 'right'; c2.fillText('Planeta vivo', W - 30, H - 30); c2.textAlign = 'left';
        op.prog && op.prog(tt / tot, cvv); return false;
      }
      rec.start(1000); quadro();
    });
  }
  function abrirVideo(op) {
    tocando = false; clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) { } document.getElementById('docplay').textContent = '▶';
    const fr = document.querySelector('.docf'); let ov = document.getElementById('docvid'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'docvid'; ov.style.cssText = 'position:absolute;inset:0;z-index:5;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center;color:#fff;overflow:auto';
    fr.appendChild(ov); const bst = 'min-height:44px;padding:0 16px;border-radius:10px;border:0;background:#ffffff26;color:#fff;font:inherit';
    const seg = yt => Math.round(selVideo(yt).reduce((a, c) => a + durV(c, yt), 7.2) * (yt ? 1.05 : 1.1)), mm = x => x >= 60 ? Math.floor(x / 60) + ' min ' + (x % 60 ? (x % 60) + ' s' : '') : x + ' s';
    if (!op.formato) { ov.innerHTML = `<p style="margin:0;font-size:18px;font-weight:600">Que vídeo você quer gerar?</p><button id="vfv" style="${bst};width:min(320px,90%);min-height:64px">📱 Vertical curto<br><small style="opacity:.7">TikTok e Reels · cerca de ${mm(seg(false))}</small></button><button id="vfy" style="${bst};width:min(320px,90%);min-height:64px">📺 Horizontal com capítulos<br><small style="opacity:.7">YouTube · cerca de ${mm(seg(true))}</small></button><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="vfleg" checked style="width:22px;height:22px"> Com legendas</label><button id="vfx" style="${bst}">Cancelar</button>`;
      const sl = () => !document.getElementById('vfleg').checked; document.getElementById('vfv').onclick = () => abrirVideo(Object.assign({}, op, { formato: 'tt', semLeg: sl() })); document.getElementById('vfy').onclick = () => abrirVideo(Object.assign({}, op, { formato: 'yt', semLeg: sl() })); document.getElementById('vfx').onclick = () => ov.remove(); return; }
    const yt = op.formato === 'yt', ar = yt ? '16/9' : '9/16', wv = yt ? '92%' : '70%';
    ov.innerHTML = `<canvas id="docvidcv" style="width:${wv};aspect-ratio:${ar};border-radius:12px;background:#06101c"></canvas><p id="docvidst" style="margin:0">Gravando o vídeo… 0%</p><p style="margin:0;font-size:13px;opacity:.7">Deixe esta tela aberta: o vídeo é gravado em tempo real (cerca de ${mm(seg(yt))}).</p><button id="docvidx" style="${bst}">Cancelar</button>`;
    const pv = document.getElementById('docvidcv'), pc = pv.getContext('2d'); pv.width = yt ? 640 : 360; pv.height = yt ? 360 : 640;
    document.getElementById('docvidx').onclick = () => { gerarVideo.cancelar && gerarVideo.cancelar(); ov.remove(); };
    gerarVideo(Object.assign({}, op, { prog: (p, src) => { document.getElementById('docvidst').textContent = 'Gravando o vídeo… ' + Math.round(p * 100) + '%'; if (src) pc.drawImage(src, 0, 0, pv.width, pv.height); } })).then(({ blob, ext, capitulos }) => {
      if (!document.getElementById('docvid')) return; const url = URL.createObjectURL(blob), nomeArq = 'planeta-vivo-' + (op.nome || 'planeta').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-') + (yt ? '-youtube' : '') + '.' + ext, arq = new File([blob], nomeArq, { type: blob.type });
      ov.innerHTML = `<video src="${url}" controls playsinline style="width:${wv};aspect-ratio:${ar};border-radius:12px;background:#000"></video><p style="margin:0">Pronto! ${(blob.size / 1e6).toFixed(1)} MB · ${ext.toUpperCase()}</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"></div>` + (yt && capitulos ? `<p style="margin:0;font-size:14px">Capítulos para a descrição do YouTube:</p><textarea id="vcap" readonly style="width:${wv};min-height:130px;background:#ffffff14;color:#fff;border:1px solid #ffffff33;border-radius:10px;padding:8px;font:13px/1.5 monospace">${capitulos}</textarea>` : '') + `<p style="margin:0;font-size:13px;opacity:.7">O vídeo sai sem som, com legendas: coloque a música e a narração no app de edição.</p>`;
      const bx = ov.querySelector('div'), bt = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = bst; b.onclick = fn; bx.appendChild(b); return b; };
      if (navigator.canShare && navigator.canShare({ files: [arq] })) bt('📤 Compartilhar', () => navigator.share({ files: [arq], title: op.nome || 'Planeta vivo' }).catch(() => { }));
      bt('⬇ Baixar', () => { const a = document.createElement('a'); a.href = url; a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove(); });
      if (yt && capitulos) { const b = bt('📋 Copiar capítulos', () => { const ta = document.getElementById('vcap'); ta.select(); let ok = false; try { navigator.clipboard.writeText(capitulos); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (e2) { } } b.textContent = ok ? '✓ Copiado' : 'Selecione e copie'; }); }
      bt('Fechar', () => ov.remove());
    }).catch(e => { const st = document.getElementById('docvidst'); if (st) st.textContent = e.message; });
  }

  return { gravar, limpar, total, todas, abrir, abrirCom, fechar, init, gerarVideo, abrirVideo, montarVideo };
})();
