// Salvamento na nuvem (Supabase): cada jogador ganha uma conta anônima
// e o progresso (jogador + bancada) é guardado na tabela "progresso".
(function () {
  const URL = 'https://szwjtvoldicgzvahrxyd.supabase.co';
  const CHAVE = 'sb_publishable_UtmVZ3t9w_YSO_-3riMRLA_d8C2FL-d';
  const LOCAIS = ['pv-jogador', 'pv-bancada'];
  const SESSAO = 'pv-sessao';
  let sessao = null;
  try { sessao = JSON.parse(localStorage.getItem(SESSAO)); } catch (e) {}
  const guarda = s => { sessao = s; try { localStorage.setItem(SESSAO, JSON.stringify(s)); } catch (e) {} };
  const cab = tok => ({ apikey: CHAVE, 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) });

  async function entra() {
    const agora = Date.now() / 1000;
    if (sessao && sessao.expires_at > agora + 60) return sessao;
    if (sessao && sessao.refresh_token) {
      const r = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: cab(), body: JSON.stringify({ refresh_token: sessao.refresh_token }) });
      if (r.ok) { guarda(await r.json()); return sessao; }
    }
    const r = await fetch(`${URL}/auth/v1/signup`, { method: 'POST', headers: cab(), body: JSON.stringify({ data: {} }) });
    if (!r.ok) throw new Error('login ' + r.status);
    guarda(await r.json()); return sessao;
  }
  const pacote = () => { const d = {}; for (const k of LOCAIS) { try { d[k] = JSON.parse(localStorage.getItem(k)); } catch (e) {} } return d; };
  const quando = d => (d && d['pv-jogador'] && d['pv-jogador'].salvoEm) || 0;

  async function envia() {
    const s = await entra(); const d = pacote(); if (!d['pv-jogador']) return;
    const r = await fetch(`${URL}/rest/v1/progresso`, { method: 'POST', headers: { ...cab(s.access_token), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ jogador: s.user.id, dados: d, atualizado: new Date().toISOString() }) });
    if (!r.ok) throw new Error('salvar ' + r.status);
    estado('☁️ salvo');
  }
  async function baixa() {
    const s = await entra();
    const r = await fetch(`${URL}/rest/v1/progresso?jogador=eq.${s.user.id}&select=dados`, { headers: cab(s.access_token) });
    if (!r.ok) throw new Error('ler ' + r.status);
    const l = await r.json(); return l[0] ? l[0].dados : null;
  }
  let tm = null;
  function agenda() { clearTimeout(tm); tm = setTimeout(() => envia().catch(e => estado('☁️ offline')), 4000); }
  function estado(t) { window.PVNuvem.estado = t; const el = document.getElementById('nuvem'); if (el) el.textContent = t; }

  // ao abrir: se a nuvem tiver um progresso mais novo que o deste aparelho, usa o da nuvem
  async function sincroniza() {
    try {
      const nuvem = await baixa(), local = pacote();
      if (nuvem && quando(nuvem) > quando(local) && !sessionStorage.getItem('pv-sinc')) {
        for (const k of LOCAIS) if (nuvem[k]) localStorage.setItem(k, JSON.stringify(nuvem[k]));
        sessionStorage.setItem('pv-sinc', '1'); location.reload(); return;
      }
      if (quando(local) > quando(nuvem)) await envia(); else estado('☁️ salvo');
    } catch (e) { estado('☁️ offline'); }
  }
  window.PVNuvem = { agenda, sincroniza, envia, estado: '☁️ …' };
  if (!new URLSearchParams(location.search).has('novo')) sincroniza();
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && tm) { clearTimeout(tm); envia().catch(() => {}); } });
})();
