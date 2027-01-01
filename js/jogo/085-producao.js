// ---------- produção parada dos prédios (bolhas de coleta no mapa, como no WOS) ----------
// por hora, pelo nível do prédio (índice = nível); acumula até 8 h
const PROD = {
  reator: { rec: 'metal', ic: '🔩', nome: 'Reciclador do reator', por: [0, 3, 4, 6, 8, 10, 13, 16], txt: 'sobras da obra da estação' },
  estufa: { rec: 'madeira', ic: '🪵', nome: 'Estufa', por: [0, 6, 9, 13, 18, 24, 30, 38], txt: 'biocompósito de fibras' },
  oficina: { rec: 'metal', ic: '⚙️', nome: 'Oficina', por: [0, 6, 9, 13, 18, 23, 29, 36], txt: 'metal reciclado' },
  laboratorio: { rec: 'cred', ic: '🪙', nome: 'Laboratório', por: [0, 12, 20, 30, 42, 56, 72, 90], txt: 'créditos de pesquisa' }
};
const PROD_MAX_H = 8, prodMaxH = () => pq('armazenamento') ? 10 : PROD_MAX_H;
const PQ_PROD = { estufa: 'estufa-produtiva', oficina: 'oficina', reator: 'reciclagem-metal', laboratorio: 'eficiencia-energia' };
const prodMult = id => (pq(PQ_PROD[id]) ? 1.15 : 1) * (id === 'estufa' && pq('captacao-chuva') && /chuva/.test(String(typeof tempoAgora === 'function' ? tempoAgora() : '')) ? 1.2 : 1);
function prodEst() { J.prod = J.prod || {}; for (const id in PROD) if ((J.mods || []).includes(id) && !J.prod[id]) J.prod[id] = Date.now(); return J.prod; }
function prodTem(id) { const P = prodEst(); if (!P[id] || !(J.mods || []).includes(id) || (J.obras || []).some(o => o.id === id)) return 0;
  const h = Math.min(prodMaxH(), (Date.now() - P[id]) / 3600e3); return Math.floor(h * PROD[id].por[Math.min(7, nv(id))] * (J.florDistrito ? 1.05 : 1) * prodMult(id)); }
function coletaProd(id) {
  const n = prodTem(id); if (!n) return; const R = PROD[id];
  if (R.rec === 'cred') J.cred += n; else { J.mochila = J.mochila || {}; J.mochila[R.rec] = (J.mochila[R.rec] || 0) + n; }
  prodEst()[id] = Date.now(); conta('coletas'); salvaJ(); hud(); bolhasProd(); somConquista && somConquista();
  aviso(`${R.ic} +${n} ${R.rec === 'cred' ? 'créditos' : R.rec} (${R.nome})`);
}
let bolhasProd = function () {
  if (!setorCtl || !setorCtl.coleta || J.fase !== 'fim1') return;
  for (const id in PROD) { const n = prodTem(id), min = Math.max(2, Math.ceil(PROD[id].por[Math.min(7, nv(id))] / 4)); setorCtl.coleta(id, n >= min ? PROD[id].ic : ''); }
};
setInterval(() => { try { bolhasProd(); } catch (e) { } }, 20e3);
// kit de chegada: quem já estava jogando recebe um empurrão de recursos uma vez
function kitChegada() {
  if (J.kitRec || J.fase !== 'fim1') return; J.kitRec = true;
  correio('sistema', 'Kit de chegada do Comando Central', 'Liderança, segue um kit para as primeiras obras. A partir de agora, a estufa, a oficina, o laboratório e o reciclador do reator produzem sozinhos: toque nas bolhas em cima dos prédios para coletar (acumula até 8 h).', { metal: 30, madeira: 30, cred: 150 });
  salvaJ();
}
// coleta fora do distrito: cargueiros buscam recursos em pontos próximos (como juntar recursos no mapa do WOS)
const PONTOS = [
  { id: 'porto', nome: 'Entulho do porto', ic: '🔩', rec: 'metal', min: 5, base: 8, txt: 'Restos da obra da estação, empilhados perto do elevador.' },
  { id: 'poda', nome: 'Poda da zona de amortecimento', ic: '🪵', rec: 'madeira', min: 5, base: 10, txt: 'Galhos e fibras da manutenção das trilhas.' },
  { id: 'feira', nome: 'Feira do anel', ic: '🪙', rec: 'cred', min: 15, base: 60, txt: 'Levar excedentes para trocar com outros distritos.' }
];
function coletaLivre() { J.colFora = J.colFora || null; return J.colFora; }
function abaColeta(ov, pinta) {
  const T = tropas(), C = coletaLivre(), n = T.car;
  let h = `<p class="ph-txt">Cargueiros buscam recursos perto do distrito. Mais cargueiros, mais carga. Você tem <b>${n}</b> cargueiro${n === 1 ? '' : 's'}.</p>`;
  if (C) { const ok = Date.now() >= C.fim, P = PONTOS.find(p => p.id === C.id);
    h += `<div class="xp-tr">${P.ic} ${P.nome}: ${ok ? `<b>voltaram com ${C.qtd} ${P.rec === 'cred' ? 'créditos' : P.rec}!</b>` : `drones voltam em <b class="fa-r">${fmtSeg(C.fim - Date.now())}</b>`}</div>${ok ? '<button class="btn fa-pega">Receber carga</button>' : ''}`; }
  h += `<div class="xp-l">${PONTOS.map(P => { const q = Math.round(P.base * (1 + n * .5)); return `<div class="xp-d"><i>${P.ic}</i><div><b>${P.nome}</b><span>${P.txt} ~${q} ${P.rec === 'cred' ? 'créditos' : P.rec} · ${P.min} min</span></div><button class="btn" data-p="${P.id}" ${C || !n ? 'disabled' : ''}>Ir</button></div>`; }).join('')}</div>`;
  if (!n) h += '<p class="cx-dica">Treine cargueiros na Escola para poder coletar.</p>';
  setTimeout(() => {
    ov.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const P = PONTOS.find(p => p.id === b.dataset.p); J.colFora = { id: P.id, fim: Date.now() + P.min * 60e3 * (pq('cartografia') ? .85 : 1), qtd: Math.round(P.base * (1 + tropas().car * .5) * (pq('logistica') ? 1.15 : 1)) }; salvaJ(); pinta(); });
    const pg = ov.querySelector('.fa-pega'); if (pg) pg.onclick = () => { const C2 = J.colFora, P = PONTOS.find(p => p.id === C2.id); daPremio({ [P.rec]: C2.qtd }); J.colFora = null; conta('coleta_fora'); salvaJ(); hud(); aviso(`${P.ic} +${C2.qtd}`); pinta(); };
  }, 0);
  return h;
}
