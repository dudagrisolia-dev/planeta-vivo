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
      const prefere = sessionStorage.getItem('pv-preferir-nuvem'); sessionStorage.removeItem('pv-preferir-nuvem');
      if (nuvem && (prefere || quando(nuvem) > quando(local)) && !sessionStorage.getItem('pv-sinc')) {
        for (const k of LOCAIS) if (nuvem[k]) localStorage.setItem(k, JSON.stringify(nuvem[k]));
        sessionStorage.setItem('pv-sinc', '1'); location.reload(); return;
      }
      if (quando(local) > quando(nuvem)) await envia(); else estado('☁️ salvo');
    } catch (e) { estado('☁️ offline'); }
  }
  // ---------- conectar a conta (e-mail) ----------
  const volta = () => location.origin + location.pathname;
  async function conecta(email) {   // conta automática deste aparelho ganha um e-mail (o progresso continua o mesmo)
    const s = await entra();
    const r = await fetch(`${URL}/auth/v1/user?redirect_to=${encodeURIComponent(volta())}`, { method: 'PUT', headers: cab(s.access_token), body: JSON.stringify({ email }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.msg || j.error_description || j.message || ('erro ' + r.status)); }
    localStorage.setItem('pv-email-pendente', email); return true;
  }
  async function entrarEmail(email) {   // em outro aparelho: manda um link de entrada para o e-mail já conectado
    const r = await fetch(`${URL}/auth/v1/otp?redirect_to=${encodeURIComponent(volta())}`, { method: 'POST', headers: cab(), body: JSON.stringify({ email, create_user: false }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.msg || j.error_description || j.message || ('erro ' + r.status)); }
    return true;
  }
  // ---------- Google (e outros provedores) ----------
  // Só aparece se o provedor estiver ligado no Supabase (Auth → Providers). Conectar = liga o Google à conta deste aparelho
  // (precisa de "Manual linking" ligado); Entrar = em outro aparelho, abre a conta que já tem o Google.
  async function provedores() { try { const r = await fetch(`${URL}/auth/v1/settings`, { headers: cab() }); const j = await r.json(); return Object.keys(j.external || {}).filter(k => j.external[k] && ['google', 'facebook', 'apple'].includes(k)); } catch (e) { return []; } }
  async function conectaProvedor(p) {
    const s = await entra();
    const r = await fetch(`${URL}/auth/v1/user/identities/authorize?provider=${p}&redirect_to=${encodeURIComponent(volta())}&skip_http_redirect=true`, { headers: cab(s.access_token) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.url) throw new Error(j.msg || j.error_description || j.message || ('erro ' + r.status));
    location.href = j.url;
  }
  function entrarProvedor(p) { location.href = `${URL}/auth/v1/authorize?provider=${p}&redirect_to=${encodeURIComponent(volta())}`; }
  async function zera() {   // começar de novo: limpa o progresso guardado na nuvem (a conta continua)
    const s = await entra();
    await fetch(`${URL}/rest/v1/progresso`, { method: 'POST', headers: { ...cab(s.access_token), Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ jogador: s.user.id, dados: {}, atualizado: new Date().toISOString() }) });
  }
  function conta() { const u = sessao && sessao.user; return { email: u && u.email, anonima: !u || u.is_anonymous || !u.email, pendente: localStorage.getItem('pv-email-pendente') }; }
  async function sair() { localStorage.removeItem(SESSAO); localStorage.removeItem('pv-email-pendente'); sessao = null; }
  // voltando do link do e-mail: o endereço traz a sessão nova
  async function pegaLink() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.get('access_token')) { if (h.get('error_description')) { const m = decodeURIComponent(h.get('error_description').replace(/\+/g, ' ')); alert(/already|linked|exists/i.test(m) ? 'Essa conta do Google já está ligada a outro progresso. Use “Já tenho conta → Entrar com Google”.' : 'Não deu para entrar: ' + m); history.replaceState(null, '', volta() + location.search); } return false; }
    const tok = h.get('access_token');
    const r = await fetch(`${URL}/auth/v1/user`, { headers: cab(tok) }); const user = r.ok ? await r.json() : null;
    const outra = !sessao || !sessao.user || (user && sessao.user.id !== user.id);
    guarda({ access_token: tok, refresh_token: h.get('refresh_token'), expires_at: Date.now() / 1000 + (+h.get('expires_in') || 3600), user });
    localStorage.removeItem('pv-email-pendente');
    history.replaceState(null, '', volta() + location.search);
    if (outra) sessionStorage.setItem('pv-preferir-nuvem', '1');
    return true;
  }
  window.PVNuvem = { agenda, sincroniza, envia, conecta, entrarEmail, conta, sair, zera, provedores, conectaProvedor, entrarProvedor, estado: '☁️ …' };
  (async () => { try { await pegaLink(); } catch (e) {} if (!new URLSearchParams(location.search).has('novo')) sincroniza(); })();
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && tm) { clearTimeout(tm); envia().catch(() => {}); } });
})();
