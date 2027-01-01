// ---------- Arte e animação dos minijogos (kit do GPT em img/mj/) ----------
// Tiras horizontais de quadros: mjSpr cria o elemento, mjFrame mostra um quadro, mjAnima toca, mjEfeito solta um efeito na tela.
const MJ = 'img/mj/';
function mjFrame(el, n, i) { el.style.backgroundSize = `${n * 100}% 100%`; el.style.backgroundPosition = n > 1 ? `${i / (n - 1) * 100}% 0` : '0 0'; el.quadro = i; }
function mjSpr(src, n, cls = '') { const d = document.createElement('div'); d.className = 'mj-spr ' + cls; d.style.backgroundImage = `url(${MJ}${src})`; mjFrame(d, n, 0); d.n = n; return d; }
const mjSprH = (src, n, cls = '', i = 0) => `<div class="mj-spr ${cls}" style="background-image:url(${MJ}${src});background-size:${n * 100}% 100%;background-position:${n > 1 ? i / (n - 1) * 100 : 0}% 0"></div>`;
function mjAnima(el, n, ms, loop, fim) { let i = 0; clearInterval(el.tmA); el.tmA = setInterval(() => { if (!document.body.contains(el)) return clearInterval(el.tmA); i++; if (i >= n) { if (loop) i = 0; else { clearInterval(el.tmA); fim && fim(); return; } } mjFrame(el, n, i); }, ms); }
const MJ_FX = { acerto: ['acerto-brilho.webp', 8, 55, 170], erro: ['erro-suave.webp', 6, 60, 130], faisca: ['faisca-reparo.webp', 5, 55, 120], poeira: ['poeira.webp', 5, 70, 140], aux: ['aux-vitoria.webp', 8, 60, 260] };
function mjEfeito(alvo, tipo) {
  const D = MJ_FX[tipo]; if (!D || !alvo) return; const r = alvo.getBoundingClientRect(), e = mjSpr(D[0], D[1], 'mj-fx');
  e.style.width = e.style.height = D[3] + 'px'; e.style.left = (r.left + r.width / 2 - D[3] / 2) + 'px'; e.style.top = (r.top + r.height / 2 - D[3] / 2) + 'px';
  document.body.appendChild(e); mjAnima(e, D[1], D[2], false, () => e.remove());
}
// cena 16:9 no topo do minijogo, com camada opcional por cima (animação, objeto)
const mjCena = (img, extra = '') => `<div class="nm-cena"><img src="${MJ}${img}" alt="">${extra}</div>`;
// botão "segure para…" com a barra do kit: --p vai de 0% a 100%
const mjSegura = txt => `<button class="nm-seg mj-barra"><i></i><span>${txt}</span></button>`;
function mjLigaSegura(seg, ms, passo, fim) {
  let tm = null, t0 = 0; const solta = () => { clearInterval(tm); tm = null; seg.style.setProperty('--p', '0%'); passo && passo(0); };
  seg.onpointerdown = e => { e.preventDefault(); t0 = Date.now(); clearInterval(tm); tm = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / ms); seg.style.setProperty('--p', k * 100 + '%'); passo && passo(k); if (k >= 1) { clearInterval(tm); tm = null; fim(); } }, 40); };
  seg.onpointerup = seg.onpointerleave = seg.onpointercancel = () => { if (tm) solta(); };
}
// respostas de quiz com o botão do kit (normal / certo / errado)
function mjMarcaResp(bts, certoI, escolhido) { bts.forEach((x, i) => { x.disabled = true; if (i === certoI) x.classList.add('certo'); else if (x === escolhido) x.classList.add('errado'); }); mjEfeito(escolhido, +escolhido.dataset.i === certoI ? 'acerto' : 'erro'); }
