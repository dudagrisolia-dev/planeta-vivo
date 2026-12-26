// Setor 7 pintado: imagem "antes" com cada prédio restaurado aparecendo por cima.
// Mesma interface do setor 3D: consertar, religar, naTela, ligado, dispose.
(function () {
  const W = 941, H = 1672;
  // id: [x, y, raio x, raio y] do prédio na imagem; recorte: [x0, y0, largura, altura]
  const P = {
    reator: [485, 765, 170, 140, 275, 585, 420, 360],
    laboratorio: [325, 480, 155, 160, 130, 280, 390, 400],
    enfermaria: [650, 478, 155, 158, 455, 280, 390, 396],
    estufa: [135, 690, 160, 165, -65, 485, 400, 410],
    oficina: [830, 672, 145, 150, 645, 482, 370, 380],
    alojamento: [205, 940, 190, 155, -25, 745, 460, 390],
    comunicacao: [735, 930, 185, 175, 510, 715, 450, 430],
    hangar: [395, 1185, 230, 150, 125, 995, 540, 380]
  };
  const PREDIO = { pesq: 'laboratorio', eng: 'oficina', med: 'enfermaria', agr: 'estufa' };
  const CORP = { pesq: '#2f8f83', med: '#f4f7f8', eng: '#e0703a', agr: '#3f9a55' };
  const PELE = ['#f6d2b8', '#c98d63', '#7a4a2c', '#e8b48f'], CAB = ['#2b1d16', '#5a3a22', '#c7c7c7', '#1a1a1a'];
  const pct = (v, t) => (v / t * 100) + '%';

  const css = `
.s2{position:absolute;inset:0;overflow:hidden;touch-action:none;background:#050b14}
.s2 .mundo{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
.s2 .base{position:absolute;inset:0;width:100%;height:100%;transition:filter 2.5s}
.s2.escuro .base{filter:brightness(.55) saturate(.75)}
.s2 .pc{position:absolute;opacity:0;transition:opacity 1.4s;pointer-events:none}
.s2 .pc.on{opacity:1}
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
.s2 .pes{position:absolute;width:48px;height:76px;margin:-72px 0 0 -24px;transition:left linear,top linear;pointer-events:none}
.s2 .pes img{height:100%;display:block;margin:0 auto;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4));animation:s2pula .45s ease-in-out infinite alternate;animation-play-state:paused}
.s2 .pes.vira img{transform:scaleX(-1)}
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

  function pessoaSVG(k, i) { return `<img src="img/sobrev/${k}${i % 3 + 1}.webp" alt="" draggable="false">`; }


  function cria(el, op = {}) {
    estilo();
    const raiz = document.createElement('div'); raiz.className = 's2'; el.appendChild(raiz);
    const mundo = document.createElement('div'); mundo.className = 'mundo'; raiz.appendChild(mundo);
    mundo.innerHTML = `<img class="base" src="img/setor/antes.webp" alt="Setor 7" draggable="false">`;
    const modsOn = new Set(op.modulos || []);
    let ligado = !!op.ligado;
    if (!ligado) raiz.classList.add('escuro');
    const pecas = {}, raios = {}, flashes = {};
    for (const [id, p] of Object.entries(P)) {
      const im = document.createElement('img'); im.className = 'pc'; im.src = `img/setor/${id}.webp`; im.draggable = false;
      Object.assign(im.style, { left: p[4] + 'px', top: p[5] + 'px', width: p[6] + 'px', height: p[7] + 'px' });
      mundo.appendChild(im); pecas[id] = im;
      const f = document.createElement('div'); f.className = 'flash';
      Object.assign(f.style, { left: (p[0] - p[2] * 1.2) + 'px', top: (p[1] - p[3] * 1.2) + 'px', width: p[2] * 2.4 + 'px', height: p[3] * 2.4 + 'px' });
      mundo.appendChild(f); flashes[id] = f;
    }
    // pessoas
    let sem = 5; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const pessoas = [];
    const grupo = op.grupo || { pesq: 3, med: 3, eng: 3, agr: 3 };
    const ponto = (tipo) => {
      const mid = PREDIO[tipo];
      if (mid && modsOn.has(mid)) { const p = P[mid]; return [p[0] + (rnd() - .5) * p[2] * 1.2, p[1] + p[3] * (.55 + rnd() * .3)]; }
      const p = P.hangar, a = rnd() * 6.28, r = rnd(); return [p[0] + 40 + Math.cos(a) * 120 * r, p[1] + Math.sin(a) * 70 * r];
    };
    for (const [k, q] of Object.entries(grupo)) for (let i = 0; i < q; i++) {
      const d = document.createElement('div'); d.className = 'pes'; d.innerHTML = pessoaSVG(k, i);
      mundo.appendChild(d);
      const pos = ponto(k);
      const pe = { el: d, tipo: k, x: pos[0], y: pos[1], ocupado: false, espera: rnd() * 3 };
      d.style.left = pe.x + 'px'; d.style.top = pe.y + 'px'; pessoas.push(pe);
    }
    const vaiPara = (pe, x, y) => {
      const dist = Math.hypot(x - pe.x, y - pe.y), t = dist / 90;
      pe.el.style.transitionDuration = t + 's'; pe.el.classList.add('anda');
      pe.el.style.left = x + 'px'; pe.el.style.top = y + 'px'; pe.x = x; pe.y = y;
      clearTimeout(pe.tm); pe.tm = setTimeout(() => pe.el.classList.remove('anda'), t * 1000);
      return t;
    };
    // de vez em quando, dois sobreviventes se encontram e conversam
    const FALAS = { pesq: ['🔬', '🧫', '💡'], med: ['🩺', '💧', '❤️'], eng: ['🔧', '⚙️', '💪'], agr: ['🌱', '🍅', '☀️'] };
    const balao = (pe, t) => { const b = document.createElement('div'); b.className = 'bal2'; b.textContent = t; pe.el.appendChild(b); setTimeout(() => b.remove(), 2200); };
    const encontro = () => {
      const livres = pessoas.filter(p => !p.ocupado); if (livres.length < 2) return;
      const a = livres[Math.floor(rnd() * livres.length)]; let b = livres[Math.floor(rnd() * livres.length)]; if (a === b) return;
      a.ocupado = b.ocupado = true;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, t = Math.max(vaiPara(a, mx - 22, my), vaiPara(b, mx + 22, my));
      setTimeout(() => {
        a.el.classList.add('vira'); b.el.classList.remove('vira');
        balao(a, '💬'); setTimeout(() => balao(b, FALAS[b.tipo][Math.floor(rnd() * 3)]), 1100); setTimeout(() => balao(a, ['😄', '👍', '😂'][Math.floor(rnd() * 3)]), 2300);
        setTimeout(() => { a.ocupado = b.ocupado = false; a.espera = b.espera = 1; a.el.classList.remove('vira'); }, 3600);
      }, t * 1000 + 200);
    };
    let ciclo = 0;
    const passeio = setInterval(() => {
      if (++ciclo % 6 === 0) encontro();
      for (const pe of pessoas) { if (pe.ocupado) continue; pe.espera -= 1; if (pe.espera < 0) { const [x, y] = ponto(pe.tipo); vaiPara(pe, x, y); pe.espera = 3 + rnd() * 4; } }
      pessoas.sort((a, b) => a.y - b.y).forEach((p, i) => p.el.style.zIndex = 2 + Math.round(p.y));
    }, 1000);
    // marcadores e toque
    for (const [id, p] of Object.entries(P)) {
      const r = document.createElement('div'); r.className = 'raio'; r.textContent = '⚡';
      r.style.left = p[0] + 'px'; r.style.top = (p[1] - p[3] * .75) + 'px'; r.style.zIndex = 2000; mundo.appendChild(r); raios[id] = r;
      const a = document.createElement('div'); a.className = 'alvo';
      Object.assign(a.style, { left: (p[0] - p[2] * .85) + 'px', top: (p[1] - p[3] * .85) + 'px', width: p[2] * 1.7 + 'px', height: p[3] * 1.7 + 'px', zIndex: 2001 });
      a.dataset.id = id; mundo.appendChild(a);
    }
    const alerta = document.createElement('div'); alerta.className = 'alerta'; alerta.style.left = P.reator[0] + 'px'; alerta.style.top = (P.reator[1] - 20) + 'px'; alerta.style.zIndex = 2000; mundo.appendChild(alerta);
    const pinta = () => {
      for (const id of Object.keys(P)) {
        const on = id === 'reator' ? ligado : ligado && modsOn.has(id);
        pecas[id].classList.toggle('on', on);
        raios[id].classList.toggle('v', ligado && id !== 'reator' && !on && id !== 'comunicacao');
      }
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
      const eng = pessoas.filter(x => x.tipo === 'eng'); const ch = eng.length ? eng : pessoas.slice(0, 1);
      ch.forEach((pe, i) => { pe.ocupado = true; const a = Math.PI * (.15 + .7 * i / Math.max(1, ch.length - 1)); vaiPara(pe, p[0] + Math.cos(a) * p[2] * .8, p[1] + Math.sin(a) * p[3] * .7); });
      const b = document.createElement('div'); b.className = 'barra'; b.innerHTML = '<i></i>';
      b.style.left = p[0] + 'px'; b.style.top = (p[1] - p[3] * .95) + 'px'; b.style.zIndex = 2002; mundo.appendChild(b);
      raios[id].classList.remove('v');
      const i = b.firstChild; i.style.transition = `width ${seg}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => i.style.width = '100%'));
      setTimeout(() => {
        b.remove(); flashes[id].classList.remove('vai'); void flashes[id].offsetWidth; flashes[id].classList.add('vai');
        ch.forEach(pe => { pe.ocupado = false; pe.espera = 0; });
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
        obra(id, seg, () => { modsOn.add(id); pinta(); pessoas.forEach(pe => { if (PREDIO[pe.tipo] === id) pe.espera = 0; }); aoFim && aoFim(); });
      },
      // etiqueta sobre o prédio (nível, obra em andamento)
      badge(id, txt) {
        const p = P[id]; if (!p) return; let b = mundo.querySelector(`.nv[data-id="${id}"]`);
        if (!txt) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('div'); b.className = 'nv'; b.dataset.id = id; b.style.left = p[0] + 'px'; b.style.top = (p[1] + p[3] * .62) + 'px'; b.style.zIndex = 1999; mundo.appendChild(b); }
        if (b.textContent !== txt) b.textContent = txt; b.classList.toggle('obra', txt.startsWith('🔨'));
      },
      flash(id) { const f = flashes[id]; if (!f) return; f.classList.remove('vai'); void f.offsetWidth; f.classList.add('vai'); },
      dispose() { clearInterval(passeio); ro.disconnect(); raiz.remove(); }
    };
  }
  window.PVSetor2D = { cria };
})();
