// ---------- Kits de obra e a Oficina como coração das construções (decisões de 01/01/2027) ----------
// Sequência: prólogo → alojamento → estufa → oficina (pedida por um morador; ao concluir, chega a Jaci) → demais módulos.
// Kit de obra = o item "reparo" da mochila (mesmo ícone da caixa de ferramentas).
// - O Comando Central dá o estoque inicial (nas caixas de suprimentos): dá para alojamento + estufa + oficina sem loja.
// - Prédio novo pede kits; melhorias a partir do nível 3 também. A oficina fabrica kits (mais rápido com nível maior).
// - Prédios novos (fora alojamento, estufa e oficina) exigem a oficina pronta e, alguns, a oficina num certo nível.
const kits = () => (J.mochila || {}).reparo || 0;
const KITS_NOVO = { alojamento: 1, estufa: 2, oficina: 3 };
const kitsNovo = id => KITS_NOVO[id] != null ? KITS_NOVO[id] : 2 + Math.min(4, Math.floor((J.mods || []).filter(x => !(x in KITS_NOVO) && x !== 'reator').length / 2));
const kitsNivel = n => Math.max(0, n - 2);   // melhorar para o nível 3 = 1 kit, nível 4 = 2 kits…
const OFICINA_REQ = { enfermaria: 1, laboratorio: 1, refeitorio: 2, hangar: 2, comunicacao: 3, escuta: 3 };
const SEM_OFICINA = ['alojamento', 'estufa', 'oficina', 'reator'];
function travaOficina(id) {   // devolve o motivo do bloqueio (ou '')
  if (SEM_OFICINA.includes(id)) return '';
  if (!(J.mods || []).includes('oficina')) return 'Primeiro a oficina: sem ela não dá para montar os módulos novos.';
  const n = OFICINA_REQ[id] || 1; if (nv('oficina') < n) return `Precisa da oficina nível ${n} para fabricar este módulo.`;
  return '';
}
function gastaKits(n) { J.mochila = J.mochila || {}; if (kits() < n) return false; J.mochila.reparo -= n; salvaJ(); return true; }
// quem já jogava antes dos kits recebe um estoque para não travar
setTimeout(() => { try { if (J.fase === 'fim1' && !J.kitsMig) { J.kitsMig = true; J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 10; salvaJ(); setTimeout(() => correio && correio('presentes', 'Kits de obra do Comando Central', 'Agora os módulos novos e as melhorias usam kits de obra. Aqui vão 10 para começar. A oficina fabrica mais!', null), 4000); } } catch (e) { } }, 3000);

// ---- pedido da oficina: um morador chama a atenção logo depois do primeiro turno
function oficinaPedido() {
  if (J.oficinaPedida || (J.mods || []).includes('oficina') || J.fase !== 'fim1' || !setorCtl) return;
  J.oficinaPedida = true; salvaJ();
  if (setorCtl.balao) setorCtl.balao('Liderança! Sem oficina a gente não conserta nem um parafuso…', 'morador', 4);
  setTimeout(() => dialogo('robo', 'O Joca tem razão: com uma oficina a gente fabrica kits de obra e consegue montar os outros prédios. O Comando deixou kits para ela. Vamos construir?', () => guiaT('Construa a oficina: ela fabrica os kits de obra.', 'Construir a oficina', 'oficina'), 'feliz'), 2500);
}
setInterval(() => { try { if (J.fase === 'fim1' && (J.stats || {}).turnos >= 1 && !J.oficinaPedida && !(J.mods || []).includes('oficina') && document.getElementById('setor') && !document.querySelector('#dlg-wos,#revela,.nm-ov,.hw-sh,#predio')) oficinaPedido(); } catch (e) { } }, 6000);

