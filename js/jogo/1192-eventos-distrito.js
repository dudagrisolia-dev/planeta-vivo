// ---------- Eventos do distrito (início turbilhão, rodada 2) ----------
// Pequenos acontecimentos presos a um lugar do mapa: vazamento na irrigação, muda murchando, organismo desconhecido,
// sinal da Terra (com a torre de comunicação) e sugestões da Faísca (ela aponta uma ação útil que está pronta).
// Usam os balões do GPT (img/npc-mis). Consequência leve: o vazamento esquecido custa um pouco de comida.
const EV_IC = t => `img/npc-mis/${{ vazamento: 'vazamento', muda: 'muda_murcha', organismo: 'organismo', sinal: 'sinal_terra', faisca: 'faisca' }[t]}.webp`;
const EV_MUDA = [
  ['As folhas estão amareladas e a terra está seca e rachada.', 0, ['Regar com calma', 'Podar os galhos', 'Colocar na sombra'], 'Folha amarela com solo seco é falta de água. Regar devagar deixa a terra absorver.'],
  ['Tem um pó branco nas folhas, como farinha.', 1, ['Regar mais', 'Tirar as folhas doentes', 'Adubar bastante'], 'Pó branco costuma ser oídio, um fungo. Tirar as folhas doentes e deixar o ar circular ajuda a planta.'],
  ['A terra está encharcada e as raízes escurecendo.', 2, ['Regar de novo', 'Colocar mais adubo', 'Abrir drenagem'], 'Água demais sufoca as raízes. Drenar deixa o ar voltar para o solo.']];
const evAtivos = {};   // id -> { tipo, fim, dados }
let evSeq = 0, evProx = Date.now() + 40e3, evFaiscaT = Date.now() - 120e3;
function evAlvo(tipo) {
  const A = agroEst(), zs = 'ABCD'.split('').filter(k => A[k] > 0), jd = Object.keys(jardins ? jardins() : {});
  if (tipo === 'vazamento') return zs.length ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : jd.length ? 'jardim:' + jd[0] : (J.mods || []).includes('estufa') ? 'bld:estufa' : null;
  if (tipo === 'muda') return jd.length ? 'jardim:' + jd[Math.floor(Math.random() * jd.length)] : zs.length ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : null;
  if (tipo === 'organismo') return zs.length && Math.random() < .6 ? 'agro:' + zs[Math.floor(Math.random() * zs.length)] : 'rua';
  if (tipo === 'sinal') return (J.mods || []).includes('comunicacao') ? 'bld:comunicacao' : null;
  if (tipo === 'faisca') return 'faisca';
}
// a Faísca só aparece quando tem algo útil pronto para fazer
function evSugestao() {
  for (const id of ['estufa', 'oficina', 'laboratorio', 'reator']) { if (typeof PROD !== 'undefined' && PROD[id] && prodTem(id) >= Math.max(4, PROD[id].por[Math.min(7, nv(id))])) return [`A produção ${id === 'estufa' ? 'da estufa' : id === 'oficina' ? 'da oficina' : id === 'reator' ? 'do reator' : 'do laboratório'} está cheia: ${prodTem(id)} prontos!`, 'Recolher', () => coletaProd(id)]; }
  if ((J.mods || []).includes('laboratorio') && typeof pqEst === 'function' && !pqEst().em && nv('laboratorio') >= 1) return ['O laboratório está parado. Bora começar uma pesquisa?', 'Abrir pesquisa', () => painelPesquisa()];
  return null;
}
function evNovo(tipo) {
  if (!setorCtl || !setorCtl.evMis) return;
  const ok = ['vazamento', 'muda', 'organismo', 'sinal'].filter(t => !Object.values(evAtivos).some(a => a.tipo === t) && evAlvo(t) && (t !== 'sinal' || Date.now() - (J.evSinalT || 0) > 2 * 3600e3));
  tipo = tipo || ok[Math.floor(Math.random() * ok.length)]; if (!tipo) return; const alvo = evAlvo(tipo); if (!alvo) return;
  const id = 'e' + (++evSeq), dados = tipo === 'muda' ? EV_MUDA[Math.floor(Math.random() * EV_MUDA.length)] : tipo === 'faisca' ? evSugestao() : null; if (tipo === 'faisca' && !dados) return;
  Promise.resolve(setorCtl.evMis(id, EV_IC(tipo), alvo)).then(r => { if (r !== false) evAtivos[id] = { tipo, fim: Date.now() + (tipo === 'vazamento' ? 4 : 8) * 60e3, dados }; });
}
setInterval(() => { try {
  if (!document.getElementById('setor') || !setorCtl || J.fase !== 'fim1' || document.querySelector('#revela,.rv-cap')) return;
  // vazamento esquecido: consequência leve, e o balão some
  for (const [id, a] of Object.entries(evAtivos)) if (Date.now() > a.fim) { delete evAtivos[id]; try { setorCtl.npcMisFim(id); } catch (e) { }
    if (a.tipo === 'vazamento') { J.nec = J.nec || {}; J.nec.comida = Math.max(0, (J.nec.comida || 70) - 3); salvaJ(); faixa('💧 A irrigação vazou por muito tempo: a estufa perdeu água (−3 comida)', 0); } }
  const at = Object.values(evAtivos);
  if (!at.some(a => a.tipo === 'faisca') && Date.now() - evFaiscaT > 180e3 && Math.random() < .25 && evSugestao()) { evFaiscaT = Date.now(); evNovo('faisca'); }   // no máximo uma sugestão a cada 3 min
  if (Date.now() < evProx || at.filter(a => a.tipo !== 'faisca').length >= 2) return;
  const novato = Date.now() - (J.criado || (J.resg && J.resg.t0) || 0) < 30 * 60e3;
  evProx = Date.now() + (novato ? 45e3 + Math.random() * 30e3 : 90e3 + Math.random() * 90e3); evNovo();
} catch (e) { } }, 5000);

