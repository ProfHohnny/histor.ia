/* Vozes de Jahu · avatar 3D (Three.js)
   Mostra um busto estilizado, criado por código, cujo maxilar e cabeça acompanham a fala.
   Quando existir um modelo seu em assets/vozes/modelos/<personagem>.glb, ele passa a ser usado no lugar do busto.
   O modelo pode ter:
     - formas de boca (morph targets) com nomes do padrão Oculus (viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, viseme_PP, viseme_FF)
       ou ARKit (jawOpen, mouthFunnel, mouthPucker, mouthClose, mouthSmileLeft, mouthSmileRight, eyeBlinkLeft, eyeBlinkRight);
     - ou um osso chamado "jaw" (maxilar);
     - ou nenhum dos dois, e então ele ganha só movimento sutil de cabeça e brilho ao falar. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function mat(cor, rug) { return new THREE.MeshStandardMaterial({ color: cor, roughness: rug == null ? .75 : rug, metalness: 0 }); }
function esfera(r, w, h, m, sx, sy, sz) { var g = new THREE.Mesh(new THREE.SphereGeometry(r, w || 28, h || 20), m); g.scale.set(sx || 1, sy || 1, sz || 1); return g; }

/* ---------- busto procedural ---------- */
function construirBusto(p) {
  var pele = mat(p.pele || '#b98a63'), g = new THREE.Group(), o = { grupo: g };
  var corPele = new THREE.Color(p.pele || '#b98a63'), escuro = corPele.clone().multiplyScalar(.45);

  // base de pedra e torso
  var pedra = mat('#3a342e', .95);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .23, .045, 40), pedra); base.position.y = -.43; g.add(base);
  var corpo = new THREE.Group(); g.add(corpo); o.corpo = corpo;
  if (p.id === 'frei') {
    var habito = mat('#5b3f2a', .9);
    var manto = new THREE.Mesh(new THREE.CylinderGeometry(.075, .19, .34, 40, 1, true), habito); manto.position.y = -.25; corpo.add(manto);
    var ombros = esfera(.12, 32, 16, habito, 1.35, .55, .9); ombros.position.y = -.1; corpo.add(ombros);
    var capuz = new THREE.Mesh(new THREE.TorusGeometry(.083, .028, 14, 36), habito); capuz.rotation.x = Math.PI / 2.3; capuz.position.set(0, -.065, -.02); corpo.add(capuz);
    var cordao = mat('#efe8d6', .8);
    var c1 = new THREE.Mesh(new THREE.TorusGeometry(.115, .007, 8, 36), cordao); c1.rotation.x = Math.PI / 2; c1.position.y = -.245; corpo.add(c1);
    [-.01, .02, .05].forEach(function (dx, i) { var n = esfera(.009, 10, 8, cordao); n.position.set(.09 + dx * .3, -.29 - i * .03, .075); corpo.add(n); });
  } else {
    var casaco = mat('#4a3626', .85), cola = mat('#e8e2cf', .9);
    var torso = esfera(.15, 32, 20, casaco, 1.25, .7, .85); torso.position.y = -.2; corpo.add(torso);
    var gola = new THREE.Mesh(new THREE.TorusGeometry(.072, .021, 12, 32), cola); gola.rotation.x = Math.PI / 2; gola.position.y = -.075; corpo.add(gola);
    var base2 = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, .2, 36, 1, true), casaco); base2.position.y = -.33; corpo.add(base2);
  }

  var pescoco = new THREE.Mesh(new THREE.CylinderGeometry(.043, .052, .13, 24), pele); pescoco.position.y = -.1; g.add(pescoco);

  // cabeça
  var cabeca = new THREE.Group(); cabeca.position.y = .02; g.add(cabeca); o.cabeca = cabeca;
  var cr = esfera(.113, 36, 28, pele, .92, 1.16, 1.0); cr.position.y = .035; cabeca.add(cr);
  [-1, 1].forEach(function (s) { var orelha = esfera(.02, 12, 10, pele, .5, 1.1, 1); orelha.position.set(s * .108, .015, -.005); cabeca.add(orelha); });
  var nariz = new THREE.Mesh(new THREE.ConeGeometry(.024, .062, 8), pele); nariz.rotation.x = Math.PI / 2; nariz.position.set(0, .022, .118); cabeca.add(nariz);

  // olhos e pálpebras
  var branco = mat('#f2eee6', .4), pupila = mat('#241812', .3);
  o.olhos = []; o.palpebras = [];
  [-1, 1].forEach(function (s) {
    var olho = esfera(.0165, 18, 14, branco); olho.position.set(s * .04, .055, .098); cabeca.add(olho);
    var pu = esfera(.0085, 12, 10, pupila); pu.position.set(0, 0, .0125); olho.add(pu); o.olhos.push(olho);
    var lid = esfera(.0185, 18, 12, pele, 1, .0, 1); lid.position.set(s * .04, .066, .1); lid.userData.y = .066; cabeca.add(lid); o.palpebras.push(lid);
  });
  var sobr = mat(p.id === 'frei' ? '#8a857b' : '#2b1e16', .9); o.sobrancelhas = [];
  [-1, 1].forEach(function (s) { var b = new THREE.Mesh(new THREE.BoxGeometry(.046, .0075, .012), sobr); b.position.set(s * .04, .084, .103); b.userData.y = .084; b.rotation.z = -s * .08; cabeca.add(b); o.sobrancelhas.push(b); });

  // boca e queixo articulados (o queixo e o lábio inferior descem, a abertura escura cresce)
  var jaw = new THREE.Group(); jaw.position.set(0, -.012, 0); cabeca.add(jaw); o.jaw = jaw;
  var queixo = esfera(.05, 20, 14, pele, 1.45, .62, .85); queixo.position.set(0, -.036, .066); jaw.add(queixo);
  var labio = mat('#8c4a3e', .6), interior = mat('#240d0b', .9);
  var boca = esfera(.04, 18, 12, interior, 1.25, .1, .35); boca.position.set(0, -.016, .108); cabeca.add(boca); o.boca = boca;
  var labioInf = esfera(.021, 14, 10, labio, 2.3, .42, .62); labioInf.position.set(0, -.02, .111); jaw.add(labioInf); o.labioInf = labioInf; labioInf.userData.y = -.02;
  var labioSup = esfera(.021, 14, 10, labio, 2.3, .42, .62); labioSup.position.set(0, -.011, .111); labioSup.userData.y = -.011; cabeca.add(labioSup); o.labioSup = labioSup;

  // acessórios por personagem
  if (p.id === 'joao') {
    var couro = mat('#5a3a22', .7), latao = mat('#b08a3a', .35), vidro = mat('#9ec4cf', .15);
    var capacete = new THREE.Mesh(new THREE.SphereGeometry(.122, 32, 20, 0, Math.PI * 2, 0, Math.PI * .56), couro); capacete.scale.set(.94, 1.15, 1.04); capacete.position.set(0, .043, -.004); cabeca.add(capacete);
    var borda = new THREE.Mesh(new THREE.TorusGeometry(.116, .007, 8, 40), couro); borda.rotation.x = Math.PI / 2; borda.position.set(0, .018, -.004); borda.scale.set(.96, 1.05, 1); cabeca.add(borda);
    [-1, 1].forEach(function (s) {
      var aba = esfera(.03, 12, 10, couro, .55, 1.25, .8); aba.position.set(s * .112, .004, -.004); cabeca.add(aba);
      var aro = new THREE.Mesh(new THREE.TorusGeometry(.027, .0075, 10, 24), latao); aro.position.set(s * .036, .118, .095); aro.rotation.x = -.5; cabeca.add(aro);
      var lente = new THREE.Mesh(new THREE.CircleGeometry(.024, 20), vidro); lente.position.set(s * .036, .118, .097); lente.rotation.x = -.5; cabeca.add(lente);
    });
  } else if (p.id === 'frei') {
    var cabelo = mat('#8a857b', .95);
    var pts = []; for (var a = -.64; a <= .64; a += .08) pts.push(new THREE.Vector3(Math.sin(a * Math.PI) * .104, .012 + Math.cos(a * Math.PI * 1.2) * .02, -Math.cos(a * Math.PI) * .1));
    var anel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .017, 8, false), cabelo); cabeca.add(anel);
    var barba = esfera(.05, 16, 12, cabelo, 1.25, .5, .6); barba.position.set(0, -.062, .07); jaw.add(barba);
  }

  o.pose = { y: g.position.y };
  return o;
}

