// ---------- Painel de prédio no estilo WOS (modelo: Alojamento) ----------
// Pouco texto e muito visual: arte grande do prédio, "agora → próximo nível", requisitos com ✓/✗ e um botão só.
const PW_ON = { has: () => true };
// mobília por prédio: lista, estado, pronta?, frases de melhoria, aviso ao mapa, ícone da aba
function pwMob(id) {
  if (id === 'alojamento') return { L: MOBILIA, m: mob, ok: mobPronta, up: MOB_UP, mapa: () => setorCtl && setorCtl.aloj && setorCtl.aloj(mob()), ic: '🛏️', bonus: ['😴 Descanso nos turnos', `+${descanso()}%`], fim: ['robo', 'O alojamento ficou aconchegante! Já dá para subir para o nível 3.'] };
  if (id === 'refeitorio') return { L: MOB_REF, m: mobRef, ok: mobRefPronta, up: MOB_UP_REF, mapa: () => setorCtl && setorCtl.mob && setorCtl.mob('refeitorio', mobRef()), ic: '🍽️', bonus: ['🍽️ Mobília montada', `${MOB_REF.filter(([k]) => (mobRef()[k] || 0) > 0).length}/${MOB_REF.length}`], fim: ['bento', 'Agora sim, isso é um refeitório de verdade! Dá pra crescer e servir mais gente.'] };
  return null;
}
const PW_ARTE_E = { alojamento: 'alojamento', estufa: 'estufa', oficina: 'oficina', enfermaria: 'enfermaria', laboratorio: 'laboratorio', refeitorio: 'refeitorio', comunicacao: 'central-comunicacao', escuta: 'sala-escuta', hangar: 'hangar', reator: 'reator' };
const PW_ART = (id, n) => { if (PW_ARTE_E[id]) return `planta/v31/e/hd/${PW_ARTE_E[id]}-e${n >= 10 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : 1}.webp`;   // artes E1–E4 do GPT, recortadas no prédio
  const k = n >= 5 ? 3 : n >= 3 ? 2 : 1, B = 'planta/v3/px/b/';
  if (id === 'alojamento' || id === 'refeitorio') return B + (k > 1 ? `${id}-n${k}pint` : `${id}-v27${prospAtual() >= 60 ? '' : 'i'}`) + '.webp';
  if (id === 'reator') return B + `reator/n${k}.webp`; if (id === 'hangar') return B + 'hangar-pint.webp'; if (id === 'escola') return B + 'escola-v31.webp';
  return B + `${id}-n${k}pint.webp`; };
