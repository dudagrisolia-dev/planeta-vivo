// ---------- Capítulo 5 "Tempestade Solar" e Capítulo 6 "O Distrito Vazio" (arte: complementos/capitulos-5-6) ----------
// Cap. 5: a central de comunicação capta o alerta; 1 h para se preparar (O₂ ≥ 70% e vidro reforçado = oficina nível 3);
// a tempestade passa (aurora e faíscas por cima do mapa), danifica um painel do reator; consertar libera a segunda fila de obras.
// Cap. 6: os drones chegam ao fundo do domo lacrado, a Iara conta o que houve, o portão do distrito vazio se abre,
// chega a Guarda do Distrito (Capitã Ester) e acontece a primeira ocorrência (comida sumiu: investigar, mediar ou punir).
const SOLAR_AVISO = 60, SOLAR_DUR = 3;   // minutos reais
const solarPreparo = () => [['Oxigênio acima de 70%', Math.round((J.nec || {}).o2 || 0) >= 70, `${Math.round((J.nec || {}).o2 || 0)}%`], ['Vidro reforçado (oficina nível 3)', (J.mods || []).includes('oficina') && nv('oficina') >= 3, (J.mods || []).includes('oficina') ? 'nv ' + nv('oficina') : '—']];
function solarTick() {
  const S = J.solar; if (J.fase !== 'fim1') return;
  if (!S && J.cap && J.cap.i === 3 && (J.mods || []).includes('comunicacao')) {   // começa o capítulo com a central pronta
    J.solar = { fase: 'aviso', fim: Date.now() + SOLAR_AVISO * 60e3 }; salvaJ();
    quandoCarregar(() => dialogo('cmd', 'Liderança, a central de comunicação captou um alerta: uma tempestade solar chega em uma hora! Partículas carregadas vão bater no domo. Estoque oxigênio e reforce o vidro.', () => painelSolar(), 'preocupada'));
    return;
  }
  if (!S) return;
  if (S.fase === 'aviso' && Date.now() >= S.fim) {
    const ok = solarPreparo().every(p => p[1]); S.fase = 'tempestade'; S.fim = Date.now() + SOLAR_DUR * 60e3; S.prep = ok; salvaJ();
    faixa('☀️ A tempestade solar chegou! Todos para dentro.', 0); solarFx(true);
    if (!ok) { J.nec.o2 = Math.max(5, (J.nec.o2 || 50) - 20); salvaJ(); try { necessidades(); } catch (e) { } setTimeout(() => faixa('⚠️ O domo não estava pronto: o oxigênio caiu 20%.', 0), 2500); }
  } else if (S.fase === 'tempestade' && Date.now() >= S.fim) {
    S.fase = 'dano'; salvaJ(); solarFx(false); conta('tempestades');
    dialogo('robo', S.prep ? 'Passou! O vidro aguentou firme. Só um painel do reator queimou com as faíscas: vamos consertar?' : 'Passou… mas doeu. Um painel do reator queimou e perdemos ar. Vamos consertar o painel!', () => solarMarca(), S.prep ? 'feliz' : 'preocupada');
  }
  if (S.fase === 'tempestade') solarFx(true);
  if (S.fase === 'dano') solarMarca();
  solarContador();
}
setInterval(() => { try { solarTick(); } catch (e) { } }, 3000);
function solarMarca() { if (setorCtl && setorCtl.evMis) setorCtl.evMis('solar', 'img/c56/solar-alerta.webp', 'bld:reator'); }
function solarContador() {
  const st = document.getElementById('setor'); if (!st) return; let el = st.querySelector('.solar-cd'); const S = J.solar;
  if (!S || S.fase !== 'aviso') { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('button'); el.className = 'solar-cd'; el.onclick = () => painelSolar(); st.appendChild(el); }
  const s = Math.max(0, Math.ceil((S.fim - Date.now()) / 1000)); el.innerHTML = `<img src="img/c56/solar-alerta.webp" alt=""><span>Tempestade solar<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span>`;
}
setInterval(() => { try { solarContador(); } catch (e) { } }, 1000);
function solarFx(on) {
  const st = document.getElementById('setor'); if (!st) return; let fx = st.querySelector('.solar-fx');
  if (!on) { if (fx) { fx.classList.add('sai'); setTimeout(() => fx.remove(), 1500); } return; }
  if (fx) return; fx = document.createElement('div'); fx.className = 'solar-fx'; fx.innerHTML = '<img class="sa" src="img/c56/solar-aurora.webp" alt=""><img class="sf" src="img/c56/solar-faiscas.webp" alt="">'; st.appendChild(fx);
}
function painelSolar() {
  const S = J.solar; if (!S || S.fase !== 'aviso') return; document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const M = J.mochila || {}, acs = [['acel60', 60], ['acel15', 15], ['acel5', 5]].filter(([k]) => M[k] > 0);
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/c56/solar-alerta.webp" alt=""></span><b>Tempestade solar</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-cena solar-cena"><img src="img/c56/solar-aurora.webp" alt=""><b class="solar-t"></b></div>
    <p class="nm-fala">Partículas do Sol vão atingir o domo. Prepare o distrito antes que ela chegue:</p>
    ${solarPreparo().map(([t, ok, v]) => `<div class="solar-li ${ok ? 'ok' : ''}"><i>${ok ? '✓' : '✕'}</i><span>${t}</span><em>${v}</em></div>`).join('')}
    <p class="nm-info">Se o distrito estiver preparado, quase nada se perde. Se não, o oxigênio cai 20%.</p>
    ${acs.length ? `<button class="nm-bt solar-acel">⏩ Adiantar ${acs[0][1]} min <small>(×${M[acs[0][0]]})</small></button>` : ''}</div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const tt = ov.querySelector('.solar-t'), tk = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tk); const s = Math.max(0, Math.ceil((J.solar.fim - Date.now()) / 1000)); tt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
  ov.querySelector('.nm-x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const a = ov.querySelector('.solar-acel'); if (a) a.onclick = () => { const [k, m] = acs[0]; J.mochila[k]--; J.solar.fim -= m * 60e3; salvaJ(); ov.remove(); painelSolar(); };
}
function solarConserto() {
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/c56/solar-alerta.webp" alt=""></span><b>Painel do reator</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><img class="solar-pn" src="img/c56/solar-painel-danificado.webp" alt=""></div>
    <p class="nm-fala">As faíscas queimaram os conectores. Segure para a equipe da Jaci trocar as peças.</p>${mjSegura('Segure para consertar')}
    <div class="nm-r">Prêmio: segunda fila de obras + <img src="${rvIcSrc('cristais')}" alt="">20 <img src="${rvIcSrc('polen')}" alt="">15</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.querySelector('.nm-x').onclick = () => ov.remove();
  const pn = ov.querySelector('.solar-pn');
  mjLigaSegura(ov.querySelector('.nm-seg'), 2200, k => { pn.src = `img/c56/solar-painel-${k <= 0 ? 'danificado' : 'em-reparo'}.webp`; }, () => {
    pn.src = 'img/c56/solar-painel-consertado.webp'; mjEfeito(pn, 'acerto'); J.solar.fase = 'ok'; J.solar.ok = true; salvaJ();
    setTimeout(() => { ov.remove(); Promise.resolve(setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim('solar') : null).then(p => premioEm({ cristais: 20, polen: 15 }, p)); popForca(150); faixa('🏗️ Segunda fila de obras liberada!', 0); }, 900); });
}

