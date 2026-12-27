// Setor 7 pintado: imagem "antes" com cada prédio restaurado aparecendo por cima.
// Mesma interface do setor 3D: consertar, religar, naTela, ligado, dispose.
(function () {
  const W = 1671, H = 941;   // mapa isométrico do Setor 7 (kit v2)
  const LOTE = {"laboratorio": [445, 299, 649, 386], "enfermaria": [822, 261, 1029, 351], "estufa": [427, 445, 628, 532], "oficina": [1041, 391, 1246, 474], "alojamento": [586, 597, 786, 683], "comunicacao": [1111, 544, 1306, 632]};
  const POLI = {"laboratorio": [[445, 315], [587, 299], [649, 363], [506, 386]], "enfermaria": [[822, 279], [963, 261], [1029, 334], [883, 351]], "estufa": [[427, 464], [571, 445], [628, 511], [479, 532]], "oficina": [[1041, 409], [1183, 391], [1246, 454], [1097, 474]], "alojamento": [[586, 617], [731, 597], [786, 661], [643, 683]], "comunicacao": [[1111, 564], [1250, 544], [1306, 609], [1168, 632]]};
  const TAMPA = {"laboratorio": [423, 277, 248, 131], "enfermaria": [800, 239, 251, 134], "estufa": [405, 423, 245, 131], "oficina": [1019, 369, 249, 127], "alojamento": [564, 575, 244, 130], "comunicacao": [1089, 522, 239, 132]};
  const SPR = {
    laboratorio: { w: 420, h: 407, luz: [[.345, .026]] }, enfermaria: { w: 420, h: 338, luz: [[.579, .031]] },
    estufa: { w: 420, h: 286, luz: [[.234, .022], [.765, .025]] }, oficina: { w: 420, h: 344, luz: [[.714, .025]] },
    alojamento: { w: 420, h: 416, luz: [[.518, .036]] }, gerador: { w: 420, h: 419, luz: [] }, refeitorio: { w: 420, h: 254, luz: [] }, escuta: { w: 420, h: 421, luz: [] }, comunicacao: { w: 232, h: 420, luz: [[.405, .025], [.337, .082], [.466, .126]], larg: .72 }
  };
  const PORTA = {"laboratorio": [620, 378], "enfermaria": [915, 348], "estufa": [611, 507], "oficina": [1117, 470], "alojamento": [755, 613], "comunicacao": [1137, 585]};
  const POS = {};
  for (const [id, l] of Object.entries(LOTE)) {
    const sp = SPR[id], w = (l[2] - l[0]) * (sp.larg || 1), h = w * sp.h / sp.w, cx = (l[0] + l[2]) / 2, base = l[3] - 4;
    POS[id] = { x: cx - w / 2, y: base - h, w, h, porta: PORTA[id] };
  }
  // a porta de verdade de cada prédio, medida na arte (fração do sprite): centro x, base, largura, topo
  const DF = { laboratorio: [.5, .96, .19, .78], enfermaria: [.5, .96, .17, .77], estufa: [.5, .94, .17, .72], oficina: [.5, .96, .30, .70], alojamento: [.5, .94, .2, .75], comunicacao: [.45, .975, .2, .86] };
  for (const [id, f] of Object.entries(DF)) { const q = POS[id]; PORTA[id] = [q.x + f[0] * q.w, q.y + f[1] * q.h + 9]; q.porta = PORTA[id]; }
  // prédios das alas (sem lote tracejado): ala esquerda = gerador de gravidade, ala direita = centro de escuta
  const EXTRA = { gerador: { cx: 282, base: 752, w: 200, porta: [392, 716] }, escuta: { cx: 1502, base: 572, w: 200, porta: [1430, 578] }, refeitorio: { cx: 905, base: 168, w: 200, porta: [818, 152] } };
  for (const [id, e] of Object.entries(EXTRA)) { const h = e.w * SPR[id].h / SPR[id].w; POS[id] = { x: e.cx - e.w / 2, y: e.base - h, w: e.w, h, porta: e.porta }; PORTA[id] = e.porta; }
  const P = { reator: [866, 470, 105, 75], hangar: [1075, 712, 110, 75] };
  for (const [id, q] of Object.entries(POS)) P[id] = [q.x + q.w / 2, q.y + q.h * .6, q.w * .45, q.h * .4];
  // rede de caminhos (térreo): anel em volta do reator, ramais até os lotes, canteiros com bancos, escada e rampa
  const NOS = {}, VIZ = {};
  const no = (k, x, y) => { NOS[k] = [x, y]; VIZ[k] = VIZ[k] || new Set(); };
  const liga = (a, b) => { VIZ[a].add(b); VIZ[b].add(a); };
  const ANEL = [[811, 392], [916, 398], [1004, 448], [1041, 510], [1000, 564], [889, 605], [775, 576], [690, 530], [683, 472], [731, 419]];
  ANEL.forEach((q, i) => no('r' + i, ...q)); ANEL.forEach((q, i) => liga('r' + i, 'r' + (i + 1) % ANEL.length));
  const RAMAL = { N01: [643, 392, 'r9'], N02: [894, 371, 'r1'], N03: [649, 514, 'r7'], N04: [1067, 482, 'r3'], N05: [769, 588, 'r6'], N06: [1080, 572, 'r4'] };
  for (const [k, [x, y, r]] of Object.entries(RAMAL)) { no(k, x, y); liga(k, r); }
  const NOLOTE = {"laboratorio": "N01", "enfermaria": "N02", "estufa": "N03", "oficina": "N04", "alojamento": "N05", "comunicacao": "N06"};
  for (const id of Object.keys(NOLOTE)) no('p_' + id, ...PORTA[id]);
  no('e_hangar', 953, 654); liga('e_hangar', 'r5'); no('p_hangar', 1060, 735); liga('p_hangar', 'e_hangar');
  no('p_reator', 866, 562); liga('p_reator', 'r5'); liga('p_reator', 'r6');
  no('esc_b', 712, 224); no('w_esc1', 638, 238); no('w_esc2', 652, 322); liga('esc_b', 'w_esc1'); liga('w_esc1', 'w_esc2'); liga('w_esc2', 'N01'); liga('w_esc2', 'r9'); no('esc_t', 678, 167); liga('esc_t', 'esc_b'); no('praca_n', 794, 118); liga('praca_n', 'esc_t');
  no('w_al1', 640, 590); liga('w_al1', 'r7'); liga('w_al1', 'r6'); no('w_al2', 560, 606); liga('w_al2', 'w_al1'); no('ramp_b', 396, 590); liga('ramp_b', 'w_al2');   // pé da rampa esquerda: a rampa só se alcança pelo segundo andar
  // o gerador fica na ala de baixo, sem passagem a pé: é uma máquina, ninguém precisa ir até lá
  no('p_refeitorio', 812, 130); liga('p_refeitorio', 'praca_n');
  no('dir1', 1160, 549); liga('dir1', 'N06'); liga('dir1', 'r4'); no('dir2', 1300, 534); liga('dir2', 'dir1'); no('dir3', 1300, 468); liga('dir3', 'dir2'); no('rampd_b', 1306, 428); liga('rampd_b', 'dir3');   // idem, lado direito
  no('w_t1', 790, 92); liga('w_t1', 'praca_n'); no('w_t2', 1030, 96); liga('w_t2', 'w_t1'); no('elev_t', 1046, 142); liga('elev_t', 'w_t2');   // elevador do terraço: leva até a ala da Sala de Escuta
  const PLANTAS = [[736, 269], [451, 405], [1094, 347], [1216, 502], [562, 554], [772, 713], [1260, 657]];
  // bancos na frente dos canteiros, ligados por caminhos que contornam as plantas
  const BANCOS = [[758, 313, 'r0'], [473, 449, 'N01'], [1116, 393, 'N02'], [1300, 534, 'dir2'], [584, 600, 'w_al2'], [794, 750, 'w_al3']];
  no('w_al3', 846, 748); no('w_al4', 832, 632); liga('w_al4', 'r6'); liga('w_al4', 'w_al3');
  BANCOS.forEach(([x, y, v], i) => { no('b' + i, x, y); liga('b' + i, v); });
  no('w_alf2', 585, 652); liga('w_alf2', 'w_al2'); no('w_alf1', 640, 712); liga('w_alf1', 'w_alf2');   // passagem na frente do alojamento
  {
    const dentroP = (x, y, pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi) c = !c; } return c; };
    const OBS = Object.values(POLI).map(pl => { const cx = pl.reduce((a, p) => a + p[0], 0) / pl.length, cy = pl.reduce((a, p) => a + p[1], 0) / pl.length; return pl.map(([x, y]) => [cx + (x - cx) * .9, cy + (y - cy) * .9]); })
      .concat(PLANTAS.map(([x, y]) => [[x - 58, y - 28], [x + 62, y - 28], [x + 62, y + 26], [x - 58, y + 26]]), [[...Array(16)].map((_, t) => [866 + 101 * Math.cos(t * Math.PI / 8), 493 + 57 * Math.sin(t * Math.PI / 8)])]);
    const livre = (a, b) => { for (let i = 1; i < 30; i++) { const x = a[0] + (b[0] - a[0]) * i / 30, y = a[1] + (b[1] - a[1]) * i / 30; if (OBS.some(pl => dentroP(x, y, pl))) return false; } return true; };
    for (const id of Object.keys(NOLOTE)) {
      if (id === 'comunicacao') continue;   // a porta da torre fica colada na cúpula do hangar: ninguém entra a pé
      const k = 'p_' + id, cand = Object.keys(NOS).filter(n => !n.startsWith('p_') && n[0] !== 'e' && n !== 'praca_n' && !n.startsWith('w_t')).sort((a, b) => Math.hypot(NOS[a][0] - NOS[k][0], NOS[a][1] - NOS[k][1]) - Math.hypot(NOS[b][0] - NOS[k][0], NOS[b][1] - NOS[k][1]));
      const ok = cand.filter(n => livre(NOS[k], NOS[n])); (ok.length ? ok.slice(0, 2) : [NOLOTE[id]]).forEach(n => liga(k, n));
    }
  }
  const ESCADA = new Set(['esc_b|esc_t', 'esc_t|esc_b']);
  const rota = (de, para) => {
    const dist = { [de]: 0 }, ant = {}, fila = new Set(Object.keys(NOS));
    while (fila.size) {
      let u = null; for (const k of fila) if (dist[k] !== undefined && (u === null || dist[k] < dist[u])) u = k;
      if (u === null || u === para) break; fila.delete(u);
      for (const v of VIZ[u]) { const d = dist[u] + Math.hypot(NOS[u][0] - NOS[v][0], NOS[u][1] - NOS[v][1]); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; ant[v] = u; } }
    }
    const r = [para]; while (r[0] !== de && ant[r[0]]) r.unshift(ant[r[0]]); return r;
  };
  const maisPerto = (x, y) => Object.keys(NOS).reduce((m, k) => Math.hypot(NOS[k][0] - x, NOS[k][1] - y) < Math.hypot(NOS[m][0] - x, NOS[m][1] - y) ? k : m, 'r0');
  const PREDIO = { pesq: 'laboratorio', eng: 'oficina', med: 'enfermaria', agr: 'estufa' };
  const CORP = { pesq: '#2f8f83', med: '#f4f7f8', eng: '#e0703a', agr: '#3f9a55' };
  const PELE = ['#f6d2b8', '#c98d63', '#7a4a2c', '#e8b48f'], CAB = ['#2b1d16', '#5a3a22', '#c7c7c7', '#1a1a1a'];
  const pct = (v, t) => (v / t * 100) + '%';

  const css = `
.s2{position:absolute;inset:0;overflow:hidden;touch-action:none;background:#050b14}
.s2 .mundo{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
.s2 .base{position:absolute;inset:0;width:100%;height:100%;transition:filter 2.5s,opacity 2.5s}
.s2 .base.on{opacity:0}.s2 .base.on.vis{opacity:1}
.s2 .ed img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 6px 6px rgba(0,0,0,.35))}
.s2 .ed .portaAb{position:absolute;border-radius:45% 45% 6% 6%/30% 30% 6% 6%;background:linear-gradient(#fff3c4,#ffc95a 45%,#c77a1e);box-shadow:0 0 14px 4px rgba(255,200,90,.65);opacity:0;transform:scaleX(.15);transition:opacity .3s,transform .35s;pointer-events:none}.s2 .ed.aberta .portaAb{opacity:.95;transform:scaleX(1)}.s2 .ed.falha .fa{opacity:1}.s2 .ed.falha .ex{opacity:0}.s2 .ed .ab{opacity:0}.s2 .ed.aberta .ab:not(.fa){opacity:1}.s2 .ed.aberta:has(.ab:not(.fa)) .ex{opacity:0}
.s2 .ed .luz{position:absolute;width:16px;height:16px;margin:-8px;border-radius:50%;background:radial-gradient(#fff6c8,rgba(255,200,80,.85) 35%,rgba(255,170,40,0) 70%);animation:s2luz 2.4s ease-in-out infinite;pointer-events:none}
@keyframes s2luz{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}
.s2 .pes.some{opacity:0;transition:opacity .4s}
.s2 .obra7.on{opacity:1}
.s2 .pes.flut .spr{opacity:0}
.s2 .pes .fl{position:absolute;left:50%;bottom:0;width:66px;margin-left:-33px;pointer-events:none;animation:s2flut 4s ease-in-out infinite;transform-origin:50% 55%}
.s2 .pes .fl.inv{scale:-1 1}
.s2 .pes .fl.tonta{width:52px;margin-left:-26px;animation:s2tonta .9s ease-in-out infinite}
@keyframes s2flut{0%{transform:translateY(-38px) rotate(-14deg)}25%{transform:translate(8px,-62px) rotate(10deg)}50%{transform:translate(0,-50px) rotate(28deg)}75%{transform:translate(-9px,-70px) rotate(-6deg)}100%{transform:translateY(-38px) rotate(-14deg)}}
@keyframes s2tonta{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.s2 .pes.caiu .spr{animation:s2cai .5s cubic-bezier(.5,0,1,1)}
@keyframes s2cai{from{transform:translateY(-55px)}80%{transform:translateY(0) scaleY(.85)}to{transform:none}}
.s2 .objflut{position:absolute;width:30px;margin-left:-15px;z-index:3400;pointer-events:none;animation:s2obj 5s ease-in-out infinite;filter:drop-shadow(0 6px 4px rgba(0,0,0,.25))}
@keyframes s2obj{0%,100%{transform:translate(0,0) rotate(0)}33%{transform:translate(18px,-24px) rotate(120deg)}66%{transform:translate(-14px,-10px) rotate(250deg)}}
.s2 .objflut.cai{transition:transform .6s cubic-bezier(.5,0,1,1),opacity .6s;transform:translateY(70px)!important;opacity:0;animation:none}
.s2 .alarmeG{position:absolute;inset:0;pointer-events:none;z-index:9;opacity:0;box-shadow:inset 0 0 90px 30px rgba(255,20,20,.75);background:rgba(255,0,0,.08);transition:opacity .4s}
.s2.semg .alarmeG{animation:s2alarme 1.6s ease-in-out infinite}
@keyframes s2alarme{0%,100%{opacity:.25}50%{opacity:1}}
.s2 .reat-peca{position:absolute;pointer-events:none;transition:filter 2.5s}.s2:not(.ligado) .reat-peca{filter:brightness(.55) saturate(.6)}
.s2 .reat-on{position:absolute;width:100px;height:90px;opacity:0;pointer-events:none;border-radius:50%;background:radial-gradient(ellipse 50% 50% at 50% 50%,rgba(120,250,245,.85),rgba(60,210,230,.3) 55%,transparent 75%);mix-blend-mode:screen;transition:opacity 2s}.s2.ligado .reat-on{animation:s2reat 2.6s ease-in-out infinite}@keyframes s2reat{0%,100%{opacity:.5}50%{opacity:1}}
.s2 .muda{position:absolute;width:60px;height:43px;background:url(img/setor8/mudas.webp) 0 0/800% 100% no-repeat;animation:s2muda 1.44s steps(8) infinite;z-index:300;pointer-events:none}
@keyframes s2muda{to{background-position-x:114.286%}}
.s2 .semo2{position:absolute;display:none;align-items:center;justify-content:center;border-radius:14px;border:3px dashed rgba(255,90,70,.85);background:radial-gradient(rgba(255,60,40,.28),rgba(30,8,12,.55));animation:s2o2 2s ease-in-out infinite;pointer-events:none}
.s2 .semo2.v{display:flex}
.s2 .semo2.poli{border:0;background:none;border-radius:0}.s2 .semo2 svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.s2 .semo2 polygon{fill:rgba(160,30,25,.38);stroke:rgba(255,90,70,.95);stroke-width:4;stroke-dasharray:12 8;stroke-linejoin:round}.s2 .semo2 b{position:relative;font-size:15px}
.s2 .base:not(.on){filter:brightness(.55) saturate(.6) hue-rotate(-8deg)}.s2 .base.on{filter:none}
.s2 .semo2 b{background:rgba(40,8,10,.88);color:#ffb3a8;font-size:20px;padding:4px 12px;border-radius:12px;border:2px solid #ff6b5a;white-space:nowrap}
@keyframes s2o2{50%{box-shadow:0 0 26px 6px rgba(255,70,50,.45)}}
.s2 .tampa img{position:absolute;inset:0;width:100%;height:100%}.s2 .tampa .lt-on{opacity:0;transition:opacity 2.5s}.s2.ligado .tampa .lt-on{opacity:1}
.s2.escuro .base{filter:brightness(.55) saturate(.75)}
.s2 .pc{position:absolute;opacity:0;transition:opacity 1.4s;pointer-events:none}
.s2 .pc.on{opacity:1}
.s2 .ed.on{opacity:1}
.s2 .ed.on.obrando{opacity:0}
.s2 .flash{position:absolute;border-radius:50%;background:radial-gradient(rgba(140,240,255,.85),rgba(140,240,255,0) 70%);opacity:0;pointer-events:none}
.s2 .flash.vai{animation:s2flash 1.4s ease-out}
@keyframes s2flash{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.3)}}
.s2 .nv{position:absolute;transform:translate(-50%,-50%);min-width:22px;height:22px;line-height:20px;text-align:center;background:linear-gradient(#2f5f8f,#173450);color:#fff;font-size:13px;font-weight:800;padding:0 4px;border-radius:7px;border:1.5px solid #ffd76a;box-shadow:0 2px 4px rgba(0,0,0,.45);white-space:nowrap;pointer-events:none;text-shadow:0 1px 1px rgba(0,0,0,.6)}
.s2 .nv.obra{min-width:0;padding:0 6px;font-size:11px;background:rgba(8,20,24,.85);color:#9ff3e6;border-color:#7fe0d2;border-radius:9px}
.s2 .alvo{position:absolute;border-radius:50%;cursor:pointer}
.s2 .raio{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(10,24,30,.8);border:2px solid #ffd76a;color:#ffd76a;font-size:24px;display:none;align-items:center;justify-content:center;pointer-events:none;animation:s2bob 1.6s ease-in-out infinite}
.s2 .raio.v{display:flex}
@keyframes s2bob{50%{transform:translateY(-8px)}}
.s2 .alerta{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:#ff3b30;box-shadow:0 0 22px 10px rgba(255,59,48,.6);animation:s2pisca 1s steps(2) infinite;pointer-events:none}
@keyframes s2pisca{50%{opacity:.15}}
.s2 .barra{position:absolute;width:150px;height:16px;margin-left:-75px;border-radius:9px;background:rgba(8,20,24,.85);border:2px solid #7fe0d2;overflow:hidden;pointer-events:none}
.s2 .barra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fb8a8,#9ff3e6)}
.s2 .pes{position:absolute;width:42px;height:56px;margin:-53px 0 0 -21px;transition:left linear,top linear;pointer-events:none}
.s2 .pes .spr{width:100%;height:100%;background-size:700% 100%;background-repeat:no-repeat;background-position:0 0;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}
.s2 .pes.lado .spr{background-position:16.667% 0}
.s2 .pes.oito .spr{background-size:400% 600%;background-position:0 0}
.s2 .pes.oito.d1 .spr{background-position-y:20%}.s2 .pes.oito.d2 .spr{background-position-y:40%}.s2 .pes.oito.d3 .spr{background-position-y:60%}.s2 .pes.oito.d4 .spr{background-position-y:80%}
.s2 .pes.oito.esq .spr{transform:scaleX(-1)}
.s2 .pes .spr{transform-origin:50% 100%}
.s2 .mundo .pes.oito.anda .spr{animation:s2a8 var(--ciclo,.72s) steps(4) infinite,s2bob var(--ciclo,.72s) ease-in-out infinite}
@keyframes s2bob{0%{translate:0 0;rotate:-2.5deg}25%{translate:0 -2.5px;rotate:0deg}50%{translate:0 0;rotate:2.5deg}75%{translate:0 -2.5px;rotate:0deg}100%{translate:0 0;rotate:-2.5deg}}
.s2 .mundo .pes.oito:not(.anda):not(.flut) .spr{animation:s2resp 3.4s ease-in-out infinite}
@keyframes s2resp{0%,100%{scale:1 1}50%{scale:1.015 1.03}}
.s2 .mundo .pes.oito.sobe .spr{animation:s2a8 .9s steps(4) infinite,s2degrau .3s steps(2) infinite}
@keyframes s2degrau{0%{translate:0 0}50%{translate:0 -3px}}
.s2 .ceu{position:absolute;inset:0;pointer-events:none;z-index:8;background:radial-gradient(ellipse at 50% 40%,rgba(40,60,140,.55),rgba(10,15,50,.85));mix-blend-mode:multiply;opacity:0;transition:opacity 4s}
.s2 .relogio{position:absolute;left:10px;top:108px;z-index:9;background:rgba(10,24,30,.78);color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:12px;pointer-events:none;border:1px solid rgba(127,224,210,.35)}
.s2 .mundo .pes.oito.ocio:not(.anda) .spr{background-position-y:100%;animation:s2ocio 3.2s infinite}
@keyframes s2a8{from{background-position-x:0%}to{background-position-x:133.333%}}

/* moradores com animação completa (folha nova: 8 quadros × 5 direções + folha de ações) */
.s2 .pes.v2{width:50px;height:62px;margin:-59px 0 0 -25px}
.s2 .mundo .pes.oito.v2 .spr{background-image:var(--andar);background-size:800% 500%;background-position:28.571% 0}
.s2 .mundo .pes.oito.v2.d1 .spr{background-position-y:25%}.s2 .mundo .pes.oito.v2.d2 .spr{background-position-y:50%}.s2 .mundo .pes.oito.v2.d3 .spr{background-position-y:75%}.s2 .mundo .pes.oito.v2.d4 .spr{background-position-y:100%}
.s2 .mundo .pes.oito.v2.anda .spr{animation:s2v2 var(--ciclo,.9s) steps(8) infinite}
@keyframes s2v2{from{background-position-x:0%}to{background-position-x:114.2857%}}
.s2 .mundo .pes.oito.v2.ocio:not(.anda) .spr{animation:s2resp 3.4s ease-in-out infinite}
.s2 .mundo .pes.oito.v2.ac .spr{background-image:var(--acoes);transform:none;animation:s2v2 1.33s steps(8) infinite}
.s2 .mundo .pes.oito.v2.ac.a0 .spr{background-position-y:0%}.s2 .mundo .pes.oito.v2.ac.a1 .spr{background-position-y:25%}.s2 .mundo .pes.oito.v2.ac.a2 .spr{background-position-y:50%}.s2 .mundo .pes.oito.v2.ac.a3 .spr{background-position-y:75%}.s2 .mundo .pes.oito.v2.ac.a4 .spr{background-position-y:100%}

/* caminhada V2 da cientista: 16 direções (9 desenhadas + espelho), 12 quadros, coluna 13 = parada */
.s2 .mundo .pes.oito.v2.v3:not(.ac) .spr{background-image:var(--andar16);background-size:1300% 900%;background-position:100% calc(var(--lin,0) * 12.5%)}
.s2 .mundo .pes.oito.v2.v3.anda:not(.ac) .spr{animation:s2v3 var(--ciclo,.86s) steps(12) infinite}
@keyframes s2v3{from{background-position-x:0%}to{background-position-x:100%}}
@keyframes s2ocio{0%,30%{background-position-x:0%}31%,45%{background-position-x:33.333%}46%,78%{background-position-x:66.667%}79%,92%{background-position-x:100%}93%,100%{background-position-x:0%}}
.s2 .pes.costas .spr{background-position:33.333% 0}
.s2 .pes.lado.vira .spr{transform:scaleX(-1)}
.s2 .pes.anda.lado .spr{animation:s2andar .55s steps(4) infinite}
.s2 .pes.anda:not(.lado) .spr{animation:s2pula .3s ease-in-out infinite alternate}
@keyframes s2andar{from{background-position:50% 0}to{background-position:116.667% 0}}
.s2 .pes img{height:100%;display:block;margin:0 auto;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4));animation:s2pula .45s ease-in-out infinite alternate;animation-play-state:paused}
.s2 .bal2{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);background:#fff;border-radius:14px;padding:2px 8px;font-size:26px;line-height:1.2;box-shadow:0 3px 8px rgba(0,0,0,.35);animation:bal2 2.2s ease-out forwards;white-space:nowrap}
@keyframes bal2{0%{opacity:0;transform:translate(-50%,8px) scale(.6)}12%{opacity:1;transform:translate(-50%,0) scale(1)}85%{opacity:1}100%{opacity:0}}
.s2 .pes.anda img{animation-play-state:running}
@keyframes s2pula{to{transform:translateY(-4px)}}
.s2 .chegada{position:absolute;inset:0;z-index:5;background:#000;display:flex;align-items:flex-end;justify-content:center;transition:opacity 1s}
.s2 .chegada img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:s2kb 6s ease-out forwards}
.s2 .chegada b{position:relative;margin-bottom:22%;color:#fff;font-size:22px;letter-spacing:.04em;text-shadow:0 2px 12px #000;background:rgba(8,20,24,.55);padding:8px 18px;border-radius:12px}
@keyframes s2kb{from{transform:scale(1.15)}to{transform:scale(1)}}
`;
  function estilo() { if (document.getElementById('s2css')) return; const s = document.createElement('style'); s.id = 's2css'; s.textContent = css; document.head.appendChild(s); }

  const OITO = { pesq: 'pesq8', med: 'med8', eng: 'eng8', agr: 'agr8' };
  const V2 = { pesq: 'pesq', med: 'med', agr: 'agr', eng: 'eng' }, V3 = { pesq: 'pesq-andar16', med: 'med-andar16', agr: 'agr-andar16', eng: 'eng-andar16', biologa: 'biologa-andar16', pesquisador: 'pesquisador-andar16', enfermeira: 'enfermeira-andar16', socorrista: 'socorrista-andar16', agricultora: 'agricultora-andar16', cozinheiro: 'cozinheiro-andar16', pilota: 'pilota-andar16', tecnico: 'tecnico-andar16' }, ACOES = { pesq: 1 };
  Object.keys(V3).forEach(x => { V2[x] = V2[x] || x; OITO[x] = OITO[x] || x; });
  // cada vaga da profissão é uma pessoa diferente (3 por profissão quando a arte existir)
  const VAR = { pesq: ['pesq', 'biologa', 'pesquisador'], med: ['med', 'enfermeira', 'socorrista'], eng: ['eng', 'tecnico', 'pilota'], agr: ['agr', 'agricultora', 'cozinheiro'] };   // moradores que já têm a folha nova de caminhada + ações   // moradores com 8 direções (vista de cima) + animação parada
  function pessoaSVG(k, i) { if (V2[k]) return `<div class="spr" style="${ACOES[k] ? `--andar:url(img/morador/${V2[k]}-andar.webp?v=1);--acoes:url(img/morador/${V2[k]}-acoes.webp?v=1)` : ''}${V3[k] ? `;--andar16:url(img/morador/${V3[k]}.webp?v=1)` : ''}"></div>`; return OITO[k] ? `<div class="spr" style="background-image:url(img/morador/${OITO[k]}.webp?v=1)"></div>` : `<div class="spr" style="background-image:url(img/morador/${k}.webp?v=2)"></div>`; }


  function cria(el, op = {}) {
    estilo();
    const raiz = document.createElement('div'); raiz.className = 's2'; el.appendChild(raiz);
    const mundo = document.createElement('div'); mundo.className = 'mundo'; raiz.appendChild(mundo);
    mundo.innerHTML = `<img class="base" src="img/setor8/mapa.webp" alt="Setor 7" draggable="false"><img class="base on" src="img/setor8/mapa.webp" alt="" draggable="false"><img class="reat-peca" src="img/setor8/reator-peca.webp" alt="" draggable="false" style="left:775px;top:375px;width:200px;z-index:545"><i class="reat-on" style="left:822px;top:415px;z-index:546"></i><img class="reat-peca" src="img/setor8/hangar-peca.webp" alt="" draggable="false" style="left:900px;top:612px;width:332px;z-index:772">`
      + PLANTAS.map(([x, y], i) => `<i class="muda" style="left:${x - 30}px;top:${y - 40}px;animation-delay:${-(i * .37) % 1.44}s"></i>`).join('');
    const baseOn = mundo.querySelector('.base.on');
    const modsOn = new Set(op.modulos || []);
    let ligado = !!op.ligado;
    if (!ligado) raiz.classList.add('escuro');
    const pecas = {}, raios = {}, flashes = {}, luzes = {};
    for (const [id, q] of Object.entries(POS)) {
      const d = document.createElement('div'); d.className = 'pc ed';
      Object.assign(d.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px', zIndex: Math.round(q.y + q.h) - 8 });
      d.innerHTML = `<img class="ex" src="img/setor7/${id}.webp" alt="" draggable="false">` + (id === 'alojamento' ? `<img class="ab" src="img/setor7/alojamento-aberta.webp" alt="" draggable="false">` : '') + (id === 'gerador' ? `<img class="ab fa" src="img/setor7/gerador-falha.webp" alt="" draggable="false">` : '')
        + SPR[id].luz.map((l, i) => `<i class="luz" style="left:${l[0] * 100}%;top:${l[1] * 100}%;animation-delay:${-(i * .7 + id.length * .37) % 2.4}s"></i>`).join('');
      const tp = TAMPA[id]; if (tp) { const tampa = document.createElement('div'); tampa.className = 'pc tampa';
      Object.assign(tampa.style, { left: tp[0] + 'px', top: tp[1] + 'px', width: tp[2] + 'px', height: tp[3] + 'px', zIndex: 1 });
      tampa.innerHTML = `<img src="img/setor8/lote-${id}.webp" alt="">`; mundo.appendChild(tampa); pecas['tampa_' + id] = tampa; }
      if (DF[id] && id !== 'alojamento') { const f = DF[id], pa = document.createElement('i'); pa.className = 'portaAb'; Object.assign(pa.style, { left: (f[0] - f[2] / 2) * 100 + '%', top: f[3] * 100 + '%', width: f[2] * 100 + '%', height: (f[1] - f[3]) * 100 + '%' }); d.appendChild(pa); }
      mundo.appendChild(d); pecas[id] = d;
      if (id === 'alojamento' || id === 'gerador') {
        const ob = document.createElement('img'); ob.className = 'pc obra7'; ob.src = `img/setor7/${id}-obra.webp`;
        Object.assign(ob.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px', zIndex: Math.round(q.y + q.h) - 8 }); mundo.appendChild(ob); pecas['obra_' + id] = ob;
      }
    }
    pecas.reator = document.createElement('div'); pecas.hangar = document.createElement('div');
    for (const [id, p] of Object.entries(P)) {
      const f = document.createElement('div'); f.className = 'flash';
      Object.assign(f.style, { left: (p[0] - p[2] * 1.2) + 'px', top: (p[1] - p[3] * 1.2) + 'px', width: p[2] * 2.4 + 'px', height: p[3] * 2.4 + 'px', zIndex: 3000 });
      mundo.appendChild(f); flashes[id] = f;
    }
    // pessoas: andam pela rede de caminhos
    let sem = 5; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const pessoas = [];
    const grupo = op.grupo || { pesq: 3, med: 3, eng: 3, agr: 3 };
    // relógio da estação: um dia do sobrevivente dura 2 horas reais
    const DIA = 2 * 3600e3, HQ = /[?&]hora=(\d+)/.exec(location.search), OFS = HQ ? ((+HQ[1] / 24 * DIA) - (Date.now() % DIA) + DIA) % DIA : 0, horaJogo = () => ((Date.now() + OFS) % DIA) / DIA * 24;   // ?hora=9 para testar
    const fase = () => { const h = horaJogo(); return h < 6 ? 'sono' : h < 7 ? 'acorda' : h < 8 ? 'cafe' : h < 12 ? 'trab' : h < 13 ? 'almoco' : h < 17 ? 'trab' : h < 19 ? 'lazer' : h < 20 ? 'jantar' : h < 22 ? 'lazer' : 'sono'; };
    const noite = () => fase() === 'sono';
    const NOMEF = { sono: '🌙 Hora de dormir', acorda: '🌅 Acordando', cafe: '☕ Café da manhã', trab: '🛠️ Hora de trabalhar', almoco: '🍲 Almoço', lazer: '🪑 Tempo livre', jantar: '🍲 Jantar' };
    const destino = (pe) => {    // escolhe para onde ir
      const mid = PREDIO[pe.tipo], r = rnd(), f = fase(), banco = () => ({ no: 'b' + Math.floor(rnd() * BANCOS.length) });
      if (f === 'sono') return modsOn.has('alojamento') ? { no: 'p_alojamento', entra: 'alojamento', sono: true } : { no: ['e_hangar', 'p_reator', 'b4'][Math.floor(rnd() * 3)], deita: true };
      if (f === 'cafe' || f === 'almoco' || f === 'jantar') return modsOn.has('refeitorio') && r < .85 ? { no: 'p_refeitorio', entra: 'refeitorio', fica: 25 + rnd() * 30 } : banco();
      if (f === 'trab') {
        if (mid && modsOn.has(mid) && r < .5) return { no: 'p_' + mid, entra: mid, fica: 25 + rnd() * 35 };
        if (r < .62) { const outros = [...modsOn].filter(m => NOS['p_' + m] && VIZ['p_' + m].size && m !== 'alojamento' && m !== 'reator' && m !== 'comunicacao'); if (outros.length) { const m = outros[Math.floor(rnd() * outros.length)]; return { no: 'p_' + m, entra: m, fica: 15 + rnd() * 20 }; } }
        if (modsOn.has('escuta') && r < .67) return { no: 'elev_t', entra: 'escuta', fica: 30 + rnd() * 20 };
        return r < .92 ? banco() : { no: 'r' + Math.floor(rnd() * 10) };
      }
      if (modsOn.has('escuta') && r < .12) return { no: 'elev_t', entra: 'escuta', fica: 40 + rnd() * 30 };
      if (r < .65) return banco();
      if (r < .4 + .4) return { no: ['praca_n', 'ramp_b', 'p_reator', 'e_hangar', 'rampd_b'][Math.floor(rnd() * 4)] };
      if (modsOn.has('refeitorio') && r > .9) return { no: 'p_refeitorio', casa: false };
      if (mid && modsOn.has(mid) && r < .55) return { no: 'p_' + mid };
      if (r < .8) return { no: 'b' + Math.floor(rnd() * BANCOS.length) };
      if (!modsOn.size) return { no: rnd() < .5 ? 'e_hangar' : 'p_hangar' };
      return { no: ['praca_n', 'p_reator', 'e_hangar', 'r' + Math.floor(rnd() * 10)][Math.floor(rnd() * 4)] };
    };
    for (const [k, q] of Object.entries(grupo)) for (let i = 0; i < q; i++) {
      const sk = (VAR[k] || [k])[i % (VAR[k] || [k]).length], d = document.createElement('div'); d.className = 'pes' + (OITO[sk] ? ' oito d0' : '') + (V2[sk] ? ' v2' : '') + (V3[sk] ? ' v3' : '') + (ACOES[sk] ? ' acoes' : ''); d.innerHTML = pessoaSVG(sk, i); mundo.appendChild(d);
      const inicio = modsOn.size ? ['b0', 'b1', 'b2', 'b3', 'praca_n', 'e_hangar'][Math.floor(rnd() * 6)] : 'p_hangar';
      const [x, y] = NOS[inicio], pe = { el: d, tipo: k, x: x + (rnd() - .5) * 50, y: y + (rnd() - .5) * 30, no: inicio, ocupado: false, espera: rnd() * 4, dentro: false, vel: 36 + rnd() * 12 };
      d.style.setProperty('--ciclo', (.64 + rnd() * .16).toFixed(2) + 's'); if (V2[sk]) d.style.setProperty('--ciclo', ((V3[sk] ? 46 : 40) / pe.vel).toFixed(2) + 's');
      d.style.left = pe.x + 'px'; d.style.top = pe.y + 'px'; pessoas.push(pe);
    }
    const acao = (pe, n, ms, depois) => { const c = pe.el.classList; if (!c.contains('acoes')) { depois && depois(); return; } c.add('ac', 'a' + n); c.remove('esq'); clearTimeout(pe.tmA); pe.tmA = setTimeout(() => { c.remove('ac', 'a' + n); depois && depois(); }, ms); };
    const rumo = (pe, d, esq) => { const c = pe.el.classList; for (let i = 0; i < 5; i++) c.toggle('d' + i, i === d); c.toggle('esq', !!esq); if (c.contains('v3')) { pe.setor = esq ? 16 - d * 2 : d * 2; pe.el.style.setProperty('--lin', d * 2); } };
    // 16 direções: 0 = para baixo na tela, 90 = direita; com pequena histerese para não ficar trocando
    const rumo16 = (pe, dx, dy) => { let ang = Math.atan2(dx, dy) * 180 / Math.PI; if (ang < 0) ang += 360; let sct = Math.round(ang / 22.5) % 16; if (pe.setor !== undefined) { const cen = pe.setor * 22.5; let dif = Math.abs(((ang - cen + 540) % 360) - 180); if (dif < 11.25 + 5) sct = pe.setor; } pe.setor = sct; const lin = sct <= 8 ? sct : 16 - sct; pe.el.style.setProperty('--lin', lin); pe.el.classList.toggle('esq', sct > 8); };
    const vaiPara = (pe, x, y, escada, curva) => {
      const dist = Math.hypot(x - pe.x, y - pe.y), t = dist / (escada ? 22 : pe.vel) * (curva ? 1.12 : 1);
      pe.el.style.transitionTimingFunction = escada ? `steps(${Math.max(4, Math.round(dist / 9))}, end)` : curva || 'linear'; pe.el.classList.toggle('sobe', !!escada);
      const dx = x - pe.x, dy = y - pe.y, lado = Math.abs(dx) > Math.abs(dy) * .7, c = pe.el.classList;
      pe.el.style.transitionDuration = t + 's'; c.add('anda'); c.remove('ocio');
      if (c.contains('v3')) rumo16(pe, dx, dy); else if (c.contains('oito')) { const a = Math.atan2(dy, dx) * 180 / Math.PI, aa = Math.abs(a), d = aa < 22.5 ? 2 : aa < 67.5 ? (a > 0 ? 1 : 3) : aa < 112.5 ? (a > 0 ? 0 : 4) : aa < 157.5 ? (a > 0 ? 1 : 3) : 2; rumo(pe, d, dx < 0 && d >= 1 && d <= 3); }
      else { c.toggle('lado', lado); c.toggle('vira', lado && dx < 0); c.toggle('costas', !lado && dy < 0); }
      pe.el.style.left = x + 'px'; pe.el.style.top = y + 'px'; pe.x = x; pe.y = y;
      clearTimeout(pe.tm); pe.tm = setTimeout(() => { c.remove('anda'); pe.tm3 = setTimeout(() => { if (!c.contains('anda') && !pe.papo) { c.remove('lado', 'costas', 'vira'); if (c.contains('oito')) rumo(pe, 0, false); } }, 500); }, t * 1000);
      return t;
    };
    // porta do alojamento: abre quando alguém chega ou sai, fecha quando não há ninguém passando
    let naPorta = 0, fechaTm = null;
    const naP = {}, fechaP = {};
    const porta = (abre, id = 'alojamento') => {
      const d = pecas[id]; if (!d || !DF[id]) return;
      naP[id] = Math.max(0, (naP[id] || 0) + (abre ? 1 : -1)); clearTimeout(fechaP[id]);
      if (naP[id] > 0) d.classList.add('aberta'); else fechaP[id] = setTimeout(() => d.classList.remove('aberta'), 700);
    };
    const anda = (pe, alvo, aoChegar) => {    // segue a rota nó a nó
      const r = rota(pe.no, alvo.no).slice(1); pe.ocupado = true; pe.inicio = true;
      const passo = () => {
        if (!r.length) { pe.ocupado = false; aoChegar && aoChegar(); return; }
        const k = r.shift(), [x, y] = NOS[k], fim = !r.length;
        const esc = ESCADA.has(pe.no + '|' + k), j = esc || k[0] === 'e' ? 0 : fim && k[0] !== 'p' ? 22 : 6, t = vaiPara(pe, x + (rnd() - .5) * j, y + (rnd() - .5) * j * .6, esc, pe.inicio && fim ? 'ease-in-out' : pe.inicio ? 'ease-in' : fim ? 'ease-out' : ''); pe.inicio = false; pe.no = k;
        if (fim && DF[alvo.entra]) setTimeout(() => porta(true, alvo.entra), Math.max(0, t * 1000 - 600));
        pe.tm2 = setTimeout(passo, t * 1000 + 30);
      };
      passo();
    };
    const TRAB = new Set(['laboratorio', 'enfermaria', 'oficina', 'estufa', 'hangar', 'comunicacao']);
    const entra = (pe, alvo) => {
      pe.ocupado = true;
      if (TRAB.has(alvo.entra) && pe.el.classList.contains('acoes') && !alvo.jaCaixa && rnd() < .45) { alvo.jaCaixa = true; acao(pe, 2, 1350, () => entra(pe, alvo)); return; }
      pe.el.classList.add('some'); pe.dentro = true; pe.alvoDentro = alvo;
      if (DF[alvo.entra]) setTimeout(() => porta(false, alvo.entra), 500);
      pe.saiEm = alvo.sono ? Infinity : Date.now() + (alvo.fica || 30) * 1000;
    };
    const sai = (pe) => {
      const a = pe.alvoDentro || {}; pe.saiEm = null; if (DF[a.entra]) porta(true, a.entra);
      setTimeout(() => { pe.el.classList.remove('some'); pe.dentro = false; pe.espera = 1 + rnd() * 2; pe.ocupado = false; if (DF[a.entra]) setTimeout(() => porta(false, a.entra), 900); if (a.entra === 'alojamento') { if (fase() === 'acorda' || fase() === 'cafe') { pe.ocupado = true; acao(pe, 4, 2700, () => { pe.ocupado = false; }); } } }, 500);
    };
    // de vez em quando, dois sobreviventes se encontram e conversam (fora da rua principal)
    const FALAS = { pesq: ['🔬', '🧫', '💡'], med: ['🩺', '💧', '❤️'], eng: ['🔧', '⚙️', '💪'], agr: ['🌱', '🍅', '☀️'] };
    const balao = (pe, t) => { const b = document.createElement('div'); b.className = 'bal2'; b.textContent = t; pe.el.appendChild(b); setTimeout(() => b.remove(), 2200); };
    const encontro = () => {
      const livres = pessoas.filter(p => !p.ocupado && !p.dentro); if (livres.length < 2) return;
      const a = livres[Math.floor(rnd() * livres.length)], b = livres[Math.floor(rnd() * livres.length)]; if (a === b) return;
      const banco = 'b' + Math.floor(rnd() * BANCOS.length); let ok = 0;
      const junta = () => {
        if (++ok < 2) return; a.ocupado = b.ocupado = true;
        const [x, y] = NOS[banco]; vaiPara(a, x - 20, y); vaiPara(b, x + 20, y);
        setTimeout(() => {
          a.papo = b.papo = true; a.el.classList.add('lado'); b.el.classList.add('lado'); a.el.classList.remove('vira', 'costas'); b.el.classList.add('vira'); b.el.classList.remove('costas'); if (a.el.classList.contains('oito')) rumo(a, 2, false); if (b.el.classList.contains('oito')) rumo(b, 2, true);
          acao(a, 3, 1300); acao(b, 3, 1300, () => { if (b.el.classList.contains('oito')) rumo(b, 2, true); }); if (a.el.classList.contains('v2')) setTimeout(() => rumo(a, 2, false), 1320);
          balao(a, '💬'); setTimeout(() => balao(b, FALAS[b.tipo][Math.floor(rnd() * 3)]), 1100); setTimeout(() => balao(a, ['😄', '👍', '😂'][Math.floor(rnd() * 3)]), 2300);
          setTimeout(() => { a.ocupado = b.ocupado = false; a.papo = b.papo = false; a.espera = b.espera = 2; ['lado', 'vira'].forEach(k => { a.el.classList.remove(k); b.el.classList.remove(k); }); [a, b].forEach(p => { if (p.el.classList.contains('oito')) rumo(p, 0, false); }); }, 3600);
        }, 900);
      };
      anda(a, { no: banco }, junta); anda(b, { no: banco }, junta);
    };
    let ciclo = 0, semG = false, objs = [];
    const passeio = setInterval(() => {
      if (semG) { pessoas.forEach(p => p.el.style.zIndex = 2600 + Math.round(p.y)); return; }
      const f = fase();
      for (const pe of pessoas) if (pe.dentro && pe.saiEm && (Date.now() > pe.saiEm || (pe.saiEm === Infinity && f !== 'sono' && rnd() < .12))) sai(pe);
      if (++ciclo % (f === 'lazer' || f === 'acorda' ? 5 : 14) === 0 && f !== 'sono') encontro();
      if (ciclo % 5 === 1) { const h = horaJogo(), hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10; relogio.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${NOMEF[f]}`; ceu.style.opacity = h < 5 || h >= 22 ? 1 : h < 7 ? (7 - h) / 2 : h >= 20 ? (h - 20) / 2 : 0; }
      for (const pe of pessoas) {
        if (pe.ocupado || pe.dentro) continue; pe.espera -= 1;
        if (pe.espera < 0) { const alvo = destino(pe); anda(pe, alvo, () => { if (alvo.entra) entra(pe, alvo); else pe.espera = alvo.deita ? 40 + rnd() * 30 : 3 + rnd() * 5; }); }
      }
      for (const pe of pessoas) { const c = pe.el.classList; if (c.contains('oito') && !pe.ocupado && !pe.dentro && !c.contains('anda') && !c.contains('ocio')) { const q = rnd(); if (c.contains('acoes') && q < .04) { pe.ocupado = true; acao(pe, fase() === 'acorda' || fase() === 'lazer' && rnd() < .5 ? 4 : 3, 2000, () => { pe.ocupado = false; }); } else if (q < .1) { c.add('ocio'); setTimeout(() => c.remove('ocio'), 3200); } else if (q < .2) { rumo(pe, [0, 1, 2, 1][Math.floor(rnd() * 4)], rnd() < .5); } } }
      pessoas.forEach(p => p.el.style.zIndex = 2 + Math.round(p.y));
    }, 1000);
    // marcadores e toque
    for (const [id, p] of Object.entries(P)) {
      const r = document.createElement('div'); r.className = 'raio'; r.textContent = '⚡';
      r.style.left = p[0] + 'px'; r.style.top = (p[1] - p[3] * .75) + 'px'; r.style.zIndex = 2000; mundo.appendChild(r); raios[id] = r;
      const a = document.createElement('div'); a.className = 'alvo'; const l = LOTE[id];
      if (l) Object.assign(a.style, { left: l[0] + 'px', top: Math.min(POS[id].y, l[1]) + 'px', width: l[2] - l[0] + 'px', height: l[3] - Math.min(POS[id].y, l[1]) + 'px', zIndex: 2001, borderRadius: '18px' });
      else Object.assign(a.style, { left: (p[0] - p[2] * .85) + 'px', top: (p[1] - p[3] * .85) + 'px', width: p[2] * 1.7 + 'px', height: p[3] * 1.7 + 'px', zIndex: 2001 });
      a.dataset.id = id; mundo.appendChild(a);
    }
    // lotes sem oxigênio (bloqueados por nível)
    let bloq = op.bloqueio || {}; const semO2 = {};
    for (const id of Object.keys(P)) {
      if (id === 'reator') continue; const l = LOTE[id], p = P[id], d = document.createElement('div'); d.className = 'semo2';
      let svg = '';
      if (l) { Object.assign(d.style, { left: l[0] + 'px', top: l[1] + 'px', width: l[2] - l[0] + 'px', height: l[3] - l[1] + 'px' }); d.classList.add('poli');
        svg = `<svg viewBox="0 0 ${l[2] - l[0]} ${l[3] - l[1]}"><polygon points="${POLI[id].map(([x, y]) => `${x - l[0]},${y - l[1]}`).join(' ')}"/></svg>`; }
      else Object.assign(d.style, { left: p[0] - p[2] + 'px', top: p[1] - p[3] + 'px', width: p[2] * 2 + 'px', height: p[3] * 2 + 'px', borderRadius: '50%' });
      d.style.zIndex = id === 'hangar' ? 2100 : 1500; d.innerHTML = svg + '<b></b>'; mundo.appendChild(d); semO2[id] = d;
    }
    { const ag = document.createElement('div'); ag.className = 'alarmeG'; raiz.appendChild(ag); }
    const ceu = document.createElement('div'); ceu.className = 'ceu'; raiz.insertBefore(ceu, raiz.children[1] || null); const relogio = document.createElement('div'); relogio.className = 'relogio'; raiz.appendChild(relogio);
    const alerta = document.createElement('div'); alerta.className = 'alerta'; alerta.style.left = P.reator[0] + 'px'; alerta.style.top = (P.reator[1] - 20) + 'px'; alerta.style.zIndex = 2000; mundo.appendChild(alerta);
    const pinta = () => {
      for (const id of Object.keys(P)) {
        const on = id === 'reator' ? ligado : modsOn.has(id);
        pecas[id].classList.toggle('on', on); if (pecas['tampa_' + id]) pecas['tampa_' + id].classList.toggle('on', on);
        const nb = bloq[id]; if (semO2[id]) { semO2[id].classList.toggle('v', !!nb && !on); semO2[id].lastChild.textContent = nb ? `Sem O₂ · Nv ${nb}` : ''; }
        raios[id].classList.toggle('v', ligado && id !== 'reator' && !on && !nb);
        raios[id].textContent = id === 'hangar' ? '⚡' : '🔨';
      }
      baseOn.classList.toggle('vis', ligado); raiz.classList.toggle('ligado', ligado);
      alerta.style.display = ligado ? 'none' : 'block';
    };
    pinta();
    // câmera: arrastar e pinça
    let esc = 1, minE = 1, cx = 0, cy = 0;
    const lim = () => {
      const w = raiz.clientWidth, h = raiz.clientHeight;
      cx = Math.min(0, Math.max(w - W * esc, cx)); cy = Math.min(110, Math.max(h - H * esc - 80, cy));
      mundo.style.transform = `translate(${cx}px,${cy}px) scale(${esc})`;
    };
    const ajusta = () => {
      const w = raiz.clientWidth || 1, h = raiz.clientHeight || 1, antes = minE;
      minE = Math.max(w / W, (h - 190) / H); if (esc < minE || esc === antes) { esc = minE * 1.08; cx = w / 2 - 866 * esc; cy = h / 2 - 500 * esc; }
      lim();
    };
    const ro = new ResizeObserver(ajusta); ro.observe(raiz); ajusta();
    const ptrs = new Map(); let ini = null, arrastou = false, p0 = 0, e0 = 1, mid0 = null;
    raiz.addEventListener('pointerdown', e => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { ini = { x: e.clientX, y: e.clientY, alvo: e.target.closest('.alvo') }; arrastou = false; }
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; p0 = Math.hypot(a.x - b.x, a.y - b.y); e0 = esc; mid0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; arrastou = true; }
    });
    raiz.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return; const ant = ptrs.get(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; zoom(e0 * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, p0), mid0.x, mid0.y); return; }
      if (ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 8) arrastou = true;
      if (arrastou) { cx += e.clientX - ant.x; cy += e.clientY - ant.y; lim(); }
    });
    const zoom = (nova, px, py) => {
      const b = raiz.getBoundingClientRect(); px -= b.left; py -= b.top;
      nova = Math.max(minE, Math.min(minE * 2.6, nova));
      cx = px - (px - cx) * nova / esc; cy = py - (py - cy) * nova / esc; esc = nova; lim();
    };
    const solta = e => {
      const era = ptrs.size; ptrs.delete(e.pointerId);
      if (era === 1 && !arrastou && e.type === 'pointerup' && ini && ini.alvo && op.aoTocar) op.aoTocar(ini.alvo.dataset.id);
    };
    raiz.addEventListener('pointerup', solta); raiz.addEventListener('pointercancel', solta);
    raiz.addEventListener('wheel', e => { e.preventDefault(); zoom(esc * (1 - Math.sign(e.deltaY) * .1), e.clientX, e.clientY); }, { passive: false });
    // chegada: a estação vista de fora
    if (op.chegada) {
      const c = document.createElement('div'); c.className = 'chegada';
      c.innerHTML = `<img src="img/setor/estacao.webp" alt=""><b>Estação Semente · Setor 7</b>`; raiz.appendChild(c);
      const some = () => { c.style.opacity = 0; setTimeout(() => c.remove(), 1000); };
      c.onclick = some; setTimeout(some, 4200);
    }
    // obra: engenheiros vão até o prédio e uma barra enche
    const obra = (id, seg, aoFim) => {
      const p = P[id];
      const eng = pessoas.filter(x => x.tipo === 'eng' && !x.dentro); const ch = eng.length ? eng : pessoas.filter(x => !x.dentro).slice(0, 1);
      const alvoNo = NOS['p_' + id] ? 'p_' + id : maisPerto(p[0], p[1] + p[3]);
      ch.forEach((pe, i) => { clearTimeout(pe.tm2); pe.no = maisPerto(pe.x, pe.y); anda(pe, { no: alvoNo }, () => { pe.ocupado = true; const [x, y] = NOS[alvoNo]; vaiPara(pe, x - 50 + 100 * i / Math.max(1, ch.length - 1), y + 12); }); });
      if (pecas['obra_' + id]) pecas['obra_' + id].classList.add('on');
      const b = document.createElement('div'); b.className = 'barra'; b.innerHTML = '<i></i>';
      b.style.left = p[0] + 'px'; b.style.top = (p[1] - p[3] * .95) + 'px'; b.style.zIndex = 2002; mundo.appendChild(b);
      raios[id].classList.remove('v');
      const i = b.firstChild; i.style.transition = `width ${seg}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => i.style.width = '100%'));
      setTimeout(() => {
        b.remove(); if (pecas['obra_' + id]) pecas['obra_' + id].classList.remove('on'); flashes[id].classList.remove('vai'); void flashes[id].offsetWidth; flashes[id].classList.add('vai');
        ch.forEach(pe => { clearTimeout(pe.tm2); pe.ocupado = false; pe.espera = 0; pe.no = maisPerto(pe.x, pe.y); });
        aoFim();
      }, seg * 1000);
    };
    return {
      consertar(seg = 3) {
        obra('reator', seg, () => { ligado = true; raiz.classList.remove('escuro'); pinta(); setTimeout(() => op.aoLigar && op.aoLigar(), 2500); });
      },
      naTela(id) {
        const p = P[id]; if (!p) return null;
        return { x: cx + p[0] * esc, y: cy + (p[1] - p[3] * .35) * esc };
      },
      get ligado() { return ligado; },
      // desliza a câmera até um prédio
      focar(id) {
        const p = P[id]; if (!p) return;
        const w = raiz.clientWidth, h = raiz.clientHeight;
        mundo.style.transition = 'transform .8s ease'; cx = w / 2 - p[0] * esc; cy = h * .45 - p[1] * esc; lim();
        setTimeout(() => mundo.style.transition = '', 850);
      },
      religar(id, seg = 3, aoFim) {
        if (!P[id]) return;
        obra(id, seg, () => { modsOn.add(id); pinta();  aoFim && aoFim(); });
      },
      // etiqueta sobre o prédio (nível, obra em andamento)
      badge(id, txt) {
        const p = P[id]; if (!p) return; let b = mundo.querySelector(`.nv[data-id="${id}"]`);
        if (!txt) { if (b) b.remove(); return; }
        // selo pequeno no canto de baixo à esquerda do prédio, como no WOS (longe da porta)
        if (!b) { const q = POS[id]; b = document.createElement('div'); b.className = 'nv'; b.dataset.id = id; b.style.left = (q ? q.x + q.w * .14 : p[0] - p[2]) + 'px'; b.style.top = (q ? q.y + q.h * .80 : p[1] + p[3] * .4) + 'px'; b.style.zIndex = 1999; mundo.appendChild(b); }
        const obra = txt.startsWith('🔨'), t = obra ? txt : txt.replace(/^Nv\s*/, '');
        if (b.textContent !== t) b.textContent = t; b.classList.toggle('obra', obra);
      },
      // falha de gravidade: todo mundo flutua; ao voltar, caem tontos
      gravidade(on) {
        if (on === semG) return; semG = on; raiz.classList.toggle('semg', on); if (pecas.gerador) pecas.gerador.classList.toggle('falha', on);
        const POSE = { pesq: 'flut-pesq', eng: 'flut-eng', med: 'flut-med', agr: 'flut-agr' };
        if (on) {
          pessoas.forEach((pe, i) => {
            if (pe.dentro) return; clearTimeout(pe.tm2); clearTimeout(pe.tm); pe.ocupado = true; pe.papo = false;
            const r = pe.el.getBoundingClientRect(), m = mundo.getBoundingClientRect(), k = m.width / W;
            pe.el.style.transitionDuration = '0s'; pe.x = (r.left + r.width / 2 - m.left) / k; pe.y = (r.bottom - m.top) / k + 3; pe.el.style.left = pe.x + 'px'; pe.el.style.top = pe.y + 'px';
            pe.el.classList.remove('anda', 'ocio');
            const f = document.createElement('img'); f.className = 'fl'; f.src = `img/gravidade/${POSE[pe.tipo] || 'flut-pesq'}.webp`; f.alt = '';
            f.style.animationDelay = -(rnd() * 4) + 's'; f.style.animationDuration = (3.2 + rnd() * 2.4) + 's'; if (rnd() < .5) f.classList.add('inv');
            pe.el.appendChild(f); pe.el.classList.add('flut');
          });
          const ITENS = ['lab/bequer', 'lab/petri', 'lab/ponteiras', 'ic/chave', 'lab/alcool'];
          for (let i = 0; i < 7; i++) {
            const o = document.createElement('img'); o.className = 'objflut'; o.src = `img/${ITENS[i % ITENS.length]}.webp`; o.alt = '';
            const [x, y] = NOS[['r0', 'r2', 'r4', 'r6', 'r8', 'b1', 'b4'][i]]; Object.assign(o.style, { left: x + 'px', top: y - 60 + 'px', animationDelay: -(rnd() * 5) + 's', animationDuration: (4 + rnd() * 3) + 's' });
            mundo.appendChild(o); objs.push(o);
          }
        } else {
          objs.forEach(o => { o.classList.add('cai'); setTimeout(() => o.remove(), 700); }); objs = [];
          pessoas.forEach(pe => {
            if (!pe.el.classList.contains('flut')) return;
            const f = pe.el.querySelector('.fl'); if (f) f.remove(); pe.el.classList.remove('flut'); pe.el.classList.add('caiu');
            let t = null; if (pe.tipo === 'pesq' && rnd() < .7) { t = document.createElement('img'); t.className = 'fl tonta'; t.src = 'img/gravidade/tonta-pesq.webp'; t.alt = ''; pe.el.appendChild(t); pe.el.classList.add('flut'); }
            else setTimeout(() => balao(pe, ['😵', '💫', '😵‍💫'][Math.floor(rnd() * 3)]), 500);
            setTimeout(() => { pe.el.classList.remove('caiu', 'flut'); if (t) t.remove(); pe.ocupado = false; pe.espera = 1 + rnd() * 4; }, 2600 + rnd() * 1500);
          });
        }
      },
      // arte que muda com o nível do prédio (Sala de Escuta: 4 fases)
      visual(id, n) {
        const d = pecas[id]; if (!d || id !== 'escuta') return; const f = Math.min(4, Math.max(1, n)), src = `img/setor7/escuta${f > 1 ? '-' + f : ''}.webp`;
        const ex = d.querySelector('.ex'); if (ex && !ex.src.endsWith(src)) ex.src = src;
      },
      bloqueio(m) { bloq = m || {}; pinta(); },
      flash(id) { const f = flashes[id]; if (!f) return; f.classList.remove('vai'); void f.offsetWidth; f.classList.add('vai'); },
      dispose() { clearInterval(passeio); ro.disconnect(); raiz.remove(); }
    };
  }
  window.PVSetor2D = { cria };
})();
