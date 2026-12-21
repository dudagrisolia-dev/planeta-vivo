// Código genético: tabela da Terra (NCBI, tabela 1), códigos sorteados e nota de robustez.
// Métrica de robustez no estilo de Haig & Hurst (1991) e Freeland & Hurst (1998):
// custo médio do quadrado da mudança de "polar requirement" (Woese) entre códons vizinhos.
var Codigo = (function () {
  const B = 'UCAG';
  // Ordem NCBI: 1ª base U,C,A,G (blocos de 16), 2ª base (blocos de 4), 3ª base.
  const TERRA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const AAS = 'ACDEFGHIKLMNPQRSTVWY';
  // Polar requirement de Woese (valores usados por Haig & Hurst 1991)
  const POLAR = { A: 7.0, R: 9.1, N: 10.0, D: 13.0, C: 4.8, Q: 8.6, E: 12.5, G: 7.9, H: 8.4, I: 4.9, L: 4.9, K: 10.1, M: 5.3, F: 5.0, P: 6.6, S: 7.5, T: 6.6, W: 5.2, Y: 5.4, V: 5.6 };
  // Hidropatia de Kyte & Doolittle (1982)
  const KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5, L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
  const NOMES = { A: 'alanina', R: 'arginina', N: 'asparagina', D: 'aspartato', C: 'cisteína', Q: 'glutamina', E: 'glutamato', G: 'glicina', H: 'histidina', I: 'isoleucina', L: 'leucina', K: 'lisina', M: 'metionina', F: 'fenilalanina', P: 'prolina', S: 'serina', T: 'treonina', W: 'triptofano', Y: 'tirosina', V: 'valina' };
  // Os 10 aminoácidos formados em experimentos tipo Miller (Higgs & Pudritz 2009)
  const PRECOCES = 'GADEVSILPT';
  const idx = c => B.indexOf(c[0]) * 16 + B.indexOf(c[1]) * 4 + B.indexOf(c[2]);
  const codon = i => B[(i >> 4) & 3] + B[(i >> 2) & 3] + B[i & 3];

  function custo(tab) {
    let s = 0, n = 0;
    for (let i = 0; i < 64; i++) {
      const a = tab[i]; if (a === '*') continue;
      for (let p = 0; p < 3; p++) for (let b = 1; b < 4; b++) {
        const sh = (2 - p) * 2, j = (i & ~(3 << sh)) | ((((i >> sh) & 3) ^ b) << sh);
        const c = tab[j]; if (c === '*') continue;
        const d = POLAR[a] - POLAR[c]; s += d * d; n++;
      }
    }
    return s / n;
  }
  // Código aleatório no "modelo de blocos" de Haig & Hurst: os 20 aminoácidos embaralhados
  // entre os 20 blocos sinônimos do código da Terra, mantendo as paradas no lugar.
  function blocos() { const m = new Map(); for (let i = 0; i < 64; i++) { const a = TERRA[i]; if (a === '*') continue; if (!m.has(a)) m.set(a, []); m.get(a).push(i); } return [...m.entries()]; }
  const BL = blocos();
  function embaralhado(r) {
    const aas = BL.map(b => b[0]); for (let i = aas.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [aas[i], aas[j]] = [aas[j], aas[i]]; }
    const t = TERRA.split(''); BL.forEach((b, k) => b[1].forEach(i => t[i] = aas[k])); return t.join('');
  }
  // Sorteia o código de um planeta: escolhe entre k candidatos o de menor custo.
  // k grande = seleção forte contra erros; k = 1 = acidente congelado puro.
  function sortear(r, k) { let best = null, bc = 1e9; for (let i = 0; i < k; i++) { const t = embaralhado(r); const c = custo(t); if (c < bc) { bc = c; best = t; } } return best; }
  // Percentil: fração de códigos aleatórios piores que este.
  let amostra = null;
  function percentil(tab) {
    if (!amostra) { let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; amostra = []; for (let i = 0; i < 4000; i++) amostra.push(custo(embaralhado(r))); amostra.sort((a, b) => a - b); }
    const c = custo(tab); let n = 0; while (n < amostra.length && amostra[n] <= c) n++; return 1 - n / amostra.length;
  }
  function traduz(tab, seq) { let p = ''; for (let i = 0; i + 2 < seq.length; i += 3) { const a = tab[idx(seq.substr(i, 3))]; if (a === '*') break; p += a; } return p; }
  // Genes = quadros de leitura abertos começando em AUG.
  function genes(tab, g) {
    const out = []; let i = g.indexOf('AUG');
    while (i >= 0 && out.length < 12) {
      let p = '', j = i;
      for (; j + 2 < g.length; j += 3) { const a = tab[idx(g.substr(j, 3))]; if (a === '*') break; p += a; }
      if (p.length >= 8) { out.push({ ini: i, fim: j + 3, prot: p }); i = g.indexOf('AUG', j + 3); }
      else i = g.indexOf('AUG', i + 1);
    }
    return out;
  }
  return { TERRA, AAS, POLAR, KD, NOMES, PRECOCES, idx, codon, custo, sortear, percentil, traduz, genes };
})();
if (typeof module !== 'undefined') module.exports = Codigo;