function prospAtual() { try { return prosp(); } catch (e) { return 0; } }
function pwStats(id, n) {   // [ícone, rótulo, valor] por nível
  if (id === 'alojamento') return [['🛏️', 'Beliches', nBeliches(n)], ['👥', 'Vagas', 2 * nBeliches(n)]];
  const tu = ['📋', 'Turno', '+' + (15 + 5 * n)];
  const T = { reator: [['🫁', 'Oxigênio/h', '+' + (2 + n)], ['🏗️', 'Prédios até', 'Nv. ' + n], ['👷', 'Obras juntas', n >= 3 ? 2 : 1]],
    estufa: [['🌱', 'Comida/h', '+' + (2 + n)], tu], enfermaria: [['❤️', 'Saúde/h', '+' + String(1 + .5 * n).replace('.', ',')], tu], laboratorio: [tu],
    oficina: [['⚙️', 'Obras mais rápidas', 10 * (n - 1) + '%'], tu], comunicacao: [['📡', 'Sinais extras/dia', '+' + Math.min(5, n - 1)]],
    refeitorio: [['🍲', 'Economia de comida', 10 + 5 * (n - 1) + '%']], escuta: [['💬', 'Acolhimento', n >= 3 ? 'Café' : 'Individual']],
    hangar: [['🛸', 'Drones', 2 + Math.floor((n - 1) / 2)], ['⛽', 'Tanque', 6 + n - 1]] };
  return T[id] || efeito(id, n).split(' · ').map(t => ['✨', '', t]);
}
function painelW(id, entrar, aba) {
  let ov = document.getElementById('predio'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'predio'; ov.className = 'pw';
  const n = nv(id), prox = n + 1, c = prox <= NV_MAX ? custoObra(prox) : null, M = J.mochila || {};
  const chefe = Object.keys(HEROIS).find(k => HEROIS[k].mod === id && (J.herois || []).includes(k));
  const obra = (J.obras || []).find(o => o.id === id), MB = pwMob(id), temMob = !!MB && (J.mods || []).includes(id) && n <= 2;
  aba = aba || 'sobe';
  // requisitos: [ícone html, rótulo, tem, precisa, ok, ação]
  const req = [];
  if (c) {
    if (id !== 'reator') req.push(['<img src="img/ic/reator.webp" alt="">', `Reator Nv. ${prox}`, '', '', nv('reator') >= prox, 'reator']);
    else req.push(['<img src="img/ic/xp.webp" alt="">', `Comandante Nv. ${prox}`, '', '', nivelJog() >= prox, '']);
    if (MB && prox === 3) req.push([MB.ic, 'Mobília completa', '', '', MB.ok(), 'mob']);
    if (!obra && obrasPred().length >= obrasMax()) req.push(['👷', 'Equipe de obra livre', '', '', false, '']);
    if (c.kit) req.push(['<img src="img/ic/caixaferr.webp" alt="">', 'Kits de obra', kits(), c.kit, kits() >= c.kit, 'obter:kit']);
    req.push(['<img src="img/ic/metal.webp" alt="">', 'Metal', M.metal || 0, c.metal, (M.metal || 0) >= c.metal, 'obter:metal']);
    req.push(['<img src="img/ic/madeira.webp" alt="">', 'Madeira', M.madeira || 0, c.madeira, (M.madeira || 0) >= c.madeira, 'obter:madeira']);
    req.push(['<img src="img/ic/moeda.webp" alt="">', 'Créditos', J.cred || 0, c.cred, (J.cred || 0) >= c.cred, 'obter:cred']);
  }
  const pode = c && req.every(r => r[4]), k2 = (v) => Number(v).toLocaleString('pt-BR');
  const tempo = c ? (c.min < 1 ? Math.round(c.min * 60) + 's' : c.min < 60 ? Math.round(c.min) + ' min' : (c.min / 60).toFixed(1).replace('.0', '').replace('.', ',') + ' h') : '';
  const stA = pwStats(id, n), stB = c ? pwStats(id, prox) : null;
  const acoes = [
    MB && (J.mods || []).includes(id) ? ['dentro', '👀', 'Interior'] : null,
    entrar ? ['ent', id === 'hangar' ? '🛩️' : MOD2K[id] ? ((J.turnoAt || {})[MOD2K[id]] ? '👷' : descansaAte(MOD2K[id]) > Date.now() ? '😴' : '🛠️') : '🚪', MOD2K[id] ? 'Turno' : 'Entrar'] : null,
    id === 'oficina' && (J.mods || []).includes(id) ? ['kits', '<img src="img/ic/caixaferr.webp" alt="">', 'Kits'] : null,
    id === 'laboratorio' && (J.mods || []).includes(id) ? ['pesq', '<img src="img/pq/ic/ecologia-mudas-fortes.webp" alt="">', 'Pesquisa'] : null,
    chefe ? ['fala', `<img src="img/heroi-${chefe}.webp?v=2" alt="">`, HEROIS[chefe].nome.replace(/^(Seu|Dona|Dra?\.?) /, '').split(' ')[0]] : null].filter(Boolean);
  const m = temMob ? MB.m() : null;
  ov.innerHTML = `<div class="pw-cx">
    <div class="pw-top"><b>${NOMEP[id]}</b><button class="pr-x pw-x" aria-label="Fechar">✕</button></div>
    <div class="pw-palco"><div class="pw-luz"></div><img class="pw-art" src="${PW_ART(id, n)}" alt="" onerror="this.style.visibility='hidden'">
      <div class="pw-nv"><small>Nv.</small>${n}</div>
      <div class="pw-acoes">${acoes.map(([k, ic, t]) => `<button class="pw-ac pw-${k}"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>
    ${temMob ? `<div class="pw-abas"><button data-a="sobe" class="${aba === 'sobe' ? 'on' : ''}">⬆️ Melhorar</button><button data-a="mob" class="${aba === 'mob' ? 'on' : ''}">${MB.ic} Mobília${MB.ok() ? '' : ' <em></em>'}</button></div>` : ''}
    <div class="pw-corpo">${aba === 'mob' && temMob ? `
      <div class="pw-bonus"><span>${MB.bonus[0]}</span><b>${MB.bonus[1]}</b></div>
      <div class="pw-grade">${MB.L.map(([k, nome, ic, rq], i) => { const e = m[k] || 0, max = rq ? 2 : 1, cm = e < max ? custoMob(k, e + 1) : null, tem = cm && (M.madeira || 0) >= cm.madeira && (M.metal || 0) >= cm.metal && J.cred >= cm.cred, bel = k.startsWith('beliche');
        return `<div class="pw-it ${e >= max ? 'ok' : ''}"><div class="pw-itf">${bel ? `<img src="img/beliche/b${Math.min(5, (beliches()[i] || 1))}.webp?v=2" alt="">` : `<i>${ic}</i>`}${e >= max ? '<img class="pw-selo2" src="img/mg/selo-ok.webp" alt="">' : ''}</div>
          <span>${bel ? 'Beliche ' + k.slice(-1) : k.startsWith('mesa') ? 'Mesa ' + k.slice(-1) : nome.split(' ')[0]}</span><u>${'<img src="img/mg/estrela-melhoria-cheia.webp" alt="★">'.repeat(e)}${'<img src="img/mg/estrela-melhoria-vazia.webp" alt="☆">'.repeat(max - e)}</u>
          ${cm ? `<button class="pr-mb ${tem ? '' : 'sem'}" data-k="${k}" ${tem ? '' : 'disabled'}><img src="img/ic/madeira.webp" alt="">${cm.madeira}${cm.metal ? ` <img src="img/ic/metal.webp" alt="">${cm.metal}` : ''}</button>` : ''}</div>`; }).join('')}</div>` : `
      ${c ? `<div class="pw-stats">${stA.map((s, i) => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b>${stB ? `<i>➜</i><b class="nx">${stB[i][2]}</b>` : ''}</div>`).join('')}</div>
      ${obra ? '' : `<div class="pw-req">${req.map(r => `<div class="pw-r ${r[4] ? 'ok' : 'no'}"><span class="pw-ri">${r[0]}</span><span class="pw-rt">${r[1]}</span>${r[3] !== '' ? `<span class="pw-rv"><b>${k2(r[2])}</b>/${k2(r[3])}</span>` : '<span class="pw-rv"></span>'}${r[4] ? '<img class="pw-selo" src="img/mg/selo-ok.webp" alt="ok">' : r[5] ? `<button class="pw-ir" data-ir="${r[5]}">Ir</button>` : '<img class="pw-selo" src="img/mg/selo-falta.webp" alt="falta">'}</div>`).join('')}</div>`}`
        : `<div class="pw-max">🏆 Nível máximo</div><div class="pw-stats">${stA.map(s => `<div class="pw-st"><span>${s[0]} ${s[1]}</span><b>${s[2]}</b></div>`).join('')}</div>`}`}
    </div>
    ${aba === 'mob' && temMob ? '' : obra ? `<div class="pw-pe"><div class="pw-bar">${(() => { const pc = Math.max(3, Math.min(100, 100 - (obra.fim - Date.now()) / ((custoObra(obra.para).min || 1) * 600))); return `<i style="width:${pc}%;background-size:${10000 / pc}% 100%"></i>`; })()}<span>🔨 <b class="pr-t">${fmt(obra.fim - Date.now())}</b></span></div><button class="pw-bt ouro pr-acel">⏩ Acelerar</button></div>`
      : c ? `<div class="pw-pe"><button class="pw-bt verde pr-sobe" ${pode ? '' : 'disabled'}>Melhorar<small>⏱ ${tempo}</small></button></div>` : ''}
  </div>`;
  if (obra) ov.dataset.obra = obra.fim;
  document.getElementById('setor').appendChild(ov);
  const fecha = () => ov.remove(), q = s => ov.querySelector(s);
  q('.pw-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  ov.querySelectorAll('.pw-abas button').forEach(b => b.onclick = () => painelW(id, entrar, b.dataset.a));
  const sb = q('.pr-sobe'); if (sb && pode) sb.onclick = () => {
    J.mochila.metal -= c.metal; J.mochila.madeira -= c.madeira; J.cred -= c.cred; if (c.kit) gastaKits(c.kit);
    J.obras = J.obras || []; J.obras.push({ id, para: prox, fim: Date.now() + c.min * 60000 }); salvaJ(); hud(); fecha(); verificaObras(); somConquista();
    if ((J.herois || []).includes('jaci')) dialogo('jaci', `Deixa comigo! ${NOMEP[id]} nível ${prox} saindo do forno.`); else aviso(`🔨 ${NOMEP[id]} → nível ${prox}`);
  };
  const ac = q('.pr-acel'); if (ac) ac.onclick = () => { fecha(); acelerar(obra, `${NOMEP[id]} nível ${obra.para}`); };
  ov.querySelectorAll('.pw-ir').forEach(b => b.onclick = () => { const a = b.dataset.ir;
    if (a === 'mob') painelW(id, entrar, 'mob'); else if (a === 'reator') { fecha(); painelPredio('reator'); } else { fecha(); const rr = a.split(':')[1] || 'metal'; if (rr === 'kit') faltaKits(c.kit); else painelObter(rr); } });
  const dn = q('.pw-dentro'); if (dn) dn.onclick = () => { fecha(); if (setorCtl && setorCtl.zoomEm) setorCtl.zoomEm(id, 1.7); else if (id === 'alojamento') alojamentoDentro(); };
  const en = q('.pw-ent'); if (en) en.onclick = () => { fecha(); entrar(); };
  const pqb = q('.pw-pesq'); if (pqb) pqb.onclick = () => { fecha(); painelPesquisa(); };
  const kfb = q('.pw-kits'); if (kfb) kfb.onclick = () => { fecha(); painelKits(); };
  const fl = q('.pw-fala'); if (fl) fl.onclick = () => { fecha(); dialogo(chefe, HEROIS[chefe].fala); };
  ov.querySelectorAll('.pr-mb').forEach(b => { if (!b.disabled) b.onclick = () => { const k = b.dataset.k, mm = MB.m(), e = (mm[k] || 0) + 1, cm = custoMob(k, e);
    J.mochila.madeira = (J.mochila.madeira || 0) - cm.madeira; J.mochila.metal = (J.mochila.metal || 0) - cm.metal; J.cred -= cm.cred; mm[k] = e; salvaJ(); hud(); somConquista();
    MB.mapa(); const nome = MB.L.find(x => x[0] === k)[1];
    aviso(e === 1 ? `🛠️ ${nome}` : `✨ ${nome}: ${MB.up[k.startsWith('beliche') ? 'beliche' : k.startsWith('mesa') ? 'mesa' : k] || 'melhorado'}`);
    if (MB.ok() && e === 2 && (MB.fim[0] === 'robo' || (J.herois || []).includes(MB.fim[0]))) dialogo(MB.fim[0], MB.fim[1]); painelW(id, entrar, 'mob'); }; });
}
{ const velho = painelPredio; painelPredio = function (id, entrar) { return PW_ON.has(id) ? painelW(id, entrar) : velho(id, entrar); }; }
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.painel = (id, a) => painelW(id, null, a); }, 0);

// ---- "Ir" de um recurso que falta: mostra onde conseguir jogando (a loja só aparece quando já estiver liberada)
function painelObter(rec) {
  const NOME = { metal: 'metal', madeira: 'madeira', cred: 'créditos' }[rec], IC = { metal: 'metal', madeira: 'madeira', cred: 'moeda' }[rec], tem = id => (J.mods || []).includes(id);
  const P = { metal: ['oficina', 'reator'], madeira: ['estufa'], cred: ['laboratorio'] }[rec].filter(tem);
  const ops = [];
  P.forEach(id => ops.push([`Recolher a produção: ${NOMEP[id]}`, prodTem(id) ? `${prodTem(id)} prontos para recolher` : 'Produz sozinho; volte daqui a pouco', () => { if (prodTem(id)) coletaProd(id); else setorCtl && setorCtl.focar && setorCtl.focar(id); }]));
  ops.push(['Fazer um turno de trabalho', `A equipe traz ${rec === 'cred' ? MOEDA + ' 15' : '+3 ' + NOME}`, () => IR.turnos()]);
  if (rec !== 'cred' && (J.correio || []).some(m => m.premio && !m.lido)) ops.unshift(['Abrir o correio', 'Tem presente esperando por você', () => abreCorreio && abreCorreio()]);
  ops.push(['Cumprir missões', 'Capítulo e eventos dão recursos', () => painelEventos()]);
  if (MENU_LIB.loja[0]()) ops.push(['Loja', 'Trocar por cristais', () => lojaCristais()]);
  document.querySelectorAll('.ob-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh ob-ov';
  ov.innerHTML = `<div class="ob-cx"><div class="ob-top"><img src="img/ic/${IC}.webp" alt=""><b>Como conseguir ${NOME}</b><button class="pr-x ob-x">✕</button></div>${ops.map((o, i) => `<button class="ob-op" data-i="${i}"><span><b>${o[0]}</b><small>${o[1]}</small></span><i>Ir</i></button>`).join('')}</div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const fecha = () => ov.remove(); ov.querySelector('.ob-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  ov.querySelectorAll('.ob-op').forEach(b => b.onclick = () => { fecha(); ops[+b.dataset.i][2](); });
}
