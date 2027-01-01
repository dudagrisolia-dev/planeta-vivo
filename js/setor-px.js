// Setor 7 em PixiJS (artes 3D pintadas da planta v3). Mesma interface do setor2d:
// cria(el, op) -> { consertar, naTela, ligado, focar, religar, badge, gravidade, visual, bloqueio, flash, dispose }
// op: { grupo, ligado, aoTocar(id), modulos[], chegada, bloqueio{}, aoLigar() }
(function () {
  const BASE = new URL('planta/v3/', location.href).href;   // absoluto: no endereço /play (sem .html) o Pixi achava que 'play' era uma pasta
  const PRONTO = Symbol('pronto');

  function cria(el, op = {}) {
    const fila = []; let C = null, morto = false;
    // a interface responde na hora; o que chegar antes de carregar fica na fila
    const chama = (k, ...a) => { if (C) return C[k](...a); fila.push([k, a]); };
    const ctl = {
      consertar: s => chama('consertar', s), religar: (id, s, f) => chama('religar', id, s, f), focar: id => chama('focar', id),
      badge: (id, t) => chama('badge', id, t), semCasa: v => chama('semCasa', v), intrusa: m => chama('intrusa', m), portao: (id, on) => chama('portao', id, on), caixas: n => chama('caixas', n), npcMis: (id, ic) => chama('npcMis', id, ic), npcMisFim: id => chama('npcMisFim', id), evMis: (id, ic, alvo) => chama('evMis', id, ic, alvo), caixaPega: i => chama('caixaPega', i), coleta: (id, ic) => chama('coleta', id, ic), gravidade: on => chama('gravidade', on), visual: (id, n) => chama('visual', id, n),
      bloqueio: m => chama('bloqueio', m), prosp: v => chama('prosp', v), escola: (tr, ia) => chama('escola', tr, ia), estufa: st => chama('estufa', st), clima: (id, est) => chama('clima', id, est), herois: l => chama('herois', l), jardins: (o, m) => chama('jardins', o, m), flash: id => chama('flash', id), agro: v => chama('agro', v), nevoa: m => chama('nevoa', m), aloj: m => chama('aloj', m), mob: (b, m) => chama('mob', b, m), zoomEm: (id, z) => chama('zoomEm', id, z), balao: (txt, quem, seg) => chama('balao', txt, quem, seg),
      naTela: id => (C ? C.naTela(id) : null), temDecks: !!op.decks, get deckAt() { return C ? C.deckAt : 0; }, deckDe: id => (C ? C.deckDe(id) : 0), deck: n => chama('deck', n), alvoDeck: n => chama('alvoDeck', n), abreElevador: () => chama('abreElevador'),
      get ligado() { return C ? C.ligado : !!op.ligado; },
      dispose() { morto = true; if (C) C.dispose(); else el.innerHTML = ''; }
    };
    monta(el, op, () => morto).then(c => { if (!c) return; if (morto) { c.dispose(); return; } C = c; for (const [k, a] of fila) C[k](...a); fila.length = 0; })
      .catch(e => { console.error('setor-px', e); });
    return ctl;
  }

  async function monta(el, op, morto) {
    const raiz = document.createElement('div'); raiz.className = 'spx'; raiz.style.cssText = 'position:absolute;inset:0;touch-action:none;overflow:hidden;background:#05070d'; el.appendChild(raiz);
    const aviso = document.createElement('div'); aviso.className = 'spx-carrega';
    const DICAS = ['Dica: a barra de missão, embaixo à esquerda, mostra o próximo passo.', 'Dica: o reator limita o nível de todos os prédios.', 'Dica: plantar a agrofloresta aumenta o oxigênio e a comida.', 'Dica: prepare camas, ar e comida antes de cada onda de resgate.', 'Dica: o Mercador do Porto troca a carga a cada 8 horas.'];
    aviso.innerHTML = '<img src="' + BASE.replace(/planta\/v3\/$/, '') + 'img/seed-station-logo.webp" alt="" style="width:min(62%,300px);animation:spxFlut 3s ease-in-out infinite"><div style="width:min(70%,280px);height:10px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;border:1px solid rgba(226,186,120,.45)"><i class="spx-b" style="display:block;height:100%;width:3%;background:linear-gradient(90deg,#2f8f63,#6fd09b);transition:width .3s"></i></div><span class="spx-p" style="font:400 15px \'Lilita One\',system-ui;color:#fff4dc;letter-spacing:.3px">Preparando o seu distrito… 0%</span><small class="spx-d" style="max-width:300px;text-align:center;color:#b9c6d3;font:600 12.5px Nunito,system-ui;line-height:1.4;min-height:36px"></small><style>@keyframes spxFlut{50%{transform:translateY(-8px)}}</style>';
    aviso.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;z-index:2;transition:opacity .5s;background:radial-gradient(1px 1px at 15% 20%,rgba(255,255,255,.6) 50%,transparent 51%),radial-gradient(1px 1px at 75% 15%,rgba(255,255,255,.45) 50%,transparent 51%),radial-gradient(1.4px 1.4px at 60% 70%,rgba(255,255,255,.4) 50%,transparent 51%),radial-gradient(1px 1px at 30% 80%,rgba(255,255,255,.35) 50%,transparent 51%),radial-gradient(120% 80% at 50% 30%,#17324d 0%,#0c1a2b 60%,#060d17 100%)';
    raiz.appendChild(aviso);
    let nPed = 0, nOk = 0, dIx = Math.floor(Math.random() * DICAS.length);
    const progresso = () => { const pc = Math.min(99, Math.round(100 * nOk / Math.max(nPed, 120))); const b = aviso.querySelector('.spx-b'), t = aviso.querySelector('.spx-p'); if (b) b.style.width = Math.max(3, pc) + '%'; if (t) t.textContent = 'Preparando o seu distrito… ' + pc + '%'; };
    const trocaDica = () => { const d = aviso.querySelector('.spx-d'); if (d) d.textContent = DICAS[dIx++ % DICAS.length]; }; trocaDica(); const tmDica = setInterval(trocaDica, 3500);
    const [P, CAM, M3D] = await Promise.all(['setor7_arte_v3.json', 'px/camadas.json?v=3', 'px/b/m3d/m3d.json'].map(f => fetch(BASE + f).then(r => r.json())));
    if (morto()) return null;
    const MX = P.projectionRender.worldToPixel.matrix;
    const px = (x, y) => [MX[0][0] * x + MX[0][1] * y + MX[0][2], MX[1][0] * x + MX[1][1] * y + MX[1][2]];
    const dk = P.decks[0], NOS = Object.assign({}, P.nodes);
    const V2 = true;   // mapa novo do Art Studio (chão procedural, bioma, zonas A–D)
    const WB = V2 ? [-560, -420, 2780, 2080] : [0, 0, 2160, 1629];
    const heroisMapa = [], heroisOn = new Set(op.herois || []); let pocasPasso = () => {}; const PORTAS = {}, CAIXAS = [], NPCM = [];   // NPCM: balões de mini-missão em cima dos moradores   // portas do vestíbulo (eclusa): interna e externa, com LED (verde aberta, âmbar fechada)
    const anel = cor => { const g = new PIXI.Graphics(); g.ellipse(0, 0, 17, 8).fill({ color: cor, alpha: .35 }).stroke({ width: 2.5, color: cor, alpha: .9 }); return g; };
    const CLIMA = { alvo: { chuva: 0, vento: .12 }, chuva: 0, vento: .12, molhado: 0, est: 'seca' }; let climaCv = null, climaQ = null;
    const DECKS = !!op.decks; let dAt = 0, prospV = op.prosp !== undefined ? op.prosp : 100;   // versão de teste: 3 decks com elevadores
    const modsOn = new Set(op.modulos || []); let ligado = !!op.ligado, bloq = op.bloqueio || {};

    const app = new PIXI.Application();
    await app.init({ resizeTo: raiz, background: '#05070d', antialias: false, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, powerPreference: 'low-power' });
    if (morto()) { app.destroy(true); return null; }
    app.canvas.style.cssText = 'display:block;width:100%;height:100%'; raiz.appendChild(app.canvas);
    app.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); try { if (!sessionStorage.getItem('pv-gl')) { sessionStorage.setItem('pv-gl', '1'); setTimeout(() => location.reload(), 400); } } catch (_) {} });
    setTimeout(() => { try { sessionStorage.removeItem('pv-gl'); } catch (_) {} }, 60000);
    const mundo = new PIXI.Container(); mundo.sortableChildren = true; app.stage.addChild(mundo);
    const TEX = {}, tex = async src => { src = BASE + (src.includes('/') ? src : 'px/b/' + src); if (TEX[src]) return TEX[src]; nPed++; progresso(); const t = await PIXI.Assets.load({ src, data: { autoGenerateMipmaps: !/\/t\/|espaco|npc\//.test(src) } }); nOk++; progresso(); return TEX[src] || (TEX[src] = t); };
    const fades = new Set();
    const sprite = (t, x, y, w, z, o = {}) => { const s = new PIXI.Sprite(t); s.x = x; s.y = y; if (w) { s.width = w; s.scale.y = s.scale.x; } s.zIndex = z; if (o.blend) s.blendMode = o.blend; if (o.alpha !== undefined) s.alpha = o.alpha; s.alvo = s.alpha; s.vel = o.vel || 1.5; mundo.addChild(s); return s; };
    const fade = (s, a, seg) => { s.alvo = a; if (seg) s.vel = seg; if (s.alpha !== a) fades.add(s); };
    const texto = (t, tam = 22, cor = '#ffffff') => new PIXI.Text({ text: t, style: { fontFamily: 'system-ui, sans-serif', fontSize: tam, fontWeight: '800', fill: cor, stroke: { color: '#0b141b', width: 5 }, align: 'center' } });

    // ---- camadas
    const bloco = async (nome, z, o) => { const c = new PIXI.Container(); c.zIndex = z; mundo.addChild(c); if (V2) return c; const ts = await Promise.all(CAM[nome].map(b => tex('px/' + b[2])));
      CAM[nome].forEach((b, i) => { const s = new PIXI.Sprite(ts[i]); s.x = b[0]; s.y = b[1]; s.width = b[3]; s.height = b[4]; c.addChild(s); });
      if (o && o.blend) c.blendMode = o.blend; c.alvo = c.alpha = o && o.alpha !== undefined ? o.alpha : 1; c.vel = 2; return c; };
    const esp = new PIXI.Sprite(V2 ? PIXI.Texture.EMPTY : await tex('px/b/agro/base.webp')); esp.width = 2160; esp.height = 1629; esp.zIndex = 0; mundo.addChild(esp);
    // ---- agrofloresta em sucessão: uma camada por área (A lagoa, B viveiro, C produtiva, D recuperação), estágio 0 a 3
    const AREA_BB = { A: [0, 0], B: [1048, 0], C: [0, 783], D: [1048, 783] }, areaSp = {}, est = { A: 0, B: 0, C: 0, D: 0 }, lvls = {}; let agroFixo = null, agroMuda = () => {}, tAgro = 0, livre = null; const AREA_C = { 'agro-A': [430, 330], 'agro-B': [1700, 250], 'agro-C': [330, 1370], 'agro-D': [1850, 1320] };
    for (const a of 'ABCD') { const sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.x = AREA_BB[a][0]; sp.y = AREA_BB[a][1]; sp.zIndex = .2; sp.visible = false; mundo.addChild(sp); areaSp[a] = sp; }
    const NEV = {}, nevTx = await tex('px/b/agro/nevoa.webp');
    for (const a of 'ABCD') { NEV[a] = [0, 1].map(i => { const sp = new PIXI.Sprite(nevTx); sp.bx = AREA_BB[a][0] - 140 + i * 60; sp.by = AREA_BB[a][1] - 120 + i * 50; sp.width = 1380 - i * 120; sp.height = 1080 - i * 100; sp.x = sp.bx; sp.y = sp.by; sp.zIndex = .8; sp.alpha = 0; sp.alvo = 0; sp.ph = Math.random() * 6; mundo.addChild(sp); return sp; }); }
    const nevoada = new Set();
    const leAgro = str => { const o = {}; for (const m of String(str || '').matchAll(/([ABCD])([0-3])/gi)) o[m[1].toUpperCase()] = +m[2]; return o; };
    { const q = new URLSearchParams(location.search).get('agro'); if (q) agroFixo = leAgro(q); else if (op.agro) agroFixo = leAgro(op.agro); }
    const agroAuto = () => { const pts = Object.values(lvls).reduce((a, n) => a + Math.min(3, Math.ceil(n / 2)), 0), c = v => Math.max(0, Math.min(3, Math.floor(v)));
      return { A: c(pts / 2), C: c((pts - 2) / 3), B: c((pts - 5) / 3), D: c((pts - 8) / 3) }; };
    const aplicaAgro = async () => { const alvo = { ...est, ...(agroFixo || agroAuto()) }; let mudou = false;
      for (const a of 'ABCD') { const e = alvo[a]; if (e === est[a] && (e === 0 || areaSp[a].visible)) continue; est[a] = e; mudou = true; const sp = areaSp[a];
        if (!e || V2) { sp.visible = false; continue; } const t = await tex(`px/b/agro/${a}${e}.webp`); sp.texture = t; sp.width = t.width; sp.height = t.height; sp.visible = true; }
      if (mudou) agroMuda(); };
    const [chao, vfe, vF, vFe] = await Promise.all([bloco('chao', 1), bloco('vfe', 4, { blend: 'screen', alpha: .15 }), bloco('vF', 3000), bloco('vFe', 3001, { blend: 'screen', alpha: .15 })]);
    const eds = [chao, vF], halos = [], jans = [];
    const tHalo = await tex('halo.webp');
    for (const f of dk.fixtures || []) { if (f.type !== 'public_light') continue; const [gx, gy] = f.groundPixel || px(f.x, f.y);
      halos.push(sprite(tHalo, gx - 75, gy - 53, 150, 2, { blend: 'screen', alpha: 0, vel: 2 })); { const g = new PIXI.Graphics(); g.ellipse(0, 0, 5, 3).fill(0x736a57); g.moveTo(0, 0).lineTo(0, -24).stroke({ width: 3, color: 0x967347 }); g.ellipse(0, -25, 4, 3).fill(0xffe0a1); g.x = gx; g.y = gy; g.zIndex = Math.round(gy); mundo.addChild(g); eds.push(g); } }   // poste do estúdio (fino, com lâmpada)

    // ---- prédios (nível 1–2 → arte N1, 3–4 → N2, 5+ → N3)
    const LOTE = { L10: 'alojamento', L05: 'refeitorio', L06: 'enfermaria', L07: 'estufa', L08: 'oficina', L09: 'laboratorio', L02: 'escuta', L01: 'comunicacao' };
    const ART = { alojamento: [.65771, .79792, 285.71], refeitorio: [.6551, .80168, 277.35], estufa: [.65772, .79791, 285.71], enfermaria: [.66062, .80339, 280.56], oficina: [.66063, .8034, 280.56], escuta: [.6606, .80338, 280.56], comunicacao: [.65228, .79618, 282.5], laboratorio: [.65508, .80168, 277.35], escola: [.65772, .79791, 285.71] };
    const arq = (b, i) => b === 'escola' ? 'escola-v31' : (i === 0 && (b === 'alojamento' || b === 'refeitorio')) ? `${b}-v27${prospV >= 60 ? '' : 'i'}` : b === 'refeitorio' && i === 0 ? 'refeitorio-pint' : `${b}-n${i + 1}pint`;   // fachadas V27: com flores quando a cidade prospera
    const idxDe = n => n >= 5 ? 2 : n >= 3 ? 1 : 0;
    const atrasoDe = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 997; };
    if (DECKS) { for (const k in LOTE) delete LOTE[k]; Object.assign(LOTE, { L02: 'escuta', L05: 'refeitorio', L06: 'enfermaria', L10: 'alojamento', L11: 'estufa', 'D1-L01': 'laboratorio', 'D1-L12': 'oficina', 'D2-L01': 'comunicacao', 'D2-L02': 'escola' }); }
    const ANDAR = [null];   // decks 1 e 2: uma camada por cima de tudo, com piso próprio
    const BLD = {}, portaLote = {}, nivAt = {}, nivelDe = {};
    for (const [di, dd] of P.decks.entries()) for (const l of dd.lots) { const b = LOTE[l.id]; if (!b) continue; const [dx, dy] = l.doorPixel, z = Math.round(dy);
      const im = sprite(PIXI.Texture.EMPTY, dx, dy, 0, z), jn = sprite(PIXI.Texture.EMPTY, dx, dy, 0, z + .2, { alpha: 0 }); eds.push(im); jans.push([jn, atrasoDe(l.id)]);
      const f = l.footprint, cant = [[f.x, f.y], [f.x + f.w, f.y], [f.x + f.w, f.y + f.h], [f.x, f.y + f.h]].map(q => px(...q));
      const inn = sprite(PIXI.Texture.EMPTY, dx, dy, 0, z + .1, { alpha: 0 }), lz = sprite(PIXI.Texture.EMPTY, dx, dy, 0, z + .3, { alpha: 0, blend: 'add' }); inn.visible = lz.visible = false; eds.push(inn);
      BLD[b] = { im, jn, inn, lz, dx, dy, lote: l, cant, temInt: false, deck: di }; portaLote[b] = l.door; }
    const R_temAloj = () => !!(BLD.alojamento && nivAt.alojamento !== undefined && BLD.alojamento.im.texture !== PIXI.Texture.EMPTY);
    const INTERIOR = { 'alojamento-n1pint': 'px/b/alojn1/alojamento-n1-interior-vazio', 'alojamento-n3pint': 'px/b/alojn3/alojamento-n3-interior', 'refeitorio-pint': 'px/b/refn1/refeitorio-n1-interior-vazio' };
    const MODULAR = { 'alojamento-n1pint': { b: 'alojamento', dir: 'alojn1', luz: 'alojamento-n1-interior-luzes', ordem: ['tapete', 'decoracao', 'beliche-4', 'beliche-5', 'beliche-6', 'higiene', 'beliche-1', 'beliche-2', 'beliche-3', 'convivencia'] },
      'refeitorio-pint': { b: 'refeitorio', dir: 'refn1', luz: 'refeitorio-n1-interior-luzes', ordem: ['conforto', 'despensa', 'cozinha', 'balcao', 'mesa-1', 'mesa-2'], frente: 'parede-frente' } };
    INTERIOR['estufa-n1pint'] = 'px/b/v30/estufa-interior';   // estufa viva V30
    for (const k of ['alojamento-v27', 'alojamento-v27i']) { INTERIOR[k] = INTERIOR['alojamento-n1pint']; MODULAR[k] = MODULAR['alojamento-n1pint']; } for (const k of ['refeitorio-v27', 'refeitorio-v27i']) { INTERIOR[k] = INTERIOR['refeitorio-pint']; MODULAR[k] = MODULAR['refeitorio-pint']; }
    const MOBS = { alojamento: op.mob || {}, refeitorio: op.mobRef || {} }; let mobAt = MOBS.alojamento;
    const arqMob = (b, k, e) => { const fs = []; if (b === 'refeitorio') { if (k.startsWith('mesa')) { if (e >= 1) fs.push(`${k}-banco-fundo`); if (e >= 2) fs.push(`${k}-upgrade-assentos`); if (e >= 1) fs.push(`${k}-estrutura`, `${k}-tampo`); if (e >= 2) fs.push(`${k}-upgrade-refeicao`); if (e >= 1) fs.push(`${k}-banco-frente`); } else if (k === 'conforto') { if (e >= 1) fs.push('conforto'); } else { if (e >= 1) fs.push(k); if (e >= 2) fs.push(k + '-upgrade'); } return fs; }
      if (k === 'decoracao') { if (e >= 1) fs.push('upgrade-decoracao'); } else { if (e >= 1) fs.push('liberar-' + k); if (e >= 2) fs.push('upgrade-' + k + (k.startsWith('beliche') ? '-enxoval' : '')); } return fs; };
    const CAMAS = { 'px/b/alojn1/alojamento-n1-interior-vazio': [[172, 370], [172, 335], [296, 282], [296, 247], [201, 391], [201, 356], [325, 303], [325, 268], [231, 412], [231, 377], [355, 324], [355, 289]] };
    const zzz = []; const poeZ = (R, fi, x0, y0, w) => { for (const z of R.zz || []) z.destroy(); R.zz = (CAMAS[fi] || []).map(([cx2, cy2], k) => { const t = new PIXI.Text({ text: 'z', style: { fontFamily: 'system-ui, sans-serif', fontSize: 9, fontWeight: '900', fill: '#d8ecff', stroke: { color: '#1b2a40', width: 4 } } }); t.anchor.set(.5); t.bx = x0 + cx2 * w / 560; t.by = y0 + cy2 * w / 560 - 8; t.x = t.bx; t.y = t.by; t.zIndex = R.inn.zIndex + .05; t.alpha = 0; t.ph = k * .7; mundo.addChild(t); return t; }); };
    const montaMob = async (R, x0, y0, w) => { for (const c of R.camadas || []) c.destroy(); R.camadas = []; const M = MODULAR[R.modF]; if (!M) { for (const d of R.dorm || []) d.destroy(); R.dorm = []; return; } let zi = R.inn.zIndex + .01;
      mobAt = MOBS[M.b] || {}; for (const k of M.ordem) { const e = mobAt[k] || 0, fs = arqMob(M.b, k, e);
        for (const f of fs) { const sp = new PIXI.Sprite(await tex(`px/b/${M.dir}/${f}.webp`)); sp.fn = f; sp.x = x0; sp.y = y0; sp.width = w; sp.scale.y = sp.scale.x; sp.zIndex = zi; zi += .001; sp.alpha = 0; sp.visible = false; mundo.addChild(sp); eds.push(sp); R.camadas.push(sp); } }
      if (M.frente && M.ordem.some(k => (mobAt[k] || 0) >= 1)) { const sp = new PIXI.Sprite(await tex(`px/b/${M.dir}/${M.frente}.webp`)); sp.x = x0; sp.y = y0; sp.width = w; sp.scale.y = sp.scale.x; sp.zIndex = zi + .02; sp.alpha = 0; sp.visible = false; mundo.addChild(sp); eds.push(sp); R.camadas.push(sp); }
      if (M.b !== 'alojamento') { for (const d of R.dorm || []) d.destroy(); R.dorm = []; return; }
      if (R.zz) { const vagas = M.ordem.filter(k => k.startsWith('beliche') && (mobAt[k] || 0) >= 1).length * 2; R.zzMax = vagas; }
      // moradores dormindo nas camas (kit do GPT): interior → de baixo → estrado de cima → de cima → frente do beliche → parede
      for (const d of R.dorm || []) d.destroy(); R.dorm = [];
      const SLOT = { 1: [[171.8, 370.0], [171.8, 334.8], 'SW'], 2: [[201.3, 390.9], [201.3, 355.7], 'SW'], 3: [[230.8, 411.8], [230.8, 376.6], 'SW'], 4: [[295.7, 282.3], [295.7, 247.1], 'NE'], 5: [[325.3, 303.2], [325.3, 268.0], 'NE'], 6: [[354.8, 324.1], [354.8, 288.9], 'NE'] };
      const QUEM = ['agr-f', 'eng-m', 'pesquisadora', 'med-m', 'agr-m', 'eng-f', 'pesquisador', 'med-f', 'feminino', 'masculino'], k560 = w / 560;
      let pessoasN = op.grupo ? Object.values(op.grupo).reduce((a, b) => a + b, 0) : 12, q = 0;
      const camas = [1, 2, 3, 4, 5, 6].filter(b => (mobAt['beliche-' + b] || 0) >= 1).sort((a, b) => SLOT[a][0][1] - SLOT[b][0][1]);
      for (const b of camas) { const [lo, hi, dir] = SLOT[b], up = (mobAt['beliche-' + b] || 0) >= 2;
        const dorme = async ([px0, py0]) => { if (pessoasN-- <= 0) return; const at = await tex(`px/npc/dormir/${QUEM[q++ % QUEM.length]}.webp`), row = dir === 'NE' ? 0 : 1;
          const fr = [0, 1, 2, 3].map(c => new PIXI.Texture({ source: at.source, frame: new PIXI.Rectangle(c * 128, row * 160, 128, 160) })), sp = new PIXI.Sprite(fr[0]), idx = q - 1;
          tex(`px/npc/dormir/${QUEM[idx % QUEM.length]}-trans.webp`).then(tt => { sp.tr = [0, 1, 2].map(c => new PIXI.Texture({ source: tt.source, frame: new PIXI.Rectangle(c * 158, row * 198, 158, 198) })); }).catch(() => {}); sp.idx = idx;
          sp.anchor.set(.5); sp.width = 64; sp.height = 80; sp.x = x0 + px0 * k560; sp.y = y0 + py0 * k560; sp.zIndex = zi; zi += .001; sp.fr = fr; sp.ph = Math.random() * 4; sp.visible = false; mundo.addChild(sp); eds.push(sp); R.dorm.push(sp); };
        const mask = async f => { const sp = new PIXI.Sprite(await tex(`px/b/${M.dir}/${f}.webp`)); sp.x = x0; sp.y = y0; sp.width = w; sp.scale.y = sp.scale.x; sp.zIndex = zi; zi += .001; sp.alpha = 0; sp.visible = false; mundo.addChild(sp); eds.push(sp); R.camadas.push(sp); };
        await dorme(lo); await mask((up ? '' : 'basico-') + `beliche-${b}-superior`); await dorme(hi); await mask(`beliche-${b}-frente`); }
      if (camas.length) await mask0(R, M, x0, y0, w, zi);
    };
    const mask0 = async (R, M, x0, y0, w, zi) => { const sp = new PIXI.Sprite(await tex(`px/b/${M.dir}/parede-frente.webp`)); sp.x = x0; sp.y = y0; sp.width = w; sp.scale.y = sp.scale.x; sp.zIndex = zi + .01; sp.alpha = 0; sp.visible = false; mundo.addChild(sp); eds.push(sp); R.camadas.push(sp); };
    const poe = async (b, i) => { const R = BLD[b]; nivAt[b] = i; const [fx, fy, w] = ART[b], f = arq(b, i), [t1, t2] = await Promise.all([tex(f + '.webp'), tex(f + '-janelas.webp')]);
      const h = w * t1.height / t1.width; for (const [s, t] of [[R.im, t1], [R.jn, t2]]) { s.texture = t; s.x = R.dx - fx * w; s.y = R.dy - fy * h; s.width = w; s.scale.y = s.scale.x; }
      R.temInt = false; const fi = INTERIOR[f]; if (fi) { const [ti, tl] = await Promise.all([tex(fi + '.webp'), tex(MODULAR[f] ? `px/b/${MODULAR[f].dir}/${MODULAR[f].luz}.webp` : fi.includes('n3') ? fi + '-luzes-terreo.webp' : fi + '-luzes.webp')]); R.modF = MODULAR[f] ? f : null; await montaMob(R, R.dx - fx * w, R.dy - fy * h, w); for (const [s, t] of [[R.inn, ti], [R.lz, tl]]) { s.texture = t; s.x = R.dx - fx * w; s.y = R.dy - fy * h; s.width = w; s.scale.y = s.scale.x; } R.temInt = true; poeZ(R, fi, R.dx - fx * w, R.dy - fy * h, w); } else if (R.zz) { for (const z of R.zz) z.destroy(); R.zz = null; } };
    // ---- reator
    const RC = [904.68, 666.86], RZ = 692.93;
    const RN = [[.5, .78, 280, 0], [.5, .78, 280, .6], [.5, .89, 280, .7], [.5, .89, 280, 1]];
    const cab = sprite(await tex('px/b/reator/cabos-n1.webp'), RC[0] - 140, RC[1] - .78 * 280, 280, 2.5), cabE = sprite(await tex('px/b/reator/cabos-n1-emi.webp'), RC[0] - 140, RC[1] - .78 * 280, 280, 2.6, { blend: 'add' });
    const RB = sprite(PIXI.Texture.EMPTY, 0, 0, 0, RZ), RE = sprite(PIXI.Texture.EMPTY, 0, 0, 0, RZ + .3, { blend: 'add' }); eds.push(cab, RB);
    let rEst = 1, rInt = .6;
    const reator = async i => { rEst = i; const [ax, ay, w, o] = RN[i];
      const [tb, te] = await Promise.all([tex(`px/b/reator/n${Math.max(1, i)}p.webp`), tex(`px/b/reator/n${Math.max(1, i)}p-nucleo.webp`)]);
      for (const [s, t] of [[RB, tb], [RE, te]]) { const hh = w * t.height / t.width; s.texture = t; s.x = RC[0] - ax * w; s.y = RC[1] - ay * hh; s.width = w; s.height = hh; } rInt = o; if (typeof syncReat === 'function') syncReat(); };
    const gradiente = (cores, w = 128, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); cores.forEach(([p, cor]) => gr.addColorStop(p, cor)); g.fillStyle = gr; g.fillRect(0, 0, w, h); return PIXI.Texture.from(c); };
    const REATOR = sprite(gradiente([[0, 'rgba(120,250,245,.8)'], [.55, 'rgba(60,210,230,.2)'], [.72, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']]), RC[0] - 150, RC[1] - 80, 0, 3, { blend: 'screen', alpha: 0 }); REATOR.width = 300; REATOR.height = 170; halos.push(REATOR);

    // ---- hangar, elevadores e escadas
    const st = id => dk.structures.find(s => s.id === id), base = r => px(r.x + r.w / 2, r.y + r.h);
    { const r = st('HANGAR').rect, [, cy] = base(r), dx = 1556.88, dy = 1128.03, w = 340, x = dx - .37951 * w, y = dy - .5648 * w, [t1, t2] = await Promise.all([tex('hangar-pint.webp'), tex('hangar-pint-janelas.webp')]);
      const im = sprite(t1, x, y, w, Math.round(cy)), jn = sprite(t2, x, y, w, Math.round(cy) + .2, { alpha: 0 }); eds.push(im); jans.push([jn, .3]); BLD.hangar = { im, jn, dx, dy, fixo: true }; }
    // elevadores e escadas novos (kit Mobilidade V32): 4 quadros de porta nos elevadores; no Deck 2 as escadas são de descida
    const MOB = { E1: ['elevador-lateral', [492.73, 905.99], 1106.27], E2: ['elevador-lateral', [1369.42, 286.07], 486.35], E3: ['elevador-central', [849.11, 445.38], 645.65], S1: ['escada-interna', [403.38, 512.57], 712.85], S2: ['escada-externa', [1518.67, 733.43], 933.71] };
    const MOBT = {}, mobTex = async n => MOBT[n] || (MOBT[n] = await tex(`px/b/v32/${n}.webp`));
    const ELEV = {}, ELEVD = [{}, {}, {}], portas = {};
    const fazMob = async (id, di) => { const [a, tl, sy] = MOB[id], el = id[0] === 'E', fs = el ? await Promise.all([0, 1, 2, 3].map(k => mobTex(`${a}-porta-${k}`))) : [await mobTex(di === 2 ? `${a}-descida` : a)];
      const sp = new PIXI.Sprite(fs[0]); sp.x = tl[0]; sp.y = tl[1]; sp.width = sp.height = 256; sp.zIndex = Math.round(sy); sp.fs = fs; sp.fq = 0; return sp; };
    // placa "⇅ Andares" em cima dos elevadores e escadas: deixa claro que eles levam aos outros andares
    const PLACAS = [], placaAndar = (pai, sp, id, di) => { if (!DECKS) return; const c = new PIXI.Container(), g = new PIXI.Graphics(), txt = id[0] === 'E' ? '⇅ Elevador' : (di === 2 ? '↓ Escada' : di === 0 ? '↑ Escada' : '⇅ Escada'), tx = texto(txt, 19, '#fff4dc');
      tx.anchor.set(.5); const w = tx.width + 26; g.roundRect(-w / 2, -17, w, 34, 17).fill({ color: 0x0c2230, alpha: .92 }).stroke({ width: 3, color: 0xd9a441 }); g.poly([-7, 16, 7, 16, 0, 26]).fill(0xd9a441); c.addChild(g, tx);
      c.x = sp.x + 128; c.y = sp.y + (id[0] === 'E' ? 8 : 60); c.zIndex = 3880; c.fa = Math.random() * 6; c.y0 = c.y; pai.addChild(c); PLACAS.push(c); };
    for (const id of Object.keys(MOB)) { const sp = await fazMob(id, 0); mundo.addChild(sp); eds.push(sp); ELEV[id] = sp; ELEVD[0][id] = sp; placaAndar(mundo, sp, id, 0); }
    const porta = (id, di = dAt) => { if (id[0] !== 'E') return; portas[di + id] = t + 1.8; };
    const animaPortas = dt => { for (let di = 0; di < 3; di++) for (const id of ['E1', 'E2', 'E3']) { const sp = ELEVD[di][id]; if (!sp) continue; const alvo = (portas[di + id] || 0) > t ? 3 : 0; sp.acc = (sp.acc || 0) + dt; if (sp.acc < .105 || sp.fq === alvo) { if (sp.fq === alvo) sp.acc = 0; continue; } sp.acc = 0; sp.fq += Math.sign(alvo - sp.fq); sp.texture = sp.fs[sp.fq]; } };
    // ---- decks 1 e 2 (teste): piso do Deck 0 reaproveitado com outra cor, reator atravessando as lajes, elevadores e escadas
    const ANDAR_COR = [0xffffff, 0xb8cbe2, 0xe9c9a6], ANDAR_NOME = ['Deck 0 · Comunidade e agrofloresta', 'Deck 1 · Ciência e produção', 'Deck 2 · Exploração e segurança'], andarReat = [];
    if (DECKS) for (const di of [1, 2]) { const A = new PIXI.Container(); A.zIndex = 3950; A.sortableChildren = true; A.visible = false; mundo.addChild(A); ANDAR[di] = A;
      const fundo = new PIXI.Graphics(); fundo.rect(-3000, -3000, 8160, 7629).fill(0x070d16); fundo.zIndex = -10; A.addChild(fundo);
      const chaoT = V2 ? [] : await Promise.all(CAM.chao.map(b => tex('px/' + b[2])));
      if (!V2) CAM.chao.forEach((b, k) => { const sp = new PIXI.Sprite(chaoT[k]); sp.x = b[0]; sp.y = b[1]; sp.width = b[3]; sp.height = b[4]; sp.tint = ANDAR_COR[di]; sp.zIndex = -5; A.addChild(sp); });
      const lg = new PIXI.Graphics(); lg.zIndex = -4; A.addChild(lg);
      for (const l of P.decks[di].lots) { if (LOTE[l.id]) continue; const f = l.footprint, c = [[f.x, f.y], [f.x + f.w, f.y], [f.x + f.w, f.y + f.h], [f.x, f.y + f.h]].map(q => px(...q));
        const xs = c.map(q => q[0]), tl = await tex('px/b/lote2/vazio.webp'), sl = new PIXI.Sprite(tl); sl.anchor.set(.5, .51); sl.x = (c[0][0] + c[2][0]) / 2; sl.y = (c[0][1] + c[2][1]) / 2;
        sl.scale.set((Math.max(...xs) - Math.min(...xs)) * 1.02 / tl.width); sl.tint = 0x8d99a3; sl.alpha = .9; sl.zIndex = -3; A.addChild(sl); }   // lote modular apagado, à espera de prédio
      for (const f of P.decks[di].fixtures || []) { if (f.type !== 'public_light') continue; const [gx, gy] = f.groundPixel || px(f.x, f.y);   // postes acesos também nos decks de cima
        const hl = sprite(tHalo, gx - 75, gy - 53, 150, 2, { blend: 'screen', alpha: 0, vel: 2 }); A.addChild(hl); halos.push(hl);
        const g = new PIXI.Graphics(); g.ellipse(0, 0, 5, 3).fill(0x736a57); g.moveTo(0, 0).lineTo(0, -24).stroke({ width: 3, color: 0x967347 }); g.ellipse(0, -25, 4, 3).fill(0xffe0a1); g.x = gx; g.y = gy; g.zIndex = Math.round(gy); A.addChild(g); eds.push(g); }
      for (const id of Object.keys(MOB)) { const c = await fazMob(id, di); A.addChild(c); ELEVD[di][id] = c; placaAndar(A, c, id, di); }
      const rb = new PIXI.Sprite(PIXI.Texture.EMPTY); rb.zIndex = RZ; A.addChild(rb); andarReat.push(rb); }
    const syncReat = () => { for (const s2 of andarReat) { s2.texture = RB.texture; s2.x = RB.x; s2.y = RB.y; s2.width = RB.width; s2.height = RB.height; } };
    for (const b in BLD) { const R = BLD[b]; if (R.deck && ANDAR[R.deck]) for (const k of ['im', 'jn', 'inn', 'lz']) ANDAR[R.deck].addChild(R[k]); }

    // ---- mobiliário 3D (kit interativo) e pontos de parada dos moradores
    const BRISA = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MOV = [['J1', 'banco-r000', 53.0, 42.2], ['J1', 'arvore-sombra-r000', 55.0, 46.5], ['J2', 'mesa-bancos-r000', 66.0, 67.0], ['J2', 'banco-r270', 69.6, 67.5], ['J2', 'arbusto-florido-r000', 65.0, 71.6],
      ['J3', 'fonte-r000', 35.9, 91.0], ['J3', 'arbusto-florido-r000', 41.6, 89.3], ['J3', 'arbusto-florido-r180', 41.6, 92.7]];
    const COPA = { 'arvore-sombra-r000': .62, 'arbusto-florido-r000': .55, 'arbusto-florido-r180': .55 }, malhas = [], PONTOS = { J1: [], J2: [], J3: [] };
    // sombra de contato (uma textura só, reaproveitada por todos) e árvores que balançam com o vento (malha deformada)
    const SOMBRA_T = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(64, 32, 2, 64, 32, 62); g.addColorStop(0, 'rgba(18,32,26,.72)'); g.addColorStop(.5, 'rgba(18,32,26,.36)'); g.addColorStop(1, 'rgba(20,35,29,0)'); q.save(); q.scale(1, .5); q.fillStyle = g; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.restore(); return PIXI.Texture.from(c); })();
    const SOMBRAS = [], somb = (parent, w, x = 0, y = 0, z = 0) => { const sh = new PIXI.Sprite(SOMBRA_T); sh.anchor.set(.38, .45); sh.width = w; sh.height = w * .5; sh.x = x; sh.y = y; sh.zIndex = z; (parent || mundo).addChild(sh); SOMBRAS.push(sh); return sh; };   // sol vem do alto à esquerda: sombra puxada para a direita
    const arvoreViva = (t2, gx, gy, size, ay, parent, fase, lim = .62) => { if (!BRISA) { const sp = new PIXI.Sprite(t2); sp.anchor.set(.5, ay); sp.x = gx; sp.y = gy; sp.width = sp.height = size; (parent || mundo).addChild(sp); return sp; }
      const m = new PIXI.MeshPlane({ texture: t2, verticesX: 6, verticesY: 8 }); m.tam = (sz) => { m.scale.set(sz / t2.width); m.x = gx - .5 * sz; m.y = gy - ay * sz; }; m.tam(size); (parent || mundo).addChild(m);
      const buf = m.geometry.getAttribute('aPosition').buffer; malhas.push({ buf, orig: Float32Array.from(buf.data), H: t2.height, lim, fase, per: 5.6 + Math.random() * 1.3 }); return m; };
    for (const [jd, n, x, y] of MOV) { const [gx, gy] = px(x, y), t = await tex(`px/b/m3d/${n}.webp`), w = 120, ox = gx - .5 * w, oy = gy - .7 * w; somb(mundo, n.startsWith('arvore') ? 120 : n.startsWith('arbusto') ? 60 : 76, gx, gy + 2, Math.round(gy) - 3);
      if (BRISA && COPA[n]) { const m = new PIXI.MeshPlane({ texture: t, verticesX: 6, verticesY: 8 }); m.x = ox; m.y = oy; m.scale.set(w / t.width); m.zIndex = Math.round(gy); mundo.addChild(m); eds.push(m);
        const buf = m.geometry.getAttribute('aPosition').buffer; malhas.push({ buf, orig: Float32Array.from(buf.data), H: t.height, lim: COPA[n], fase: Math.random() * 6, per: 5.8 + Math.random() * 1.1 }); }
      else eds.push(sprite(t, ox, oy, w, Math.round(gy)));
      const a = M3D[n]; if (!a) continue; const gz = Math.round(gy);
      // camadas de frente/meio (o morador sentado fica entre o assento e o encosto/braço da frente)
      if (!COPA[n] && (a.seats || []).length) { const ord = a.drawOrder || []; if (ord.includes('meio')) eds.push(sprite(await tex(`px/b/m3d/${n}-meio.webp`), ox, oy, w, gz + 1)); eds.push(sprite(await tex(`px/b/m3d/${n}-frente.webp`), ox, oy, w, gz + 2)); }
      for (const it of a.interactions || []) PONTOS[jd].push({ x: x + it.positionWorld[0], y: y + it.positionWorld[1], f: it.facingWorld, tipo: it.type, dir: it.facingCamera });
      for (const st of a.seats || []) if (st.approachWorld) PONTOS[jd].push({ x: x + st.approachWorld[0], y: y + st.approachWorld[1], f: st.facingWorld, tipo: n.startsWith('fonte') ? 'borda' : 'assento',   /* borda da fonte: por enquanto fica em pé (o encaixe sentado precisa de ajuste) */ dir: st.facingCamera, sx: x + st.positionWorld[0], sy: y + st.positionWorld[1], sh: st.seatHeightWorld || 1.35, sz: gz + (st.row === 'far' ? .5 : st.row === 'near' ? 1.5 : 1) }); }

    // ---- balões de fala dos moradores (como no WOS: aparecem quando a câmera está perto)
    const FALAS0 = ['Que bom ter um teto de novo.', 'Sinto falta da chuva da Terra…', 'Olha a luz dos espelhos!', 'Andar aqui é mais leve, né?', 'Um dia a gente volta pra Terra.', 'Esse cheiro de terra molhada me lembra casa.', 'Bom dia, liderança!', 'Ouvi dizer que vem mais gente na próxima nave.', 'A capivara passou de novo perto da lagoa!', 'Vamos plantar mais árvores?'];
    const balao = new PIXI.Container(); balao.zIndex = 3900; balao.visible = false; mundo.addChild(balao);
    const bBg = new PIXI.Graphics(), bTx = new PIXI.Text({ text: '', style: { fontFamily: 'system-ui, sans-serif', fontSize: 17, fontWeight: '700', fill: '#2a2f36', align: 'center', wordWrap: true, wordWrapWidth: 210, lineHeight: 21 } }); bTx.anchor.set(.5, 1); balao.addChild(bBg, bTx);
    let balaoP = null, balaoAte = 0, balaoProx = 4;
    const falaBalao = () => { if (Z < .75) return; const vis = pessoas.filter(p => p.s.visible !== false && (p.deck || 0) === dAt && !p.noElev && !p.dentro && !String(p.k).startsWith('faisca') && NPCM.every(m => !m.p || Math.hypot(m.p.s.x - p.s.x, m.p.s.y - p.s.y) > 120)).filter(p => { const gx = p.s.x * Z + cx, gy = p.s.y * Z + cy; return gx > 125 && gx < W() - 125 && gy > 230 && gy < H() - 120; });
      if (!vis.length) return; balaoP = vis[Math.floor(Math.random() * vis.length)]; const L = (op.falas && op.falas()) || []; const lista = L.length && Math.random() < .6 ? L : FALAS0;
      bTx.text = lista[Math.floor(Math.random() * lista.length)]; const w = Math.max(90, bTx.width + 26), h = bTx.height + 18;
      bBg.clear().roundRect(-w / 2, -h - 12, w, h, 16).fill({ color: 0xffffff, alpha: .96 }).stroke({ width: 2, color: 0x2a2f36, alpha: .25 }).poly([-8, -13, 8, -13, 0, -2]).fill({ color: 0xffffff, alpha: .96 });
      bTx.y = -21; balao.visible = true; balao.alpha = 0; balaoAte = t + 4.5; };
    const atualizaBalao = dt => { balaoProx -= dt; if (balaoProx <= 0) { balaoProx = 6 + Math.random() * 6; if (!balao.visible) falaBalao(); }
      if (!balao.visible || !balaoP) return; { const gx = balaoP.s.x * Z + cx, lim = 125; balao.x = balaoP.s.x + (gx < lim ? (lim - gx) / Z : gx > W() - lim ? (W() - lim - gx) / Z : 0); } balao.y = balaoP.s.y - 68; balao.scale.set(1 / Math.max(.8, Math.min(1.6, Z)));
      balao.alpha = t > balaoAte ? Math.max(0, balao.alpha - dt * 3) : Math.min(1, balao.alpha + dt * 4); if (t > balaoAte && balao.alpha <= 0) balao.visible = false; };

    // ---- água animada: lagoa do fundo e fonte da praça
    const aguas = []; try { const at = async (n, c) => { const b = await tex(`px/b/agua/${n}.webp`), w = b.width / 4, h = b.height / 4; return Array.from({ length: 16 }, (_, i) => new PIXI.Texture({ source: b.source, frame: new PIXI.Rectangle((i % 4) * w, Math.floor(i / 4) * h, w, h) })); };
      const [LO, LR, FO] = V2 ? [null, null, await at('fonte')] : await Promise.all([at('lagoa-ondulacoes'), at('lagoa-reflexos'), at('fonte')]);
      if (!V2) for (const [fr, z] of [[LO, .5], [LR, .6]]) { const s = new PIXI.Sprite(fr[0]); s.x = 265; s.y = 125; s.width = 280; s.height = 160; s.zIndex = z; mundo.addChild(s); aguas.push({ s, fr, refl: fr === LR, so: 3 }); }
      if (!V2) { const OG = await at('ondulacao'); for (const [x, y, w] of [[360, 200, 110], [420, 222, 80]]) { const s = new PIXI.Sprite(OG[0]); s.anchor.set(.5); s.x = x; s.y = y; s.width = w; s.height = w * 2 / 3; s.alpha = .7; s.zIndex = .5; mundo.addChild(s); aguas.push({ s, fr: OG, so: 2 }); } }
      for (const [, n, x, y] of MOV) if (n === 'fonte-r000') { const [gx, gy] = px(x, y), s = new PIXI.Sprite(FO[0]); s.x = gx - 60; s.y = gy - 84; s.width = s.height = 120; s.zIndex = Math.round(gy) + 1.2; mundo.addChild(s); aguas.push({ s, fr: FO }); }
    } catch (e) { console.warn('água', e); }

    // ---- rampas de acesso do deck para a agrofloresta (1 e 2 nos fundos, 3 e 4 na frente)
    const RAMPAS = [[1, 560, 530, .704689, .594494, .9], [2, 1560, 434, .295311, .594494, .9], [3, 600, 1104, .704689, .305021, 0], [4, 1900, 996, .295311, .305021, 0]];
    if (!V2) for (const [n, x, y, ax, ay, z] of RAMPAS) { const sp = new PIXI.Sprite(await tex(`px/b/agro/acesso-${n}.webp`)); sp.anchor.set(ax, ay); sp.width = sp.height = 220; sp.x = x; sp.y = y; sp.zIndex = z || Math.round(y) + 30; sp.isRampa = true; mundo.addChild(sp); eds.push(sp); }
    await aplicaAgro();

    // ---- vegetação animada na borda do deck (no lugar da antiga grade)
    const vegs = []; if (!V2) try { const BORDA = await fetch(BASE + 'px/borda.json?v=2').then(r => r.json()), VEG = ['frutifera', 'arbusto-florido', 'bananeira', 'folhagem', 'arbusto-florido', 'folhagem'], FR = {};
      for (const id of new Set(VEG)) { const b = await tex(`px/b/veg/${id}.webp`); FR[id] = Array.from({ length: 12 }, (_, i) => new PIXI.Texture({ source: b.source, frame: new PIXI.Rectangle((i % 4) * 256, Math.floor(i / 4) * 256, 256, 256) })); }
      BORDA.forEach(([gx, gy], i) => { if (RAMPAS.some(r => Math.hypot(r[1] - gx, r[2] - gy) < 75)) return; const id = VEG[(i * 7 + (i >> 2)) % VEG.length], s = new PIXI.Sprite(FR[id][0]); s.anchor.set(.5, .78); s.scale.set(190 / 256 * (.85 + .3 * ((i * 37) % 10) / 10)); s.x = gx; s.y = gy; s.zIndex = Math.round(gy); mundo.addChild(s); eds.push(s); vegs.push({ s, id, fr: FR[id], f: (i * 5) % 12, q: -1 }); }); } catch (e) { console.warn('vegetação', e); }

    // ---- fauna: capivaras na agrofloresta, borboletas nas flores, araras de passagem
    let fauna = () => {}; if (!V2) try {   // fauna antiga (fora: só a nova, V18–V23)
 const PT = await fetch(BASE + 'px/fauna.json?v=1').then(r => r.json()), G = new Set(PT.map(p => p[0] + ',' + p[1]));
      const atl = async (n, cols) => { const b = await tex(`px/b/fauna/${n}.webp`); return Array.from({ length: 4 }, (_, r) => Array.from({ length: cols }, (_, c) => new PIXI.Texture({ source: b.source, frame: new PIXI.Rectangle(c * 160, r * 160, 160, 160) }))); };
      const [CW, CI, AR, BO] = V2 ? [null, null, await atl('arara', 8), null] : await Promise.all([atl('capivara', 8), atl('capivara-idle', 1), atl('arara', 8), atl('borboleta', 8)]);
      const dirDe = (dx, dy) => dx >= 0 ? (dy >= 0 ? 0 : 1) : (dy < 0 ? 2 : 3), rnd = (a, b) => a + Math.random() * (b - a), noGrid = (x, y) => G.has(Math.round((x - 60) / 36) * 36 + 60 + ',' + (Math.round((y - 60) / 36) * 36 + 60));
      livre = noGrid;
      const caps = [], lago = PT.filter(p => p[2] === 'b' && p[0] < 800), frente = PT.filter(p => p[2] === 'f');
      for (let i = 0; i < 0; i++) { const pool = i < 3 ? lago : frente; if (!pool.length) continue; const p0 = pool[Math.floor(Math.random() * pool.length)], s = new PIXI.Sprite(CI[0][0]); s.anchor.set(.5, .72); s.scale.set(.75); s.x = p0[0]; s.y = p0[1]; mundo.addChild(s); eds.push(s); caps.push({ s, lado: p0[2], d: Math.floor(Math.random() * 4), espera: rnd(1, 6), alvo: null }); }
      const novoAlvo = c => { for (let k = 0; k < 12; k++) { const q = PT[Math.floor(Math.random() * PT.length)]; if (q[2] !== c.lado) continue; const dx = q[0] - c.s.x, dy = q[1] - c.s.y; if (Math.hypot(dx, dy) > 260 || Math.hypot(dx, dy) < 40) continue; let ok = true; for (let f = .25; f < 1; f += .25) if (!noGrid(c.s.x + dx * f, c.s.y + dy * f)) { ok = false; break; } if (ok) return q; } return null; };
      const flores = vegs.filter(v => v.id === 'arbusto-florido').map(v => [v.s.x, v.s.y]); for (const [, n, x, y] of MOV) if (n.startsWith('arbusto')) flores.push(px(x, y));
      const borbs = []; window.__flores = flores; for (let i = 0; i < 0; i++) { const c = flores[Math.floor(Math.random() * flores.length)], s = new PIXI.Sprite(BO[0][0]); s.anchor.set(.5); s.scale.set(.5); mundo.addChild(s); eds.push(s); borbs.push({ s, c, r: rnd(18, 34), w: rnd(.5, .9), f: rnd(0, 6), h: rnd(22, 40), px: c[0], py: c[1] }); }
      const araras = []; let prox = rnd(4, 12); window.__fauna = { caps, borbs, araras };
      fauna = dt => { const h = horaJogo(), dia = h >= 6 && h < 19;
        for (const c of caps) { c.s.visible = c.lado === 'b' ? est.A >= 2 : (est.C >= 2 || est.D >= 2); if (c.espera > 0) { c.espera -= dt; c.s.texture = CI[c.d][0]; if (c.espera <= 0) { c.alvo = novoAlvo(c); if (!c.alvo) c.espera = rnd(2, 5); } }
          else if (c.alvo) { const dx = c.alvo[0] - c.s.x, dy = c.alvo[1] - c.s.y, L = Math.hypot(dx, dy), v = 14 * dt; if (L <= v) { c.s.x = c.alvo[0]; c.s.y = c.alvo[1]; c.alvo = null; c.espera = rnd(4, 14); } else { c.s.x += dx / L * v; c.s.y += dy / L * v; c.d = dirDe(dx, dy); c.s.texture = CW[c.d][Math.floor(t * 8) % 8]; } }
          c.s.zIndex = Math.round(c.s.y); }
        for (const b of borbs) { b.s.visible = dia; if (!dia) continue; const a = t * b.w + b.f, x = b.c[0] + b.r * Math.cos(a) + 8 * Math.sin(a * 2.3), y = b.c[1] + b.r * .5 * Math.sin(a * 1.3);
          b.s.x = x; b.s.y = y - b.h - 6 * Math.sin(t * 3 + b.f); b.s.zIndex = Math.round(y) + 6; b.s.texture = BO[dirDe(x - b.px, y - b.py)][Math.floor(t * 10 + b.f) % 8]; b.px = x; b.py = y; }
        prox -= dt; if (prox <= 0 && dia && est.B >= 2 && prospV >= 90 && araras.length < 2) { prox = rnd(14, 30); const esq = Math.random() < .5, y0 = rnd(150, 1300), s = new PIXI.Sprite(AR[0][0]); s.anchor.set(.5); s.scale.set(.9); s.zIndex = 3500; mundo.addChild(s);
          const vx = (esq ? 1 : -1) * rnd(90, 120), vy = rnd(-.55, .55) * Math.abs(vx); s.x = esq ? -60 : 2220; s.y = y0; araras.push({ s, vx, vy, d: dirDe(vx, vy), f: rnd(0, 8) }); }
        for (let i = araras.length - 1; i >= 0; i--) { const a = araras[i]; a.s.x += a.vx * dt; a.s.y += a.vy * dt + 4 * Math.sin(t * 2 + a.f) * dt; a.s.texture = AR[a.d][Math.floor(t * 8 + a.f) % 8]; a.s.tint = corNoite;
          if (a.s.x < -100 || a.s.x > 2260 || a.s.y < -100 || a.s.y > 1730) { a.s.destroy(); araras.splice(i, 1); } } };
    } catch (e) { console.warn('fauna', e); }

    // ---- mapa novo (Art Studio do GPT): chão do deck desenhado, floresta em volta, zonas A–D, vestíbulos, flora e pergolados
    let flora2 = () => {}; const AV2 = { arv: [], flor: [], lag: null, zonas: {} };
    const urlV2 = n => BASE + 'px/v2/' + n;
    const P2 = (x, y) => px(x, y);
    const chaoV2 = di => { const deck = P.decks[di], c = document.createElement('canvas'), K = .5; c.width = 2160 * K; c.height = 1629 * K; const q = c.getContext('2d'), S = window.SeedSurface; q.scale(K, K);   // meia resolução: cabe na memória do iPhone
      const poly = (pts, fill, stroke, w = 1) => { q.beginPath(); pts.forEach((p2, i) => i ? q.lineTo(...p2) : q.moveTo(...p2)); q.closePath(); if (fill) { q.fillStyle = fill; q.fill(); } if (stroke) { q.strokeStyle = stroke; q.lineWidth = w; q.stroke(); } };
      const ell = (x, y, rx, ry, col) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); q.fillStyle = col; q.fill(); };
      const road = (a, b, w, fill) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (!l) return; const nx = -dy / l * w / 2, ny = dx / l * w / 2; poly([P2(a.x + nx, a.y + ny), P2(b.x + nx, b.y + ny), P2(b.x - nx, b.y - ny), P2(a.x - nx, a.y - ny)], fill); };
      const rp = r => [P2(r.x, r.y), P2(r.x + r.w, r.y), P2(r.x + r.w, r.y + r.h), P2(r.x, r.y + r.h)];
      const hull = []; for (let x = 1; x <= 119; x += 2) hull.push(P2(x, -13 + 9 * (1 - ((x - 60) / 60) ** 2))); hull.push(P2(119, -13 + 9 * (1 - ((119 - 60) / 60) ** 2))); for (let y = -10; y < 110; y += 2) hull.push(P2(119, y)); for (let x = 119; x >= 1; x -= 2) hull.push(P2(x, 110 + 9 * (1 - ((x - 60) / 60) ** 2))); for (let y = 110; y > -13; y -= 2) hull.push(P2(1, y));
      poly(hull.map(([x, y]) => [x, y + 18]), '#345258', '#be905d', 3); poly(hull, di === 0 ? '#789b56' : '#b6b1a0', '#cfb489', 6); q.save(); poly(hull); q.clip();
      if (di === 0) { q.fillStyle = S.pattern(q, 'grass'); q.fillRect(0, 0, 2160, 1629); const lg = q.createLinearGradient(140, 200, 1900, 1460); lg.addColorStop(0, '#e5dca530'); lg.addColorStop(.47, '#e0d18c08'); lg.addColorStop(1, '#244c3539'); q.fillStyle = lg; q.fillRect(0, 0, 2160, 1629);
        let sd = 2731; const rnd = () => ((sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296); for (let i = 0; i < 380; i++) { const x = rnd() * 2160, y = rnd() * 1629, r = 55 + rnd() * 114, gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? '#d5dca40c' : '#305b301a'); gr.addColorStop(1, '#00000000'); ell(x, y, r, r * .7, gr); } }
      else for (let x = 0; x < 122; x += 3) for (let y = -14; y < 120; y += 3) { const v = ((x * 19 + y * 47) % 7 + 7) % 7; poly(rp({ x, y, w: 3, h: 3 }), ['#c0b7a2', '#bab6a6', '#c8beaa', '#c2bba9', '#bdb9a7', '#c5bdab', '#c0bba7'][v], '#a9a89b', .7); }
      for (const [sc, col] of [[1.18, '#4c664975'], [1.08, '#aa936b'], [.98, '#e2d1ab'], [.8, S.pattern(q, 'stone')]]) for (const e of P.edges) { if (e.type !== 'walk' || P.nodes[e.a].deck !== di || P.nodes[e.b].deck !== di) continue; const a = P.nodes[e.a], b = P.nodes[e.b], w = (e.width || 2.6) * sc; road(a, b, w, col); for (const n of [a, b]) { const [x, y] = P2(n.x, n.y); ell(x, y, w * 5.79, w * 4.097, col); } }
      for (const l of deck.lots) { const r = l.footprint, jard = di === 0 && ['L01', 'L07', 'L09'].includes(l.id) && !LOTE[l.id];
        if (jard) { const [x, y] = P2(r.x + r.w * .5, r.y + r.h * .5); road({ x: r.x + r.w / 2, y: r.y + r.h }, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, 1.7, '#cdb791'); ell(x, y, 19, 10, '#aa895b'); }
        else if (di !== 0 || LOTE[l.id]) poly(rp(r), S.pattern(q, 'ceramic'), '#9e8864', 1.2); }
      for (const sp of deck.publicSpaces) { const r = sp.rect; road({ x: r.x + r.w / 2, y: r.y }, { x: r.x + r.w / 2, y: r.y + r.h }, 1.8, '#cab795'); }
      if (di === 0 && AGRO) for (const g of AGRO.gates) { const a = P.nodes[g.entry], b = { x: g.center[0], y: g.center[1] }; if (!a) continue; road(a, b, 4.6, '#b79765'); road(a, b, 4, '#c7baa0'); }
      const pl = deck.structures.find(x => x.id === 'plaza'); if (pl) { const [x, y] = pl.groundCenterPixel; ell(x, y, 85, 56, '#b39b76'); ell(x, y, 81, 52, '#d8c7a5'); ell(x, y, 76, 48, S.pattern(q, 'stone')); }
      q.restore(); poly(hull, null, '#bd935d', 5);
      for (let i = 0; i < hull.length; i += 3) { const a = hull[i], b = hull[(i + 3) % hull.length]; if (di === 0 && AGRO && AGRO.gates.some(v => { const [x, y] = P2(...v.center); return Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y) < 33; })) continue;
        poly([a, b, [b[0], b[1] - 25], [a[0], a[1] - 25]], '#9de1d62b', '#c5e6d77c', 1); q.beginPath(); q.moveTo(...a); q.lineTo(a[0], a[1] - 25); q.strokeStyle = '#b18c58'; q.lineWidth = 2.3; q.stroke(); q.beginPath(); q.moveTo(a[0], a[1] - 25); q.lineTo(b[0], b[1] - 25); q.strokeStyle = '#cda575'; q.lineWidth = 2; q.stroke(); }
      const tx = PIXI.Texture.from(c); tx.meio = true; return tx; };
    let AGRO = null;
    if (V2) try {
      const [AG, FLO, PER] = await Promise.all(['agrofloresta-v15.json', 'flora-v10-overlay.json', 'pergolados-v11.json'].map(f => fetch(urlV2(f)).then(r => r.json()))); AGRO = AG;
      // floresta e chão já vêm prontos em imagens (tools/gera-mapa-v2.html): o celular não desenha nada, só carrega
      { const tb = await tex('px/v2/bioma-fundo.webp'), bf = new PIXI.Sprite(tb); bf.x = WB[0]; bf.y = WB[1]; bf.width = WB[2] - WB[0]; bf.height = WB[3] - WB[1]; bf.zIndex = -2; mundo.addChild(bf); eds.push(bf);
        // dos decks de cima também se vê a floresta: o domo é de vidro (mesma textura, sem gastar memória)
        for (const di of [1, 2]) if (ANDAR[di]) { const c2 = new PIXI.Sprite(tb); c2.x = WB[0]; c2.y = WB[1]; c2.width = WB[2] - WB[0]; c2.height = WB[3] - WB[1]; c2.zIndex = -9; c2.tint = 0xc8d2cc; ANDAR[di].addChild(c2); } }
      // chão do Deck 0
      const ch0 = new PIXI.Sprite(await tex('px/v2/chao-d0.webp')); ch0.width = 2160; ch0.height = 1629; ch0.zIndex = .9; mundo.addChild(ch0); eds.push(ch0);
      for (const di of [1, 2]) if (ANDAR[di]) { const cf = new PIXI.Sprite(await tex(`px/v2/chao-d${di}.webp`)); cf.width = 2160; cf.height = 1629; cf.zIndex = -5; ANDAR[di].addChild(cf); }
      esp.visible = false; chao.visible = false; for (const c of [vF, vFe, vfe]) c.visible = false;
      for (const a of 'ABCD') areaSp[a].visible = false; areaSp.A.renderable = areaSp.B.renderable = areaSp.C.renderable = areaSp.D.renderable = false;
      // zonas A–D (estágio da agrofloresta: 0 terra, 1–3 cada vez mais viva)
      const ZA = AG.zone_art; for (const g of AG.gates) { const r = g.zone, [zx, zy] = P2(r.x + r.w / 2, r.y + r.h / 2), sz = ZA.draw_size;
        const solo = new PIXI.Graphics(); solo.ellipse(zx, zy + 10, sz * .36, sz * .2).fill({ color: 0x7a5c3a, alpha: .55 }); solo.zIndex = .3; mundo.addChild(solo);
        const sp = new PIXI.Sprite(await tex('px/v2/' + g.asset.replace('.png', '.webp'))); sp.anchor.set(.5, ZA.anchor[1]); sp.x = zx; sp.y = zy; sp.width = sp.height = sz; sp.zIndex = .4; mundo.addChild(sp); eds.push(sp);
        const copias = []; for (const di of [1, 2]) if (ANDAR[di]) { const c2 = new PIXI.Sprite(sp.texture); c2.anchor.set(.5, ZA.anchor[1]); c2.x = zx; c2.y = zy; c2.width = c2.height = sz; c2.zIndex = -8; c2.tint = 0xc8d2cc; ANDAR[di].addChild(c2); copias.push(c2); }
        AV2.zonas[g.id] = { sp, solo, cx: zx, cy: zy, r: g.zone, copias };
        const ve = new PIXI.Sprite(await tex(`px/v2/vestibulo-${g.axis}.webp`)), [vx, vy] = P2(...g.center), vd = AG.gate_dimensions; ve.anchor.set(.5, vd.anchor[1]); ve.x = vx; ve.y = vy; ve.width = ve.height = vd.drawSize; ve.zIndex = Math.round(vy) + 1; mundo.addChild(ve); eds.push(ve);
        { const gAt = (d, c = 0) => g.axis === 'x' ? [g.center[0] + d * g.outSign, g.center[1] + c] : [g.center[0] + c, g.center[1] + d * g.outSign];
          const DO = AG.gate_dimensions.door_offset || 4.35, qy = P2(...gAt(-DO))[1], ry = P2(...gAt(DO))[1], atras = qy < ry ? -DO : DO;
          const mk = d => { const gr = new PIXI.Graphics(); gr.zIndex = ve.zIndex + (d === atras ? -.5 : .5); mundo.addChild(gr); eds.push(gr); return { gr, d, k: -1, led: 0 }; };
          PORTAS[g.id] = { g, gAt, int: mk(-DO), ext: mk(DO), aInt: 0, aExt: 0, kInt: 0, kExt: 0 }; }
        for (const nv of NEV[g.id]) { nv.bx = zx - 330 + (nv === NEV[g.id][0] ? 0 : 60); nv.by = zy - 300; nv.width = 680; nv.height = 520; nv.zIndex = zy + 240; } }
      // A (lagoa) e B (viveiro): três estágios desenhados, sem fauna (a fauna viva fica na camada própria); a lagoa madura muda com a estação
      const ZTX = {}; for (const [a, n] of [['A', 'lagoa'], ['B', 'viveiro']]) { ZTX[a] = {}; for (const e of [1, 2, 3]) ZTX[a][e] = await tex(`px/v3z/${n}-estagio-${e}.webp`); }
      ZTX.A.cheia = await tex('px/v3z/lagoa-cheia.webp'); ZTX.A.seca = await tex('px/v3z/lagoa-seca.webp');
      const texZona = (a, e2) => { const T = ZTX[a]; if (!T || !e2) return null; if (a === 'A' && e2 === 3) return CLIMA.est === 'cheia' ? T.cheia : CLIMA.est === 'seca' ? T.seca : T[3]; return T[e2]; };
      const zonaVis = () => { for (const a in AV2.zonas) { const Zn = AV2.zonas[a], e2 = est[a] || 0, tz = texZona(a, e2); Zn.sp.visible = e2 > 0; Zn.sp.alpha = tz ? 1 : [0, .55, .85, 1][e2];
        if (tz && Zn.sp.texture !== tz) { Zn.sp.texture = tz; Zn.sp.width = Zn.sp.height = ZA.draw_size; for (const c2 of Zn.copias) { c2.texture = tz; c2.width = c2.height = ZA.draw_size; } } for (const c2 of Zn.copias) { c2.visible = Zn.sp.visible; c2.alpha = Zn.sp.alpha; } Zn.sp.baseTint = tz ? 0xffffff : [0xffffff, 0xcab894, 0xe6e2cc, 0xffffff][e2]; Zn.solo.visible = e2 < 2; } };
      const am0 = agroMuda; agroMuda = () => { am0(); zonaVis(); }; zonaVis(); let estV = CLIMA.est; setInterval(() => { if (CLIMA.est !== estV) { estV = CLIMA.est; zonaVis(); } }, 4000);
      // poças nas ruas quando chove forte (aparecem e somem devagar, no chão, por baixo dos moradores)
      { const PT = await Promise.all([1, 2, 3].map(i => tex(`px/v3z/poca-${i}.webp`))), ruasP = Object.keys(NOS).filter(k => NOS[k].deck === 0 && NOS[k].role === 'street');
        const pocas = []; for (let i = 0; i < Math.min(14, ruasP.length); i++) { const n = NOS[ruasP[Math.floor(Math.random() * ruasP.length)]], [x, y] = px(n.x + (Math.random() - .5) * 3, n.y + (Math.random() - .5) * 3), sp = new PIXI.Sprite(PT[i % 3]); sp.anchor.set(.5); sp.x = x; sp.y = y; sp.scale.set(.15 + Math.random() * .2); sp.zIndex = .6; sp.alpha = 0; sp.a0 = .55 + Math.random() * .4; sp.atraso = Math.random() * .35; mundo.addChild(sp); pocas.push(sp); }
        pocasPasso = () => { const m = CLIMA.molhado; for (const sp of pocas) { const a = Math.max(0, Math.min(1, (m - sp.atraso) / .5)) * sp.a0; sp.alpha = a; sp.visible = a > .01; } }; }
      // lagoa de fauna (dentro da zona A)
      { const Zn = AV2.zonas.A; AV2.lag = [Zn.cx, Zn.cy - 66, 82, 48]; } for (const a in AV2.zonas) AREA_C['agro-' + a] = [AV2.zonas[a].cx, AV2.zonas[a].cy + 40];
      // rampas antigas, vegetação da borda e água da lagoa antiga saem
      for (const sp2 of mundo.children) if (sp2.isRampa) sp2.visible = false;
      for (const v of vegs) { v.s.visible = false; v.s.renderable = false; } vegs.length = 0;
      for (const a of aguas) if (a.s.zIndex < 1) { a.s.visible = false; a.s.renderable = false; }
      // flora decorativa do Deck 0: aparece por estágios conforme a prosperidade (estágio 1: 40%, 2: 60%, 3: 75%)
      const FL = { 'copa-tropical': ['px/v2/copa-tropical-refino.webp'], palmeira: ['px/v2/palmeira-refino.webp'], 'jacaranda-lilas': ['px/v2/jacaranda-lilas-refino.webp'], 'arbusto-laranja': ['px/v2/arbusto-laranja-refino.webp'],
        'arvore-sombra': ['px/b/m3d/arvore-sombra-r000.webp'], 'arbusto-florido': ['px/b/m3d/arbusto-florido-r000.webp'], ipe: ['px/v2/ipe-folhas.webp', 'px/v2/ipe-flores.webp'], acacia: ['px/v2/acacia-folhas.webp', 'px/v2/acacia-flores.webp'] };
      const plantas = [];
      for (const pl of FLO.plants) { const fs = FL[pl.kind]; if (!fs) continue; const [gx, gy] = P2(pl.x, pl.y), lim = [0, 40, 60, 75][pl.stage] + ((pl.x * 7 + pl.y * 3) % 6);
        const sps = [], fa = Math.random() * 6; for (const f of fs) { const sp = arvoreViva(await tex(f), gx, gy, pl.size, f.includes('m3d') ? .7 : .7004, mundo, fa, pl.kind.startsWith('arbusto') ? .5 : .6); sp.zIndex = Math.round(gy); sp.alpha = 0; eds.push(sp); sps.push(sp); }
        const shp = somb(mundo, pl.size * (pl.kind.startsWith('arbusto') ? .6 : .85), gx, gy + 2, Math.round(gy) - 3); shp.alpha = 0; shp.vivo = 1; sps.push(shp);
        plantas.push({ sps, lim }); if (pl.kind.startsWith('arbusto')) AV2.flor.push([gx, gy - 14]); else AV2.arv.push([gx, gy]); }
      // pergolados nos jardins J1 e J2
      const pd = PER.model, perg = [];
      for (const pc of PER.placements) { const [gx, gy] = P2(...pc.center), L = {}; for (const k of ['rear', 'young', 'lush', 'front']) { const sp = new PIXI.Sprite(await tex(`px/v2/pergolado-${k}.webp`)); sp.anchor.set(.5, pd.anchor[1]); sp.x = gx; sp.y = gy; sp.width = sp.height = pd.world_draw_size; sp.zIndex = Math.round(gy) + (k === 'rear' ? -40 : k === 'front' ? 40 : 41); sp.alpha = 0; mundo.addChild(sp); eds.push(sp); L[k] = sp; } perg.push(L); }
      flora2 = dt => { const k = dt / 2.5; for (const p2 of plantas) for (const sp of p2.sps) { const a = prospV >= p2.lim ? 1 : 0; sp.alpha += Math.sign(a - sp.alpha) * Math.min(Math.abs(a - sp.alpha), k); sp.visible = sp.alpha > .01; }
        for (const L of perg) for (const [kk, lim] of [['rear', 40], ['front', 40], ['young', 60], ['lush', 75]]) { const sp = L[kk], a = prospV >= lim ? 1 : 0; sp.alpha += Math.sign(a - sp.alpha) * Math.min(Math.abs(a - sp.alpha), k); sp.visible = sp.alpha > .01; } };
      window.__v2 = AV2;
    } catch (e) { console.warn('mapa v2', e); }

    // ---- jardins da cidade (9: lotes-jardim L01/L07/L09 + recantos G01–G06): o jogador planta mudas do viveiro; árvores crescem em 3 estágios
    let jardinsEst = {}, mudasOn = false; const JARD = {};
    if (V2) try {
      const GV = await fetch(urlV2('garden-v9-overlay.json')).then(r => r.json());
      for (const id of ['L01', 'L07', 'L09']) { const l = dk.lots.find(x => x.id === id); if (!l || LOTE[id]) continue; const f = l.footprint; JARD[id] = { p: [f.x + f.w * .5, f.y + f.h * .45] }; }
      for (const g of GV.spots) JARD[g.id] = { p: g.point, mov: g.furniture, tipo: g.type, nome: g.label };
      const TREE = { copa: ['px/v2/copa-tropical-refino.webp'], ipe: ['px/v2/ipe-folhas.webp', 'px/v2/ipe-flores.webp'], acacia: ['px/v2/acacia-folhas.webp', 'px/v2/acacia-flores.webp'] };
      const marcaT = await tex('px/b/lote-obra.webp');
      for (const id in JARD) { const J2 = JARD[id], [gx, gy] = px(...J2.p); J2.gx = gx; J2.gy = gy;
        const m = new PIXI.Graphics(); m.ellipse(gx, gy, 22, 11).fill({ color: 0x6b4a2b, alpha: .8 }).stroke({ width: 2, color: 0xf3c76e, alpha: .9 }); m.zIndex = Math.round(gy) - 2; m.visible = false; mundo.addChild(m); J2.m = m;
        const broto = texto('🌱', 20); broto.anchor.set(.5, 1); broto.x = gx; broto.y = gy - 4; broto.zIndex = Math.round(gy) - 1; broto.visible = false; mundo.addChild(broto); J2.broto = broto;
        J2.sps = []; J2.k = null;
        if (J2.mov) { const [fx2, fy2] = px(...J2.mov), n = J2.tipo === 'bench' ? 'px/b/m3d/banco-r000.webp' : 'px/v2/piquenique-toalha.webp', sp = new PIXI.Sprite(await tex(n)); sp.anchor.set(.5, J2.tipo === 'bench' ? .7 : .6237); sp.x = fx2; sp.y = fy2; sp.width = sp.height = J2.tipo === 'bench' ? 120 : 94; sp.zIndex = Math.round(fy2); sp.visible = false; mundo.addChild(sp); eds.push(sp); J2.movSp = sp; } }
      const poeArv = async (J2, k) => { for (const sp of J2.sps) { const i2 = eds.indexOf(sp); if (i2 >= 0) eds.splice(i2, 1); sp.destroy(); } J2.sps = []; J2.k = k; if (!k) { if (J2.sh) J2.sh.visible = false; return; } const fa = Math.random() * 6; for (const f of TREE[k]) { const sp = arvoreViva(await tex(f), J2.gx, J2.gy, 40, .7004, mundo, fa); sp.zIndex = Math.round(J2.gy); eds.push(sp); J2.sps.push(sp); } if (!J2.sh) J2.sh = somb(mundo, 60, J2.gx, J2.gy + 2, Math.round(J2.gy) - 3); };
      var pintaJardins = async () => { for (const id in JARD) { const J2 = JARD[id], e = jardinsEst[id]; if ((e && e.k) !== J2.k) await poeArv(J2, e && e.k); const st = e ? e.st || 1 : 0;
          const tam = e ? e.tam || [0, 55, 95, 140][st] : 0; for (const sp of J2.sps) { if (sp.tam) sp.tam(tam); else sp.width = sp.height = tam; sp.visible = tam > 0; } if (J2.sh) { J2.sh.visible = tam > 0; J2.sh.width = tam * .85; J2.sh.height = tam * .42; } J2.m.visible = mudasOn && !e && !dAt; J2.broto.visible = J2.m.visible; if (J2.movSp) { J2.movSp.visible = st >= 2; if (!J2.movSh) J2.movSh = somb(mundo, 72, J2.movSp.x, J2.movSp.y + 2, J2.movSp.zIndex - 3); J2.movSh.visible = st >= 2; } } };
      window.__jard = JARD;
    } catch (e) { console.warn('jardins', e); }
    const jardimEm = (X, Y) => { const b0 = raiz.getBoundingClientRect(), x = X - b0.left, y = Y - b0.top; if (dAt) return null; for (const id in JARD) { const J2 = JARD[id]; if (!J2.m || (!J2.m.visible && !J2.sps.length)) continue; const sx = J2.gx * Z + cx, sy = J2.gy * Z + cy; if (Math.abs(x - sx) < 34 && y > sy - (J2.sps.length ? 110 : 34) * Z && y < sy + 20) return id; } return null; };

    // ---- convivência (estúdio V24): pesquisadora observando a natureza na entrada da lagoa; família fazendo piquenique no recanto do nascente
    let conviv2 = () => {};
    if (V2) try {
      const AT = {}, QF = {}, fr = (n, c, r) => { const id = n + c + r; return QF[id] || (QF[id] = new PIXI.Texture({ source: AT[n].source, frame: new PIXI.Rectangle(c * 96, r * 120, 96, 120) })); };
      let pedido = 0; const carrega = () => { if (pedido) return; pedido = 1; Promise.all(['contemplar', 'binoculo', 'fotografia', 'adulto-verde', 'adulto-azul', 'crianca', 'gestos'].map(async n => { AT[n] = await tex(`px/b/v24/${n}.webp`); })).then(() => { AT.ok = 1; }); };
      const mk = () => { const sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.anchor.set(.5, .84); sp.scale.set(.5); sp.visible = false; mundo.addChild(sp); eds.push(sp); const sh = somb(mundo, 26); sh.vivo = 1; sh.visible = false; return { sp, sh }; };
      const ga = AGRO && AGRO.gates.find(g => g.id === 'A'), obsP = ga ? px(ga.center[0] + 11, ga.center[1] + 3) : null, obs = mk();
      const fam = [['adulto-verde', 0, -15, -9, 0], ['adulto-azul', 2, 16, 4, 2], ['crianca', 1, -10, 12, 4]].map(a => Object.assign(mk(), { a }));
      conviv2 = () => { const h = horaJogo(), dia = h >= 6.5 && h < 17.5 && CLIMA.chuva < .1 && !dAt;
        const vObs = dia && obsP && prospV >= 60; if (vObs) carrega();
        obs.sp.visible = obs.sh.visible = vObs && !!AT.ok; if (obs.sp.visible) { const u = t % 17, [n, f, rr] = u < 4 ? ['contemplar', Math.floor(u * 1.5) % 6, 2] : u < 8 ? ['binoculo', Math.min(5, Math.floor((u - 4) * 1.5)), 2] : u < 12 ? ['fotografia', Math.min(5, Math.floor((u - 8) * 1.5)), 2] : u < 14.5 ? ['gestos', Math.min(7, Math.floor((u - 12) * 3.2)), 0] : ['gestos', Math.min(7, Math.floor((u - 14.5) * 3.2)), 1];   // gestos V24: acena e se espreguiça
          obs.sp.texture = fr(n, f, rr); obs.sp.x = obs.sh.x = obsP[0]; obs.sp.y = obsP[1]; obs.sh.y = obsP[1] + 2; obs.sp.zIndex = Math.round(obsP[1]) + 2; obs.sh.zIndex = obs.sp.zIndex - 1; obs.sh.alpha = .8 * (1 - .55 * noiteV); }
        const G4 = typeof JARD !== 'undefined' && JARD.G04, vFam = dia && prospV >= 75 && G4 && G4.movSp && G4.movSp.visible; if (vFam) carrega();
        for (const m of fam) { m.sp.visible = m.sh.visible = !!(vFam && AT.ok); if (!m.sp.visible) continue; const [n, d, dx, dy, off] = m.a, x = G4.movSp.x + dx, y = G4.movSp.y + dy;
          m.sp.texture = fr(n, Math.floor(t * 1.5 + off) % 6, d); m.sp.x = m.sh.x = x; m.sp.y = y; m.sh.y = y + 1; m.sp.zIndex = Math.round(y) + 3; m.sh.zIndex = m.sp.zIndex - 1; m.sh.alpha = .7; } };
    } catch (e) { console.warn('convivência', e); }

    // ---- Estufa viva (V30): canteiros crescem durante o turno e o Seu Damião e os agricultores trabalham lá dentro (aparece ao aproximar a câmera)
    let estEstufa = { turno: false, prog: 0, damiao: false }, estufa2 = () => {};
    if (BLD.estufa) try {
      const R = BLD.estufa, [fx, fy, w] = ART.estufa, x0 = R.dx - fx * w, y0 = R.dy - fy * w, k = w / 724, pt = p2 => [x0 + p2[0] * k, y0 + p2[1] * k];
      const KEYS = ['folhas', 'ervas', 'horta'], CR = {};
      for (const kk of KEYS) { CR[kk] = []; for (const n of [1, 2, 3]) { const sp = new PIXI.Sprite(await tex(`px/b/v30/${kk}-${n}.webp`)); sp.x = x0; sp.y = y0; sp.width = sp.height = w; sp.zIndex = R.inn.zIndex + .02 + n * .001; sp.visible = false; mundo.addChild(sp); eds.push(sp); CR[kk].push(sp); } }
      const PTS = { folhas: [305.315, 475.263], ervas: [383.382, 530.465], horta: [370.924, 454.122] }, QUEM = { folhas: 'agr-m', ervas: 'agr-f', horta: 'damiao' }, ACT = ['plantar', 'inspecionar', 'colher'], AT = {}, QF = {};
      const fr = (n, c, r) => { const id = n + c + r; return QF[id] || (QF[id] = new PIXI.Texture({ source: AT[n].source, frame: new PIXI.Rectangle(c * 96, r * 120, 96, 120) })); };
      const trab = {}; for (const kk of KEYS) { const sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.anchor.set(.5, .5); sp.scale.set(.667); const [px2, py2] = pt(PTS[kk]); sp.x = px2; sp.y = py2; sp.zIndex = R.inn.zIndex + .05 + py2 * 1e-5; sp.visible = false; mundo.addChild(sp); eds.push(sp); trab[kk] = sp; }
      const carrega = async () => { if (AT.ok) return; AT.ok = 1; await Promise.all(['agr-m', 'agr-f', 'damiao'].flatMap(q => ACT.map(async a => { AT[q + '-' + a] = await tex(`px/b/v30/${q}-${a}.webp`); }))); AT.pronto = 1; };
      estufa2 = () => { const ia = (R.ia || 0) * (modsOn.has('estufa') && nivAt.estufa === 0 ? 1 : 0), on = ia > .01, E = estEstufa, st = E.turno ? Math.min(3, 1 + Math.floor(E.prog * 3)) : 3;
        for (const kk of KEYS) CR[kk].forEach((sp, i) => { sp.visible = on && i === st - 1; sp.alpha = ia; });
        const trabalha = on && E.turno; if (trabalha) carrega();
        for (const kk of KEYS) { const sp = trab[kk], q = QUEM[kk], vis = trabalha && AT.pronto && (q !== 'damiao' || E.damiao); sp.visible = !!vis; if (!vis) continue; sp.alpha = ia; sp.texture = fr(q + '-' + ACT[st - 1], Math.floor(t * 6 + kk.length) % 6, kk === 'ervas' ? 1 : 0); } };
    } catch (e) { console.warn('estufa', e); }

    // ---- Refeitório vivo (V29): nas horas de refeição, com a câmera perto, os moradores comem nas mesas e o cozinheiro (ou o Bento) serve no balcão
    let refeit2 = () => {};
    if (BLD.refeitorio) try {
      const R = BLD.refeitorio, [fx, fy, w] = ART.refeitorio, x0 = R.dx - fx * w, y0 = R.dy - fy * w, k = w / 560, pt = p2 => [x0 + p2[0] * k, y0 + p2[1] * k];
      const SEATS = [['mesa-1', 0, 'f', [161.22, 384.12]], ['mesa-1', 0, 'f', [185.38, 367.04]], ['mesa-1', 1, 'n', [193.98, 407.28]], ['mesa-1', 1, 'n', [218.13, 390.2]], ['mesa-2', 0, 'f', [219.29, 425.18]], ['mesa-2', 0, 'f', [243.44, 408.1]], ['mesa-2', 1, 'n', [252.05, 448.34]], ['mesa-2', 1, 'n', [276.2, 431.26]]];
      const TIPOS = ['agr-m', 'eng-f', 'med-m', 'pesquisadora', 'agr-f', 'masculino', 'med-f', 'eng-m'], AT = {}, QF = {};
      const fr = (n, c, r) => { const id = n + c + r; return QF[id] || (QF[id] = new PIXI.Texture({ source: AT[n].source, frame: new PIXI.Rectangle(c * 96, r * 120, 96, 120) })); };
      const mk = () => { const sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.anchor.set(.5, .5); sp.scale.set(64 / 96); sp.visible = false; mundo.addChild(sp); eds.push(sp); return sp; };
      const com = SEATS.map(([m, d, lado, p2], i) => { const sp = mk(); [sp.x, sp.y] = pt(p2); return { sp, m, d, lado, tipo: TIPOS[i] }; });
      const cook = mk(); [cook.x, cook.y] = pt([312.1, 313.75]);
      let carregando = 0; const carrega = () => { if (carregando) return; carregando = 1; Promise.all([...TIPOS, 'bento', 'cozinheiro'].map(async n => { AT[n] = await tex(`px/b/v29/${n}.webp`); })).then(() => { AT.ok = 1; }); };
      const zDe = fn => { const c = (R.camadas || []).find(q => q.fn === fn); return c ? c.zIndex : null; };
      let n0 = 0; refeit2 = () => { const h = horaJogo(), refeicao = (h >= 7 && h < 8) || (h >= 12 && h < 13.2) || (h >= 18.5 && h < 19.6), ia = (R.ia || 0) * (modsOn.has('refeitorio') && nivAt.refeitorio === 0 ? 1 : 0), on = ia > .01 && refeicao;
        if (on) carrega(); const mob = MOBS.refeitorio || {}, n = Math.min(8, Math.max(2, pessoas.length - 2));
        com.forEach((c, i) => { const vis = on && AT.ok && (mob[c.m] || 0) >= 1 && i < n; c.sp.visible = vis; if (!vis) return; c.sp.alpha = ia;
          const zt = zDe(`${c.m}-tampo`), zf = zDe(`${c.m}-banco-frente`); c.sp.zIndex = (c.lado === 'f' ? zt : zf || zt + .002) - .0004;
          c.sp.texture = fr(c.tipo, 2 + Math.floor(t * 3.2 + i * 1.7) % 4, c.d); });
        const temB = heroisOn.has('bento'), cv = on && AT.ok && (mob.balcao || 0) >= 1; cook.visible = cv; if (cv) { cook.alpha = ia; cook.zIndex = (zDe('balcao') || R.inn.zIndex + .01) - .0004; cook.texture = fr(temB ? 'bento' : 'cozinheiro', Math.floor(t * 6) % 6, 0); } };
    } catch (e) { console.warn('refeitório', e); }

    // ---- Escola de Pilotos (V31): drones treinando em volta da escola e a Iara andando entre os consoles, no Deck 2
    let escolaEst = { tr: {}, iara: false }, escola2 = () => {};
    if (DECKS && ANDAR[2] && BLD.escola) try {
      const A2 = ANDAR[2], R = BLD.escola, [fx, fy, w] = ART.escola, x0 = R.dx - fx * w, y0 = R.dy - fy * w, k = w / 724, pt = p2 => [x0 + p2[0] * k, y0 + p2[1] * k];
      const PADS = [[281.02, 528.64], [335.01, 566.82], [467.88, 434.68]].map(pt), CONS = [[239.5, 490.7], [314.24, 437.84], [388.99, 384.99]].map(pt), cxE = x0 + w * .5, cyE = y0 + w * .62;
      const DT = {}; for (const n of ['batedor', 'cargueiro', 'resgatador']) DT[n] = await tex(`px/b/v31/${n}-voo.webp`);
      const IW = await tex('px/b/v31/iara-walk.webp'), QQ = {}, fr = (t2, cw, ch, c, r) => { const id = t2.uid + '_' + c + '_' + r; return QQ[id] || (QQ[id] = new PIXI.Texture({ source: t2.source, frame: new PIXI.Rectangle(c * cw, r * ch, cw, ch) })); };
      const dir4 = (dx, dy) => dx >= 0 ? (dy >= 0 ? 0 : 1) : (dy < 0 ? 2 : 3);   // SE, NE, NW, SW
      const drones = []; const KIND = { bat: 'batedor', car: 'cargueiro', res: 'resgatador' };
      for (let i = 0; i < 9; i++) { const sp = new PIXI.Sprite(fr(DT.batedor, 128, 128, 0, 0)); sp.anchor.set(.5, .77); sp.scale.set(.5); sp.visible = false; A2.addChild(sp); drones.push({ sp, ph: i * 2.1, r: 90 + (i % 3) * 40, v: .35 + (i % 4) * .08, h: 60 + (i % 3) * 25, px: 0, py: 0 }); }
      const iara = new PIXI.Sprite(fr(IW, 79, 99, 0, 0)); iara.anchor.set(.5, .5); iara.scale.set(.54); iara.visible = false; A2.addChild(iara);
      const ia = { x: CONS[0][0], y: CONS[0][1], alvo: null, espera: 2, fa: 0, d: 0 }; const ringI = anel(0xf3c76e); A2.addChild(ringI); heroisMapa.push({ id: 'iara', sp: iara, deck: 2, passo: () => { ringI.visible = iara.visible; ringI.x = iara.x; ringI.y = iara.y; ringI.zIndex = iara.zIndex - 2; } });
      escola2 = dt => { if (dAt !== 2) return; const on = modsOn.has('escola'), tr = escolaEst.tr, lista = [];
        for (const kk of ['bat', 'car', 'res']) for (let j = 0; j < Math.min(3, tr[kk] || 0); j++) lista.push(KIND[kk]);
        drones.forEach((d, i) => { const kind = lista[i]; d.sp.visible = on && !!kind; if (!d.sp.visible) return;
          const a = t * d.v + d.ph, pousa = (Math.sin(t * .13 + d.ph) > .75) && i < 3, bx = pousa ? PADS[i][0] : cxE + d.r * Math.cos(a), by = pousa ? PADS[i][1] : cyE + d.r * .5 * Math.sin(a), hz = pousa ? 0 : d.h + 8 * Math.sin(t * 2 + d.ph);
          const dx = bx - d.px, dy = by - d.py; d.px += dx * Math.min(1, dt * 3); d.py += dy * Math.min(1, dt * 3);
          const row = Math.abs(dx) + Math.abs(dy) > .2 ? dir4(dx, dy) : (d.row || 0); d.row = row; d.sp.texture = fr(DT[kind], 128, 128, Math.floor(t * 12 + i) % 6, row); d.sp.x = d.px; d.sp.y = d.py - hz; d.sp.zIndex = Math.round(d.py) + (hz > 5 ? 400 : 1); });
        iara.visible = on && escolaEst.iara; if (!iara.visible) return;
        if (ia.alvo) { const dx = ia.alvo[0] - ia.x, dy = ia.alvo[1] - ia.y, L = Math.hypot(dx, dy); if (L < 1) { ia.alvo = null; ia.espera = 3 + Math.random() * 5; } else { ia.x += dx / L * 22 * dt; ia.y += dy / L * 22 * dt; ia.d = dir4(dx, dy); ia.fa += dt * 8; } }
        else { ia.espera -= dt; if (ia.espera <= 0) ia.alvo = [...CONS, ...PADS][Math.floor(Math.random() * 6)]; }
        iara.texture = fr(IW, 79, 99, ia.alvo ? Math.floor(ia.fa) % 6 : 0, ia.d); iara.x = ia.x; iara.y = ia.y; iara.zIndex = Math.round(ia.y) + 2; };
    } catch (e) { console.warn('escola', e); }

    // ---- fauna nova (kits V18–V23 do GPT): cada bicho precisa do habitat E da prosperidade da cidade; chegam e vão embora aos poucos
    let fauna2 = () => {}, intr = null, intrusaSet = () => {}, intrusaPasso = () => {}, portaoM = null, portaoSet = () => {};
    try {
      const CFG = { capivara: [72, 4, 18, 1, 62, { walk: [0, 6, 7], graze: [6, 4, 3], rest: [10, 2, 1], idle: [16, 2, 2] }], garca: [96, 4, 19, 2, 84, { rest: [0, 3, 2], walk: [3, 6, 6], fish: [9, 8, 2], flight: [23, 8, 9] }],
        piaba: [56, 8, 8, 1, 20, { swim: [0, 8, 11] }], borboleta: [48, 8, 9, 1, 26, { flight: [0, 8, 15], perched: [8, 1, 0] }], libelula: [48, 8, 9, 1, 26, { flight: [0, 8, 24] }],
        bemtevi: [56, 8, 21, 1, 34, { flight: [0, 6, 13], perch: [6, 1, 0], peck: [7, 4, 7], hop: [11, 4, 8] }], sanhacu: [56, 8, 21, 1, 34, { flight: [0, 6, 13], perch: [6, 1, 0], peck: [7, 4, 7], hop: [11, 4, 8] }],
        cagado: [56, 8, 16, 1, 32, { walk: [0, 6, 6], swim: [6, 6, 6], bask: [12, 1, 0] }], perereca: [56, 8, 16, 1, 24, { idle: [0, 4, 3], jump: [4, 6, 10], call: [10, 6, 6] }] };
      const ATL = {}; await Promise.all(Object.keys(CFG).map(async k => { ATL[k] = await tex(`px/b/fauna2/${k}-atlas.webp`); }));
      const QF = {}, fr = (k, dir, col) => { const [f, , cols, rpd] = CFG[k], id = k + dir + '_' + col; return QF[id] || (QF[id] = new PIXI.Texture({ source: ATL[k].source, frame: new PIXI.Rectangle((col % cols) * f, (dir * rpd + Math.floor(col / cols)) * f, f, f) })); };
      const dirDe = (dX, dY, n) => { const wx = (dX / 8.193 - dY / 5.7936) / 2, wy = (dX / 8.193 + dY / 5.7936) / 2; let a = Math.atan2(wx, wy); if (a < 0) a += 2 * Math.PI; return Math.round(a / (2 * Math.PI / n)) % n; };
      const R = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
      const LAG = AV2.lag ? AV2.lag.slice(0, 2) : [405, 205], LRX = AV2.lag ? AV2.lag[2] : 95, LRY = AV2.lag ? AV2.lag[3] : 48, dentro = (x, y, k = 1) => ((x - LAG[0]) / (LRX * k)) ** 2 + ((y - LAG[1]) / (LRY * k)) ** 2 < 1;
      const naLagoa = (k = .75) => { const a = R(0, 6.28), r = Math.sqrt(Math.random()) * k; return [LAG[0] + LRX * r * Math.cos(a), LAG[1] + LRY * r * Math.sin(a)]; };
      const margem = () => { const a = R(0, 6.28); return [LAG[0] + (LRX + 14) * Math.cos(a), LAG[1] + (LRY + 10) * Math.sin(a)]; };
      const PT = await fetch(BASE + 'px/fauna.json?v=1').then(r => r.json());
      const pontosZona = (id, n) => { const Zn = AV2.zonas[id]; if (!Zn) return []; const out = []; for (let i = 0; i < n; i++) out.push(px(Zn.r.x + Zn.r.w * R(.2, .8), Zn.r.y + Zn.r.h * R(.2, .8))); return out; };
      let lado = PT.filter(p => p[2] === 'b' && p[0] < 800).map(p => [p[0], p[1]]), frente = PT.filter(p => p[2] === 'f').map(p => [p[0], p[1]]);
      if (AV2.lag) { lado = Array.from({ length: 14 }, () => margem()); frente = pontosZona('C', 10).concat(pontosZona('D', 10)); }
      const arvores = AV2.arv.length ? AV2.arv.slice() : vegs.filter(v => v.id === 'frutifera' || v.id === 'bananeira').map(v => [v.s.x, v.s.y]); for (const [, n, x, y] of MOV) if (n.startsWith('arvore')) arvores.push(px(x, y));
      const flores2 = AV2.flor.length ? AV2.flor.slice() : (window.__flores || []).slice();
      const bichos = [];
      const novo = (k, thr, hab, x, y, extra = {}) => { const s2 = new PIXI.Sprite(fr(k, 0, 0)); const [f, , , , tam] = CFG[k]; s2.anchor.set(.5, k === 'piaba' || k === 'borboleta' || k === 'libelula' ? .5 : .62); s2.scale.set(tam / f * 1.25); s2.alpha = 0; mundo.addChild(s2); eds.push(s2);
        const b = Object.assign({ k, s: s2, x, y, z: 0, est: Object.keys(CFG[k][5])[0], dir: Math.floor(Math.random() * CFG[k][1]), alvo: null, espera: R(0, 4), thr: thr + R(0, 8), hab, ph: R(0, 6) }, extra); bichos.push(b); return b; };
      // quem mora onde: limiar de prosperidade + habitat
      for (let i = 0; i < 6; i++) novo('borboleta', 40, () => flores2.length > 0, ...(flores2[i % Math.max(1, flores2.length)] || [1000, 800]), { c: flores2[i % Math.max(1, flores2.length)] || [1000, 800], r: R(14, 30), w: R(.6, 1.1) });
      for (let i = 0; i < 2; i++) novo('bemtevi', 60, () => arvores.length > 0, ...(arvores[i % Math.max(1, arvores.length)] || [1000, 800]), { ave: true });
      for (let i = 0; i < 2; i++) novo('sanhacu', 60, () => est.B >= 1 && arvores.length > 0, ...(arvores[(i + 3) % Math.max(1, arvores.length)] || [1000, 800]), { ave: true });
      for (let i = 0; i < 7; i++) novo('piaba', 60, () => est.A >= 2, ...naLagoa(.5), { cx: LAG[0] + R(-40, 40), cy: LAG[1] + R(-15, 15), r: R(18, 42), w: R(.25, .5) * (i % 2 ? 1 : -1) });
      for (let i = 0; i < 4; i++) novo('capivara', 60, () => i < 2 ? est.A >= 2 : (est.C >= 2 || est.D >= 2), ...(i < 2 ? (pick(lado) || margem()) : (pick(frente) || [1500, 1300])), { pool: i < 2 ? lado : frente });
      novo('garca', 75, () => est.A >= 2, ...margem());
      for (let i = 0; i < 2; i++) novo('libelula', 75, () => est.A >= 1, ...naLagoa(.8), { c: naLagoa(.6), r: R(30, 60), w: R(.5, .9) });
      novo('perereca', 75, () => est.A >= 1, 468, 188, { pads: [[468, 188], [488, 205], [452, 214]] });
      novo('cagado', 75, () => est.A >= 2, ...margem());
      window.__fauna2 = bichos;
      // ---- primeira vitória: capivara entra pelo portão do viveiro, vai pelas ruas até a estufa e é guiada até o portão da lagoa
      const GATE = id => AGRO && AGRO.gates.find(g => g.id === id), noPx = id => NOS[id] ? px(NOS[id].x, NOS[id].y) : null;
      const viaRuas = (de, ate) => { if (!de || !ate || !NOS[de] || !NOS[ate]) return []; const r = rota(de, ate); return r ? r.map(noPx).filter(Boolean) : []; };
      const spotEstufa = () => { const c = BLD.estufa.cant; return [(c[0][0] + c[2][0]) / 2 + 26, Math.max(...c.map(q => q[1])) - 18]; };
      const abreNevoa = (id, on) => { for (const sp of NEV[id] || []) sp.alvo = on ? .1 : nevoada.has(id) ? (sp === NEV[id][0] ? .9 : .6) : 0; };   // a névoa da zona ainda fechada não pode esconder o portão na hora de usar
      intrusaSet = m => { if (m === 'guia') abreNevoa('A', true); if (intr) { intr.s.destroy(); intr.bb.destroy(); intr = null; } if (!m || !BLD.estufa) return;
        const s2 = new PIXI.Sprite(fr('capivara', 0, 0)); s2.anchor.set(.5, .62); s2.scale.set(62 / 72 * 1.35); mundo.addChild(s2);
        const bb = new PIXI.Container(), g = new PIXI.Graphics(); g.circle(0, 0, 15).fill(0xe5483b).stroke({ width: 3, color: 0xffffff }); g.poly([-6, 12, 6, 12, 0, 22]).fill(0xe5483b); const tx = texto('!', 22, '#ffffff'); tx.anchor.set(.5); bb.addChild(g, tx); camadaUI.addChild(bb);
        const B = GATE('B'), A = GATE('A'), sp0 = spotEstufa(); let pts;
        if (m === 'entra' && B) pts = [px(...B.outside), px(...B.center), ...viaRuas(B.entry, portaLote.estufa), sp0];
        else if (m === 'guia' && A) pts = [...viaRuas(portaLote.estufa, A.entry), px(...A.center), px(...A.outside)];
        else pts = [sp0];
        const [x0, y0] = m === 'guia' ? sp0 : pts[0];
        intr = { k: 'capivara', s: s2, bb, x: x0, y: y0, dir: 3, fa: 0, fase: m === 'guia' ? 'guia' : m === 'entra' ? 'chega' : 'estufa', path: m === 'estufa' ? [] : pts.slice(m === 'guia' ? 0 : 1), alvo: null, esp: 0 }; };
      intrusaPasso = dt => { if (!intr) return; const b = intr; b.s.visible = !dAt; b.bb.visible = !dAt && b.fase === 'estufa';
        if (b.fase === 'estufa') { b.esp -= dt; if (b.esp <= 0) { b.dir = Math.floor(Math.random() * 4); b.esp = 1.5 + Math.random() * 2; } anima(b, 'graze', dt); }
        else { if (!b.alvo && b.path.length) b.alvo = b.path.shift();
          if (b.alvo) { anda(b, dt, b.fase === 'guia' ? 46 : 52); anima(b, 'walk', dt * 1.6); if (b.fase === 'guia' && !arr && dedos.size === 0) focaPx(b.x, b.y, false); }
          else if (b.fase === 'chega') { b.fase = 'estufa'; op.aoIntrusa && op.aoIntrusa('estufa'); }
          else { b.s.alpha -= dt / 1.2; anima(b, 'walk', dt); if (b.s.alpha <= 0) { intrusaSet(null); op.aoIntrusa && op.aoIntrusa('lagoa'); return; } } }
        b.s.x = b.x; b.s.y = b.y; b.s.zIndex = Math.round(b.y) + 2; b.s.tint = corNoite; b.bb.x = b.x; b.bb.y = b.y - 52 + Math.sin(t * 5) * 4;
        if (portaoM) { portaoM.scale.set(1 + .08 * Math.sin(t * 5)); portaoM.visible = !dAt; }
        // eclusa: a porta abre quando ela chega perto; no viveiro fecha de novo atrás dela, na lagoa fica aberta (o jogador precisa fechar)
        const Pg = PORTAS[b.fase === 'guia' ? 'A' : 'B']; if (Pg && b.fase !== 'estufa') { for (const [D, ch] of [[Pg.int, 'aInt'], [Pg.ext, 'aExt']]) { const [dx, dy] = P2(...Pg.gAt(D.d)), perto = Math.hypot(b.x - dx, b.y - dy) < 46; if (perto) Pg[ch] = 1; else if (b.fase === 'chega') Pg[ch] = 0; } } };
      // portão aberto esperando o jogador: as duas portas abertas, LED verde piscando e um anel dourado para tocar; ao fechar, as portas deslizam e o LED fica âmbar
      portaoSet = (id, on) => { if (portaoM) { portaoM.destroy(); portaoM = null; } const G = GATE(id), Pg = PORTAS[id]; abreNevoa(id, !!on); if (Pg) { Pg.aInt = Pg.aExt = on ? 1 : 0; Pg.avisa = !!on; } if (!on || !G) return; const [x, y] = px(...G.center);
        portaoM = new PIXI.Container(); const g = new PIXI.Graphics(); g.ellipse(0, 0, 58, 32).fill({ color: 0xffd34a, alpha: .12 }).stroke({ width: 4, color: 0xffd34a }); portaoM.addChild(g); portaoM.x = x; portaoM.y = y; portaoM.gid = id; camadaUI.addChild(portaoM); focaPx(x, y - 20, true); };
      const anima = (b, est2, dt) => { const [, n, , , , ST] = CFG[b.k], st2 = ST[est2] || ST[Object.keys(ST)[0]]; b.fa = (b.fa || 0) + dt * (st2[2] || 0); const c = st2[0] + (st2[2] ? Math.floor(b.fa) % st2[1] : 0); b.s.texture = fr(b.k, b.dir % n, c); };
      const anda = (b, dt, v) => { const dx = b.alvo[0] - b.x, dy = b.alvo[1] - b.y, L = Math.hypot(dx, dy); if (L < v * dt) { b.x = b.alvo[0]; b.y = b.alvo[1]; b.alvo = null; return true; } b.dir = dirDe(dx, dy, CFG[b.k][1]); b.x += dx / L * v * dt; b.y += dy / L * v * dt; return false; };
      fauna2 = dt => { const h = horaJogo(), dia = h >= 6 && h < 19;
        for (const b of bichos) {
          const quer = prospV >= b.thr && b.hab() && (dia || !['borboleta', 'bemtevi', 'sanhacu', 'libelula'].includes(b.k)), alvoA = quer ? (b.k === 'piaba' ? .75 : 1) : 0;
          b.s.alpha += Math.sign(alvoA - b.s.alpha) * Math.min(Math.abs(alvoA - b.s.alpha), dt / 2.5); b.s.visible = b.s.alpha > .01; if (!b.s.visible) continue;
          let st2 = b.est;
          if (b.k === 'borboleta' || b.k === 'libelula') { const a = t * b.w + b.ph, x = b.c[0] + b.r * Math.cos(a), y = b.c[1] + b.r * .5 * Math.sin(a * 1.3); b.dir = dirDe(x - b.x, y - b.y, 8); b.x = x; b.y = y; b.z = (b.k === 'libelula' ? 12 : 22) + 6 * Math.sin(t * 3 + b.ph); st2 = 'flight';
            if (b.k === 'borboleta' && Math.random() < dt * .03 && flores2.length) b.c = pick(flores2); }
          else if (b.k === 'piaba') { const a = t * b.w + b.ph, x = b.cx + b.r * Math.cos(a), y = b.cy + b.r * .45 * Math.sin(a); b.dir = dirDe(x - b.x, y - b.y, 8); b.x = x; b.y = y; b.z = -2; st2 = 'swim'; }
          else if (b.k === 'capivara') { if (b.alvo) { st2 = 'walk'; anda(b, dt, 14); } else { b.espera -= dt; st2 = b.pare || 'graze'; if (b.espera <= 0) { const q = pick(b.pool || lado); if (q && Math.hypot(q[0] - b.x, q[1] - b.y) < 280) { b.alvo = q; } b.espera = R(5, 16); b.pare = pick(['graze', 'graze', 'rest', 'idle']); } } }
          else if (b.k === 'garca') { if (b.voo) { b.voo.u += dt / 3.2; const u = Math.min(1, b.voo.u); b.x = b.voo.a[0] + (b.voo.b[0] - b.voo.a[0]) * u; b.y = b.voo.a[1] + (b.voo.b[1] - b.voo.a[1]) * u; b.z = 70 * Math.sin(Math.PI * u); b.dir = dirDe(b.voo.b[0] - b.voo.a[0], b.voo.b[1] - b.voo.a[1], 4); st2 = 'flight'; if (u >= 1) { b.voo = null; b.z = 0; b.espera = R(6, 14); } }
            else if (b.alvo) { st2 = 'walk'; anda(b, dt, 7); } else { b.espera -= dt; st2 = b.pare || 'rest'; if (b.espera <= 0) { const r2 = Math.random(); if (r2 < .2) b.voo = { a: [b.x, b.y], b: margem(), u: 0 }; else if (r2 < .6) b.alvo = margem(); b.pare = pick(['rest', 'fish', 'fish']); b.espera = R(5, 12); } } }
          else if (b.k === 'cagado') { if (b.alvo) { st2 = dentro(b.x, b.y, .95) ? 'swim' : 'walk'; anda(b, dt, 5); b.z = st2 === 'swim' ? -3 : 0; } else { b.espera -= dt; st2 = 'bask'; if (b.espera <= 0) { b.alvo = margem(); b.espera = R(14, 30); } } }
          else if (b.k === 'perereca') { if (b.salto) { b.salto.u += dt / 1; const u = Math.min(1, b.salto.u); b.x = b.salto.a[0] + (b.salto.b[0] - b.salto.a[0]) * u; b.y = b.salto.a[1] + (b.salto.b[1] - b.salto.a[1]) * u; b.z = 14 * Math.sin(Math.PI * u); st2 = 'jump'; if (u >= 1) { b.salto = null; b.z = 0; b.espera = R(6, 14); } }
            else { b.espera -= dt; st2 = dia ? 'idle' : 'call'; if (b.espera <= 0) { const q = pick(b.pads); b.dir = dirDe(q[0] - b.x, q[1] - b.y, 8); b.salto = { a: [b.x, b.y], b: q, u: 0 }; } } }
          else if (b.ave) { if (b.voo) { b.voo.u += dt / 2.6; const u = Math.min(1, b.voo.u); b.x = b.voo.a[0] + (b.voo.b[0] - b.voo.a[0]) * u; b.y = b.voo.a[1] + (b.voo.b[1] - b.voo.a[1]) * u; b.z = b.voo.za + (b.voo.zb - b.voo.za) * u + 30 * Math.sin(Math.PI * u); b.dir = dirDe(b.voo.b[0] - b.voo.a[0], b.voo.b[1] - b.voo.a[1], 8); st2 = 'flight'; if (u >= 1) { b.z = b.voo.zb; b.voo = null; b.espera = R(4, 9); } }
            else { b.espera -= dt; st2 = b.z > 5 ? 'perch' : (Math.floor(t * 1.3 + b.ph) % 3 ? 'peck' : 'hop'); if (b.espera <= 0) { const arv = pick(arvores) || [b.x, b.y]; const desce = b.z > 5; const alvo = desce ? [b.x + R(-40, 40), b.y + R(10, 40)] : arv; b.voo = { a: [b.x, b.y], b: alvo, za: b.z, zb: desce ? 0 : 55, u: 0 }; } } }
          b.est = st2; anima(b, st2, dt); b.s.x = b.x; b.s.y = b.y - b.z; b.s.zIndex = Math.round(b.y) + (b.z > 0 ? 3 + b.z : 1) + (b.k === 'piaba' ? -200 : 0);
        } };
    } catch (e) { console.warn('fauna2', e); }

    // ---- lotes vazios, marcas (🔨, sem O₂), selos de nível e barras de obra
    const camadaUI = new PIXI.Container(); camadaUI.zIndex = 4000; mundo.addChild(camadaUI);
    const lotesG = new PIXI.Graphics(); lotesG.zIndex = 3; mundo.addChild(lotesG);
    const marcas = {}, selos = {}, barras = {};
    const dkDe = id => (BLD[id] && BLD[id].deck) || 0;
    const topo = id => { if (id === 'reator') return [RC[0], RC[1] - 230]; if (String(id).startsWith('jardim-') && typeof JARD !== 'undefined' && JARD[id.slice(7)]) { const J2 = JARD[id.slice(7)]; return [J2.gx, J2.gy - 40]; } if (AREA_C[id]) return [AREA_C[id][0], AREA_C[id][1] - 120]; if (ELEV[id]) { const e = ELEV[id]; return [e.x + e.width / 2, e.y + e.height * .32]; } if (id === 'hangar') return [1556.88 - 10, 1128.03 - 190]; const R = BLD[id]; if (!R) return null;
      if (R.im.visible && R.im.texture !== PIXI.Texture.EMPTY) { const b = R.im; return [b.x + b.width * .5, b.y + b.height * .12]; } const c = R.cant; return [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2 - 40]; };
    const marca = (id, t) => { let m = marcas[id]; if (!t) { if (m) m.visible = false; return; } if (!m) { m = marcas[id] = texto(t, 30); m.anchor.set(.5, 1); camadaUI.addChild(m); } m.text = t; m.visible = true; const p = topo(id); if (p) { m.x = p[0]; m.y = p[1]; } };
    // ---- obras vivas (kit lotes modulares do estúdio): arte de montagem, LEDs âmbar, poeira localizada e intermitente, faíscas, som de ferramentas
    let obraFx = () => {};
    try {
      const pc = document.createElement('canvas'); pc.width = pc.height = 48; { const g = pc.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, 'rgba(232,214,182,.9)'); gr.addColorStop(.55, 'rgba(214,196,164,.45)'); gr.addColorStop(1, 'rgba(200,180,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 48, 48); }
      const tPo = PIXI.Texture.from(pc), lc = document.createElement('canvas'); lc.width = lc.height = 32; { const g = lc.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.3, 'rgba(255,190,70,.8)'); gr.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
      const tLed = PIXI.Texture.from(lc), LENTES = [[.5, .28], [.1, .52], [.9, .52], [.47, .74], [.53, .74]];
      let tCons = null; tex('px/b/lote2/construcao.webp').then(t2 => { tCons = t2; });
      const part = [], ativos = {}, pool = [];
      const solta = (pai, tx, x, y, o) => { const sp = pool.pop() || new PIXI.Sprite(); sp.texture = tx; sp.anchor.set(.5); sp.blendMode = o.add ? 'add' : 'normal'; sp.tint = o.cor || 0xffffff; sp.x = x; sp.y = y; sp.zIndex = o.z; sp.visible = true; if (sp.parent !== pai) pai.addChild(sp); part.push(Object.assign(sp, { vx: o.vx || 0, vy: o.vy || 0, vida: o.vida, v0: o.vida, a0: o.a, e0: o.e0, e1: o.e1, gr: o.gr || 0 })); };
      let actx = null, somT = 0;
      const ferramenta = vol => { try { if (localStorage.getItem('pv-sfx') === '0' || vol < .02) return; actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') return; const t0 = actx.currentTime, n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) { const tt = t0 + i * (.11 + Math.random() * .05), o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter(); o.type = 'square'; o.frequency.setValueAtTime(Math.random() < .5 ? 1650 : 2350, tt); o.frequency.exponentialRampToValueAtTime(700, tt + .05); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 4; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.09 * vol, tt + .004); g.gain.exponentialRampToValueAtTime(.0005, tt + .09); o.connect(f); f.connect(g); g.connect(actx.destination); o.start(tt); o.stop(tt + .1); } } catch (e) { } };
      addEventListener('pointerdown', () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { } }, { passive: true });
      obraFx = dt => {
        for (let i = part.length - 1; i >= 0; i--) { const q = part[i]; q.vida -= dt; if (q.vida <= 0) { q.visible = false; part.splice(i, 1); pool.push(q); continue; } const f = 1 - q.vida / q.v0; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.gr * dt; q.alpha = q.a0 * Math.sin(Math.PI * Math.min(1, f * 1.15)); q.scale.set(q.e0 + (q.e1 - q.e0) * f); }
        let melhorVol = 0;
        for (const id in BLD) { const R = BLD[id], s2 = selos[id], em = !!(s2 && s2.visible && s2.obra), A = ativos[id];
          if (!em) { if (A) { for (const l of A.leds) l.destroy(); delete ativos[id]; if (R.ob && R.ob.tVazio) R.ob.texture = R.ob.tVazio; flash(id); } continue; }
          const pai = R.deck ? ANDAR[R.deck] : mundo, vis = (R.deck || 0) === dAt, nova = R.ob && R.ob.visible;
          const xs = R.cant.map(q => q[0]), ys = R.cant.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cxo = (x0 + x1) / 2, cyo = (y0 + y1) / 2;
          let B = A; if (!B) { B = ativos[id] = { leds: [], prox: .5, faisca: 2 }; const pts = nova ? LENTES.map(([u, v]) => [R.ob.x + (u - .5) * R.ob.width, R.ob.y + (v - .51) * R.ob.height]) : [[x0 + (x1 - x0) * .18, cyo + 6], [x1 - (x1 - x0) * .18, cyo + 6], [cxo, y1 - 8]];
            pts.forEach(([x, y], k) => { const l = new PIXI.Sprite(tLed); l.anchor.set(.5); l.blendMode = 'add'; l.x = x; l.y = y; l.width = l.height = nova ? 16 : 22; l.zIndex = Math.round(y) + (nova ? 1 : 900); l.ph = k * 1.3; pai.addChild(l); B.leds.push(l); }); }
          if (nova && tCons && R.ob.texture !== tCons) R.ob.texture = tCons;
          for (const l of B.leds) { l.visible = vis; l.alpha = .35 + .5 * (.5 + .5 * Math.sin(t * 1.6 + l.ph)); }
          if (!vis) continue;
          // poeira: um tufo de cada vez, perto da base, que some rápido (não esconde a arte)
          B.prox -= dt; if (B.prox <= 0) { B.prox = 1.4 + Math.random() * 2.6; const u = Math.random(), bx = nova ? cxo + (Math.random() - .5) * (x1 - x0) * .4 : (u < .5 ? x0 + (x1 - x0) * (.15 + Math.random() * .25) : x1 - (x1 - x0) * (.15 + Math.random() * .25)), by = nova ? cyo + (Math.random() - .3) * (y1 - y0) * .25 : cyo + (y1 - y0) * (.15 + Math.random() * .2);
            for (let k = 0; k < 3; k++) solta(pai, tPo, bx + (Math.random() - .5) * 14, by, { vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 8, vida: 1.3 + Math.random() * .7, a: .5, e0: .25, e1: .75 + Math.random() * .3, z: Math.round(by) + 950 }); }
          // faíscas ocasionais
          B.faisca -= dt; if (B.faisca <= 0) { B.faisca = 2.5 + Math.random() * 4; const fx = cxo + (Math.random() - .5) * (x1 - x0) * .35, fy = nova ? cyo - 10 : y0 + (y1 - y0) * (.3 + Math.random() * .3);
            for (let k = 0; k < 7; k++) solta(pai, tLed, fx, fy, { add: 1, cor: 0xfff0b0, vx: (Math.random() - .5) * 70, vy: -30 - Math.random() * 50, gr: 140, vida: .35 + Math.random() * .3, a: 1, e0: .28, e1: .08, z: Math.round(fy) + 960 }); }
          // volume: mais alto com zoom e quanto mais perto do centro da tela
          const sx = cx + cxo * Z, sy = cy + cyo * Z, W = raiz.clientWidth || 390, H = raiz.clientHeight || 700, d = Math.hypot(sx - W / 2, sy - H / 2) / Math.hypot(W / 2, H / 2);
          melhorVol = Math.max(melhorVol, Math.max(0, 1 - d) * Math.min(1, Math.max(0, (Z - .35) / .9))); }
        somT -= dt; if (somT <= 0) { somT = 1.6 + Math.random() * 2.2; if (melhorVol > 0) ferramenta(melhorVol); }
      };
    } catch (e) { console.warn('obras vivas', e); }
    const pinta = async () => {
      lotesG.clear();
      for (const b of Object.values(LOTE)) {
        const R = BLD[b], on = modsOn.has(b);
        if (on) { const q = nivelDe[b] || 0; if (nivAt[b] !== q) await poe(b, q); R.im.visible = R.jn.visible = true; } else { R.im.visible = R.jn.visible = false; }
        if (!on && !R.deck) lotesG.poly(R.cant.flat()).stroke({ width: 2, color: bloq[b] ? 0x6f8592 : 0xffd76a, alpha: bloq[b] ? .25 : .4 });
        if (!on) {
          if (!R.ob) { const tt = await tex('px/b/lote2/vazio.webp'); const xs = R.cant.map(q => q[0]), ys = R.cant.map(q => q[1]), cxo = (Math.min(...xs) + Math.max(...xs)) / 2, cyo = (Math.min(...ys) + Math.max(...ys)) / 2;
            R.ob = new PIXI.Sprite(tt); R.ob.anchor.set(.5, .51); R.ob.x = cxo; R.ob.y = cyo; R.ob.scale.set((Math.max(...xs) - Math.min(...xs)) * 1.02 / tt.width); R.ob.tVazio = tt; R.ob.zIndex = Math.round(cyo) - 1; (R.deck ? ANDAR[R.deck] : mundo).addChild(R.ob); }
          R.ob.visible = true; R.ob.tint = bloq[b] ? 0x8c97a3 : 0xffffff; R.ob.alpha = bloq[b] ? .8 : 1; }
        else if (R.ob) R.ob.visible = false;
        marca(b, !on ? (bloq[b] ? '' : (ligado ? '🔨' : '')) : '');
        if (marcas[b]) { const sem = bloq[b] && !on; marcas[b].style.fontSize = sem ? 20 : 30; marcas[b].alpha = sem ? .55 : 1; }
      }
      marca('hangar', ligado && !modsOn.has('hangar') && !bloq.hangar ? '⚡' : '');
      marca('reator', ligado ? '' : '⚠️');
      if (!ligado) { await reator(0); rInt = 0; } else if (rEst === 0) await reator((nivelDe.reator || 0) + 1);
    };

    // ---- moradores
    const V = {}; for (const e of P.edges) { if (e.type !== 'walk' && !(DECKS && e.type === 'elevator')) continue; (V[e.a] = V[e.a] || []).push([e.b, e.cost]); (V[e.b] = V[e.b] || []).push([e.a, e.cost]); }
    const LIVRE = {}; for (const jd in PONTOS) PONTOS[jd].forEach((q, i) => { const id = `pt-${jd}-${i}`, g = 'd0-' + jd, c = Math.hypot(q.x - NOS[g].x, q.y - NOS[g].y); NOS[id] = Object.assign({}, q); (V[id] = V[id] || []).push([g, c]); (V[g] = V[g] || []).push([id, c]); LIVRE[id] = true; });
    const rota = (de, para) => { const dist = { [de]: 0 }, ant = {}, ab = new Set([de]), fe = new Set(); while (ab.size) { let u = null; for (const k of ab) if (u === null || dist[k] < dist[u]) u = k; ab.delete(u); fe.add(u); if (u === para) break; for (const [v, c] of V[u] || []) { if (fe.has(v)) continue; const d = dist[u] + c; if (dist[v] === undefined || d < dist[v]) { dist[v] = d; ant[v] = u; ab.add(v); } } } if (dist[para] === undefined) return null; const r = [para]; while (r[0] !== de) r.unshift(ant[r[0]]); return r; };
    const VAR = { pesq: ['pesq', 'biologa', 'pesquisador'], med: ['med', 'enfermeira', 'socorrista'], eng: ['eng', 'tecnico', 'pilota'], agr: ['agr', 'agricultora', 'cozinheiro'] };
    const QW = 80, QH = 100, NW = 50 * 40 / 62, quadros = {};
    const quadro = (k, col, lin) => { const id = k + col + '_' + lin; return quadros[id] || (quadros[id] = new PIXI.Texture({ source: TEX[BASE + 'px/npc/' + k + '.webp'].source, frame: new PIXI.Rectangle(col * QW, lin * QH, QW, QH) })); };
    const grupo = op.grupo || { pesq: 3, med: 3, eng: 3, agr: 3 }, lista = [];
    // moradores 3D do GPT, um par (moço e moça) por profissão; os desenhados antigos saíram
    const VAR3 = { pesq: ['p2', 'f2'], agr: ['agrm', 'agrf'], eng: ['engm', 'engf'], med: ['medm', 'medf'] };
    for (const [tipo, q] of Object.entries(grupo)) for (let i = 0; i < Math.min(q, 5); i++) lista.push([tipo, (VAR3[tipo] || VAR3.pesq)[i % 2]]);
    while (lista.length > 18) lista.splice(Math.floor(Math.random() * lista.length), 1);
    lista.push(['eng', 'f1']); lista.push(['pesq', 'faisca' + (['capivara', 'arara', 'gato'].includes(op.faisca) ? op.faisca : 'cachorro')]);   // f1: primeira moradora piloto
    const N3 = {}; for (const k of ['f1', 'f2', 'p2', 'agrm', 'agrf', 'engm', 'engf', 'medm', 'medf']) N3[k] = ['walk', 'poses']; for (const f of ['cachorro', 'capivara', 'arara', 'gato']) N3['faisca' + f] = ['walk', 'idle'];   // Faísca V2: walk 6 quadros, idle 1 coluna   // moradores 3D do GPT e seus atlas
    await Promise.all([...new Set(lista.map(q => q[1]))].filter(k => !N3[k]).map(k => tex('px/npc/' + k + '.webp')).concat(Object.entries(N3).filter(([k]) => lista.some(q => q[1] === k)).flatMap(([k, l]) => l.map(a => tex(`px/npc/${k}-${a}.webp`)))));
    // carregar aos poucos: as animações de sentar e cheirar flores chegam depois que o mapa já apareceu
    // animações do tempo livre (sentar, cheirar flor) só carregam quando alguém vai fazer isso pela primeira vez
    const extra = {}, pedeExtra = k => { if (extra[k] || !N3[k] || String(k).startsWith('faisca')) return; extra[k] = 1; Promise.all(['sentar', 'flores'].map(a => tex(`px/npc/${k}-${a}.webp`))).then(() => { N3[k] = ['walk', 'poses', 'sentar', 'flores']; }).catch(() => {}); };
    const M3Q = {}, quadro3 = (k, atl, col, lin) => { const id = k + atl + col + '_' + lin; return M3Q[id] || (M3Q[id] = new PIXI.Texture({ source: TEX[BASE + `px/npc/${k}-${atl}.webp`].source, frame: new PIXI.Rectangle(col * 96, lin * 120, 96, 120) })); };   // atlas otimizados (tools/otimiza-npc.py)
    const FZ = k => String(k).startsWith('faisca'); const D4 = { SE: 0, NE: 1, NW: 2, SW: 3 }, POSE = { idle: 0, sit: 1, smell: 2 };
    const PRED_DO = { pesq: 'laboratorio', med: 'enfermaria', eng: 'oficina', agr: 'estufa' };
    const pontoLivre = jd => { const l = Object.keys(LIVRE).filter(k => k.startsWith(`pt-${jd}-`) && LIVRE[k]); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
    let semCasaV = false;   // sem alojamento: os resgatados esperam encolhidos na portaria
    const DEST = p => {
      if (p.ponto) { LIVRE[p.ponto] = true; p.ponto = null; }
      const r = Math.random(), meus = [...modsOn].filter(m => portaLote[m] && (ligado || !dkDe(m)));
      if (p.deck && r < .3) { const ns = Object.keys(NOS).filter(k => NOS[k].deck === p.deck && NOS[k].role === 'street' && V[k]); if (ns.length) return [ns[Math.floor(Math.random() * ns.length)], 'fica']; }
      if (!meus.length && r < .5) return ['d0-entry', 'fica'];
      const casa = PRED_DO[p.tipo]; if (casa && modsOn.has(casa) && r < .25) return [portaLote[casa], 'entra'];
      if (meus.length && r < .45) return [portaLote[meus[Math.floor(Math.random() * meus.length)]], 'entra'];
      if (N3[p.k] && r < .85) { const l = Object.keys(LIVRE).filter(k => LIVRE[k] && (NOS[k].tipo === 'assento' ? Math.random() < .8 : Math.random() < .5)); if (l.length) { const q = l[Math.floor(Math.random() * l.length)]; LIVRE[q] = false; p.ponto = q; pedeExtra(p.k); return [q, 'para']; } }
      if (r < .8) { const jd = ['J1', 'J2', 'J3'][Math.floor(Math.random() * 3)], q = Math.random() < .75 && pontoLivre(jd); if (q) { LIVRE[q] = false; p.ponto = q; return [q, 'para']; } return ['d0-' + jd, 'fica']; }
      return [Math.random() < .5 ? 'd0-plaza' : 'd0-entry', 'fica'];
    };
    const pessoas = lista.map(([tipo, k], i) => { const s = new PIXI.Sprite(N3[k] ? quadro3(k, FZ(k) ? 'idle' : 'poses', 0, 0) : quadro(k, 12, 0)); s.anchor.set(.5, 60 / 62); s.scale.set(NW / QW); s.alvo = 1; s.vel = .4; mundo.addChild(s);
      const ini = modsOn.size ? ['d0-entry', 'd0-plaza', 'd0-J3', 'd0-J2'][i % 4] : 'd0-entry';
      return { tipo, k, s, no: ini, wx: NOS[ini].x + Math.random() * 2, wy: NOS[ini].y + Math.random() * 2, fase: 0, setor: 0, livre: Math.random() * 3, vel: 3.6 + Math.random() * 1.2 }; });
    const desenhaM1 = (p, anda) => { let [x, y] = px(p.wx, p.wy), z = Math.round(y) + 2; const k = p.k, d = p.d4 || 0, tr = p.trans, SEAT = 224.556 / 320;
      if (FZ(k)) { p.s.texture = anda ? quadro3(k, 'walk', Math.floor(p.fase * 6) % 6, d) : quadro3(k, 'idle', 0, d); p.s.anchor.set(.5, 112 / 120); }
      else if (anda) { p.s.texture = quadro3(k, 'walk', Math.floor(p.fase * 8) % 8, d); p.s.anchor.set(.5, .84); }
      else if (p.pose === 'sit' && p.sent) { const n = p.sent; [x, y] = px(n.sx, n.sy); y -= n.sh * 8.193; z = n.sz; let tx = quadro3(k, 'poses', POSE.sit, d);
        if (tr && N3[k].includes('sentar')) { const f = Math.floor((t - tr.t0) * 8); if (f < 6) tx = quadro3(k, 'sentar', tr.volta ? 5 - f : f, d); else if (tr.volta) tx = quadro3(k, 'sentar', 0, d); else p.trans = null; }
        p.s.texture = tx; p.s.anchor.set(.5, SEAT); }
      else if (p.pose === 'smell' && N3[k].includes('flores')) { const f = tr ? Math.floor((t - tr.t0) * 8) : 99; let c = tr && tr.volta ? Math.min(7, 5 + f) : Math.min(4, f); if (!tr) c = 4; p.s.texture = quadro3(k, 'flores', c, d); p.s.anchor.set(.5, .84); }
      else { p.s.texture = quadro3(k, 'poses', POSE[p.pose] || 0, d); p.s.anchor.set(.5, .84); }
      p.s.x = x; p.s.y = y - (p.flut ? 18 + 10 * Math.sin(t * 1.6 + p.fl) : 0); p.s.rotation = p.flut ? .35 * Math.sin(t * .9 + p.fl) : 0; p.s.zIndex = z; p.s.scale.set(.5); };
    const desenha = (p, anda) => { if (N3[p.k]) return desenhaM1(p, anda); const [x, y] = px(p.wx, p.wy), lin = p.setor <= 8 ? p.setor : 16 - p.setor, col = anda ? Math.floor(p.fase * 12) % 12 : 12;
      p.s.texture = quadro(p.k, col, lin); p.s.x = x; p.s.y = y - (p.flut ? 18 + 10 * Math.sin(t * 1.6 + p.fl) : 0); p.s.rotation = p.flut ? .35 * Math.sin(t * .9 + p.fl) : 0; p.s.zIndex = Math.round(y) + 2; p.s.scale.x = (p.setor > 8 ? -1 : 1) * NW / QW; };
    const setorDe = (vx, vy) => { const sx = MX[0][0] * vx + MX[0][1] * vy, sy = MX[1][0] * vx + MX[1][1] * vy; let ang = Math.atan2(sx, sy) * 180 / Math.PI; if (ang < 0) ang += 360; return Math.round(ang / 22.5) % 16; };
    const maisPerto = (wx, wy, dd = 0) => { let m = null, d = 1e9; for (const k in NOS) { const n = NOS[k]; if (k.startsWith('pt-') || n.deck !== dd) continue; const e = Math.hypot(n.x - wx, n.y - wy); if (e < d && V[k]) { d = e; m = k; } } return m; };

    // ---- heróis andando pelo mapa (como no WOS): têm um anel no chão e são os únicos moradores que dá para tocar
    try { const DW = await tex('px/b/v30/damiao-walk.webp'), QD = {}, frD = (c, r) => QD[c + '_' + r] || (QD[c + '_' + r] = new PIXI.Texture({ source: DW.source, frame: new PIXI.Rectangle(c * 96, r * 120, 96, 120) }));
      const sp = new PIXI.Sprite(frD(0, 0)); sp.anchor.set(.5, .5); sp.scale.set(.54); sp.visible = false; mundo.addChild(sp); const ring = anel(0xf3c76e); ring.visible = false; mundo.addChild(ring);
      const h = { id: 'damiao', sp, ring, deck: 0, no: 'd0-J3', wx: NOS['d0-J3'].x, wy: NOS['d0-J3'].y, cam: [], espera: 2, fa: 0, d: 0 };
      const ruas = Object.keys(NOS).filter(k => NOS[k].deck === 0 && V[k] && (NOS[k].role === 'street' || /J\d$/.test(k)));
      h.passo = dt => { const on = heroisOn.has('damiao') && !(estEstufa.turno && (BLD.estufa && BLD.estufa.ia > .5)); sp.visible = ring.visible = on; if (!on) return;
        if (!h.cam.length) { h.espera -= dt; if (h.espera <= 0) { const alvo = Math.random() < .35 && portaLote.estufa ? portaLote.estufa : ruas[Math.floor(Math.random() * ruas.length)], r = rota(h.no, alvo); h.cam = r ? r.slice(1).filter(k => NOS[k].deck === 0) : []; h.espera = 4 + Math.random() * 6; } }
        else { const n = NOS[h.cam[0]], vx = n.x - h.wx, vy = n.y - h.wy, L = Math.hypot(vx, vy); if (L < .1) { h.no = h.cam.shift(); } else { const k2 = Math.min(1, 3.4 * dt / L); h.wx += vx * k2; h.wy += vy * k2; const [a1, b1] = px(h.wx - vx, h.wy - vy), [a2, b2] = px(h.wx, h.wy); h.d = (a2 - a1) >= 0 ? ((b2 - b1) >= 0 ? 0 : 1) : ((b2 - b1) < 0 ? 2 : 3); h.fa += dt * 9; } }
        const [x, y] = px(h.wx, h.wy); sp.texture = frD(h.cam.length ? Math.floor(h.fa) % 6 : 0, h.d); sp.x = x; sp.y = y; sp.zIndex = Math.round(y) + 3; ring.x = x; ring.y = y; ring.zIndex = Math.round(y) - 1; sp.tint = corGente; };
      heroisMapa.push(h); } catch (e) { console.warn('heróis', e); }
    // ---- os outros cinco heróis (atlas novos: pés em y=112 da célula 96×120, âncora 0.5/0.933)
    const H_CASA = { bento: 'refeitorio', cida: 'enfermaria', tome: 'laboratorio', lia: 'oficina', jaci: 'estufa', guarda: 'comunicacao' }, H_INI = { bento: 'd0-plaza', cida: 'd0-J1', tome: 'd0-J2', lia: 'd0-entry', jaci: 'd0-J1', guarda: 'd0-plaza' };
    for (const id of Object.keys(H_CASA)) try {
      const W = await tex(`px/b/herois/${id}-walk.webp`), I = await tex(`px/b/herois/${id}-idle.webp`), Q = {}, fr = (src, c, r) => Q[src.uid + '_' + c + '_' + r] || (Q[src.uid + '_' + c + '_' + r] = new PIXI.Texture({ source: src.source, frame: new PIXI.Rectangle(c * 96, r * 120, 96, 120) }));
      const sp = new PIXI.Sprite(fr(I, 0, 0)); sp.anchor.set(.5, 112 / 120); sp.scale.set(.54); sp.visible = false; mundo.addChild(sp); const ring = anel(0xf3c76e); ring.visible = false; mundo.addChild(ring);
      const ini = NOS[H_INI[id]] ? H_INI[id] : 'd0-entry', h = { id, pe: 1, sp, ring, deck: 0, no: ini, wx: NOS[ini].x + Math.random(), wy: NOS[ini].y + Math.random(), cam: [], espera: 1 + Math.random() * 5, fa: Math.random() * 6, d: Math.floor(Math.random() * 4) };
      const ruas = Object.keys(NOS).filter(k => NOS[k].deck === 0 && V[k] && (NOS[k].role === 'street' || /J\d$/.test(k)));
      h.passo = dt => { const hr = horaJogo(), dorme = hr >= 22 || hr < 6, cozinha = id === 'bento' && modsOn.has('refeitorio') && ((hr >= 6.5 && hr < 8) || (hr >= 11.5 && hr < 13) || (hr >= 18 && hr < 19.5));
        const on = heroisOn.has(id) && !dorme && !cozinha; sp.visible = ring.visible = on; if (!on) return;
        if (!h.cam.length) { h.espera -= dt; if (h.espera <= 0) { const casa = H_CASA[id], alvo = Math.random() < .3 && modsOn.has(casa) && portaLote[casa] ? portaLote[casa] : ruas[Math.floor(Math.random() * ruas.length)], r = rota(h.no, alvo); h.cam = r ? r.slice(1).filter(k => NOS[k].deck === 0) : []; h.espera = 4 + Math.random() * 7; } }
        else { const n = NOS[h.cam[0]], vx = n.x - h.wx, vy = n.y - h.wy, L = Math.hypot(vx, vy); if (L < .1) { h.no = h.cam.shift(); } else { const k2 = Math.min(1, 3.2 * dt / L); h.wx += vx * k2; h.wy += vy * k2; const [a1, b1] = px(h.wx - vx, h.wy - vy), [a2, b2] = px(h.wx, h.wy); h.d = (a2 - a1) >= 0 ? ((b2 - b1) >= 0 ? 0 : 1) : ((b2 - b1) < 0 ? 2 : 3); h.fa += dt * 7; } }
        const [x, y] = px(h.wx, h.wy); sp.texture = h.cam.length ? fr(W, Math.floor(h.fa) % 6, h.d) : fr(I, 0, h.d); sp.x = x; sp.y = y; sp.zIndex = Math.round(y) + 3; ring.x = x; ring.y = y; ring.zIndex = Math.round(y) - 1; sp.tint = corGente; };
      heroisMapa.push(h); } catch (e) { console.warn('herói', id, e); }
    const heroiEm = (X, Y) => { const b0 = raiz.getBoundingClientRect(), x = X - b0.left, y = Y - b0.top; for (const h of heroisMapa) { if (!h.sp.visible || (h.deck || 0) !== dAt) continue; const g = h.sp.getBounds(); if (x > g.x - 10 && x < g.x + g.width + 10 && y > g.y - 6 && y < g.y + g.height + 10) return h.id; } return null; };

    // ---- obras (engenheiros vão até a porta e uma barra enche)
    const obras = [];
    const obra = (id, seg, aoFim) => {
      const alvo = id === 'reator' ? 'd0-plaza' : id === 'hangar' ? 'd0-entry' : (portaLote[id] || (BLD[id] && BLD[id].lote ? maisPerto(BLD[id].lote.footprint.x + BLD[id].lote.footprint.w / 2, BLD[id].lote.footprint.y + BLD[id].lote.footprint.h + 1) : 'd0-plaza'));
      const eng = pessoas.filter(p => p.tipo === 'eng' && !p.dentro), ch = (eng.length ? eng : pessoas.filter(p => !p.dentro).slice(0, 1)).slice(0, 3);
      for (const p of ch) { if (p.ponto) { LIVRE[p.ponto] = true; p.ponto = null; } p.no = maisPerto(p.wx, p.wy, p.deck || 0); const r = rota(p.no, alvo); p.cam = r ? r.slice(1) : []; p.acao = 'obra'; p.livre = 0; p.obra = true; }
      const g = new PIXI.Graphics(); camadaUI.addChild(g); const p0 = topo(id) || RC;
      const o = { id, ini: t, fim: t + seg, g, x: p0[0], y: p0[1] + 30, ch, aoFim }; obras.push(o); marca(id, '');
    };
    const fimObra = o => { o.g.destroy(); obras.splice(obras.indexOf(o), 1); for (const p of o.ch) { p.obra = false; p.livre = .5; p.cam = null; } flash(o.id); o.aoFim && o.aoFim(); };
    const flashs = [];
    const flash = id => { const p = topo(id); if (!p) return; const s = sprite(tHalo, p[0] - 120, p[1] - 40, 240, 3500, { blend: 'add', alpha: 1 }); s.tint = 0xfff1b0; flashs.push([s, t]); };

    // ---- noite (relógio do jogo: um dia dura 2 h reais, igual ao mapa antigo)
    let corNoite = 0xffffff, corGente = 0xffffff, t = 0, noiteV = 0;
    const rgb = (r, g, b) => (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
    const ceu = new PIXI.Sprite(gradiente([[0, 'rgba(30,45,110,0)'], [1, 'rgba(8,12,40,.55)']], 256, 256)); ceu.width = (WB[2] - WB[0]) * 1.15; ceu.height = (WB[3] - WB[1]) * 1.15; ceu.x = WB[0] - 160; ceu.y = WB[1] - 120; ceu.zIndex = 2999; ceu.alpha = 0; mundo.addChild(ceu);
    // lotes livres do deck 0 (sem prédio previsto ainda): fundação modular apagada por cima do piso
    const lotesApag = []; if (V2) { const tl = await tex('px/b/lote2/vazio.webp'); for (const l of P.decks[0].lots) { if (LOTE[l.id] || /^L0[179]$/.test(l.id)) continue; const f = l.footprint, c = [[f.x, f.y], [f.x + f.w, f.y], [f.x + f.w, f.y + f.h], [f.x, f.y + f.h]].map(q => px(...q)), xs = c.map(q => q[0]);
      const sl = new PIXI.Sprite(tl); sl.anchor.set(.5, .51); sl.x = (c[0][0] + c[2][0]) / 2; sl.y = (c[0][1] + c[2][1]) / 2; sl.scale.set((Math.max(...xs) - Math.min(...xs)) * 1.02 / tl.width); sl.zIndex = Math.round(sl.y) - 40; sl.alpha = .9; mundo.addChild(sl); lotesApag.push(sl); } }
    const ceusA = []; for (const di of [1, 2]) if (ANDAR[di]) { const c2 = new PIXI.Sprite(ceu.texture); c2.width = ceu.width; c2.height = ceu.height; c2.x = ceu.x; c2.y = ceu.y; c2.zIndex = 2999; c2.alpha = 0; ANDAR[di].addChild(c2); ceusA.push(c2); }   // a noite também chega aos decks 1 e 2
    const DIA = 2 * 3600e3, HQ = /[?&]hora=([\d.]+)/.exec(location.search), OFS = HQ ? ((+HQ[1] / 24 * DIA) - (Date.now() % DIA) + DIA) % DIA : 0, horaJogo = () => ((Date.now() + OFS) % DIA) / DIA * 24;
    const LUA = [.66, .74, .98], LUZ = [[0, LUA], [4.8, LUA], [5.8, [.8, .68, .82]], [6.8, [1, .92, .82]], [8, [1, 1, 1]], [16, [1, 1, 1]], [17.6, [1, .86, .68]], [19, [.76, .64, .82]], [20.5, LUA], [24, LUA]];
    const luz = h => { for (let i = 1; i < LUZ.length; i++) if (h <= LUZ[i][0]) { const [h0, c0] = LUZ[i - 1], [h1, c1] = LUZ[i], k = (h - h0) / (h1 - h0); return c0.map((v, j) => v + (c1[j] - v) * k); } return LUZ[0][1]; };
    const relogio = document.createElement('div'); relogio.className = 'spx-relogio'; relogio.style.cssText = 'position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 112px);z-index:3;font:700 12px system-ui;color:#ffe9b8;background:#0b141bb0;border-radius:9px;padding:3px 8px;pointer-events:none'; raiz.appendChild(relogio);
    const aplica = () => { const h = horaJogo(), noite = h < 5 || h >= 21 ? 1 : h < 7 ? (7 - h) / 2 : h >= 18 ? (h - 18) / 3 : 0;
      const c = luz(h).map(v => ligado ? v : v * .55); corNoite = rgb(...c); corGente = rgb(...c.map(v => .35 + .65 * v));
      ceu.alpha = noite * .38; for (const c2 of ceusA) c2.alpha = ceu.alpha; noiteV = noite; vfe.alpha = vFe.alpha = .15 + .85 * noite;
      for (const s of halos) fade(s, Math.min(1, noite * 1.3) * (s === REATOR ? (ligado && rEst ? .4 + .2 * rEst : 0) : ligado ? .75 : 0), 2);
      for (const [e, atraso] of jans) fade(e, ligado && ((h >= 17.5 + atraso * 2.5) || (h < atraso * 4) || (h < 6.5 && noite > .6 && atraso > .85)) ? 1 : 0, 1.5);
      const ic = h >= 6.5 && h < 17 ? '☀️' : (h >= 17 && h < 19) || (h >= 5 && h < 6.5) ? '🌅' : '🌙';
      relogio.textContent = `${CLIMA.chuva > .5 ? '⛈️' : CLIMA.chuva > .1 ? '🌧️' : CLIMA.vento > .6 ? '🌬️' : ic} ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')}`; };
    aplica(); const tmLuz = setInterval(aplica, 2000);

    // ---- laço principal
    let semG = false;
    // ---- clima (estúdio V26) e estações (V25): chuva em gotas desenhadas por cima, vento que balança mais as árvores, luz da estação
    const PRESET = { sol: [0, .12], vento: [0, .88], chuva: [.43, .32], 'chuva-forte': [1, .84] };
    const hashC = (i, s2) => { const v = Math.sin(i * 78.233 + s2 * 19.713) * 43758.5453; return v - Math.floor(v); };
    const climaPasso = dt => { const a = 1 - Math.exp(-dt * .5); CLIMA.chuva += (CLIMA.alvo.chuva - CLIMA.chuva) * a; CLIMA.vento += (CLIMA.alvo.vento - CLIMA.vento) * a; CLIMA.molhado = Math.max(0, Math.min(1, CLIMA.molhado + dt * (CLIMA.chuva * .05 - (1 - CLIMA.chuva) * .01)));
      const quer = CLIMA.chuva > .015 || CLIMA.vento > .3 || true; if (!climaCv) { climaCv = document.createElement('canvas'); climaCv.className = 'spx-clima'; climaCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'; raiz.appendChild(climaCv); climaQ = climaCv.getContext('2d'); }
      const W2 = raiz.clientWidth, H2 = raiz.clientHeight; if (climaCv.width !== W2) { climaCv.width = W2; climaCv.height = H2; } const q = climaQ; q.clearRect(0, 0, W2, H2);
      // luz da estação (só de dia): seca = sol dourado; chuvosa = luz difusa azulada
      if (noiteV < .5) { const g = q.createLinearGradient(0, 0, W2, H2), sol = { chuvas: .22, cheia: .18, vazante: .65, seca: .95 }[CLIMA.est] || .6; if (sol > .5) { g.addColorStop(0, 'rgba(255,223,155,.10)'); g.addColorStop(.45, 'rgba(255,242,200,.03)'); g.addColorStop(1, 'rgba(73,59,25,.03)'); } else { g.addColorStop(0, 'rgba(174,218,221,.06)'); g.addColorStop(.55, 'rgba(127,181,186,.05)'); g.addColorStop(1, 'rgba(37,97,109,.09)'); } q.fillStyle = g; q.fillRect(0, 0, W2, H2); }
      const r = CLIMA.chuva; if (r > .015) { q.fillStyle = `rgba(32,67,89,${r * (noiteV > .5 ? .08 : .2)})`; q.fillRect(0, 0, W2, H2);
        const n = Math.min(700, Math.floor(W2 * H2 / 1400 * r + 65 * r)), len = 11 + r * 23, dx = (.12 + CLIMA.vento * .45) * len; q.lineWidth = r > .65 ? 1.35 : .9; q.strokeStyle = `rgba(193,226,239,${.24 + r * .43})`; q.beginPath();
        for (let i = 0; i < n; i++) { const sp2 = 350 + hashC(i, 3) * 220 + r * 110, fx = hashC(i, 0) + t * sp2 * (.12 + CLIMA.vento * .45) / (W2 + 90), fy = hashC(i, 1) + t * sp2 / (H2 + 80), x = (fx - Math.floor(fx)) * (W2 + 90) - 45, y = (fy - Math.floor(fy)) * (H2 + 80) - 40; q.moveTo(x, y); q.lineTo(x + dx, y + len); } q.stroke(); }
      if (CLIMA.vento > .45) { for (let i = 0; i < 26; i++) { const f0 = hashC(i, 5) + t * (.18 + CLIMA.vento * .25), f = f0 - Math.floor(f0), x = (hashC(i, 6) * W2 + f * (80 + CLIMA.vento * 140)) % W2, y = hashC(i, 7) * H2 + Math.sin(t * 4 + i) * 6; q.save(); q.translate(x, y); q.rotate(f * 6 + i); q.fillStyle = i % 2 ? 'rgba(185,201,130,.75)' : 'rgba(114,152,77,.8)'; q.beginPath(); q.ellipse(0, 0, 3 * Z, 1.3 * Z, 0, 0, 7); q.fill(); q.restore(); } } };
    const TAM_SB = { capivara: 46, garca: 38, cagado: 26, perereca: 15, bemtevi: 14, sanhacu: 14, borboleta: 9, libelula: 9 };
    let sbA = -1; const sombrasVivas = () => { const a0 = 1 - .55 * noiteV; if (Math.abs(a0 - sbA) > .01) { sbA = a0; for (const sh of SOMBRAS) if (!sh.vivo) sh.alpha = sh.alpha0 !== undefined ? sh.alpha0 * a0 : a0; }
      for (const p of pessoas) { const par = p.s.parent; if (!par) continue; if (!p.sh) p.sh = somb(par, 30); else if (p.sh.parent !== par) par.addChild(p.sh);
        p.sh.x = p.s.x; p.sh.y = p.s.y + (p.flut ? 18 + 10 * Math.sin(t * 1.6 + p.fl) : 0); p.sh.visible = p.s.visible !== false && !p.dentro && p.s.alpha > .05; p.sh.vivo = 1; p.sh.alpha = Math.min(1, p.s.alpha) * (p.flut ? .35 : .85) * (1 - .55 * noiteV); p.sh.zIndex = p.s.zIndex - 1; }
      for (const h of heroisMapa) { const sp = h.sp, par = sp && sp.parent; if (!par) continue; if (!h.sh) { h.sh = somb(par, 32); h.sh.vivo = 1; } h.sh.x = sp.x; h.sh.y = sp.y + (h.pe ? 0 : 12); h.sh.visible = sp.visible; h.sh.zIndex = sp.zIndex - 1; }
      for (const b of (window.__fauna2 || [])) { const w = TAM_SB[b.k]; if (!w) continue; if (!b.sh) b.sh = somb(mundo, w); b.sh.x = b.x; b.sh.y = b.y + 2; b.sh.visible = b.s.visible; const voa = b.z > 4; b.sh.vivo = 1; b.sh.alpha = b.s.alpha * (voa ? .3 : .75) * (1 - .55 * noiteV); b.sh.scale.set((voa ? .7 : 1) * w / 128, (voa ? .7 : 1) * w / 256); b.sh.zIndex = Math.round(b.y) - 1; } };
    const portasPasso = dt => { for (const id in PORTAS) { const P = PORTAS[id]; P.kInt += Math.sign(P.aInt - P.kInt) * Math.min(Math.abs(P.aInt - P.kInt), dt * 1.4); P.kExt += Math.sign(P.aExt - P.kExt) * Math.min(Math.abs(P.aExt - P.kExt), dt * 1.4);
        for (const [D, k] of [[P.int, P.kInt], [P.ext, P.kExt]]) { const pisca = P.avisa && k > .5 ? (Math.sin(t * 6) > 0 ? 1 : .35) : 1, chave = Math.round(k * 40) + (P.avisa ? Math.round(pisca * 2) * 100 : 0) + (noiteV > .5 ? 1000 : 0);
          if (chave === D.k) continue; D.k = chave; const gr = D.gr; gr.clear(); const ps = (c, z) => { const [x, y] = P2(...P.gAt(D.d, c)); return [x, y - z * 8.19338]; };
          for (const [a, b] of [[-2.05, -1.68 * k], [1.68 * k, 2.05]]) { if (b - a < .05) continue; gr.poly([...ps(a, .55), ...ps(b, .55), ...ps(b, 5.35), ...ps(a, 5.35)]).fill({ color: 0x255665, alpha: .86 }).stroke({ width: 2, color: 0xccab75 }); const m = (a + b) / 2; gr.poly([...ps(m - .12, 2.7), ...ps(m + .12, 2.7), ...ps(m + .12, 3.2), ...ps(m - .12, 3.2)]).fill(0xc0ead9); }
          const [lx, ly] = ps(0, 5.7), cor = k > .5 ? 0xa6f2b6 : 0xf2b36c; gr.ellipse(lx, ly, 15, 10).fill({ color: cor, alpha: .3 * pisca }); gr.ellipse(lx, ly, 6, 4).fill({ color: cor, alpha: pisca }); } } };
    app.ticker.add(tk => { const dt = Math.min(.1, tk.deltaMS / 1000); t += dt; sombrasVivas(); climaPasso(dt); try { obraFx(dt); } catch (e) { } try { intrusaPasso(dt); } catch (e) { } try { pocasPasso(); } catch (e) { } try { portasPasso(dt); } catch (e) { } for (const c of PLACAS) { c.fa += dt; c.y = c.y0 - Math.abs(Math.sin(c.fa * 1.6)) * 5; c.scale.set(1 / Math.max(.75, Math.min(1.5, Z))); } for (const m of NPCM) { m.fa += dt; const ok = !dAt && (!m.p || (m.p.s.visible !== false && !m.p.dentro)); m.ct.visible = ok; if (ok) { m.ct.x = m.p ? m.p.s.x : m.x; m.ct.y = (m.p ? m.p.s.y - 78 : m.y) - Math.abs(Math.sin(m.fa * 2.5)) * 6; m.ct.scale.set(1 / Math.max(.8, Math.min(1.6, Z))); } } for (const c of CAIXAS.slice()) { c.fa += dt; if (c.vai) { c.vai += dt * 3; c.scale.set(1 + (c.vai - 1) * .6); c.alpha = Math.max(0, 2 - c.vai); if (c.vai >= 2) { c.destroy(); CAIXAS.splice(CAIXAS.indexOf(c), 1); } } else { c.sp.y = -Math.abs(Math.sin(c.fa * 3)) * 10; c.visible = !dAt; } } for (const k in bolhas) { const q = bolhas[k]; if (q.visible) { q.x = q.bx; q.y = q.by + Math.sin(t * 3 + q.bx) * 5; q.scale.set(Math.max(.9, 1 / Math.max(.6, Z))); } } for (const k in selos) { const sl = selos[k]; if (sl.visible) sl.alpha = sl.obra ? 1 : Math.max(0, Math.min(1, (Z - .8) / .3)); } fauna(dt); animaPortas(dt); for (const h of heroisMapa) h.passo(dt); fauna2(dt); flora2(dt); escola2(dt); estufa2(dt); refeit2(dt); conviv2(dt); atualizaBalao(dt); { const temA = R_temAloj(), hh = horaJogo(), porta = portaLote.alojamento; pessoas.forEach((p, i) => { if (i < 3 || String(p.k).startsWith('faisca') || !temA) { if (p.s.dormindo) { p.s.dormindo = false; p.s.visible = true; } return; }
        const deita = 21.6 + (i % 6) * .15, acorda = 6 + (i % 5) * .12, dorme = hh >= deita || hh < acorda, vai = !dorme && hh >= deita - .55 && hh < deita;
        if (vai && !p.casa && porta && !p.obra && (p.deck || 0) === 0) { p.casa = 1; if (p.ponto) { LIVRE[p.ponto] = true; p.ponto = null; } p.no = maisPerto(p.wx, p.wy, 0); const r = rota(p.no, porta); if (r) { p.cam = r.slice(1); p.acao = 'entra'; p.livre = 0; p.pose = null; p.sent = null; } }
        if (p.casa && p.dentro && !dorme) p.livre = Math.max(p.livre, 1.5);
        if (p.s.dormindo !== dorme) { p.s.dormindo = dorme; p.s.visible = !dorme; if (!dorme && porta && NOS[porta]) { p.casa = 0; p.wx = NOS[porta].x; p.wy = NOS[porta].y; p.no = porta; p.cam = null; p.dentro = false; p.deck = 0; mundo.addChild(p.s); p.s.alpha = 0; fade(p.s, 1, .8); p.livre = 1 + Math.random() * 2; } } }); } { const alvo = Z >= 1.3 ? 1 : Z < 1.15 ? 0 : abertos; abertos = alvo; for (const b in BLD) { const R = BLD[b]; if (!R.inn) continue; const a = R.temInt ? abertos : 0; R.ia = (R.ia || 0) + (a - (R.ia || 0)) * Math.min(1, dt * 6); const v = R.ia > .01; R.inn.visible = v; R.lz.visible = v && corNoite !== 0xffffff; R.jn.visible = R.ia < .5; if (R.zz) { const dorme = corNoite !== 0xffffff, n = Math.min(R.zzMax ?? R.zz.length, R.zz.length, op.grupo ? Object.values(op.grupo).reduce((a, b) => a + b, 0) : 12); R.zz.forEach((z, k) => { const on = v && dorme && k < n; z.visible = on; if (on) { const c = (t * .45 + z.ph) % 1; z.alpha = R.ia * Math.sin(c * Math.PI); z.x = z.bx + 6 * c; z.y = z.by - 18 * c; z.scale.set(.7 + .5 * c); } }); } if (R.camadas) for (const c of R.camadas) { c.visible = v; c.alpha = R.ia; } if (R.dorm) { const hh = horaJogo(); for (const d of R.dorm) { const quer = hh >= 21.6 + (d.idx % 6) * .15 || hh < 6 + (d.idx % 5) * .12;   // sono V28: cada um deita e levanta num horário
          if (d.st === undefined) d.st = quer ? 'sleep' : 'off'; else if (quer && (d.st === 'off' || d.st === 'rise')) { d.st = 'settle'; d.t0 = t; } else if (!quer && (d.st === 'sleep' || d.st === 'settle')) { d.st = 'rise'; d.t0 = t; }
          let tx = null; if (d.st === 'settle') { const k = (t - d.t0) / 1.2; if (k >= 1) d.st = 'sleep'; else tx = d.tr ? d.tr[Math.min(2, Math.floor(k * 3))] : d.fr[0]; } if (d.st === 'sleep') tx = d.fr[Math.floor(t * 2 + d.ph) % 4];
          if (d.st === 'rise') { const k = (t - d.t0) / 1.2; if (k >= 1) d.st = 'off'; else tx = d.tr ? d.tr[2 - Math.min(2, Math.floor(k * 3))] : d.fr[0]; }
          d.visible = v && !!tx; if (d.visible) { d.alpha = R.ia; d.texture = tx; d.width = 64; d.height = 80; } } } if (v) { R.inn.alpha = R.ia; R.lz.alpha = R.ia * .9; R.im.alpha = 1 - R.ia; } else if (R.temInt || R.im.alpha < 1) R.im.alpha = 1; } } for (const a in NEV) for (const sp of NEV[a]) { sp.alpha += (sp.alvo - sp.alpha) * Math.min(1, dt * 1.2); sp.visible = sp.alpha > .01; if (sp.visible) { sp.x = sp.bx + 30 * Math.sin(t * .07 + sp.ph); sp.y = sp.by + 18 * Math.cos(t * .05 + sp.ph); } } { const q = Math.floor(t * 8) % 16; for (const a of aguas) { if (a.so) { a.s.visible = est.A === a.so; if (!a.s.visible) continue; } a.s.texture = a.fr[q]; if (a.refl) a.s.alpha = corNoite === 0xffffff ? 1 : .6; } } for (const v of vegs) { const q = BRISA ? Math.floor(t * 6 + v.f) % 12 : 0; if (q !== v.q) { v.q = q; v.s.texture = v.fr[q]; } }
      for (const s of fades) { const d = s.alvo - s.alpha, passo = dt / s.vel; if (Math.abs(d) <= passo) { s.alpha = s.alvo; fades.delete(s); } else s.alpha += Math.sign(d) * passo; }
      for (const p of pessoas) {
        if (semG && p.flut) { desenha(p, false); continue; }
        if (p.livre > 0 && p.livre - dt <= 0 && N3[p.k] && (p.pose === 'sit' || p.pose === 'smell') && !(p.trans && p.trans.volta) && N3[p.k].length > 2) { p.trans = { t0: t, volta: true }; p.livre = p.pose === 'sit' ? .8 : .4; }
        if (p.noElev) { p.s.alpha = 0; if (p.livre - dt <= 0) { p.noElev = false; fade(p.s, 1, .4); } }
        if (p.livre > 0) { p.livre -= dt; if (p.livre <= 0 && p.dentro) { p.dentro = false; fade(p.s, 1); } if (p.livre > 0 || p.obra && (!p.cam || !p.cam.length)) { desenha(p, false); continue; } }
        if (p.obra && (!p.cam || !p.cam.length)) { desenha(p, false); continue; }
        if (semCasaV && !p.obra && !p.flut && !(p.deck > 0) && !String(p.k).startsWith('faisca')) {
          const HN = portaLote.alojamento || 'd0-plaza', E = NOS[HN];
          if (!p.hz) { const a = Math.random() * Math.PI * 2, r = .6 + Math.random() * 1.6; p.hz = [E.x + Math.cos(a) * r, E.y + Math.sin(a) * r * .7]; p.pose = null; p.sent = null; if (p.dentro) { p.dentro = false; fade(p.s, 1); } if (p.ponto) { LIVRE[p.ponto] = true; p.ponto = null; }
            p.no = maisPerto(p.wx, p.wy, 0); const r2 = rota(p.no, HN); p.cam = r2 ? r2.slice(1) : []; p.acao = 'fica'; p.livre = 0; }
          if (!p.cam || !p.cam.length) {
          const vx = p.hz[0] - p.wx, vy = p.hz[1] - p.wy, d = Math.hypot(vx, vy);
          if (d > .06) { const k = Math.min(1, p.vel * .8 * dt / d), ox = p.wx, oy = p.wy; p.wx += vx * k; p.wy += vy * k; if (N3[p.k]) p.d4 = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 1 : 3) : (vy > 0 ? 0 : 2); const [a1, b1] = px(ox, oy), [a2, b2] = px(p.wx, p.wy); p.fase = (p.fase + Math.hypot(a2 - a1, b2 - b1) / 46) % 1; desenha(p, true); }
          else { if (N3[p.k]) { const ex = E.x - p.wx, ey = E.y - p.wy; p.d4 = Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 1 : 3) : (ey > 0 ? 0 : 2); } p.pose = 'idle'; desenha(p, false); p.s.x += Math.sin(t * 9 + p.wx * 7) * .5; }   // tremendo de leve
          continue; } }
        if (!p.cam || !p.cam.length) { p.pose = null; p.sent = null; const [alvo, acao] = DEST(p), r = rota(p.no, alvo); if (!r) { if (p.ponto) { LIVRE[p.ponto] = true; p.ponto = null; } p.livre = 2; continue; } p.cam = r.slice(1); p.acao = acao; if (!p.cam.length) { p.livre = 3; continue; } }
        const n = NOS[p.cam[0]], vx = n.x - p.wx, vy = n.y - p.wy, d = Math.hypot(vx, vy);
        if (d < .05) { p.no = p.cam.shift();
          if (DECKS && p.cam.length && NOS[p.no].role === 'elevator' && NOS[p.cam[0]].role === 'elevator' && NOS[p.cam[0]].deck !== NOS[p.no].deck) {   // entra no elevador e sai no outro deck
            const eid = p.no.split('-')[1]; porta(eid, NOS[p.no].deck); let hops = 0; while (p.cam.length && NOS[p.cam[0]].role === 'elevator') { p.no = p.cam.shift(); hops++; } const nn = NOS[p.no]; setTimeout(() => porta(eid, nn.deck), (1.2 + 1.1 * hops) * 1000); p.wx = nn.x; p.wy = nn.y; p.deck = nn.deck;
            p.s.alpha = 0; fade(p.s, 1, .5); (p.deck && ANDAR[p.deck] ? ANDAR[p.deck] : mundo).addChild(p.s); p.livre = 1.6 + 1.1 * hops; p.noElev = true; desenha(p, false); continue; }
          if (!p.cam.length) { if (p.acao === 'entra') { p.dentro = true; fade(p.s, 0); p.livre = 6 + Math.random() * 8; } else if (p.acao === 'para') { if (n.f) p.setor = setorDe(n.f[0], n.f[1]); p.livre = 6 + Math.random() * 10;
          if (N3[p.k]) { p.d4 = D4[n.dir] !== undefined ? D4[n.dir] : p.d4; p.trans = { t0: t }; if (n.tipo === 'assento') { p.pose = 'sit'; p.sent = n; p.livre = 12 + Math.random() * 18; } else if (n.tipo === 'smell_flower') { p.pose = 'smell'; p.livre = 4 + Math.random() * 3; } else { p.pose = 'idle'; p.trans = null; } } } else if (p.acao !== 'obra') p.livre = 4 + Math.random() * 6; } continue; }
        if (N3[p.k]) p.d4 = Math.abs(vx) > Math.abs(vy) * 1.15 ? (vx > 0 ? 1 : 3) : Math.abs(vy) > Math.abs(vx) * 1.15 ? (vy > 0 ? 0 : 2) : (p.d4 !== undefined ? p.d4 : 0);
        let sct = setorDe(vx, vy); const ang = sct * 22.5; if (Math.abs(((ang - p.setor * 22.5 + 540) % 360) - 180) < 15) sct = p.setor; p.setor = sct;
        const k = Math.min(1, p.vel * dt / d), ox = p.wx, oy = p.wy; p.wx += vx * k; p.wy += vy * k; const [a1, b1] = px(ox, oy), [a2, b2] = px(p.wx, p.wy); p.fase = (p.fase + Math.hypot(a2 - a1, b2 - b1) / 46) % 1; desenha(p, true); }
      { const pul = rInt * (.78 + .22 * Math.sin(t * 2 * Math.PI / 3.5)); RE.alpha = pul; cabE.alpha = pul; }
      for (const e of eds) e.tint = corNoite; for (const p of pessoas) p.s.tint = corGente;
      { const k = [(corNoite >> 16 & 255) / 255, (corNoite >> 8 & 255) / 255, (corNoite & 255) / 255]; const tq = (Math.round(0x8d * k[0]) << 16) | (Math.round(0x99 * k[1]) << 8) | Math.round(0xa3 * k[2]); for (const s2 of lotesApag) s2.tint = tq; }
      if (DECKS && dAt) { const A = ANDAR[dAt], pes = A._pes || (A._pes = new Set()); if (A._n !== A.children.length) { pes.clear(); for (const p of pessoas) pes.add(p.s); for (const h of heroisMapa) pes.add(h.sp); for (const e of eds) pes.add(e); for (const h of halos) pes.add(h); A._n = A.children.length; }
        const cr = (corNoite >> 16 & 255) / 255, cg = (corNoite >> 8 & 255) / 255, cb = (corNoite & 255) / 255;
        for (const ch of A.children) { if (pes.has(ch) || ceusA.includes(ch)) continue; if (ch._t0 === undefined) ch._t0 = ch.tint === undefined ? 0xffffff : (typeof ch.tint === 'number' ? ch.tint : 0xffffff); const t0 = ch._t0;
          ch.tint = (Math.round((t0 >> 16 & 255) * cr) << 16) | (Math.round((t0 >> 8 & 255) * cg) << 8) | Math.round((t0 & 255) * cb); } }
      const vento = .55 + CLIMA.vento * 2.2; for (const g of malhas) { const d = g.buf.data, o = g.orig, H = g.H * g.lim, w = Math.sin((t + g.fase) * 2 * Math.PI / g.per * (1 + CLIMA.vento * .6)) * vento;
        for (let i = 0; i < d.length; i += 2) { const y = o[i + 1]; if (y < H) { const f = (1 - y / H) ** 1.6; d[i] = o[i] + w * 2.6 * f + Math.sin(t * 1.7 + o[i] * .05) * .8 * f; d[i + 1] = y + Math.abs(w) * .8 * f; } } g.buf.update(); }
      for (const o of obras.slice()) { const k = Math.min(1, (t - o.ini) / (o.fim - o.ini)); o.g.clear().roundRect(o.x - 60, o.y, 120, 14, 7).fill({ color: 0x0b141b, alpha: .85 }).roundRect(o.x - 58, o.y + 2, 116 * k, 10, 5).fill(0xffd76a); if (k >= 1) fimObra(o); }
      for (const f of flashs.slice()) { const k = (t - f[1]) / 1.2; f[0].alpha = Math.max(0, 1 - k); if (k >= 1) { f[0].destroy(); flashs.splice(flashs.indexOf(f), 1); } }
      if (DECKS) { for (const g of [marcas, selos, bolhas]) for (const k in g) g[k].renderable = k === 'reator' || k.startsWith('E') || dkDe(k) === dAt; for (const o of obras) o.g.renderable = o.id === 'reator' || dkDe(o.id) === dAt; }
      if (!ligado && marcas.reator && marcas.reator.visible) marcas.reator.scale.set(1 + .12 * Math.sin(t * 5));
    });

    // ---- câmera: arrastar, pinça e roda
    const W = () => raiz.clientWidth || innerWidth, H = () => raiz.clientHeight || innerHeight;
    let Z = .6, cx = 0, cy = 0, ZMIN = .3; const ZMAX = 2.2;
    const cam = () => { ZMIN = Math.max(W() / (WB[2] - WB[0]), H() / (WB[3] - WB[1])) * (V2 ? 1 : 1.28);   // afastar ao máximo ainda deixa arrastar o mapa um pouco (como no WOS)
       if (Z < ZMIN) Z = ZMIN; cx = Math.min(-WB[0] * Z, Math.max(W() - WB[2] * Z, cx)); cy = Math.min(-WB[1] * Z, Math.max(H() - WB[3] * Z, cy)); mundo.x = cx; mundo.y = cy; mundo.scale.set(Z); };
    const focaPx = (x, y, anima) => { const ax = W() / 2 - x * Z, ay = H() * .45 - y * Z; if (!anima) { cx = ax; cy = ay; cam(); return; } const c0 = [cx, cy], t0 = performance.now(); const passo = () => { const k = Math.min(1, (performance.now() - t0) / 800), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; cx = c0[0] + (ax - c0[0]) * e; cy = c0[1] + (ay - c0[1]) * e; cam(); if (k < 1 && !morto()) requestAnimationFrame(passo); }; passo(); };
    Z = Math.max(.72, Math.min(.95, W() / 490)); focaPx(...px(60, 62)); const ro = new ResizeObserver(() => cam()); ro.observe(raiz);
    const zoomEm = (nz, sx, sy) => { const b = raiz.getBoundingClientRect(); sx -= b.left; sy -= b.top; nz = Math.max(ZMIN, Math.min(ZMAX, nz)); const mx = (sx - cx) / Z, my = (sy - cy) / Z; Z = nz; cx = sx - mx * Z; cy = sy - my * Z; cam(); };
    const palco = app.canvas, dedos = new Map(); let toque = null, pinca = null, arr = null;
    // toque: procura o prédio sob o dedo (coordenadas do canvas); o da frente ganha
    const bolhas = {};
    const bolhaEm = (X, Y) => { const b0 = raiz.getBoundingClientRect(), x = X - b0.left, y = Y - b0.top; for (const k in bolhas) { const q = bolhas[k]; if (!q.visible) continue; const g = q.getBounds(); if (x > g.x - 8 && x < g.x + g.width + 8 && y > g.y - 8 && y < g.y + g.height + 8) return k; } return null; };
    const tocado = (X, Y) => { const b0 = raiz.getBoundingClientRect(), x = X - b0.left, y = Y - b0.top; let ac = null, z = -1;
      const testa = (id, q, k, zz) => { if (x > q.x + q.width * k && x < q.x + q.width * (1 - k) && y > q.y + q.height * k && y < q.y + q.height * (1 - k) && zz > z) { z = zz; ac = id; } };
      if (DECKS) for (const id of ['E1', 'E2', 'E3']) testa(id, ELEV[id].getBounds(), .28, ELEV[id].zIndex + (dAt ? 5000 : 0));
      for (const b in BLD) { const R = BLD[b]; if (DECKS && (R.deck || 0) !== dAt) continue;
        if (R.im.visible && R.im.texture !== PIXI.Texture.EMPTY) testa(b, R.im.getBounds(), b === 'hangar' ? 0 : .12, R.im.zIndex);
        else if (R.cant) { const xs = R.cant.map(q => q[0] * Z + cx), ys = R.cant.map(q => q[1] * Z + cy); testa(b, { x: Math.min(...xs), y: Math.min(...ys) - 40 * Z, width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) + 40 * Z }, .08, R.dy); } }
      testa('reator', RB.getBounds(), .1, RZ);
      if (!ac && V2 && AV2.lag && !dAt) { const wx = (x - cx) / Z, wy = (y - cy) / Z; for (const a in AV2.zonas) { const Zn = AV2.zonas[a]; if (Math.abs(wx - Zn.cx) < 250 && Math.abs(wy - (Zn.cy - 60)) < 170 && !nevoada.has(a)) ac = 'agro-' + a; } }
      else if (!ac && livre && !dAt) { const wx = (x - cx) / Z, wy = (y - cy) / Z; if (livre(wx, wy)) { const k = wy < 815 ? (wx < 1080 ? 'A' : 'B') : (wx < 1080 ? 'C' : 'D'); if (!nevoada.has(k)) ac = 'agro-' + k; } }
      return ac; };
    palco.addEventListener('pointerdown', e => { try { palco.setPointerCapture(e.pointerId); } catch (_) {} dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 1) { arr = [e.clientX, e.clientY, cx, cy]; toque = [e.clientX, e.clientY]; }
      else if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: Z }; arr = null; toque = null; } });
    palco.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinca && dedos.size >= 2) { const [a, b] = [...dedos.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (pinca.m) { cx += mx - pinca.m[0]; cy += my - pinca.m[1]; } pinca.m = [mx, my]; zoomEm(pinca.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinca.d, mx, my); }
      else if (arr) { cx = arr[2] + e.clientX - arr[0]; cy = arr[3] + e.clientY - arr[1]; cam(); } });
    const solta = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pinca = null; if (dedos.size === 1) { const [q] = [...dedos.values()]; arr = [q[0], q[1], cx, cy]; }
      if (dedos.size === 0) { arr = null; if (toque && e.type === 'pointerup' && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) < 8) { const ib = intr && intr.fase === 'estufa' && !dAt && (() => { const b0 = raiz.getBoundingClientRect(), x = e.clientX - b0.left, y = e.clientY - b0.top, g = intr.s.getBounds(), g2 = intr.bb.getBounds(); return (x > g.x - 14 && x < g.x + g.width + 14 && y > g.y - 14 && y < g.y + g.height + 14) || (x > g2.x - 10 && x < g2.x + g2.width + 10 && y > g2.y - 10 && y < g2.y + g2.height + 10); })();
        if (ib) { op.aoTocar && op.aoTocar('intrusa'); toque = null; return; }
        if (NPCM.length && !dAt) { const b0 = raiz.getBoundingClientRect(), x = e.clientX - b0.left, y = e.clientY - b0.top, m = NPCM.find(q => { if (!q.ct.visible) return false; const g = q.ct.getBounds(); return x > g.x - 16 && x < g.x + g.width + 16 && y > g.y - 16 && y < g.y + g.height + 30; }); if (m) { toque = null; op.aoTocar && op.aoTocar('npc-' + m.id); return; } }
        if (CAIXAS.length && !dAt) { const b0 = raiz.getBoundingClientRect(), x = e.clientX - b0.left, y = e.clientY - b0.top, c = CAIXAS.find(q => { if (q.vai) return false; const g = q.getBounds(); return x > g.x - 18 && x < g.x + g.width + 18 && y > g.y - 18 && y < g.y + g.height + 18; }); if (c) { toque = null; op.aoTocar && op.aoTocar('caixa-' + c.idx); return; } }
        if (portaoM && !dAt) { const b0 = raiz.getBoundingClientRect(), g = portaoM.getBounds(), x = e.clientX - b0.left, y = e.clientY - b0.top; if (x > g.x - 16 && x < g.x + g.width + 16 && y > g.y - 16 && y < g.y + g.height + 16) { op.aoTocar && op.aoTocar('portao-' + portaoM.gid); toque = null; return; } }
        const hr = heroiEm(e.clientX, e.clientY), bo = !hr && bolhaEm(e.clientX, e.clientY), jd = !hr && !bo && jardimEm(e.clientX, e.clientY); if (hr) { op.aoTocar && op.aoTocar('heroi-' + hr); } else if (jd) { op.aoTocar && op.aoTocar('jardim-' + jd); } else if (bo) { op.aoColetar && op.aoColetar(bo); } else { const id = tocado(e.clientX, e.clientY); if (id && /^E\d$/.test(id)) { porta(id); setTimeout(abreElevador, 320); } else if (id && op.aoTocar) op.aoTocar(id); } } toque = null; } };
    palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta);
    palco.addEventListener('wheel', e => { e.preventDefault(); zoomEm(Z * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });

    // ---- chegada: a estação vista de fora
    if (op.chegada) { const c = document.createElement('div'); c.style.cssText = 'position:absolute;inset:0;z-index:4;background:#05070d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#ffd76a;font:800 16px system-ui;transition:opacity 1s';
      c.innerHTML = '<img src="img/setor/estacao-semente.webp" alt="" style="max-width:92%;max-height:70%;border-radius:14px"><b>Seed Station · Seu distrito</b>'; raiz.appendChild(c);
      const some = () => { c.style.opacity = 0; setTimeout(() => c.remove(), 1000); }; c.onclick = some; setTimeout(some, 4200); }

    // ---- elevador: escolher o deck (com atalhos na lateral)
    let elevAlvo = null;
    const vaiDeck = (n, anima = true) => { if (!DECKS || n === dAt || n < 0 || n > 2) return; const tr = document.createElement('div');
      tr.style.cssText = 'position:absolute;inset:0;z-index:3;background:#05070d;opacity:0;transition:opacity .22s;display:flex;align-items:center;justify-content:center;color:#ffd76a;font:400 20px "Lilita One",system-ui;pointer-events:none;text-align:center;padding:20px';
      tr.textContent = '🛗 ' + ANDAR_NOME[n]; raiz.appendChild(tr); requestAnimationFrame(() => tr.style.opacity = 1);
      setTimeout(() => { dAt = n; for (const di of [1, 2]) if (ANDAR[di]) ANDAR[di].visible = di === n; balao.visible = false; (n ? ANDAR[n] : mundo).addChild(balao); balao.zIndex = n ? 9000 : 3900; pintaAtalho(); op.aoDeck && op.aoDeck(n); tr.style.opacity = 0; setTimeout(() => tr.remove(), 300); }, anima ? 380 : 0); };
    const atalho = document.createElement('div'); atalho.className = 'spx-decks';
    const pintaAtalho = () => { atalho.innerHTML = [2, 1, 0].map(n => `<button data-d="${n}" class="${n === dAt ? 'on' : ''} ${n === elevAlvo && n !== dAt ? 'alvo' : ''}">${n}</button>`).join('');
      atalho.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); vaiDeck(+b.dataset.d); }); };
    const abreElevador = () => { raiz.querySelectorAll('.spx-elev').forEach(x => x.remove()); const m = document.createElement('div'); m.className = 'spx-elev';
      m.innerHTML = `<div class="spx-elev-cx"><b>🛗 Elevador</b>${[2, 1, 0].map(n => `<button data-d="${n}" class="${n === dAt ? 'aqui' : ''} ${n === elevAlvo && n !== dAt ? 'alvo' : ''}"><span>${n}</span><em>${ANDAR_NOME[n].split(' · ')[1]}</em>${n === dAt ? '<small>você está aqui</small>' : ''}</button>`).join('')}<button class="x">Fechar</button></div>`;
      raiz.appendChild(m); m.onclick = e => { if (e.target === m) m.remove(); }; m.querySelector('.x').onclick = () => m.remove();
      m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { m.remove(); vaiDeck(+b.dataset.d); }); op.aoElevador && op.aoElevador(); };
    if (DECKS) { raiz.appendChild(atalho); pintaAtalho(); }
    window.__spx = { BLD, mundo, px, pessoas, vaiDeck, heroisMapa, CLIMA, cam: (z, x, y) => { Z = z; cx = x; cy = y; cam(); } };   // para testes
    await pinta(); await reator(ligado ? 1 : 0); if (!ligado) rInt = 0;
    clearInterval(tmDica); nOk = nPed; const tt = aviso.querySelector('.spx-p'); if (tt) tt.textContent = 'Pronto!'; const bb = aviso.querySelector('.spx-b'); if (bb) bb.style.width = '100%'; aviso.classList.remove('spx-carrega'); aviso.style.opacity = 0; aviso.style.pointerEvents = 'none'; setTimeout(() => aviso.remove(), 550);
    return {
      get ligado() { return ligado; },
      consertar(seg = 3) { obra('reator', seg, async () => { ligado = true; await reator((nivelDe.reator || 0) + 1); rInt = RN[rEst][3]; await pinta(); aplica(); setTimeout(() => op.aoLigar && op.aoLigar(), 2500); }); },
      religar(id, seg = 3, aoFim) { obra(id, seg, async () => { modsOn.add(id); await pinta(); aplica(); aoFim && aoFim(); }); },
      naTela(id) { const p = topo(id); if (!p) return null; return { x: cx + p[0] * Z, y: cy + (p[1] + (ELEV[id] ? 30 : 70)) * Z }; },
      focar(id) { if (DECKS && String(id).startsWith('agro') && dAt) vaiDeck(0); const p = topo(id); if (p) focaPx(p[0], p[1] + 80, true); },
      coleta(id, ic) { let q = bolhas[id]; if (!ic) { if (q) q.visible = false; return; }
        if (!q) { q = bolhas[id] = new PIXI.Container(); const g = new PIXI.Graphics(); g.circle(0, 0, 21).fill({ color: 0xfff4dc, alpha: .96 }).stroke({ width: 3, color: 0x3fae7a }); g.poly([-7, 18, 7, 18, 0, 29]).fill({ color: 0xfff4dc }); q.tx = texto('', 22, '#000000'); q.tx.anchor.set(.5); q.addChild(g, q.tx); camadaUI.addChild(q); }
        q.tx.text = ic; const p = topo(id); if (!p) return; q.bx = p[0]; q.by = p[1] - 10; q.visible = true; },
      portao(id, on) { portaoSet(id, on); },
      // caixas de suprimentos deixadas pela equipe anterior (início do jogo): baús pulando nas ruas perto da praça
      async caixas(n) { for (const c of CAIXAS) c.destroy(); CAIXAS.length = 0; if (!n) return;
        const T = await PIXI.Assets.load(BASE.replace(/planta\/v3\/$/, '') + 'img/mg/bau-fechado.webp'), c0 = NOS['d0-plaza'] || NOS['d0-entry'];
        const cand = Object.keys(NOS).filter(k => NOS[k].deck === 0 && V[k] && NOS[k].role === 'street').map(k => NOS[k]).sort((a, b) => Math.hypot(a.x - c0.x, a.y - c0.y) - Math.hypot(b.x - c0.x, b.y - c0.y));
        const esc = []; for (const q of cand) { if (esc.every(e => Math.hypot(e.x - q.x, e.y - q.y) > 7)) esc.push(q); if (esc.length >= n) break; }
        esc.forEach((q, i) => { const [x, y] = px(q.x, q.y), ct = new PIXI.Container(), gl = new PIXI.Graphics(); gl.ellipse(0, 0, 34, 14).fill({ color: 0xffd34a, alpha: .35 }); const sp = new PIXI.Sprite(T); sp.anchor.set(.5, .9); sp.width = sp.height = 62; ct.addChild(gl, sp); ct.x = x; ct.y = y; ct.zIndex = Math.round(y) + 3; ct.idx = i; ct.sp = sp; ct.fa = i; mundo.addChild(ct); CAIXAS.push(ct); });
        if (esc.length) { const [x, y] = px(esc[0].x, esc[0].y); focaPx(x, y, true); } },
      // mini-missão de morador: balão redondo com ícone em cima de alguém que está andando pela rua
      async npcMis(id, ic) { if (NPCM.some(m => m.id === id)) return true; const usados = new Set(NPCM.map(m => m.p));
        const cand = pessoas.filter(p => !usados.has(p) && (p.deck || 0) === 0 && !p.dentro && p.s.visible !== false && !String(p.k).startsWith('faisca') && !p.s.dormindo);
        const longe = cand.filter(p => NPCM.every(m => !m.p || Math.hypot(m.p.s.x - p.s.x, m.p.s.y - p.s.y) > 110)); if (longe.length) cand.splice(0, cand.length, ...longe);
        if (!cand.length) return false; const emTela = cand.filter(p => { const gx = p.s.x * Z + cx, gy = p.s.y * Z + cy; return gx > 40 && gx < W() - 40 && gy > 150 && gy < H() - 160; });
        const pp = (emTela.length ? emTela : cand)[Math.floor(Math.random() * (emTela.length || cand.length))];
        const ct = new PIXI.Container();
        if (/^img\//.test(ic)) { const T = await PIXI.Assets.load(BASE.replace(/planta\/v3\/$/, '') + ic), sp = new PIXI.Sprite(T); sp.anchor.set(.5, .94); sp.width = sp.height = 66; sp.y = 33; ct.addChild(sp); ct.sp = sp; }   // balão do GPT já tem moldura e pino
        else { const g = new PIXI.Graphics(); g.circle(0, 0, 25).fill({ color: 0xfff8e6 }).stroke({ width: 4, color: 0xd9a441 }); g.poly([-8, 20, 8, 20, 0, 33]).fill(0xd9a441); const tx = texto(ic, 26); tx.anchor.set(.5); ct.addChild(g, tx); }
        ct.zIndex = 3890; mundo.addChild(ct); NPCM.push({ id, p: pp, ct, fa: Math.random() * 6 }); return true; },
      // evento do distrito: balão fixo num lugar (prédio, jardim, zona, rua) ou seguindo a Faísca
      async evMis(id, ic, alvo) { if (NPCM.some(m => m.id === id)) return true; let x, y, p = null; const [k, v] = String(alvo || 'rua').split(':');
        if (k === 'faisca') { p = pessoas.find(q => String(q.k).startsWith('faisca')); if (!p) return false; }
        else if (k === 'bld' || k === 'jardim') { const q = topo(k === 'jardim' ? 'jardim-' + v : v); if (!q) return false; [x, y] = [q[0], q[1] + 40]; }
        else if (k === 'agro') { const Zn = AV2.zonas && AV2.zonas[v]; if (!Zn) return false; [x, y] = [Zn.cx + (Math.random() - .5) * 120, Zn.cy - 40 + (Math.random() - .5) * 60]; }
        else { const ks = Object.keys(NOS).filter(n => NOS[n].deck === 0 && V[n] && NOS[n].role === 'street'); const n = NOS[ks[Math.floor(Math.random() * ks.length)]]; [x, y] = px(n.x, n.y); }
        const ct = new PIXI.Container(), T = await PIXI.Assets.load(BASE.replace(/planta\/v3\/$/, '') + ic), sp = new PIXI.Sprite(T); sp.anchor.set(.5, .94); sp.width = sp.height = 72; sp.y = 33; ct.addChild(sp); ct.sp = sp;
        ct.zIndex = 3890; mundo.addChild(ct); NPCM.push({ id, p, x, y, ct, fa: Math.random() * 6, ev: 1 }); return true; },
      async npcMisFim(id) { const i = NPCM.findIndex(m => m.id === id); if (i < 0) return null; const m = NPCM[i], b0 = raiz.getBoundingClientRect(), g = m.ct.getBounds(), pos = { x: b0.left + g.x + g.width / 2, y: b0.top + g.y + g.height / 2 }; NPCM.splice(i, 1);
        if (m.ct.sp) { try { m.ct.sp.texture = await PIXI.Assets.load(BASE.replace(/planta\/v3\/$/, '') + 'img/npc-mis/concluida.webp'); } catch (e) { } const y0 = m.ct.y, t0 = t; const sobe = () => { if (m.ct.destroyed) return; const k = (t - t0) / .9; m.ct.y = y0 - k * 40; m.ct.alpha = 1 - Math.max(0, k - .4) / .6; if (k >= 1) { app.ticker.remove(sobe); m.ct.destroy(); } }; app.ticker.add(sobe); }
        else m.ct.destroy(); return pos; },
      caixaPega(i) { const c = CAIXAS.find(q => q.idx === i); if (!c) return null; const b0 = raiz.getBoundingClientRect(), g = c.getBounds(), p = { x: b0.left + g.x + g.width / 2, y: b0.top + g.y + g.height / 2 }; c.vai = 1; return p; },
      intrusa(m) { intrusaSet(m); if (m === 'entra' && AGRO) { const G = AGRO.gates.find(g => g.id === 'B'); if (G) { const [x, y] = px(...G.center); focaPx(x, y, true); } } if (m === 'estufa' && BLD.estufa) { const c = BLD.estufa.cant; focaPx((c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2 + 60, true); } },
      semCasa(v) { semCasaV = !!v; if (!v) for (const p of pessoas) if (p.hz) { p.hz = null; p.cam = null; p.livre = Math.random() * 1.5; } },
      badge(id, txt) { let s = selos[id]; if (!txt) { if (s) s.visible = false; return; }
        if (!s) { s = selos[id] = new PIXI.Container(); s.bg = new PIXI.Graphics(); s.tx = texto('', 13, '#ffffff'); s.tx.anchor.set(.5); s.addChild(s.bg, s.tx); camadaUI.addChild(s); }
        const obraT = txt.startsWith('🔨'), tt = obraT ? txt : txt.replace(/^Nv\s*/, ''); if (s.tx.text !== tt) { s.tx.text = tt; const w = Math.max(22, s.tx.width + 10); s.bg.clear().roundRect(-w / 2, -10, w, 20, 10).fill({ color: obraT ? 0x8a5a12 : 0x13324a, alpha: .92 }).stroke({ width: 2, color: obraT ? 0xffd76a : 0x7fd0ff }); }
        const R = BLD[id]; let x, y; if (AREA_C[id]) { [x, y] = AREA_C[id]; } else if (id === 'reator') { x = RC[0] - 60; y = RC[1] + 10; } else if (R && R.im.visible && R.im.texture !== PIXI.Texture.EMPTY) { x = R.im.x + R.im.width * .26; y = R.im.y + R.im.height * .86; } else { const p = topo(id); if (!p) return; x = p[0]; y = p[1] + 60; }
        s.x = x; s.y = y; s.visible = true; s.obra = obraT; },
      async visual(id, n) { const i = idxDe(n); nivelDe[id] = i; lvls[id] = n; clearTimeout(tAgro); tAgro = setTimeout(aplicaAgro, 300);
        if (id === 'reator') { if (ligado && rEst !== i + 1) { await reator(i + 1); } return; }
        if (ART[id] && modsOn.has(id) && nivAt[id] !== i) await poe(id, i); },
      bloqueio(m) { bloq = m || {}; pinta(); },
      async mob(b, m) { MOBS[b] = m || {}; for (const k in BLD) { const R = BLD[k]; if (R.modF && MODULAR[R.modF].b === b) { const [fx, fy, w] = ART[k], h = w * R.im.texture.height / R.im.texture.width; await montaMob(R, R.dx - fx * w, R.dy - fy * h, w); } } },
      async aloj(m) { MOBS.alojamento = m || {}; for (const b in BLD) { const R = BLD[b]; if (R.modF) { const [fx, fy, w] = ART[b], h = w * R.im.texture.height / R.im.texture.width; await montaMob(R, R.dx - fx * w, R.dy - fy * h, w); } } },
      zoomEm(id, z) { const R = BLD[id]; if (!R) return; Z = z; focaPx(R.dx, R.dy - 120, true); },
      balao(txt, quem = 'faisca', seg = 5) { const lista = pessoas.filter(p => p.s.visible !== false && (p.deck || 0) === dAt && !p.noElev && (quem === 'faisca' ? String(p.k).startsWith('faisca') : !String(p.k).startsWith('faisca')));
        const p = lista[quem === 'faisca' ? 0 : Math.floor(Math.random() * lista.length)]; if (!p) return;
        balaoP = p; bTx.text = txt; const w = Math.max(90, bTx.width + 26), h = bTx.height + 18;
        bBg.clear().roundRect(-w / 2, -h - 12, w, h, 16).fill({ color: 0xffffff, alpha: .97 }).stroke({ width: 2, color: 0x2a2f36, alpha: .25 }).poly([-8, -13, 8, -13, 0, -2]).fill({ color: 0xffffff, alpha: .97 });
        bTx.y = -21; balao.visible = true; balao.alpha = 0; balaoAte = t + seg; balaoProx = seg + 4; },
      nevoa(m) { for (const a of 'ABCD') { const on = !!(m && m[a]); if (on) nevoada.add(a); else nevoada.delete(a); for (const sp of NEV[a]) sp.alvo = on ? (sp === NEV[a][0] ? .9 : .6) : 0; } },
      agro(v) { agroFixo = v ? (typeof v === 'string' ? leAgro(v) : v) : null; return aplicaAgro(); },
      flash, prosp(v) { const ant = prospV; prospV = +v || 0; if ((ant < 60) !== (prospV < 60)) for (const b of ['alojamento', 'refeitorio']) if (modsOn.has(b) && nivAt[b] === 0) poe(b, 0); },
      clima(id, est) { const pr = PRESET[id] || PRESET.sol; CLIMA.alvo = { chuva: pr[0], vento: pr[1] }; if (est) CLIMA.est = est; },
      estufa(st) { estEstufa = st || estEstufa; },
      async jardins(o, mudas) { jardinsEst = o || {}; mudasOn = !!mudas; if (typeof pintaJardins === 'function') await pintaJardins(); },
      jardimPos(id) { const J2 = JARD[id]; return J2 ? { x: cx + J2.gx * Z, y: cy + J2.gy * Z } : null; },
      herois(l) { heroisOn.clear(); for (const k of l || []) heroisOn.add(k); },
      escola(tr, iara) { escolaEst = { tr: tr || {}, iara: !!iara }; },
      get deckAt() { return dAt; }, deckDe: id => DECKS ? dkDe(id) : 0, deck: vaiDeck, abreElevador, temDecks: DECKS,
      alvoDeck(n) { elevAlvo = n; pintaAtalho(); },
      gravidade(on) { if (on === semG) return; semG = on;
        for (const p of pessoas) { if (on) { if (p.dentro) continue; p.flut = true; p.fl = Math.random() * 6; } else if (p.flut) { p.flut = false; p.livre = 1 + Math.random() * 3; p.cam = null; } } },
      dispose() { clearInterval(tmLuz); ro.disconnect(); try { app.destroy(true, { children: true }); } catch (e) {} raiz.remove(); }
    };
  }

  window.PVSetorPx = { cria };
})();
