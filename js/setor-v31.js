// Seed Station · mapa do distrito em terraços (Distrito V3.1 + prédios E1–E4 do GPT).
// Substitui o PVSetorPx com a MESMA interface (ctl), para o jogo funcionar sem mudanças. Usado pelo endereço novo (play2.html).
(function () {
  const RAIZ = new URL('./', location.href).href, B = RAIZ + 'planta/v31/';
  const MOD_LOTE = { alojamento: 'L10', estufa: 'L07', oficina: 'L08', refeitorio: 'L05', enfermaria: 'L06', laboratorio: 'L09', escuta: 'L02', comunicacao: 'L01', hangar: 'D2-L01' };
  const LOTE_MOD = Object.fromEntries(Object.entries(MOD_LOTE).map(([m, l]) => [l, m]));
  const GATE_JOGO = { A: 'gate-O', B: 'gate-O' };   // o portão da capivara (zona externa) no mapa novo

  function cria(el, op = {}) {
    const fila = []; let C = null, morto = false;
    const chama = (k, ...a) => { if (C) return C[k] ? C[k](...a) : undefined; fila.push([k, a]); };
    const nomes = ['consertar', 'religar', 'focar', 'badge', 'semCasa', 'intrusa', 'portao', 'caixas', 'npcMis', 'npcMisFim', 'evMis', 'caixaPega', 'coleta', 'gravidade', 'visual', 'bloqueio', 'prosp', 'escola', 'estufa', 'clima', 'herois', 'jardins', 'flash', 'agro', 'nevoa', 'aloj', 'mob', 'zoomEm', 'balao', 'deck', 'alvoDeck', 'abreElevador', 'jardimPos'];
    const ctl = { temDecks: false, get deckAt() { return 0; }, deckDe: () => 0, naTela: id => (C ? C.naTela(id) : null), get ligado() { return C ? C.ligado : !!op.ligado; },
      dispose() { morto = true; if (C) C.dispose(); else el.innerHTML = ''; } };
    for (const k of nomes) ctl[k] = (...a) => chama(k, ...a);
    monta(el, op, () => morto).then(c => { if (!c) return; if (morto) { c.dispose(); return; } C = c; for (const [k, a] of fila) if (C[k]) C[k](...a); fila.length = 0; }).catch(e => console.error('setor-v31', e));
    return ctl;
  }

  async function monta(el, op, morto) {
    const raiz = document.createElement('div'); raiz.className = 'spx'; raiz.style.cssText = 'position:absolute;inset:0;touch-action:none;overflow:hidden;background:#0c1c26'; el.appendChild(raiz);
    const aviso = document.createElement('div'); aviso.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;z-index:2;transition:opacity .5s;background:radial-gradient(120% 80% at 50% 30%,#17324d 0%,#0c1a2b 60%,#060d17 100%)';
    aviso.innerHTML = `<img src="${RAIZ}img/seed-station-logo.webp" alt="" style="width:min(62%,300px)"><span style="font:400 15px 'Lilita One',system-ui;color:#fff4dc">Preparando o seu distrito…</span>`; raiz.appendChild(aviso);
    const [R, P, MAN] = await Promise.all(['distrito-runtime.json', 'projection.json', 'e/manifest.json'].map(f => fetch(B + f).then(r => r.json())));
    if (morto()) return null;
    const O = P.origin, VX = [P.basis.x[0] - O[0], P.basis.x[1] - O[1]], VY = [P.basis.y[0] - O[0], P.basis.y[1] - O[1]], VZ = [P.basis.z[0] - O[0], P.basis.z[1] - O[1]];
    const zc = p => [O[0] + p[0] * VX[0] + p[1] * VY[0] + (p[2] || 0) * VZ[0], O[1] + p[0] * VX[1] + p[1] * VY[1] + (p[2] || 0) * VZ[1]];
    const PORLOTE = {}; for (const b of MAN.buildings) PORLOTE[b.lot] = b; const ARTE = {}; for (const b of MAN.buildings) ARTE[b.id] = b;
    const ARTE_MOD = { comunicacao: 'central-comunicacao', escuta: 'sala-escuta' };
    const arteDe = id => id === 'reator' ? ARTE.reator : PORLOTE[MOD_LOTE[id]] || ARTE[ARTE_MOD[id] || id];
    const estagio = n => MAN.levelToStage[String(Math.max(1, Math.min(10, n || 1)))];
    const LOT = {}; for (const l of R.lots) LOT[l.id] = l; const N = R.nodes;

    const app = new PIXI.Application(); await app.init({ resizeTo: raiz, background: 0x10232b, antialias: false, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, powerPreference: 'low-power' });
    if (morto()) { app.destroy(true); return null; }
    raiz.appendChild(app.canvas); Object.assign(app.canvas.style, { position: 'absolute', left: '0', top: '0', touchAction: 'none' });
    const mundo = new PIXI.Container(); mundo.sortableChildren = true; app.stage.addChild(mundo);
    const ui = new PIXI.Container(); ui.zIndex = 5000; ui.sortableChildren = true; mundo.addChild(ui);
    const tex = u => PIXI.Assets.load(u);
    const texto = (t, s = 14, cor = '#ffffff') => new PIXI.Text({ text: t, style: { fontFamily: 'Nunito, system-ui', fontSize: s, fontWeight: '800', fill: cor } });

    // ---- estado vindo do jogo
    const modsOn = new Set(op.modulos || []), lvls = {}; let ligado = !!op.ligado, bloq = op.bloqueio || {};
    let reatorNv = 1; const deckAberto = d => d === 0 || (d === 1 && reatorNv >= 5) || (d === 2 && reatorNv >= 6);

    // ---- terreno: base + grama por andar (cresce com o distrito: seco → brotos → grama)
    // fundo: o interior do domo além do distrito (vidro, luz difusa e a mata da zona externa ao longe), para o distrito não parecer flutuando
    { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'), gr = g.createRadialGradient(256, 256, 60, 256, 256, 256);
      gr.addColorStop(0, '#5f8a62'); gr.addColorStop(.42, '#3f6b4c'); gr.addColorStop(.62, '#2b5240'); gr.addColorStop(.8, '#1d3a3a'); gr.addColorStop(1, '#10232b'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { const a = Math.random() * 6.283, r = 150 + Math.random() * 100; g.fillStyle = `rgba(${30 + Math.random() * 40 | 0},${70 + Math.random() * 60 | 0},${40 + Math.random() * 30 | 0},.5)`; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r * .93, 2 + Math.random() * 5, 0, 7); g.fill(); }
      const fd = new PIXI.Sprite(PIXI.Texture.from(cv)); fd.anchor.set(.5); const [mx, my] = zc([0, 0, 0]); fd.x = mx; fd.y = my + 40; fd.width = 5200; fd.height = 4700; fd.zIndex = -2000; mundo.addChild(fd);
    }
    // ---- áreas da reserva (fora do distrito): cada portão leva só à sua área, no mesmo chão da estação; de lá se vê um pedaço da cidade e o portão
    // desenho da Duda: dois portões nas laterais; um leva à lagoa e à recuperação ambiental, o outro ao viveiro e à área produtiva
    // um portão para cada área (Duda): Oeste → Lagoa · Norte → Viveiro · Leste → Agrofloresta produtiva · Sul → Recuperação ambiental
    const PORTAO_RES = { 'gate-O': { nome: 'Lagoa', ic: '💧', zonas: ['A'] }, 'gate-N': { nome: 'Viveiro', ic: '🌱', zonas: ['B'] }, 'gate-L': { nome: 'Agrofloresta', ic: '🍌', zonas: ['C'] }, 'gate-S': { nome: 'Recuperação', ic: '🌿', zonas: ['D'] } };
    const AGZ = { A: { g: 'gate-O', arq: 'setor-A-natural-refino', nome: 'Lagoa' }, B: { g: 'gate-N', arq: 'setor-B-refino', nome: 'Viveiro' }, C: { g: 'gate-L', arq: 'setor-C-refino', nome: 'Agrofloresta produtiva' }, D: { g: 'gate-S', arq: 'setor-D-refino', nome: 'Recuperação ambiental' } }, agroSp = {};
    for (const k in AGZ) { const p = N[AGZ[k].g].position, r = Math.hypot(p[0], p[1]), f = (r + 120) / r, c = zc([p[0] * f, p[1] * f, 10]); AGZ[k].x = c[0]; AGZ[k].y = c[1]; AGZ[k].gx = zc(p)[0]; AGZ[k].gy = zc(p)[1]; }
    let zonaTrava = {};   // zonas ainda travadas pela história (o jogo manda pelo ctl.nevoa)
    let agroEst = { A: 0, B: 0, C: 0, D: 0 }; const leAgro = v => { const o = { A: 0, B: 0, C: 0, D: 0 }; String(v || '').replace(/([ABCD])(\d)/g, (_, k, n) => { o[k] = +n; }); return o; };
    agroEst = leAgro(op.agro);
    let foraPronta = null, naReserva = null, ZTX = null;
    const montaFora = async () => { ZTX = { A: {}, B: {} }; for (const [k, n] of [['A', 'lagoa'], ['B', 'viveiro']]) for (const e of [1, 2, 3]) ZTX[k][e] = await tex(RAIZ + `planta/v3/px/v3z/${n}-estagio-${e}.webp`);
      const [mx, my] = zc([0, 0, 0]), fl = new PIXI.Sprite(await tex(RAIZ + 'planta/v3/px/v2/bioma-fundo.webp')); fl.anchor.set(.5); fl.x = mx; fl.y = my + 30; fl.width = 4300; fl.height = 3220; fl.zIndex = -1999; mundo.addChild(fl);
      for (const k in AGZ) { const Z0 = AGZ[k], sp = new PIXI.Sprite(await tex(RAIZ + `planta/v3/px/v2/${Z0.arq}.webp`)); sp.anchor.set(.5, .53); sp.x = Z0.x; sp.y = Z0.y; sp.width = sp.height = 700; sp.zIndex = -990 + Z0.y / 10000; mundo.addChild(sp); agroSp[k] = sp; Z0.base = sp.texture; }
      pintaAgro(); };
    const pintaAgro = () => { if (!ZTX) return; for (const k in agroSp) { const sp = agroSp[k], e = agroEst[k] || 0, tz = ZTX[k] && ZTX[k][e]; sp.texture = tz || AGZ[k].base; sp.width = sp.height = 700; sp.alpha = e ? 1 : .75; sp.tint = e ? 0xffffff : 0xcab894; } };
    const cortina = async fn => { const c = document.createElement('div'); c.style.cssText = 'position:absolute;inset:0;background:#0c1c26;opacity:0;transition:opacity .35s;z-index:3;pointer-events:none'; raiz.appendChild(c); void c.offsetWidth; c.style.opacity = 1; await new Promise(r => setTimeout(r, 380)); await fn(); c.style.opacity = 0; setTimeout(() => c.remove(), 400); };
    let btVolta = null;
    const entraReserva = g => cortina(async () => { if (!foraPronta) foraPronta = montaFora(); await foraPronta; naReserva = g; const zs = PORTAO_RES[g].zonas.map(k => AGZ[k]), G = zs[0];
      const xs = [G.gx, ...zs.map(z => z.x)], ys = [G.gy, ...zs.map(z => z.y)], x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      Z = Math.max(.42, Math.min(1, (W() - 10) / (x1 - x0 + 380), (H() - 300) / (y1 - y0 + 380))); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 40, hw = Math.max((x1 - x0) / 2 + 300, W() / Z / 2 + 40), hh = Math.max((y1 - y0) / 2 + 300, H() / Z / 2 + 60); LIM_AT = [mx - hw, my - hh, mx + hw, my + hh]; focaPx(mx, my);
      for (const a in agroSp) agroSp[a].visible = PORTAO_RES[g].zonas.includes(a);
      if (!btVolta) { btVolta = document.createElement('button'); btVolta.textContent = '⬅ Voltar ao distrito'; btVolta.style.cssText = "position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:2;background:#fffaf0;color:#24503a;border:2px solid #d9a441;border-radius:22px;padding:10px 20px;font:800 16px Nunito,system-ui;box-shadow:0 3px 0 #b8965c,0 6px 14px rgba(0,0,0,.3)"; btVolta.onclick = () => saiReserva(); raiz.appendChild(btVolta); }
      btVolta.style.display = ''; });
    const saiReserva = () => cortina(async () => { const g = naReserva; naReserva = null; LIM = LIMDIST(); LIM_AT = LIM; if (btVolta) btVolta.style.display = 'none'; Z = .9; if (g) focaPx(...zc(N[g].position)); });
    const base = new PIXI.Sprite(await tex(B + 'camadas/base-seca.webp')); base.zIndex = -1000; mundo.addChild(base);
    const OV = []; for (let d = 0; d < 3; d++) { const s = new PIXI.Sprite(); s.zIndex = -999 + d; s.visible = false; mundo.addChild(s); OV.push(s); }
    const estTerreno = d => { if (!deckAberto(d)) return 'dry'; const n = modsOn.size + (reatorNv - 1) * 2 - d * 6; return n >= 8 ? 'grass' : n >= 3 ? 'sprouts' : 'dry'; };
    const pintaTerreno = async () => { hdUlt = ''; for (let d = 0; d < 3; d++) { const st = estTerreno(d); OV[d].visible = st !== 'dry'; if (st !== 'dry') OV[d].texture = await tex(B + `camadas/${st === 'sprouts' ? 'brotos' : 'grama'}-deck${d}.webp`); } };
    // ---- chão em alta resolução (3×, em blocos de 3 × 3): só os blocos visíveis, e só com zoom; os outros são descarregados para poupar memória
    const HDB = await fetch(B + 'hd/blocos.json').then(r => r.json()).catch(() => []), HDC = {}, hdCont = new PIXI.Container(); hdCont.zIndex = -996; hdCont.sortableChildren = true; mundo.addChild(hdCont);
    let hdUlt = '', hdOcup = false;
    const atualizaHD = async () => { if (hdOcup || !HDB.length) return; const quer = new Set();
      if (Z >= .8) { const x0 = -cx / Z, y0 = -cy / Z, x1 = x0 + W() / Z, y1 = y0 + H() / Z, camada = {}; for (let d = 0; d < 3; d++) { const st = estTerreno(d); if (st !== 'dry') camada[`${st === 'sprouts' ? 'brotos' : 'grama'}-deck${d}`] = d; }
        for (const t of HDB) { if (t.displayX > x1 || t.displayX + t.displayWidth < x0 || t.displayY > y1 || t.displayY + t.displayHeight < y0) continue; if (t.layer === 'base-seca' || t.layer in camada) quer.add(t.name); } }
      const chave = [...quer].sort().join(); if (chave === hdUlt) return; hdUlt = chave; hdOcup = true;
      try { for (const n in HDC) if (!quer.has(n)) { const sp = HDC[n]; delete HDC[n]; sp.destroy(); PIXI.Assets.unload(B + 'hd/' + n).catch(() => { }); }
        for (const n of quer) if (!HDC[n]) { const t = HDB.find(q => q.name === n), tx = await tex(B + 'hd/' + n); if (!hdUlt.includes(n)) continue; const sp = new PIXI.Sprite(tx); sp.x = t.displayX; sp.y = t.displayY; sp.width = t.displayWidth; sp.height = t.displayHeight; sp.zIndex = t.layer === 'base-seca' ? 0 : 1 + (+t.layer.slice(-1)); hdCont.addChild(sp); HDC[n] = sp; } }
      catch (e) { } hdOcup = false; };
    const NEV = []; for (let d = 0; d < 3; d++) { const s = new PIXI.Sprite(await tex(B + `camadas/nevoa-meia-deck${d}.webp`)); s.width = 2200; s.height = 2040; s.zIndex = 3000 + d; mundo.addChild(s); NEV.push(s); }
    const trilha = new PIXI.Graphics(); trilha.zIndex = 3100; mundo.addChild(trilha);

    // ---- grafo (rampas, escadas, elevadores) e corredores sempre abertos
    const ADJ = {}, lig = (a, b, pts, kind, cost) => { (ADJ[a] = ADJ[a] || []).push({ b, pts, kind, cost }); (ADJ[b] = ADJ[b] || []).push({ b: a, pts: pts.slice().reverse(), kind, cost }); };
    for (const e of R.edges) lig(e.a, e.b, e.points, e.kind, e.length || 10);
    // elevadores desligados (decisão da Duda): os moradores sobem pelas rampas e escadas
    let CORR = new Set(); const aberto = k => N[k] && (deckAberto(N[k].deck) || CORR.has(k));
    const rotaNos = (de, ate) => { const dist = { [de]: 0 }, prev = {}, fila = [[0, de]], vis = new Set();
      while (fila.length) { fila.sort((a, b) => a[0] - b[0]); const [d, u] = fila.shift(); if (vis.has(u)) continue; vis.add(u); if (u === ate) break; for (const e of ADJ[u] || []) { if (e.kind === 'elev') continue; const nd = d + e.cost; if (nd < (dist[e.b] ?? 1e9)) { dist[e.b] = nd; prev[e.b] = u; fila.push([nd, e.b]); } } }
      if (!(ate in dist)) return null; const L = [ate]; let x = ate; while (x !== de) { x = prev[x]; L.push(x); } return L.reverse(); };
    const rota = (de, ate, livre) => { const dist = { [de]: 0 }, prev = {}, fila = [[0, de]], vis = new Set();
      while (fila.length) { fila.sort((a, b) => a[0] - b[0]); const [d, u] = fila.shift(); if (vis.has(u)) continue; vis.add(u); if (u === ate) break;
        for (const e of ADJ[u] || []) { if (!livre && !aberto(e.b)) continue; const nd = d + e.cost; if (nd < (dist[e.b] ?? 1e9)) { dist[e.b] = nd; prev[e.b] = [u, e]; fila.push([nd, e.b]); } } }
      if (!(ate in dist)) return null; const cam = []; let x = ate; while (x !== de) { const [u, e] = prev[x]; cam.unshift(e); x = u; } return cam; };
    let capiCorr = false;
    const calcCorredor = () => { CORR = new Set(); const add = (a, b) => { const r = rotaNos(a, b); if (r) r.forEach(k => CORR.add(k)); };
      add('gate-S', 'd0-lot-L10'); add('d0-lot-L10', 'gate-L'); add('d0-lot-L10', 'gate-O'); if (reatorNv >= 4 || modsOn.has('hangar')) add('gate-S', 'd2-lot-D2-L01'); if (capiCorr) add('gate-O', 'd0-lot-L07'); };
    const pintaNevoa = () => { for (let d = 0; d < 3; d++) NEV[d].visible = !deckAberto(d); trilha.clear();
      for (const k of CORR) { if (deckAberto(N[k].deck)) continue; for (const e of ADJ[k] || []) if (e.kind !== 'elev' && CORR.has(e.b) && k < e.b) { const ps = e.pts.map(zc); trilha.moveTo(...ps[0]); for (const p of ps.slice(1)) trilha.lineTo(...p); } }
      trilha.clear(); };

    // ---- prédios
    const predios = new PIXI.Container(); predios.sortableChildren = true; predios.zIndex = 0; mundo.addChild(predios);
    const acima = new PIXI.Container(); acima.sortableChildren = true; acima.zIndex = 3200; mundo.addChild(acima);
    const lotes = new PIXI.Graphics(); lotes.zIndex = -900; mundo.addChild(lotes);
    const BLD = {}, obrasAnim = {};
    const losango = l => { const c = l.center, [w, h] = l.footprint, z = c[2] || 0; return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].flatMap(([a, b]) => zc([c[0] + a, c[1] + b, z])); };
    const spriteArte = async (b, arq) => { const s = new PIXI.Sprite(await tex(B + 'e/' + arq)), [w, h] = b.drawSize; s.width = w; s.height = h; s.x = b.pixel[0] - b.anchor[0] * w; s.y = b.pixel[1] - b.anchor[1] * h; s.zIndex = b.pixel[1]; return s; };
    const pinta = async () => {
      calcCorredor(); pintaNevoa(); await pintaTerreno();
      lotes.clear();
      for (const l of R.lots) { const mod = LOTE_MOD[l.id]; if (!deckAberto(l.deck) && !(l.id === 'D2-L01' && CORR.has('d2-lot-D2-L01'))) continue;
        if (mod && (modsOn.has(mod) || obrasAnim[mod])) continue;
        const trava = mod && bloq[mod], cor = l.id.includes('X') ? 0x8a7a64 : trava ? 0x9aa3a8 : mod ? 0xffd34a : 0xd9a441;
        lotes.poly(losango(l)).fill({ color: cor, alpha: mod ? .22 : .10 }).stroke({ width: mod ? 2.4 : 1.2, color: cor, alpha: mod ? .95 : .6 }); }
      for (const g of R.gardens) if (deckAberto(g.deck)) lotes.poly(losango(g)).fill({ color: 0x3fb7a3, alpha: .10 }).stroke({ width: 1, color: 0x8ee0b5, alpha: .5 });
      for (const id of Object.keys(MOD_LOTE)) await poe(id);
      await poe('reator');
    };
    const poe = async id => { const b = arteDe(id); if (!b) return; const l = LOT[MOD_LOTE[id]];
      const visivel = id === 'reator' || (l && (deckAberto(l.deck) || (id === 'hangar' && CORR.has('d2-lot-D2-L01'))));
      const quer = !visivel ? null : obrasAnim[id] ? 'obra' : (id === 'reator' || modsOn.has(id)) ? estagio(id === 'reator' ? reatorNv : lvls[id]) : null;
      const R0 = BLD[id]; if (R0 && R0.est === quer) return; if (R0) { R0.s.destroy(); delete BLD[id]; } if (!quer) return;
      const arq = quer === 'obra' ? `obra-${['oficina', 'laboratorio', 'hangar', 'reator'].includes(id) ? 'industrial' : ['estufa', 'enfermaria'].includes(id) ? 'nature' : ['comunicacao', 'escuta'].includes(id) ? 'civic' : 'generic'}.webp` : b.stages[quer].file;
      const s = await spriteArte(b, arq); if (id === 'reator' && !ligado) s.tint = 0x6a7480;
      (l && !deckAberto(l.deck) ? acima : predios).addChild(s); BLD[id] = { s, est: quer, b }; };
    const topo = id => { if (String(id).startsWith('agro-')) return null; const R0 = BLD[id]; if (R0) return [R0.s.x + R0.s.width * .5, R0.s.y + R0.s.height * .25]; const l = LOT[MOD_LOTE[id]]; return l ? zc(l.center) : null; };

    // ---- câmera
    let seguindo = null; const ZMIN = .3, ZMAX = 1.8; const caixaDeck = d => { const ps = Object.values(N).filter(n => n.deck <= d).map(n => zc(n.position)); const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]); return [Math.min(...xs) - 30, Math.min(...ys) - 90, Math.max(...xs) + 30, Math.max(...ys) + 40]; };
    const CX = [caixaDeck(0), caixaDeck(1), caixaDeck(2)], LIMDIST = () => CX[deckAberto(2) ? 2 : deckAberto(1) ? 1 : 0];
    let LIM = LIMDIST(), LIM_AT = LIM;   // o zoom mínimo mostra o Deck 0 inteiro na tela; arrastar só vai até os anéis já abertos   // o limite do mapa é o limite do distrito   // zoom travado: nem longe demais, nem perto demais
    let Z = 1, cx = 0, cy = 0; const W = () => raiz.clientWidth || innerWidth, H = () => raiz.clientHeight || innerHeight;
    const aplica = () => { const L = LIM_AT, d0 = CX[0], zmin = naReserva || seguindo ? Math.max(ZMIN, W() / (L[2] - L[0])) : Math.max(W() / (d0[2] - d0[0]), ZMIN); Z = Math.max(zmin, Math.min(ZMAX, Z)); if (L[2] - L[0] > W() / Z) cx = Math.min(-L[0] * Z, Math.max(W() - L[2] * Z, cx)); else cx = W() / 2 - (L[0] + L[2]) / 2 * Z; if (L[3] - L[1] > (H() - 60) / Z) cy = Math.min(-L[1] * Z + 60, Math.max(H() - L[3] * Z, cy)); else cy = (H() + 60) / 2 - (L[1] + L[3]) / 2 * Z; mundo.scale.set(Z); mundo.x = cx; mundo.y = cy; };
    let foco = null; const focaPx = (x, y, suave) => { const tx = W() / 2 - x * Z, ty = H() / 2 - y * Z; if (suave) foco = [tx, ty]; else { cx = tx; cy = ty; aplica(); } };
    Z = 0; { const d0 = CX[0]; focaPx((d0[0] + d0[2]) / 2, (d0[1] + d0[3]) / 2); }

    // ---- moradores
    const ATL = ['agrm', 'agrf', 'engm', 'engf', 'medm', 'medf', 'f1', 'f2', 'p2'], T = {};
    await Promise.all(ATL.map(async a => { T[a] = await tex(RAIZ + `planta/v3/px/npc/${a}-walk.webp`); }));
    const Q = {}, quadro = (a, c, l) => Q[a + c + '_' + l] || (Q[a + c + '_' + l] = new PIXI.Texture({ source: T[a].source, frame: new PIXI.Rectangle(c * 96, l * 120, 96, 120) }));
    const destinos = Object.keys(N).filter(k => ['door', 'garden_entry', 'plaza'].includes(N[k].role) || k === 'gate-S');
    const gente = []; const ESC = .22;
    const pos = (m, p) => { const [x, y] = zc(p); m.s.x = x; m.s.y = y; const nd = N[m.noDest || m.no]; m.s.zIndex = !nd || deckAberto(nd.deck) ? y + 1 : 3150 + y / 10000; };   // quem anda no corredor aparece por cima das nuvens
    const novo = ini => { const a = ATL[Math.floor(Math.random() * ATL.length)], s = new PIXI.Sprite(quadro(a, 0, 0)); s.anchor.set(.5, .84); s.scale.set(ESC); mundo.addChild(s); const m = { a, s, no: ini, cam: [], pts: [], fa: Math.random() * 8, esp: Math.random() * 3, d: 0 }; m.cur = N[ini].position.slice(); pos(m, m.cur); gente.push(m); return m; };
    const escolhe = m => { const ab = destinos.filter(aberto); for (let t = 0; t < 6; t++) { const alvo = ab[Math.floor(Math.random() * ab.length)]; const c = rota(m.no, alvo); if (c && c.length) { m.cam = c; m.alvo = alvo; return; } } };
    const nGente = Math.min(22, Math.max(8, Object.values(op.grupo || {}).reduce((a, b) => a + b, 0) || 12));
    if (ligado) for (let i = 0; i < nGente; i++) { const ab = destinos.filter(aberto); novo(i < 3 ? 'gate-S' : ab[Math.floor(Math.random() * ab.length)]).esp = i * .3; }
    // chegada: a câmera acompanha os primeiros moradores do portão sul até o Deck 0
    const segue = lista => { seguindo = { lista, t0: performance.now() }; LIM_AT = caixaDeck(2); for (const m of lista) { m.chegando = true; m.alvo = null; m.cam = rota('gate-S', 'd0-lot-L10', true) || []; m.alvo = 'd0-lot-L10'; } };
    const reposiciona = () => { for (const m of gente) if (!aberto(m.no) || (m.alvo && !aberto(m.alvo))) { m.cam = []; m.pts = []; m.alvo = null; m.no = 'gate-S'; m.cur = N['gate-S'].position.slice(); pos(m, m.cur); } };

    // ---- balões, selos, bolhas de coleta, missões, baús, capivara, portão
    const selos = {}, bolhas = {}, NPCM = [], CAIXAS = []; let balaoP = null, balaoAte = 0;
    const balao = new PIXI.Container(), bBg = new PIXI.Graphics(), bTx = texto('', 14, '#2a2f36'); bTx.anchor.set(.5, 1); balao.addChild(bBg, bTx); balao.visible = false; balao.zIndex = 3900; ui.addChild(balao);
    let capi = null, portaoM = null; const capiT = await tex(RAIZ + 'planta/v3/px/b/fauna2/capivara-atlas.webp');
    const capiQ = (dir, col) => new PIXI.Texture({ source: capiT.source, frame: new PIXI.Rectangle((col % 18) * 72, dir * 72, 72, 72) });
    const caminhoPts = cam => cam.flatMap(e => e.pts.slice(1)).map(zc);

    const placas = {}; for (const gk in PORTAO_RES) { const R0 = PORTAO_RES[gk], [gx, gy] = zc(N[gk].position), P0 = new PIXI.Container(), g = new PIXI.Graphics(); g.circle(0, -20, 26).fill({ color: 0x24503a, alpha: .95 }).stroke({ width: 4, color: 0xd9a441 }); const ic = texto(R0.ic, 26); ic.anchor.set(.5); ic.y = -20;
      const tt = texto(R0.nome, 14, '#2d2416'); tt.anchor.set(.5); tt.y = 22; const tb = new PIXI.Graphics(); tb.roundRect(-tt.width / 2 - 9, 11, tt.width + 18, 22, 11).fill({ color: 0xfff4dc }).stroke({ width: 2, color: 0xd9a441 }); P0.addChild(g, ic, tb, tt); P0.x = gx; P0.y = gy - 6; P0.noPortao = [gx, gy - 6]; { const gp = N[gk].position, r = Math.hypot(gp[0], gp[1]); P0.naBorda = zc([gp[0] / r * 72, gp[1] / r * 72, 0]); } P0.zIndex = 3950; ui.addChild(P0); placas[gk] = P0; }
    await pinta();
    aviso.style.opacity = 0; setTimeout(() => aviso.remove(), 600);

    // ---- laço
    let t = 0;
    let tHD = 0; app.ticker.add(tk => { const dt = Math.min(.05, tk.deltaMS / 1000); t += dt; tHD += dt; if (tHD > .35) { tHD = 0; atualizaHD(); }
      if (seguindo) { const L = seguindo.lista.filter(m => m.s && !m.s.destroyed); if (!L.length || L.every(m => N[m.no].deck === 0 && !m.pts.length) || performance.now() - seguindo.t0 > 45000) { for (const m of L) m.chegando = false; seguindo = null; LIM_AT = LIM; foco = null; const d0 = CX[0]; focaPx((d0[0] + d0[2]) / 2, (d0[1] + d0[3]) / 2, true); }
        else if (!arr) { const x = L.reduce((a, m) => a + m.s.x, 0) / L.length, y = L.reduce((a, m) => a + m.s.y, 0) / L.length; Z = Math.max(Z, .9); cx += (W() / 2 - x * Z - cx) * .08; cy += (H() / 2 - y * Z - cy) * .08; aplica(); } }
      if (foco && seguindo) foco = null;
      if (foco) { const ax = cx, ay = cy; cx += (foco[0] - cx) * .12; cy += (foco[1] - cy) * .12; aplica(); if ((Math.abs(foco[0] - cx) < 1 && Math.abs(foco[1] - cy) < 1) || (Math.abs(cx - ax) < .3 && Math.abs(cy - ay) < .3)) foco = null; }
      for (const m of gente) {
        if (m.esp > 0) { m.esp -= dt; continue; }
        if (!m.pts.length) { if (!m.cam.length) { if (m.alvo) { m.no = m.alvo; m.alvo = null; m.esp = 1 + Math.random() * 4; continue; } escolhe(m); if (!m.cam.length) { m.esp = 2; continue; } }
          const e = m.cam.shift(); m.kind = e.kind; m.pts = e.pts.slice(1); m.noDest = e.b; }
        const alvo = m.pts[0], cur = m.cur, vel = (m.kind === 'elev' ? 6 : m.kind === 'stairs' ? 1.8 : 2.6) * dt * (m.chegando ? 3.2 : 1), dx = alvo[0] - cur[0], dy = alvo[1] - cur[1], dz = (alvo[2] || 0) - (cur[2] || 0), L = Math.hypot(dx, dy, dz);
        if (L <= vel) { m.cur = alvo.slice(); m.pts.shift(); if (!m.pts.length) m.no = m.noDest; }
        else { m.cur = [cur[0] + dx / L * vel, cur[1] + dy / L * vel, (cur[2] || 0) + dz / L * vel]; const [a1, b1] = zc(cur), [a2, b2] = zc(m.cur); m.d = (a2 - a1) >= 0 ? ((b2 - b1) >= 0 ? 0 : 1) : ((b2 - b1) < 0 ? 2 : 3); m.fa += dt * 9; }
        pos(m, m.cur); m.s.texture = quadro(m.a, m.kind === 'elev' ? 0 : Math.floor(m.fa) % 8, m.d); m.s.alpha = m.kind === 'elev' ? .55 : 1;
      }
      if (balao.visible && balaoP) { balao.x = balaoP.s.x; balao.y = balaoP.s.y - 28; balao.alpha = Math.min(1, balao.alpha + dt * 4); if (t > balaoAte) balao.visible = false; }
      for (const q of NPCM) { if (q.p) { q.ct.x = q.p.s.x; q.ct.y = q.p.s.y - 34; } else { q.ct.x = q.x; q.ct.y = q.y; } q.ct.y += Math.sin(t * 3 + q.fa) * 3; q.p && (q.p.esp = Math.max(q.p.esp, .2)); }
      for (const c of CAIXAS) { if (c.vai) { c.alpha -= dt * 2; c.y -= dt * 60; if (c.alpha <= 0) c.visible = false; } else c.sp.y = -Math.abs(Math.sin(t * 3 + c.idx)) * 6; }
      for (const id in bolhas) { const q = bolhas[id]; if (q.visible) { q.x = q.bx; q.y = q.by + Math.sin(t * 3) * 4; } }
      { const k = Math.max(.55, Math.min(1.15, 1 / Z)); for (const id in selos) selos[id].scale.set(k); for (const id in bolhas) bolhas[id].scale.set(k); }
      if (portaoM) portaoM.scale.set(1 + .08 * Math.sin(t * 5)); for (const k in placas) { const P0 = placas[k]; P0.visible = !zonaTrava[PORTAO_RES[k].zonas[0]] && !naReserva; const pos2 = deckAberto(2) ? P0.noPortao : P0.naBorda; P0.x = pos2[0]; P0.y = pos2[1]; }   // com o Deck 2 na névoa, a placa fica na borda do Deck 0, apontando para o portão
      for (const k in placas) placas[k].scale.set(Math.max(.55, Math.min(.95, .8 / Z)) * (1 + .05 * Math.sin(t * 3 + k.length)));
      if (capi) { const c = capi; if (c.pts.length) { const [tx, ty] = c.pts[0], dx = tx - c.x, dy = ty - c.y, L = Math.hypot(dx, dy), v = 40 * dt; if (L <= v) { c.x = tx; c.y = ty; c.pts.shift(); } else { c.x += dx / L * v; c.y += dy / L * v; c.dir = dx >= 0 ? (dy >= 0 ? 0 : 1) : (dy < 0 ? 2 : 3); } c.fa += dt * 10; c.s.texture = capiQ(c.dir, Math.floor(c.fa) % 6);
          if (c.fase === 'guia' && !arr) focaPx(c.x, c.y, false); }
        else if (c.fase === 'chega') { c.fase = 'estufa'; op.aoIntrusa && op.aoIntrusa('estufa'); }
        else if (c.fase === 'guia') { c.s.alpha -= dt / 1.2; if (c.s.alpha <= 0) { capi.s.destroy(); capi.bb.destroy(); capi = null; op.aoIntrusa && op.aoIntrusa('lagoa'); } }
        else { c.fa += dt * 3; c.s.texture = capiQ(c.dir, 6 + Math.floor(c.fa) % 4); }
        if (capi) { capi.s.x = capi.x; capi.s.y = capi.y; capi.s.zIndex = capi.y + 2; capi.bb.visible = capi.fase === 'estufa'; capi.bb.x = capi.x; capi.bb.y = capi.y - 50 + Math.sin(t * 5) * 4; } }
    });

    // ---- toque, arrastar e pinça
    const dedos = new Map(); let arr = null, pinca = null, toque = null;
    const palco = app.canvas;
    palco.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); foco = null; if (dedos.size === 1) { arr = [e.clientX, e.clientY, cx, cy]; toque = [e.clientX, e.clientY]; } if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinca = [Math.hypot(a[0] - b[0], a[1] - b[1]), Z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, cx, cy]; toque = null; } });
    palco.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2 && pinca) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), b0 = raiz.getBoundingClientRect(), mx = pinca[2] - b0.left, my = pinca[3] - b0.top, wx = (mx - pinca[4]) / pinca[1], wy = (my - pinca[5]) / pinca[1]; Z = Math.max(ZMIN, Math.min(ZMAX, pinca[1] * d / pinca[0])); cx = mx - wx * Z; cy = my - wy * Z; aplica(); }
      else if (arr) { cx = arr[2] + e.clientX - arr[0]; cy = arr[3] + e.clientY - arr[1]; aplica(); } });
    const dentroDe = (o, x, y, m = 14) => { if (!o || !o.visible) return false; const g = o.getBounds(); return x > g.x - m && x < g.x + g.width + m && y > g.y - m && y < g.y + g.height + m; };
    const tocado = (x, y) => { const wx = (x - cx) / Z, wy = (y - cy) / Z;
      let best = null, bd = 1e9; for (const id in BLD) { const s = BLD[id].s; if (wx > s.x + s.width * .18 && wx < s.x + s.width * .82 && wy > s.y + s.height * .2 && wy < s.y + s.height * .85) { const d = Math.abs(wy - (s.y + s.height * .6)); if (d < bd) { bd = d; best = id; } } }
      if (best) return best;
      for (const k in placas) if (placas[k].visible && Math.hypot(placas[k].x - wx, placas[k].y - 20 - wy) < 50 / Math.min(1, Z)) return 'reserva:' + k;
      for (const l of R.lots) { if (!deckAberto(l.deck)) continue; const [lx, ly] = zc(l.center); if (Math.hypot(lx - wx, ly - wy) < 26) return LOTE_MOD[l.id] || 'lote-' + l.id; }
      return null; };
    const solta = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pinca = null; if (dedos.size) return; arr = null;
      if (!toque || e.type !== 'pointerup' || Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 8) { toque = null; return; } toque = null;
      const b0 = raiz.getBoundingClientRect(), x = e.clientX - b0.left, y = e.clientY - b0.top;
      if (naReserva) { const wx = (x - cx) / Z, wy = (y - cy) / Z, [gx, gy] = zc(N[naReserva].position); if (Math.hypot(gx - wx, gy - 20 - wy) < 60) return saiReserva(); let best = null, bd = 220; for (const k of PORTAO_RES[naReserva].zonas) { const d = Math.hypot(AGZ[k].x - wx, (AGZ[k].y - wy) * 1.3); if (d < bd) { bd = d; best = k; } } if (best) op.aoTocar && op.aoTocar('agro-' + best); return; }
      if (capi && capi.fase === 'estufa' && (dentroDe(capi.s, x, y) || dentroDe(capi.bb, x, y))) return op.aoTocar && op.aoTocar('intrusa');
      const m = NPCM.find(q => dentroDe(q.ct, x, y, 16)); if (m) return op.aoTocar && op.aoTocar('npc-' + m.id);
      const c = CAIXAS.find(q => !q.vai && dentroDe(q, x, y, 18)); if (c) return op.aoTocar && op.aoTocar('caixa-' + c.idx);
      if (portaoM && dentroDe(portaoM, x, y, 16)) return op.aoTocar && op.aoTocar('portao-' + portaoM.gid);
      const bo = Object.keys(bolhas).find(k => dentroDe(bolhas[k], x, y, 10)); if (bo) return op.aoColetar && op.aoColetar(bo);
      const id = tocado(x, y); if (!id) return; if (id.startsWith('reserva:')) return entraReserva(id.slice(8));
      if (id.startsWith('lote-')) { const l = LOT[id.slice(5)], b = PORLOTE[l.id]; dica(b ? `${b.nome}: libera no Reator ${b.unlockReactor}.` : l.id.includes('X') ? 'Reserva para o futuro do distrito.' : 'Lote vazio, reservado para a expansão.'); return; }
      op.aoTocar && op.aoTocar(id); };
    palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta);
    palco.addEventListener('wheel', e => { e.preventDefault(); const b0 = raiz.getBoundingClientRect(), mx = e.clientX - b0.left, my = e.clientY - b0.top, wx = (mx - cx) / Z, wy = (my - cy) / Z; Z *= Math.exp(-e.deltaY * .0015); aplica(); cx = mx - wx * Z; cy = my - wy * Z; aplica(); }, { passive: false });
    const dica = txt => { let d = raiz.querySelector('.v31-dica'); if (!d) { d = document.createElement('div'); d.className = 'v31-dica'; d.style.cssText = 'position:absolute;left:50%;top:18%;transform:translateX(-50%);background:#fffaf0;color:#2d2416;border:1px solid #d6c19a;border-radius:12px;padding:8px 14px;font:700 14px Nunito,system-ui;z-index:3;box-shadow:0 4px 12px rgba(0,0,0,.3);max-width:80%;text-align:center;transition:opacity .3s'; raiz.appendChild(d); } d.textContent = txt; d.style.opacity = 1; clearTimeout(d.tm); d.tm = setTimeout(() => d.style.opacity = 0, 2600); };

    const obra = (id, seg, fim) => { obrasAnim[id] = true; poe(id).then(() => { pinta(); const p = topo(id); if (p) focaPx(p[0], p[1] + 40, true); });
      setTimeout(async () => { delete obrasAnim[id]; await fim(); flash(id); }, Math.max(.5, seg) * 1000); };
    const flash = id => { const R0 = BLD[id]; if (!R0) return; const s = R0.s; let k = 0; const f = () => { k += .06; s.tint = k < 1 ? 0xfff0b0 : (id === 'reator' && !ligado ? 0x6a7480 : 0xffffff); if (k >= 1) app.ticker.remove(f); }; app.ticker.add(f); };
    const ro = new ResizeObserver(() => aplica()); ro.observe(raiz);
    if (/[?&]teste/.test(location.search)) window.__v31 = { foca: (x, y) => focaPx(x, y, false), AGZ, entraReserva, saiReserva, get cam() { return [cx, cy, Z]; }, get dbg() { return { n: gente.length, seg: !!seguindo, foco: !!foco, nos: gente.slice(0, 3).map(m => m.no + '/' + m.cam.length + '/' + m.pts.length + '/' + m.esp.toFixed(1)) }; } };

    return {
      get ligado() { return ligado; },
      consertar(seg = 3) { obra('reator', seg, async () => { ligado = true; await poe('reator'); if (!gente.length) { for (let i = 0; i < nGente; i++) novo('gate-S').esp = i * .4; segue(gente.slice(0, 3)); } setTimeout(() => op.aoLigar && op.aoLigar(), 2500); }); },
      religar(id, seg = 3, aoFim) { obra(id, seg, async () => { modsOn.add(id); lvls[id] = lvls[id] || 1; await pinta(); aoFim && aoFim(); }); },
      naTela(id) { if (String(id).startsWith('agro-')) { const Z0 = AGZ[id.slice(5)]; if (!Z0 || naReserva !== Z0.g) return null; return { x: cx + Z0.x * Z, y: cy + Z0.y * Z }; } const p = topo(id); if (!p) return null; return { x: cx + p[0] * Z, y: cy + (p[1] + 50) * Z }; },
      focar(id) { if (String(id).startsWith('agro-')) { const k = id.slice(5); if (AGZ[k] && naReserva !== AGZ[k].g) entraReserva(AGZ[k].g); return; } const p = topo(id); if (p) focaPx(p[0], p[1] + 60, true); },
      zoomEm(id, z) { Z = Math.max(ZMIN, Math.min(ZMAX, z * .7)); const p = topo(id); if (p) focaPx(p[0], p[1] + 60, true); },
      async visual(id, n) { if (id === 'reator') { const ant = reatorNv; reatorNv = n || 1; if (ant !== reatorNv) { await pinta(); reposiciona(); LIM = LIMDIST(); if (!naReserva && !seguindo) LIM_AT = LIM; aplica(); } else await poe('reator'); return; }
        lvls[id] = n; if (!modsOn.has(id) && (op.modulos || []).includes(id)) modsOn.add(id); await poe(id); },
      bloqueio(m) { bloq = m || {}; pinta(); },
      badge(id, txt) { let s = selos[id]; if (!txt) { if (s) s.visible = false; return; }
        if (!s) { s = selos[id] = new PIXI.Container(); s.bg = new PIXI.Graphics(); s.tx = texto('', 12); s.tx.anchor.set(.5); s.addChild(s.bg, s.tx); ui.addChild(s); }
        const ob = txt.startsWith('🔨'), tt = ob ? txt : txt.replace(/^Nv\s*/, ''); if (s.tx.text !== tt) { s.tx.text = tt; const w = Math.max(20, s.tx.width + 10); s.bg.clear().roundRect(-w / 2, -9, w, 18, 9).fill({ color: ob ? 0x8a5a12 : 0x24503a, alpha: .95 }).stroke({ width: 1.5, color: ob ? 0xffd76a : 0xd9a441 }); }
        const R0 = BLD[id]; let x, y; if (R0) { x = R0.s.x + R0.s.width * .3; y = R0.s.y + R0.s.height * .82; } else { const p = topo(id); if (!p) { s.visible = false; return; } [x, y] = p; }
        s.x = x; s.y = y; s.visible = !!R0 || ob; },
      coleta(id, ic) { let q = bolhas[id]; if (!ic) { if (q) q.visible = false; return; }
        if (!q) { q = bolhas[id] = new PIXI.Container(); const g = new PIXI.Graphics(); g.circle(0, 0, 16).fill({ color: 0xfff4dc }).stroke({ width: 2.5, color: 0x3fae7a }); g.poly([-6, 14, 6, 14, 0, 22]).fill(0xfff4dc); q.tx = texto('', 16, '#000000'); q.tx.anchor.set(.5); q.addChild(g, q.tx); ui.addChild(q); }
        q.tx.text = ic; const p = topo(id); if (!p) return; q.bx = p[0]; q.by = p[1] - 8; q.visible = true; },
      flash,
      balao(txt, quem = 'faisca', seg = 5) { const L = gente.filter(m => aberto(m.no)); const p = L[Math.floor(Math.random() * L.length)]; if (!p) return; balaoP = p; bTx.text = txt; const w = Math.max(80, bTx.width + 22), h = bTx.height + 14;
        bBg.clear().roundRect(-w / 2, -h - 10, w, h, 12).fill({ color: 0xffffff, alpha: .97 }).stroke({ width: 1.5, color: 0x2a2f36, alpha: .25 }).poly([-6, -11, 6, -11, 0, -2]).fill({ color: 0xffffff }); bTx.y = -17; balao.visible = true; balao.alpha = 0; balaoAte = t + seg; },
      async npcMis(id, ic) { if (NPCM.some(m => m.id === id)) return true; const usados = new Set(NPCM.map(m => m.p)); const cand = gente.filter(m => !usados.has(m) && deckAberto(N[m.no].deck)); if (!cand.length) return false;
        const p = cand[Math.floor(Math.random() * cand.length)], ct = new PIXI.Container();
        if (/^img\//.test(ic)) { const sp = new PIXI.Sprite(await tex(RAIZ + ic)); sp.anchor.set(.5, .94); sp.width = sp.height = 44; sp.y = 22; ct.addChild(sp); ct.sp = sp; }
        else { const g = new PIXI.Graphics(); g.circle(0, 0, 17).fill(0xfff8e6).stroke({ width: 3, color: 0xd9a441 }); g.poly([-6, 14, 6, 14, 0, 23]).fill(0xd9a441); const tx = texto(ic, 18); tx.anchor.set(.5); ct.addChild(g, tx); }
        ct.zIndex = 3890; ui.addChild(ct); NPCM.push({ id, p, ct, fa: Math.random() * 6 }); return true; },
      async evMis(id, ic, alvo) { if (NPCM.some(m => m.id === id)) return true; let x, y; const [k, v] = String(alvo || 'rua').split(':');
        if (k === 'bld') { const q = topo(v); if (!q) return false; [x, y] = [q[0], q[1] + 30]; }
        else { const ks = Object.keys(N).filter(n => N[n].deck === 0 && N[n].role === 'street'); [x, y] = zc(N[ks[Math.floor(Math.random() * ks.length)]].position); }
        const ct = new PIXI.Container(), sp = new PIXI.Sprite(await tex(RAIZ + ic)); sp.anchor.set(.5, .94); sp.width = sp.height = 48; sp.y = 22; ct.addChild(sp); ct.sp = sp; ct.zIndex = 3890; ui.addChild(ct); NPCM.push({ id, x, y, ct, fa: Math.random() * 6 }); return true; },
      async npcMisFim(id) { const i = NPCM.findIndex(m => m.id === id); if (i < 0) return null; const m = NPCM[i], b0 = raiz.getBoundingClientRect(), g = m.ct.getBounds(), p = { x: b0.left + g.x + g.width / 2, y: b0.top + g.y + g.height / 2 }; NPCM.splice(i, 1);
        if (m.ct.sp) { try { m.ct.sp.texture = await tex(RAIZ + 'img/npc-mis/concluida.webp'); } catch (e) { } } setTimeout(() => m.ct.destroy(), 900); return p; },
      async caixas(n) { for (const c of CAIXAS) c.destroy(); CAIXAS.length = 0; if (!n) return; const Tb = await tex(RAIZ + 'img/mg/bau-fechado.webp');
        const ruas = Object.keys(N).filter(k => N[k].deck === 0 && N[k].role === 'street').map(k => N[k].position), c0 = N['d0-lot-L10'].position; ruas.sort((a, b) => Math.hypot(a[0] - c0[0], a[1] - c0[1]) - Math.hypot(b[0] - c0[0], b[1] - c0[1]));
        const esc = []; for (const q of ruas) { if (esc.every(e => Math.hypot(e[0] - q[0], e[1] - q[1]) > 12)) esc.push(q); if (esc.length >= n) break; }
        esc.forEach((q, i) => { const [x, y] = zc(q), ct = new PIXI.Container(), gl = new PIXI.Graphics(); gl.ellipse(0, 0, 20, 8).fill({ color: 0xffd34a, alpha: .35 }); const sp = new PIXI.Sprite(Tb); sp.anchor.set(.5, .9); sp.width = sp.height = 38; ct.addChild(gl, sp); ct.x = x; ct.y = y; ct.zIndex = y + 3; ct.idx = i; ct.sp = sp; mundo.addChild(ct); CAIXAS.push(ct); });
        if (esc.length) focaPx(...zc(esc[0]), true); },
      caixaPega(i) { const c = CAIXAS.find(q => q.idx === i); if (!c) return null; const b0 = raiz.getBoundingClientRect(), g = c.getBounds(); c.vai = 1; return { x: b0.left + g.x + g.width / 2, y: b0.top + g.y + g.height / 2 }; },
      intrusa(m) { if (capi) { capi.s.destroy(); capi.bb.destroy(); capi = null; } capiCorr = !!m; calcCorredor(); pintaNevoa(); if (!m) return;
        const gN = 'gate-O', est = 'd0-lot-L07', fora = zc([N[gN].position[0] * 1.15, N[gN].position[1] * 1.15, N[gN].position[2]]), pE = zc(N[est].position);
        const s = new PIXI.Sprite(capiQ(0, 0)); s.anchor.set(.5, .62); s.scale.set(.75); mundo.addChild(s);
        const bb = new PIXI.Container(), g = new PIXI.Graphics(); g.circle(0, 0, 12).fill(0xe5483b).stroke({ width: 2.5, color: 0xffffff }); const tx = texto('!', 17); tx.anchor.set(.5); bb.addChild(g, tx); ui.addChild(bb);
        let pts, x0, y0;
        if (m === 'entra') { pts = caminhoPts(rota(gN, est, true) || []); [x0, y0] = fora; pts.unshift(zc(N[gN].position)); pts.push([pE[0] + 14, pE[1] + 6]); }
        else if (m === 'guia') { pts = caminhoPts(rota(est, gN, true) || []); pts.push(fora); [x0, y0] = [pE[0] + 14, pE[1] + 6]; }
        else { pts = []; [x0, y0] = [pE[0] + 14, pE[1] + 6]; }
        capi = { s, bb, x: x0, y: y0, pts, dir: 0, fa: 0, fase: m === 'entra' ? 'chega' : m === 'guia' ? 'guia' : 'estufa' };
        focaPx(x0, y0, true); },
      portao(id, on) { if (portaoM) { portaoM.destroy(); portaoM = null; } capiCorr = !!on || !!capi; calcCorredor(); pintaNevoa(); if (!on) return; const [x, y] = zc(N[GATE_JOGO[id] || 'gate-N'].position);
        portaoM = new PIXI.Container(); const g = new PIXI.Graphics(); g.ellipse(0, 0, 34, 18).fill({ color: 0xffd34a, alpha: .15 }).stroke({ width: 3, color: 0xffd34a }); portaoM.addChild(g); portaoM.x = x; portaoM.y = y; portaoM.gid = id; ui.addChild(portaoM); focaPx(x, y, true); },
      jardimPos() { return null; },
      semCasa() { }, gravidade() { }, prosp() { }, escola() { }, estufa() { }, clima() { }, herois() { }, jardins() { }, agro(v) { if (v) { agroEst = typeof v === 'string' ? leAgro(v) : v; pintaAgro(); } }, nevoa(m) { zonaTrava = {}; for (const a of 'ABCD') if (m && m[a]) zonaTrava[a] = true; }, aloj() { }, mob() { }, deck() { }, alvoDeck() { }, abreElevador() { },
      dispose() { ro.disconnect(); try { app.destroy(true, { children: true }); } catch (e) { } raiz.remove(); }
    };
  }
  window.PVSetorPx = { cria };
})();
