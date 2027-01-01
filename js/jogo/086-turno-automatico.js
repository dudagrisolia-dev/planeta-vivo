// ---------- turno automático: a equipe trabalha sozinha e o líder só recolhe ----------
const TURNO_MIN = 3;
function turnosAt() { J.turnoAt = J.turnoAt || {}; return J.turnoAt; }
const k2mod = k => POSTO[k].mod;
function turnoDo(mod) { const A = turnosAt(); const k = Object.keys(A).find(x => k2mod(x) === mod); return k ? { k, ...A[k] } : null; }
function turnoAuto(k) {
  const PT = POSTO[k], M1 = POSTO_MISSAO[k], A = turnosAt();
  if (A[k]) { const f = A[k].fim - Date.now(); if (f <= 0) recebeTurno(k); else aviso(`👷 A equipe ${PT.no} está trabalhando: termina em ${fmtSeg(f)}.`); return; }
  const prim = !((J.stats || {}).turnosAuto), minT = prim ? .67 : TURNO_MIN;   // o primeiro turno automático é curto (40 s): ensina sem travar o início
  const espec = k === (J.profissao || 'pesq'), bonus = Math.round((20 + 5 * (nv(M1.mod) - 1)) * (1 + descanso() / 100) * (espec ? 1.2 : 1));
  const nb = { o2: 'oxigênio', comida: 'comida', saude: 'saúde' }[M1.bar];
  document.querySelectorAll('.ta-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'cfg-ov ta-ov';
  ov.innerHTML = `<div class="cfg-cx"><div class="ph-tit">👷 Turno ${PT.no}</div>
    <p class="ta-t">A equipe trabalha sozinha por <b>${prim ? '40 s' : TURNO_MIN + ' min'}</b>. Depois, toque na bolha ✅ em cima do prédio para recolher.</p>
    <div class="ta-pr"><span>+${bonus} de ${nb}</span><span>+${prim ? 8 : 3} metal</span><span>+${prim ? 8 : 3} madeira</span><span>+${MOEDA} 15</span><span>pista de herói</span></div>
    ${descanso() ? `<p class="ta-t">🛏️ Descanso no alojamento: +${descanso()}%</p>` : ''}
    <p class="ta-t ta-s">Depois a equipe descansa 2 h.</p>
    <button class="btn ta-ir">▶️ Começar turno</button><button class="btn claro ta-x">Agora não</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.style.zIndex = 40;
  ov.querySelector('.ta-x').onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelector('.ta-ir').onclick = () => { A[k] = { ini: Date.now(), fim: Date.now() + minT * 60e3, bonus, prim }; try { setorCtl && setorCtl.focar && setorCtl.focar(k2mod(k)); } catch (e) { } J.turnos = J.turnos || {}; J.turnos[k] = Date.now(); if (espec) J.turnoT = Date.now(); salvaJ(); ov.remove(); faixa(`👷 Turno começou ${PT.no}`, 0); bolhasProd(); };
}
function recebeTurno(k) {
  const A = turnosAt(), T = A[k]; if (!T || Date.now() < T.fim) return false;
  const M1 = POSTO_MISSAO[k], espec = k === (J.profissao || 'pesq'); delete A[k];
  J.nec = J.nec || {}; J.nec[M1.bar] = Math.min(100, (J.nec[M1.bar] || 50) + T.bonus);
  daPremio({ metal: T.prim ? 8 : 3, madeira: T.prim ? 8 : 3, cred: 15 }); conta('turnosAuto');
  ganha(20, Math.round(15 * (1 + descanso() / 100))); ganhaAf(meuPosto().heroi, 2); conta('turnos'); salvaJ(); somConquista();
  setTimeout(() => { ganhaPista(HEROI_DO(M1.mod), espec ? 2 : 1); if ((J.mods || []).includes('escuta')) ganhaPista('cida', 1, true); if (M1.mod === 'estufa' && (J.mods || []).includes('refeitorio')) ganhaPista('bento', 1, true); }, 1500);
  aviso(`✅ Turno ${POSTO[k].no}: +${T.bonus} ${{ o2: 'O₂', comida: 'comida', saude: 'saúde' }[M1.bar]}, +3 metal, +3 madeira, ${MOEDA} 15`);
  necessidades(); bolhasProd(); return true;
}
function coletaGeral(id) { const t = turnoDo(id); if (t) { if (Date.now() >= t.fim) recebeTurno(t.k); else aviso(`👷 Equipe trabalhando: termina em ${fmtSeg(t.fim - Date.now())}.`); return; } coletaProd(id); }
// bolha do turno tem prioridade sobre a da produção
const _bolhasProd = bolhasProd;
bolhasProd = function () { _bolhasProd(); if (!setorCtl || !setorCtl.coleta || J.fase !== 'fim1') return;
  for (const k of Object.keys(POSTO)) { const m = k2mod(k); if (!turnosAt()[k] && !PROD[m]) setorCtl.coleta(m, ''); }   // prédio sem produção própria (enfermaria): a bolha do turno some ao recolher
  for (const k in turnosAt()) setorCtl.coleta(k2mod(k), Date.now() >= turnosAt()[k].fim ? '✅' : '👷'); };
setInterval(() => { try { if (J.fase === 'fim1' && Object.values(turnosAt()).some(t => Date.now() >= t.fim && !t.av)) { for (const t of Object.values(turnosAt())) if (Date.now() >= t.fim) t.av = 1; bolhasProd(); faixa('✅ Turno concluído! Toque na bolha para recolher.', 0); } } catch (e) { } }, 5e3);

// estufa viva: avisa o mapa se há turno na estufa e quanto já cresceu
setInterval(() => { try { if (J.fase !== 'fim1' || !setorCtl || !setorCtl.estufa) return; const k = Object.keys(POSTO).find(x => POSTO[x].mod === 'estufa'), T = k && turnosAt()[k];
  setorCtl.estufa({ turno: !!T, prog: T ? Math.min(1, (Date.now() - T.ini) / (T.fim - T.ini)) : 0, damiao: (J.herois || []).includes('damiao') }); } catch (e) { } }, 3e3);