// ---- fabricar kits na oficina (fila simples: um kit por vez, tempo cai com o nível da oficina)
const KIT_RECEITA = { metal: 6, madeira: 4, cred: 20 };
const kitMin = () => Math.max(.5, 3 - .4 * (nv('oficina') - 1));   // nível 1: 3 min … nível 6: 1 min
const kitFila = () => (J.fab = J.fab || { n: 0, fim: 0 });
function fabTick() {
  const F = kitFila(); if (!F.n || Date.now() < F.fim) return;
  F.n--; J.mochila = J.mochila || {}; J.mochila.reparo = (J.mochila.reparo || 0) + 1; conta('kitsFab'); F.fim = F.n ? Date.now() + kitMin() * 60e3 : 0; salvaJ(); hud();
  try { somMoedas(); } catch (e) { } faixa('📦 A oficina fabricou 1 kit de obra!', 0); const o = document.querySelector('.kf-ov'); if (o) painelKits();
}
setInterval(() => { try { fabTick(); } catch (e) { } }, 3000);
function painelKits() {
  document.querySelectorAll('.kf-ov').forEach(x => x.remove()); const F = kitFila(), M = J.mochila || {}, max = 1 + nv('oficina');
  const falta = (M.metal || 0) < KIT_RECEITA.metal ? 'metal' : (M.madeira || 0) < KIT_RECEITA.madeira ? 'madeira' : J.cred < KIT_RECEITA.cred ? 'créditos' : '';
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov kf-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/ic/caixaferr.webp" alt=""></span><b>Fabricar kits de obra</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><div class="mj-spr kf-forja" style="background-image:url(img/mj/material-levanta.webp);width:150px;height:150px"></div></div>
    <p class="nm-fala">Você tem <b>${kits()}</b> kit${kits() === 1 ? '' : 's'}. Prédios novos e melhorias a partir do nível 3 usam kits.</p>
    ${F.n ? `<p class="nm-info">Na bancada: <b>${F.n}</b> kit${F.n > 1 ? 's' : ''} · o próximo fica pronto em <b class="kf-t"></b></p>` : ''}
    <div class="nm-r">Cada kit: <img src="img/ic/metal.webp" alt="">${KIT_RECEITA.metal} <img src="img/ic/madeira.webp" alt="">${KIT_RECEITA.madeira} <img src="img/ic/moeda.webp" alt="">${KIT_RECEITA.cred} · ⏱ ${Math.round(kitMin() * 60)} s</div>
    <button class="nm-bt kf-ok" ${falta || F.n >= max ? 'disabled' : ''}>${F.n >= max ? `Bancada cheia (${max})` : falta ? 'Falta ' + falta : 'Fabricar 1 kit'}</button>
    <p class="nm-info">A bancada aguenta ${max} kits na fila. Melhore a oficina para fabricar mais rápido.</p></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ov.querySelector('.nm-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const fg = ov.querySelector('.kf-forja'); mjAnima(fg, 6, 160, true);
  const t = ov.querySelector('.kf-t'); if (t) { const tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tk); const s = Math.max(0, Math.ceil((kitFila().fim - Date.now()) / 1000)); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500); }
  const ok = ov.querySelector('.kf-ok'); if (ok) ok.onclick = () => { const F2 = kitFila(); if (F2.n >= max) return; J.mochila.metal -= KIT_RECEITA.metal; J.mochila.madeira -= KIT_RECEITA.madeira; J.cred -= KIT_RECEITA.cred;
    if (!F2.n) F2.fim = Date.now() + kitMin() * 60e3; F2.n++; salvaJ(); hud(); try { somClique(); } catch (e) { } painelKits(); };
}
// "Como conseguir" para kits (usado quando faltam kits numa obra)
function faltaKits(n) {
  const tem = kits(); aviso(`📦 Faltam kits de obra: precisa de ${n}, você tem ${tem}.`);
  if ((J.mods || []).includes('oficina')) setTimeout(painelKits, 400);
  else setTimeout(() => guiaT('Construa a oficina para fabricar kits de obra.', 'Construir a oficina', 'oficina'), 400);
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; window.__pv.kits = () => painelKits(); }, 0);

// ---------- Vídeo de abertura do capítulo 1 (Canva): substitui os slides "travessia" e "descida" ----------
// Legenda e "Pular" ficam por fora do vídeo (pedido da Duda). Se o vídeo falhar, volta para os slides.
function videoAbertura(fim) {
  const ov = document.createElement('div'); ov.id = 'vid-ab';
  ov.innerHTML = `<video src="img/video/cap1-abertura.mp4" poster="img/prologo/prologo-4-travessia.webp" playsinline webkit-playsinline preload="auto"></video><div class="va-leg"></div><button class="va-pula">Pular ⏭</button>`;
  app.appendChild(ov); const v = ov.querySelector('video'), leg = ov.querySelector('.va-leg');
  const L = [[0, 'Com o reator ligado, o hidrogênio alimenta os propulsores. O domo atravessa o oco da estação, onde o mundo curva para cima.'], [6.4, 'Devagar, ele desce por um vale de luz até um terreno degradado. O peso volta aos poucos. Este é o seu distrito.']];
  let feito = false; const acaba = () => { if (feito) return; feito = true; ov.classList.add('sai'); setTimeout(() => { ov.remove(); fim(); }, 600); };
  v.ontimeupdate = () => { const t = v.currentTime, l = L.filter(x => t >= x[0]).pop(); if (l && leg.textContent !== l[1]) { leg.textContent = l[1]; leg.classList.remove('on'); void leg.offsetWidth; leg.classList.add('on'); } };
  v.onended = () => setTimeout(acaba, 1400);   // segura o último quadro um pouco
  v.onerror = () => { if (feito) return; feito = true; ov.remove(); cenasPrologo(3, 4, fim); };
  ov.querySelector('.va-pula').onclick = acaba;
  try { if (typeof sfxLigado === 'function' && !sfxLigado()) v.muted = true; } catch (e) { }
  const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => { feito = true; ov.remove(); cenasPrologo(3, 4, fim); }); });
}
