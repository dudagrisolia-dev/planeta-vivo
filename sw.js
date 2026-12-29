// Seed Station · guarda as artes no aparelho para o jogo abrir rápido nas próximas vezes.
// Imagens, sons e vídeos: mostra o que já está guardado e atualiza em segundo plano.
// Páginas, códigos e estilos: busca sempre a versão nova; sem internet, usa a guardada.
const CACHE = 'seed-station-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('seed-station-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const arte = /\.(webp|png|jpe?g|svg|gif|mp3|ogg|wav|mp4|webm|json|glb)$/i.test(u.pathname);
  if (arte) {
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(guardado => {
      const busca = fetch(r).then(resp => { if (resp.ok && resp.status === 200) c.put(r, resp.clone()); return resp; }).catch(() => guardado);
      if (guardado) { e.waitUntil(busca); return guardado; }
      return busca;
    })));
  } else {
    e.respondWith(fetch(r).then(resp => { if (resp.ok && resp.status === 200) { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return resp; })
      .catch(() => caches.match(r)));
  }
});
