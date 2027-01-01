// ---------- robozinho ----------
// Faísca V2: quatro formas robóticas (cobre, cerâmica e teal), com expressões normal / feliz / preocupada
const MODELOS = ['cachorro', 'capivara', 'arara', 'gato'];
const formaFaisca = () => MODELOS.includes(J.modelo) ? J.modelo : 'cachorro';   // modelos antigos (cores) viram o cachorro
const EXPR_F = { feliz: 'feliz', orgulhosa: 'feliz', animada: 'feliz', preocupada: 'preocupada', triste: 'preocupada', alerta: 'preocupada', brava: 'preocupada' };
function robo(cor, cls = '', expr = 'normal') {
  return `<img class="faisca ${cls}" src="img/faisca2/${formaFaisca()}-${EXPR_F[expr] || 'normal'}.webp" alt="Faísca" style="width:100%;height:auto;display:block">`;
}

// ---------- retrato da Comandante ----------
function comandante() {
  return `<svg viewBox="0 0 120 120" class="cmd-svg">
    <defs><linearGradient id="cmdFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a55"/><stop offset="1" stop-color="#0d2329"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#cmdFundo)"/>
    <g stroke="rgba(127,224,210,.12)" stroke-width="1">${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 16}" x2="120" y2="${i * 16}"/>`).join('')}</g>
    <path d="M30 34 Q32 10 60 10 Q88 10 90 34 L92 60 Q86 46 80 40 L40 40 Q34 46 28 60 Z" fill="#2b1d16"/>
    <circle cx="60" cy="10" r="9" fill="#2b1d16"/>
    <path d="M60 12 Q74 14 82 26" stroke="#8a8f94" stroke-width="3" fill="none"/>
    <path d="M14 120 Q18 90 60 88 Q102 90 106 120 Z" fill="#1f2e4a"/>
    <path d="M44 90 L60 106 L76 90" fill="none" stroke="#3fb8a8" stroke-width="5"/>
    <rect x="80" y="100" width="14" height="9" rx="2" fill="#e0a93a"/><path d="M84 104.5 l3 -3 l3 3 l-3 3z" fill="#1f2e4a"/>
    <rect x="22" y="98" width="16" height="4" rx="2" fill="#3fb8a8"/><rect x="22" y="104" width="12" height="4" rx="2" fill="#3fb8a8"/>
    <rect x="52" y="74" width="16" height="18" rx="6" fill="#c98d63"/>
    <ellipse cx="60" cy="52" rx="25" ry="29" fill="#c98d63"/>
    <path d="M35 40 Q40 22 60 22 Q80 22 85 40 Q72 30 60 31 Q46 30 35 40 Z" fill="#2b1d16"/>
    <path d="M42 45 l12 2 M78 45 l-12 2" stroke="#2b1d16" stroke-width="3" stroke-linecap="round"/>
    <g class="cmd-olhos"><ellipse cx="49" cy="53" rx="3.2" ry="3.4" fill="#1f2d33"/><ellipse cx="71" cy="53" rx="3.2" ry="3.4" fill="#1f2d33"/></g>
    <path d="M57 58 Q60 64 63 58" stroke="#a46a43" stroke-width="1.8" fill="none"/>
    <g class="cmd-boca"><path class="fechada" d="M52 68 Q60 70 68 68" stroke="#6b2f24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse class="aberta" cx="60" cy="69" rx="6" ry="3.6" fill="#6b2f24"/></g>
    <path d="M33 50 Q28 38 38 30" stroke="#26363c" stroke-width="3.5" fill="none"/>
    <rect x="28" y="46" width="8" height="14" rx="4" fill="#26363c"/>
    <path d="M32 60 Q34 72 48 72" stroke="#26363c" stroke-width="2.5" fill="none"/><circle cx="49" cy="72" r="2.6" fill="#3fb8a8"/>
  </svg>`;
}

// ---------- avatar do jogador ----------
const AV = {
  pele: ['#f6d2b8', '#e8b48f', '#c98d63', '#a46a43', '#7a4a2c', '#4f2f1c'],
  cabelo: ['curto', 'longo', 'cacheado', 'blackpower', 'coque', 'raspado'],
  corCab: ['#2b1d16', '#5a3a22', '#a5682a', '#e0b86a', '#c7c7c7', '#7a5fe0'],
  roupa: ['#2f8f83', '#4c9be0', '#d0574d', '#e0a93a', '#b05fd0', '#26363c']
};
const NOME_CAB = { curto: 'Curto', longo: 'Longo', cacheado: 'Cacheado', blackpower: 'Black power', coque: 'Coque', raspado: 'Raspado' };
if (!J.av) J.av = { pele: 2, cabelo: 0, corCab: 0, oculos: false, roupa: 0 };
// foto do jogador ou arte de um personagem; senão, o bonequinho desenhado
function avatar(a, tam = 120) {
  if (J.foto) return `<img class="av-foto" src="${J.foto}" alt="" style="width:${tam}px;height:${tam}px;border-radius:50%;object-fit:cover;object-position:${J.foto.startsWith('data:') ? 'center' : '50% 12%'};display:block;background:#d9e6e8">`;
  return avatarDesenho(a, tam);
}
function avatarDesenho(a, tam = 120) {
  const pele = AV.pele[a.pele], cc = AV.corCab[a.corCab], roupa = AV.roupa[a.roupa], estilo = AV.cabelo[a.cabelo];
  const atras = {
    longo: `<path d="M28 58 Q26 112 40 120 L80 120 Q94 112 92 58 Z" fill="${cc}"/>`,
    blackpower: `<circle cx="60" cy="48" r="38" fill="${cc}"/>`,
    cacheado: [[34,40],[44,28],[60,24],[76,28],[86,40],[30,56],[90,56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${cc}"/>`).join(''),
    coque: `<circle cx="60" cy="16" r="13" fill="${cc}"/>`
  }[estilo] || '';
  const frente = {
    curto: `<path d="M32 50 Q34 22 60 22 Q86 22 88 50 Q78 36 60 36 Q42 36 32 50 Z" fill="${cc}"/>`,
    longo: `<path d="M32 54 Q32 22 60 22 Q88 22 88 54 Q80 34 60 34 Q40 34 32 54 Z" fill="${cc}"/>`,
    cacheado: `<path d="M34 48 Q40 30 60 30 Q80 30 86 48 Q74 40 60 40 Q46 40 34 48Z" fill="${cc}"/>`,
    blackpower: '',
    coque: `<path d="M33 50 Q35 24 60 24 Q85 24 87 50 Q76 36 60 36 Q44 36 33 50 Z" fill="${cc}"/>`,
    raspado: `<path d="M35 46 Q38 26 60 26 Q82 26 85 46 Q72 38 60 38 Q48 38 35 46 Z" fill="${cc}" opacity=".55"/>`
  }[estilo];
  const ocl = a.oculos ? `<g fill="none" stroke="#1f2d33" stroke-width="2.4"><circle cx="49" cy="56" r="8"/><circle cx="71" cy="56" r="8"/><path d="M57 56 h6"/></g>` : '';
  return `<svg viewBox="0 0 120 130" width="${tam}" height="${tam * 130 / 120}">
    <circle cx="60" cy="62" r="58" fill="#cfe6e3"/>
    ${atras}
    <path d="M22 130 Q24 96 60 94 Q96 96 98 130 Z" fill="#f4f7f8"/>
    <path d="M48 96 L60 116 L72 96 Z" fill="${roupa}"/>
    <path d="M48 96 L56 130 M72 96 L64 130" stroke="#c7d0d4" stroke-width="2"/>
    <rect x="52" y="78" width="16" height="18" rx="6" fill="${pele}"/>
    <ellipse cx="60" cy="56" rx="27" ry="30" fill="${pele}"/>
    <ellipse cx="33" cy="58" rx="5" ry="7" fill="${pele}"/><ellipse cx="87" cy="58" rx="5" ry="7" fill="${pele}"/>
    ${frente}
    <circle cx="49" cy="57" r="3.4" fill="#1f2d33"/><circle cx="71" cy="57" r="3.4" fill="#1f2d33"/>
    <circle cx="50" cy="56" r="1" fill="#fff"/><circle cx="72" cy="56" r="1" fill="#fff"/>
    <path d="M52 70 Q60 76 68 70" stroke="#7a3b2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="43" cy="66" rx="4" ry="2.4" fill="#ff8fb0" opacity=".5"/><ellipse cx="77" cy="66" rx="4" ry="2.4" fill="#ff8fb0" opacity=".5"/>
    ${ocl}
    <rect x="76" y="104" width="12" height="8" rx="2" fill="${roupa}"/>
  </svg>`;
}
function editorAvatar(cont, aoMudar) {
  const linha = (rot, html) => `<div class="av-l"><span>${rot}</span><div class="av-o">${html}</div></div>`;
  const bolas = (lista, chave) => lista.map((c, i) => `<i data-k="${chave}" data-i="${i}" style="background:${c}" class="${J.av[chave] === i ? 'on' : ''}"></i>`).join('');
  const ARTES = ['img/heroi-lia.webp?v=2', 'img/heroi-tome.webp?v=2', 'img/heroi-jaci.webp?v=2', 'img/heroi-damiao.webp?v=2', 'img/heroi-iara.webp', 'img/rosto-orgulhosa.webp', 'img/faisca-classico.webp', 'img/faisca-azul.webp'];
  let aba = J.foto ? (J.foto.startsWith('data:') ? 'foto' : 'arte') : 'desenho';
  const desenha = () => {
    const abas = `<div class="av-abas">${[['foto', '📷 Minha foto'], ['arte', '🎨 Personagem'], ['desenho', '✏️ Montar']].map(([k, n]) => `<button data-aba="${k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (aba !== 'desenho') {
      cont.innerHTML = `<div class="av-prev">${avatar(J.av, 110)}</div>` + abas + (aba === 'foto'
        ? `<label class="btn av-up">Escolher foto do celular<input type="file" accept="image/*" hidden></label><p class="mm-p">A foto fica só no seu perfil do jogo.</p>`
        : `<div class="av-artes">${ARTES.map(u => `<img src="${u}" data-u="${u}" class="${J.foto === u ? 'on' : ''}" alt="">`).join('')}</div>`);
      liga(); return;
    }
    cont.innerHTML = `<div class="av-prev">${avatarDesenho(J.av, 110)}</div>` + abas +
      linha('Pele', bolas(AV.pele, 'pele')) +
      linha('Cabelo', AV.cabelo.map((c, i) => `<b data-k="cabelo" data-i="${i}" class="${J.av.cabelo === i ? 'on' : ''}">${NOME_CAB[c]}</b>`).join('')) +
      linha('Cor do cabelo', bolas(AV.corCab, 'corCab')) +
      linha('Camiseta', bolas(AV.roupa, 'roupa')) +
      linha('Óculos', `<b data-k="oculos" data-i="0" class="${!J.av.oculos ? 'on' : ''}">Sem</b><b data-k="oculos" data-i="1" class="${J.av.oculos ? 'on' : ''}">Com</b>`);
    liga();
    cont.querySelectorAll('[data-k]').forEach(e => e.onclick = () => {
      const k = e.dataset.k, i = +e.dataset.i;
      J.av[k] = k === 'oculos' ? i === 1 : i; J.foto = null; salvaJ(); desenha(); aoMudar && aoMudar();
    });
  };
  function liga() {
    cont.querySelectorAll('.av-abas button').forEach(b => b.onclick = () => { aba = b.dataset.aba; if (aba === 'desenho') { J.foto = null; salvaJ(); aoMudar && aoMudar(); } desenha(); });
    cont.querySelectorAll('.av-artes img').forEach(im => im.onclick = () => { J.foto = im.dataset.u; salvaJ(); desenha(); aoMudar && aoMudar(); });
    const inp = cont.querySelector('.av-up input');
    if (inp) inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const img = new Image(); img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = 256; const l = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, 256, 256);
        J.foto = c.toDataURL('image/jpeg', .82); URL.revokeObjectURL(img.src); salvaJ(); desenha(); aoMudar && aoMudar();
      }; img.src = URL.createObjectURL(f);
    };
  }
  desenha();
}

