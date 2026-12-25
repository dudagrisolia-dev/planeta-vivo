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

function pad(acorde, t, dur, vol) {
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(500 + intensidade * 900, t); filtro.frequency.linearRampToValueAtTime(900 + intensidade * 1600, t + dur * .6); filtro.Q.value = 2;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.linearRampToValueAtTime(vol * .8, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur + .8);
  filtro.connect(g); saida(g);
  for (const n of acorde) for (const det of [-7, 7]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = nota(n); o.detune.value = det;
    o.connect(filtro); o.start(t); o.stop(t + dur + 1);
  }
  // baixo
  const b = ctx.createOscillator(), bg = ctx.createGain(); b.type = 'sine'; b.frequency.value = nota(acorde[0] - 12);
  bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(vol * 1.6, t + .6); bg.gain.linearRampToValueAtTime(0, t + dur + .5);
  b.connect(bg); bg.connect(mestre); b.start(t); b.stop(t + dur + 1);
}
function tambor(t, forca) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + .5);
  g.gain.setValueAtTime(.9 * forca, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.1);
  o.connect(g); saida(g); o.start(t); o.stop(t + 1.2);
  const n = ctx.createBufferSource(), buf = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  n.buffer = buf; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
  const ng = ctx.createGain(); ng.gain.value = .35 * forca; n.connect(f); f.connect(ng); saida(ng); n.start(t);
}
function arpejo(acorde, t, dur) {
  const passo = dur / 8;
  for (let i = 0; i < 8; i++) {
    const n = acorde[[0, 1, 2, 3, 2, 1, 2, 3][i]] + 12, tt = t + i * passo;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = nota(n);
    g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.06, tt + .02); g.gain.exponentialRampToValueAtTime(.001, tt + passo * 1.8);
    o.connect(g); saida(g); o.start(tt); o.stop(tt + passo * 2);
  }
}

let compasso = 0, proximo = 0;
const DUR = 3.2;
function agenda() {
  while (proximo < ctx.currentTime + 1.5) {
    const ac = ACORDES[ORDEM[compasso % ORDEM.length]];
    const modo = cenaAtual;
    pad(ac, proximo, DUR, modo === 'calmo' ? .035 : .05);
    if (modo !== 'calmo') {
      if (intensidade > .3) { tambor(proximo, .5 + intensidade * .5); if (intensidade > .6) tambor(proximo + DUR / 2, .5); }
      if (intensidade > .75) arpejo(ac, proximo, DUR);
    } else if (compasso % 2 === 0) arpejo(ac, proximo, DUR * 2);
    proximo += DUR; compasso++;
  }
}

window.PVMusica = {
  inicia() {
    prepara(); if (ctx.state === 'suspended') ctx.resume();
    if (tocando) return; tocando = true;
    proximo = ctx.currentTime + .1; compasso = 0;
    if (!mudo) mestre.gain.linearRampToValueAtTime(.7, ctx.currentTime + 2);
    timer = setInterval(agenda, 300); agenda();
  },
  // 0..5 da abertura; 'calmo' para a conversa
  cena(c) {
    cenaAtual = c;
    intensidade = c === 'calmo' ? 0 : [.1, .45, .7, .55, .85, .6][c] || .3;
    if (ctx && tocando && c !== 'calmo' && c > 0) tambor(ctx.currentTime + .05, 1);
  },
  para(seg = 2) {
    if (!ctx || !tocando) return; tocando = false;
    mestre.gain.cancelScheduledValues(ctx.currentTime); mestre.gain.setValueAtTime(mestre.gain.value, ctx.currentTime);
    mestre.gain.linearRampToValueAtTime(.0001, ctx.currentTime + seg);
    setTimeout(() => clearInterval(timer), seg * 1000);
  },
  alternaMudo() {
    mudo = !mudo; try { localStorage.setItem('pv-mudo', mudo ? '1' : '0'); } catch (e) {}
    if (ctx) mestre.gain.linearRampToValueAtTime(mudo ? .0001 : (tocando ? .7 : .0001), ctx.currentTime + .3);
    return mudo;
  },
  get mudo() { return mudo; }
};
})();
