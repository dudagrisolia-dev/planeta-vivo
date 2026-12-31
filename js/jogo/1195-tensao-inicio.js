// ---------- Primeiros minutos com tensão (pacote 2) ----------
// O₂ baixo: tela pulsando em vermelho e alarme suave. Sem alojamento: os resgatados esperam encolhidos na portaria.
let tsO2Mal = null, tsSemCasa = null, tsAlarme = 0, tsCtl = null;
function tensaoPasso() {
  const st = document.getElementById('setor'); if (!st || J.fase !== 'fim1' && J.fase !== 'setor1') return;
  const o2 = (J.nec || {}).o2 ?? 100, mal = o2 < 35;
  st.classList.toggle('ts-perigo', mal);
  const pl = st.querySelector('.s-r:first-child'); if (pl) pl.classList.toggle('ts-treme', mal);
  if (tsO2Mal === true && !mal) faixa('🌬️ O ar voltou a circular!', 0);
  if (mal && tsO2Mal === false) faixa('⚠️ Oxigênio baixo!', 0);
  tsO2Mal = mal;
  if (mal && sfxLigado() && Date.now() - tsAlarme > 9000) { tsAlarme = Date.now(); try { const c = sfxCtx(), t = c.currentTime + .02; [0, .32].forEach(d => tom(c, t + d, 740, .22, .05, 'triangle', 620)); } catch (e) { } }
  const sem = !(J.mods || []).includes('alojamento');
  if ((sem !== tsSemCasa || setorCtl !== tsCtl) && setorCtl && setorCtl.semCasa) { setorCtl.semCasa(sem); tsCtl = setorCtl; }
  if (tsSemCasa === true && !sem) setTimeout(() => faixa(`🏠 ${J.sobreviventes || 12} moradores acolhidos!`, 300), 1200);
  tsSemCasa = sem;
}
setInterval(() => { try { if (J) tensaoPasso(); } catch (e) { } }, 1500);
