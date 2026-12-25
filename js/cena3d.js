// Cenas 3D: abertura e robozinho. Usa Three.js (arquivo local em js/vendor).
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// números "aleatórios" fixos: a cena é sempre igual
function gerador(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function criaRenderer(el, alpha) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: !!alpha, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  el.appendChild(r.domElement);
  r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; r.domElement.style.display = 'block';
  return r;
}
function ajustaTamanho(el, r, cam, fovBase) {
  const f = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; r.setSize(w, h, false); cam.aspect = w / h;
    // em tela de celular em pé, abre o campo de visão para caber a mesma largura
    if (fovBase) { const ref = .8; cam.fov = cam.aspect < ref ? 2 * Math.atan(Math.tan(fovBase * Math.PI / 360) * ref / cam.aspect) * 180 / Math.PI : fovBase; }
    cam.updateProjectionMatrix(); };
  f(); const ro = new ResizeObserver(f); ro.observe(el); return ro;
}

// ---------- texturas da Terra ----------
function texturaTerra(quente) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), rnd = gerador(42);
  const mar = x.createLinearGradient(0, 0, 0, H);
  if (quente) { mar.addColorStop(0, '#2c5a6a'); mar.addColorStop(.5, '#3a6f78'); mar.addColorStop(1, '#2c5a6a'); }
  else { mar.addColorStop(0, '#1d5fa0'); mar.addColorStop(.5, '#2a86c8'); mar.addColorStop(1, '#1d5fa0'); }
  x.fillStyle = mar; x.fillRect(0, 0, W, H);
  // continentes: manchas sobrepostas
  const cont = [[.18, .35, .13], [.25, .62, .09], [.5, .3, .1], [.53, .55, .12], [.72, .35, .15], [.82, .66, .07], [.38, .82, .05]];
  for (const [cx, cy, r] of cont) {
    for (let k = 0; k < 70; k++) {
      const a = rnd() * 6.28, d = rnd() * r;
      const px = (cx + Math.cos(a) * d * .9) * W, py = (cy + Math.sin(a) * d * .7) * H, rr = (6 + rnd() * 26) * (1 - d / r * .6);
      const lat = Math.abs(py / H - .5) * 2;
      let cor;
      if (quente) cor = lat > .55 ? `rgb(${150 + rnd() * 30},${110 + rnd() * 20},70)` : `rgb(${185 + rnd() * 40},${120 + rnd() * 30},${60 + rnd() * 20})`;
      else cor = lat > .6 ? `rgb(${90 + rnd() * 30},${130 + rnd() * 20},80)` : (rnd() < .25 ? `rgb(${190 + rnd() * 30},${170 + rnd() * 20},110)` : `rgb(${50 + rnd() * 30},${130 + rnd() * 40},${60 + rnd() * 20})`);
      x.fillStyle = cor; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    }
  }
  // gelo nos polos
  const gelo = quente ? 10 : 34;
  x.fillStyle = 'rgba(245,250,255,.95)'; x.fillRect(0, 0, W, gelo); x.fillRect(0, H - gelo, W, gelo);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texturaNuvens() {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), rnd = gerador(9);
  for (let k = 0; k < 500; k++) {
    const px = rnd() * W, py = (rnd() * .8 + .1) * H, r = 4 + rnd() * 22;
    x.fillStyle = `rgba(255,255,255,${.08 + rnd() * .18})`; x.beginPath(); x.ellipse(px, py, r * 2.2, r * .8, 0, 0, 7); x.fill();
  }
  // espirais de tempestade
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 5;
  for (let s = 0; s < 6; s++) { const cx = rnd() * W, cy = (.25 + rnd() * .5) * H; x.beginPath(); for (let a = 0; a < 12; a += .2) { const rr = a * 3.2; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8); } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function brilhoAtmosfera(cor) {
  return new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(cor) }, forca: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 cor; uniform float forca; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.6); gl_FragColor = vec4(cor, f*forca); }',
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
}
function estrelas(n, raio) {
  const rnd = gerador(3), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.28, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * raio, u * raio, Math.sin(a) * s * raio], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, sizeAttenuation: true, transparent: true, opacity: .9 }));
}
function textoSprite(txt, opt = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = opt.cor || '#ff6b4a'; x.font = `700 ${opt.tam || 170}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = opt.cor || '#ff6b4a'; x.shadowBlur = 30; x.fillText(txt, 256, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(4, 2, 1);
  s.userData.muda = (novo) => { x.clearRect(0, 0, 512, 256); x.fillText(novo, 256, 128); t.needsUpdate = true; };
  return s;
}

// ---------- abertura ----------
export function criaAbertura(el) {
  const r = criaRenderer(el, false);
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x02050c);
  const cam = new THREE.PerspectiveCamera(42, 1, .05, 200);
  const ro = ajustaTamanho(el, r, cam, 42);
  const ceu = estrelas(1400, 60); cena.add(ceu);
  const sol = new THREE.DirectionalLight(0xfff2dd, 3); sol.position.set(4, 2, 5); cena.add(sol);
  const amb = new THREE.AmbientLight(0x334455, .6); cena.add(amb);

  // Terra
  const terra = new THREE.Group(); cena.add(terra);
  const geo = new THREE.SphereGeometry(1, 96, 64);
  const matFria = new THREE.MeshStandardMaterial({ map: texturaTerra(false), roughness: .85 });
  const matQuente = new THREE.MeshStandardMaterial({ map: texturaTerra(true), roughness: .9, transparent: true, opacity: 0 });
  const chao = new THREE.Mesh(geo, matFria), chaoQ = new THREE.Mesh(geo, matQuente); chaoQ.scale.setScalar(1.001);
  const nuv = new THREE.Mesh(new THREE.SphereGeometry(1.025, 64, 48), new THREE.MeshStandardMaterial({ map: texturaNuvens(), transparent: true, depthWrite: false }));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 48), brilhoAtmosfera(0x5fb0ff));
  terra.add(chao, chaoQ, nuv, atm); terra.rotation.z = .41;

  // cidade em chamas
  const cidade = new THREE.Group(); cidade.visible = false; cena.add(cidade);
  {
    const rnd = gerador(77);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x2a140c, roughness: 1 }));
    ch.rotation.x = -Math.PI / 2; cidade.add(ch);
    const matP = new THREE.MeshStandardMaterial({ color: 0x1e0d09, roughness: .9 });
    const matJ = new THREE.MeshBasicMaterial({ color: 0xffb35a });
    for (let i = 0; i < 70; i++) {
      const h = .6 + rnd() * 3.6, w = .5 + rnd() * .9;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), matP);
      const x = (rnd() - .5) * 16, z = -2 - rnd() * 14; b.position.set(x, h / 2, z); cidade.add(b);
      if (rnd() < .5) { const j = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), matJ); j.position.set(x, h * (.4 + rnd() * .5), z + w / 2 + .01); cidade.add(j); }
    }
    const solG = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffc98a }));
    solG.position.set(3, 3.2, -26); cidade.add(solG);
    // árvores secas
    const matT = new THREE.MeshStandardMaterial({ color: 0x3a1e12 });
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.08, 1.2, 5), matT); t.position.set((rnd() - .5) * 10, .6, 1 - rnd() * 3); t.rotation.z = (rnd() - .5) * .5; cidade.add(t); }
    // cinzas
    const n = 900, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([(rnd() - .5) * 16, rnd() * 7, 2 - rnd() * 16], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const cinza = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x6b4a3c, size: .05 }));
    cidade.add(cinza); cidade.userData.cinza = cinza;
  }
  const luzCidade = new THREE.PointLight(0xff7a30, 30, 40); luzCidade.position.set(2, 4, -8); luzCidade.visible = false; cena.add(luzCidade);

  // contagem
  const numero = textoSprite('30'); numero.visible = false; cena.add(numero);

  // estação orbital
  const estacao = new THREE.Group(); estacao.visible = false; cena.add(estacao);
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9e2e6, metalness: .6, roughness: .35 });
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1.4, .09, 16, 96), metal); estacao.add(anel);
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 2.8, 24), metal); eixo.rotation.z = Math.PI / 2; estacao.add(eixo);
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(.32, 32, 24), new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xffaa33, emissiveIntensity: 1.2 })); estacao.add(nucleo);
  const raios = [];
  for (let i = 0; i < 4; i++) { const ra = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 8), metal); ra.rotation.z = i * Math.PI / 2; ra.position.set(Math.cos(i * Math.PI / 2 + Math.PI / 2) * .7, Math.sin(i * Math.PI / 2 + Math.PI / 2) * .7, 0); estacao.add(ra); raios.push(ra); }
  const painelM = new THREE.MeshStandardMaterial({ color: 0x2b5fa8, metalness: .3, roughness: .4, emissive: 0x0a1f40 });
  const paineis = [-1, 1].map(s => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .5), painelM); p.position.set(s * 2, 0, 0); estacao.add(p); return p; });
  const terraBaixo = new THREE.Mesh(new THREE.SphereGeometry(6, 96, 64), new THREE.MeshStandardMaterial({ map: matQuente.map, roughness: .9 }));
  terraBaixo.position.set(0, -7.4, -2); terraBaixo.visible = false; cena.add(terraBaixo);
  const atmBaixo = new THREE.Mesh(new THREE.SphereGeometry(6.5, 64, 48), brilhoAtmosfera(0xff9a60)); atmBaixo.position.copy(terraBaixo.position); atmBaixo.visible = false; cena.add(atmBaixo);
  const foguetes = [];
  const TEX_FUMACA = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const matBranco = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, roughness: .4, metalness: .2 });
  const matVerm = new THREE.MeshStandardMaterial({ color: 0xd0574d, roughness: .5 });
  const matJanela = new THREE.MeshStandardMaterial({ color: 0x4c9be0, emissive: 0x1a4a80, roughness: .2 });
  const matChama = new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  const matChama2 = new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .62, 24), matBranco);
    const bico = new THREE.Mesh(new THREE.ConeGeometry(.11, .26, 24), matVerm); bico.position.y = .44;
    const janela = new THREE.Mesh(new THREE.CircleGeometry(.045, 20), matJanela); janela.position.set(0, .12, .116);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.047, .012, 8, 20), matVerm); aro.position.copy(janela.position);
    f.add(corpo, bico, janela, aro);
    for (let k = 0; k < 3; k++) {
      const aleta = new THREE.Mesh(new THREE.BoxGeometry(.018, .2, .14), matVerm);
      const a = k * Math.PI * 2 / 3; aleta.position.set(Math.sin(a) * .14, -.24, Math.cos(a) * .14); aleta.rotation.y = a; f.add(aleta);
    }
    const bocal = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, .07, 16), new THREE.MeshStandardMaterial({ color: 0x5d6f76, metalness: .7, roughness: .3 })); bocal.position.y = -.34; f.add(bocal);
    const chama = new THREE.Mesh(new THREE.ConeGeometry(.09, .5, 16), matChama); chama.rotation.x = Math.PI; chama.position.y = -.62; f.add(chama);
    const miolo = new THREE.Mesh(new THREE.ConeGeometry(.045, .3, 12), matChama2); miolo.rotation.x = Math.PI; miolo.position.y = -.52; f.add(miolo);
    f.userData = { chama, miolo };
    // rastro de fumaça
    const nP = 60, pos = new Float32Array(nP * 3);
    const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const fum = new THREE.Points(gf, new THREE.PointsMaterial({ map: TEX_FUMACA, color: 0xdfe6ea, size: .22, transparent: true, opacity: .55, depthWrite: false }));
    f.userData.fumaca = fum; f.userData.hist = [];
    f.visible = false; cena.add(f); cena.add(fum); foguetes.push(f);
  }

  // holograma
  const holo = new THREE.Group(); holo.visible = false; cena.add(holo);
  const hc = document.createElement('canvas'); hc.width = 1024; hc.height = 640; const hx = hc.getContext('2d');
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const desenhaHolo = (tt) => {
    hx.clearRect(0, 0, 1024, 640);
    hx.fillStyle = 'rgba(127,224,210,.12)'; hx.strokeStyle = 'rgba(127,224,210,.9)'; hx.lineWidth = 6;
    hx.beginPath(); hx.roundRect(20, 20, 984, 600, 40); hx.fill(); hx.stroke();
    for (let i = 0; i < 12; i++) { hx.fillStyle = 'rgba(127,224,210,.07)'; hx.fillRect(20, 20 + ((tt * 120 + i * 50) % 600), 984, 4); }
    hx.textAlign = 'center'; hx.fillStyle = '#7fe0d2'; hx.font = '700 46px system-ui'; hx.fillText('ESTAÇÃO SEMENTE', 512, 120);
    hx.fillStyle = '#ffffff'; hx.font = '600 72px system-ui'; hx.fillText('Convite de formação', 512, 330);
    hx.fillStyle = 'rgba(255,255,255,.8)'; hx.font = '40px system-ui'; hx.fillText('Pesquisador(a) em treinamento', 512, 430);
    hx.strokeStyle = 'rgba(127,224,210,.6)'; hx.lineWidth = 4; hx.beginPath(); hx.arc(512, 530, 34, 0, 7); hx.stroke();
    hx.beginPath(); hx.moveTo(512, 500); hx.lineTo(512, 560); hx.moveTo(482, 530); hx.lineTo(542, 530); hx.stroke();
    ht.needsUpdate = true;
  };
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map: ht, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  holo.add(tela);
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x7fe0d2, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  feixe.position.y = -1.9; feixe.rotation.x = Math.PI; holo.add(feixe);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .12, 48), new THREE.MeshStandardMaterial({ color: 0x26363c, emissive: 0x1a5a52 })); base.position.y = -3; holo.add(base);

  const suave = u => u * u * (3 - 2 * u);
  let ultimo = -1;
  function mostra(i) {
    terra.visible = i <= 1 || i === 3; cidade.visible = i === 2; luzCidade.visible = i === 2;
    numero.visible = i === 3; estacao.visible = i === 4; terraBaixo.visible = i === 4; atmBaixo.visible = i === 4;
    foguetes.forEach(f => { f.visible = i === 4; f.userData.fumaca.visible = i === 4; }); holo.visible = i === 5;
    cena.fog = i === 2 ? new THREE.Fog(0xb4481e, 6, 30) : null;
    cena.background = new THREE.Color(i === 2 ? 0xb4481e : 0x02050c);
    ceu.visible = i !== 2;
    amb.intensity = i === 2 ? 1.2 : .6;
  }
  return {
    quadro(i, u, t) {
      if (i !== ultimo) { mostra(i); ultimo = i; }
      if (i === 0) { cam.position.set(0, 0, 4.6 - suave(u) * .8); cam.lookAt(0, 0, 0); terra.position.set(0, .25, 0); terra.scale.setScalar(1); }
      if (i === 0 || i === 1 || i === 3) {
        chao.rotation.y = nuv.rotation.y = chaoQ.rotation.y = t * .12; nuv.rotation.y = t * (i === 1 ? .3 : .16);
      }
      if (i === 1) {
        matQuente.opacity = suave(u); atm.material.uniforms.cor.value.lerpColors(new THREE.Color(0x5fb0ff), new THREE.Color(0xff7a40), suave(u));
        cam.position.set(Math.sin(u * .6) * .6, .1, 3.6); cam.lookAt(0, .1, 0); terra.position.set(0, .25, 0);
      }
      if (i === 2) {
        cam.position.set(Math.sin(t * .1) * .5, 1.2 + u * .3, 6 - u * 2); cam.lookAt(0, 1.6, -10);
        const p = cidade.userData.cinza.geometry.attributes.position;
        for (let k = 0; k < p.count; k++) { let y = p.getY(k) - .012; if (y < 0) y = 7; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(t + k) * .002); }
        p.needsUpdate = true; luzCidade.intensity = 26 + Math.sin(t * 7) * 4;
      }
      if (i === 3) {
        matQuente.opacity = 1; atm.material.uniforms.cor.value.set(0xff5a30);
        terra.position.set(0, -.2, -6); terra.scale.setScalar(.8);
        cam.position.set(0, 0, 4); cam.lookAt(0, 0, 0);
        const anos = Math.max(7, Math.round(30 - u * 30)); numero.userData.muda(String(anos)); numero.position.set(0, .45, 0);
        numero.scale.setScalar(1); numero.scale.set(3.4 + (anos === 7 ? Math.sin(t * 6) * .1 : 0), 1.7, 1);
      }
      if (i === 4) {
        const k = suave(Math.min(1, u * 1.3));
        anel.scale.setScalar(Math.max(.01, k)); raios.forEach(r => r.scale.y = Math.max(.01, k));
        paineis.forEach((p, j) => p.scale.x = Math.max(.01, suave(Math.min(1, Math.max(0, u * 1.6 - .4)))));
        estacao.position.set(0, .9, 0); estacao.rotation.set(.5, t * .25, 0); anel.rotation.z = t * .4;
        cam.position.set(Math.sin(t * .15) * 1.2, 1.2, 5); cam.lookAt(0, .4, 0);
        terraBaixo.rotation.y = t * .05;
        foguetes.forEach((f, j) => {
          const fu = Math.max(0, Math.min(1, u * 1.7 - j * .2));
          // sobe da Terra fazendo uma curva suave
          const base = [-1.15, 1.2, -.1][j], x = base + Math.sin(fu * 1.6) * (j === 1 ? .5 : -.5), y = -1.5 + fu * fu * 4.4, z = [-.9, -1.4, -2.4][j];
          const dx = Math.cos(fu * 1.6) * (j === 1 ? .5 : -.5) * 1.6, dy = 2 * fu * 4.4 + .001;
          f.position.set(x, y, z); f.rotation.z = -Math.atan2(dx, dy); f.scale.setScalar(.9);
          const pisc = .8 + Math.sin(t * 40 + j) * .2; f.userData.chama.scale.set(pisc, .8 + pisc * .6, pisc); f.userData.miolo.scale.setScalar(pisc);
          const h = f.userData.hist; if (fu > 0) h.unshift([x, y - .6, z]); if (h.length > 60) h.pop();
          const ps = f.userData.fumaca.geometry.attributes.position;
          for (let k = 0; k < 60; k++) { const q = h[k] || h[h.length - 1] || [x, y, z]; ps.setXYZ(k, q[0] + Math.sin(k * 1.7) * k * .004, q[1] - k * .01, q[2]); }
          ps.needsUpdate = true;
        });
      }
      if (i === 5) {
        desenhaHolo(t);
        holo.position.set(0, .6 + Math.sin(t * 1.5) * .05, 0); tela.rotation.y = Math.sin(t * .6) * .12;
        tela.material.opacity = .85 + Math.sin(t * 13) * .08;
        cam.position.set(0, .3, 5.2 - suave(Math.min(1, u * 8)) * .6); cam.lookAt(0, .3, 0);
      }
      ceu.rotation.y = t * .01;
      r.render(cena, cam);
    },
    dispose() { ro.disconnect(); r.dispose(); r.domElement.remove(); }
  };
}

// ---------- robozinho 3D ----------
export function criaRobo(el, cor) {
  const r = criaRenderer(el, true);
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, .6, 7.2); cam.lookAt(0, .3, 0);
  const ro = ajustaTamanho(el, r, cam);
  cena.add(new THREE.HemisphereLight(0xdff4ff, 0x203038, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 4, 5); cena.add(key);
  const rim = new THREE.DirectionalLight(0x7fe0d2, 2); rim.position.set(-4, 2, -3); cena.add(rim);

  const matCor = new THREE.MeshStandardMaterial({ color: cor, roughness: .35, metalness: .15 });
  const matBranco = new THREE.MeshStandardMaterial({ color: 0xeef3f5, roughness: .3, metalness: .05 });
  const matTela = new THREE.MeshStandardMaterial({ color: 0x0e1c22, roughness: .15, metalness: .3 });
  const matOlho = new THREE.MeshBasicMaterial({ color: 0x7fe0d2 });
  const matEscuro = new THREE.MeshStandardMaterial({ color: 0x26363c, roughness: .6 });
  const matLuz = new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xffc040, emissiveIntensity: 1.4 });

  const robo = new THREE.Group(); cena.add(robo);
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(1.5, .9, 1.1, 6, .35), matCor); corpo.position.y = -.25; robo.add(corpo);
  const peito = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), matLuz); peito.position.set(0, -.2, .56); robo.add(peito);
  // emblema da Estação Semente: anel com uma folhinha
  const anelP = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 10, 32), matBranco); anelP.position.set(0, -.2, .55); robo.add(anelP);
  const folha = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 10), new THREE.MeshStandardMaterial({ color: 0x3f9a55, emissive: 0x1d5a2c, emissiveIntensity: .6 }));
  folha.scale.set(.6, 1.2, .4); folha.position.set(.1, .0, .6); folha.rotation.z = -.6; robo.add(folha);
  const pernas = [];
  for (const [x, z] of [[-.45, .3], [.45, .3], [-.45, -.3], [.45, -.3]]) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .22, 6, 12), matEscuro); p.position.set(x, -.82, z); robo.add(p); pernas.push(p); }
  // rabo-antena
  const rabo = new THREE.Group(); rabo.position.set(0, -.05, -.55); robo.add(rabo);
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .25, -.2), new THREE.Vector3(0, .6, -.25)]);
  rabo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 20, .05, 8), matCor));
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 12), matLuz); ponta.position.set(0, .6, -.25); rabo.add(ponta);
  // cabeça
  const cab = new THREE.Group(); cab.position.y = .75; robo.add(cab);
  cab.add(new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.3, 1.3, 8, .45), matBranco));
  const tela = new THREE.Mesh(new RoundedBoxGeometry(1.5, .9, .1, 6, .04), matTela); tela.position.z = .64; cab.add(tela);
  const olhos = [-.33, .33].map(x => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .14, 6, 16), matOlho); o.position.set(x, .06, .7); cab.add(o); return o; });
  // brilho dentro dos olhos
  const matBrilho = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const brilhos = olhos.map(o => { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), matBrilho); b.position.set(o.position.x + .04, .14, .78); cab.add(b); return b; });
  // olhos felizes (^ ^) e surpresos (O O)
  const felizes = [-.33, .33].map(x => { const o = new THREE.Mesh(new THREE.TorusGeometry(.1, .032, 8, 20, Math.PI), matOlho); o.position.set(x, .02, .7); o.visible = false; cab.add(o); return o; });
  const surpresos = [-.33, .33].map(x => { const o = new THREE.Mesh(new THREE.TorusGeometry(.11, .035, 8, 24), matOlho); o.position.set(x, .06, .7); o.visible = false; cab.add(o); return o; });
  const sorriso = new THREE.Mesh(new THREE.TorusGeometry(.16, .03, 8, 24, Math.PI), matOlho); sorriso.rotation.z = Math.PI; sorriso.position.set(0, -.2, .7); cab.add(sorriso);
  const boca0 = new THREE.Mesh(new THREE.TorusGeometry(.07, .028, 8, 20), matOlho); boca0.position.set(0, -.22, .7); boca0.visible = false; cab.add(boca0);
  // bochechas
  const matBoch = new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0 });
  const bochechas = [-.55, .55].map(x => { const b = new THREE.Mesh(new THREE.CircleGeometry(.08, 20), matBoch); b.position.set(x, -.14, .695); cab.add(b); return b; });
  // reflexo na tela
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(.12, .9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .08, depthWrite: false }));
  refl.position.set(-.35, .02, .695); refl.rotation.z = -.5; cab.add(refl);
  const refl2 = refl.clone(); refl2.scale.x = .4; refl2.position.x = -.2; cab.add(refl2);
  const orelhas = [-1, 1].map(s => { const o = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 4), matCor); o.position.set(s * .78, .72, 0); o.rotation.z = -s * .45; o.rotation.y = Math.PI / 4; cab.add(o); return o; });
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .4, 8), matEscuro); haste.position.y = .85; cab.add(haste);
  const bolinha = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd0574d, emissive: 0xd0574d, emissiveIntensity: .8 })); bolinha.position.y = 1.08; cab.add(bolinha);
  // sombra
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.02; cena.add(sombra);

  // Se existir modelos/robo.glb (feito no Meshy, por exemplo), ele substitui o robô feito por código
  let externo = null;
  new GLTFLoader().load('modelos/robo.glb', (g) => {
    externo = g.scene;
    const caixa = new THREE.Box3().setFromObject(externo), tam = caixa.getSize(new THREE.Vector3()), centro = caixa.getCenter(new THREE.Vector3());
    const esc = 2.4 / Math.max(tam.x, tam.y, tam.z);
    externo.scale.setScalar(esc);
    externo.position.set(-centro.x * esc, -caixa.min.y * esc - 1.02, -centro.z * esc);
    const piv = new THREE.Group(); piv.add(externo);
    robo.clear(); robo.add(piv);
  }, undefined, () => {});
  let pulo = -1, alvoX = 0, alvoY = 0, vivo = true, t0 = performance.now(), expr = 'normal', exprAte = 0;
  const olhar = e => { const b = el.getBoundingClientRect(); alvoX = ((e.clientX - b.left) / b.width - .5) * 2; alvoY = ((e.clientY - b.top) / b.height - .5) * 2; };
  window.addEventListener('pointermove', olhar);
  function quadro(agora) {
    if (!vivo) return;
    const t = (agora - t0) / 1000;
    let y = Math.sin(t * 2.2) * .06;
    let giro = 0;
    if (pulo >= 0) { const u = (t - pulo) / .7; if (u > 1) pulo = -1; else { y += Math.sin(u * Math.PI) * .6; giro = u * Math.PI * 2; } }
    robo.position.y = y; robo.rotation.y = giro + Math.sin(t * .7) * .25 + alvoX * .3;
    if (!externo) { cab.rotation.z = Math.sin(t * 1.3) * .08; cab.rotation.x = alvoY * .15; }
    rabo.rotation.z = Math.sin(t * 12) * .35;
    if (exprAte && t > exprAte) { expr = 'normal'; exprAte = 0; }
    const pisca = (t % 4) > 3.85 ? .15 : 1;
    const nor = expr === 'normal' || expr === 'pisca';
    olhos.forEach((o, i) => { o.visible = nor; o.scale.y = expr === 'pisca' && i === 1 ? .12 : pisca; });
    brilhos.forEach((b, i) => b.visible = nor && pisca > .5 && !(expr === 'pisca' && i === 1));
    felizes.forEach(o => o.visible = expr === 'feliz'); surpresos.forEach(o => o.visible = expr === 'surpreso');
    sorriso.visible = expr !== 'surpreso'; boca0.visible = expr === 'surpreso';
    sorriso.scale.setScalar(expr === 'feliz' ? 1.3 : 1);
    matBoch.opacity += ((expr === 'feliz' ? .8 : 0) - matBoch.opacity) * .15;
    refl.position.x = -.35 + Math.sin(t * .5) * .05;
    orelhas.forEach((o, i) => o.rotation.x = Math.sin(t * 3 + i) * .08);
    bolinha.material.emissiveIntensity = .5 + Math.abs(Math.sin(t * 3)) * 1;
    sombra.scale.setScalar(1 - Math.max(0, y) * .5);
    r.render(cena, cam);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  return {
    setCor(c) { matCor.color.set(c); },
    pula() { pulo = (performance.now() - t0) / 1000; },
    expressao(e, seg = 1.6) { expr = e; exprAte = (performance.now() - t0) / 1000 + seg; },
    dispose() { vivo = false; window.removeEventListener('pointermove', olhar); ro.disconnect(); r.dispose(); r.domElement.remove(); }
  };
}

window.PV3D = { criaAbertura, criaRobo };
window.dispatchEvent(new Event('pv3d-pronto'));
