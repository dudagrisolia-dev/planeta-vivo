// ---------- Aliança (Reator 7): entrar numa existente ou criar uma nova, como no WOS ----------
// Ainda não há servidor: "entrar" mostra que não há alianças abertas; "criar" funciona em modo de teste, só no aparelho.
const ALI_REATOR = 7;
const aliLiberada = () => nv('reator') >= ALI_REATOR || !!J.alianca;
MENU_LIB.alianca = [aliLiberada, `Abre com o Reator no nível ${ALI_REATOR}.`];
const ALI_EMB = ['🌱', '🦋', '🐸', '🌳', '🔬', '💧', '🐝', '🌸'];
const ALI_COR = ['#3f9a55', '#2f7fa8', '#d9a441', '#b5527a', '#7a5fc0', '#c8683a'];
const aliEsc = s => String(s || '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c]);
function painelAlianca() {
  document.getElementById('painel-herois')?.remove();
  const A = J.alianca;
  if (!A) {
    const ov = painel('Aliança', `<div class="ali-cx">
      <p class="ph-txt">🤝 <b>Ninguém faz ciência sozinho!</b> Numa aliança, os distritos se ajudam nas obras, dividem território e enfrentam juntos as quimeras.</p>
      <button class="btn ali-ent">🔎 Entrar numa aliança</button>
      <button class="btn ali-cri">🏳️ Criar uma aliança</button>
      <p class="ali-dica">Prêmio da primeira aliança: 💎 50</p></div>`);
    ov.querySelector('.ali-ent').onclick = aliEntrar;
    ov.querySelector('.ali-cri').onclick = aliCriar;
    return ov;
  }
  const ov = painel('Aliança', `<div class="ali-cx">
    <div class="ali-topo"><i style="background:${A.cor}">${A.emb}</i><div><b>[${aliEsc(A.tag)}] ${aliEsc(A.nome)}</b><small>Líder: ${aliEsc(J.nome || 'você')} · Membros 1/100${A.teste ? ' · modo de teste' : ''}</small></div></div>
    ${[['🔨', 'Ajuda nas obras', 'Aliados tiram um pouco do tempo das suas obras.'], ['🗺️', 'Território', 'Área da aliança no mapa da estação.'], ['🔬', 'Tecnologia da aliança', 'Pesquisas que valem para todos.'], ['💬', 'Conversa', 'Chat com os membros.']].map(([ic, t, d]) => `<div class="ali-l"><i>${ic}</i><span><b>${t}</b><small>${d}</small></span><em>em breve</em></div>`).join('')}
    <p class="ali-dica">O canal entre os distritos (multiplayer) está sendo construído. Quando abrir, outros jogadores poderão entrar na sua aliança.</p>
    <button class="btn claro ali-sai">Sair da aliança</button></div>`);
  ov.querySelector('.ali-sai').onclick = () => { if (!confirm('Sair da aliança? Ela será desfeita, porque você é o único membro.')) return; delete J.alianca; salvaJ(); painelAlianca(); };
  return ov;
}
function aliEntrar() {
  document.getElementById('painel-herois')?.remove();
  const ov = painel('Entrar numa aliança', `<div class="ali-cx">
    <input class="ali-bus" placeholder="Buscar pelo nome ou sigla" maxlength="20">
    <div class="ali-vazio">🛰️ Nenhuma aliança aberta no seu estado ainda.<br><small>Os outros distritos ainda não se conectaram. Que tal criar a primeira?</small></div>
    <button class="btn ali-cri">🏳️ Criar uma aliança</button></div>`);
  ov.querySelector('.ali-cri').onclick = aliCriar;
}
function aliCriar() {
  document.getElementById('painel-herois')?.remove();
  let emb = ALI_EMB[0], cor = ALI_COR[0];
  const ov = painel('Criar aliança', `<div class="ali-cx">
    <label class="ali-lb">Nome<input class="ali-nome" maxlength="20" placeholder="Ex.: Guardiões da Samaúma"></label>
    <label class="ali-lb">Sigla (3 letras)<input class="ali-tag" maxlength="3" placeholder="GDS"></label>
    <div class="ali-lb">Emblema<div class="ali-embs">${ALI_EMB.map((e, i) => `<button data-e="${e}" class="${i ? '' : 'on'}">${e}</button>`).join('')}</div></div>
    <div class="ali-lb">Cor<div class="ali-cors">${ALI_COR.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div></div>
    <p class="ali-dica">De graça nesta fase de teste.</p>
    <button class="btn ali-ok">Criar</button></div>`);
  ov.querySelectorAll('.ali-embs button').forEach(b => b.onclick = () => { emb = b.dataset.e; ov.querySelectorAll('.ali-embs button').forEach(x => x.classList.toggle('on', x === b)); });
  ov.querySelectorAll('.ali-cors button').forEach(b => b.onclick = () => { cor = b.dataset.c; ov.querySelectorAll('.ali-cors button').forEach(x => x.classList.toggle('on', x === b)); });
  const tg = ov.querySelector('.ali-tag'); tg.oninput = () => { tg.value = tg.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  ov.querySelector('.ali-ok').onclick = () => {
    const nome = ov.querySelector('.ali-nome').value.trim(), tag = tg.value.trim();
    if (nome.length < 3) return aviso('Dê um nome com pelo menos 3 letras.');
    if (tag.length !== 3) return aviso('A sigla precisa ter 3 letras.');
    const primeira = !J.aliPremio;
    J.alianca = { nome, tag, emb, cor, desde: Date.now(), teste: true };
    if (primeira) { J.aliPremio = true; J.cristais = (J.cristais || 0) + 50; }
    salvaJ(); somConquista(true);
    faixa(`🤝 Aliança [${tag}] criada!${primeira ? ' +💎 50' : ''}`, 0);
    painelAlianca();
  };
}
