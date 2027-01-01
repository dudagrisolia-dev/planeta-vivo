// ---------- Mini-missões dos moradores (início turbilhão, rodada 2) ----------
// Balões redondos aparecem em cima de moradores que passeiam pelo distrito. Cada um é uma ação de segundos
// com prêmio pequeno: conversar, levar material para a obra, consertar luminária, identificar um bicho, ouvir uma ideia,
// ajudar o Seu Damião com sementes, limpar um cantinho. Não são obrigações: são oportunidades enquanto o resto acontece.
// Balões desenhados pelo GPT (img/npc-mis/*.webp, 12 sprites: 7 usados aqui, os outros para os eventos do distrito).
const NPC_NOMES = ['Ana', 'Joca', 'Rita', 'Tião', 'Bia', 'Caio', 'Dora', 'Enzo', 'Fátima', 'Gui', 'Iris', 'Lu', 'Maré', 'Nino', 'Otávio', 'Preta', 'Rafa', 'Sol', 'Teca', 'Vini'];
const NPC_BICHOS = [
  ['🦋', 'uma borboleta', 0, ['Inseto', 'Ave', 'Réptil'], 'borboleta', 'Borboletas são insetos: 6 patas, 4 asas, e polinizam as flores.'],
  ['🐸', 'uma perereca', 1, ['Réptil', 'Anfíbio', 'Peixe'], 'perereca', 'Pererecas são anfíbios: vivem entre a água e a terra e respiram também pela pele.'],
  ['🐦', 'um bem-te-vi', 2, ['Inseto', 'Mamífero', 'Ave'], 'bem-te-vi', 'O bem-te-vi é uma ave: tem penas, bico e põe ovos.'],
  ['🍄', 'um cogumelo', 1, ['Planta', 'Fungo', 'Bactéria'], 'cogumelo', 'Cogumelos são fungos, não plantas: não fazem fotossíntese e reciclam a matéria morta do solo.'],
  ['🕷️', 'uma aranha', 0, ['Aracnídeo', 'Inseto', 'Crustáceo'], 'aranha', 'Aranhas são aracnídeos: têm 8 patas. Insetos têm 6.'],
  ['🐌', 'um caramujo', 2, ['Inseto', 'Anfíbio', 'Molusco'], 'caramujo', 'Caramujos são moluscos, parentes dos polvos e das ostras.'],
  ['🦎', 'um calango', 0, ['Réptil', 'Anfíbio', 'Mamífero'], 'calango', 'O calango é um réptil: pele com escamas e gosta de tomar sol.'],
  ['🐝', 'uma abelha sem ferrão', 1, ['Ave', 'Inseto', 'Aracnídeo'], 'abelha-sem-ferrao', 'As abelhas sem ferrão são insetos nativos do Brasil e ótimas polinizadoras.']];
