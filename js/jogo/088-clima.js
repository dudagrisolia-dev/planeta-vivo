// ---------- Clima e estações (arte do estúdio V25/V26): só visual, sem efeito na economia ----------
// O ano do jogo dura 30 dias reais (relógio dos 7 anos); 4 estações amazônicas: início das chuvas, cheia, vazante, seca.
const ESTACOES = [['chuvas', 'Início das chuvas', .84], ['cheia', 'Cheia', .70], ['vazante', 'Vazante', .35], ['seca', 'Seca relativa', .15]];
function estacaoAgora() { const t0 = (J.resg && J.resg.t0) || J.criado || Date.now(), f = (((Date.now() - t0) / (30 * 864e5)) % 1 + 1) % 1; return ESTACOES[Math.floor(f * 4)]; }
function tempoAgora() {   // muda a cada 3 horas reais; mais chuva na estação chuvosa
  const E = estacaoAgora(), i = Math.floor(Date.now() / (3 * 36e5)), r = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, chuva = E[2];
  return r < chuva * .08 ? 'chuva-forte' : r < chuva * .32 ? 'chuva' : r < chuva * .32 + .14 ? 'vento' : 'sol';   // menos chuva (pedido da mãe da Duda): ~27% do tempo na estação chuvosa
}
let tempoAnt = null;
setInterval(() => { try { if (J.fase !== 'fim1' || !setorCtl || !setorCtl.clima) return; const E = estacaoAgora(), tp = tempoAgora(); setorCtl.clima(tp, E[0]);
  if (tempoAnt && tp !== tempoAnt) faixa({ sol: '☀️ O tempo abriu', vento: '🌬️ Ventania na reserva', chuva: '🌧️ Começou a chover', 'chuva-forte': '⛈️ Chuva forte com vento' }[tp], 0); tempoAnt = tp; } catch (e) { } }, 15e3);
