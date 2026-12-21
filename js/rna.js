// Era 3: mundo de RNA numa lagoa em grade.
// Fitas se formam ao acaso a partir dos nucleotídeos do planeta, quebram por hidrólise
// e podem ser copiadas por pareamento (A-U, G-C, G-U) quando uma ribozima replicase está perto.
// Replicase = fita que se dobra num grampo com haste longa e alça GNRA (um motivo real e estável).
// Simplificação: a fita complementar (alça UYNC) também catalisa, como um par molde-cópia.
var RNA = (function () {
  const PAR = { A: 'U', U: 'A', G: 'C', C: 'G' };
  const pareia = (a, b) => PAR[a] === b || (a === 'G' && b === 'U') || (a === 'U' && b === 'G');
  // Maior haste de grampo com alça GNRA. Devolve {haste, pos} ou null.
  function dobra(s) {
    let best = 0, pos = -1;
    for (let p = 1; p + 4 < s.length; p++) {
      const gnra = s[p] === 'G' && (s[p + 2] === 'A' || s[p + 2] === 'G') && s[p + 3] === 'A';
      const uync = s[p] === 'U' && (s[p + 1] === 'C' || s[p + 1] === 'U') && s[p + 3] === 'C';
      if (!gnra && !uync) continue;
      let k = 0; while (p - 1 - k >= 0 && p + 4 + k < s.length && pareia(s[p - 1 - k], s[p + 4 + k])) k++;
      if (k > best) { best = k; pos = p; }
    }
    return best ? { haste: best, pos } : null;
  }
  function complemento(s, mu, r, bases) {
    let o = '';
    for (let i = s.length - 1; i >= 0; i--) o += r() < mu ? bases[(r() * 4) | 0] : PAR[s[i]];
    return o;
  }
  function criar(o) {
    // o: {W,H,r, forma, hidro, mu, gc, hasteMin}
    const n = o.W * o.H;
    const L = { ...o, n, fita: new Array(n).fill(null), ativa: new Uint8Array(n), lin: new Int32Array(n).fill(-1), t: 0, nextLin: 1, linhagens: new Map(), vida: null };
    const g = o.gc; L.bases = 'GCAU'; L.pesos = [g / 2, g / 2, (1 - g) / 2, (1 - g) / 2];
    return L;
  }
  function base(L) { const x = L.r(); let a = 0; for (let i = 0; i < 4; i++) { a += L.pesos[i]; if (x < a) return L.bases[i]; } return 'U'; }
  function avaliar(L, i) { const s = L.fita[i]; const d = s && s.length <= 60 ? dobra(s) : null; L.ativa[i] = d && d.haste >= L.hasteMin ? 1 : 0; }
  function viz(L, i) { const x = i % L.W, y = (i / L.W) | 0, dx = ((L.r() * 3) | 0) - 1, dy = ((L.r() * 3) | 0) - 1; return ((y + dy + L.H) % L.H) * L.W + (x + dx + L.W) % L.W; }
  function passo(L) {
    const { n, r } = L;
    for (let k = 0; k < n; k++) {
      const i = (r() * n) | 0, s = L.fita[i];
      if (!s) {
        if (r() < L.forma) { const len = 6 + ((r() * 26) | 0); let f = ''; for (let j = 0; j < len; j++) f += base(L); L.fita[i] = f; L.lin[i] = -1; avaliar(L, i);
          if (L.ativa[i]) { L.lin[i] = L.nextLin++; L.linhagens.set(L.lin[i], { id: L.lin[i], seq: f, nasc: L.t, pico: 0, n: 0 }); } }
        continue;
      }
      if (r() < L.hidro * s.length) { const c = 1 + ((r() * (s.length - 1)) | 0); const keep = r() < 0.5 ? s.slice(0, c) : s.slice(c); if (keep.length < 4) { L.fita[i] = null; L.ativa[i] = 0; L.lin[i] = -1; } else { L.fita[i] = keep; avaliar(L, i); if (!L.ativa[i] && L.lin[i] > 0 && keep.length < 12) L.lin[i] = -1; } continue; }
      if (L.ativa[i]) {
        // copia uma fita vizinha (ou a si mesma) para um espaço vazio vizinho
        for (let tent = 0; tent < 3; tent++) {
        const src = r() < 0.35 ? i : viz(L, i), dst = viz(L, i);
        if (L.fita[src] && !L.fita[dst]) {
          L.fita[dst] = complemento(L.fita[src], L.mu, r, L.bases); avaliar(L, dst);
          L.lin[dst] = L.lin[src] > 0 ? L.lin[src] : (L.ativa[dst] ? L.nextLin++ : -1);
          if (L.ativa[dst] && !L.linhagens.has(L.lin[dst])) L.linhagens.set(L.lin[dst], { id: L.lin[dst], seq: L.fita[dst], nasc: L.t, pico: 0, n: 0 });
          break;
        }
        }
      }
    }
    L.t++;
  }
  // Censo: replicases ativas por linhagem (contando fitas complementares da mesma linhagem)
  function censo(L) {
    const c = new Map(); let ativas = 0;
    for (let i = 0; i < L.n; i++) if (L.lin[i] > 0 && L.fita[i]) { c.set(L.lin[i], (c.get(L.lin[i]) || 0) + 1); if (L.ativa[i]) ativas++; }
    let top = null;
    for (const [id, v] of c) { const lg = L.linhagens.get(id); if (!lg) continue; lg.n = v; if (v > lg.pico) lg.pico = v; if (!top || v > top.n) top = lg; }
    for (const lg of L.linhagens.values()) if (!c.has(lg.id)) lg.n = 0;
    if (L.linhagens.size > 400) for (const [id, lg] of L.linhagens) if (lg.n === 0 && lg.pico < 5) L.linhagens.delete(id);
    return { top, ativas, nlin: c.size };
  }
  // Uma "vesícula" captura a vizinhança da linhagem vencedora: vira o genoma da primeira protocélula.
  function encapsular(L, linId) {
    let i0 = -1; for (let i = 0; i < L.n; i++) if (L.lin[i] === linId && L.ativa[i]) { i0 = i; break; }
    if (i0 < 0) return null;
    let g = L.fita[i0]; const x = i0 % L.W, y = (i0 / L.W) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = ((y + dy + L.H) % L.H) * L.W + (x + dx + L.W) % L.W; if (j !== i0 && L.fita[j] && g.length < 140) g += L.fita[j]; }
    return g;
  }
  return { criar, passo, censo, encapsular, dobra, complemento };
})();
if (typeof module !== 'undefined') module.exports = RNA;
