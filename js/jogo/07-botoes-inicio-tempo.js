// ---------- botões e início ----------
const fAv = document.getElementById('fotoAv'); if (fAv) { fAv.style.cursor = 'pointer'; fAv.onclick = editarPerfil; }
const bS = document.getElementById('bSetor'); if (bS) bS.onclick = () => { guia.style.display = 'none'; abreSetor(); };
document.getElementById('bAbertura').onclick = () => abertura(() => { M().para(2); }, false);
document.getElementById('bNivel').onclick = () => {
  if (J.fase === 'fim1') { mostraGuia('O nível 2 ainda está sendo construído. Enquanto isso, você pode arrumar sua bancada do seu jeito!'); return; }
  if (J.fase === 'setor1') { abreSetor(); return; }
  J.fase = 'missao1'; J.passo = 0; salvaJ(); abrePosto();
};
hud();
function inicio0() {
  if (J.fase === 'abertura') abertura(() => { J.fase = 'carta'; salvaJ(); inicio0(); }, true);
  else if (J.fase === 'carta') { M().inicia(); M().cena('calmo'); carta(() => { J.fase = 'prologo1'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'prologo1') { M().inicia(); M().cena('calmo'); cenasPrologo(0, 2, () => { J.fase = 'conversa'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'conversa') { M().inicia(); M().cena('calmo'); conversa(() => { J.fase = 'zerog'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'zerog') { M().inicia(); reatorZeroG(() => { J.fase = 'prologo2'; salvaJ(); inicio0(); }); }
  else if (J.fase === 'prologo2') { M().inicia(); M().cena('calmo'); cenasPrologo(3, 4, () => { J.fase = 'setor1'; J.setorPasso = 3; J.nec = J.nec || { o2: 95, comida: 70, saude: 80 }; J.nec.o2 = 95; salvaJ(); inicio0(); }); }
  else if (J.fase === 'setor1') abreSetor();
  else if (J.fase === 'missao1') abrePosto();
  else if (!ehCientista()) abreSetor();
  else passoMissao();
}
// tela de abertura com o logo Seed Station (toque para pular)
function abertura(fim) {
  const ov = document.createElement('div'); ov.id = 'logo-abre';
  ov.style.cssText = 'position:absolute;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(120% 80% at 50% 40%,#fbf6ea 0%,#f1e6cf 60%,#e4d3b0 100%);transition:opacity .6s';
  ov.innerHTML = '<img src="img/seed-station-logo.webp" alt="Seed Station" style="width:min(82%,420px);filter:drop-shadow(0 10px 18px rgba(120,80,30,.25));animation:logoEntra 1.1s ease-out both"><div style="font:700 13px Nunito,system-ui;color:#8a6a3a;letter-spacing:.5px;opacity:.85">por MEG</div><style>@keyframes logoEntra{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}</style>';
  app.appendChild(ov); let foi = false; const sai = () => { if (foi) return; foi = true; ov.style.opacity = 0; setTimeout(() => { ov.remove(); fim(); }, 600); };
  ov.onclick = sai; setTimeout(sai, 2600);
}
// capa escura por cima da bancada: quem não é cientista nunca vê a bancada piscar entre as telas
const capa = document.createElement('div'); capa.id = 'capa-fundo';
if (!(ehCientista() && J.fase === 'fim1')) app.appendChild(capa); else if (window.carregaBancada) window.carregaBancada();
function tiraCapa() { capa.remove(); if (window.carregaBancada) window.carregaBancada(); }
function inicio() { abertura(inicio0); }
inicio();   // o módulo 3D (three.js) saiu: as cenas são pintadas e o mapa usa PixiJS
// ---------- tempo real: as barras caem com as horas (relógio universal) ----------
const TURNO = 2 * 3600000;
const CONSUMO = { o2: 4, comida: 2, saude: 1.5 }; // por hora, para 12 pessoas
function taxas() {
  const m = J.mods || [], hr = J.herois || [], k = (J.sobreviventes || 12) / 12, reat = (J.setorPasso || 0) >= 3;
  const prod = { o2: (reat ? 3 + (nv('reator') - 1) : 0) + (m.includes('estufa') ? 1 : 0), comida: (m.includes('estufa') ? 3 + (nv('estufa') - 1) : 0) + (hr.includes('damiao') ? 1 : 0), saude: (m.includes('enfermaria') ? 1.5 + (nv('enfermaria') - 1) * .5 : 0) + (hr.includes('tome') ? .5 : 0) };
  const ag = agroEst(); prod.comida += [0, .5, 1, 2][ag.C]; prod.o2 += [0, .3, .6, 1][ag.D] + [0, .2, .4, .6][ag.C]; prod.saude += [0, .2, .5, 1][ag.A];
  if (J.florDistrito) for (const c in prod) prod[c] *= 1.05;
  if (typeof cxLib === 'function' && cxLib() && satisfacao() >= 75) for (const c in prod) prod[c] *= 1.1;
  const r = {}; for (const c in CONSUMO) r[c] = Math.round((prod[c] - CONSUMO[c] * k * (c === 'comida' && m.includes('refeitorio') ? 1 - (.1 + .05 * (nv('refeitorio') - 1)) * (hr.includes('bento') ? 1.5 : 1) : 1)) * 10) / 10; return r;
}
function perde1() {
  const g = J.grupo || {}; const k = Object.keys(g).sort((a, b) => g[b] - g[a])[0];
  if (k && g[k] > 0) g[k]--; J.sobreviventes = Math.max(0, (J.sobreviventes || 12) - 1);
}
function passaTempo() {
  const agora = Date.now();
  if (J.fase !== 'fim1' || !J.nec) { J.necT = agora; return null; }
  if (!J.necT) { J.necT = agora; salvaJ(); return null; }
  let h = (agora - J.necT) / 3600000; if (h < 1 / 360) return null; h = Math.min(h, 48);
  const antes = { ...J.nec }, tx = taxas();
  // quanto tempo, dentro deste intervalo, alguma barra passou zerada
  let zerado = 0; for (const c in CONSUMO) { const v = J.nec[c]; if (tx[c] < 0) zerado = Math.max(zerado, h - v / -tx[c]); }
  for (const c in CONSUMO) J.nec[c] = Math.max(0, Math.min(100, J.nec[c] + tx[c] * h));
  let perdas = 0;
  if (zerado > 0) { J.semT = (J.semT || 0) + zerado; while (J.semT >= 6 && (J.sobreviventes || 12) > 4) { J.semT -= 6; perdas++; perde1(); } } else J.semT = 0;
  J.necT = agora; salvaJ();
  return { h, antes, perdas };
}
function alerta() {
  const n = J.nec || {}, b = Object.keys(CONSUMO).filter(c => n[c] < 25);
  if (!b.length) return '';
  const nm = { o2: 'o oxigênio', comida: 'a comida', saude: 'a saúde' };
  return `Atenção: ${b.map(c => nm[c]).join(' e ')} está acabando! Faça turnos nos prédios, mande drones atrás de suprimentos ou compre na Loja.`;
}
setInterval(() => { checaResgate(); const r = passaTempo(); if (r && document.getElementById('setor')) { necessidades(); if (r.perdas) dialogo('robo', alerta() || 'Perdemos alguém por falta de recursos.'); } }, 30000);