// ---------- recompensas ----------
function hud() {
  const lim = 100;
  document.getElementById('xpBar').style.width = Math.min(100, J.xp % lim) + '%';
  document.getElementById('cred').textContent = J.cred;
  const prof = J.profissao ? PROF[J.profissao].um.toLowerCase() : 'líder';
  document.getElementById('nomePesq').textContent = `${J.nome ? J.nome + ' · ' : ''}${prof} · nível ${J.nivel}`;
  const sv = document.getElementById('sobrev'); if (sv) sv.textContent = J.sobreviventes || 0;
  const fa = document.getElementById('fotoAv'); if (fa) fa.innerHTML = avatar(J.av, 44);
}
function ganha(xp, cred) {
  J.xp += xp; J.cred += cred;
  const nn = nivelJog(); if (J.fase === 'fim1' && nn > (J.nivel || 1)) { J.nivel = nn; setTimeout(atualizaO2, 50); try { B.est.nivel = Math.max(B.est.nivel || 1, nn); B.salva(); B.montaParedes && B.montaParedes(); } catch (e) {} J.cristais = (J.cristais || 0) + 10 * nn; J.polen = (J.polen || 0) + 20; correio('sistema', `Nível ${nn} alcançado!`, `A Comandante mandou um presente pelo seu avanço. Agora o reator pode ir até o nível ${nn}.`, { polen: 20, acel15: 1 }); setTimeout(() => { somConquista(true); aviso(`⭐ Nível ${nn}! +💎 ${10 * nn}. O reator agora pode ir até o nível ${nn}.`); }, 1200); }
  salvaJ(); hud();
  const g = document.createElement('div'); g.className = 'ganho';
  g.innerHTML = `+${xp} XP  ${MOEDA} +${cred}`;
  app.appendChild(g); setTimeout(() => g.remove(), 1500);
}