const NPC_IDEIAS = ['Que tal uma horta comunitária perto da praça?', 'Podíamos pintar um mural com os bichos da reserva.', 'Vamos fazer uma roda de histórias depois do jantar?', 'Uma caixa de troca de livros no refeitório!', 'Bancos de madeira reciclada embaixo das árvores.', 'Um varal de luzes na rua principal para a noite.'];
const NPC_TIPOS = {
  conversa: { ic: 'img/npc-mis/conversar.webp', r: () => ({ cred: 6 }), txt: () => ['Liderança, posso te contar uma coisa? Hoje eu vi o nascer do sol pelos espelhos. Foi lindo.', 'Sabe que aqui eu durmo melhor do que na Terra?', 'Obrigada por cuidar da gente.', 'Estou aprendendo a cuidar das mudas com o Seu Damião!'][Math.floor(Math.random() * 4)] },
  material: { ic: 'img/npc-mis/materiais.webp', r: () => ({ metal: 3, madeira: 2 }), txt: () => (J.obras || []).length ? 'Me ajuda a levar essas placas até a obra? Com ajuda ela termina mais rápido!' : 'Me ajuda a levar essas placas até o depósito? Sozinho é pesado!' },
  luz: { ic: 'img/npc-mis/luminaria.webp', r: () => ({ cred: 8 }), txt: () => 'A luminária da minha rua está piscando. Dá uma força?' },
  especie: { ic: 'img/npc-mis/especie.webp', r: () => ({ polen: 4 }), txt: () => 'Achei um ser vivo diferente no jardim! Você sabe o que é?' },
  ideia: { ic: 'img/npc-mis/ideia.webp', r: () => ({ polen: 3, cristais: 2 }), txt: () => 'Tive uma ideia para o distrito: ' + NPC_IDEIAS[Math.floor(Math.random() * NPC_IDEIAS.length)] },
  sementes: { ic: 'img/npc-mis/muda_murcha.webp', r: () => ({ madeira: 4 }), txt: () => 'O Seu Damião pediu sementes de feijão. Pode levar esse saquinho pra ele?', so: () => (J.herois || []).includes('damiao') },
  limpeza: { ic: 'img/npc-mis/reparo.webp', r: () => ({ cred: 5, metal: 1 }), txt: () => 'Bora limpar esse cantinho? Tem sucata da obra antiga por aqui.' }
};
const npcAtivas = {};   // id -> { tipo, nome }
let npcSeq = 0, npcProx = Date.now() + 15e3, npcObras = 0, npcObraT = 0;
const npcMax = () => (J.obras || []).length ? 3 : 2;
const npcObraLibre = () => (J.obras || []).some(o => o.fim > Date.now());
function npcNovo(tipo) {
  if (!setorCtl || !setorCtl.npcMis) return;
  const livres = Object.keys(NPC_TIPOS).filter(k => (!NPC_TIPOS[k].so || NPC_TIPOS[k].so()) && !Object.values(npcAtivas).some(a => a.tipo === k));
  tipo = tipo || livres[Math.floor(Math.random() * livres.length)]; if (!tipo) return;
  const id = 'm' + (++npcSeq), ic = NPC_TIPOS[tipo].ic;
  Promise.resolve(setorCtl.npcMis(id, ic)).then(ok => { if (ok !== false) npcAtivas[id] = { tipo, nome: NPC_NOMES[Math.floor(Math.random() * NPC_NOMES.length)] }; });
}
// ritmo: nos primeiros 20 min de conta, um balão a cada 20–35 s; depois, a cada 1–2 min
setInterval(() => { try {
  if (!document.getElementById('setor') || !setorCtl || !(J.mods || []).includes('alojamento') || document.querySelector('#revela,.rv-cap,#dlg-wos')) return;
  const nObras = (J.obras || []).length;
  if (nObras > npcObras && Object.keys(npcAtivas).length < npcMax() && !Object.values(npcAtivas).some(a => a.tipo === 'material')) { npcNovo('material');
    if (!J.npcObraDica) { J.npcObraDica = true; salvaJ(); setTimeout(() => falaF('Enquanto a obra sobe, tem morador pedindo ajuda: toque no balão 📦!'), 1500); } }
  npcObras = nObras;
  if (npcObraLibre() && !Object.values(npcAtivas).some(a => a.tipo === 'material') && Date.now() - (npcObraT || 0) > 25e3 && Object.keys(npcAtivas).length < npcMax()) { npcObraT = Date.now(); npcNovo('material'); }
  if (Date.now() < npcProx || Object.keys(npcAtivas).length >= npcMax()) return;
  const novato = Date.now() - (J.criado || (J.resg && J.resg.t0) || 0) < 20 * 60e3;
  npcProx = Date.now() + (novato ? 20e3 + Math.random() * 15e3 : 60e3 + Math.random() * 60e3); npcNovo();
} catch (e) { } }, 4000);