// ---------- Capítulo 6 ----------
function c6() { J.c6 = J.c6 || {}; return J.c6; }
function c6Iara() {
  if (c6().iara) return; if (!((J.domo || {}).max >= 8)) return aviso('Vença a fase 8 do domo lacrado primeiro.');
  dialogo('iara', 'Os drones chegaram ao fundo do domo. Acharam anotações, amostras… e o laboratório trancado. Eu preciso te contar a verdade.', () =>
    dialogo('iara', 'O distrito não ficou vazio por causa da Terra. Ficou porque ninguém cuidava de ninguém: sumia comida, um acusava o outro, e um dia todo mundo foi embora.', () =>
      dialogo('iara', 'O portão principal ainda está lá. Com os cargueiros dá para abrir. Quer ver com os próprios olhos?', () => { c6().iara = true; salvaJ(); faixa('📜 Nova missão: abrir o portão do distrito vazio', 0); }, 'neutra'), 'triste'), 'preocupada');
}
function c6Portao() {
  if (!c6().iara) return c6Iara(); if (c6().portao) return;
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic"><img src="img/heroi-iara.webp?v=2" alt=""></span><b>O distrito vazio</b><button class="pr-x nm-x">✕</button></div>
    <div class="nm-palco"><img class="c6-portao" src="img/c56/portao-fechado.webp" alt=""></div>
    <p class="nm-fala">O portão está emperrado há anos. Os cargueiros puxam juntos quando você segurar.</p>${mjSegura('Segure para abrir o portão')}</div>`;
  (document.getElementById('setor') || app).appendChild(ov); ov.querySelector('.nm-x').onclick = () => ov.remove();
  const pt = ov.querySelector('.c6-portao');
  mjLigaSegura(ov.querySelector('.nm-seg'), 2500, k => { pt.style.transform = `translateX(${Math.sin(k * 40) * k * 4}px)`; }, () => {
    pt.style.transform = ''; pt.src = 'img/c56/portao-aberto.webp'; mjEfeito(pt, 'acerto'); try { somConquista(); } catch (e) { }
    setTimeout(() => { const cx = ov.querySelector('.nm-cx'); cx.innerHTML = `<div class="nm-top"><span class="nm-ic"><img src="img/heroi-iara.webp?v=2" alt=""></span><b>O distrito vazio</b><button class="pr-x nm-x">✕</button></div>
      <div class="nm-cena"><img src="img/c56/corredor-vazio.webp" alt=""></div>
      <p class="nm-fala">Corredores vazios, portas abertas, uma horta seca. Num mural, alguém escreveu: <i>“Quem pegou o nosso estoque?”</i></p>
      <p class="nm-info">A Iara fica em silêncio um tempo. “É por isso que um distrito precisa de alguém cuidando da ordem… com justiça.”</p><button class="nm-bt c6-seg">Voltar para casa</button>`;
      cx.querySelector('.nm-x').onclick = cx.querySelector('.c6-seg').onclick = () => { ov.remove(); c6().portao = true; salvaJ(); conta('portaoVazio'); premioEm({ cristais: 10, cred: 80 }, null); setTimeout(c6Guarda, 1200); }; }, 1200); });
}
function c6Guarda() {
  if (J.guarda || !c6().portao) return;
  dialogo('iara', 'Conheço alguém que pode ajudar. A Capitã Ester cuidava da segurança do porto. Ela não carrega arma: carrega um rádio e muita paciência.', () =>
    revelaGuarda(() => dialogo('guarda', 'Capitã Ester, Guarda do Distrito. Aqui a regra é simples: antes de acusar, a gente investiga. Conte comigo, liderança.', () => {
      J.guarda = true; salvaJ(); try { setorCtl && setorCtl.herois && setorCtl.herois(heroisMapaLista()); } catch (e) { } faixa('🛡️ A Guarda do Distrito chegou!', 0); setTimeout(c6Ocorrencia, 60e3); }, 'neutra')), 'neutra');
}
function c6Ocorrencia() {
  if (!J.guarda || c6().ocorr) return;
  const ov0 = () => { document.querySelectorAll('.nm-ov').forEach(x => x.remove()); const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov'; (document.getElementById('setor') || app).appendChild(ov); return ov; };
  dialogo('guarda', 'Liderança, temos uma ocorrência: sumiu comida do estoque do refeitório. Alguns moradores estão acusando o Nino, que chegou na última nave. Como quer agir?', () => {
    const ov = ov0(), escuta = (J.mods || []).includes('escuta') || (J.herois || []).includes('cida');
    ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic nm-ret"><img src="img/heroi-guarda.webp" alt=""></span><b>Primeira ocorrência</b><button class="pr-x nm-x">✕</button></div>
      <p class="nm-fala">Comida sumiu do estoque e acusam um recém-chegado.</p>
      <div class="c6-op"><button data-o="investigar"><b>🔍 Investigar com a Guarda</b><small>Demora um pouco, mas é justo.</small></button>
      <button data-o="mediar"${escuta ? '' : ' disabled'}><b>🤝 Mediar a conversa</b><small>${escuta ? 'A Cida acalma os ânimos.' : 'Precisa da Sala de Escuta ou da Cida.'}</small></button>
      <button data-o="punir"><b>⚖️ Punir na hora</b><small>Rápido, mas pode ser injusto.</small></button></div></div>`;
    ov.querySelector('.nm-x').onclick = () => ov.remove();
    ov.querySelectorAll('.c6-op button').forEach(b => b.onclick = () => { const o = b.dataset.o; ov.remove(); c6().ocorr = o; salvaJ(); conta('ocorrencias');
      if (o === 'investigar') { faixa('🔍 A Capitã Ester está investigando… (2 min)', 0); setTimeout(() => dialogo('guarda', 'Achei pegadas pequenas e pelos no duto de ventilação do refeitório: foi um quati que entrou por uma grade solta! O Nino é inocente. Já mandei fechar a grade.', () => { premioEm({ cristais: 15, polen: 10 }, null); popForca(100); faixa('✅ Ocorrência resolvida com justiça. A confiança no distrito subiu!', 0); J.confiancaBonus = (J.confiancaBonus || 0) + 5; salvaJ(); }, 'feliz'), 120e3); }
      else if (o === 'mediar') dialogo('cida', 'Conversei com todo mundo. Os ânimos acalmaram e o Nino foi acolhido. Mas ainda não sabemos quem pegou a comida…', () => { premioEm({ polen: 10, cred: 40 }, null); popForca(60); J.confiancaBonus = (J.confiancaBonus || 0) + 2; salvaJ(); }, 'neutra');
      else dialogo('guarda', 'O Nino ficou sem a sobremesa da semana… e ontem acharam um quati no duto do refeitório. Ele era inocente. Os moradores estão desconfiados da liderança.', () => { premioEm({ cred: 30 }, null); J.confiancaBonus = (J.confiancaBonus || 0) - 5; salvaJ(); faixa('😟 A confiança dos moradores caiu.', 0); }, 'triste'); });
  }, 'preocupada');
}
// ao recarregar no meio do cap. 6, retoma o passo pendente
setInterval(() => { try { if (J.fase !== 'fim1' || !J.cap || J.cap.i !== 4 || document.querySelector('#dlg-wos,#revela,.nm-ov')) return;
  if (!c6().iara && (J.domo || {}).max >= 8 && !c6().avisouIara) { c6().avisouIara = true; salvaJ(); c6Iara(); }
  else if (c6().portao && !J.guarda) c6Guarda();
  else if (J.guarda && !c6().ocorr && !c6().ocorrT) { c6().ocorrT = 1; setTimeout(c6Ocorrencia, 30e3); } } catch (e) { } }, 8000);
