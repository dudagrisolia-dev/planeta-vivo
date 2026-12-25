// Cenas 3D: abertura e robozinho. Usa Three.js (arquivo local em js/vendor).
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { EffectComposer } from './vendor/pp/EffectComposer.js';
import { RenderPass } from './vendor/pp/RenderPass.js';
import { UnrealBloomPass } from './vendor/pp/UnrealBloomPass.js';
import { GTAOPass } from './vendor/pp/GTAOPass.js';
import { OutputPass } from './vendor/pp/OutputPass.js';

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



// ---------- Setor 7: vista de cima da base ----------
export function criaSetor(el, op = {}) {
  const r = criaRenderer(el, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.0;
  r.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  // qualidade: celulares fracos ficam sem oclusão de ambiente
  const fraco = (navigator.hardwareConcurrency || 4) <= 4 || Math.min(screen.width, screen.height) < 360;
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x050b14);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 300);
  const pm = new THREE.PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = .35;
  // pós-processamento: oclusão de ambiente, brilho nas luzes e cor final
  const alvoRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(r, alvoRT);
  comp.addPass(new RenderPass(cena, cam));
  let gtao = null;
  if (!fraco) { gtao = new GTAOPass(cena, cam, 1, 1); gtao.output = GTAOPass.OUTPUT.Default; gtao.blendIntensity = .9; comp.addPass(gtao); }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .32, .4, .92); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const ro = ajustaTamanho(el, r, cam, 32);
  const roC = new ResizeObserver(() => { const w = el.clientWidth || 1, h = el.clientHeight || 1; comp.setPixelRatio(r.getPixelRatio()); comp.setSize(w, h); if (gtao) gtao.setSize(w, h); bloom.resolution.set(w, h); });
  roC.observe(el);
  const ceu = estrelas(900, 80); cena.add(ceu);
  // Terra lá embaixo
  const terraL = new THREE.Mesh(new THREE.SphereGeometry(40, 64, 48), new THREE.MeshStandardMaterial({ map: texturaTerra(true), roughness: .9 }));
  terraL.position.set(-10, -52, -30); cena.add(terraL);
  const atmL = new THREE.Mesh(new THREE.SphereGeometry(42.5, 64, 48), brilhoAtmosfera(0xff9a60)); atmL.position.copy(terraL.position); cena.add(atmL);
  const amb = new THREE.HemisphereLight(0x7fa8ff, 0x1a1020, .35); cena.add(amb);
  const sol = new THREE.DirectionalLight(0xffd9a8, .6); sol.position.set(8, 14, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 4; sol.shadow.bias = -.0005;
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); cena.add(sol);

  // plataforma
  const deck = new THREE.Group(); cena.add(deck);
  const chaoM = new THREE.MeshStandardMaterial({ color: 0x5d6b73, roughness: .7, metalness: .4 });
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.9, .4, 6), chaoM); chao.position.y = -.2; chao.receiveShadow = true; deck.add(chao);
  // placas do piso
  const placaM = new THREE.MeshStandardMaterial({ color: 0x6f7e86, roughness: .6, metalness: .4 });
  for (let a = 0; a < 6; a++) for (let k = 1; k <= 2; k++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, 1.4), placaM);
    const ang = a * Math.PI / 3 + Math.PI / 6, rr = k * 2.2; p.position.set(Math.cos(ang) * rr, .02, Math.sin(ang) * rr); p.rotation.y = -ang; p.receiveShadow = true; deck.add(p);
  }
  const borda = new THREE.Mesh(new THREE.TorusGeometry(6.6, .08, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0x6a5010 }));
  borda.rotation.x = Math.PI / 2; borda.rotation.z = Math.PI / 6; borda.position.y = .05; deck.add(borda);
  // detalhes: postes com lâmpadas na borda, caixas, tubos
  const lampM = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc860, emissiveIntensity: 0 });
  const lampadas = [];
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, x = Math.cos(a) * 6.45, z = Math.sin(a) * 6.45;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .9, 8), new THREE.MeshStandardMaterial({ color: 0x9aa9ae, metalness: .6, roughness: .4 }));
    poste.position.set(x, .45, z); poste.castShadow = true; deck.add(poste);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), lampM); lamp.position.set(x, .95, z); deck.add(lamp); lampadas.push(lamp);
  }
  const caixaM = [0xc98f5a, 0x7a8b91, 0x3b82c4].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 }));
  [[2.4, -.6, 0], [2.6, -.15, 1], [-2.7, 1.9, 2], [-2.5, 2.3, 0], [.8, -3, 1], [-1.2, -2.6, 2]].forEach(([x, z, c], i) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(.35, .3, .35, 2, .04), caixaM[c]); b.position.set(x, .15 + (i % 2) * .0, z); b.rotation.y = i; b.castShadow = b.receiveShadow = true; deck.add(b);
  });
  const tuboM = new THREE.MeshStandardMaterial({ color: 0xb8c4c9, metalness: .7, roughness: .3 });
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + Math.PI / 6, c = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 1.1, .08, Math.sin(a) * 1.1), new THREE.Vector3(Math.cos(a) * 2, .05, Math.sin(a) * 2), new THREE.Vector3(Math.cos(a) * 3.3, .08, Math.sin(a) * 3.3)]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 12, .05, 8), tuboM); t.receiveShadow = true; deck.add(t);
  }
  const metalD = new THREE.MeshStandardMaterial({ color: 0xc7d0d4, metalness: .7, roughness: .3 });
  // área de desembarque (perto do hangar), onde o grupo espera
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .05, 32), new THREE.MeshStandardMaterial({ color: 0x3a4850, roughness: .6 }));
  const padAng = Math.PI / 6 + Math.PI / 3 * 0; // entre hangar (30°) e laboratório (90°)
  const PADPOS = new THREE.Vector3(Math.cos(Math.PI / 3) * 2.75, .03, -Math.sin(Math.PI / 3) * 2.75);
  pad.position.copy(PADPOS); pad.receiveShadow = true; deck.add(pad);
  const padAnel = new THREE.Mesh(new THREE.TorusGeometry(.85, .03, 6, 40), new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0x806010 })); padAnel.rotation.x = Math.PI / 2; padAnel.position.copy(PADPOS).add(new THREE.Vector3(0, .04, 0)); deck.add(padAnel);
  // painéis solares nas pontas do hexágono
  const solarM = new THREE.MeshStandardMaterial({ color: 0x1d3f7a, metalness: .5, roughness: .25, emissive: 0x0a1a33 });
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, g = new THREE.Group(); g.position.set(Math.cos(a) * 7.6, .1, Math.sin(a) * 7.6); g.rotation.y = -a;
    const braco = new THREE.Mesh(new THREE.BoxGeometry(1, .06, .06), metalD); braco.position.x = -.5; g.add(braco);
    [-0.45, .45].forEach(z => { const pnl = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, .8), solarM); pnl.position.set(.3, .05, z); pnl.rotation.x = -.25; pnl.castShadow = true; g.add(pnl); });
    deck.add(g);
  }
  // antenas e contêineres
  [[-1.3, -5.2], [5.3, 1.4]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(.05, .08, 1.6, 8), metalD); m1.position.y = .8; g.add(m1);
    const disco = new THREE.Mesh(new THREE.SphereGeometry(.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshStandardMaterial({ color: 0xe9eef0, side: THREE.DoubleSide, metalness: .3 }));
    disco.rotation.x = Math.PI * .75; disco.position.y = 1.6; g.add(disco); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); deck.add(g);
  });
  const contM = [0xd0574d, 0x3b82c4, 0xe0a93a, 0x2f8f83].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 }));
  [[3.6, -3.6, 0, 0], [3.95, -3.2, 1, .4], [3.7, -3.4, 2, .2, .42], [-4.6, -2.3, 3, 1.1], [-4.3, -2.75, 0, 1.2]].forEach(([x, z, c, r, y]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(.7, .4, .38, 2, .03), contM[c]); b.position.set(x, .2 + (y || 0), z); b.rotation.y = r; b.castShadow = b.receiveShadow = true; deck.add(b);
  });
  // vasos com plantas perto da estufa
  const vasoM = new THREE.MeshStandardMaterial({ color: 0x8a5a3a }), folhaM = new THREE.MeshStandardMaterial({ color: 0x3f9a55, roughness: .8 });
  [[-1.9, -3.6], [-2.6, -3.1], [-1.4, -4.0]].forEach(([x, z]) => {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .22, 12), vasoM); v.position.set(x, .11, z); v.castShadow = true; deck.add(v);
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.22, 0), folhaM); f.position.set(x, .36, z); f.castShadow = true; deck.add(f);
  });
  // luzinhas ao longo dos caminhos
  const luzCaminhoM = new THREE.MeshStandardMaterial({ color: 0x7ff0dc, emissive: 0x7ff0dc, emissiveIntensity: 0 });
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) {
    const a = k * Math.PI / 3 + Math.PI / 6 + .16, rr = 1.5 + j * .6;
    const l = new THREE.Mesh(new THREE.BoxGeometry(.08, .03, .08), luzCaminhoM); l.position.set(Math.cos(a) * rr, .06, Math.sin(a) * rr); deck.add(l);
  }
  // poeira espacial flutuando
  const nP = 260, pp = new Float32Array(nP * 3); { let sd = 9; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let k = 0; k < nP; k++) pp.set([(rn() - .5) * 26, rn() * 8, (rn() - .5) * 26], k * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const poeira = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xbfe8ff, size: .05, transparent: true, opacity: .6, depthWrite: false })); cena.add(poeira);
  // brilho da energia que se espalha pelo piso
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d');
  const gg = gx.createRadialGradient(128, 128, 10, 128, 128, 128); gg.addColorStop(0, 'rgba(127,240,220,.35)'); gg.addColorStop(.6, 'rgba(127,240,220,.1)'); gg.addColorStop(1, 'rgba(127,240,220,0)');
  gx.fillStyle = gg; gx.fillRect(0, 0, 256, 256);
  const energia = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  energia.rotation.x = -Math.PI / 2; energia.position.y = .07; energia.scale.setScalar(.01); deck.add(energia);

  // reator
  const reator = new THREE.Group(); reator.userData.alvo = 'reator'; deck.add(reator);
  const metal = new THREE.MeshStandardMaterial({ color: 0xc7d0d4, metalness: .7, roughness: .3 });
  reator.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, .5, 24), metal));
  const nucleoM = new THREE.MeshStandardMaterial({ color: 0x2a3a40, emissive: 0x000000, roughness: .2 });
  const nucleo = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.6, 24), nucleoM); nucleo.position.y = 1; reator.add(nucleo);
  const aneis = [0, 1].map(i => { const a = new THREE.Mesh(new THREE.TorusGeometry(.75, .07, 10, 36), metal); a.position.y = .7 + i * .6; a.rotation.x = Math.PI / 2; reator.add(a); return a; });
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(.6, .5, .2, 24), metal); tampa.position.y = 1.9; reator.add(tampa);
  reator.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.alvo = 'reator'; } });
  const luzReator = new THREE.PointLight(0x7ff0dc, 0, 14); luzReator.position.y = 1.4; reator.add(luzReator);

  // módulos
  const MODS = [
    { id: 'laboratorio', nome: 'Laboratório', cor: 0x2f8f83, a: 90 },
    { id: 'estufa', nome: 'Estufa', cor: 0x3f9a55, a: 150 },
    { id: 'enfermaria', nome: 'Enfermaria', cor: 0xd0574d, a: 210 },
    { id: 'alojamento', nome: 'Alojamento', cor: 0x4c9be0, a: 270 },
    { id: 'oficina', nome: 'Oficina', cor: 0xe0703a, a: 330 },
    { id: 'hangar', nome: 'Hangar', cor: 0x7a5fe0, a: 30 }
  ];
  const janelaOff = new THREE.MeshStandardMaterial({ color: 0x1a2328, roughness: .3 });
  const janelaOn = new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffc860, emissiveIntensity: 1.6 });
  const modulos = {};
  for (const m of MODS) {
    const g = new THREE.Group(); g.userData.alvo = m.id;
    const ang = m.a * Math.PI / 180, rr = 4.3;
    g.position.set(Math.cos(ang) * rr, 0, -Math.sin(ang) * rr); g.rotation.y = ang - Math.PI / 2;
    const corpoM = new THREE.MeshStandardMaterial({ color: 0xe9eef0, roughness: .5, metalness: .2 });
    const corpo = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.1, 1.3, 4, .2), corpoM); corpo.position.y = .55; g.add(corpo);
    const teto = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, 1.7, 20, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: m.cor, roughness: .5 }));
    teto.rotation.z = Math.PI / 2; teto.position.y = 1.1; g.add(teto);
    const janelas = [-.45, 0, .45].map(x => { const j = new THREE.Mesh(new THREE.PlaneGeometry(.28, .26), janelaOff); j.position.set(x, .62, .66); g.add(j); return j; });
    const porta = new THREE.Mesh(new THREE.PlaneGeometry(.36, .55), new THREE.MeshStandardMaterial({ color: m.cor })); porta.position.set(0, .28, .661); g.add(porta);
    if (m.id === 'estufa') { const cup = new THREE.Mesh(new THREE.SphereGeometry(.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfe8d0, transparent: true, opacity: .55, roughness: .1 })); cup.position.set(0, 1.5, 0); g.add(cup); }
    if (m.id === 'hangar') { const ant = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8, 8), metal); ant.position.set(.6, 1.6, 0); g.add(ant); }
    // placa com nome
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 64; const px = pc.getContext('2d');
    px.fillStyle = 'rgba(8,20,24,.85)'; px.beginPath(); px.roundRect(4, 4, 248, 56, 28); px.fill();
    px.fillStyle = '#fff'; px.font = '600 30px system-ui'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText(m.nome, 128, 34);
    const placa = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, depthTest: false }));
    placa.scale.set(1.6, .4, 1); placa.position.y = 2.15; placa.visible = false; g.add(placa);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.alvo = m.id; } });
        // ícone de raio quando o módulo está sem energia
    const ic = document.createElement('canvas'); ic.width = ic.height = 64; const ix = ic.getContext('2d');
    ix.fillStyle = '#e0a93a'; ix.beginPath(); ix.arc(32, 32, 28, 0, 7); ix.fill(); ix.fillStyle = '#1f2d33'; ix.font = '700 38px system-ui'; ix.textAlign = 'center'; ix.textBaseline = 'middle'; ix.fillText('⚡', 32, 35);
    const raio = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(ic), transparent: true, depthTest: false })); raio.scale.setScalar(.7); raio.position.y = 2.3; raio.visible = false; g.add(raio);
    const luzMod = new THREE.PointLight(0xffd9a0, 0, 3.2); luzMod.position.set(0, .7, 1.1); g.add(luzMod);
    deck.add(g); modulos[m.id] = { g, janelas, placa, raio, luzMod, on: false };
  }

  // sobreviventes
  const modsOnRef = new Set(op.modulos || []);
  const CORP = { pesq: 0x2f8f83, med: 0xf4f7f8, eng: 0xe0703a, agr: 0x3f9a55 };
  const pessoas = [];
  const grupo = op.grupo || { pesq: 3, med: 3, eng: 3, agr: 3 };
  let sem = 5; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const PREDIO = { pesq: 'laboratorio', eng: 'oficina', med: 'enfermaria', agr: 'estufa' };
  const tmpV = new THREE.Vector3();
  // sem prédio da profissão: o grupo espera junto na área de desembarque; com prédio: trabalha nele
  const ponto = (tipo) => {
    const mid = tipo && PREDIO[tipo];
    if (mid && modsOnRef.has(mid) && modulos[mid]) {
      modulos[mid].g.getWorldPosition(tmpV);
      const fora = tmpV.clone().setY(0).normalize();
      const lado = new THREE.Vector3(-fora.z, 0, fora.x);
      return tmpV.clone().setY(0).addScaledVector(fora, -1.05).addScaledVector(lado, (rnd() - .5) * 1.4).addScaledVector(fora, (rnd() - .5) * .4);
    }
    const a = rnd() * 6.28, rr = rnd() * .75; return PADPOS.clone().setY(0).add(new THREE.Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr));
  };
  for (const [k, n] of Object.entries(grupo)) for (let i = 0; i < n; i++) {
    const p = new THREE.Group();
    // proporções fofinhas (cabeça grande), como os bonequinhos de jogos de base
    const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .12, 4, 10), new THREE.MeshStandardMaterial({ color: CORP[k], roughness: .6 })); corpo.position.y = .2; p.add(corpo);
    const pele = [0xf6d2b8, 0xc98d63, 0x7a4a2c, 0xe8b48f][Math.floor(rnd() * 4)];
    const cab = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), new THREE.MeshStandardMaterial({ color: pele, roughness: .7 })); cab.position.y = .5; p.add(cab);
    const cabelo = new THREE.Mesh(new THREE.SphereGeometry(.155, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), new THREE.MeshStandardMaterial({ color: [0x2b1d16, 0x5a3a22, 0xc7c7c7, 0x1a1a1a][Math.floor(rnd() * 4)], roughness: .8 })); cabelo.position.y = .52; cabelo.rotation.x = -.25; p.add(cabelo);
    const olhoM = new THREE.MeshBasicMaterial({ color: 0x1f2d33 });
    [-.05, .05].forEach(x => { const o = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), olhoM); o.position.set(x, .51, .14); p.add(o); });
    if (k === 'med') { const cruz = new THREE.Mesh(new THREE.BoxGeometry(.08, .02, .02), new THREE.MeshBasicMaterial({ color: 0xd0574d })); cruz.position.set(0, .24, .1); p.add(cruz); const c2 = cruz.clone(); c2.scale.set(.25, 4, 1); p.add(c2); }
    if (k === 'eng') { const cap = new THREE.Mesh(new THREE.SphereGeometry(.105, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd76a })); cap.position.y = .56; cap.scale.setScalar(1.5); p.add(cap); }
    p.traverse(o => { if (o.isMesh) o.castShadow = true; });
    p.userData = { tipo: k, vel: .6 + rnd() * .4, fase: rnd() * 6, espera: rnd() * 2 }; p.position.copy(ponto(k)); p.userData.alvo = ponto(k);
    deck.add(p); pessoas.push(p);
  }

  // câmera e toque
  let ligado = !!op.ligado, ligT = -1, chamados = null;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const toque = (e) => {
    const b = r.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(deck.children, true).find(h => h.object.userData.alvo);
    if (hit && op.aoTocar) op.aoTocar(hit.object.userData.alvo);
  };
  // arrastar para passear, pinça ou roda para zoom; toque curto seleciona
  const alvoCam = new THREE.Vector3(0, -.6, 0); let dist = 17.5;
  const ptrs = new Map(); let arrastou = false, ini = null, pinca0 = 0, dist0 = dist;
  const el3 = r.domElement; el3.style.touchAction = 'none';
  el3.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptrs.size === 1) { ini = { x: e.clientX, y: e.clientY }; arrastou = false; } if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinca0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = dist; } });
  el3.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return; const ant = ptrs.get(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); dist = Math.max(9, Math.min(24, dist0 * pinca0 / Math.max(1, d))); arrastou = true; return; }
    const dx = e.clientX - ant.x, dy = e.clientY - ant.y; if (ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 8) arrastou = true;
    if (arrastou) { const k = dist / 600; alvoCam.x -= (dx + dy) * k * .7; alvoCam.z -= (dy - dx) * k * .7; const rr = Math.hypot(alvoCam.x, alvoCam.z); if (rr > 4.5) { alvoCam.x *= 4.5 / rr; alvoCam.z *= 4.5 / rr; } }
  });
  const solta = e => { const era = ptrs.size; ptrs.delete(e.pointerId); if (era === 1 && !arrastou && e.type === 'pointerup') toque(e); };
  el3.addEventListener('pointerup', solta); el3.addEventListener('pointercancel', solta);
  el3.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(9, Math.min(24, dist * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });
  const modsOn = modsOnRef;
  let nivelLuz = 0;
  const pintaModulos = () => {
    for (const [id, m] of Object.entries(modulos)) {
      const on = nivelLuz > .6 && modsOn.has(id);
      m.janelas.forEach(j => j.material = on ? janelaOn : janelaOff); m.luzMod.intensity = on ? 2.2 : 0;
      m.placa.visible = nivelLuz > .6; m.raio.visible = nivelLuz > .6 && !on;
    }
  };
  const aplicaLuz = (k) => {
    nivelLuz = k;
    nucleoM.emissive.setRGB(.2 * k, .9 * k, .8 * k); nucleoM.emissiveIntensity = 1.6;
    luzReator.intensity = 9 * k; energia.scale.setScalar(Math.max(.01, k * .8));
    amb.intensity = .35 + .2 * k; sol.intensity = .6 + .7 * k; lampM.emissiveIntensity = 2 * k; luzCaminhoM.emissiveIntensity = 2.2 * k;
    pintaModulos();
  };
  aplicaLuz(ligado ? 1 : 0);
  let vivo = true, t0 = performance.now(), ultimo = t0;
  function quadro(agora) {
    if (!vivo) return;
    const t = (agora - t0) / 1000, dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
    const dir = new THREE.Vector3(.56, .66, .5).normalize(); cam.position.copy(alvoCam).addScaledVector(dir, dist); cam.lookAt(alvoCam);
    // reator
    const vel = ligado ? 1 : .08;
    aneis[0].rotation.z += dt * 1.2 * vel; aneis[1].rotation.z -= dt * .9 * vel;
    if (!ligado && ligT < 0) { nucleoM.emissive.setRGB(.05 + Math.max(0, Math.sin(t * 9)) * .05 * (Math.sin(t * 1.7) > .6 ? 1 : 0), 0, 0); }
    if (ligT >= 0) { const k = Math.min(1, (t - ligT) / 2.5); aplicaLuz(k * k * (3 - 2 * k)); if (k >= 1) { ligT = -1; ligado = true; op.aoLigar && op.aoLigar(); } }
    // pessoas andando
    for (const p of pessoas) {
      const u = p.userData;
      let alvo = u.alvo;
      if (chamados && chamados.includes(p)) alvo = u.posReator;
      const d = alvo.clone().sub(p.position); d.y = 0;
      if (d.length() < .1) { if (!chamados || !chamados.includes(p)) { u.espera -= dt; if (u.espera < 0) { u.alvo = ponto(u.tipo); u.espera = 1.5 + rnd() * 3; } } p.position.y = 0; p.rotation.y += Math.sin(t * 2 + u.fase) * .003; }
      else { d.normalize(); p.position.addScaledVector(d, u.vel * dt); p.rotation.y = Math.atan2(d.x, d.z); p.position.y = Math.abs(Math.sin(t * 10 + u.fase)) * .04; }
    }
    terraL.rotation.y = t * .01;
    const pa = poeira.geometry.attributes.position; for (let k = 0; k < pa.count; k++) { let y = pa.getY(k) + dt * .15; if (y > 8) y = 0; pa.setY(k, y); } pa.needsUpdate = true;
    for (const m of Object.values(modulos)) if (m.raio.visible) m.raio.position.y = 2.3 + Math.sin(t * 3) * .08;
    comp.render();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  const v = new THREE.Vector3();
  return {
    // engenheiros (ou qualquer um) vão até o reator; depois ele liga
    consertar(seg = 3) {
      const eng = pessoas.filter(p => p.userData.tipo === 'eng');
      chamados = (eng.length ? eng : pessoas.slice(0, 1));
      chamados.forEach((p, i) => { const a = i / chamados.length * 6.28; p.userData.posReator = new THREE.Vector3(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45); });
      setTimeout(() => { ligT = (performance.now() - t0) / 1000; setTimeout(() => { chamados = null; }, 2600); }, seg * 1000);
    },
    // posição na tela de um alvo, para a mãozinha apontar
    naTela(id) {
      const o = id === 'reator' ? reator : modulos[id] && modulos[id].g; if (!o) return null;
      o.getWorldPosition(v); v.y += 1; v.project(cam);
      const b = r.domElement.getBoundingClientRect();
      return { x: (v.x + 1) / 2 * b.width, y: (1 - v.y) / 2 * b.height };
    },
    get ligado() { return ligado; },
    // engenheiros vão até um módulo e religam
    religar(id, seg = 3, aoFim) {
      const m = modulos[id]; if (!m) return;
      const eng = pessoas.filter(p => p.userData.tipo === 'eng'); chamados = eng.length ? eng : pessoas.slice(0, 1);
      const pos = new THREE.Vector3(); m.g.getWorldPosition(pos);
      chamados.forEach((p, i) => { p.userData.posReator = pos.clone().add(new THREE.Vector3(Math.cos(i * 2) * .9, 0, Math.sin(i * 2) * .9)).multiplyScalar(.85); });
      setTimeout(() => { modsOn.add(id); pintaModulos(); chamados = null; pessoas.forEach(p => { if (PREDIO[p.userData.tipo] === id) { p.userData.alvo = ponto(p.userData.tipo); p.userData.espera = 0; } }); aoFim && aoFim(); }, seg * 1000);
    },
    dispose() { vivo = false; ro.disconnect(); roC.disconnect(); comp.dispose && comp.dispose(); r.dispose(); r.domElement.remove(); }
  };
}
window.PV3D = { criaAbertura, criaRobo, criaSetor };
window.dispatchEvent(new Event('pv3d-pronto'));
