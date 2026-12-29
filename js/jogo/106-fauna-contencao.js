// ---------- Contenção de fauna: animais que passaram pelo corredor ecológico ----------
// peso em kg (min, max); forca = quanto custa conduzir; orig = de onde veio
const FAUNA = {
  capivara: { nome: 'Capivara', ic: '🦫', orig: 'da lagoa da reserva', kg: [35, 65], forca: 4, grande: false },
  jacare: { nome: 'Jacaré-açu', ic: '🐊', orig: 'do igapó, pela comporta de água', kg: [80, 200], forca: 7, grande: false },
  anta: { nome: 'Anta', ic: '🦛', orig: 'da mata, seguindo o cheiro da agrofloresta', kg: [150, 300], forca: 8, grande: false },
  tamandua: { nome: 'Tamanduá-bandeira', ic: '🐜', orig: 'do ecótono com o cerrado', kg: [25, 45], forca: 4, grande: false },
  leao: { nome: 'Leão jovem', ic: '🦁', orig: 'da savana: um macho jovem expulso do bando, procurando território', kg: [150, 210], forca: 16, grande: true },
  tigre: { nome: 'Tigre', ic: '🐅', orig: 'da floresta tropical asiática, por uma comporta com pane', kg: [140, 260], forca: 18, grande: true },
  urso: { nome: 'Urso-pardo', ic: '🐻', orig: 'da região temperada, atrás das frutíferas', kg: [180, 350], forca: 20, grande: true },
  onca: { nome: 'Onça-pintada', ic: '🐆', orig: 'da Amazônia, por uma cerca derrubada pela chuva', kg: [60, 120], forca: 14, grande: true }
};
const DOSES = [['baixa', 'Dose baixa', 'até ~80 kg'], ['media', 'Dose média', '~80 a 200 kg'], ['alta', 'Dose alta', 'mais de ~200 kg']];
const classeKg = kg => kg < 80 ? 'baixa' : kg <= 200 ? 'media' : 'alta';
const faunaLib = () => escolaOk() && J.cap && J.cap.i >= 3;   // a partir do cap. 5
function fauna() { J.fauna = J.fauna || { oc: null, prox: 0, reab: [], soltos: 0 }; return J.fauna; }
const fmtSeg = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
function verFauna() {
  if (!faunaLib()) return null;
  const F = fauna(), ag = Date.now();
  if (F.oc && F.oc.jaula && ag >= F.oc.jaula) { const o = F.oc; F.oc = null; F.prox = ag + 4 * 3600e3; conta('fauna'); daPremio({ cred: 40, polen: 4 }); salvaJ();
    correio('relatorios', `${FAUNA[o.esp].ic} ${FAUNA[o.esp].nome} na jaula`, 'A isca funcionou. O animal foi levado de volta pelo corredor, sem ferimentos. +40 créditos, ✦4.'); }
  if (F.oc && !F.oc.jaula && ag > F.oc.prazo) { const o = F.oc; F.oc = null; F.prox = ag + 4 * 3600e3; J.opi = Math.max(-20, (J.opi || 0) - 4); salvaJ();
    correio('relatorios', `${FAUNA[o.esp].ic} ${FAUNA[o.esp].nome} ficou solto(a)`, 'Ninguém atendeu a ocorrência a tempo. O Comando Central conteve o animal, mas os moradores passaram a noite com medo. Satisfação −4.'); }
  if (!F.oc && ag >= F.prox) {
    const leves = ['capivara', 'tamandua', 'jacare', 'anta'], grandes = ['leao', 'onca', 'tigre', 'urso'];
    const pool = !F.soltos && !st('fauna') ? ['capivara'] : J.cap.i >= 6 ? leves.concat(grandes, grandes) : leves;
    const esp = pool[Math.floor(Math.random() * pool.length)], A = FAUNA[esp];
    const lab = (J.mods || []).includes('laboratorio');
    F.oc = { esp, kg: Math.round(A.kg[0] + Math.random() * (A.kg[1] - A.kg[0])), prazo: ag + (lab ? 45 : 30) * 60e3, lab, tent: 0 };
    salvaJ(); faixa(`${A.ic} Ocorrência de fauna! ${A.nome} fora do corredor`, 0);
  }
  return F;
}
function abaFauna(ov, pinta) {
  const F = verFauna(); if (!F) return '<p class="ph-txt">As ocorrências de fauna começam no capítulo 5.</p>';
  const T = tropas(), hs = (J.herois || []);
  let h = '';
  if (F.oc) {
    const o = F.oc, A = FAUNA[o.esp], viu = T.bat > 0;
    h += `<div class="xp-fase fa-oc"><small>Ocorrência · ${A.grande ? 'perigo alto' : 'perigo baixo'}</small><b>${A.ic} ${A.nome}</b>
      <p class="fa-t">Veio ${A.orig}.</p>
      ${o.lab ? '<p class="fa-t">🧬 Alerta antecipado: o laboratório achou DNA do animal na água do corredor, e vocês ganharam 15 minutos.</p>' : ''}
      <p class="fa-t">${viu ? `🛰️ Os batedores, com sensor térmico, estimam <b>~${Math.round(o.kg / 10) * 10} kg</b>.` : '❔ Sem batedores, ninguém sabe o peso. A dose vai no chute.'}</p>
      <p class="fa-t">⏳ ${o.jaula ? `Jaula armada: o animal entra em <b class="fa-r">${fmtSeg(o.jaula - Date.now())}</b>` : `Prazo: <b class="fa-r">${fmtResta(o.prazo - Date.now())}</b>`}</p>
      ${o.jaula ? '' : `<div class="fa-op"><b>💉 Sedar</b><span>Rápido. A dose precisa combinar com o peso: fraca e ele não dorme; forte demais e ele se machuca.</span><div class="fa-dos">${DOSES.map(([k, n, d]) => `<button class="btn" data-d="${k}">${n}<small>${d}</small></button>`).join('')}</div></div>
      <div class="fa-op"><b>📢 Conduzir com drones</b><span>Luz e som levam o animal de volta à comporta. Ninguém se fere, mas precisa de drones suficientes.</span><button class="btn" data-a="conduzir">Conduzir<small>força ${Math.round(forcaConduz())}/${A.forca}</small></button></div>
      <div class="fa-op"><b>🪤 Jaula com isca</b><span>A mais segura, mas demora.</span><button class="btn" data-a="jaula">Armar jaula<small>${MOEDA} 30 · ${A.grande ? 8 : 4} min</small></button></div>`}
    </div>`;
  } else h += `<div class="xp-fase"><small>Corredores ecológicos</small><b>Tudo calmo</b><p class="fa-t">Nenhum animal fora do lugar. Próxima ronda em ${fmtResta(F.prox - Date.now())}.</p></div>`;
  h += `<div class="fa-sub">🩹 Reabilitação de fauna</div>`;
  h += F.reab.length ? `<div class="xp-l">${F.reab.map((r, i) => { const A = FAUNA[r.esp], ok = Date.now() >= r.fim; return `<div class="xp-d"><i>${A.ic}</i><div><b>${A.nome}</b><span>${ok ? 'Recuperado(a)! Pronto(a) para voltar à reserva.' : `${r.motivo} · alta em ${fmtResta(r.fim - Date.now())}`}</span></div>${ok ? `<button class="btn" data-s="${i}">Soltar</button>` : `<button class="btn claro" data-c="${i}">Cuidar<small>🌾 2% comida</small></button>`}</div>`; }).join('')}</div>`
    : '<p class="cx-dica">Nenhum animal em tratamento. Quando um bicho se machuca na contenção, ele vem para cá.</p>';
  h += `<p class="cx-dica">Animais devolvidos à reserva: ${F.soltos}. Abater nunca é opção na Estação Semente.</p>`;
  setTimeout(() => {
    ov.querySelectorAll('.fa-dos .btn').forEach(b => b.onclick = () => contem(ov, pinta, 'sedar', b.dataset.d));
    ov.querySelectorAll('.fa-op [data-a]').forEach(b => b.onclick = () => contem(ov, pinta, b.dataset.a));
    ov.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const r = F.reab.splice(+b.dataset.s, 1)[0]; F.soltos++; daPremio({ polen: FAUNA[r.esp].grande ? 12 : 6, cred: 30 }); conta('fauna_solta'); salvaJ(); somConquista(true); faixa(`🌿 ${FAUNA[r.esp].nome} voltou para a reserva!`, 0); pinta(); });
    ov.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const r = F.reab[+b.dataset.c]; const N = J.nec = J.nec || {}; if ((N.comida || 0) < 20) { aviso('A comida do distrito está baixa demais.'); return; } N.comida -= 2; r.fim -= 10 * 60e3; salvaJ(); pinta(); });
  }, 0);
  return h;
}
function forcaConduz() { const T = tropas(), hs = J.herois || []; return (T.bat * 1 + T.res * 1.4 + T.car * .5) * (hs.includes('iara') ? 1.2 : 1); }
function contem(ov, pinta, modo, dose) {
  const F = fauna(), o = F.oc; if (!o) return; const A = FAUNA[o.esp], hs = J.herois || [];
  if (modo === 'jaula') { if (J.cred < 30) { aviso('Faltam créditos.'); return; } J.cred -= 30; o.jaula = Date.now() + (A.grande ? 8 : 4) * 60e3; salvaJ(); hud(); pinta(); return; }
  let res, fer = null;
  if (modo === 'conduzir') {
    const p = forcaConduz();
    if (p >= A.forca) res = 'ok';
    else { res = 'falha'; o.tent++; J.opi = Math.max(-20, (J.opi || 0) - 1); }
  } else {
    const certa = classeKg(o.kg), ordem = ['baixa', 'media', 'alta'], dif = ordem.indexOf(dose) - ordem.indexOf(certa);
    const resiste = Math.random() < (A.grande ? .15 : .05) * (hs.includes('tome') ? .5 : 1);
    if (dif === 0 && !resiste) res = 'ok';
    else if (dif > 0) { res = 'ferido'; fer = 'Sedação forte demais: respiração fraca'; }
    else { res = 'ferido'; fer = resiste && dif === 0 ? 'Resistiu ao sedativo e se feriu na fuga' : 'Dose fraca: fugiu assustado e se machucou'; J.opi = Math.max(-20, (J.opi || 0) - 2); }
  }
  const cena = document.createElement('div'); cena.className = 'xp-cena';
  cena.innerHTML = `<div class="xp-voo"><i>${A.ic}</i>${modo === 'conduzir' ? '<i style="animation-delay:.2s">🛰️</i><i style="animation-delay:.4s">🛸</i>' : modo === 'sedar' ? '<i style="animation-delay:.2s">💉</i>' : ''}</div><b class="xp-res"></b>`;
  ov.appendChild(cena);
  setTimeout(() => {
    const r = cena.querySelector('.xp-res');
    if (res === 'ok') { F.oc = null; F.prox = Date.now() + 4 * 3600e3; const pr = { cred: A.grande ? 90 : 45, polen: A.grande ? 10 : 5 }; daPremio(pr); conta('fauna'); somConquista(true);
      r.innerHTML = `✅ ${A.nome} ${modo === 'sedar' ? 'dormiu na hora certa e' : ''} voltou em segurança pela comporta! ${txtSimples(pr)}`;
      if (!hs.includes('cida') || Math.random() < .5) J.opi = Math.min(20, (J.opi || 0) + 1); }
    else if (res === 'ferido') { F.oc = null; F.prox = Date.now() + 4 * 3600e3; conta('fauna'); F.reab.push({ esp: o.esp, fim: Date.now() + (A.grande ? 90 : 40) * 60e3, motivo: fer });
      r.innerHTML = `🩹 ${fer}. O animal foi contido e levado para a reabilitação de fauna.`; }
    else r.innerHTML = `❌ Os drones não deram conta: o animal desviou para perto do deck e os moradores se assustaram. Treine mais drones ou tente outra abordagem.`;
    r.classList.add('on'); salvaJ();
    setTimeout(() => { cena.remove(); pinta(); necessidades(); }, 2800);
  }, 1800);
}
// ronda dos corredores: confere as ocorrências a cada 30 s
setInterval(() => { try { if (J && J.fase === 'fim1') verFauna(); } catch (e) { } }, 30e3);
