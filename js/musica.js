// Trilha dramática gerada no navegador (Web Audio), sem arquivos de áudio.
(() => {
'use strict';
let ctx = null, mestre = null, reverb = null, timer = null, cenaAtual = 0, intensidade = 0, mudo = false, tocando = false;
try { mudo = localStorage.getItem('pv-mudo') === '1'; } catch (e) {}
const nota = n => 440 * Math.pow(2, (n - 69) / 12);
// Ré menor dramática: Dm, Bb, F, C (e um Gm de suspense)
const ACORDES = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 58]];
const ORDEM = [0, 1, 2, 3, 0, 1, 4, 3];

function prepara() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
  mestre = ctx.createGain(); mestre.gain.value = mudo ? 0 : .0001;
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 3.2, imp = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  reverb.buffer = imp;
  const molhado = ctx.createGain(); molhado.gain.value = .55;
  reverb.connect(molhado); molhado.connect(mestre);
  mestre.connect(comp); comp.connect(ctx.destination);
}
function saida(g) { g.connect(mestre); g.connect(reverb); }

// cordas suaves: senoides e triângulos com ataque lento (sem o som áspero de serra)
function pad(acorde, t, dur, vol) {
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(700 + intensidade * 700, t); filtro.Q.value = .7;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .5); g.gain.linearRampToValueAtTime(0, t + dur + 1.6);
  filtro.connect(g); saida(g);
  for (const n of acorde.slice(1)) for (const [tipo, det, v] of [['triangle', -5, 1], ['sine', 6, .7], ['sine', 0, .35]]) {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = tipo; o.frequency.value = nota(n + (v < .5 ? 12 : 0)); o.detune.value = det; og.gain.value = v;
    // vibrato leve, como cordas
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 4.5 + Math.random(); lg.gain.value = 3; lfo.connect(lg); lg.connect(o.detune);
    o.connect(og); og.connect(filtro); o.start(t); o.stop(t + dur + 2); lfo.start(t); lfo.stop(t + dur + 2);
  }
  // violoncelo grave
  const b = ctx.createOscillator(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = 'triangle'; b.frequency.value = nota(acorde[0] - 12);
  bf.type = 'lowpass'; bf.frequency.value = 400;
  bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(vol * 2.2, t + 1.2); bg.gain.linearRampToValueAtTime(0, t + dur + 1);
  b.connect(bf); bf.connect(bg); saida(bg); b.start(t); b.stop(t + dur + 1.2);
}
// piano: ataque rápido e decaimento longo
function piano(n, t, vol) {
  for (const [mult, v] of [[1, 1], [2, .35], [3, .12]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = nota(n) * mult;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + 2.8 / mult);
    o.connect(g); saida(g); o.start(t); o.stop(t + 3);
  }
}
// tambor grave, raro e abafado
function tambor(t, forca) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(32, t + .8);
  g.gain.setValueAtTime(.55 * forca, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.8);
  o.connect(g); saida(g); o.start(t); o.stop(t + 2);
}
// melodia de piano em Ré menor, uma nota por tempo
const MELODIA = [69, 0, 65, 0, 67, 69, 0, 0, 70, 0, 69, 67, 65, 0, 0, 0, 62, 0, 65, 0, 69, 72, 0, 0, 70, 69, 67, 0, 69, 0, 0, 0];
function arpejo(acorde, t, dur, k) {
  const passo = dur / 4;
  for (let i = 0; i < 4; i++) { const n = MELODIA[(k * 4 + i) % MELODIA.length]; if (n) piano(n, t + i * passo, .09); }
}

let compasso = 0, proximo = 0;
const DUR = 4;
function agenda() {
  while (proximo < ctx.currentTime + 1.5) {
    const ac = ACORDES[ORDEM[compasso % ORDEM.length]];
    const modo = cenaAtual;
    pad(ac, proximo, DUR, modo === 'calmo' ? .02 : .03 + intensidade * .02);
    if (modo !== 'calmo') { if (intensidade > .5 && compasso % 2 === 0) tambor(proximo, .4 + intensidade * .4); arpejo(ac, proximo, DUR, compasso); }
    else if (compasso % 2 === 0) piano(ac[2] + 12, proximo + .4, .05);
    proximo += DUR; compasso++;
  }
}

window.PVMusica = {
  inicia() {
    prepara(); if (ctx.state === 'suspended') ctx.resume();
    if (tocando) return; tocando = true;
    proximo = ctx.currentTime + .1; compasso = 0;
    if (!mudo) mestre.gain.linearRampToValueAtTime(.45, ctx.currentTime + 3);
    timer = setInterval(agenda, 300); agenda();
  },
  // 0..5 da abertura; 'calmo' para a conversa
  cena(c) {
    cenaAtual = c;
    intensidade = c === 'calmo' ? 0 : [.1, .45, .7, .55, .85, .6][c] || .3;
    if (ctx && tocando && (c === 2 || c === 3)) tambor(ctx.currentTime + .05, .8);
  },
  para(seg = 2) {
    if (!ctx || !tocando) return; tocando = false;
    mestre.gain.cancelScheduledValues(ctx.currentTime); mestre.gain.setValueAtTime(mestre.gain.value, ctx.currentTime);
    mestre.gain.linearRampToValueAtTime(.0001, ctx.currentTime + seg);
    setTimeout(() => clearInterval(timer), seg * 1000);
  },
  alternaMudo() {
    mudo = !mudo; try { localStorage.setItem('pv-mudo', mudo ? '1' : '0'); } catch (e) {}
    if (ctx) mestre.gain.linearRampToValueAtTime(mudo ? .0001 : (tocando ? .45 : .0001), ctx.currentTime + .3);
    return mudo;
  },
  get mudo() { return mudo; }
};
})();
