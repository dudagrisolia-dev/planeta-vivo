// Setor 7 pintado: imagem "antes" com cada prédio restaurado aparecendo por cima.
// Mesma interface do setor 3D: consertar, religar, naTela, ligado, dispose.
(function () {
  const W = 1024, H = 1536;
  // lotes do mapa novo (x0, y0, x1, y1) e sprite de cada prédio (largura/altura do arquivo, luzes das antenas)
  const LOTE = {
    laboratorio: [180, 158, 365, 318], enfermaria: [655, 158, 838, 318], estufa: [62, 463, 228, 612],
    oficina: [795, 463, 962, 612], alojamento: [78, 826, 252, 980], comunicacao: [778, 830, 913, 968]
  };
  const SPR = {
    laboratorio: { w: 420, h: 407, luz: [[.345, .026]] }, enfermaria: { w: 420, h: 338, luz: [[.579, .031]] },
    estufa: { w: 420, h: 286, luz: [[.234, .022], [.765, .025]] }, oficina: { w: 420, h: 344, luz: [[.714, .025]] },
    alojamento: { w: 420, h: 416, luz: [[.518, .036]] }, comunicacao: { w: 232, h: 420, luz: [[.405, .025], [.337, .082], [.466, .126]], larg: 1.05 }
  };
  // posição final de cada sprite (base apoiada no fundo do lote)
  const POS = {};
  for (const [id, l] of Object.entries(LOTE)) {
    const sp = SPR[id], lw = l[2] - l[0], w = lw * (sp.larg || 1.22), h = w * sp.h / sp.w, cx = (l[0] + l[2]) / 2, base = l[3] + 14;
    POS[id] = { x: cx - w / 2, y: base - h, w, h, porta: [cx, l[3] + 8] };
  }
  // id: [x, y, raio x, raio y] (centro visual, para toque, etiqueta e câmera)
  const P = { reator: [512, 625, 110, 100], hangar: [512, 1150, 190, 120] };
  for (const [id, q] of Object.entries(POS)) P[id] = [q.x + q.w / 2, q.y + q.h * .58, q.w * .45, q.h * .42];
  // rede de caminhos: anel em volta do reator, ligações até cada lote, praças com bancos
  const NOS = {}, VIZ = {};
  const no = (k, x, y) => { NOS[k] = [x, y]; VIZ[k] = VIZ[k] || new Set(); };
  const liga = (a, b) => { VIZ[a].add(b); VIZ[b].add(a); };
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; no('r' + i, 512 + Math.sin(a) * 237, 640 - Math.cos(a) * 215); }
  for (let i = 0; i < 16; i++) liga('r' + i, 'r' + (i + 1) % 16);
  const perto = (x, y) => Object.keys(NOS).filter(k => k[0] === 'r').reduce((m, k) => Math.hypot(NOS[k][0] - x, NOS[k][1] - y) < Math.hypot(NOS[m][0] - x, NOS[m][1] - y) ? k : m, 'r0');
  const ESQ = { laboratorio: [335, 322], enfermaria: [690, 322], estufa: [234, 598], oficina: [790, 598], alojamento: [258, 930], comunicacao: [772, 930] };
  for (const [id, e] of Object.entries(ESQ)) { no('e_' + id, ...e); liga('e_' + id, perto(...e)); no('p_' + id, ...POS[id].porta); liga('p_' + id, 'e_' + id); }
  no('e_hangar', 512, 1040); liga('e_hangar', 'r8'); no('p_hangar', 512, 1205); liga('p_hangar', 'e_hangar');
  no('p_reator', 512, 712); liga('p_reator', 'r8'); liga('p_reator', 'r4'); liga('p_reator', 'r12');
  no('praca_n', 512, 228); liga('praca_n', 'r0');
  const BANCOS = [[150, 410], [880, 410], [118, 742], [910, 742], [160, 1180], [868, 1180]];
  BANCOS.forEach((b, i) => { no('b' + i, ...b); const e = ['e_laboratorio', 'e_enfermaria', 'e_estufa', 'e_oficina', 'e_alojamento', 'e_comunicacao'][i]; liga('b' + i, e); });
  const rota = (de, para) => {   // menor caminho (Dijkstra simples)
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
.s2 .ed .ab{opacity:0}.s2 .ed.aberta .ab{opacity:1}.s2 .ed.aberta .ex{opacity:0}
.s2 .ed .luz{position:absolute;width:16px;height:16px;margin:-8px;border-radius:50%;background:radial-gradient(#fff6c8,rgba(255,200,80,.85) 35%,rgba(255,170,40,0) 70%);animation:s2luz 2.4s ease-in-out infinite;pointer-events:none}
@keyframes s2luz{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}
.s2 .pes.some{opacity:0;transition:opacity .4s}
.s2 .obra7.on{opacity:1}
.s2 .semo2{position:absolute;display:none;align-items:center;justify-content:center;border-radius:14px;border:3px dashed rgba(255,90,70,.85);background:radial-gradient(rgba(255,60,40,.28),rgba(30,8,12,.55));animation:s2o2 2s ease-in-out infinite;pointer-events:none}
.s2 .semo2.v{display:flex}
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
.s2 .nv{position:absolute;transform:translate(-50%,0);background:rgba(8,20,24,.82);color:#ffd76a;font-size:22px;font-weight:800;padding:3px 12px;border-radius:12px;border:2px solid rgba(255,215,106,.6);white-space:nowrap;pointer-events:none}
.s2 .nv.obra{color:#9ff3e6;border-color:#7fe0d2}
.s2 .alvo{position:absolute;border-radius:50%;cursor:pointer}
.s2 .raio{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(10,24,30,.8);border:2px solid #ffd76a;color:#ffd76a;font-size:24px;display:none;align-items:center;justify-content:center;pointer-events:none;animation:s2bob 1.6s ease-in-out infinite}
.s2 .raio.v{display:flex}
@keyframes s2bob{50%{transform:translateY(-8px)}}
.s2 .alerta{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:#ff3b30;box-shadow:0 0 22px 10px rgba(255,59,48,.6);animation:s2pisca 1s steps(2) infinite;pointer-events:none}
@keyframes s2pisca{50%{opacity:.15}}
.s2 .barra{position:absolute;width:150px;height:16px;margin-left:-75px;border-radius:9px;background:rgba(8,20,24,.85);border:2px solid #7fe0d2;overflow:hidden;pointer-events:none}
.s2 .barra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fb8a8,#9ff3e6)}
.s2 .pes{position:absolute;width:58px;height:77px;margin:-73px 0 0 -29px;transition:left linear,top linear;pointer-events:none}
.s2 .pes .spr{width:100%;height:100%;background-size:700% 100%;background-repeat:no-repeat;background-position:0 0;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}
.s2 .pes.lado .spr{background-position:16.667% 0}
.s2 .pes.oito .spr{background-size:400% 600%;background-position:0 0}
.s2 .pes.oito.d1 .spr{background-position-y:20%}.s2 .pes.oito.d2 .spr{background-position-y:40%}.s2 .pes.oito.d3 .spr{background-position-y:60%}.s2 .pes.oito.d4 .spr{background-position-y:80%}
.s2 .pes.oito.esq .spr{transform:scaleX(-1)}
.s2 .mundo .pes.oito.anda .spr{animation:s2a8 .6s steps(4) infinite}
.s2 .mundo .pes.oito.ocio:not(.anda) .spr{background-position-y:100%;animation:s2ocio 3.2s infinite}
@keyframes s2a8{from{background-position-x:0%}to{background-position-x:133.333%}}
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

  const OITO = { pesq: 'pesq8', med: 'med8', eng: 'eng8', agr: 'agr8' };   // moradores com 8 direções (vista de cima) + animação parada
  function pessoaSVG(k, i) { return OITO[k] ? `<div class="spr" style="background-image:url(img/morador/${OITO[k]}.webp?v=1)"></div>` : `<div class="spr" style="background-image:url(img/morador/${k}.webp?v=2)"></div>`; }


  function cria(el, op = {}) {
    estilo();
    const raiz = document.createElement('div'); raiz.className = 's2'; el.appendChild(raiz);
    const mundo = document.createElement('div'); mundo.className = 'mundo'; raiz.appendChild(mundo);
    mundo.innerHTML = `<img class="base" src="img/setor7/mapa-off.webp" alt="Setor 7" draggable="false"><img class="base on" src="img/setor7/mapa-on.webp" alt="" draggable="false">`;
    const baseOn = mundo.querySelector('.base.on');
    const modsOn = new Set(op.modulos || []);
    let ligado = !!op.ligado;
    if (!ligado) raiz.classList.add('escuro');
    const pecas = {}, raios = {}, flashes = {}, luzes = {};
    for (const [id, q] of Object.entries(POS)) {
      const d = document.createElement('div'); d.className = 'pc ed';
      Object.assign(d.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px', zIndex: 2 + Math.round(q.y + q.h) });
      d.innerHTML = `<img class="ex" src="img/setor7/${id}.webp" alt="" draggable="false">` + (id === 'alojamento' ? `<img class="ab" src="img/setor7/alojamento-aberta.webp" alt="" draggable="false">` : '')
        + SPR[id].luz.map((l, i) => `<i class="luz" style="left:${l[0] * 100}%;top:${l[1] * 100}%;animation-delay:${-(i * .7 + id.length * .37) % 2.4}s"></i>`).join('');
      const l = LOTE[id], tampa = document.createElement('div'); tampa.className = 'pc tampa';
      Object.assign(tampa.style, { left: l[0] - 10 + 'px', top: l[1] - 10 + 'px', width: l[2] - l[0] + 20 + 'px', height: l[3] - l[1] + 20 + 'px', zIndex: 1 });
      tampa.innerHTML = `<img src="img/setor7/lote-${id}-off.webp" alt=""><img class="lt-on" src="img/setor7/lote-${id}-on.webp" alt="">`; mundo.appendChild(tampa); pecas['tampa_' + id] = tampa;
      mundo.appendChild(d); pecas[id] = d;
      if (id === 'alojamento') {
        const ob = document.createElement('img'); ob.className = 'pc obra7'; ob.src = 'img/setor7/alojamento-obra.webp';
        Object.assign(ob.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px', zIndex: 2 + Math.round(q.y + q.h) }); mundo.appendChild(ob); pecas.alojObra = ob;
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
    const noite = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
    const destino = (pe) => {    // escolhe para onde ir
      const mid = PREDIO[pe.tipo], r = rnd();
      if (modsOn.has('alojamento') && r < (noite() ? .5 : .1)) return { no: 'p_alojamento', casa: true };
      if (mid && modsOn.has(mid) && r < .55) return { no: 'p_' + mid };
      if (r < .8) return { no: 'b' + Math.floor(rnd() * BANCOS.length) };
      if (!modsOn.size) return { no: rnd() < .5 ? 'e_hangar' : 'p_hangar' };
      return { no: ['praca_n', 'p_reator', 'e_hangar', 'r' + Math.floor(rnd() * 16)][Math.floor(rnd() * 4)] };
    };
    for (const [k, q] of Object.entries(grupo)) for (let i = 0; i < q; i++) {
      const d = document.createElement('div'); d.className = 'pes' + (OITO[k] ? ' oito d0' : ''); d.innerHTML = pessoaSVG(k, i); mundo.appendChild(d);
      const inicio = modsOn.size ? ['b0', 'b1', 'b2', 'b3', 'praca_n', 'e_hangar'][Math.floor(rnd() * 6)] : 'p_hangar';
      const [x, y] = NOS[inicio], pe = { el: d, tipo: k, x: x + (rnd() - .5) * 50, y: y + (rnd() - .5) * 30, no: inicio, ocupado: false, espera: rnd() * 4, dentro: false };
      d.style.left = pe.x + 'px'; d.style.top = pe.y + 'px'; pessoas.push(pe);
    }
    const rumo = (pe, d, esq) => { const c = pe.el.classList; for (let i = 0; i < 5; i++) c.toggle('d' + i, i === d); c.toggle('esq', !!esq); };
    const vaiPara = (pe, x, y) => {
      const dist = Math.hypot(x - pe.x, y - pe.y), t = dist / 70;
      const dx = x - pe.x, dy = y - pe.y, lado = Math.abs(dx) > Math.abs(dy) * .7, c = pe.el.classList;
      pe.el.style.transitionDuration = t + 's'; c.add('anda'); c.remove('ocio');
      if (c.contains('oito')) { const a = Math.atan2(dy, dx) * 180 / Math.PI, aa = Math.abs(a), d = aa < 22.5 ? 2 : aa < 67.5 ? (a > 0 ? 1 : 3) : aa < 112.5 ? (a > 0 ? 0 : 4) : aa < 157.5 ? (a > 0 ? 1 : 3) : 2; rumo(pe, d, dx < 0 && d >= 1 && d <= 3); }
      else { c.toggle('lado', lado); c.toggle('vira', lado && dx < 0); c.toggle('costas', !lado && dy < 0); }
      pe.el.style.left = x + 'px'; pe.el.style.top = y + 'px'; pe.x = x; pe.y = y;
      clearTimeout(pe.tm); pe.tm = setTimeout(() => { c.remove('anda'); pe.tm3 = setTimeout(() => { if (!c.contains('anda') && !pe.papo) { c.remove('lado', 'costas', 'vira'); if (c.contains('oito')) rumo(pe, 0, false); } }, 500); }, t * 1000);
      return t;
    };
    // porta do alojamento: abre quando alguém chega ou sai, fecha quando não há ninguém passando
    let naPorta = 0, fechaTm = null;
    const porta = (abre) => {
      const d = pecas.alojamento; if (!d) return;
      naPorta = Math.max(0, naPorta + (abre ? 1 : -1)); clearTimeout(fechaTm);
      if (naPorta > 0) d.classList.add('aberta'); else fechaTm = setTimeout(() => d.classList.remove('aberta'), 700);
    };
    const anda = (pe, alvo, aoChegar) => {    // segue a rota nó a nó
      const r = rota(pe.no, alvo.no).slice(1); pe.ocupado = true;
      const passo = () => {
        if (!r.length) { pe.ocupado = false; aoChegar && aoChegar(); return; }
        const k = r.shift(), [x, y] = NOS[k], fim = !r.length;
        const j = fim && k[0] !== 'p' ? 26 : 6, t = vaiPara(pe, x + (rnd() - .5) * j, y + (rnd() - .5) * j * .6); pe.no = k;
        if (fim && alvo.casa) setTimeout(() => porta(true), Math.max(0, t * 1000 - 600));
        pe.tm2 = setTimeout(passo, t * 1000 + 30);
      };
      passo();
    };
    const entraCasa = (pe) => {
      pe.ocupado = true; pe.el.classList.add('some'); pe.dentro = true;
      setTimeout(() => porta(false), 500);
      setTimeout(() => { porta(true); setTimeout(() => { pe.el.classList.remove('some'); pe.dentro = false; pe.espera = 1; pe.ocupado = false; setTimeout(() => porta(false), 900); }, 500); }, (noite() ? 60 : 20) * 1000 + rnd() * 25000);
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
          balao(a, '💬'); setTimeout(() => balao(b, FALAS[b.tipo][Math.floor(rnd() * 3)]), 1100); setTimeout(() => balao(a, ['😄', '👍', '😂'][Math.floor(rnd() * 3)]), 2300);
          setTimeout(() => { a.ocupado = b.ocupado = false; a.papo = b.papo = false; a.espera = b.espera = 2; ['lado', 'vira'].forEach(k => { a.el.classList.remove(k); b.el.classList.remove(k); }); [a, b].forEach(p => { if (p.el.classList.contains('oito')) rumo(p, 0, false); }); }, 3600);
        }, 900);
      };
      anda(a, { no: banco }, junta); anda(b, { no: banco }, junta);
    };
    let ciclo = 0;
    const passeio = setInterval(() => {
      if (++ciclo % 7 === 0) encontro();
      for (const pe of pessoas) {
        if (pe.ocupado || pe.dentro) continue; pe.espera -= 1;
        if (pe.espera < 0) { const alvo = destino(pe); anda(pe, alvo, () => { if (alvo.casa) entraCasa(pe); else pe.espera = 3 + rnd() * 5; }); }
      }
      for (const pe of pessoas) { const c = pe.el.classList; if (c.contains('oito') && !pe.ocupado && !pe.dentro && !c.contains('anda') && !c.contains('ocio') && rnd() < .12) { c.add('ocio'); setTimeout(() => c.remove('ocio'), 3200); } }
      pessoas.forEach(p => p.el.style.zIndex = 2 + Math.round(p.y));
    }, 1000);
    // marcadores e toque
    for (const [id, p] of Object.entries(P)) {
      const r = document.createElement('div'); r.className = 'raio'; r.textContent = '⚡';
      r.style.left = p[0] + 'px'; r.style.top = (p[1] - p[3] * .75) + 'px'; r.style.zIndex = 2000; mundo.appendChild(r); raios[id] = r;
      const a = document.createElement('div'); a.className = 'alvo'; const l = LOTE[id];
      if (l) Object.assign(a.style, { left: l[0] - 10 + 'px', top: POS[id].y + 'px', width: l[2] - l[0] + 20 + 'px', height: l[3] + 16 - POS[id].y + 'px', zIndex: 2001, borderRadius: '18px' });
      else Object.assign(a.style, { left: (p[0] - p[2] * .85) + 'px', top: (p[1] - p[3] * .85) + 'px', width: p[2] * 1.7 + 'px', height: p[3] * 1.7 + 'px', zIndex: 2001 });
      a.dataset.id = id; mundo.appendChild(a);
    }
    // lotes sem oxigênio (bloqueados por nível)
    let bloq = op.bloqueio || {}; const semO2 = {};
    for (const id of Object.keys(P)) {
      if (id === 'reator') continue; const l = LOTE[id], p = P[id], d = document.createElement('div'); d.className = 'semo2';
      if (l) Object.assign(d.style, { left: l[0] + 'px', top: l[1] + 'px', width: l[2] - l[0] + 'px', height: l[3] - l[1] + 'px' });
      else Object.assign(d.style, { left: p[0] - p[2] + 'px', top: p[1] - p[3] + 'px', width: p[2] * 2 + 'px', height: p[3] * 2 + 'px' });
      d.style.zIndex = id === 'hangar' ? 2100 : 1500; d.innerHTML = '<b></b>'; mundo.appendChild(d); semO2[id] = d;
    }
    const alerta = document.createElement('div'); alerta.className = 'alerta'; alerta.style.left = P.reator[0] + 'px'; alerta.style.top = (P.reator[1] - 20) + 'px'; alerta.style.zIndex = 2000; mundo.appendChild(alerta);
    const pinta = () => {
      for (const id of Object.keys(P)) {
        const on = id === 'reator' ? ligado : modsOn.has(id);
        pecas[id].classList.toggle('on', on); if (pecas['tampa_' + id]) pecas['tampa_' + id].classList.toggle('on', on);
        const nb = bloq[id]; if (semO2[id]) { semO2[id].classList.toggle('v', !!nb && !on); semO2[id].firstChild.textContent = nb ? `Sem O₂ · Nv ${nb}` : ''; }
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
      cx = Math.min(0, Math.max(w - W * esc, cx)); cy = Math.min(0, Math.max(h - H * esc, cy));
      mundo.style.transform = `translate(${cx}px,${cy}px) scale(${esc})`;
    };
    const ajusta = () => {
      const w = raiz.clientWidth || 1, h = raiz.clientHeight || 1, antes = minE;
      minE = Math.max(w / W, h / H); if (esc < minE || esc === antes) { esc = minE * 1.08; cx = (w - W * esc) / 2; cy = (h - H * esc) / 2 + 20; }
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
      if (id === 'alojamento' && pecas.alojObra) pecas.alojObra.classList.add('on');
      const b = document.createElement('div'); b.className = 'barra'; b.innerHTML = '<i></i>';
      b.style.left = p[0] + 'px'; b.style.top = (p[1] - p[3] * .95) + 'px'; b.style.zIndex = 2002; mundo.appendChild(b);
      raios[id].classList.remove('v');
      const i = b.firstChild; i.style.transition = `width ${seg}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => i.style.width = '100%'));
      setTimeout(() => {
        b.remove(); if (pecas.alojObra) pecas.alojObra.classList.remove('on'); flashes[id].classList.remove('vai'); void flashes[id].offsetWidth; flashes[id].classList.add('vai');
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
        if (!b) { b = document.createElement('div'); b.className = 'nv'; b.dataset.id = id; b.style.left = p[0] + 'px'; b.style.top = (p[1] + p[3] * .62) + 'px'; b.style.zIndex = 1999; mundo.appendChild(b); }
        if (b.textContent !== txt) b.textContent = txt; b.classList.toggle('obra', txt.startsWith('🔨'));
      },
      bloqueio(m) { bloq = m || {}; pinta(); },
      flash(id) { const f = flashes[id]; if (!f) return; f.classList.remove('vai'); void f.offsetWidth; f.classList.add('vai'); },
      dispose() { clearInterval(passeio); ro.disconnect(); raiz.remove(); }
    };
  }
  window.PVSetor2D = { cria };
})();
