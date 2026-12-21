// Desenho das células a partir das características lidas do genoma.
var Desenho = (function () {
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const esp = (l, p) => Math.exp(-(((l - p) / 150) ** 2));
  // Cor refletida: luz da estrela menos o que o pigmento absorve (bandas aproximadas de R, G e B).
  function cor(t, pico) {
    const ab = l => t.foto > 0.05 ? t.foto * 1.6 * Math.exp(-(((l - t.lc) / (t.larg / 2)) ** 2)) : 0;
    let rgb = [640, 545, 460].map(l => esp(l, pico) * clamp(1 - ab(l)));
    if (t.foto < 0.15) { const q = t.quimio, p = t.preda; rgb = [0.78 + 0.2 * q + 0.15 * p, 0.8 - 0.25 * q - 0.1 * p, 0.82 - 0.35 * q - 0.05 * p]; }
    const m = Math.max(...rgb, 0.001); const k = t.foto > 0.15 ? 0.35 + 0.65 * m : 1;
    return rgb.map(v => Math.round(clamp(v / m * k) * 235 + 10));
  }
  function rgba(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
  // uma célula; t = {foto,quimio,preda,mov,ades,memb,lc,larg,tam}; ang = direção; seed = variação
  function celula(ctx, x, y, R, t, pico, ang, seed, detalhe) {
    const c = cor(t, pico), el = 1 + 0.7 * t.mov;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    // flagelos
    if (t.mov > 0.15 && detalhe) {
      ctx.strokeStyle = rgba(c, 0.8); ctx.lineWidth = Math.max(1, R * 0.08);
      const nf = t.mov > 0.6 ? 2 : 1;
      for (let k = 0; k < nf; k++) { ctx.beginPath(); const oy = (k - (nf - 1) / 2) * R * 0.4; ctx.moveTo(-R * el, oy); for (let i = 1; i <= 12; i++) ctx.lineTo(-R * el - i * R * 0.18, oy + Math.sin(i * 0.9 + seed + k) * R * 0.22); ctx.stroke(); }
    }
    // espinhos de predador
    if (t.preda > 0.2) {
      ctx.fillStyle = rgba([200, 70, 90], 0.9); const n = 5 + ((t.preda * 6) | 0);
      for (let i = 0; i < n; i++) { const a = -0.9 + 1.8 * i / (n - 1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * el * 0.95, Math.sin(a) * R * 0.95); ctx.lineTo(Math.cos(a) * R * el * 1.35, Math.sin(a) * R * 1.35); ctx.lineTo(Math.cos(a + 0.12) * R * el * 0.95, Math.sin(a + 0.12) * R * 0.95); ctx.fill(); }
    }
    // corpo
    ctx.beginPath(); ctx.ellipse(0, 0, R * el, R, 0, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R * el);
    g.addColorStop(0, rgba(c.map(v => Math.min(255, v + 40)), 0.95)); g.addColorStop(1, rgba(c, 0.85));
    ctx.fillStyle = g; ctx.fill();
    // membrana
    ctx.lineWidth = Math.max(0.8, R * (0.06 + 0.22 * t.memb)); ctx.strokeStyle = t.memb > 0.3 ? 'rgba(250,235,190,0.95)' : 'rgba(255,255,255,0.55)'; ctx.stroke();
    if (detalhe) {
      // grânulos: ferro-enxofre (ferrugem) ou cloroplastos primitivos (pigmento escurecido)
      let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      const ng = 3 + ((t.quimio * 8 + t.foto * 8) | 0);
      for (let i = 0; i < ng; i++) { const a = rnd() * 6.28, d = rnd() * 0.6; ctx.beginPath(); ctx.arc(Math.cos(a) * R * el * d, Math.sin(a) * R * d, R * (0.08 + rnd() * 0.08), 0, 6.28);
        ctx.fillStyle = t.quimio > t.foto ? 'rgba(150,70,30,0.85)' : rgba(c.map(v => v * 0.55), 0.9); ctx.fill(); }
      // mitocôndrias (laranja) e cloroplastos (verdes)
      if (t.mito) for (let i = 0; i < 4; i++) { const a = rnd() * 6.28, dd = 0.2 + rnd() * 0.45; ctx.beginPath(); ctx.ellipse(Math.cos(a) * R * el * dd, Math.sin(a) * R * dd, R * 0.16, R * 0.08, a, 0, 6.28); ctx.fillStyle = 'rgba(235,140,60,0.9)'; ctx.fill(); }
      if (t.cloro) for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, dd = 0.2 + rnd() * 0.45; ctx.beginPath(); ctx.ellipse(Math.cos(a) * R * el * dd, Math.sin(a) * R * dd, R * 0.17, R * 0.1, a, 0, 6.28); ctx.fillStyle = 'rgba(60,170,80,0.9)'; ctx.fill(); }
      // boca do predador
      if (t.preda > 0.35) { ctx.beginPath(); ctx.arc(R * el * 0.8, 0, R * 0.22, -1.2, 1.2); ctx.strokeStyle = 'rgba(90,20,40,0.9)'; ctx.lineWidth = R * 0.1; ctx.stroke(); }
    }
    ctx.restore();
  }
  // retrato: se colonial, desenha um aglomerado
  function retrato(cv, t, pico, seed, colonia) {
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W * 0.7); bg.addColorStop(0, '#12304a'); bg.addColorStop(1, '#06101c'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (colonia >= 3) {
      const n = Math.min(9, colonia), R = W * 0.11; const pos = [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87], [1.5, 0.87], [-1.5, -0.87]];
      ctx.strokeStyle = 'rgba(210,230,200,0.35)'; ctx.lineWidth = 2;
      for (let i = 1; i < n; i++) { ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + pos[i][0] * R * 2.05, H / 2 + pos[i][1] * R * 2.05); ctx.stroke(); }
      for (let i = 0; i < n; i++) celula(ctx, W / 2 + pos[i][0] * R * 2.05, H / 2 + pos[i][1] * R * 2.05, R, t, pico, 0.3 * i, seed + i, true);
    } else celula(ctx, W / 2 + W * 0.06 * t.mov, H / 2, W * 0.2 * Math.min(1.4, t.tam || 1), t, pico, -0.15, seed, true);
  }

  // ---------- era 5: organismos multicelulares ----------
  // c = corpo {forma, seg, olhos, bilateral, tam, terrestre, nuvem}; t = traços; desenha centrado em (x, y) com tamanho S
  // ---------- planos corporais mais detalhados (era dos ecossistemas) ----------
  const rgba2 = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  function pele(ctx, x0, y0, y1, col, dark, lite) { const g = ctx.createLinearGradient(x0, y0, x0, y1); g.addColorStop(0, rgba2(dark, 1)); g.addColorStop(0.45, rgba2(col, 1)); g.addColorStop(1, rgba2(lite, 1)); return g; }
  let OLHO_K = 1;
  function olho(ctx, x, y, r, carn) { r *= OLHO_K; ctx.fillStyle = '#f7f3e8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); ctx.fillStyle = carn > 0.5 ? '#d9a23a' : '#6b8a3e'; ctx.beginPath(); ctx.arc(x + r * 0.15, y, r * 0.68, 0, 6.28); ctx.fill(); ctx.fillStyle = '#141014'; ctx.beginPath(); if (carn > 0.5) ctx.ellipse(x + r * 0.15, y, r * 0.28, r * 0.7, 0, 0, 6.28); else ctx.arc(x + r * 0.18, y, r * 0.55, 0, 6.28); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + r * 0.35, y - r * 0.3, r * 0.2, 0, 6.28); ctx.fill(); }
  function padrao(ctx, rnd, L, h, dark) { const k = rnd(); if (k < 0.35) { ctx.fillStyle = rgba2(dark, 0.35); for (let i = 0; i < 4; i++) { const x = L * (0.2 - i * 0.16); ctx.beginPath(); ctx.ellipse(x, -h * 0.1, L * 0.03, h * 0.42, 0.1, 0, 6.28); ctx.fill(); } } else if (k < 0.65) { ctx.fillStyle = rgba2(dark, 0.4); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc((rnd() - 0.55) * L * 0.7, (rnd() - 0.6) * h * 0.6, h * (0.05 + rnd() * 0.06), 0, 6.28); ctx.fill(); } } }
  function perna(ctx, x, y, l, w, ang, cor) { const kx = x + Math.sin(ang) * l * 0.5, ky = y + Math.cos(ang) * l * 0.5, fx = kx + Math.sin(-ang * 0.6) * l * 0.5, fy = ky + l * 0.5; ctx.strokeStyle = cor; ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke(); ctx.lineWidth = w * 0.7; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke(); ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(fx + w * 0.35, fy, w * 0.75, w * 0.4, 0, 0, 6.28); ctx.fill(); }

  function desenhaArt(ctx, S, c, col, dark, lite, f, carn, sub, tam) {
    const L = S * (0.45 + 0.25 * tam), h = L * 0.22, lw = Math.max(1, S * 0.012), casca = (x, y, rx, ry, rot) => { ctx.fillStyle = pele(ctx, 0, y - ry, ry, col, dark, lite); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.28); ctx.fill(); ctx.strokeStyle = rgba2(dark, 0.6); ctx.lineWidth = lw; ctx.stroke(); };
    const pata = (x, y, dx, dy, ph) => { const a = Math.sin(f * 9 + ph) * 0.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 0.55 + a * h, y + dy * 0.45 - h * 0.2); ctx.lineTo(x + dx + a * h * 1.4, y + dy); ctx.stroke(); };
    const garra = (x, y, sz, ang) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.sin(f * 4) * 0.1); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = sz * 0.35; ctx.beginPath(); ctx.moveTo(-sz * 1.4, sz * 0.3); ctx.lineTo(-sz * 0.2, 0); ctx.stroke(); casca(sz * 0.4, 0, sz * 0.75, sz * 0.5); ctx.fillStyle = rgba2(dark, 1); const ab = 0.25 + 0.2 * Math.sin(f * 5); ctx.beginPath(); ctx.moveTo(sz * 0.9, -sz * 0.15); ctx.lineTo(sz * 1.7, -sz * (0.35 + ab)); ctx.lineTo(sz * 1.1, sz * 0.05); ctx.fill(); ctx.beginPath(); ctx.moveTo(sz * 0.9, sz * 0.15); ctx.lineTo(sz * 1.6, sz * (0.25 + ab * 0.5)); ctx.lineTo(sz * 1.0, sz * 0.3); ctx.fill(); ctx.restore(); };
    ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw * 1.2; ctx.lineCap = 'round';
    if (sub === 'trilobita') { for (let i = 0; i < 6; i++) pata(L * (0.22 - i * 0.1), h * 0.3, -h * 0.2, h * 0.75, i); casca(0, 0, L * 0.42, h * 0.75); ctx.strokeStyle = rgba2(dark, 0.55); for (let i = -4; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(L * i * 0.08, -h * 0.68 * Math.sqrt(1 - (i * 0.08 / 0.42) ** 2)); ctx.lineTo(L * i * 0.08, h * 0.2); ctx.stroke(); } ctx.fillStyle = rgba2(lite, 0.35); ctx.beginPath(); ctx.ellipse(0, -h * 0.25, L * 0.36, h * 0.2, 0, 0, 6.28); ctx.fill(); casca(L * 0.34, -h * 0.05, L * 0.14, h * 0.55); olho(ctx, L * 0.36, -h * 0.35, h * 0.2, carn); return; }
    if (sub === 'crustaceo') { for (let i = 0; i < 5; i++) pata(L * (0.18 - i * 0.07), h * 0.35, h * 0.1, h * 0.8, i); for (let i = 5; i >= 0; i--) casca(-L * (0.05 + i * 0.08), h * 0.05 * i, L * 0.07, h * (0.55 - i * 0.05), 0.2 * i / 5); ctx.fillStyle = rgba2(dark, 0.9); ctx.beginPath(); ctx.moveTo(-L * 0.48, h * 0.3); ctx.lineTo(-L * 0.62, h * 0.9 + Math.sin(f * 4) * h * 0.1); ctx.lineTo(-L * 0.6, -h * 0.1); ctx.fill(); casca(L * 0.17, -h * 0.05, L * 0.2, h * 0.62); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(L * 0.34, -h * 0.3); ctx.quadraticCurveTo(L * 0.7, -h * 1.8, L * 0.95, -h * 0.9 + Math.sin(f * 2) * h * 0.3); ctx.moveTo(L * 0.34, -h * 0.25); ctx.quadraticCurveTo(L * 0.6, -h * 1.1, L * 0.85, -h * 0.2); ctx.stroke(); garra(L * 0.42, h * 0.25, h * 0.5, 0.25); olho(ctx, L * 0.32, -h * 0.4, h * 0.2, carn); return; }
    if (sub === 'caranguejo') { for (let i = 0; i < 4; i++) { pata(L * (0.1 - i * 0.07), h * 0.2, L * 0.2, h * 1.1, i); pata(-L * (0.0 + i * 0.07), h * 0.2, -L * 0.22, h * 1.1, i + 2); } casca(0, -h * 0.1, L * 0.36, h * 0.8); ctx.strokeStyle = rgba2(lite, 0.4); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, h * 0.2, L * 0.25, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); garra(L * 0.34, -h * 0.2, h * 0.65, -0.5); garra(-L * 0.3, -h * 0.25, h * 0.55, Math.PI + 0.4); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(L * 0.08, -h * 0.8); ctx.lineTo(L * 0.1, -h * 1.15); ctx.moveTo(-L * 0.06, -h * 0.8); ctx.lineTo(-L * 0.07, -h * 1.15); ctx.stroke(); olho(ctx, L * 0.1, -h * 1.2, h * 0.16, carn); olho(ctx, -L * 0.07, -h * 1.2, h * 0.16, carn); return; }
    if (sub === 'centopeia') { const n = 12; for (let i = 0; i < n; i++) { const x = L * (0.45 - i * 0.08), y = Math.sin(f * 5 + i * 0.6) * h * 0.2; pata(x, y + h * 0.25, -h * 0.15, h * 0.6, i * 1.3); } for (let i = n - 1; i >= 0; i--) casca(L * (0.45 - i * 0.08), Math.sin(f * 5 + i * 0.6) * h * 0.2, L * 0.055, h * 0.38); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(L * 0.5, -h * 0.2); ctx.quadraticCurveTo(L * 0.65, -h * 0.9, L * 0.72, -h * 0.5); ctx.stroke(); olho(ctx, L * 0.48, -h * 0.1, h * 0.14, carn); return; }
    if (sub === 'escorpiao') { for (let i = 0; i < 4; i++) pata(L * (0.15 - i * 0.08), h * 0.3, -h * 0.1 + i * h * 0.1, h * 0.85, i); for (let i = 3; i >= 0; i--) casca(L * (0.15 - i * 0.09), 0, L * 0.08, h * 0.5); const pts = [], Rr = h * 1.25; for (let i = 0; i < 7; i++) { const a = 0.2 + i * 0.42 + Math.sin(f * 3) * 0.05; pts.push([-L * 0.2 - Math.sin(a) * Rr, -Rr * (1 - Math.cos(a))]); } for (let i = pts.length - 1; i >= 0; i--) casca(pts[i][0], pts[i][1], L * 0.045, h * 0.3); const [tx, ty] = pts[pts.length - 1]; ctx.fillStyle = rgba2(dark, 1); ctx.beginPath(); ctx.moveTo(tx, ty - h * 0.2); ctx.quadraticCurveTo(tx + L * 0.12, ty, tx + L * 0.08, ty + h * 0.45); ctx.lineTo(tx + L * 0.02, ty + h * 0.15); ctx.fill(); garra(L * 0.3, h * 0.1, h * 0.45, 0.1); olho(ctx, L * 0.22, -h * 0.25, h * 0.15, carn); return; }
    if (sub === 'aranha') { for (let i = 0; i < 4; i++) for (const sd of [1, -1]) { ctx.globalAlpha = sd > 0 ? 1 : 0.55; const x = L * (0.12 - i * 0.05), dx = [0.42, 0.22, -0.22, -0.42][i] * L, a = Math.sin(f * 7 + i * 1.3 + (sd > 0 ? 0 : 2)) * 0.3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + dx * 0.5, -h * 1.3, x + dx + a * h, h * 1.1); ctx.stroke(); } ctx.globalAlpha = 1; casca(-L * 0.18, -h * 0.25, L * 0.22, h * 0.85); ctx.fillStyle = rgba2(lite, 0.5); ctx.beginPath(); ctx.ellipse(-L * 0.2, -h * 0.45, L * 0.06, h * 0.12, 0, 0, 6.28); ctx.ellipse(-L * 0.28, -h * 0.2, L * 0.04, h * 0.09, 0, 0, 6.28); ctx.fill(); casca(L * 0.12, 0, L * 0.13, h * 0.5); for (let k = 0; k < 3; k++) olho(ctx, L * (0.17 + k * 0.03), -h * (0.25 - k * 0.05), h * 0.1, carn); return; }
    if (sub === 'besouro' || sub === 'louva' || sub === 'libelula') {
      for (let i = 0; i < 3; i++) for (const sd of [1, -1]) { ctx.globalAlpha = sd > 0 ? 1 : 0.55; pata(L * (0.15 - i * 0.12), h * 0.2, (i - 1) * h * 0.4, h * 1.0, i + (sd > 0 ? 0 : 3)); } ctx.globalAlpha = 1;
      if (sub === 'libelula') { const ab = Math.sin(f * 30) * 0.4; ctx.fillStyle = 'rgba(230,240,255,0.45)'; ctx.strokeStyle = 'rgba(180,200,230,0.8)'; ctx.lineWidth = lw * 0.6; for (const k of [0, 1]) { ctx.save(); ctx.translate(L * 0.05, -h * 0.4); ctx.rotate(-0.15 - ab - k * 0.3); ctx.beginPath(); ctx.ellipse(-L * 0.3, 0, L * 0.34, h * 0.3, 0, 0, 6.28); ctx.fill(); ctx.stroke(); ctx.restore(); } for (let i = 7; i >= 0; i--) casca(-L * (0.1 + i * 0.06), 0, L * 0.04, h * 0.22); casca(L * 0.1, 0, L * 0.12, h * 0.42); casca(L * 0.28, -h * 0.05, L * 0.08, h * 0.36); olho(ctx, L * 0.31, -h * 0.15, h * 0.24, carn); return; }
      if (sub === 'louva') { casca(-L * 0.12, 0, L * 0.25, h * 0.4, -0.1); casca(L * 0.18, -h * 0.4, L * 0.12, h * 0.2, -0.7); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw * 1.6; ctx.beginPath(); ctx.moveTo(L * 0.25, -h * 0.55); ctx.lineTo(L * 0.42, -h * 0.2); ctx.lineTo(L * 0.36, -h * 1.0 + Math.sin(f * 3) * h * 0.2); ctx.stroke(); casca(L * 0.32, -h * 0.85, L * 0.07, h * 0.24); olho(ctx, L * 0.35, -h * 0.9, h * 0.13, carn); return; }
      casca(-L * 0.06, -h * 0.05, L * 0.3, h * 0.75); ctx.strokeStyle = rgba2(dark, 0.7); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-L * 0.36, -h * 0.05); ctx.lineTo(L * 0.22, -h * 0.05); ctx.stroke(); ctx.fillStyle = rgba2(lite, 0.35); ctx.beginPath(); ctx.ellipse(-L * 0.08, -h * 0.45, L * 0.18, h * 0.15, 0, 0, 6.28); ctx.fill(); casca(L * 0.28, 0, L * 0.1, h * 0.42); ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.moveTo(L * 0.36, -h * 0.3); ctx.quadraticCurveTo(L * 0.5, -h * 0.9, L * 0.48, -h * 1.1); ctx.stroke(); olho(ctx, L * 0.32, -h * 0.12, h * 0.16, carn); return;
    }
  }
  function plano2(ctx, S, t, c, col, dark, lite, rnd, f) {
    const p = c.plano, tam = c.tam, carn = t.preda || 0;
    // pelagem/escamas: paleta natural por habitat, misturada um pouco com a cor do pigmento
    const PAL = c.terrestre ? (p === 'inseto' ? [[60, 50, 40], [40, 90, 50], [150, 60, 40], [200, 170, 60], [30, 40, 70]] : [[140, 110, 70], [110, 90, 60], [96, 104, 66], [168, 132, 88], [92, 80, 70], [176, 124, 64], [200, 190, 170]]) : [[70, 110, 150], [150, 160, 175], [210, 120, 60], [90, 140, 120], [180, 80, 70], [120, 100, 160]];
    let base = PAL[(rnd() * PAL.length) | 0]; OLHO_K = 1;
    if (c.morf) { const m = c.morf, xx = (m[2] + 1) / 2 * (PAL.length - 1), i0 = Math.min(PAL.length - 2, Math.floor(xx)), w = xx - i0; base = PAL[i0].map((v, i) => v * (1 - w) + PAL[i0 + 1][i] * w); base = [base[0] + m[3] * 40, base[1] - (m[3] + m[4]) * 18, base[2] + m[4] * 40].map(v => Math.max(15, Math.min(240, v))); ctx.scale(1 + 0.2 * m[0], 1 + 0.25 * m[1]); OLHO_K = 1 + 0.35 * m[5]; }
    col = base.map((v, i) => v * 0.75 + col[i] * 0.25); dark = col.map(v => v * 0.55); lite = col.map(v => Math.min(255, v + 55));
    if (p === 'peixe' || p === 'enguia') {
      const L = S * (p === 'enguia' ? 0.95 : 0.62 + 0.25 * tam), h = L * (p === 'enguia' ? 0.11 : 0.3 + 0.06 * Math.sin(rnd() * 6)), sw = Math.sin(f * 7) * 0.15;
      if (p === 'enguia') { ctx.lineCap = 'round'; const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([L / 2 - u * L, Math.sin(u * 7 - f * 6) * h * 0.9 * u]); } ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = h * 1.1; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.strokeStyle = rgba2(col, 1); ctx.lineWidth = h * 0.8; ctx.stroke(); ctx.strokeStyle = rgba2(lite, 0.8); ctx.lineWidth = h * 0.25; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y + h * 0.2) : ctx.moveTo(x, y + h * 0.2)); ctx.stroke(); olho(ctx, L * 0.42, -h * 0.1, h * 0.28, carn); return; }
      const tb = -L * 0.38;
      ctx.fillStyle = rgba2(dark, 0.9); ctx.beginPath(); ctx.moveTo(tb, 0); ctx.lineTo(tb - L * 0.22, -h * 0.75 + sw * L); ctx.quadraticCurveTo(tb - L * 0.12, sw * L * 0.5, tb - L * 0.22, h * 0.75 + sw * L); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-L * 0.05, -h * 0.48); ctx.quadraticCurveTo(-L * 0.12, -h * 1.05, -L * 0.3, -h * 0.32); ctx.fill();
      ctx.fillStyle = pele(ctx, 0, -h * 0.5, h * 0.5, col, dark, lite); ctx.beginPath(); ctx.moveTo(L / 2, 0); ctx.bezierCurveTo(L * 0.4, -h * 0.62, -L * 0.15, -h * 0.62, tb, -h * 0.08); ctx.lineTo(tb, h * 0.08); ctx.bezierCurveTo(-L * 0.15, h * 0.58, L * 0.4, h * 0.58, L / 2, 0); ctx.fill();
      ctx.save(); ctx.clip(); padrao(ctx, rnd, L, h, dark); ctx.restore();
      ctx.fillStyle = rgba2(dark, 0.75); ctx.beginPath(); ctx.moveTo(L * 0.12, h * 0.12); ctx.quadraticCurveTo(L * 0.02, h * (0.45 + sw), -L * 0.08, h * 0.3); ctx.fill();
      ctx.strokeStyle = rgba2(dark, 0.6); ctx.lineWidth = Math.max(1, S * 0.008); ctx.beginPath(); ctx.arc(L * 0.25, 0, h * 0.38, -1, 1); ctx.stroke();
      olho(ctx, L * 0.36, -h * 0.1, h * 0.13, carn);
      if (carn > 0.5) { ctx.fillStyle = '#f3eee0'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(L * (0.47 - i * 0.03), h * 0.06); ctx.lineTo(L * (0.455 - i * 0.03), h * 0.16); ctx.lineTo(L * (0.44 - i * 0.03), h * 0.06); ctx.fill(); } }
      return;
    }
    if (p === 'cefalopode') {
      const R = S * (0.2 + 0.1 * tam);
      ctx.strokeStyle = rgba2(col, 1); ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const a0 = (i - 3.5) * 0.22; ctx.lineWidth = R * 0.16 * (1 - Math.abs(i - 3.5) / 6); ctx.beginPath(); ctx.moveTo(R * 0.4, a0 * R); let x = R * 0.4, y = a0 * R; for (let k = 1; k <= 8; k++) { x += R * 0.16; y += Math.sin(f * 4 + i + k * 0.7) * R * 0.08 + a0 * R * 0.12; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.fillStyle = pele(ctx, 0, -R, R, col, dark, lite); ctx.beginPath(); ctx.ellipse(-R * 0.35, -R * 0.05, R * 0.95, R * 0.62, -0.1, 0, 6.28); ctx.fill();
      ctx.save(); ctx.clip(); padrao(ctx, rnd, R * 2, R, dark); ctx.restore();
      olho(ctx, R * 0.35, -R * 0.25, R * 0.17, carn); olho(ctx, R * 0.4, R * 0.18, R * 0.13, carn);
      return;
    }
    if ((p === 'artropode' || p === 'inseto') && c.morf) {
      // formas de corpo diferentes dentro dos artrópodes, escolhidas pela forma herdada da espécie
      const m = c.morf, q = v => Math.min(0.999, Math.max(0, (v + 1) / 2));
      const OP = p === 'inseto' ? ['formiga', 'besouro', c.voa ? 'libelula' : 'besouro', 'louva'] : c.terrestre ? ['segmentado', 'centopeia', 'escorpiao', 'aranha'] : ['segmentado', 'trilobita', 'crustaceo', 'caranguejo'];
      const sub = OP[(q(m[6] * 0.7 + m[7] * 0.3) * OP.length) | 0];
      if (sub !== 'segmentado' && sub !== 'formiga') { desenhaArt(ctx, S, c, col, dark, lite, f, carn, sub, tam); return; }
    }
    if (p === 'artropode' || p === 'inseto') {
      const L = S * (0.45 + 0.25 * tam), h = L * 0.22, ins = p === 'inseto';
      ctx.strokeStyle = rgba2(dark, 1); ctx.lineWidth = Math.max(1, S * 0.012);
      const nl = ins ? 3 : 5; for (let i = 0; i < nl; i++) for (const sd of [1, -1]) { const x = L * (0.12 - i * (ins ? 0.12 : 0.13)), a = Math.sin(f * 9 + i * 1.7 + (sd > 0 ? 0 : 3)) * 0.4; ctx.globalAlpha = sd > 0 ? 1 : 0.55; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(a) * h * 1.2, h * 0.9); ctx.lineTo(x + Math.sin(a) * h * 1.6 - h * 0.3, h * 1.7); ctx.stroke(); } ctx.globalAlpha = 1;
      if (c.voa) { const ab = Math.sin(f * 30) * 0.5; ctx.fillStyle = 'rgba(230,240,255,0.45)'; ctx.strokeStyle = 'rgba(180,200,230,0.8)'; for (const k of [0, 1]) { ctx.save(); ctx.translate(L * 0.02, -h * 0.5); ctx.rotate(-0.4 - ab - k * 0.35); ctx.beginPath(); ctx.ellipse(-L * 0.25, 0, L * 0.3, h * 0.6, 0, 0, 6.28); ctx.fill(); ctx.stroke(); ctx.restore(); } }
      const segs = ins ? [[L * 0.32, h * 0.55], [L * 0.1, h * 0.7], [-L * 0.2, h * 1]] : Array.from({ length: 6 }, (_, i) => [L * (0.3 - i * 0.13), h * (0.95 - i * 0.08)]);
      for (let i = segs.length - 1; i >= 0; i--) { const [x, r] = segs[i]; ctx.fillStyle = pele(ctx, 0, -r, r, col, dark, lite); ctx.beginPath(); ctx.ellipse(x, 0, ins && i === 2 ? L * 0.2 : L * 0.1, r, 0, 0, 6.28); ctx.fill(); ctx.strokeStyle = rgba2(dark, 0.5); ctx.stroke(); }
      ctx.strokeStyle = rgba2(dark, 1); ctx.beginPath(); ctx.moveTo(L * 0.38, -h * 0.3); ctx.quadraticCurveTo(L * 0.55, -h * 1.6, L * 0.62, -h * 1.2 + Math.sin(f * 3) * h * 0.2); ctx.moveTo(L * 0.38, -h * 0.25); ctx.quadraticCurveTo(L * 0.5, -h * 1.3, L * 0.6, -h * 0.8); ctx.stroke();
      olho(ctx, L * 0.36, -h * 0.15, h * 0.22, carn);
      return;
    }
    if (p === 'tetrapode' || p === 'voador') {
      const L = S * (0.5 + 0.3 * tam), h = L * (0.26 + 0.08 * tam), pl = L * (0.32 - 0.05 * tam) * (p === 'voador' ? 0.6 : 1), pw = Math.max(1.5, h * (0.18 + 0.12 * tam)), passo = Math.sin(f * 6) * 0.45;
      const legC = rgba2(dark, 1);
      if (p === 'voador') { const ab = Math.sin(f * 8); ctx.fillStyle = rgba2(dark, 0.85); ctx.beginPath(); ctx.moveTo(L * 0.05, -h * 0.3); ctx.quadraticCurveTo(-L * 0.2, -h * (1.2 + 1.6 * ab), -L * 0.5, -h * (0.6 + 1.4 * ab)); ctx.quadraticCurveTo(-L * 0.25, -h * 0.4, -L * 0.15, -h * 0.1); ctx.fill(); ctx.strokeStyle = rgba2(lite, 0.6); ctx.lineWidth = Math.max(1, h * 0.05); for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(L * 0.02, -h * 0.3); ctx.quadraticCurveTo(-L * (0.1 + k * 0.05), -h * (0.9 + 1.2 * ab) * (0.6 + k * 0.15), -L * (0.2 + k * 0.1), -h * (0.4 + 1.2 * ab) * (0.5 + k * 0.2)); ctx.stroke(); } }
      perna(ctx, L * 0.22, h * 0.25, pl, pw, -passo, rgba2(dark.map(v => v * 0.8), 1)); perna(ctx, -L * 0.22, h * 0.25, pl, pw, passo, rgba2(dark.map(v => v * 0.8), 1));
      ctx.strokeStyle = rgba2(col, 1); ctx.lineCap = 'round'; ctx.lineWidth = h * 0.28; ctx.beginPath(); ctx.moveTo(-L * 0.3, 0); ctx.quadraticCurveTo(-L * 0.55, -h * 0.1 + Math.sin(f * 3) * h * 0.2, -L * 0.7, h * 0.3); ctx.stroke(); ctx.lineWidth = h * 0.12; ctx.stroke();
      const mm = c.morf || [0, 0, 0, 0, 0, 0, 0, 0];
      if (mm[7] > 0.25) { ctx.fillStyle = rgba2(mm[3] > 0 ? [200, 90, 60] : dark, 0.95); for (let i = 0; i < 6; i++) { const x = L * (0.22 - i * 0.09), sz = h * (0.35 + 0.25 * Math.sin(i / 5 * Math.PI)) * (0.6 + mm[7]); ctx.beginPath(); ctx.moveTo(x - L * 0.04, -h * 0.45); ctx.lineTo(x, -h * 0.45 - sz); ctx.lineTo(x + L * 0.04, -h * 0.45); ctx.fill(); } }
      ctx.fillStyle = pele(ctx, 0, -h * 0.55, h * 0.55, col, dark, lite); ctx.beginPath(); ctx.ellipse(0, 0, L * 0.36, h * 0.55, 0, 0, 6.28); ctx.fill();
      ctx.save(); ctx.clip(); padrao(ctx, rnd, L, h, dark); ctx.restore();
      perna(ctx, L * 0.2, h * 0.3, pl, pw, passo, legC); perna(ctx, -L * 0.24, h * 0.3, pl, pw, -passo, legC);
      const pesc = 1 + 1.4 * Math.max(0, mm[6]), nx = L * (0.42 + 0.12 * (pesc - 1)), ny = -h * (0.5 + 0.2 * (1 - tam)) * pesc; ctx.strokeStyle = rgba2(col, 1); ctx.lineWidth = h * 0.42; ctx.beginPath(); ctx.moveTo(L * 0.25, -h * 0.1); ctx.quadraticCurveTo(L * 0.38, -h * 0.25, nx, ny); ctx.stroke();
      const hr = h * (0.35 + 0.1 * (t.cer || 0)); ctx.fillStyle = pele(ctx, 0, ny - hr, ny + hr, col, dark, lite); ctx.beginPath(); ctx.ellipse(nx + hr * 0.3, ny, hr * 1.1, hr * 0.8, 0.15, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.ellipse(nx + hr * (carn > 0.5 ? 1.3 : 1.05), ny + hr * 0.25, hr * (carn > 0.5 ? 0.75 : 0.55), hr * 0.42, 0.2, 0, 6.28); ctx.fill();
      ctx.fillStyle = rgba2(dark, 1); ctx.beginPath(); ctx.ellipse(nx - hr * 0.2, ny - hr * 0.75, hr * 0.22, hr * 0.38, -0.4, 0, 6.28); ctx.fill();
      if (carn > 0.5) { ctx.fillStyle = '#f3eee0'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(nx + hr * (1.2 + i * 0.25), ny + hr * 0.45); ctx.lineTo(nx + hr * (1.28 + i * 0.25), ny + hr * 0.72); ctx.lineTo(nx + hr * (1.36 + i * 0.25), ny + hr * 0.45); ctx.fill(); } }
      if (mm[7] < -0.35) { ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(nx + hr * 0.6, ny - hr * 0.5); ctx.quadraticCurveTo(nx + hr * 1.2, ny - hr * 1.6, nx + hr * 1.5, ny - hr * 1.5); ctx.lineTo(nx + hr * 0.95, ny - hr * 0.55); ctx.fill(); if (mm[5] > 0) { ctx.beginPath(); ctx.moveTo(nx - hr * 0.1, ny - hr * 0.7); ctx.quadraticCurveTo(nx + hr * 0.1, ny - hr * 1.7, nx + hr * 0.5, ny - hr * 1.9); ctx.lineTo(nx + hr * 0.3, ny - hr * 0.75); ctx.fill(); } }
      if (c.olhos !== false) olho(ctx, nx + hr * 0.45, ny - hr * 0.2, hr * 0.26, carn);
      return;
    }
    if (p === 'bipede') {
      const Hh = S * (0.62 + 0.15 * tam), lw = Math.max(2, Hh * 0.07), passo = Math.sin(f * 6) * 0.4, hip = 0, ombro = -Hh * 0.42, cab = -Hh * 0.62;
      const skin = rgba2(col, 1), sh = rgba2(dark, 1);
      perna(ctx, 0, hip, Hh * 0.36, lw, passo, sh);
      ctx.strokeStyle = sh; ctx.lineCap = 'round'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(-Hh * 0.02, ombro + Hh * 0.04); ctx.lineTo(-Hh * 0.1 - passo * Hh * 0.1, ombro + Hh * 0.2); ctx.lineTo(-Hh * 0.08 - passo * Hh * 0.12, ombro + Hh * 0.36); ctx.stroke();
      ctx.fillStyle = pele(ctx, 0, ombro, hip, col, dark, lite); ctx.beginPath(); ctx.ellipse(0, (ombro + hip) / 2, Hh * 0.12, Hh * 0.25, 0.05, 0, 6.28); ctx.fill();
      perna(ctx, 0, hip, Hh * 0.36, lw, -passo, skin);
      ctx.strokeStyle = skin; ctx.lineWidth = lw * 0.8; const mx = Hh * 0.16 + passo * Hh * 0.08, my = ombro + Hh * 0.3; ctx.beginPath(); ctx.moveTo(Hh * 0.02, ombro + Hh * 0.04); ctx.lineTo(Hh * 0.1, ombro + Hh * 0.18); ctx.lineTo(mx, my); ctx.stroke();
      if (c.tec) { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(mx - Hh * 0.05, my + Hh * 0.18); ctx.lineTo(mx + Hh * 0.06, my - Hh * 0.3); ctx.stroke(); ctx.fillStyle = '#8d8a86'; ctx.beginPath(); ctx.moveTo(mx + Hh * 0.06, my - Hh * 0.3); ctx.lineTo(mx + Hh * 0.11, my - Hh * 0.38); ctx.lineTo(mx + Hh * 0.03, my - Hh * 0.36); ctx.fill(); }
      ctx.strokeStyle = skin; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, ombro); ctx.lineTo(Hh * 0.02, cab + Hh * 0.1); ctx.stroke();
      const hr = Hh * (0.1 + 0.05 * (t.cer || 0)); ctx.fillStyle = pele(ctx, 0, cab - hr, cab + hr, col, dark, lite); ctx.beginPath(); ctx.ellipse(Hh * 0.03, cab, hr, hr * 1.1, 0, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.ellipse(Hh * 0.03 + hr * 0.75, cab + hr * 0.35, hr * 0.45, hr * 0.35, 0, 0, 6.28); ctx.fill();
      ctx.fillStyle = rgba2(dark.map(v => v * 0.6), 1); ctx.beginPath(); ctx.ellipse(Hh * 0.03 - hr * 0.15, cab - hr * 0.35, hr * 0.95, hr * 0.75, -0.2, Math.PI * 0.95, Math.PI * 2.1); ctx.fill();
      olho(ctx, Hh * 0.03 + hr * 0.45, cab - hr * 0.1, hr * 0.24, 0.2);
      return;
    }
  }
  // contorno escuro e volume (luz de cima, sombra embaixo) desenhando a criatura num buffer
  const BUF = typeof document !== 'undefined' ? [document.createElement('canvas'), document.createElement('canvas')] : null;
  function criatura(ctx, x, y, S, t, c, pico, seed, ang, fase) {
    if (!BUF || S < 24 || !c || c.forma === 'fungo' || S > 900) return criatura0(ctx, x, y, S, t, c, pico, seed, ang, fase);
    const n = Math.ceil(S * 2.8), A = BUF[0], B = BUF[1]; if (A.width < n || A.width > n * 2) { A.width = A.height = B.width = B.height = n; } else { A.getContext('2d').clearRect(0, 0, A.width, A.height); }
    const m = A.width, a = A.getContext('2d'), b = B.getContext('2d');
    a.save(); a.translate(m / 2, m / 2); criatura0(a, 0, 0, S, t, c, pico, seed, 0, fase); a.restore();
    a.globalCompositeOperation = 'source-atop'; const g = a.createLinearGradient(0, m / 2 - S * 0.5, 0, m / 2 + S * 0.5); g.addColorStop(0, 'rgba(255,250,235,0.22)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,10,40,0.3)'); a.fillStyle = g; a.fillRect(0, 0, m, m); a.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, m, m); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = 'rgba(18,12,22,0.9)'; b.fillRect(0, 0, m, m); b.globalCompositeOperation = 'source-over';
    const o = Math.max(1, S * 0.016); ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang);
    for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4; ctx.drawImage(B, -m / 2 + Math.cos(q) * o, -m / 2 + Math.sin(q) * o); }
    ctx.drawImage(A, -m / 2, -m / 2); ctx.restore();
  }
  function criatura0(ctx, x, y, S, t, c, pico, seed, ang, fase) {
    const col = cor(t, pico), dark = col.map(v => v * 0.55 | 0), lite = col.map(v => Math.min(255, v + 50));
    if (c && c.morf) seed = Math.abs(c.morf.reduce((a, v, i) => (a * 31 + Math.round(v * 3) + i) | 0, 7)) % 100000 + 1;
    let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang);
    if (c.plano && c.forma === 'animal') { plano2(ctx, S, t, c, col, dark, lite, rnd, fase || 0); ctx.restore(); return; }
    if (c.forma === 'fungo') {
      // cogumelos (ou torres gigantes, como os Prototaxites) com hifas no solo
      ctx.strokeStyle = 'rgba(245,240,225,0.55)'; ctx.lineWidth = Math.max(0.6, S * 0.006); for (let i = 0; i < 14; i++) { ctx.beginPath(); let x = (rnd() - 0.5) * S * 0.2, y = S * 0.5; ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * S * 0.25; y += rnd() * S * 0.06; ctx.lineTo(x, y); } ctx.stroke(); }
      const torre = c.tam > 0.7, cap = [[205, 150, 100], [230, 220, 200], [190, 60, 50], [150, 110, 80], [220, 180, 90]][(rnd() * 5) | 0];
      const n = torre ? 2 : 3 + ((rnd() * 3) | 0);
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * S * (torre ? 0.22 : 0.16) + (rnd() - 0.5) * S * 0.05, h = S * (torre ? 0.75 + rnd() * 0.2 : 0.18 + rnd() * 0.22), w = S * (torre ? 0.09 : 0.03), r = S * (torre ? 0.1 : 0.07 + rnd() * 0.05);
        const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#cfc3ad'); g.addColorStop(1, '#f4ecdc'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, S * 0.5); ctx.quadraticCurveTo(x - w * 0.7, S * 0.5 - h * 0.5, x - w * 0.8, S * 0.5 - h); ctx.lineTo(x + w * 0.8, S * 0.5 - h); ctx.quadraticCurveTo(x + w * 0.7, S * 0.5 - h * 0.5, x + w, S * 0.5); ctx.fill();
        if (torre) { ctx.strokeStyle = 'rgba(120,100,80,0.35)'; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - w * 0.8, S * 0.5 - h * k / 6); ctx.lineTo(x + w * 0.8, S * 0.5 - h * k / 6 + 2); ctx.stroke(); } ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.arc(x, S * 0.5 - h, w * 0.85, Math.PI, 0); ctx.fill(); }
        else { const cg = ctx.createRadialGradient(x - r * 0.3, S * 0.5 - h - r * 0.3, 1, x, S * 0.5 - h, r * 1.2); cg.addColorStop(0, rgba(cap.map(v => Math.min(255, v + 40)), 1)); cg.addColorStop(1, rgba(cap.map(v => v * 0.7), 1)); ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(x, S * 0.5 - h, r, r * 0.6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); if (cap[0] > 180 && cap[1] < 80) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * r * 1.2, S * 0.5 - h - rnd() * r * 0.4, r * 0.08, 0, 6.28); ctx.fill(); } } }
      }
      ctx.restore(); return;
    }
    if (c.forma === 'planta' && c.terrestre && c.tam > 0.55) {
      // árvore: tronco e copa
      const Hh = S * (0.5 + 0.5 * c.tam), tw = S * 0.06; ctx.fillStyle = '#5a3f28'; ctx.beginPath(); ctx.moveTo(-tw, S * 0.5); ctx.quadraticCurveTo(-tw * 0.4, S * 0.5 - Hh * 0.5, -tw * 0.5, S * 0.5 - Hh * 0.75); ctx.lineTo(tw * 0.5, S * 0.5 - Hh * 0.75); ctx.quadraticCurveTo(tw * 0.4, S * 0.5 - Hh * 0.5, tw, S * 0.5); ctx.fill();
      const cy = S * 0.5 - Hh * 0.8; for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, d2 = S * 0.12 * rnd(), r = S * (0.13 + 0.08 * rnd()); ctx.fillStyle = rgba(i % 3 ? col : i % 2 ? lite : dark, 0.95); ctx.beginPath(); ctx.arc(Math.cos(a) * d2 * 1.4, cy + Math.sin(a) * d2, r, 0, 6.28); ctx.fill(); }
      ctx.restore(); return;
    }
    if (c.forma === 'planta') {
      const H = S * (0.55 + 0.45 * c.tam), n = 2 + c.seg * 2;
      ctx.strokeStyle = rgba(dark, 1); ctx.lineWidth = Math.max(1.5, S * 0.05); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, S * 0.5); ctx.quadraticCurveTo(S * 0.08, S * 0.5 - H * 0.5, 0, S * 0.5 - H); ctx.stroke();
      if (c.terrestre) { ctx.lineWidth = Math.max(1, S * 0.025); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, S * 0.5); ctx.lineTo((i - 1.5) * S * 0.12, S * 0.5 + S * 0.12 + rnd() * S * 0.06); ctx.stroke(); } }
      for (let i = 0; i < n; i++) {
        const h = S * 0.5 - H * (0.25 + 0.75 * i / n), sd = i % 2 ? 1 : -1, L = S * (c.terrestre ? 0.2 : 0.28) * (1 - 0.4 * i / n);
        ctx.fillStyle = rgba(i % 3 ? col : lite, 0.95); ctx.beginPath(); ctx.ellipse(sd * L * 0.6, h, L * 0.62, L * (c.terrestre ? 0.28 : 0.18), sd * (c.terrestre ? -0.5 : -0.9), 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = rgba(lite, 1); ctx.beginPath(); ctx.arc(0, S * 0.5 - H, S * 0.06, 0, 6.28); ctx.fill();
    } else if (c.forma === 'aguaviva') {
      const R = S * (0.22 + 0.12 * c.tam);
      ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = Math.max(1, S * 0.02);
      const nt = 6 + c.seg; for (let i = 0; i < nt; i++) { const x0 = -R * 0.85 + 1.7 * R * i / (nt - 1); ctx.beginPath(); ctx.moveTo(x0, 0); for (let k = 1; k <= 10; k++) ctx.lineTo(x0 + Math.sin(k * 0.8 + i + seed) * S * 0.03, k * S * 0.05); ctx.stroke(); }
      const g = ctx.createRadialGradient(0, -R * 0.4, R * 0.1, 0, -R * 0.2, R * 1.2); g.addColorStop(0, rgba(lite, 0.95)); g.addColorStop(1, rgba(col, 0.55));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.8, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      if (t.preda > 0.3) { ctx.fillStyle = 'rgba(200,70,90,0.9)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-R * 0.6 + i * R * 0.3, -R * 0.15, S * 0.02, 0, 6.28); ctx.fill(); } }
    } else if (c.forma === 'esponja') {
      const n = 5 + c.seg; for (let i = 0; i < n; i++) { const a = i / n * 6.28, d = S * 0.12; ctx.fillStyle = rgba(i % 2 ? col : lite, 0.92); ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, S * (0.1 + rnd() * 0.05), 0, 6.28); ctx.fill(); }
      ctx.fillStyle = rgba(dark, 0.9); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((rnd() - 0.5) * S * 0.25, (rnd() - 0.5) * S * 0.2, S * 0.025, 0, 6.28); ctx.fill(); }
    } else {
      // animal: segmentos em linha, cabeça à direita
      const n = Math.max(2, c.seg + 1), L = S * (0.45 + 0.35 * c.tam), w = S * (0.12 + 0.06 * c.tam) * (c.bilateral ? 1 : 1.3);
      const xs = i => L / 2 - (i + 0.5) * L / n, ws = i => w * (1 - 0.45 * i / n);
      if (c.terrestre) { ctx.strokeStyle = rgba(dark, 1); ctx.lineWidth = Math.max(1.2, S * 0.025); for (let i = 0; i < n; i++) { if (i === 0) continue; ctx.beginPath(); ctx.moveTo(xs(i), ws(i) * 0.6); ctx.lineTo(xs(i) - S * 0.03, ws(i) + S * 0.12); ctx.lineTo(xs(i) + S * 0.01, ws(i) + S * 0.16); ctx.stroke(); } }
      else if (t.mov > 0.3) { ctx.fillStyle = rgba(col, 0.75); for (let i = 1; i < n; i += 2) { ctx.beginPath(); ctx.moveTo(xs(i), ws(i) * 0.6); ctx.lineTo(xs(i) - S * 0.12, ws(i) + S * 0.1); ctx.lineTo(xs(i) + S * 0.02, ws(i) * 0.7); ctx.fill(); } }
      ctx.fillStyle = rgba(col, 0.85); ctx.beginPath(); const tx = xs(n - 1) - ws(n - 1); ctx.moveTo(tx + S * 0.02, 0); ctx.lineTo(tx - S * 0.14, -S * 0.09); ctx.lineTo(tx - S * 0.1, 0); ctx.lineTo(tx - S * 0.14, S * 0.09); ctx.fill();
      for (let i = n - 1; i >= 0; i--) { const g = ctx.createRadialGradient(xs(i) - ws(i) * 0.3, -ws(i) * 0.4, 1, xs(i), 0, ws(i) * 1.2); g.addColorStop(0, rgba(lite, 1)); g.addColorStop(1, rgba(i % 2 ? col : dark, 1)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(xs(i), 0, L / n * 0.7, ws(i), 0, 0, 6.28); ctx.fill(); }
      const hx = xs(0) + L / n * 0.45;
      if (t.preda > 0.3) { ctx.fillStyle = 'rgba(235,220,210,0.95)'; for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.moveTo(hx, k * w * 0.15); ctx.lineTo(hx + S * 0.08, k * w * 0.35); ctx.lineTo(hx, k * w * 0.4); ctx.fill(); } }
      if (c.som) { ctx.strokeStyle = 'rgba(240,230,200,0.85)'; ctx.lineWidth = Math.max(1, S * 0.012); for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(hx - L / n * 0.2, 0, w * 0.25 * k, -0.9, 0.9); ctx.stroke(); } }
      if (c.olhos) { const ne = c.bilateral ? 2 : 4; for (let k = 0; k < ne; k++) { const ey = (k - (ne - 1) / 2) * w * 0.45; ctx.fillStyle = '#f5f1e6'; ctx.beginPath(); ctx.arc(hx - L / n * 0.35, ey, Math.max(1.2, w * 0.2), 0, 6.28); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx - L / n * 0.3, ey, Math.max(0.7, w * 0.1), 0, 6.28); ctx.fill(); } }
    }
    ctx.restore();
  }
  function retratoCriatura(cv, t, c, pico, seed) {
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    if (c.nuvem) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9d6a8'); g.addColorStop(1, '#b98d5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,250,235,0.6)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(W * (0.1 + i * 0.17), H * (0.75 + (i % 2) * 0.08), W * 0.16, 0, 6.28); ctx.fill(); } }
    else if (c.terrestre) { const g = ctx.createLinearGradient(0, 0, 0, H); const sk = esp(470, pico); g.addColorStop(0, `rgb(${60 + 90 * esp(650, pico) | 0},${80 + 90 * esp(550, pico) | 0},${110 + 120 * sk | 0})`); g.addColorStop(0.72, '#9a8a70'); g.addColorStop(0.73, '#5b4632'); g.addColorStop(1, '#3a2c20'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    else { const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d5570'); bg.addColorStop(1, '#06121e'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }
    const yb = c.forma === 'planta' || c.forma === 'fungo' ? H * (c.terrestre ? 0.48 : 0.46) : H * (c.terrestre ? 0.6 : 0.5);
    criatura(ctx, W / 2, yb, W * 0.8, t, c, pico, seed, 0);
  }
  return { cor, celula, retrato, criatura, retratoCriatura };
})();
