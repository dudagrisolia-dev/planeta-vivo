// Seed Station · versão de teste do Distrito V3.1 (terraços). Não altera o jogo: só lê o save para mostrar os prédios.
// Fonte de verdade: planta/v31/distrito-runtime.json (grafo, lotes, jardins, portões, elevadores) e projection.json.
(async () => {
  const B = 'planta/v31/', R = await fetch(B + 'distrito-runtime.json').then(r => r.json()), P = await fetch(B + 'projection.json').then(r => r.json());
  const O = P.origin, VX = [P.basis.x[0] - O[0], P.basis.x[1] - O[1]], VY = [P.basis.y[0] - O[0], P.basis.y[1] - O[1]], VZ = [P.basis.z[0] - O[0], P.basis.z[1] - O[1]];
  const px = (x, y, z = 0) => [O[0] + x * VX[0] + y * VY[0] + z * VZ[0], O[1] + x * VX[1] + y * VY[1] + z * VZ[1]];
  let J = {}; try { J = JSON.parse(localStorage.getItem('pv-jogador') || '{}'); } catch (e) { }
  const EST = JSON.parse(localStorage.getItem('pv-terracos') || '{"t":["dry","dry","dry"],"pred":"jogo"}');
  const salva = () => localStorage.setItem('pv-terracos', JSON.stringify(EST));
  // progressão: o que está aberto depende do reator (Deck 0 sempre; Deck 1 no R5; Deck 2 no R6; portões L/O/N no R8)
  const reatorJogo = Math.max(1, (J.pred || {}).reator || 1);
  if (!EST.r) EST.r = reatorJogo;
  const deckAberto = d => d === 0 || (d === 1 && EST.r >= 5) || (d === 2 && EST.r >= 6);
  const portoesLiberados = () => EST.r >= 8;

  const app = new PIXI.Application(); await app.init({ resizeTo: window, background: 0x0c1c26, antialias: true, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true });
  document.getElementById('mapa').appendChild(app.canvas);
  const mundo = new PIXI.Container(); mundo.sortableChildren = true; app.stage.addChild(mundo);
  const tex = u => PIXI.Assets.load(u);

  // ---- terreno: base seca + um overlay por andar (seco / brotos / grama), mesmo canvas e origem
  const base = new PIXI.Sprite(await tex(B + 'camadas/base-seca.webp')); base.zIndex = -1000; mundo.addChild(base);
  const OV = []; for (let d = 0; d < 3; d++) { const s = new PIXI.Sprite(); s.zIndex = -999 + d; mundo.addChild(s); OV.push(s); }
  const pintaTerreno = async () => { for (let d = 0; d < 3; d++) { const st = EST.t[d]; OV[d].visible = st !== 'dry'; if (st !== 'dry') OV[d].texture = await tex(B + `camadas/${st === 'sprouts' ? 'brotos' : 'grama'}-deck${d}.webp`); } };
  await pintaTerreno();
  const NEV = []; for (let d = 0; d < 3; d++) { const s = new PIXI.Sprite(await tex(B + `camadas/nevoa-deck${d}.webp`)); s.zIndex = 3000 + d; mundo.addChild(s); NEV.push(s); }
  const trilha = new PIXI.Graphics(); trilha.zIndex = 3100; mundo.addChild(trilha);

  // ---- lotes e jardins (contorno do footprint) e prédios construídos
  const losango = (c, w, h) => [px(c[0] - w / 2, c[1] - h / 2, c[2] / 5 * 0), px(c[0] + w / 2, c[1] - h / 2, 0), px(c[0] + w / 2, c[1] + h / 2, 0), px(c[0] - w / 2, c[1] + h / 2, 0)];
  const zc = c => px(c[0], c[1], c[2]);
  const contorno = new PIXI.Graphics(); contorno.zIndex = -900; mundo.addChild(contorno);
  const MOD_LOTE = { alojamento: 'L10', estufa: 'L07', oficina: 'L08', refeitorio: 'L05', enfermaria: 'L06', laboratorio: 'L09', escuta: 'L02', comunicacao: 'L01', hangar: 'D2-L01' };
  const MAN = await fetch(B + 'e/manifest.json').then(r => r.json()), PORLOTE = {}; for (const b of MAN.buildings) PORLOTE[b.lot] = b;
  const ARTE_MOD = { comunicacao: 'central-comunicacao', escuta: 'sala-escuta' };
  const estagio = n => MAN.levelToStage[String(Math.max(1, Math.min(10, n)))];
  const predios = new PIXI.Container(); predios.sortableChildren = true; predios.zIndex = 0; mundo.addChild(predios);
  const acima = new PIXI.Container(); acima.zIndex = 3200; mundo.addChild(acima);
  const spriteArte = async (b, arq) => { const s = new PIXI.Sprite(await tex(B + 'e/' + arq)), [w, h] = b.drawSize; s.width = w; s.height = h; s.x = b.pixel[0] - b.anchor[0] * w; s.y = b.pixel[1] - b.anchor[1] * h; s.zIndex = b.pixel[1]; return s; };
  // o que está construído e em que nível: no modo "jogo" vem do save; no modo "todos" mostra tudo o que o reator simulado libera, no nível escolhido
  const construidos = () => { const L = {};
    if (EST.pred === 'todos') { for (const b of MAN.buildings) if (b.id !== 'reator' && (!b.unlockReactor || b.unlockReactor <= EST.r)) L[b.lot] = b.unlockReactor === EST.r && EST.obras ? 'obra' : EST.nv; }
    else for (const m of J.mods || []) if (MOD_LOTE[m]) L[MOD_LOTE[m]] = ((J.pred || {})[m]) || 1;
    return L; };
  if (!EST.nv) EST.nv = 1;
  const desenhaPredios = async () => {
    predios.removeChildren(); acima.removeChildren(); contorno.clear();
    const C = construidos();
    for (const l of R.lots) {
      const hangarNaNevoa = l.id === 'D2-L01' && !deckAberto(2) && EST.r >= 4;
      if (!deckAberto(l.deck) && !hangarNaNevoa) continue;
      const b = PORLOTE[l.id], n = C[l.id];
      if (b && n) { const arq = n === 'obra' ? `obra-${b.id}.webp` : b.stages[estagio(n)].file; (hangarNaNevoa ? acima : predios).addChild(await spriteArte(b, arq)); }
      else contorno.poly(losangoLote(l)).fill({ color: l.id.includes('X') ? 0x6b5a44 : 0xd9a441, alpha: .12 }).stroke({ width: 1.2, color: l.id.includes('X') ? 0x8a7a64 : 0xd9a441, alpha: .7 });
    }
    for (const g of R.gardens) if (deckAberto(g.deck)) contorno.poly(losangoLote(g)).fill({ color: 0x3fb7a3, alpha: .10 }).stroke({ width: 1, color: 0x8ee0b5, alpha: .6 });
    const rb = PORLOTE.reator || MAN.buildings.find(x => x.id === 'reator'); predios.addChild(await spriteArte(rb, rb.stages[estagio(EST.pred === 'todos' ? EST.r : ((J.pred || {}).reator || 1))].file));
    if (EST.camp) { const X = MAN.extras.arrivalCamp, s = new PIXI.Sprite(await tex(B + 'e/' + X.file)), [x, y] = zc(CAMP); s.anchor.set(X.anchor[0], X.anchor[1]); s.width = s.height = 130; s.x = x; s.y = y; s.zIndex = y; (deckAberto(2) ? predios : acima).addChild(s); }
  };
  const CAMP = [-24, 188, 10];   // vestíbulo do Deck 2, ao lado da chegada, fora da rota principal
  function losangoLote(l) { const c = l.center, [w, h] = Array.isArray(l.footprint) ? l.footprint : [l.footprint.w, l.footprint.h], z = c[2] || 0, a = px(c[0] - w / 2, c[1] - h / 2, z), b = px(c[0] + w / 2, c[1] - h / 2, z), cc = px(c[0] + w / 2, c[1] + h / 2, z), d = px(c[0] - w / 2, c[1] + h / 2, z); return [...a, ...b, ...cc, ...d]; }
  await desenhaPredios();

  // ---- grafo: arestas (caminhos, rampas, escadas) + elevadores (entre os nós vizinhos de cada parada)
  const N = R.nodes, ADJ = {}, lig = (a, b, pts, kind, cost) => { (ADJ[a] = ADJ[a] || []).push({ b, pts, kind, cost }); (ADJ[b] = ADJ[b] || []).push({ b: a, pts: pts.slice().reverse(), kind, cost }); };
  for (const e of R.edges) lig(e.a, e.b, e.points, e.kind, e.length || 10);
  let elevOn = true;
  for (const E of R.elevators) for (let i = 0; i < E.stops.length - 1; i++) { const s1 = E.stops[i], s2 = E.stops[i + 1]; lig(s1.near, s2.near, [N[s1.near].position, s1.position, s2.position, N[s2.near].position], 'elev', 8); }
  const rota = (de, ate) => { const dist = { [de]: 0 }, prev = {}, fila = [[0, de]], vis = new Set();
    while (fila.length) { fila.sort((a, b) => a[0] - b[0]); const [d, u] = fila.shift(); if (vis.has(u)) continue; vis.add(u); if (u === ate) break;
      for (const e of ADJ[u] || []) { if (e.kind === 'elev' && !elevOn) continue; if (!aberto(e.b)) continue; const nd = d + e.cost; if (nd < (dist[e.b] ?? 1e9)) { dist[e.b] = nd; prev[e.b] = [u, e]; fila.push([nd, e.b]); } } }
    if (!(ate in dist)) return null; const cam = []; let x = ate; while (x !== de) { const [u, e] = prev[x]; cam.unshift(e); x = u; } return cam; };

  // corredor sempre aberto: da chegada (portão S) até o Deck 0; no Reator 4 com hangar, também até o hangar
  let CORR = new Set();
  const aberto = k => deckAberto(N[k].deck) || CORR.has(k);
  const calcCorredor = () => { CORR = new Set(); const tudo = k => true, r0 = rotaLivre('gate-S', 'd0-lot-L10'); if (r0) r0.forEach(k => CORR.add(k));
    if (EST.r >= 4 && (EST.pred === 'todos' || (J.mods || []).includes('hangar') || EST.r >= 4)) { const r1 = rotaLivre('gate-S', 'd2-lot-D2-L01'); if (r1) r1.forEach(k => CORR.add(k)); } };
  function rotaLivre(de, ate) { const dist = { [de]: 0 }, prev = {}, fila = [[0, de]], vis = new Set();
    while (fila.length) { fila.sort((a, b) => a[0] - b[0]); const [d, u] = fila.shift(); if (vis.has(u)) continue; vis.add(u); if (u === ate) break;
      for (const e of ADJ[u] || []) { if (e.kind === 'elev') continue; const nd = d + e.cost; if (nd < (dist[e.b] ?? 1e9)) { dist[e.b] = nd; prev[e.b] = u; fila.push([nd, e.b]); } } }
    if (!(ate in dist)) return null; const L = [ate]; let x = ate; while (x !== de) { x = prev[x]; L.push(x); } return L; }
  const pintaNevoa = () => { for (let d = 0; d < 3; d++) NEV[d].visible = !deckAberto(d); trilha.clear();
    for (const k of CORR) { if (deckAberto(N[k].deck)) continue; for (const e of ADJ[k] || []) if (CORR.has(e.b) && k < e.b) { const ps = e.pts.map(p => zc(p)); trilha.moveTo(...ps[0]); for (const p of ps.slice(1)) trilha.lineTo(...p); } }
    trilha.stroke({ width: 9, color: 0xc9a66b, alpha: .95 }); };
  calcCorredor(); pintaNevoa();

  // ---- elevadores: torres de vidro entre as paradas
  const torres = new PIXI.Graphics(); torres.zIndex = 5; mundo.addChild(torres);
  const cabines = R.elevators.map(E => { const g = new PIXI.Graphics(); g.roundRect(-5, -9, 10, 12, 2).fill(0xffe9a8).stroke({ width: 1, color: 0x8a5a1c }); g.zIndex = 6; mundo.addChild(g); return { E, g, k: 0, alvo: 0 }; });
  const pintaTorres = () => { torres.clear(); for (const E of R.elevators) { const ps = E.stops.map(s => zc(s.position)); const x = ps[0][0], y0 = Math.max(...ps.map(p => p[1])), y1 = Math.min(...ps.map(p => p[1])) - 18; torres.rect(x - 6, y1, 12, y0 - y1).fill({ color: elevOn ? 0x7fe0d2 : 0x556066, alpha: .35 }).stroke({ width: 1.2, color: 0xc99a55 }); for (const p of ps) torres.circle(p[0], p[1], 3).fill(0xd9a441); } };
  pintaTorres();

  // ---- portões: S (chegada) ativo; L/O/N controlados, começam fechados
  let portAbertos = false; const portas = new PIXI.Graphics(); portas.zIndex = 4000; mundo.addChild(portas);
  const pintaPortoes = () => { portas.clear(); for (const g of R.gates) { const [x, y] = P.gates[g.id] || zc(g.center), on = g.role === 'arrival' || portAbertos; portas.circle(x, y - 14, 6).fill({ color: on ? 0x8ee0b5 : 0xf2b36c }).stroke({ width: 2, color: 0x0c2230 }); portas.circle(x, y - 14, 11).stroke({ width: 2, color: on ? 0x8ee0b5 : 0xf2b36c, alpha: .5 }); } };
  pintaPortoes();

  // ---- moradores: saem pelo portão S e andam entre portas, jardins e praças usando rampas, escadas e elevadores
  const ATL = ['agrm', 'agrf', 'engm', 'engf', 'medm', 'medf', 'f1', 'f2', 'p2'], T = {};
  for (const a of ATL) T[a] = await tex(`planta/v3/px/npc/${a}-walk.webp`);
  const Q = {}, quadro = (a, c, l) => Q[a + c + '_' + l] || (Q[a + c + '_' + l] = new PIXI.Texture({ source: T[a].source, frame: new PIXI.Rectangle(c * 96, l * 120, 96, 120) }));
  const destinos = Object.keys(N).filter(k => ['door', 'garden_entry', 'plaza'].includes(N[k].role) || (N[k].role === 'gate' && k === 'gate-S'));
  const gente = [], ESC = 0.22;
  let stats = { viagens: 0, semRota: 0, elev: 0, rampa: 0, escada: 0 };
  const novoMorador = ini => { const a = ATL[Math.floor(Math.random() * ATL.length)], s = new PIXI.Sprite(quadro(a, 0, 0)); s.anchor.set(.5, .84); s.scale.set(ESC); mundo.addChild(s);
    const m = { a, s, no: ini || 'gate-S', cam: [], pts: [], fa: Math.random() * 8, esp: Math.random() * 2, d: 0 }; gente.push(m); posiciona(m, N[m.no].position); return m; };
  const posiciona = (m, p) => { const [x, y] = zc(p); m.s.x = x; m.s.y = y; m.s.zIndex = y + 1; };
  const escolhe = m => { for (let t = 0; t < 6; t++) { let alvo = destinos[Math.floor(Math.random() * destinos.length)]; if (!portAbertos && N[alvo].role === 'gate' && alvo !== 'gate-S') continue; if (!aberto(alvo)) continue; const c = rota(m.no, alvo); if (c && c.length) { m.cam = c; m.alvo = alvo; return; } } stats.semRota++; };
  const passo = dt => {
    for (const m of gente) {
      if (m.esp > 0) { m.esp -= dt; continue; }
      if (!m.pts.length) { if (!m.cam.length) { if (m.alvo) { stats.viagens++; m.no = m.alvo; m.alvo = null; m.esp = 1 + Math.random() * 4; continue; } escolhe(m); if (!m.cam.length) { m.esp = 2; continue; } }
        const e = m.cam.shift(); m.kind = e.kind; if (e.kind === 'elev') stats.elev++; if (e.kind === 'ramp') stats.rampa++; if (e.kind === 'stairs') stats.escada++; m.pts = e.pts.slice(1); m.cur = m.cur || N[m.no].position; m.noDest = e.b; }
      const alvo = m.pts[0], cur = m.cur, vel = (m.kind === 'elev' ? 6 : m.kind === 'stairs' ? 1.8 : 2.6) * dt, dx = alvo[0] - cur[0], dy = alvo[1] - cur[1], dz = alvo[2] - cur[2], L = Math.hypot(dx, dy, dz);
      if (L <= vel) { m.cur = alvo.slice(); m.pts.shift(); if (!m.pts.length) m.no = m.noDest; }
      else { m.cur = [cur[0] + dx / L * vel, cur[1] + dy / L * vel, cur[2] + dz / L * vel]; const [a1, b1] = zc(cur), [a2, b2] = zc(m.cur); m.d = (a2 - a1) >= 0 ? ((b2 - b1) >= 0 ? 0 : 1) : ((b2 - b1) < 0 ? 2 : 3); m.fa += dt * 9; }
      posiciona(m, m.cur); m.s.texture = quadro(m.a, m.kind === 'elev' ? 0 : Math.floor(m.fa) % 8, m.d); m.s.alpha = m.kind === 'elev' ? .55 : 1;
    }
    document.getElementById('stat').textContent = `${gente.length} moradores · ${stats.viagens} viagens concluídas · rampas ${stats.rampa} · escadas ${stats.escada} · elevador ${stats.elev} · sem rota ${stats.semRota}`;
  };
  for (let i = 0; i < 12; i++) { const ab = destinos.filter(aberto), m = novoMorador(i < 4 ? 'gate-S' : ab[Math.floor(Math.random() * ab.length)]); m.esp = i * .4; }
  app.ticker.add(t => passo(Math.min(.05, t.deltaMS / 1000)));

  // ---- câmera: arrastar, pinça e roda; começa no Deck 0
  let Z = Math.max(.35, Math.min(window.innerWidth / 900, 1.4)), cx = 0, cy = 0; const W = () => window.innerWidth, H = () => window.innerHeight;
  const centra = (x, y) => { cx = W() / 2 - x * Z; cy = H() / 2 - y * Z; aplica(); };
  const aplica = () => { Z = Math.max(.18, Math.min(3, Z)); mundo.scale.set(Z); mundo.x = cx; mundo.y = cy; };
  centra(...P.reactor);
  const ptr = new Map(); let pinca = null, arr = null, moveu = 0;
  app.canvas.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moveu = 0; if (ptr.size === 1) arr = [e.clientX, e.clientY, cx, cy]; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinca = [Math.hypot(a[0] - b[0], a[1] - b[1]), Z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, cx, cy]; } });
  app.canvas.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2 && pinca) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), nz = Math.max(.18, Math.min(3, pinca[1] * d / pinca[0])), wx = (pinca[2] - pinca[4]) / pinca[1], wy = (pinca[3] - pinca[5]) / pinca[1]; Z = nz; cx = pinca[2] - wx * Z; cy = pinca[3] - wy * Z; aplica(); moveu = 99; }
    else if (arr) { cx = arr[2] + e.clientX - arr[0]; cy = arr[3] + e.clientY - arr[1]; moveu += Math.abs(e.movementX) + Math.abs(e.movementY); aplica(); } });
  const solta = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinca = null; if (!ptr.size) { if (moveu < 8 && arr) toque(e.clientX, e.clientY); arr = null; } };
  app.canvas.addEventListener('pointerup', solta); app.canvas.addEventListener('pointercancel', solta);
  app.canvas.addEventListener('wheel', e => { e.preventDefault(); const f = e.deltaY < 0 ? 1.12 : 1 / 1.12, wx = (e.clientX - cx) / Z, wy = (e.clientY - cy) / Z; Z *= f; aplica(); cx = e.clientX - wx * Z; cy = e.clientY - wy * Z; aplica(); }, { passive: false });

  // ---- toque: lote ou jardim mais próximo
  const info = document.getElementById('info');
  const toque = (sx, sy) => { const wx = (sx - cx) / Z, wy = (sy - cy) / Z; let best = null, bd = 30;
    for (const l of R.lots.concat(R.gardens)) { const [x, y] = zc(l.center), d = Math.hypot(x - wx, y - wy); if (d < bd) { bd = d; best = l; } }
    if (!best) { info.style.display = 'none'; return; }
    if (!deckAberto(best.deck)) { info.innerHTML = `🌫️ Deck ${best.deck} ainda na névoa · abre com o Reator ${best.deck === 1 ? 5 : 6}`; info.style.display = 'block'; clearTimeout(info.tm); info.tm = setTimeout(() => info.style.display = 'none', 3000); return; }
    const C = construidos(), pb = PORLOTE[best.id], feito = C[best.id];
    info.innerHTML = `<b>${pb ? pb.nome : best.building || (best.recommendedUse ? 'Jardim (' + best.recommendedUse + ')' : 'Jardim')}</b> · ${best.id} · Deck ${best.deck}<br>${feito === 'obra' ? '🔨 em obra' : feito ? `✅ nível ${feito} (${estagio(feito)})` : pb && pb.unlockReactor ? `🔒 libera no Reator ${pb.unlockReactor}` : best.id.includes('X') ? 'reserva futura' : 'Lote vazio'}`;
    info.style.display = 'block'; clearTimeout(info.tm); info.tm = setTimeout(() => info.style.display = 'none', 3500);
    const c = rota('gate-S', best.door || best.entry); if (!c) info.innerHTML += '<br>⚠️ sem rota a pé desde a chegada';
  };

  // ---- painel de teste
  const ter = document.getElementById('ter'), NOMES = { dry: 'seco', sprouts: 'brotos', grass: 'grama' };
  const pintaBotoes = () => { ter.innerHTML = [0, 1, 2].map(d => `<button data-d="${d}">Deck ${d}: ${NOMES[EST.t[d]]}</button>`).join(''); ter.querySelectorAll('button').forEach(b => b.onclick = async () => { const d = +b.dataset.d, ord = ['dry', 'sprouts', 'grass']; EST.t[d] = ord[(ord.indexOf(EST.t[d]) + 1) % 3]; salva(); await pintaTerreno(); pintaBotoes(); }); };
  pintaBotoes();
  document.getElementById('bt-npc').onclick = () => { for (let i = 0; i < 10; i++) novoMorador('gate-S').esp = i * .5; };
  const be = document.getElementById('bt-elev'); be.onclick = () => { elevOn = !elevOn; be.classList.toggle('on', elevOn); be.textContent = elevOn ? 'Elevadores ligados' : 'Elevadores desligados'; pintaTorres(); };
  const bp = document.getElementById('bt-port'); bp.onclick = () => { if (!portoesLiberados() && !portAbertos) { info.innerHTML = '🔒 Os portões L/O/N abrem com o Reator 8 (área externa).'; info.style.display = 'block'; clearTimeout(info.tm); info.tm = setTimeout(() => info.style.display = 'none', 3000); return; } portAbertos = !portAbertos; bp.classList.toggle('on', portAbertos); bp.textContent = portAbertos ? 'Portões L/O/N abertos' : 'Abrir portões L/O/N'; pintaPortoes(); if (portAbertos) destinos.push('gate-L', 'gate-O', 'gate-N'); };
  const bd = document.getElementById('bt-pred'); const pb = () => bd.textContent = EST.pred === 'todos' ? 'Prédios: todos (demonstração)' : 'Prédios: do meu jogo'; pb();
  bd.onclick = async () => { EST.pred = EST.pred === 'todos' ? 'jogo' : 'todos'; salva(); pb(); await desenhaPredios(); };
  const br = document.getElementById('bt-reator'); const pr = () => br.textContent = `Reator ${EST.r}${EST.r === reatorJogo ? ' (o seu)' : ''} ▸`; pr();
  br.onclick = async () => { EST.r = EST.r % 10 + 1; salva(); pr(); calcCorredor(); pintaNevoa(); await desenhaPredios();
    if (!portoesLiberados() && portAbertos) bp.onclick();
    for (const m of gente) if (!aberto(m.no) || (m.alvo && !aberto(m.alvo))) { m.cam = []; m.pts = []; m.alvo = null; m.no = 'gate-S'; m.cur = N['gate-S'].position; posiciona(m, m.cur); m.esp = Math.random() * 3; } };
  const bn = document.getElementById('bt-nv'), pn = () => { bn.textContent = `Nível dos prédios: ${EST.nv} (${estagio(EST.nv)}) ▸`; bn.style.display = EST.pred === 'todos' ? '' : 'none'; }; pn();
  bn.onclick = async () => { EST.nv = EST.nv % 10 + 1; salva(); pn(); await desenhaPredios(); };
  const bo = document.getElementById('bt-obra'), po = () => { bo.textContent = EST.obras ? 'Recém-liberados: em obra' : 'Recém-liberados: prontos'; bo.style.display = EST.pred === 'todos' ? '' : 'none'; }; po();
  bo.onclick = async () => { EST.obras = !EST.obras; salva(); po(); await desenhaPredios(); };
  const bc = document.getElementById('bt-camp'), pc = () => { bc.textContent = EST.camp ? 'Acampamento: montado' : 'Acampamento: não'; bc.classList.toggle('on', !!EST.camp); }; pc();
  bc.onclick = async () => { EST.camp = !EST.camp; salva(); pc(); await desenhaPredios(); };
  const pbOrig = bd.onclick; bd.onclick = async () => { await pbOrig(); pn(); po(); };
  window.__t = { R, P, gente, rota, stats, cam: (z, x, y) => { Z = z; centra(x, y); } };
})();
