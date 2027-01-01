// ---------- Início turbilhão: caixas de suprimentos da equipe anterior ----------
// Logo ao chegar no distrito, antes do alojamento: 3 baús nas ruas perto da praça. Cada toque dá materiais (voando para o HUD).
// Ensina que recursos se conseguem jogando e garante material para as primeiras obras.
const CAIXAS_R = [{ metal: 6, madeira: 6, reparo: 2 }, { cred: 60, metal: 4, reparo: 2 }, { madeira: 6, polen: 5, cristais: 5, reparo: 3 }];   // 7 kits: alojamento (1) + estufa (2) + oficina (3), sobra 1
function caixasInicio() {
  if (!setorCtl || !setorCtl.caixas) return;
  const n = 3 - (J.caixas0 || 0); setorCtl.caixas(n);
  setTimeout(() => dialogo('robo', 'Olha! A equipe que montou o distrito deixou caixas de suprimentos pelas ruas. Vamos abrir?', () =>
    guiaT('Toque nos baús dourados para abrir.', `Abrir as caixas de suprimentos (${J.caixas0 || 0}/3)`, null, null), 'feliz'), 700);
}
function pegaCaixa(i) {
  const de = setorCtl && setorCtl.caixaPega ? setorCtl.caixaPega(i) : null; if (de && de.then) de.then(p => abre(p)); else abre(de);
  function abre(p) {
    const k = J.caixas0 || 0; if (k >= 3) return; const r = CAIXAS_R[k]; J.caixas0 = k + 1; salvaJ();
    try { somConquista(); } catch (e) { }
    const antes = { cristais: J.cristais || 0, polen: J.polen || 0 }; J.mochila = J.mochila || {};
    if (r.cred) J.cred += r.cred; if (r.cristais) J.cristais = (J.cristais || 0) + r.cristais; if (r.polen) J.polen = (J.polen || 0) + r.polen; for (const q of ['metal', 'madeira', 'reparo']) if (r[q]) J.mochila[q] = (J.mochila[q] || 0) + r[q];
    salvaJ(); let j = 0; for (const q in r) { const qq = q; setTimeout(() => voaRec(qq, r[qq], p ? { x: p.x + (j % 2 ? 30 : -30), y: p.y - 20 } : null), 120 * j++); } rvDepois(antes); hud();
    if (J.caixas0 < 3) { guiaT(['Isso! Tem mais caixas por aí.', 'Falta só uma!'][J.caixas0 - 1], `Abrir as caixas de suprimentos (${J.caixas0}/3)`, null, null); return; }
    faixa('📦 Presente do Comando Central: 7 kits de obra!', 0);
    setTimeout(() => { if (setorCtl && setorCtl.balao) setorCtl.balao('Ufa… que viagem! Onde a gente vai dormir?', 'morador', 3.5); setTimeout(() => guiaT('Com esse material dá para começar! Primeiro: camas para todo mundo.', 'Construir o alojamento', 'alojamento'), 1600); }, 900);
  }
}