function npcToque(id) {
  if (id === 'aux') return painelAux();
  if (id === 'solar') return solarConserto();
  if (id[0] === 'e') return evToque(id);
  const A = npcAtivas[id]; if (!A) return; const T = NPC_TIPOS[A.tipo];
  A.ret = A.ret || 1 + Math.floor(Math.random() * 8);   // retrato do morador (8 do kit)
  document.querySelectorAll('.nm-ov').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'hw-sh nm-ov';
  let corpo = '';
  if (A.tipo === 'especie') { const B = NPC_BICHOS[Math.floor(Math.random() * NPC_BICHOS.length)]; A.b = B;
    corpo = mjCena('lupa-cena.webp', `<img class="nm-bicho" src="${MJ}bicho-${B[4]}.webp" alt="">`) + `<p class="nm-q">É ${B[1]}. De que grupo é esse ser vivo?</p><div class="nm-ops">${B[3].map((o, i) => `<button class="mj-resp" data-i="${i}">${o}</button>`).join('')}</div>`; }
  else if (A.tipo === 'material') corpo = mjCena('material-cena.webp', mjSprH('material-levanta.webp', 6, 'nm-obj mj-lev')) + mjSegura('Segure para carregar');
  else if (A.tipo === 'sementes') corpo = mjCena('sementes-cena.webp', `<img class="nm-obj mj-saco" src="${MJ}sementes-saquinho.webp" alt="">`) + mjSegura('Segure para levar');
  else if (A.tipo === 'luz') corpo = `<div class="nm-palco">${mjSprH('luminaria-estados.webp', 4, 'nm-alvo mj-luz')}<small>Toque na luminária para consertar</small></div>`;
  else if (A.tipo === 'limpeza') corpo = `<div class="nm-palco">${mjSprH('limpeza-estados.webp', 5, 'nm-alvo mj-limpa')}<small>Toque para limpar</small></div>`;
  else corpo = mjCena(A.tipo === 'ideia' ? 'ideia-cena.webp' : 'conversa-cena.webp') + `<button class="nm-bt nm-ok">${A.tipo === 'ideia' ? 'Boa ideia!' : 'Conversar'}</button>`;
  ov.innerHTML = `<div class="nm-cx mj-moldura"><div class="nm-top"><span class="nm-ic nm-ret"><img src="${MJ}morador-0${A.ret}.webp" alt=""></span><b>${A.nome}</b><button class="pr-x nm-x">✕</button></div><p class="nm-fala">“${T.txt()}”</p>${corpo}<div class="nm-r">Prêmio: ${Object.entries(T.r()).map(([k, v]) => `<img src="${rvIcSrc(k)}" alt="">${v}`).join(' ')}</div></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  const fecha = () => ov.remove(); ov.querySelector('.nm-x').onclick = fecha; ov.onclick = e => { if (e.target === ov) fecha(); };
  const conclui = (extra, msg, fxEl) => {
    if (fxEl) mjEfeito(fxEl, 'acerto');
    setTimeout(() => { fecha(); delete npcAtivas[id]; const pos = setorCtl && setorCtl.npcMisFim ? setorCtl.npcMisFim(id) : null;
      const r = Object.assign(T.r(), extra || {}); Promise.resolve(pos).then(p => { conta('npcMis'); if (A.tipo === 'sementes') ganhaAf('damiao'); premioEm(r, p); });
      if (A.tipo === 'material' || A.tipo === 'limpeza') obraAjuda();   // ajudar a obra adianta o prédio de verdade
      try { somConquista(); } catch (e) { } if (msg) setTimeout(() => falaF(msg), 500); }, fxEl ? 520 : 0);
  };
  const ok = ov.querySelector('.nm-ok'); if (ok) ok.onclick = () => conclui(null, A.tipo === 'ideia' ? 'Ideias dos moradores deixam o distrito mais vivo!' : null, ok);
  const seg = ov.querySelector('.nm-seg'); if (seg) { const lev = ov.querySelector('.mj-lev'), saco = ov.querySelector('.mj-saco');
    mjLigaSegura(seg, 1300, k => { if (lev) mjFrame(lev, 6, Math.min(5, Math.floor(k * 6))); if (saco) saco.style.transform = `translateY(${-k * 40}px) rotate(${Math.sin(k * 12) * 6}deg)`; },
      () => conclui(null, A.tipo === 'sementes' ? 'O Seu Damião agradece! 🌱' : null, lev || saco)); }
  const alvo = ov.querySelector('.nm-alvo'); if (alvo) { const luz = A.tipo === 'luz', N = luz ? 4 : 5; let n = 0;
    alvo.onclick = () => { if (n >= N - 1) return; n++; mjFrame(alvo, N, n); mjEfeito(alvo, luz ? 'faisca' : 'poeira'); alvo.classList.remove('pulo'); void alvo.offsetWidth; alvo.classList.add('pulo'); try { somClique(); } catch (e) { }
      if (n >= N - 1) conclui(null, luz ? 'Rua iluminada de novo! 💡' : 'Cantinho limpo! ✨', alvo); }; }
  ov.querySelectorAll('.nm-ops button').forEach(b => b.onclick = () => { const certo = +b.dataset.i === A.b[2]; mjMarcaResp([...ov.querySelectorAll('.nm-ops button')], A.b[2], b);
    const p = document.createElement('p'); p.className = 'nm-info'; p.textContent = (certo ? "Isso! " : "Quase! ") + A.b[5]; b.closest('.nm-cx').insertBefore(p, ov.querySelector('.nm-r'));
    const bt = document.createElement('button'); bt.className = 'nm-bt'; bt.textContent = 'Pegar prêmio'; bt.onclick = () => conclui(certo ? { polen: 2 } : null); b.closest('.nm-cx').insertBefore(bt, ov.querySelector('.nm-r')); });
}
if (/[?&]teste/.test(location.search)) setTimeout(() => { window.__pv = window.__pv || {}; Object.assign(window.__pv, { npc: t => npcNovo(t), npcT: () => Object.keys(npcAtivas)[0] && npcToque(Object.keys(npcAtivas)[0]) }); }, 0);
function falaF(fala) {   // só a fala da Faísca, sem mexer na barra de missão
  const st = document.getElementById('setor'); if (!st) return; let f = st.querySelector('.s-fala'); if (!f) { f = document.createElement('div'); f.className = 's-fala'; st.appendChild(f); }
  f.innerHTML = `<i>${robo(J.cor)}</i><span>${fala}</span>`; f.classList.remove('sai'); void f.offsetWidth; f.classList.add('on'); clearTimeout(f.tm); f.tm = setTimeout(() => f.classList.remove('on'), 4500); f.onclick = () => f.classList.remove('on');
}
function obraAjuda() {   // mini-missão de obra: adianta a obra que falta menos (30 s ou 20% do que falta, o que for maior)
  const O = (J.obras || []).filter(o => o.fim > Date.now()); if (!O.length) return; const o = O.reduce((a, b) => a.fim < b.fim ? a : b), resta = o.fim - Date.now();
  const menos = Math.min(resta, Math.max(30e3, resta * .2)); o.fim -= menos; salvaJ(); try { verificaObras(); } catch (e) { }
  setTimeout(() => faixa(`⏩ A ajuda adiantou a obra ${Math.round(menos / 60e3) >= 1 ? 'em ' + Math.round(menos / 60e3) + ' min' : 'em ' + Math.round(menos / 1000) + ' s'}!`, 0), 900);
}
