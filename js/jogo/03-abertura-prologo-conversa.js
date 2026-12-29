// ---------- abertura animada ----------
// ilustrações da abertura e o movimento lento de cada uma: [zoom inicial, zoom final, deslocamento x %, deslocamento y %]
const KB_CENA = [
  ['t-saudavel'],
  ['t-furacoes', 't-gelo', 't-gelo2'],
  ['q-floresta-fogo', 'q-desmate', 'q-rio-seco', 'q-calor'],
  ['cena4-7anos'],
  ['conselho', 'tv-conselho'],
  ['t-disco'],
  ['controle'],
  ['estacao'],
  ['tv-resgate'],
  ['tv-evacuacao'],
  ['tv-ignicao', 'tv-decolagem', 'tv-foguete', 'tv-subida', 'tv-nuvens', 'tv-separacao', 'tv-capsula'],
  ['tela-terra'],
  ['t-voltar'],
  ['sofa'],
  ['sofa2'],
  ['cena6-comandante']];
const KB = KB_CENA.flat();
// quadrados (com fundo desfocado); o da menina com calor é animado
const kbArq = k => k === 'q-calor' ? 'q-calor.gif' : k + '.webp';
const KB_MOV = { 'tv-decolagem': [1.0, 1.05, 0, -1, '50% 34%'], 'tv-nuvens': [1.0, 1.08, 0, -2, '55% 25%'], 'tv-separacao': [1.0, 1.08, 1, 0, '55% 30%'], 'tv-ignicao': [1.0, 1.06, 0, 0, '50% 34%'], 'tv-subida': [1.0, 1.1, 0, -2, '50% 30%'], 'tv-capsula': [1.0, 1.12, 0, 0, '70% 25%'], 'tv-conselho': [1.0, 1.06, 0, 0, '50% 36%'], 'tv-resgate': [1.0, 1.08, 0, 0, '50% 36%'], 'tv-evacuacao': [1.0, 1.08, 0, 0, '50% 36%'], 'tv-foguete': [1.0, 1.08, 0, 0, '50% 30%'], 'sofa': [2.3, 1.0, 0, 0, '60% 28%'], 'sofa2': [1.0, 1.3, 0, 0, '60% 28%'], 't-saudavel': [1.0, 1.1, 0, 2], 't-furacoes': [1.0, 1.1, 0, 0], 't-gelo': [1.1, 1.0, 0, 0], 't-gelo2': [1.0, 1.1, 0, 0], 'conselho': [1.0, 1.12, 0, 4], 't-disco': [1.05, 1.0, 0, 0], 'controle': [1.12, 1.0, 0, -3], 'estacao': [1.15, 1.0, 0, 0], 'tela-terra': [1.0, 1.1, 0, 0], 't-voltar': [1.0, 1.12, 0, 3], 'q-terra-noite': [1.0, 1.1, 0, 1], 'q-floresta': [1.06, 1.0, -1, 0], 'q-terra-fogo': [1.0, 1.1, 0, 0], 'q-cidade-fumaca': [1.08, 1.0, 0, 1], 'q-floresta-fogo': [1.0, 1.1, 1, 0], 'q-desmate': [1.08, 1.0, -1, 0], 'q-rio-seco': [1.0, 1.1, 0, 0], 'q-calor': [1.0, 1.06, 0, 0], 'cena4-7anos': [1.0, 1.12, 0, -3], 'cena5-foguetes': [1.1, 1.02, 0, 4], 'q-janela-terra': [1.0, 1.08, 0, 0], 'cena6-comandante': [1.0, 1.08, 1, 0] };
// narração: o que o narrador fala aparece como legenda
const CENAS = [
  { min: 4500, t: 'Ano 2087. Vista daqui, a Terra ainda parecia a mesma.', cara: 'neutra', aud: 1 },
  { min: 8000, t: 'Florestas viraram savana. Cidades viraram fornos.', cara: 'brava', aud: 3 },
  { min: 6500, t: 'Mas o clima passou do ponto sem volta.', cara: 'preocupada', aud: 2 },
  { min: 4800, t: 'Os cientistas fizeram as contas. Restam sete anos.', cara: 'surpresa', aud: 4 },
  { min: 7000, t: 'Pela primeira vez na história, todas as nações foram convocadas por uma única razão: a sobrevivência.', cara: 'determinada', aud: 7 },
  { min: 5000, t: 'Não bastava salvar a humanidade. Era necessário preservar a vida.', cara: 'neutra', aud: 8 },
  { min: 5500, t: 'Sementes, animais, microrganismos, conhecimento e a memória de nossas civilizações.', cara: 'neutra', aud: 9 },
  { min: 4000, t: 'Assim nasceu o Projeto Estação Semente.', cara: 'orgulhosa', aud: 10 },
  { min: 6000, t: 'Naquele dia, você acompanhava as notícias como tantas outras pessoas.', cara: 'neutra', aud: 15 },
  { min: 4000, t: 'As operações de resgate começaram.', cara: 'determinada', aud: 13 },
  { min: 5000, t: 'Milhares de pessoas deixaram suas casas, levando apenas o essencial.', cara: 'preocupada', aud: 14 },
  { min: 15000, t: 'Nossa única chance é levar a vida para outro lugar.', cara: 'determinada', aud: 5 },
  { min: 4500, t: 'Não para abandonar a Terra. O planeta natal da vida que conhecemos.', cara: 'preocupada', aud: 11 },
  { min: 4000, t: 'Mas para que, um dia, pudéssemos voltar.', cara: 'orgulhosa', aud: 12 },
  { min: 4500, t: 'Ainda não sabia que, em breve, faria parte da missão.', cara: 'surpresa', aud: 16 },
  { min: 99999, t: 'Aqui é a Comandante da Estação Semente. E você foi escolhido.', cara: 'orgulhosa', aud: 6 }
];
// cenas ainda sem gravação: só legenda (sem a voz robótica do aparelho)
const AUD_GRAVADOS = []; // narração gravada desligada: legendas com a vozinha (bips) da Comandante
// ---------- narrador (voz do próprio aparelho) ----------
const Narrador = window.Narrador = (() => {
  const sint = window.speechSynthesis;
  let voz = null;
  const escolhe = () => {
    if (!sint) return;
    const vs = sint.getVoices();
    voz = vs.find(v => /pt[-_]BR/i.test(v.lang) && /natural|enhanced|premium|google/i.test(v.name)) || vs.find(v => /pt[-_]BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)) || null;
  };
  if (sint) { escolhe(); sint.addEventListener && sint.addEventListener('voiceschanged', escolhe); }
  return {
    destrava() { try { if (sint) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; sint.speak(u); } } catch (e) {} },
    fala(txt, aoComecar, aoTerminar, arquivo, soLegenda) {
      let acabou = false;
      const fim = () => { if (!acabou) { acabou = true; aoTerminar(); } };
      if (soLegenda) { aoComecar(); setTimeout(fim, 1200 + txt.length * 60); return; }
      // narração gravada (audio/narracao/cenaN.mp3) tem prioridade sobre a voz do aparelho
      if (arquivo && !M().mudo) {
        const a = new Audio(arquivo); let ok = false;
        a.addEventListener('playing', () => { if (!ok) { ok = true; aoComecar(); } });
        a.addEventListener('ended', fim);
        a.addEventListener('error', () => { if (!ok) { ok = true; Narrador.fala(txt, aoComecar, aoTerminar); } });
        Narrador._audio = a;
        a.play().catch(() => { if (!ok) { ok = true; Narrador.fala(txt, aoComecar, aoTerminar); } });
        return;
      }
      const semVoz = () => { aoComecar(); setTimeout(fim, 900 + txt.length * 62); };
      if (!sint || M().mudo || !voz) return semVoz();
      try {
        sint.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.voice = voz; u.lang = voz.lang; u.rate = .92; u.pitch = .85; u.volume = 1;
        let comecou = false;
        u.onstart = () => { comecou = true; aoComecar(); };
        u.onend = fim; u.onerror = () => { if (!comecou) aoComecar(); fim(); };
        sint.speak(u);
        // se a voz não começar em 1,5 s, segue só com legenda
        setTimeout(() => { if (!comecou) { sint.cancel(); semVoz(); } }, 1500);
        setTimeout(fim, 2500 + txt.length * 110);
      } catch (e) { semVoz(); }
    },
    para() { try { sint && sint.cancel(); if (Narrador._audio) Narrador._audio.pause(); } catch (e) {} }
  };
})();
const M = () => window.PVMusica || { inicia() {}, cena() {}, para() {}, alternaMudo() { return true; }, mudo: true };
function botaoSom(pai) {
  const b = document.createElement('button'); b.className = 'som';
  const atualiza = () => { b.textContent = M().mudo ? '🔈' : '🔊'; b.setAttribute('aria-label', M().mudo ? 'Ligar som' : 'Desligar som'); };
  b.onclick = (e) => { e.stopPropagation(); M().alternaMudo(); atualiza(); }; atualiza(); pai.appendChild(b); return b;
}
function abertura(fim, pedirToque) {
  if (pedirToque) {
    const tq = document.createElement('div'); tq.id = 'abertura'; tq.classList.add('toque');
    tq.innerHTML = `<div class="tq"><div class="tq-tit">Estação Semente</div><div class="tq-sub">Use fones para a melhor experiência</div><button class="btn">Toque para começar</button></div>`;
    app.appendChild(tq);
    tq.querySelector('button').onclick = () => { Narrador.destrava(); tq.remove(); abertura(fim, false); };
    return;
  }
  const ov = document.createElement('div'); ov.id = 'abertura';
  ov.innerHTML = `<div class="kbs">${KB.map(k => `<div class="kb" data-k="${k}"><div class="kbi">${k.startsWith('q-') ? `<img src="img/abertura/${k}-bg.webp" alt=""><img class="gif" src="img/abertura/${kbArq(k)}" alt="">` : `<img src="img/abertura/${k}.webp" alt="">`}</div></div>`).join("")}</div><div class="c3d"></div><canvas class="c2d"></canvas><div class="dlg"><div class="cmd"><div class="cmd-rosto"><img src="img/rosto-neutra.webp" alt="Comandante"></div><div class="cmd-nome">Comandante</div></div><div class="leg"></div></div><button class="pular">Pular ›</button><button class="btn aceitar">Aceitar convite</button>`;
  app.appendChild(ov);
  botaoSom(ov);
  let ctl = null;
  // ilustrações pintadas: se carregarem, substituem a versão 3D
  const usaImgs = true;
  if (usaImgs) { ov.querySelector('.c3d').style.display = 'none'; ov.querySelector('canvas.c2d').style.display = 'none'; }
  else if (window.PV3D) { try { ctl = window.PV3D.criaAbertura(ov.querySelector('.c3d')); ov.querySelector('canvas.c2d').style.display = 'none'; } catch (e) { ctl = null; } }
  if (!ctl) ov.querySelector('.c3d').style.display = 'none';
  // animação única em vídeo: as legendas e a narração seguem o tempo do vídeo
  const VIDEO_LEG = [0, 8, 31, 47, 53.5, 61.8, 67.5, 74.3, 81.5, 92, 95.7, 102, 106.5, 112.6, 119, 125.6];
  const vid = document.createElement('video');
  Object.assign(vid, { src: 'video/abertura.mp4?v=11', muted: M().mudo, playsInline: true, autoplay: true, preload: 'auto' });
  vid.setAttribute('playsinline', ''); vid.className = 'ab-video'; vid.volume = .8;
  { const bs = ov.querySelector('.som'); if (bs) { const oc = bs.onclick; bs.onclick = (e) => { oc(e); vid.muted = M().mudo; }; } }
  ov.querySelector('.kbs').style.display = 'none'; ov.insertBefore(vid, ov.firstChild);
  vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
  vid.addEventListener('ended', () => setTimeout(terminarV, 1800));
  const kbs = [...ov.querySelectorAll('.kb')];
  const kbMostra = (k) => kbs.forEach(d => d.classList.toggle('on', d.dataset.k === k));
  const cv = ov.querySelector('canvas.c2d'), ctx = cv.getContext('2d'), leg = ov.querySelector('.leg');
  let W, H, dpr = Math.min(2, window.devicePixelRatio || 1);
  const ajusta = () => { W = ov.clientWidth; H = ov.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajusta(); window.addEventListener('resize', ajusta);
  // números aleatórios fixos (sem sorte: a cena é sempre igual)
  let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const estrelas = Array.from({ length: 140 }, () => [rnd(), rnd(), rnd() * 1.4 + .3]);
  const cinzas = Array.from({ length: 70 }, () => [rnd(), rnd(), rnd() * 2 + 1, rnd()]);
  const predios = Array.from({ length: 14 }, (_, i) => [i / 14, .18 + rnd() * .3, rnd()]);
  const conts = Array.from({ length: 7 }, () => [rnd() * 6.28, (rnd() - .5) * 1.4, .25 + rnd() * .35]);
  let cena = 0, t0 = performance.now(), vivo = true, falaFim = 0;
  const mostraLeg = () => {
    leg.classList.remove('on'); falaFim = 0;
    const i = cena;
    setTimeout(() => {
      if (!vivo || i !== cena) return;
      Narrador.fala(CENAS[i].t,
        () => { if (i === cena) { const tx = CENAS[i].t; let q = 0; leg.textContent = ''; clearInterval(leg._dg); leg._dg = setInterval(() => { if (i !== cena) { clearInterval(leg._dg); return; } leg.textContent = tx.slice(0, ++q); blip('cmd', tx[q - 1] || ''); if (q >= tx.length) clearInterval(leg._dg); }, 38); leg.classList.add('on'); ov.classList.add('falando'); const fi = ov.querySelector('.cmd-rosto img'); if (fi && CENAS[i].cara) fi.src = `img/rosto-${CENAS[i].cara}.webp`; } },
        () => { ov.classList.remove('falando'); if (i === cena) { falaFim = performance.now(); if (i < CENAS.length - 1) setTimeout(() => { if (i === cena) leg.classList.remove('on'); }, 700); } },
        `audio/narracao/cena${CENAS[i].aud}.mp3`, !AUD_GRAVADOS.includes(CENAS[i].aud));
    }, 500);
  };
  mostraLeg();
  const terminarV = () => terminar();
  const terminar = () => { if (!vivo) return; vivo = false; Narrador.para(); try { vid.pause(); } catch (e) {} M().inicia(); M().cena('calmo'); ov.style.transition = 'opacity .7s'; ov.style.opacity = 0; setTimeout(() => { if (ctl) ctl.dispose(); ov.remove(); fim(); }, 700); };
  ov.querySelector('.pular').onclick = terminar;
  ov.querySelector('.aceitar').onclick = terminar;
  const ceuEstrelado = (a) => { ctx.fillStyle = '#02050c'; ctx.fillRect(0, 0, W, H); for (const [x, y, r] of estrelas) { ctx.globalAlpha = a * (.4 + .6 * Math.abs(Math.sin(x * 50 + performance.now() / 900))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
  const terra = (cx, cy, R, quente, rot) => {
    const g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R);
    const mar = quente > .5 ? ['#3b6f8a', '#1c3a4f'] : ['#3aa0e0', '#0d3f73'];
    g.addColorStop(0, mar[0]); g.addColorStop(1, mar[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    for (const [lon, lat, s] of conts) {
      const x = Math.sin(lon + rot); if (Math.cos(lon + rot) < -.2) continue;
      const px = cx + x * R * .85, py = cy + lat * R * .7;
      const verde = quente > .5 ? `rgb(${150 + quente * 60},${120 - quente * 30},70)` : '#3f9a55';
      ctx.fillStyle = verde; ctx.beginPath(); ctx.ellipse(px, py, s * R * .55 * (1 - Math.abs(x) * .5), s * R * .4, lon, 0, 7); ctx.fill();
    }
    // nuvens e tempestades
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    const n = quente > .5 ? 4 : 2;
    for (let i = 0; i < n; i++) { const a = rot * 3 + i * 1.7; ctx.beginPath(); ctx.arc(cx + Math.cos(i * 2.3) * R * .45, cy + Math.sin(i * 1.9) * R * .45, R * (.08 + quente * .06), a, a + 4.2); ctx.stroke(); }
    if (quente > 0) { const h = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R); h.addColorStop(0, 'rgba(255,90,30,0)'); h.addColorStop(1, `rgba(255,90,30,${quente * .45})`); ctx.fillStyle = h; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    ctx.restore();
    const at = ctx.createRadialGradient(cx, cy, R * .95, cx, cy, R * 1.12);
    at.addColorStop(0, quente > .5 ? 'rgba(255,140,80,.5)' : 'rgba(120,190,255,.5)'); at.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, 7); ctx.fill();
  };
  function quadro(agora) {
    if (!vivo) return;
    if (vid) {
      let i = 0; VIDEO_LEG.forEach((t, k) => { if (vid.currentTime >= t) i = k; });
      if (i !== cena) { cena = i; mostraLeg(); }
      requestAnimationFrame(quadro); return;
    }
    const dur = Math.max(CENAS[cena].min, 1500 + CENAS[cena].t.length * 75);
    let u = (agora - t0) / dur;
    const pronta = falaFim && agora - falaFim > 900 && agora - t0 > CENAS[cena].min;
    if ((pronta || agora - t0 > Math.max(11000, CENAS[cena].min + 1500)) && cena < CENAS.length - 1) { cena++; t0 = agora; u = 0; mostraLeg(); M().cena(cena); if (cena === CENAS.length - 1) setTimeout(() => { ov.querySelector('.aceitar').style.display = 'block'; }, 2500); }
    const tt = agora / 1000;
    if (usaImgs) {
      const uu = Math.min(1, u), seq = KB_CENA[cena], n = seq.length, ix = Math.min(n - 1, Math.floor(uu * n)), k = seq[ix];
      kbMostra(k);
      const d = kbs.find(x => x.dataset.k === k), m = KB_MOV[k] || [1.05, 1.15, 0, 0];
      const lu = n > 1 ? Math.min(1, uu * n - ix) : (cena === CENAS.length - 1 ? Math.min(1, (agora - t0) / 9000) : uu);
      const sc = m[0] + (m[1] - m[0]) * lu, tx = m[2] * lu, ty = m[3] * lu;
      if (d) { d.firstChild.style.transformOrigin = m[4] || ''; d.firstChild.style.transform = `translate(${tx}%, ${ty}%) scale(${sc})`; }
      ov.querySelector('.cmd').style.opacity = cena === CENAS.length - 1 ? 0 : 1;
      requestAnimationFrame(quadro); return;
    }
    if (ctl) { ctl.quadro(cena, Math.min(1, u), tt); requestAnimationFrame(quadro); return; }
    const R = Math.min(W, H) * .3;
    if (cena === 0) { ceuEstrelado(1); terra(W / 2, H * .42, R * (1 + u * .08), 0, tt * .15); }
    else if (cena === 1) { ceuEstrelado(1); terra(W / 2, H * .42, R * 1.08, u, tt * .15); }
    else if (cena === 2) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a1a10'); g.addColorStop(.6, '#e0632a'); g.addColorStop(1, '#f2a65a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,220,150,.8)'; ctx.beginPath(); ctx.arc(W * .7, H * .38, R * .5 * (1 + Math.sin(tt * 2) * .02), 0, 7); ctx.fill();
      for (const [x, h, r] of predios) { ctx.fillStyle = '#2a0f0a'; const bw = W / 14 + 2; ctx.fillRect(x * W, H * (.78 - h), bw, H * h + 2); ctx.fillStyle = 'rgba(255,200,90,.6)'; if (r > .5) ctx.fillRect(x * W + bw * .3, H * (.8 - h), 3, 3); }
      ctx.fillStyle = '#1a0806'; ctx.fillRect(0, H * .78, W, H);
      for (const c of cinzas) { const y = (c[1] + tt * .05 * c[2]) % 1, x = c[0] + Math.sin(tt + c[3] * 6) * .02; ctx.fillStyle = 'rgba(60,40,35,.7)'; ctx.fillRect(x * W, y * H, c[2], c[2]); }
      ctx.fillStyle = `rgba(255,120,40,${.08 + .05 * Math.sin(tt * 3)})`; ctx.fillRect(0, 0, W, H);
    }
    else if (cena === 3) {
      ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, W, H);
      const anos = Math.max(7, Math.round(30 - u * 30));
      ctx.fillStyle = '#ff6b4a'; ctx.font = `700 ${Math.round(R * .9)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(anos, W / 2, H * .38);
      ctx.fillStyle = '#fff'; ctx.font = `500 ${Math.round(R * .16)}px system-ui`; ctx.fillText(anos === 7 ? 'anos para sair daqui' : 'anos...', W / 2, H * .38 + R * .62);
    }
    else if (cena === 4) {
      ceuEstrelado(1);
      ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 1.35, H * .62, 0, 7); const gt = ctx.createLinearGradient(0, H * .7, 0, H); gt.addColorStop(0, '#4f7f9a'); gt.addColorStop(1, '#203845'); ctx.fillStyle = gt; ctx.fill(); ctx.restore();
      // estação montando
      const sx = W / 2, sy = H * .32, k = Math.min(1, u * 1.4);
      ctx.strokeStyle = '#c7d0d4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sx, sy, R * .55, tt * .3, tt * .3 + 6.28 * k); ctx.stroke();
      ctx.fillStyle = '#e9eef0'; ctx.fillRect(sx - 10, sy - R * .55, 20, R * 1.1 * k);
      ctx.fillStyle = '#4c9be0'; if (k > .5) { ctx.fillRect(sx - R * .9, sy - 8, R * .3, 16); ctx.fillRect(sx + R * .6, sy - 8, R * .3, 16); }
      ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, 7); ctx.fill();
      // foguetes
      for (let i = 0; i < 3; i++) { const fu = (u * 1.3 + i * .33) % 1; const fx = W * (.3 + i * .2), fy = H * (.85 - fu * .5);
        ctx.strokeStyle = 'rgba(255,200,120,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 40); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(fx, fy - 10); ctx.lineTo(fx - 4, fy + 4); ctx.lineTo(fx + 4, fy + 4); ctx.fill(); }
    }
    else {
      ceuEstrelado(.6);
      const cw = Math.min(W * .8, 320), ch = cw * .62, x = (W - cw) / 2, y = H * .2;
      ctx.fillStyle = 'rgba(127,224,210,.12)'; ctx.strokeStyle = 'rgba(127,224,210,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 16); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(127,224,210,${.06 + .04 * Math.sin(tt * 3 + i)})`; ctx.fillRect(x, y + ((tt * 40 + i * ch / 6) % ch), cw, 2); }
      ctx.fillStyle = '#7fe0d2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 13px system-ui'; ctx.fillText('ESTAÇÃO SEMENTE', W / 2, y + 26);
      ctx.font = '600 18px system-ui'; ctx.fillStyle = '#fff'; ctx.fillText('Convite de formação', W / 2, y + ch * .45);
      ctx.font = '13px system-ui'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('Pesquisador(a) em treinamento', W / 2, y + ch * .65);
    }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

// ---------- carta de convocação e montagem do grupo ----------
const PROF = {
  pesq: { nome: 'Pesquisadores', um: 'Pesquisador(a)', ic: '🔬', txt: 'Fazem descobertas e cuidam do laboratório.', falta: 'Sem pesquisadores, as descobertas andam devagar.' },
  med: { nome: 'Médicos', um: 'Médico(a)', ic: '🩺', txt: 'Cuidam da saúde de todos.', falta: 'Sem médicos, doenças se espalham rápido.' },
  eng: { nome: 'Engenheiros', um: 'Engenheiro(a)', ic: '🔧', txt: 'Mantêm o reator e os módulos funcionando.', falta: 'Sem engenheiros, os módulos quebram.' },
  agr: { nome: 'Agricultores', um: 'Agricultor(a)', ic: '🌱', txt: 'Plantam a comida na estufa.', falta: 'Sem agricultores, falta comida.' }
};
const VAGAS = 12;
// posto de trabalho de cada profissão (o líder trabalha no seu; os outros ficam com os heróis)
const POSTO = {
  pesq: { mod: 'laboratorio', nome: 'laboratório', no: 'no laboratório', heroi: 'lia' },
  med: { mod: 'enfermaria', nome: 'enfermaria', no: 'na enfermaria', heroi: 'tome' },
  eng: { mod: 'oficina', nome: 'oficina', no: 'na oficina', heroi: 'jaci' },
  agr: { mod: 'estufa', nome: 'estufa', no: 'na estufa', heroi: 'damiao' }
};
const meuPosto = () => POSTO[J.profissao] || POSTO.pesq;
const MOD2K = { laboratorio: 'pesq', enfermaria: 'med', oficina: 'eng', estufa: 'agr' };
const descansaAte = k => { const t = (J.turnos || {})[k] ?? (k === (J.profissao || 'pesq') ? J.turnoT : 0); return (t || 0) + TURNO; };
const ehCientista = () => !J.profissao || J.profissao === 'pesq';
function carta(fim) {
  const ov = document.createElement('div'); ov.id = 'carta-conv'; ov.className = 'cv';
  ov.innerHTML = `<div class="cv-cmd"><img src="img/carta/comandante.webp" alt="Comandante"></div>
    <div class="cv-env"><img src="img/carta/envelope.webp" alt=""></div>
    <div class="cv-papel"><img src="img/carta/aberta.webp" alt=""><div class="cv-txt">
      <h3>PROJETO ESTAÇÃO SEMENTE</h3><small>Convocação oficial · 2087</small>
      <p>A humanidade enfrenta seu maior desafio. Precisamos de pessoas dispostas a preservar a vida, proteger nossa biodiversidade e construir um futuro além da Terra.</p>
      <p><b>Você foi selecionado para integrar essa missão.</b> Escolha as ${VAGAS} pessoas que vão com você para o seu novo distrito.</p>
      <p>Não posso prometer que será fácil. Mas posso garantir que sua participação fará a diferença.</p>
      <p class="cv-frase">O futuro começa com uma semente.</p>
      <p class="ass">Comandante da Estação Semente</p></div></div>
    <button class="cv-btn abrir"><img src="img/carta/btn-abrir.webp" alt="Abrir carta"></button>
    <button class="cv-btn aceitar"><img src="img/carta/btn-aceitar.webp" alt="Aceitar convite"></button>`;
  app.appendChild(ov); botaoSom(ov);
  requestAnimationFrame(() => ov.classList.add('e1'));
  ov.querySelector('.abrir').onclick = () => {
    ov.classList.add('e2');
    setTimeout(() => ov.classList.add('e3'), 900);
    setTimeout(() => ov.classList.add('e4'), 1900);
    try { somConquista(); } catch (e) {}
  };
  ov.querySelector('.aceitar').onclick = () => { ov.classList.add('sai'); setTimeout(() => { ov.remove(); montaGrupo(fim); }, 500); };
}
function montaGrupo(fim) {
  if (!J.grupo) J.grupo = { pesq: 3, med: 3, eng: 3, agr: 3 };
  const ov = document.createElement('div'); ov.id = 'grupo';
  app.appendChild(ov); botaoSom(ov);
  const total = () => Object.values(J.grupo).reduce((a, b) => a + b, 0);
  const desenha = () => {
    const t = total();
    ov.innerHTML = `<img class="g-foto" src="img/grupo.webp" alt="Sua equipe"><div class="g-tit">Quem vai com você?</div><div class="g-sub">Vagas usadas: <b>${t}/${VAGAS}</b></div>
    <div class="g-lista">${Object.entries(PROF).map(([k, p]) => `<div class="g-card${J.grupo[k] === 0 ? ' zero' : ''}">
      <div class="g-ic"><img src="img/sobrev/${k}1.webp" alt=""></div><div class="g-inf"><b>${p.nome}</b><span>${J.grupo[k] === 0 ? p.falta : p.txt}</span>
      <div class="g-gente">${'<i></i>'.repeat(J.grupo[k])}</div></div>
      <div class="g-pass"><button data-k="${k}" data-d="-1">−</button><em>${J.grupo[k]}</em><button data-k="${k}" data-d="1">+</button></div></div>`).join('')}</div>
    <button class="btn g-ok"${t === VAGAS ? '' : ' disabled'}>${t === VAGAS ? 'Partir para a estação' : `Faltam ${VAGAS - t} vagas`}</button>`;
    ov.querySelectorAll('.g-pass button').forEach(b => b.onclick = () => {
      const k = b.dataset.k, d = +b.dataset.d;
      if (d > 0 && total() >= VAGAS) return;
      J.grupo[k] = Math.max(0, J.grupo[k] + d); salvaJ(); desenha();
    });
    const ok = ov.querySelector('.g-ok');
    ok.onclick = () => { if (total() !== VAGAS) return; J.sobreviventes = VAGAS; salvaJ(); ov.style.transition = 'opacity .5s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 500); };
  };
  desenha();
}

// ---------- prólogo: a chegada (cenas pintadas + reator em gravidade zero) ----------
const PROLOGO = [
  ['prologo-1-embarque', 'Terra, 2087. Você e as 12 pessoas que escolheu embarcam na nave de resgate, levando só o essencial.'],
  ['prologo-2-estacao', 'Horas depois, ela aparece: a Estação Semente, girando em órbita, com seus espelhos abertos como pétalas.'],
  ['prologo-3-porto', 'No porto, no eixo da estação, quase não há gravidade. Lá está o biodomo do seu distrito: escuro, esperando por vocês.'],
  ['prologo-4-travessia', 'Com o reator ligado, o hidrogênio alimenta os propulsores. O domo atravessa o oco da estação, onde o mundo curva para cima.'],
  ['prologo-5-descida', 'Devagar, ele desce por um vale de luz até um terreno degradado. O peso volta aos poucos. Este é o seu distrito.']];
function cenasPrologo(ini, fimI, fim) {
  const ov = document.createElement('div'); ov.id = 'prologo';
  ov.style.cssText = 'position:absolute;inset:0;z-index:100;background:#000;overflow:hidden';
  ov.innerHTML = `<style>#prologo .pi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s ease,transform 9s linear;transform:scale(1.02)}#prologo .pi.on{opacity:1;transform:scale(1.12)}
    #prologo .pt{position:absolute;left:14px;right:14px;bottom:7%;background:rgba(5,12,20,.72);border:1px solid rgba(127,224,210,.35);border-radius:16px;padding:14px 16px 22px;color:#fff;font-size:16px;line-height:1.45;min-height:70px}
    #prologo .pt i{position:absolute;right:14px;bottom:6px;font-style:normal;opacity:.7;font-size:12px}
    #prologo .pp{position:absolute;top:14px;right:14px;z-index:2;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-size:13px}</style>
    <button class="pp">Pular ⏭</button><div class="pt"><span></span><i>toque para continuar ▼</i></div>`;
  app.appendChild(ov); botaoSom(ov);
  const txt = ov.querySelector('.pt span'); let i = ini - 1, tm = null, digitando = false, cur = null;
  const fecha = () => { clearInterval(tm); ov.style.transition = 'opacity .6s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); };
  const mostra = () => { i++; if (i > fimI) return fecha();
    const [img, t] = PROLOGO[i], im = document.createElement('img'); im.className = 'pi'; im.src = `img/prologo/${img}.webp`; im.alt = '';
    ov.insertBefore(im, ov.querySelector('.pp')); const ant = cur; cur = im; requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('on'))); if (ant) setTimeout(() => ant.remove(), 1200);
    let k = 0; txt.textContent = ''; digitando = true; clearInterval(tm);
    tm = setInterval(() => { txt.textContent = t.slice(0, ++k); blip('cmd', t[k - 1] || ''); if (k >= t.length) { clearInterval(tm); digitando = false; } }, 28); };
  ov.onclick = e => { if (e.target.classList.contains('pp')) return fecha(); if (digitando) { clearInterval(tm); txt.textContent = PROLOGO[i][1]; digitando = false; return; } mostra(); };
  mostra();
}
// minijogo: religar o reator do domo em gravidade zero (o domo ainda está acoplado no porto)
function reatorZeroG(fim) {
  const ov = document.createElement('div'); ov.id = 'zerog';
  ov.style.cssText = 'position:absolute;inset:0;z-index:100;background:#05070d;overflow:hidden;touch-action:none';
  ov.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <div class="zg-top" style="position:absolute;top:10px;left:58px;right:10px;background:rgba(5,12,20,.78);border:1px solid rgba(127,224,210,.35);border-radius:14px;padding:10px 12px;color:#fff;font-size:14px;line-height:1.4"></div>
    <button class="zg-pula" style="position:absolute;bottom:14px;right:14px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-size:13px">Pular ⏭</button>`;
  app.appendChild(ov); botaoSom(ov);
  const cv = ov.querySelector('canvas'), cx = cv.getContext('2d'), topo = ov.querySelector('.zg-top');
  const IM = {}; ['fundo-off', 'fundo-on', 'engenheiro-f-esticado', 'engenheiro-f-encolhido', 'engenheiro-m-esticado', 'engenheiro-m-encolhido', 'chave', 'parafuso', 'painel', 'agua-flutuante'].forEach(n => { IM[n] = new Image(); IM[n].src = `img/zerog/${n}.webp`; });
  const W = 1080, H = 1920, CORE = { x: 540, y: 800, r: 150 }, AREA = { x0: 110, x1: 970, y0: 330, y1: 1720 };
  let esc = 1, ox = 0, oy = 0; const ajusta = () => { const r = ov.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; esc = Math.max(r.width / W, r.height / H) * dpr; ox = (cv.width - W * esc) / 2; oy = (cv.height - H * esc) / 2; }; ajusta(); addEventListener('resize', ajusta);
  const engs = [{ k: 'engenheiro-f', x: 280, y: 1280, vx: 0, vy: 0, carga: 0, rot: -.2 }, { k: 'engenheiro-m', x: 800, y: 1220, vx: 0, vy: 0, carga: 0, rot: .25 }]; let sel = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pecas = [['chave', 170], ['parafuso', 130], ['painel', 255]].map(([k, t], i) => ({ k, t, x: [230, 850, 560][i], y: [520, 560, 1560][i], vx: rnd(-25, 25), vy: rnd(-25, 25), rot: rnd(0, 6), vr: rnd(-.6, .6), pego: false }));
  const bolhas = [0, 1, 2].map(i => ({ x: [180, 900, 300][i], y: [1050, 900, 1650][i], vx: rnd(-35, 35), vy: rnd(-35, 35), t: rnd(0, 6), vivo: true }));
  let entregues = 0, faisca = 0, aviso = '', avisoT = 0, ligado = false, fimT = 0, ult = performance.now(), parado = false;
  const msg = () => { topo.innerHTML = ligado ? '⚡ <b>Reator ligado!</b>' : `<b>Religar o reator em gravidade zero</b><br>Toque num engenheiro para escolher e depois onde ele deve se empurrar. Pegue as 3 peças flutuando (${entregues}/3 no reator) e afaste as bolhas de água dos circuitos.${aviso ? `<br><span style="color:#ffb27a">${aviso}</span>` : ''}`; }; msg();
  const paraW = p => { let bateu = false; if (p.x < AREA.x0) { p.x = AREA.x0; bateu = true; } if (p.x > AREA.x1) { p.x = AREA.x1; bateu = true; } if (p.y < AREA.y0) { p.y = AREA.y0; bateu = true; } if (p.y > AREA.y1) { p.y = AREA.y1; bateu = true; } return bateu; };
  const ponto = e => { const r = cv.getBoundingClientRect(), dpr = cv.width / r.width; return [((e.clientX - r.left) * dpr - ox) / esc, ((e.clientY - r.top) * dpr - oy) / esc]; };
  cv.addEventListener('pointerdown', e => { if (ligado) return; const [x, y] = ponto(e);
    const i = engs.findIndex(g => Math.hypot(g.x - x, g.y - y) < 130); if (i >= 0) { sel = i; blip('robo', 'a'); return; }
    const g = engs[sel]; if (Math.hypot(g.vx, g.vy) > 5) { aviso = 'No vácuo da gravidade zero não dá para mudar de direção no meio do caminho: espere chegar numa parede ou corrimão!'; avisoT = 3; msg(); return; }
    const dx = x - g.x, dy = y - g.y, L = Math.hypot(dx, dy) || 1; g.vx = dx / L * 260; g.vy = dy / L * 260; g.rot = Math.atan2(dy, dx) * .25; blip('robo', 'o'); });
  const desenha = (n, x, y, t, rot = 0, a = 1) => { const im = IM[n]; if (!im.complete) return; cx.save(); cx.globalAlpha = a; cx.translate(ox + x * esc, oy + y * esc); cx.rotate(rot); cx.drawImage(im, -t / 2 * esc, -t / 2 * esc, t * esc, t * esc); cx.restore(); };
  const passo = agora => { if (parado) return; const dt = Math.min(.05, (agora - ult) / 1000); ult = agora; const tt = agora / 1000;
    for (const g of engs) { g.x += g.vx * dt; g.y += g.vy * dt; if (paraW(g)) { g.vx = g.vy = 0; }
      for (const p of pecas) if (!p.pego && Math.hypot(p.x - g.x, p.y - g.y) < 120) { p.pego = true; g.carga++; blip('robo', 'i'); }
      for (const b of bolhas) if (b.vivo && Math.hypot(b.x - g.x, b.y - g.y) < 110) { b.vivo = false; b.t = tt + 6; aviso = 'Bolha capturada! Água solta perto dos circuitos é perigo.'; avisoT = 2.5; msg(); }
      if (g.carga && Math.hypot(CORE.x - g.x, CORE.y - g.y) < CORE.r + 60) { entregues += g.carga; g.carga = 0; somConquista(); aviso = ''; msg(); g.vx = g.vy = 0; } }
    for (const p of pecas) if (!p.pego) { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.x < AREA.x0 || p.x > AREA.x1) p.vx *= -1; if (p.y < AREA.y0 || p.y > AREA.y1) p.vy *= -1; paraW(p); }
    for (const b of bolhas) { if (!b.vivo) { if (tt > b.t) { b.vivo = true; b.x = Math.random() < .5 ? AREA.x0 + 20 : AREA.x1 - 20; b.y = rnd(AREA.y0 + 200, AREA.y1); } continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < AREA.x0 || b.x > AREA.x1) b.vx *= -1; if (b.y < AREA.y0 || b.y > AREA.y1) b.vy *= -1; paraW(b);
      if (!ligado && Math.hypot(b.x - CORE.x, b.y - CORE.y) < CORE.r) { faisca = .5; b.vx = (b.x - CORE.x) * .6; b.vy = (b.y - CORE.y) * .6; aviso = '⚡ Curto! A água encostou nos circuitos. Capture as bolhas com um engenheiro.'; avisoT = 3; msg(); } }
    if (avisoT > 0 && (avisoT -= dt) <= 0) { aviso = ''; msg(); }
    if (!ligado && entregues >= 3) { ligado = true; fimT = tt; somConquista(true); msg(); }
    cx.fillStyle = '#05070d'; cx.fillRect(0, 0, cv.width, cv.height);
    desenha(ligado ? 'fundo-on' : 'fundo-off', W / 2, H / 2, 0); { const im = IM[ligado ? 'fundo-on' : 'fundo-off']; if (im.complete) cx.drawImage(im, ox, oy, W * esc, H * esc); }
    if (ligado) { cx.save(); cx.globalAlpha = .25 + .15 * Math.sin(tt * 4); cx.fillStyle = '#7fe8ff'; cx.beginPath(); cx.arc(ox + CORE.x * esc, oy + (CORE.y - 40) * esc, 230 * esc, 0, 7); cx.fill(); cx.restore(); }
    if (faisca > 0) { faisca -= dt; cx.save(); cx.globalAlpha = Math.max(0, faisca) * 1.4; cx.strokeStyle = '#ffe36a'; cx.lineWidth = 6 * esc; for (let k = 0; k < 6; k++) { const a = Math.random() * 7; cx.beginPath(); cx.moveTo(ox + CORE.x * esc, oy + CORE.y * esc); cx.lineTo(ox + (CORE.x + Math.cos(a) * 200) * esc, oy + (CORE.y + Math.sin(a) * 200) * esc); cx.stroke(); } cx.restore(); }
    for (const p of pecas) if (!p.pego) desenha(p.k, p.x, p.y + 8 * Math.sin(tt * 1.5 + p.rot), p.t, p.rot);
    for (const b of bolhas) if (b.vivo) desenha('agua-flutuante', b.x, b.y + 10 * Math.sin(tt * 2 + b.x), 150, 0, .9);
    engs.forEach((g, i) => { const mov = Math.hypot(g.vx, g.vy) > 5; if (i === sel && !ligado) { cx.save(); cx.strokeStyle = 'rgba(127,224,210,.9)'; cx.lineWidth = 5 * esc; cx.setLineDash([12 * esc, 10 * esc]); cx.beginPath(); cx.arc(ox + g.x * esc, oy + g.y * esc, 120 * esc, 0, 7); cx.stroke(); cx.restore(); }
      desenha(`${g.k}-${mov ? 'esticado' : 'encolhido'}`, g.x, g.y + (mov ? 0 : 6 * Math.sin(tt * 1.3 + i)), 330, g.rot + (mov ? 0 : .08 * Math.sin(tt + i)));
      if (g.carga) { cx.save(); cx.fillStyle = '#ffd76a'; cx.font = `${44 * esc}px sans-serif`; cx.textAlign = 'center'; cx.fillText('🔧'.repeat(g.carga), ox + g.x * esc, oy + (g.y - 150) * esc); cx.restore(); } });
    if (ligado && tt - fimT > 1.6) { parado = true; return termina(true); }
    requestAnimationFrame(passo); };
  const termina = () => { parado = true; removeEventListener('resize', ajusta);
    dialogo('robo', 'Reator ligado! A energia dele faz a eletrólise da água: o oxigênio vai para o ar que a gente respira, e o hidrogênio vira combustível para os propulsores do domo. Agora podemos descer até o nosso lote!', () => { ov.style.transition = 'opacity .6s'; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); }); };
  ov.querySelector('.zg-pula').onclick = () => { if (!parado) { parado = true; termina(); } };
  requestAnimationFrame(passo);
}

// ---------- conversa ----------
const PERGUNTAS = [
  { q: 'Quando você chega num lugar novo, o que faz primeiro?', o: [['Observo tudo e anoto', 'nat'], ['Penso no que dá para resolver ali', 'apl'], ['Imagino como poderia mudar o lugar', 'int'], ['Monto um modelo na cabeça e faço previsões', 'comp']] },
  { q: 'Com a crise, o que é mais urgente?', o: [['Entender a vida antes de mexer em qualquer coisa', 'nat'], ['Criar tecnologia que salve pessoas agora', 'apl'], ['Transformar outro mundo num lar', 'int'], ['Prever o futuro antes de arriscar', 'comp']] },
  { q: 'No seu laboratório dos sonhos tem...', o: [['Uma janela para a natureza e cadernos de campo', 'nat'], ['Uma bancada cheia de protótipos', 'apl'], ['Uma estufa para criar ecossistemas', 'int'], ['Muitos computadores rodando simulações', 'comp']] }
];
const CORES = ['#2f8f83', '#3fb8a8', '#4c9be0', '#3557c9', '#7a5fe0', '#b05fd0', '#e05fa8', '#d0574d', '#e0703a', '#e0a93a', '#8bc34a', '#4b5a63'];
function conversa(fim) {
  const ov = document.createElement('div'); ov.id = 'conversa';
  ov.innerHTML = `<div class="palco"></div><div class="caixa"><div class="quem"></div><div class="fala"></div><div class="ops"></div></div>`;
  app.appendChild(ov);
  const palco = ov.querySelector('.palco'), quem = ov.querySelector('.quem'), fala = ov.querySelector('.fala'), ops = ov.querySelector('.ops');
  let r3 = null;
  if (false && window.PV3D) { try { const d = document.createElement('div'); d.className = 'r3d'; palco.appendChild(d); r3 = window.PV3D.criaRobo(d, J.cor); } catch (e) { r3 = null; palco.innerHTML = ''; } }
  const desenhaRobo = () => { if (r3) r3.setCor(J.cor); else if (J.modelo === 'capivara') palco.innerHTML = '<video src="img/faisca-capivara-oi.mp4" autoplay loop muted playsinline style="height:88%;max-width:86%;border-radius:24px;object-fit:cover;box-shadow:0 10px 30px rgba(0,0,0,.35)"></video>'; else palco.innerHTML = robo(J.cor); };
  desenhaRobo();
  botaoSom(ov);
  let digitando = null;
  const diz = (txt, depois) => {
    quem.textContent = J.nomeDado ? J.robo : 'Robô assistente';
    ops.innerHTML = ''; fala.textContent = ''; let i = 0;
    clearInterval(digitando);
    digitando = setInterval(() => { fala.textContent = txt.slice(0, ++i); blip('robo', txt[i - 1] || ''); if (i >= txt.length) { clearInterval(digitando); depois && depois(); } }, 22);
    fala.onclick = () => { if (i < txt.length) { i = txt.length - 1; } };
  };
  const botoes = (lista) => { ops.innerHTML = ''; lista.forEach(([rot, f]) => { const b = document.createElement('button'); b.textContent = rot; b.onclick = () => { if (r3) { r3.pula(); r3.expressao('feliz', 1.8); } f(); }; ops.appendChild(b); }); };
  const fimConversa = () => { M().para(2.5); ov.style.transition = 'opacity .5s'; ov.style.opacity = 0; setTimeout(() => { if (r3) r3.dispose(); ov.remove(); fim(); }, 500); };
  const passos = [
    () => (r3 && r3.expressao('pisca', 1.2), 0) || diz('Bem-vindo à Estação Semente! Sou o assistente do seu distrito. Onde você precisar tocar, minha patinha aponta.', () => botoes([['Vamos!', prox]])),
    () => diz('Antes de tudo: como você quer que eu apareça? Posso ser cachorro, capivara, arara ou gato, de várias cores!', () => { ops.innerHTML = escolheModelo() + '<button class="mm-ok">É assim!</button>'; ligaModelos(ops, desenhaRobo); ops.querySelector('.mm-ok').onclick = () => { if (r3) r3.pula(); prox(); }; }),
    () => diz('Este é o seu distrito: uma cidade-redoma. O vidro em camadas filtra a radiação, os espelhos trazem a luz do Sol e, lá fora, a terra degradada espera para virar floresta.', () => botoes([['Que lindo!', prox]])),
    () => diz('O Comando Central criou os distritos para dividir o cuidado com os resgatados. Agora você é a liderança daqui. Restam sete anos de resgates, e cada vaga que a gente preparar é uma vida a mais.', () => botoes([['Conta comigo', prox]])),
    () => diz('Mas primeiro: o reator do domo está desligado. Sem energia não tem ar, nem luz, nem nada. Vamos religar?', () => botoes([['Vamos religar!', () => { J.profissao = J.profissao || 'agr'; salvaJ(); hud(); fimConversa(); }]]))
  ];
  let n = 0; const prox = () => passos[++n] && passos[n](); passos[0]();
}

// ---------- vozinha (blips) ----------
let blipCtx = null, blipUlt = 0;
// fanfarra curta de conquista (obra pronta, nível novo, recompensa)
function somConquista(forte) {
  if (M().mudo) return;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (blipCtx.state === 'suspended') blipCtx.resume();
    const t0 = blipCtx.currentTime + .02, notas = forte ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [659.25, 783.99, 1046.5];
    notas.forEach((f, i) => {
      const t = t0 + i * .09, o = blipCtx.createOscillator(), o2 = blipCtx.createOscillator(), g = blipCtx.createGain();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + (i === notas.length - 1 ? .9 : .3));
      o.connect(g); o2.connect(g); g.connect(blipCtx.destination); o.start(t); o2.start(t); o.stop(t + 1); o2.stop(t + 1);
    });
  } catch (e) {}
}
function blip(quem, ch) {
  if (M().mudo || !ch.trim() || /[.,!?…]/.test(ch)) return;
  const agora = performance.now(); if (agora - blipUlt < 55) return; blipUlt = agora;
  try {
    blipCtx = blipCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (blipCtx.state === 'suspended') blipCtx.resume();
    const t = blipCtx.currentTime, o = blipCtx.createOscillator(), g = blipCtx.createGain();
    const robo_ = quem === 'robo', base = { cmd: 190, tome: 150, damiao: 170, jaci: 300, lia: 340 }[quem] || 620, varia = (ch.toLowerCase().charCodeAt(0) % 7) * (robo_ ? 40 : 10);
    o.type = robo_ ? 'square' : 'triangle'; o.frequency.setValueAtTime(base + varia, t);
    if (robo_) o.frequency.exponentialRampToValueAtTime((base + varia) * 1.25, t + .05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(robo_ ? .05 : .11, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .07);
    o.connect(g); g.connect(blipCtx.destination); o.start(t); o.stop(t + .08);
  } catch (e) {}
}
// patinha do robô para apontar onde tocar
function pataSVG() {
  return `<svg viewBox="0 0 60 70" width="54" height="63"><g stroke="#26363c" stroke-width="2.5">
  <rect x="18" y="38" width="24" height="30" rx="10" fill="${J.cor}"/>
  <ellipse cx="30" cy="30" rx="17" ry="15" fill="#e9eef0"/>
  <ellipse cx="13" cy="16" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="24" cy="8" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="36" cy="8" rx="6" ry="7" fill="#e9eef0"/><ellipse cx="47" cy="16" rx="6" ry="7" fill="#e9eef0"/></g>
  <ellipse cx="30" cy="31" rx="8" ry="6" fill="#ff8fb0"/><circle cx="13" cy="16" r="2.6" fill="#ff8fb0"/><circle cx="24" cy="8" r="2.6" fill="#ff8fb0"/><circle cx="36" cy="8" r="2.6" fill="#ff8fb0"/><circle cx="47" cy="16" r="2.6" fill="#ff8fb0"/></svg>`;
}

// carregar aos poucos: retratos dos heróis e da Comandante baixam quando o aparelho estiver livre
const ociosoPV = fn => setTimeout(() => (window.requestIdleCallback || (f => f()))(fn), 6000);
ociosoPV(() => { ['lia','tome','jaci','damiao','iara'].forEach(h => { new Image().src = `img/heroi-${h}.webp?v=2`; }); ['neutra','preocupada','brava','surpresa','determinada','orgulhosa','desconfiada'].forEach(e => { new Image().src = `img/rosto-${e}.webp`; new Image().src = `img/comandante-${e}.webp`; }); });
