// ---------- heróis: liberados ao religar módulos ----------
const HEROIS = {
  lia: { nome: 'Lia Moraes', prof: 'Pesquisadora', mod: 'laboratorio', modNome: 'Laboratório', hab: 'Descobertas 20% mais rápidas', fala: 'Laboratório ligado! Mal posso esperar para descobrir o que vive lá fora.' },
  jaci: { nome: 'Jaci Arruda', prof: 'Engenheira', mod: 'oficina', modNome: 'Oficina', hab: 'Religa módulos 30% mais rápido', fala: 'Oficina funcionando! Agora nada fica quebrado por muito tempo.' },
  tome: { nome: 'Dr. Tomé Siqueira', prof: 'Médico', mod: 'enfermaria', modNome: 'Enfermaria', hab: 'A saúde da equipe cai mais devagar', fala: 'Enfermaria pronta. Ninguém fica para trás enquanto eu estiver aqui.' },
  damiao: { nome: 'Seu Damião', prof: 'Agricultor', mod: 'estufa', modNome: 'Estufa', hab: 'A estufa produz mais comida', fala: 'Terra boa, água e paciência. A estufa vai dar fruto, pode confiar.' },
  iara: { nome: 'Iara Lins', prof: 'Piloto', mod: 'hangar', modNome: 'Hangar', hab: 'Voo rasante: drones 20% mais fortes na exploração', fala: 'Prometo: nenhum drone fica para trás. Nem nenhum bichinho.' },
  bento: { nome: 'Bento Nascimento', prof: 'Cozinheiro', mod: 'refeitorio', modNome: 'Refeitório', rar: 'R', hab: 'Cozinha eficiente: o refeitório economiza ainda mais comida', fala: 'Panela no fogo e mesa posta! Aqui ninguém come sozinho.' },
  cida: { nome: 'Cida', prof: 'Psicóloga', mod: 'escuta', modNome: 'Sala de Escuta', hab: 'A turma se recupera mais rápido dos sustos', fala: 'Pode entrar, a porta está sempre aberta. Aceita um chazinho?' }
};
Object.values(HEROIS).forEach(H => { H.rar = H.rar || 'SR'; });
// ---------- pistas: cada herói é descoberto juntando pistas (no lugar dos fragmentos) ----------
const PISTA_META = { R: 5, SR: 12, SSR: 30 };
const PISTAH = {
  lia: ['Um caderno de campo molhado, cheio de desenhos de bactérias, esquecido na bancada.', 'Um tubo de água de rio com uma etiqueta: "Belém, igarapé, coleta nº 1".', 'Alguém deixou um bilhete no microscópio: "não mexam no foco, estou quase lá!".', 'Um par de botas de borracha com lama da Amazônia ainda seca na sola.'],
  tome: ['Um estetoscópio antigo, gasto de tanto uso, pendurado na porta da enfermaria.', 'Um caderno com nomes escritos à mão, página após página.', 'Um cheiro de café forte e um recado: "bebeu água hoje?".', 'Uma foto de um posto de saúde em Salvador, com uma fila ao amanhecer.'],
  jaci: ['Uma chave inglesa com um nome gravado: "Dona Lurdes".', 'Um motor de drone desmontado com perfeição sobre a mesa.', 'Marcas de graxa em forma de mão no painel do reator.', 'Um grampo de cabelo torto enfiado num cano consertado.'],
  damiao: ['Um saquinho de sementes de feijão com a letra caprichada: "da família".', 'Uma muda que cresce mais forte que as outras, como se alguém conversasse com ela.', 'Um chapéu de palha pendurado na estufa.', 'Um regador remendado com fita, ainda úmido.'],
  iara: ['Um mapa de rotas aéreas com rios da Amazônia marcados a caneta.', 'Um drone que voltou sozinho, com um adesivo de coração.', 'Um casaco de piloto com o cheiro de combustível.', 'Uma gravação no rádio: "aqui é a Iara, alguém na escuta?".'],
  bento: ['Um avental dobrado com uma estrela bordada no bolso.', 'Cheiro de feijão temperado vindo do terraço.', 'Um caderno de receitas: "comida de órbita, mas com gosto de casa".', 'Um banco a mais em cada mesa, como quem espera mais gente.'],
  cida: ['Uma caneca de chá ainda morna na sala vazia.', 'Duas poltronas viradas uma para a outra, como quem espera alguém para conversar.', 'Um caderno com uma frase na capa: "cada um no seu tempo".', 'Moradores comentam baixinho sobre "a senhora do casaco lilás" que sempre tem uma palavra boa.']
};
const metaPista = h => PISTA_META[HEROIS[h].rar] || 12;
const pistasDe = h => (J.pistas || {})[h] || 0;
function ganhaPista(h, n = 1, silencio) {
  if (!HEROIS[h] || (J.herois || []).includes(h) || J.fase !== 'fim1') return;
  J.pistas = J.pistas || {}; const antes = pistasDe(h), meta = metaPista(h);
  J.pistas[h] = Math.min(meta, antes + n); salvaJ();
  const L = PISTAH[h] || [], fase = q => Math.floor(q / meta * L.length);
  if (J.pistas[h] >= meta) {
    if ((J.mods || []).includes(HEROIS[h].mod)) setTimeout(() => revelaHeroi(h), 1200);
    else if (!silencio) aviso(`🔍 Todas as pistas de ${HEROIS[h].nome}! Construa: ${HEROIS[h].modNome}`);
  } else if (!silencio) {
    if (fase(J.pistas[h]) > fase(antes) || antes === 0) setTimeout(() => aviso(`🔍 Nova pista (${J.pistas[h]}/${meta}): ${L[Math.min(L.length - 1, fase(J.pistas[h]))]}`), 900);
    else aviso(`🔍 +${n} pista de um herói misterioso (${J.pistas[h]}/${meta})`);
  }
}
const HEROI_DO = mod => Object.keys(HEROIS).find(k => HEROIS[k].mod === mod);
function revelaHeroi(h, depois) {
  const H = HEROIS[h]; J.herois = J.herois || []; if (!J.herois.includes(h)) J.herois.push(h); salvaJ();
  document.querySelectorAll('.hw-sh,.pq-ov,.ob-ov,.ta-ov,#painel-herois,#predio').forEach(x => x.remove());   // a comemoração não abre por cima de outro painel
  const ov = document.createElement('div'); ov.id = 'revela';
  ov.innerHTML = `<div class="rv-raios"></div><div class="rv-tag">NOVO HERÓI!</div><img class="rv-img" src="img/heroi-${h}${(FICHA[h] || {}).anim ? '-anim.webp' : '.webp?v=2'}" alt="${H.nome}">
    <div class="rv-card"><b>${H.nome}</b><span>${H.prof}</span><div class="rv-hab">⭐ ${H.hab}</div><button class="btn">Recrutar</button></div>`;
  (document.getElementById('setor') || app).appendChild(ov);
  ganha(40, 10);
  ov.querySelector('button').onclick = () => { ov.remove(); dialogo(h, H.fala, depois); };
}
function painelHerois() {
  J.herois = J.herois || [];
  const ov = document.createElement('div'); ov.id = 'painel-herois';
  ov.innerHTML = `<div class="ph-tit">Heróis do distrito</div><div class="ph-grade">${Object.entries(HEROIS).map(([k, H]) => {
    const tem = J.herois.includes(k);
    const q = pistasDe(k), m = metaPista(k);
    return `<div class="ph-c${tem ? '' : ' bloq'}" data-h="${k}"><i class="ph-r r-${H.rar}">${H.rar}</i><img src="img/heroi-${k}.webp?v=2" alt=""><b>${tem ? H.nome : '???'}</b><span>${tem ? H.prof + ' · ' + H.hab : `🔍 Pistas ${q}/${m}`}</span>${tem ? '' : `<div class="ph-bar"><i style="width:${100 * q / m}%"></i></div>`}</div>`;
  }).join('')}</div><button class="btn claro">Fechar</button>`;
  document.getElementById('setor').appendChild(ov);
  ov.querySelector('button').onclick = () => ov.remove();
  ov.querySelectorAll('.ph-c:not(.bloq)').forEach(c => c.onclick = () => fichaHeroi(c.dataset.h));
  ov.querySelectorAll('.ph-c.bloq').forEach(c => c.onclick = () => dossie(c.dataset.h));
}
function dossie(h) {
  const H = HEROIS[h], L = PISTAH[h] || [], q = pistasDe(h), m = metaPista(h), vistas = q ? Math.min(L.length, Math.floor(q / m * L.length) + 1) : 0;
  const ov = document.createElement('div'); ov.id = 'dossie';
  ov.innerHTML = `<div class="ds-c"><div class="ds-t"><img class="ic" src="img/ic/pista.webp" alt=""> Dossiê: herói misterioso <i class="ph-r r-${H.rar}">${H.rar}</i></div>
    <div class="ds-bar"><i style="width:${100 * q / m}%"></i><span>${q}/${m} pistas</span></div>
    ${L.map((t, i) => i < vistas ? `<p>📌 ${t}</p>` : `<p class="tr">🔒 Pista ainda não encontrada</p>`).join('')}
    <p class="ds-d">Onde procurar: turnos ${H.mod === 'refeitorio' ? 'na estufa e no refeitório' : H.mod === 'hangar' ? 'e expedições do hangar' : H.mod === 'escuta' ? 'nos prédios (com a Sala de Escuta construída)' : H.mod === 'oficina' ? 'na oficina' : 'no prédio: ' + H.modNome}.</p>
    <button class="btn claro">Fechar</button></div>`;
  document.getElementById('setor').appendChild(ov); ov.querySelector('button').onclick = () => ov.remove();
}
// ficha do herói, no estilo da tela de heróis do WOS
const FALAS = {
  bento: ['Provou o feijão de hoje? Segredo: paciência e um pouquinho de alho da estufa.', 'Mesa cheia é sinal de estação viva.', 'Se alguém pular o almoço, eu descubro. Sempre descubro.'],
  cida: ['Respira comigo: quatro para dentro, quatro para fora. Viu? Já passou um pouquinho.', 'Ninguém precisa ser forte o tempo todo. Nem aqui no espaço.', 'Hoje a turma riu junto no refeitório. Isso também é sobreviver.'],
  lia: ['Achei uma bactéria que come plástico na amostra de ontem! Ou era sujeira na lente. Vou olhar de novo.', 'Sabia que uma gota d\'água tem mais vida do que a gente consegue contar? Isso me dá esperança.', 'Se você achar uma amostra estranha nas expedições, traz para mim, tá?'],
  tome: ['Bebeu água hoje? Pergunto para todo mundo, não leve para o pessoal.', 'O calor cansa o corpo e a cabeça. Descansar também é trabalho.', 'Hoje ninguém precisou de mim. Esse é o melhor tipo de dia.'],
  jaci: ['O reator fez um barulho esquisito de madrugada. Já resolvi. Acho.', 'Me dá sucata que eu te devolvo um drone. Me dá tempo que eu te devolvo dois.', 'Dona Lurdes, minha chave inglesa, manda lembranças.'],
  damiao: ['As mudas gostam de conversa. Eu converso, elas crescem. Simples assim.', 'Terra boa a gente não acha, a gente faz.', 'Quando a primeira vagem nascer aqui em cima, eu juro que choro.'],
  iara: ['Os drones voltaram inteiros. Agradeci a cada um, como sempre.', 'Lá de cima, a Terra ainda é bonita. A gente tem que lembrar disso.', 'Um dia ainda levo você para dar uma volta de nave. Sem enjoo, prometo.']
};
const PALCO = {'bento': '#d08a3a', 'cida': '#8d6fc9', 'lia': '#428bdf', 'jaci': '#3b7fc8', 'tome': '#c0d7f5', 'damiao': '#4d85d2', 'iara': '#1b5cad'};
const FICHA = {
  bento: { area: 'Culinária', cor: '#d08a3a', origem: 'Recife (PE)', bio: 'Recrutado antes da partida para transformar o que nasce em órbita em comida com gosto de casa. Para ele, refeição é momento de comunidade.', equip: [['comida', 'Panela'], ['folha', 'Temperos da estufa']] },
  cida: { area: 'Psicologia', cor: '#8d6fc9', origem: 'Brasil', bio: 'Psicóloga há mais de 30 anos. Chegou à Estação Semente com um caderno, uma caneca e a certeza de que ninguém atravessa o espaço sozinho.', equip: [['folha', 'Caderno de anotações'], ['comida', 'Chá quentinho']] },
  lia: { area: 'Microbiologia', cor: '#2f8f83', anim: true, animCorpo: true, origem: 'Belém (PA)', bio: 'Cresceu entre os rios da Amazônia coletando água para estudar o que vive nela. Na Estação Semente, procura vida microscópica que ajude a reconstruir o planeta.', equip: [['dna', 'Tablet de DNA'], ['microscopio', 'Microscópio'], ['folha', 'Amostras']], gesto: 'Examina o tablet e comemora uma descoberta.' },
  tome: { area: 'Medicina', cor: '#d0574d', animCorpo: true, origem: 'Salvador (BA)', bio: 'Médico de família por 20 anos. Acredita que cuidar das pessoas é a primeira tecnologia de qualquer colônia.', equip: [['kitmed', 'Kit de primeiros socorros'], ['agua', 'Soro'], ['escudo', 'Proteção']], gesto: 'Ajusta os óculos e sorri quando tudo está bem.' },
  jaci: { area: 'Engenharia', cor: '#e0703a', animCorpo: true, origem: 'Porto Alegre (RS)', bio: 'Consertava motores de barco desde criança. Diz que não existe máquina que não fale com quem sabe ouvir.', equip: [['chave', 'Chave inglesa'], ['engrenagem', 'Peças'], ['caixaferr', 'Caixa de ferramentas']], gesto: 'Gira a ferramenta e cruza os braços, confiante.' },
  damiao: { area: 'Agricultura', cor: '#3f9a55', animCorpo: true, origem: 'Petrolina (PE)', bio: 'Fez o sertão dar fruto com pouca água. Guarda sementes de família como quem guarda histórias.', equip: [['semente', 'Sementes'], ['folha', 'Mudas'], ['comida', 'Colheita']], gesto: 'Cuida de uma muda e sorri orgulhoso.' },
  iara: { area: 'Pilotagem', cor: '#3b6fd0', animCorpo: true, origem: 'Manaus (AM)', bio: 'Pilotava aviões de resgate sobre a floresta. Conhece cada nuvem pelo nome e nunca deixa ninguém para trás.', equip: [['foguete', 'Nave'], ['drone', 'Drones'], ['antena', 'Rádio']], gesto: 'Ajusta os óculos de aviadora antes de decolar.' }
};
// afinidade: corações sobem trabalhando junto; cada coração conta um pedaço da história
const AF_LIM = [0, 3, 8, 15, 25];
const HIST = {
  bento: ['Aprendeu a cozinhar com a avó, numa cozinha onde sempre cabia mais um.', 'Teve um restaurante pequeno que virou cozinha comunitária nas ondas de calor.', 'Inventou uma farofa com sementes da estufa que já virou lenda na estação.', 'Guarda o primeiro prato servido no espaço numa foto colada no fogão.'],
  cida: ['Atendia numa sala pequena com duas poltronas e uma janela para o jardim. Dizia que a planta também escutava.', 'Nas ondas de calor, montou rodas de conversa nas praças para quem tinha perdido a casa.', 'Pinta o cabelo todo mês, faça chuva ou faça sol. "Cuidar de mim também é trabalho", diz.', 'Guarda na caneca um saquinho de chá de cada pessoa que já atendeu. Nunca conta de quem é cada um.'],
  lia: ['Na primeira coleta da vida, aos 9 anos, caiu no rio com o pote na mão. Saiu molhada e com a amostra intacta.', 'Antes do calor, contava espécies novas de bactérias nos igarapés de Belém. Metade delas sumiu em dez anos.', 'Guarda um tubo de água do rio Guamá de 2079. Diz que, um dia, vai devolver ao rio o que ele perdeu.', 'Foi ela quem sugeriu o nome "Semente": "Ninguém salva uma floresta inteira. A gente começa por uma semente."'],
  tome: ['Atendia num posto de saúde em Salvador onde a fila começava antes do sol nascer.', 'Na onda de calor de 2081, montou uma enfermaria numa escola com ventiladores emprestados dos vizinhos.', 'Escreve à mão o nome de cada paciente que cuidou. O caderno já está no terceiro volume.', 'Recusou uma vaga na base orbital principal para ficar com o seu distrito: "Médico vai para onde precisam dele."'],
  jaci: ['Aos 12 anos, consertou o motor do barco do avô com um grampo de cabelo e fita.', 'Trabalhava no porto de Porto Alegre quando as enchentes vieram. Passou três dias religando bombas d\'água.', 'Batizou cada ferramenta com o nome de uma tia. A chave inglesa se chama Dona Lurdes.', 'Projetou o filtro de água da estação. Ficou furiosa quando as cianobactérias o entupiram: virou questão pessoal.'],
  damiao: ['Plantou o primeiro pé de umbu aos 6 anos. A árvore ainda estava de pé quando ele partiu.', 'Fez a roça dar fruto em três anos de seca seguidos usando a água da louça e muita paciência.', 'Trouxe na mala um saquinho de sementes de feijão-de-corda da família, guardadas há quatro gerações.', 'Sonha com o dia em que vai plantar essas sementes num planeta novo e chamar a primeira colheita de "Petrolina".'],
  iara: ['Aprendeu a pilotar com a mãe, em hidroaviões que levavam remédio para comunidades ribeirinhas.', 'Na grande seca de 2084, pousou num rio quase sem água para resgatar uma família inteira.', 'Fala com as naves como se fossem gente. Diz que elas voam melhor quando alguém agradece.', 'Promete que um dia vai pilotar a primeira nave a pousar num planeta vivo. E que vai levar o Faísca junto.']
};
const nivelAf = h => { const p = (J.afinidade || {})[h] || 0; let n = 1; AF_LIM.forEach((l, i) => { if (p >= l) n = i + 1; }); return n; };
function ganhaAf(h, pts = 1) {
  if (!(J.herois || []).includes(h)) return;
  J.afinidade = J.afinidade || {}; const antes = nivelAf(h);
  J.afinidade[h] = (J.afinidade[h] || 0) + pts; salvaJ();
  const depois = nivelAf(h);
  if (depois > antes) setTimeout(() => somConquista(true), 700);
  if (depois > antes) setTimeout(() => dialogo(h, `❤️ Afinidade ${depois}! ${HIST[h][depois - 2]}`), 900);
}
function fichaHeroi(k) {
  const lista = Object.keys(HEROIS).filter(h => (J.herois || []).includes(h));
  let i = Math.max(0, lista.indexOf(k)), aba = 'ficha';
  const ov = document.createElement('div'); ov.id = 'ficha';
  document.getElementById('setor').appendChild(ov);
  const pinta = () => {
    const h = lista[i], H = HEROIS[h], F = FICHA[h] || {}, af = nivelAf(h), pts = (J.afinidade || {})[h] || 0, prox = AF_LIM[af];
    const conversou = (J.conversa || {})[h] === hoje();
    const corpo = aba === 'ficha' ? `<p>${F.bio || ''}</p><p class="fh-o">📍 ${F.origem || ''} · trabalha no ${H.modNome}</p><button class="btn fh-falar" ${conversou ? 'disabled' : ''}>${conversou ? 'Já conversaram hoje' : '💬 Conversar (+1 afinidade)'}</button>`
      : aba === 'hist' ? `<div class="fh-hist">${HIST[h].map((t, n) => af >= n + 2 ? `<div><b>❤️ ${n + 2}</b><span>${t}</span></div>` : `<div class="tr"><b>🔒 ${n + 2}</b><span>Chegue a ${n + 2} corações para descobrir.</span></div>`).join('')}</div>`
      : aba === 'hab' ? `<div class="fh-hab"><b>⭐ ${H.hab}</b><span>Ativa enquanto o ${H.modNome.toLowerCase()} estiver ligado.</span></div><p class="fh-o">${F.gesto || ''}</p>`
      : `<div class="fh-eq">${(F.equip || []).map(([ic, n]) => `<div><img src="img/ic/${ic}.webp" alt=""><span>${n}</span></div>`).join('')}</div>`;
    ov.style.setProperty('--fc', F.cor || '#2f8f83'); ov.classList.toggle('azul', !!F.animCorpo); ov.style.background = F.animCorpo ? `radial-gradient(circle at 50% 38%,${PALCO[h]},${PALCO[h]} 34%,#14304a 92%)` : '';
    ov.innerHTML = `<div class="fh-top"><button class="fh-x">←</button><div><b>${H.nome}</b><span class="fh-tag">${F.area || H.prof}</span></div><span></span></div>
      <div class="fh-palco"><button class="fh-s e" ${lista.length < 2 ? 'hidden' : ''}>‹</button>${F.animCorpo ? `<img class="fh-anim" src="img/corpo-${h}-anim.gif" alt="">` : `<img src="img/corpo-${h}.webp" alt="">`}<button class="fh-s d" ${lista.length < 2 ? 'hidden' : ''}>›</button></div>
      <div class="fh-af">${'❤️'.repeat(af)}${'🤍'.repeat(5 - af)}<span>Afinidade${prox !== undefined ? ` · ${pts}/${prox} para o próximo coração` : ' máxima'}</span></div>
      <div class="fh-st"><div><span>Profissão</span><b>${H.prof}</b></div><div><span>Nível</span><b>${J.nivel || 1}</b></div><div><span>Prédio</span><b>${H.modNome}</b></div></div>
      <div class="fh-abas">${[['ficha', 'Ficha'], ['hist', 'História'], ['hab', 'Habilidade'], ['eq', 'Equipo']].map(([a, n]) => `<button data-a="${a}" class="${a === aba ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="fh-corpo">${corpo}</div>`;
    ov.querySelector('.fh-x').onclick = () => ov.remove();
    const fb = ov.querySelector('.fh-falar');
    if (fb && !fb.disabled) fb.onclick = () => { J.conversa = J.conversa || {}; J.conversa[h] = hoje(); salvaJ(); conta('conversas'); const fr = FALAS[h][Math.floor(Math.random() * FALAS[h].length)]; ov.remove(); const ph = document.getElementById('painel-herois'); if (ph) ph.remove(); dialogo(h, fr, () => ganhaAf(h)); };
    ov.querySelectorAll('.fh-abas button').forEach(b => b.onclick = () => { aba = b.dataset.a; pinta(); });
    ov.querySelector('.fh-s.e').onclick = () => { i = (i + lista.length - 1) % lista.length; pinta(); };
    ov.querySelector('.fh-s.d').onclick = () => { i = (i + 1) % lista.length; pinta(); };
  };
  pinta();
}

