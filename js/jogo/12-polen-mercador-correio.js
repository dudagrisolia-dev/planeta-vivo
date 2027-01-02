// ---------- Pólen Estelar, Mercador do Porto, Correio e barra de missão (navegação estilo WOS) ----------
const MERC_JANELA = 8 * 3600e3;
const MERC_POOL = [
  { id: 'a5', ic: '⏩', nome: '3× acelerador 5 min', preco: 60, ef: () => { J.mochila.acel5 = (J.mochila.acel5 || 0) + 3; } },
  { id: 'a15', ic: '⏩', nome: '2× acelerador 15 min', preco: 90, ef: () => { J.mochila.acel15 = (J.mochila.acel15 || 0) + 2; } },
  { id: 'a60', ic: '⏩', nome: 'Acelerador 1 hora', preco: 120, ef: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 1; } },
  { id: 'a8h', ic: '⏩', nome: 'Acelerador 8 horas', preco: 640, ef: () => { J.mochila.acel60 = (J.mochila.acel60 || 0) + 8; } },
  { id: 'met', ic: '<img class="ic" src="img/ic/metal.webp" alt="">', nome: '15 de metal', preco: 80, ef: () => { J.mochila.metal = (J.mochila.metal || 0) + 15; } },
  { id: 'mad', ic: '<img class="ic" src="img/ic/madeira.webp" alt="">', nome: '15 de madeira', preco: 80, ef: () => { J.mochila.madeira = (J.mochila.madeira || 0) + 15; } },
  { id: 'rep', ic: '<img class="ic" src="img/ic/caixaferr.webp" alt="">', nome: '2 kits de reparo', preco: 100, ef: () => { J.mochila.reparo = (J.mochila.reparo || 0) + 2; } },
  { id: 'comb', ic: '<img class="ic" src="img/ic/combustivel.webp" alt="">', nome: '3 de combustível de drone', preco: 70, ef: () => { const E = expl(); E.comb = (E.comb || 0) + 3; } },
  { id: 'pista', ic: '<img class="ic" src="img/ic/pista.webp" alt="">', nome: '3 pistas de um herói', preco: 150, ef: () => { const hs = ['lia', 'tome', 'jaci', 'damiao', 'iara']; ganhaPista(hs[Math.floor(Math.random() * hs.length)], 3); } },
  { id: 'cred', ic: '<img class="ic" src="img/ic/moeda.webp" alt="">', nome: '100 créditos', preco: 75, ef: () => { J.cred += 100; } },
  { id: 'muda', ic: '<img class="ic" src="img/ic/semente.webp" alt="">', nome: 'Caixa de mudas nativas', preco: 110, ef: () => { J.mochila.metal = (J.mochila.metal || 0) + 4; J.mochila.madeira = (J.mochila.madeira || 0) + 10; } }
];
function sorteia(seed) { let x = (seed * 48271) % 2147483647 || 7; for (let k = 0; k < 5; k++) x = x * 16807 % 2147483647; return () => (x = x * 16807 % 2147483647) / 2147483647; }
function merc() {
  const jan = Math.floor(Date.now() / MERC_JANELA);
  if (!J.merc || J.merc.jan !== jan) J.merc = { jan, giro: 0, itens: null };
  if (!J.merc.itens) {
    const r = sorteia(jan * 31 + J.merc.giro * 977 + 13), pool = MERC_POOL.slice(), out = [];
    while (out.length < 9) { const it = pool.length ? pool.splice(Math.floor(r() * pool.length), 1)[0] : MERC_POOL[Math.floor(r() * MERC_POOL.length)];
      const d = [0, 0, 0, 0, 0, 10, 0, 20, 0, 50][(jan * 7 + out.length * 3 + J.merc.giro * 5) % 10]; out.push({ id: it.id, d, ok: false }); }
    J.merc.itens = out; salvaJ();
  }
  return J.merc;
}
function mercador() {
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'merc';
  document.getElementById('setor').appendChild(ov);
  let tm = null;
  const pinta = () => {
    const M = merc(), resta = (M.jan + 1) * MERC_JANELA - Date.now(), custo = 10 * (M.giro + 1);
    ov.innerHTML = `<div class="ph-tit">⚓ Mercador do Porto</div>
      <div class="mc-top"><span class="mc-s">${POLEN}<b>${J.polen || 0}</b></span><span class="mc-s">${CRISTAL}<b>${J.cristais || 0}</b></span></div>
      <p class="ph-txt">Cargueiros que atracam no porto trazem itens raros, pagos com <b>pólen estelar</b>. A carga muda a cada 8 horas.</p>
      <div class="mc-rel"><span>🔄 Nova carga em <b class="mc-t">${fmtResta(resta)}</b></span><button class="btn mc-gira">Trocar agora · ${CRISTAL} ${custo}</button></div>
      <div class="mc-g">${M.itens.map((x, i) => { const it = MERC_POOL.find(p => p.id === x.id), pr = Math.round(it.preco * (1 - x.d / 100));
        return `<div class="mc-i${x.ok ? ' ok' : ''}">${x.d ? `<em>-${x.d}%</em>` : ''}<i>${it.ic}</i><b>${it.nome}</b><small>${x.ok ? 'Esgotado' : 'Restante: 1'}</small><button data-i="${i}" ${x.ok ? 'disabled' : ''}>${POLEN} ${pr}</button></div>`; }).join('')}</div>
      <button class="btn claro">Fechar</button>`;
    ov.querySelector('.btn.claro').onclick = () => { clearInterval(tm); ov.remove(); };
    ov.querySelector('.mc-gira').onclick = () => { if ((J.cristais || 0) < custo) { aviso('Faltam cristais para trocar a carga agora.'); return; } J.cristais -= custo; M.giro++; M.itens = null; salvaJ(); somConquista(); pinta(); necessidades(); };
    ov.querySelectorAll('.mc-i button').forEach(b => b.onclick = () => {
      const x = M.itens[+b.dataset.i], it = MERC_POOL.find(p => p.id === x.id), pr = Math.round(it.preco * (1 - x.d / 100));
      if ((J.polen || 0) < pr) { b.textContent = 'Falta pólen'; setTimeout(pinta, 1200); return; }
      J.mochila = J.mochila || {}; J.polen -= pr; it.ef(); x.ok = true; conta('merc'); salvaJ(); hud(); somConquista(); pinta(); necessidades();
    });
  };
  pinta(); tm = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tm); const M = merc(); const t = ov.querySelector('.mc-t'); if (!M.itens || !t) return pinta(); t.textContent = fmtResta((M.jan + 1) * MERC_JANELA - Date.now()); }, 1000);
}
const txtSimples = r => Object.entries(r).map(([k, v]) => `+${v} ${({ cred: 'créditos', cristais: 'cristais', polen: 'pólen estelar', metal: 'metal', madeira: 'madeira', reparo: 'kits de reparo', acel5: '⏩5min', acel15: '⏩15min', acel60: '⏩1h' })[k] || k}`).join(', ');
function correio(aba, tit, txt, premio) {
  J.correio = J.correio || [];
  J.correio.unshift({ id: Date.now() + Math.random(), aba, tit, txt, premio: premio || null, t: Date.now(), lido: false, pego: false });
  J.correio = J.correio.slice(0, 60); pontoCorreio();
}
function pontoCorreio() { const b = document.querySelector('#setor .s-cor'); if (b) b.classList.toggle('tem', (J.correio || []).some(m => !m.lido || (m.premio && !m.pego))); }
function painelCorreio(aba = 'sistema') {
  if (!J.correioOk) { J.correioOk = true; correio('sistema', 'Boas-vindas da Comandante', 'Líder, o distrito agora é seu. Aqui chegam os avisos do Comando Central e os relatórios do distrito. Para começar, um pouco de pólen estelar para o Mercador do Porto.', { polen: 30, cristais: 5 }); salvaJ(); }
  document.querySelectorAll('#painel-herois').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'painel-herois'; ov.className = 'ev cor';
  document.getElementById('setor').appendChild(ov);
  const data = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const pinta = () => {
    const L = (J.correio || []).filter(m => m.aba === aba), nao = a => (J.correio || []).some(m => m.aba === a && (!m.lido || (m.premio && !m.pego)));
    ov.innerHTML = `<div class="ph-tit">✉️ Correio</div>
      <div class="ev-abas cor-abas">${[['sistema', 'Sistema'], ['relatorios', 'Relatórios'], ['alianca', 'Aliança']].map(([k, n]) => `<button data-a="${k}" class="${aba === k ? 'on' : ''}${nao(k) ? ' dot' : ''}">${n}</button>`).join('')}</div>
      <div class="cor-l">${aba === 'alianca' ? (J.alianca ? '<p class="ph-txt">Nenhuma mensagem da aliança ainda.</p>' : '<p class="ph-txt">🔒 Entre ou crie uma aliança (Reator 7).</p>') : L.length ? L.map(m => `<div class="cor-i${m.lido ? ' lido' : ''}" data-id="${m.id}"><i>${m.aba === 'sistema' ? '<img src="img/comandante-neutra.webp" alt="">' : '<img src="img/ic/antena.webp" alt="">'}</i><div><b>${m.tit}</b><span>${m.txt}</span><small>${data(m.t)}</small></div>${m.premio ? `<button ${m.pego ? 'disabled' : ''}>${m.pego ? '✓' : '🎁'}</button>` : ''}${!m.lido ? '<u></u>' : ''}</div>`).join('') : '<p class="ph-txt">Nenhuma mensagem por aqui.</p>'}</div>
      <div class="cor-pe"><button class="btn claro cor-del">🗑️ Excluir lidas</button><button class="btn cor-tudo">📬 Ler e resgatar tudo</button></div>
      <button class="btn claro cor-x">Fechar</button>`;
    ov.querySelectorAll('.cor-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelectorAll('.cor-i').forEach(el => el.onclick = e => { const m = J.correio.find(x => String(x.id) === el.dataset.id); m.lido = true;
      if (m.premio && !m.pego) { m.pego = true; daPremio(m.premio); aviso('🎁 ' + txtSimples(m.premio)); } el.classList.toggle('aberto'); salvaJ(); pontoCorreio(); if (!el.classList.contains('aberto')) pinta(); necessidades(); });
    ov.querySelector('.cor-tudo').onclick = () => { const tot = {}; (J.correio || []).filter(m => m.aba === aba).forEach(m => { m.lido = true; if (m.premio && !m.pego) { m.pego = true; for (const k in m.premio) tot[k] = (tot[k] || 0) + m.premio[k]; } });
      if (Object.keys(tot).length) { daPremio(tot); aviso('🎁 ' + txtSimples(tot)); } salvaJ(); pontoCorreio(); pinta(); necessidades(); };
    ov.querySelector('.cor-del').onclick = () => { J.correio = (J.correio || []).filter(m => m.aba !== aba || !m.lido || (m.premio && !m.pego)); salvaJ(); pinta(); };
    ov.querySelector('.cor-x').onclick = () => { ov.remove(); pontoCorreio(); };
  };
  pinta();
}
function premioConta() {   // presente por conectar a conta (uma vez)
  const N = window.PVNuvem; if (!N || !N.conta || J.contaPremio) return;
  if (!N.conta().anonima) { J.contaPremio = true; correio('sistema', 'Conta conectada! 🎉', 'Agora o seu distrito está salvo com o seu e-mail e você pode jogar em qualquer aparelho. Um presente da Comandante por isso!', { polen: 50, cristais: 20 }); salvaJ(); pontoCorreio(); aviso('🎁 Conta conectada! Seu presente está no Correio.'); }
}
// ---------- atualizar o jogo (quem joga pelo ícone da tela de início não tem botão de recarregar) ----------
const VERSAO = (document.querySelector('script[src*="treino.js"]') || {}).src || '';
async function temVersaoNova() { try { const h = await (await fetch('play.html?t=' + Date.now(), { cache: 'no-store' })).text(); const m = h.match(/js\/treino\.js\?v=\d+/); return m && !VERSAO.includes(m[0]); } catch (e) { return false; } }
function avisaVersao() { temVersaoNova().then(n => { if (!n || document.querySelector('.s-nova')) return; const b = document.createElement('button'); b.className = 's-nova'; b.innerHTML = '✨ Versão nova do jogo! Toque para atualizar'; b.onclick = () => location.reload(); (document.getElementById('setor') || app).appendChild(b); }); }
setInterval(avisaVersao, 5 * 60e3); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') avisaVersao(); });
const mercLib = () => J.mercVisto || (J.cap && J.cap.i >= 1) || (J.nivel || 1) >= 3;   // o Mercador abre no capítulo 3
function liberaMercador() {
  const st = document.getElementById('setor'); if (!st || st.querySelector('.s-mer') || !mercLib()) return;
  const b = document.createElement('button'); b.className = 's-ev s-mer nova'; b.innerHTML = '<img src="img/ic/polen.webp" alt=""><span>Mercador</span>'; b.onclick = () => { b.classList.remove('nova'); mercador(); };
  st.appendChild(b); if (!J.mercVisto) { J.mercVisto = true; salvaJ(); faixa('⚓ Novo: Mercador do Porto!', 0); }
}
function laterais(ov) {
  const mk = (cls, ic, nome, fn) => { const b = document.createElement('button'); b.className = 's-ev ' + cls; b.innerHTML = `<img src="${ic}" alt=""><span>${nome}</span>`; b.onclick = fn; ov.appendChild(b); return b; };
  if (mercLib()) mk('s-mer', 'img/ic/polen.webp', 'Mercador', mercador); premioConta(); setTimeout(premioConta, 4000); avisaVersao();
  mk('s-cor', 'img/ic/antena.webp', 'Correio', () => painelCorreio());
  const bm = document.createElement('button'); bm.className = 's-mis'; ov.appendChild(bm);
  if (!J.correioOk) pontoCorreio(), setTimeout(() => { const b = ov.querySelector('.s-cor'); if (b) b.classList.add('tem'); }, 100);
}
function barraMissao() {
  liberaMercador(); liberaCaixa(); if (J.cap && J.cap.i >= 2 && !J.iaraVem) chegadaIara();
  const b = document.querySelector('#setor .s-mis'); if (!b) return;
  if (capAtivo()) { const C = cap(), K = CAPS[C.i], pr = K.m.findIndex((m, i) => !C.pegos.includes(i) && m.v() >= m.meta), tudo = C.pegos.length === K.m.length;
    b.style.display = '';
    if (pr >= 0 || tudo) { b.className = 's-mis pronto'; b.innerHTML = `<i>📜</i><span><small>Cap. ${C.i + 2} · ${K.tit}</small>${tudo ? 'Capítulo completo! Pegue o prêmio' : '✓ ' + K.m[pr].t}</span>`; b.onclick = painelCap; return; }
    const k = K.m.findIndex((m, i) => !C.pegos.includes(i)), m = K.m[k], v = Math.min(m.v(), m.meta);
    b.className = 's-mis'; b.innerHTML = `<i>📜</i><span><small>Cap. ${C.i + 2} · ${K.tit}</small>${m.t}${m.meta > 1 ? ` (${v}/${m.meta})` : ''}</span>`; b.onclick = e => e.target.closest('i') ? painelCap() : m.ir(); return; }
  const nov = J.novato || [], D = diario();
  if (temPremio()) { b.innerHTML = '<i>🎁</i><span>Prêmio pronto! Toque para pegar</span>'; b.className = 's-mis pronto'; b.onclick = () => painelEventos(); return; }
  let i = NOVATO.findIndex((m, k) => !nov.includes(k) && m.v() < m.meta), m = NOVATO[i], txt, ir;
  if (m) { txt = `${m.t} (${Math.min(m.v(), m.meta)}/${m.meta})`; ir = m.ir; }
  else { const d = DIARIAS.find(x => !D.pegos.includes(x.k) && (D[x.k] || 0) < x.meta); if (d) { txt = `${d.t} (${D[d.k] || 0}/${d.meta})`; ir = d.k; } }
  if (!txt) { b.style.display = 'none'; return; }
  b.style.display = ''; b.className = 's-mis'; b.innerHTML = `<i>📜</i><span>${txt}</span>`; b.onclick = () => IR[ir] && IR[ir]();
}

})();