/* ---------- animação ---------- */
export function criarAvatar(canvas, opc) {
  opc = opc || {};
  var renderer = opc.criarRenderer ? opc.criarRenderer(canvas) : new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  if (renderer.outputColorSpace !== undefined) renderer.outputColorSpace = THREE.SRGBColorSpace;
  var cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 20); cam.position.set(0, .02, 1.45); cam.lookAt(0, -.02, 0);
  cena.add(new THREE.HemisphereLight(0xfff2e0, 0x2a1d14, .9));
  var chave = new THREE.DirectionalLight(0xffe2bf, 2.1); chave.position.set(1.2, 1.4, 1.6); cena.add(chave);
  var contra = new THREE.DirectionalLight(0x9db8ff, 1.0); contra.position.set(-1.6, .8, -1.2); cena.add(contra);
  var halo = new THREE.PointLight(0xffffff, 0, 3); halo.position.set(0, .1, .6); cena.add(halo);

  // aura atrás do busto
  var cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128;
  var cx = cv2.getContext('2d'); if (cx) { var gr = cx.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128); }
  var texAura; if (cx) texAura = new THREE.CanvasTexture(cv2); else { texAura = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); texAura.needsUpdate = true; }
  var aura = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: texAura, transparent: true, opacity: .0, depthWrite: false, blending: THREE.AdditiveBlending }));
  aura.position.set(0, .02, -.4); cena.add(aura);

  var E = { persona: null, busto: null, modelo: null, t: 0, piscada: 0, proxPiscada: 2, mx: 0, my: 0, jaw: 0, larg: 1, ab: 0, rodando: true, quadro: 0 };
  var reduz = !!opc.reduzirMovimento;

  function limpar() {
    if (E.busto) { cena.remove(E.busto.grupo); E.busto.grupo.traverse(function (n) { if (n.geometry) n.geometry.dispose(); }); E.busto = null; }
    if (E.modelo) { cena.remove(E.modelo.raiz); E.modelo = null; }
  }

  function prepararModelo(gltf, p) {
    var raiz = new THREE.Group(), cena3d = gltf.scene; raiz.add(cena3d);
    var caixa = new THREE.Box3().setFromObject(cena3d), tam = caixa.getSize(new THREE.Vector3()), centro = caixa.getCenter(new THREE.Vector3());
    var k = .85 / Math.max(.001, tam.y); cena3d.scale.setScalar(k); cena3d.position.set(-centro.x * k, -centro.y * k - .05, -centro.z * k);
    var morfos = [], jawOsso = null;
    cena3d.traverse(function (n) {
      if (n.isMesh && n.morphTargetDictionary) morfos.push(n);
      if (n.isBone && /jaw/i.test(n.name) && !jawOsso) jawOsso = { osso: n, rx: n.rotation.x };
    });
    var nomes = {}; morfos.forEach(function (m) { Object.keys(m.morphTargetDictionary).forEach(function (k2) { nomes[k2] = 1; }); });
    var tem = function (n) { return !!nomes[n]; };
    E.modelo = { raiz: raiz, morfos: morfos, jawOsso: jawOsso, nomes: nomes, atual: {}, tipo: (tem('viseme_aa') || tem('jawOpen') || tem('mouthOpen')) ? 'morfos' : (jawOsso ? 'osso' : 'estatico') };
    E.modelo.info = E.modelo.tipo === 'morfos' ? 'modelo com formas de boca' : E.modelo.tipo === 'osso' ? 'modelo com maxilar' : 'modelo estático (movimento sutil e brilho)';
    cena.add(raiz);
    if (opc.aoCarregarModelo) opc.aoCarregarModelo(p, E.modelo.info);
  }

  function definirPersona(p) {
    E.persona = p; limpar();
    E.busto = construirBusto(p); cena.add(E.busto.grupo);
    aura.material.color.set(p.cor || '#ffffff'); halo.color.set(p.cor || '#ffffff');
    if (p.modelo && opc.carregarModelos !== false) {
      new GLTFLoader().load(p.modelo, function (gltf) {
        if (E.persona !== p) return;
        if (E.busto) E.busto.grupo.visible = false;
        prepararModelo(gltf, p);
      }, undefined, function () { /* sem arquivo: continua com o busto */ });
    }
  }

  function morfo(nome, v, dt) {
    var m = E.modelo; if (!m.nomes[nome]) return;
    var atual = m.atual[nome] || 0; atual += (v - atual) * Math.min(1, dt * 22); m.atual[nome] = atual;
    m.morfos.forEach(function (mesh) { var i = mesh.morphTargetDictionary[nome]; if (i !== undefined) mesh.morphTargetInfluences[i] = atual; });
  }
  var VOGAL = { a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_U', PP: 'viseme_PP', FF: 'viseme_FF', cons: 'viseme_DD' };
  function animarModelo(n, dt) {
    var m = E.modelo, ab = n.abertura, vis = n.visema;
    if (m.tipo === 'morfos') {
      Object.keys(VOGAL).forEach(function (k) { morfo(VOGAL[k], vis === k ? Math.min(1, .35 + ab) : 0, dt); });
      morfo('jawOpen', ab * (vis === 'a' ? .75 : vis === 'o' ? .5 : vis === 'e' ? .45 : .28), dt);
      morfo('mouthOpen', ab * .5, dt);
      morfo('mouthFunnel', vis === 'o' ? .6 * ab : 0, dt); morfo('mouthPucker', vis === 'u' ? .7 * ab : 0, dt);
      morfo('mouthClose', vis === 'PP' ? 1 : 0, dt);
      morfo('mouthSmileLeft', vis === 'i' ? .35 : 0, dt); morfo('mouthSmileRight', vis === 'i' ? .35 : 0, dt);
      var pis = E.piscada > 0 ? Math.sin(Math.min(1, (.16 - E.piscada) / .16) * Math.PI) : 0;
      morfo('eyeBlinkLeft', pis, dt); morfo('eyeBlinkRight', pis, dt);
    } else if (m.tipo === 'osso' && m.jawOsso) {
      m.jawOsso.osso.rotation.x += (m.jawOsso.rx + ab * .35 - m.jawOsso.osso.rotation.x) * Math.min(1, dt * 20);
    } else {
      var s = 1 + ab * .012; m.raiz.scale.setScalar(s);
      m.raiz.traverse(function (o) { if (o.isMesh && o.material && 'emissiveIntensity' in o.material) { o.material.emissive = o.material.emissive || new THREE.Color(0); if (o.material.emissive.setStyle) o.material.emissive.set(E.persona.cor || '#ffffff'); o.material.emissiveIntensity = ab * .25; } });
    }
    m.raiz.rotation.x = n.pulso * .035 + (reduz ? 0 : Math.sin(E.t * .8) * .01);
    m.raiz.rotation.y = E.mx * .25 + (reduz ? 0 : Math.sin(E.t * .5) * .06);
  }

  function animarBusto(n, dt) {
    var b = E.busto, t = E.t, ab = n.abertura, vis = n.visema;
    var alvoJaw = ab * .22; E.jaw += (alvoJaw - E.jaw) * Math.min(1, dt * 20); b.jaw.rotation.x = E.jaw * .6; b.jaw.position.y = -.012 - E.jaw * .03;
    var larg = vis === 'o' || vis === 'u' ? .72 : vis === 'i' || vis === 'e' ? 1.12 : 1; E.larg += (larg - E.larg) * Math.min(1, dt * 16);
    var abre = Math.min(1, E.jaw / .22);
    b.boca.scale.set(1.25 * E.larg, .08 + abre * (vis === 'o' || vis === 'u' ? .5 : .62), .35);
    b.labioInf.scale.x = 2.3 * E.larg; b.labioSup.scale.x = 2.3 * E.larg;
    b.labioSup.position.y = b.labioSup.userData.y + (vis === 'PP' ? -.003 : abre * .004);
    // piscar
    var pis = E.piscada > 0 ? Math.sin(Math.min(1, (.16 - E.piscada) / .16) * Math.PI) : 0;
    b.palpebras.forEach(function (l) { l.scale.y = .02 + pis * 1.0; l.position.y = l.userData.y - (1 - pis) * .004 + 0; });
    // sobrancelhas acompanham a ênfase
    b.sobrancelhas.forEach(function (s) { s.position.y = s.userData.y + n.pulso * .004; });
    // cabeça e corpo
    var sway = reduz ? 0 : 1;
    b.cabeca.rotation.y += ((E.mx * .35 + Math.sin(t * .5) * .07 * sway) - b.cabeca.rotation.y) * Math.min(1, dt * 4);
    b.cabeca.rotation.x += ((-E.my * .2 + n.pulso * .045 + Math.sin(t * .7) * .012 * sway) - b.cabeca.rotation.x) * Math.min(1, dt * 6);
    b.corpo.scale.y = 1 + Math.sin(t * 1.4) * .006 * sway;
    var olhaX = E.mx * .006, olhaY = -E.my * .004; b.olhos.forEach(function (o) { o.children[0].position.x = olhaX; o.children[0].position.y = olhaY; });
  }

  function quadro(agora) {
    if (!E.rodando) return;
    var dt = Math.min(.05, (agora - (E.ultimo || agora)) / 1000); E.ultimo = agora; E.t += dt;
    if (E.piscada > 0) E.piscada = Math.max(0, E.piscada - dt);
    else { E.proxPiscada -= dt; if (E.proxPiscada <= 0) { E.piscada = .16; E.proxPiscada = 2 + Math.random() * 3.5; } }
    var n = (opc.nivel && opc.nivel()) || { abertura: 0, visema: null, pulso: 0, ativa: false };
    if (E.busto && E.busto.grupo.visible) animarBusto(n, dt);
    if (E.modelo) animarModelo(n, dt);
    E.ab += ((n.ativa ? .22 + n.abertura * .25 : 0) - E.ab) * Math.min(1, dt * 5);
    aura.material.opacity = E.ab; halo.intensity = E.ab * 2.2;
    renderer.render(cena, cam);
    E.quadro = requestAnimationFrame(quadro);
  }

  function ajustar() {
    var r = canvas.getBoundingClientRect(), w = Math.max(160, r.width || 320), h = Math.max(160, r.height || 320);
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < .8 ? 1.75 : 1.45; cam.updateProjectionMatrix();
  }
  var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ajustar) : null; if (ro) ro.observe(canvas); ajustar();
  function mover(e) { var r = canvas.getBoundingClientRect(); E.mx = ((e.clientX - r.left) / r.width - .5) * 2; E.my = ((e.clientY - r.top) / r.height - .5) * 2; }
  if (!reduz) window.addEventListener('pointermove', function (e) { mover(e); }, { passive: true });
  document.addEventListener('visibilitychange', function () { E.rodando = !document.hidden; if (E.rodando) { E.ultimo = 0; E.quadro = requestAnimationFrame(quadro); } });

  if (opc.persona) definirPersona(opc.persona);
  E.quadro = requestAnimationFrame(quadro);
  return {
    trocar: definirPersona,
    reduzir: function (v) { reduz = !!v; },
    quadro: function (ms) { E.ultimo = ms - 16; quadro(ms); },   // usado em testes
    destruir: function () { E.rodando = false; cancelAnimationFrame(E.quadro); if (ro) ro.disconnect(); renderer.dispose(); },
    estado: function () { return E; }
  };
}