function revelaGuarda(depois) {   // como a revelação de herói, mas a Guarda não entra na lista de heróis (ela é da ordem interna)
  document.querySelectorAll('.hw-sh,.nm-ov,#painel-herois,#predio').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.id = 'revela';
  ov.innerHTML = `<div class="rv-raios"></div><div class="rv-tag">NOVA ALIADA!</div><img class="rv-img" src="img/heroi-guarda.webp" alt="Capitã Ester"><div class="rv-card"><b>Capitã Ester</b><span>Guarda do Distrito</span><div class="rv-hab">⭐ Investiga as ocorrências com justiça: antes de acusar, a gente apura.</div><button class="btn">Dar as boas-vindas</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov); try { somConquista(); } catch (e) { }
  ov.querySelector('.btn').onclick = () => { ov.remove(); depois && depois(); };
}
function heroisMapaLista() { return (J.herois || []).concat(J.guarda ? ['guarda'] : []); }
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { solar: () => painelSolar(), solarC: () => solarConserto(), c6p: () => c6Portao(), c6o: () => c6Ocorrencia() }); }, 0);
// dica do elevador: na primeira vez que o jogador tiver vários andares, a Faísca aponta o elevador
setInterval(() => { try { if (J.dicaElev || J.fase !== 'fim1' || !decksOn() || !setorCtl || !document.getElementById('setor') || document.querySelector('#dlg-wos,#revela,.nm-ov,.hw-sh,#predio')) return;
  if (!(J.cap && J.cap.i >= 1)) return; J.dicaElev = true; salvaJ();
  dialogo('robo', 'Sabia que o distrito tem outros andares? Procure as placas ⇅ e toque no elevador ou na escada para subir!', () => { try { setorCtl.focar && setorCtl.focar('E3'); maozinha('E3'); } catch (e) { } }, 'feliz'); } catch (e) { } }, 10e3);
