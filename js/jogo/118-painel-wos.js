// ---------- Painel de prédio no estilo WOS (modelo: Alojamento) ----------
// Pouco texto e muito visual: arte grande do prédio, "agora → próximo nível", requisitos com ✓/✗ e um botão só.
const PW_ON = new Set(['alojamento']);
const PW_ART = (id, n) => `planta/v3/px/b/${id === 'alojamento' || id === 'refeitorio' ? (n >= 3 ? `${id}-n3pint` : `${id}-v27${prospAtual() >= 60 ? '' : 'i'}`) : `${id}-n${Math.min(3, Math.max(1, n))}pint`}.webp`;
function prospAtual() { try { return prosp(); } catch (e) { return 0; } }
function pwStats(id, n) {   // [ícone, rótulo, valor] por nível
  if (id === 'alojamento') return [['🛏️', 'Beliches', nBeliches(n)], ['👥', 'Vagas', 2 * nBeliches(n)]];
  return efeito(id, n).split(' · ').map(t => ['✨', '', t]);
}
function painelW(id, entrar, aba) {
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio'; ov.className = 'pw';
  const n = nv(id), prox = n + 1, c = prox <= 7 ? custoObra(prox) : null, M = J.mochila || {};
  const chefe = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
  const obra = (J.obras || []).find(o => o.id === id), temMob = id === 'alojamento' && (J.mods || []).includes('alojamento');
  aba = aba || 'sobe';
  // requisitos: [ícone html, rótulo, tem, precisa, ok, ação]
  const req = [];
  if (c) {
    if (id !== 'reator') req.push(['<img src="img/ic/reator.webp" alt="">', `Reator Nv. ${prox}`, '', '', nv('reator') >= prox, 'reator']);
    else req.push(['<img src="img/ic/xp.webp" alt="">', `Comandante Nv. ${prox}`, '', '', nivelJog() >= prox, '']);
    if (id === 'alojamento' && prox === 3) req.push(['🛏️', 'Mobília completa', '', '', mobPronta(), 'mob']);
    if (!obra && obrasPred().length >= obrasMax()) req.push(['👷', 'Equipe de obra livre', '', '', false, '']);
    req.push(['<img src="img/ic/metal.webp" alt="">', 'Metal', M.metal || 0, c.metal, (M.metal || 0) >= c.metal, 'loja']);
    req.push(['<img src="img/ic/madeira.webp" alt="">', 'Madeira', M.madeira || 0, c.madeira, (M.madeira || 0) >= c.madeira, 'loja']);
    req.push(['<img src="img/ic/moeda.webp" alt="">', 'Créditos', J.cred || 0, c.cred, (J.cred || 0) >= c.cred, 'loja']);
  }
  const pode = c && req.every(r => r[4]), k2 = (v) => Number(v).toLocaleString('pt-BR');
  const tempo = c ? (c.min < 1 ? Math.round(c.min * 60) + 's' : c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h') : '';
  const stA = pwStats(id, n), stB = c ? pwStats(id, prox) : null;
  const acoes = [
    temMob ? ['dentro', '👀', 'Interior'] : null,
    entrar ? ['ent', id === 'hangar' ? '🛩️' : MOD2K[id] ? ((J.turnoAt || {})[MOD2K[id]] ? '👷' : descansaAte(MOD2K[id]) > Date.now() ? '😴' : '🛠️') : '🚪', MOD2K[id] ? 'Turno' : 'Entrar'] : null,
    chefe ? ['fala', `<img src="img/heroi-${chefe}.webp?v=2" alt="">`, HEROIS[chefe].nome.split(' ')[0]] : null].filter(Boolean);
  const m = temMob ? mob() : null;
  ov.innerHTML = `<div class="pw-cx">
    <div class="pw-top"><b>${NOMEP[id]}</b><button class="pr-x pw-x" aria-label="Fechar">✕</button></div>
    <div class="pw-palco"><div class="pw-luz"></div><img class="pw-art" src="${PW_ART(id, n)}" alt="" onerror="this.style.visibility='hidden'">
      <div class="pw-nv"><small>Nv.</small>${n}</div>
      <div class="pw-acoes">${acoes.map(([k, ic, t]) => `<button class="pw-ac pw-${k}"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>
    ${temMob ? `<div class="pw-abas"><button data-a="sobe" class="${aba === 'sobe' ? 'on' : ''}">⬆️ Melhorar</button><button data-a="mob" class="${aba === 'mob' ? 'on' : ''}">🛏️ Mobília${mobPronta() ? '' : ' <em></em>'}</button></div>` : ''}
    <div class="pw-corpo">${aba === 'mob' && temMob ? `
      <div class="pw-bonus"><span>😴 Descanso nos turnos</span><b>+${descanso()}%</b></div>
      <div class="pw-grade">${MOBILIA.map(([k, nome, ic, rq], i) => { const e = m[k] || 0, max = rq ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred, bel = k.startsWith('beliche');
        return `<div class="pw-it ${e >= max ? 'ok' : ''}"><div class="pw-itf">${bel ? `<img src="img/beliche/b${Math.min(5, (beliches()[i] || 1))}.webp?v=2" alt="">` : `<i>${ic}</i>`}${e >= max ? '<s>✓</s>' : ''}</div>
          <span>${bel ? 'Beliche ' + k.slice(-1) : nome.split(' ')[0]}</span><u>${'★'.repeat(e)}${'☆'.repeat(max - e)}</u>
          ${cm ? `<button class="pr-mb ${tem ? '' : 'sem'}" data-k="${k}" ${tem ? '' : 'disabled'}><img src="img/ic/madeira.webp" alt="">${cm.madeira}${cm.metal ? ` <img src="img/ic/metal.webp" alt="">${cm.metal}` : ''}</button>` : ''}</div>`; }).join('')}</div>` : `
      ${c ? `<div class="pw-stats">${stA.map((s, i) => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b>${stB ? `<i>➜</i><b class="nx">${stB[i][2]}</b>` : ''}</div>`).join('')}</div>
      ${obra ? '' : `<div class="pw-req">${req.map(r => `<div class="pw-r ${r[4] ? 'ok' : 'no'}"><span class="pw-ri">${r[0]}</span><span class="pw-rt">${r[1]}</span>${r[3] !== '' ? `<span class="pw-rv"><b>${k2(r[2])}</b>/${k2(r[3])}</span>` : '<span class="pw-rv"></span>'}${r[4] ? '<s>✓</s>' : r[5] ? `<button class="pw-ir" data-ir="${r[5]}">Ir</button>` : '<s class="x">✕</s>'}</div>`).join('')}</div>`}`
        : `<div class="pw-max">🏆 Nível máximo</div><div class="pw-stats">${stA.map(s => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b></div>`).join('')}</div>`}`}
    </div>
    ${aba === 'mob' && temMob ? '' : obra ? `<div class="pw-pe"><div class="pw-bar"><i style="width:${Math.max(3, 100 - (obra.fim - Date.now()) / ((custoObra(obra.para).min || 1) * 600))}%"></i><span>🔨 <b class="pr-t">${fmt(obra.fim - Date.now())}</b></span></div><button class="pw-bt ouro pr-acel">⏩ Acelerar</button></div>`
      : c ? `<div class="pw-pe"><button class="pw-bt verde pr-sobe" ${pode ? '' : 'disabled'}>Melhorar<small>⏱ ${tempo}</small></button></div>` : ''}
  </div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove(), q = s => ov.querySelector(s);
  q('.pw-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  ov.querySelectorAll('.pw-abas button').forEach(b => b.onclick = () => painelW(id, entrar, b.dataset.a));
  const sb = q('.pr-sobe'); if (sb && pode) sb.onclick = () => {
    J.mochila.metal -= c.metal; J.mochila.madeira -= c.madeira; J.cred -= c.cred;
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras(); somConquista();
    if ((J.herois || []).includes('jaci')) dialogo('jaci', `Deixa comigo! ${NOMEP[id]} nível ${prox} saindo do forno.`); else aviso(`🔨 ${NOMEP[id]} → nível ${prox}`);
  };
  const ac = q('.pr-acel'); if (ac) ac.onclick = () => { fecha(); acelerar(obra, `${NOMEP[id]} nível ${obra.para}`); };
  ov.querySelectorAll('.pw-ir').forEach(b => b.onclick = () => { const a = b.dataset.ir;
    if (a === 'mob') painelW(id, entrar, 'mob'); else if (a === 'reator') { fecha(); painelPredio('reator'); } else { fecha(); lojaCristais(); } });
  const dn = q('.pw-dentro'); if (dn) dn.onclick = () => { fecha(); if (setorCtl && setorCtl.zoomEm) setorCtl.zoomEm(id, 1.7); else alojamentoDentro(); };
  const en = q('.pw-ent'); if (en) en.onclick = () => { fecha(); entrar(); };
  const fl = q('.pw-fala'); if (fl) fl.onclick = () => { fecha(); dialogo(chefe, HEROIS[chefe].fala); };
  ov.querySelectorAll('.pr-mb').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, mm = mob(), e = (mm[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; mm[k] = e; salvaJ(); hud(); somConquista();
    if (setorCtl && setorCtl.aloj) setorCtl.aloj(mob()); const nome = MOBILIA.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome}` : `✨ ${nome}: ${MOB_UP[k.startsWith('beliche') ? 'beliche' : k] || 'melhorado'}`);
    if (mobPronta() && e === 2) dialogo('robo', 'O alojamento ficou aconchegante! Já dá para subir para o nível 3.'); painelW(id, entrar, 'mob'); }; });
}
{ const velho = painelPredio; painelPredio = function (id, entrar) { return PW_ON.has(id) ? painelW(id, entrar) : velho(id, entrar); }; }
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.painel = (id, a) => painelW(id, null, a); }, 0);