function evToque(id) {
  const A = evAtivos[id]; if (!A) return;
  if (A.tipo === 'faisca') { const [, , faz] = A.dados; delete evAtivos[id]; Promise.resolve(setorCtl.npcMisFim(id)).then(() => { try { faz(); } catch (e) { } }); return; }
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  const TIT = { vazamento: 'Vazamento na irrigação', muda: 'Muda murchando', organismo: 'Organismo desconhecido', sinal: 'Sinal da Terra' }[A.tipo];
  const R = { vazamento: { madeira: 3, cred: 6 }, muda: { polen: 4 }, organismo: { cred: 10, cristais: 1 }, sinal: { cristais: 3 } }[A.tipo];
  let corpo = '';
  if (A.tipo === 'vazamento') corpo = `<p class="nm-fala">Um cano da irrigação rachou e a água está escapando. Feche o registro antes que a estufa fique sem água!</p><div class="nm-tap"><button class="nm-alvo ev-valv">🔧</button><small>Gire o registro: toque 3 vezes</small></div>`;
  else if (A.tipo === 'muda') corpo = `<p class="nm-fala">${A.dados[0]} O que fazer?</p><div class="nm-ops">${A.dados[2].map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div>`;
  else if (A.tipo === 'organismo') corpo = `<p class="nm-fala">Tem algo diferente crescendo aqui: uma mancha verde-azulada no solo úmido. Vale coletar uma amostra para o laboratório analisar.</p><button class="nm-bt nm-seg">Segure para coletar</button>`;
  else corpo = `<p class="nm-fala">A torre captou um chiado da Terra… "${(typeof PISTAS !== 'undefined' ? PISTAS[Math.floor(Math.random() * PISTAS.length)] : 'Alguém ainda está lá embaixo.')}"</p><button class="nm-bt nm-ok">Registrar o sinal</button>`;
  ov.innerHTML = `<div class="nm-cx"><div class="nm-top"><span class="nm-ic"><img src="${EV_IC(A.tipo)}" alt=""></span><b>${TIT}</b><button class="pr-x nm-x">✕</button></div>${corpo}<div class="nm-r">Prêmio: ${Object.entries(R).map(([k, v]) => `<img src="${rvIcSrc(k)}" alt="">${v}`).join(' ')}</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const fecha = () => ov.remove(); ov.querySelector('.nm-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const conclui = (extra, msg) => { fecha(); delete evAtivos[id]; if (A.tipo === 'sinal') J.evSinalT = Date.now(); if (A.tipo === 'organismo') conta('amostrasMapa');
    const r = Object.assign({}, R, extra || {}); Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim(id) : null).then(p => premioEm(r, p)); conta('eventos'); try { somConquista(); } catch (e) { } if (msg) setTimeout(() => falaF(msg), 500); };
  const v = ov.querySelector('.ev-valv'); if (v) { let n = 0; v.onclick = () => { n++; v.style.transform = `rotate(${n * 120}deg)`; try { somClique(); } catch (e) { } if (n >= 3) conclui(null, 'Registro fechado! A água da estação circula num circuito fechado: cada gota conta. 💧'); }; }
  const ok = ov.querySelector('.nm-ok'); if (ok) ok.onclick = () => conclui(null, 'Sinal registrado. Quando tivermos pilotos de foguete, vamos atrás dessas pessoas. 📡');
  const seg = ov.querySelector('.nm-seg'); if (seg) { let tm = null, t0 = 0; const solta = () => { clearInterval(tm); tm = null; seg.style.setProperty('--p', '0%'); };
    seg.onpointerdown = e => { e.preventDefault(); t0 = Date.now(); tm = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / 1200); seg.style.setProperty('--p', k * 100 + '%'); if (k >= 1) { solta(); conclui(null, 'Amostra guardada! Pode ser uma colônia de cianobactérias, ou algo novo. 🔬'); } }, 40); };
    seg.onpointerup = seg.onpointerleave = seg.onpointercancel = () => { if (tm) solta(); }; }
  ov.querySelectorAll('.nm-ops button').forEach(b => b.onclick = () => { const certo = +b.dataset.i === A.dados[1];
    ov.querySelectorAll('.nm-ops button').forEach((x, i) => { x.disabled = true; if (i === A.dados[1]) x.classList.add('certo'); else if (x === b) x.classList.add('errado'); });
    const p = document.createElement('p'); p.className = 'nm-info'; p.textContent = (certo ? 'Isso! ' : 'Quase! ') + A.dados[3]; b.closest('.nm-cx').insertBefore(p, ov.querySelector('.nm-r'));
    const bt = document.createElement('button'); bt.className = 'nm-bt'; bt.textContent = 'Cuidar da muda'; bt.onclick = () => conclui(certo ? { polen: 2 } : null, 'A muda vai se recuperar! 🌱'); b.closest('.nm-cx').insertBefore(bt, ov.querySelector('.nm-r')); });
}
function premioEm(r, p) {   // entrega um prêmio pequeno com os ícones voando de um ponto da tela
  const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; J.mochila = J.mochila || {};
  if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const q of ['metal', 'madeira']) if (r[q]) J.mochila[q] = (J.mochila[q] || 0) + r[q];
  salvaJ(); hud(); let j = 0; for (const q in r) { const qq = q; setTimeout(() => voaRec(qq, r[qq], p ? { x: p.x + (j % 2 ? 26 : -26), y: p.y } : null), 110 * j++); } rvDepois(antes);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { ev: t => evNovo(t), evT: () => Object.keys(evAtivos)[0] && evToque(Object.keys(evAtivos)[0]) }); }, 0);
