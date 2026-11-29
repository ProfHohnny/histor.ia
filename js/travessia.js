/* Travessia do Jahú · v2 com pixel art
   Etapa jogável: Cabo Verde → Fernando de Noronha (abril de 1927).
   Durante o voo só aparecem o cenário, o avião e o painel. O conteúdo histórico fica no diário de bordo.
   Se algum arquivo de assets/pixel/ faltar, o jogo usa o desenho vetorial como reserva. */
(function () {
  'use strict';

  var W = 960, H = 540, DUR = 85;
  var PH = 140, PY = H - PH, SEA = PY - 15, HOR = 285, TW = 1920;     // painel embaixo, mar acima dele
  var ROTA_KM = 2300;                                                  // estimativa em linha reta, Cabo Verde → Noronha
  var cv = document.getElementById('tela'), main = cv.getContext('2d'), cx = main;
  var $ = function (id) { return document.getElementById(id); };
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- assets ---------- */
  var A = {};
  function carregar(k, src) {
    var im = new Image(); A[k] = { img: im, ok: false };
    im.onload = function () { A[k].ok = true; if (k === 'painel') $('jogo').classList.add('com-painel'); if (S && S.estado !== 'jogando' && S.estado !== 'chegada') desenhar(); };
    im.src = src;
  }
  carregar('fundo', 'assets/pixel/fundo-tile.png');
  carregar('ilha', 'assets/pixel/ilha-chegada.png');
  carregar('jahu', 'assets/pixel/jahu.png');
  carregar('painel', 'assets/pixel/painel-base.png');
  var ecv = document.createElement('canvas'); ecv.width = W / 3; ecv.height = H / 3; var ecx = ecv.getContext('2d');   // entidades em baixa resolução
  var pcv = document.createElement('canvas'); pcv.width = 2172; pcv.height = 317; var pcx = pcv.getContext('2d');       // painel em resolução original

  /* ---------- conteúdo educativo (consultado no diário de bordo) ---------- */
  var ITENS = [
    { nome: 'Bomba manual de gasolina', txt: 'Perto de Valência, a alimentação automática de combustível falhou e a tripulação teve de bombear a gasolina à mão.' },
    { nome: 'Bússola do navegador', txt: 'O navegador da viagem era Newton Braga, responsável por manter o Jahu na rota sobre o oceano.' },
    { nome: 'Laudo do consulado', txt: 'Em Gibraltar, o consulado brasileiro emitiu um laudo técnico confirmando que o avião havia sofrido sabotagem.' },
    { nome: 'Peça do motor', txt: 'Em Cabo Verde, o motor do Jahu passou por uma reforma completa. O mecânico da viagem era Vasco Cinquini.' },
    { nome: 'Carta da rota', txt: 'A travessia do Atlântico Sul saiu da ilha de Santiago, em Cabo Verde, e terminou em Fernando de Noronha.' },
    { nome: 'Escritura da herança', txt: 'João Ribeiro de Barros vendeu a parte que tinha na herança do pai para comprar o hidroavião.' },
    { nome: 'Matrícula I-BAUQ', txt: 'O Jahu era pintado de vermelho e levava a matrícula italiana I-BAUQ.' }
  ];
  var ITEM_AT = [8, 20, 32, 44, 56, 68, 80];
  var FATOS = [
    { t: 'A viagem', x: 'O Jahu saiu de Gênova em outubro de 1926. A etapa do jogo é a travessia do Atlântico Sul, em abril de 1927.' },
    { t: 'A aeronave', x: 'O Jahu é um Savoia-Marchetti S.55: feito de madeira, com mais de quatro toneladas e casco duplo.' },
    { t: 'Os motores', x: 'Os dois motores V-12 ficam em linha sobre a asa, um puxando e outro empurrando.' },
    { t: 'A tripulação', x: 'Comandante João Ribeiro de Barros, navegador Newton Braga, mecânico Vasco Cinquini e copiloto João Negrão.' },
    { t: 'O comandante', x: 'Ribeiro de Barros nasceu em Jaú. Deu ao avião o nome da cidade, com a grafia da época: Jahú.' },
    { t: 'A chegada', x: 'O destino desta etapa é Fernando de Noronha. Em 1º de agosto de 1927, o Jahu pousou em Santo Amaro, em São Paulo.' }
  ];
  var TURB = [[26, 36], [52, 62], [76, 84]];

  var S = null, keys = { up: false, down: false }, tocar = { up: false, down: false };
  var raf = 0, ultimo = 0;
  var fundoVet = [];
  for (var i = 0; i < 9; i++) fundoVet.push({ x: rnd(0, W), y: rnd(30, SEA - 120), s: rnd(.6, 1.4), v: rnd(.12, .3) });

  /* ---------- registros salvos no navegador ---------- */
  function recorde() { try { return +localStorage.getItem('travessia-recorde') || 0; } catch (e) { return 0; } }
  function salvarRecorde(p) { try { localStorage.setItem('travessia-recorde', p); } catch (e) {} }
  function lerDiario() {
    try { var d = JSON.parse(localStorage.getItem('travessia-diario') || '[]'); return Array.isArray(d) ? d.filter(function (n) { return n >= 0 && n < ITENS.length; }) : []; } catch (e) { return []; }
  }
  var diario = lerDiario();
  function salvarDiario() { try { localStorage.setItem('travessia-diario', JSON.stringify(diario)); } catch (e) {} }

  /* ---------- som (gerado no navegador, sem arquivos) ---------- */
  var audio = null, somOn = true;
  try { somOn = localStorage.getItem('travessia-som') !== '0'; } catch (e) {}
  function ctxAudio() {
    if (!audio) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); }
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tom(freq, ini, dur, vol, tipo) {
    var a = ctxAudio(); if (!a || !somOn) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + ini;
    o.type = tipo || 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .03);
  }
  function somItem() { tom(988, 0, .12, .16); tom(1319, .09, .14, .15); tom(1976, .18, .22, .10); }
  function somComb() { tom(330, 0, .09, .12, 'square'); tom(440, .07, .09, .10, 'square'); }
  function rotuloSom() { document.querySelectorAll('.btn-som').forEach(function (b) { b.textContent = 'Som: ' + (somOn ? 'ligado' : 'desligado'); }); }

  /* ---------- indicador de descoberta e diário de bordo ---------- */
  var descTimer = 0;
  function mostrarDescoberta() {
    var d = $('descoberta'); d.hidden = false; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    clearTimeout(descTimer); descTimer = setTimeout(function () { d.hidden = true; d.classList.remove('on'); }, 1800);
  }
  function contador() { var t = diario.length + '/' + ITENS.length; $('diario-fora-n').textContent = t; }
  function entrada(tit, txt, trancada) {
    var a = document.createElement('article'); a.className = 'entrada' + (trancada ? ' trancada' : '');
    var h = document.createElement('h4'); h.textContent = tit; a.appendChild(h);
    var p = document.createElement('p'); p.textContent = txt; a.appendChild(p); return a;
  }
  function montarDiario() {
    var lista = $('diario-lista'), viagem = $('diario-viagem'); lista.innerHTML = ''; viagem.innerHTML = '';
    $('diario-n').textContent = diario.length + ' de ' + ITENS.length;
    ITENS.forEach(function (it, i) {
      var ok = diario.indexOf(i) >= 0;
      lista.appendChild(ok ? entrada(it.nome, it.txt, false) : entrada('Objeto ' + (i + 1) + ' · ainda não encontrado', 'Voe de novo e procure os círculos amarelos para registrar esta descoberta.', true));
    });
    FATOS.forEach(function (f) { viagem.appendChild(entrada(f.t, f.x, false)); });
  }
  function abrirDiario() { montarDiario(); $('ov-diario').hidden = false; $('btn-diario-fechar').focus(); }
  function fecharDiario() { $('ov-diario').hidden = true; }

  /* ---------- estado ---------- */
  function base() {
    return { estado: 'menu', t: 0, tFim: 0, prog: 0, comb: 100, casco: 4, inv: 0, lento: 0, x: 210, y: 220, vy: 0, giro: 0, v: 300, v0: 300, ceu: 0, ondas: 0,
      obs: [], col: [], efx: [], brilhos: [], achados: [], nObs: 1.2, nComb: 5, itemI: 0, turb: false, turbT: 0, shake: 0,
      ilha: false, ilhaX: W + 10, ch: null };
  }
  function novo() {
    S = base(); S.estado = 'jogando'; ctxAudio();
    $('ov-inicio').hidden = true; $('ov-fim').hidden = true; $('ov-pausa').hidden = true; $('descoberta').hidden = true; fecharDiario();
    ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  function dano(motivo) {
    if (S.inv > 0 || S.estado !== 'jogando') return;
    S.casco--; S.inv = 2; S.lento = 1.2; S.shake = reduz ? 0 : .45;
    if (motivo === 'nuvem') S.comb = Math.max(0, S.comb - 6);
    for (var i = 0; i < 12; i++) S.efx.push({ x: S.x, y: S.y, vx: rnd(-160, 60), vy: rnd(-140, 100), l: rnd(.3, .7), c: '#FFC83D', r: rnd(2, 4) });
    if (S.casco <= 0) fim('casco');
  }

  function spawnObs() {
    if (Math.random() < .7) S.obs.push({ t: 'nuvem', x: W + 200, y: rnd(40, SEA - 175), w: rnd(120, 170), h: rnd(70, 92), f: rnd(0, 6) });
    else { var y0 = rnd(70, SEA - 70); S.obs.push({ t: 'passaro', x: W + 40, y: y0, y0: y0, amp: rnd(18, 46), fr: rnd(2, 4), vx: rnd(90, 190), f: rnd(0, 6) }); }
  }
  function spawnCol(tipo, idx) { S.col.push({ t: tipo, x: W + 60, y: rnd(70, SEA - 70), i: idx, f: rnd(0, 6) }); }

  function coletar(c) {
    c.ok = true;
    if (c.t === 'comb') {
      S.comb = Math.min(100, S.comb + 18); somComb();
      for (var k = 0; k < 12; k++) S.efx.push({ x: c.x, y: c.y, vx: rnd(-140, 140), vy: rnd(-140, 140), l: rnd(.3, .6), c: '#C8202B', r: rnd(2, 4) });
    } else {
      S.achados.push(c.i); somItem(); S.brilhos.push({ x: c.x, y: c.y, t: 0 });
      for (var j = 0; j < 22; j++) S.efx.push({ x: c.x, y: c.y, vx: rnd(-170, 170), vy: rnd(-230, 30), l: rnd(.45, .95), c: j % 2 ? '#FFD84A' : '#FFF4B8', r: rnd(2, 4), leve: true });
      if (diario.indexOf(c.i) < 0) { diario.push(c.i); salvarDiario(); contador(); mostrarDescoberta(); }
    }
  }

  function moverEfx(dt, v) {
    S.efx.forEach(function (e) { e.x += e.vx * dt - v * dt * .4; e.y += e.vy * dt; e.vy += (e.leve ? 90 : 240) * dt; e.l -= dt; });
    S.efx = S.efx.filter(function (e) { return e.l > 0; });
    S.brilhos.forEach(function (b) { b.t += dt; b.x -= v * dt; });
    S.brilhos = S.brilhos.filter(function (b) { return b.t < .8; });
  }

  function update(dt) {
    S.t += dt;
    var cima = keys.up || tocar.up, baixo = keys.down || tocar.down;
    S.turb = TURB.some(function (z) { return S.prog >= z[0] && S.prog <= z[1]; });

    S.vy += ((baixo ? 1 : 0) - (cima ? 1 : 0)) * 1000 * dt + 100 * dt;
    if (S.turb) { S.turbT -= dt; if (S.turbT <= 0) { S.vy += rnd(-260, 260); S.turbT = .16; } }
    S.vy *= Math.max(0, 1 - 2.4 * dt); S.vy = clamp(S.vy, -300, 300);
    S.y += S.vy * dt;
    if (S.y < 40) { S.y = 40; S.vy = 0; }
    if (S.y > SEA - 26) {
      S.y = SEA - 26; S.vy = -330; dano('mar');
      for (var s = 0; s < 14; s++) S.efx.push({ x: S.x, y: SEA, vx: rnd(-120, 120), vy: rnd(-260, -60), l: rnd(.4, .8), c: '#E8F1FB', r: rnd(2, 5) });
    }
    S.giro += (clamp(S.vy / 700, -.35, .35) - S.giro) * Math.min(1, 8 * dt);

    var fator = (S.lento > 0 ? .55 : 1) * (S.turb ? .85 : 1);
    S.prog += dt * (100 / DUR) * fator;
    S.comb -= (1.2 + (cima ? .9 : 0) + (S.turb ? .5 : 0)) * dt;
    if (S.inv > 0) S.inv -= dt; if (S.lento > 0) S.lento -= dt; if (S.shake > 0) S.shake -= dt;
    var v = (300 + S.prog * 1.2) * fator; S.v = S.v0 = v;
    S.ondas += v * dt * .45; S.ceu += v * dt * .1;

    if (S.prog < 94) {                                              // no fim do percurso o céu fica livre para a chegada
      S.nObs -= dt; if (S.nObs <= 0) { spawnObs(); S.nObs = (2.9 - S.prog / 100) + rnd(0, .6); }
      S.nComb -= dt; if (S.nComb <= 0) { spawnCol('comb'); S.nComb = rnd(8, 12); }
      if (S.itemI < ITEM_AT.length && S.prog >= ITEM_AT[S.itemI]) { spawnCol('item', S.itemI); S.itemI++; }
    }
    if (!S.ilha && S.prog >= 95) { S.ilha = true; S.ilhaX = W + 10; }
    if (S.ilha) {                                                   // a ilha anda junto com o mar, na mesma velocidade
      S.ilhaX -= v * dt * .45;
      if (S.ilhaX <= 380 || S.prog >= 100) iniciarChegada();
    }

    var px = S.x - 46, py = S.y - 9, pw = 92, ph = 26;
    S.obs.forEach(function (o) {
      o.x -= (v + (o.vx || 0)) * dt;
      if (o.t === 'passaro') { o.f += dt * 14; o.y = o.y0 + Math.sin(S.t * o.fr + o.f) * o.amp; }
      if (o.t === 'nuvem') {
        var ex = o.x + o.w / 2, ey = o.y + o.h / 2, qx = clamp(ex, px, px + pw), qy = clamp(ey, py, py + ph);
        var nx = (qx - ex) / (o.w * .42), ny = (qy - ey) / (o.h * .4);
        if (nx * nx + ny * ny < 1) dano('nuvem');
      } else {
        var bx = clamp(o.x, px, px + pw), by = clamp(o.y, py, py + ph);
        if (Math.hypot(bx - o.x, by - o.y) < 13) dano('passaro');
      }
    });
    S.obs = S.obs.filter(function (o) { return o.x > -260; });

    S.col.forEach(function (c) {
      c.x -= v * dt; c.f += dt;
      var bx = clamp(c.x, px, px + pw), by = clamp(c.y, py, py + ph);
      if (!c.ok && Math.hypot(bx - c.x, by - c.y) < 24) coletar(c);
    });
    S.col = S.col.filter(function (c) { return !c.ok && c.x > -60; });

    moverEfx(dt, v);
    if (Math.random() < dt * 30) S.efx.push({ x: S.x - 38, y: S.y + 6, vx: -60, vy: rnd(-12, 12), l: .5, c: 'rgba(255,255,255,.7)', r: 2 });

    if (S.comb <= 0) { S.comb = 0; fim('comb'); }
  }

  // A tripulação chega: o avião entra na ilha e some atrás dela
  function iniciarChegada() {
    if (S.estado !== 'jogando') return;
    S.estado = 'chegada'; S.tFim = S.t; S.inv = 0; S.shake = 0;
    S.ch = { t: 0, x0: S.x, y0: S.y, esc: 1, alfa: 1 };
    $('descoberta').hidden = true;
  }
  function updateChegada(dt) {
    var c = S.ch; c.t += dt;
    var ramp = Math.max(0, 1 - c.t / 1.6), v = S.v0 * ramp; S.v = v;
    S.ondas += v * dt * .45; S.ceu += v * dt * .1; S.ilhaX -= v * dt * .45;
    S.obs.forEach(function (o) { o.x -= (v + (o.vx || 0) * ramp) * dt; });
    S.col.forEach(function (k) { k.x -= v * dt; k.f += dt; });
    S.prog = Math.min(100, S.prog + dt * 12);
    var u = clamp(c.t / 3.4, 0, 1), e = u * u * (3 - 2 * u);
    var tx = S.ilhaX + 260, ty = SEA - 62;
    S.x = c.x0 + (tx - c.x0) * e; S.y = c.y0 + (ty - c.y0) * e + Math.sin(c.t * 3) * 3 * (1 - e);
    S.giro = 0; c.esc = 1 - .65 * e; c.alfa = u > .7 ? clamp(1 - (u - .7) / .3, 0, 1) : 1;
    if (u > .55 && Math.random() < dt * 18) S.efx.push({ x: S.x - 10, y: S.y + 2, vx: rnd(-50, 10), vy: rnd(-40, 20), l: rnd(.3, .6), c: '#FFE9A0', r: rnd(1.5, 2.5), leve: true });
    moverEfx(dt, v);
    if (c.t >= 3.6) fim('chegou');
  }

  function pontos(venceu) {
    var d = Math.round(Math.min(100, S.prog) * 10);
    var c = venceu ? Math.round(S.comb * 6) : 0;
    var o = S.achados.length * 150;
    var t = venceu ? Math.max(0, Math.round((140 - (S.tFim || S.t)) * 10)) : 0;
    return { d: d, c: c, o: o, t: t, total: d + c + o + t };
  }
  function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }

  function fim(motivo) {
    if (S.estado !== 'jogando' && S.estado !== 'chegada') return;
    S.estado = 'fim'; $('descoberta').hidden = true;
    var venceu = motivo === 'chegou', p = pontos(venceu), rec = recorde(), novoRec = p.total > rec;
    if (venceu) S.prog = 100;
    if (novoRec) salvarRecorde(p.total);
    $('fim-titulo').textContent = venceu ? 'Chegada a Fernando de Noronha!' : (motivo === 'comb' ? 'O combustível acabou' : 'O casco não aguentou');
    $('fim-texto').textContent = venceu
      ? 'Você completou a travessia do Atlântico Sul, como a tripulação do Jahu fez em 1927.'
      : (motivo === 'comb' ? 'Sem combustível, o Jahu desce no mar. Procure os galões vermelhos e economize altitude.' : 'Muitos impactos. Desvie das nuvens e dos pássaros e fique longe da água.');
    $('p-dist').textContent = p.d; $('p-comb').textContent = p.c; $('p-obj').textContent = p.o + ' (' + S.achados.length + ' de ' + ITENS.length + ')';
    $('p-tempo').textContent = venceu ? p.t + ' (' + fmt(S.tFim || S.t) + ')' : '0';
    $('p-total').textContent = p.total;
    $('p-rec').textContent = novoRec ? 'Novo recorde!' : 'Recorde: ' + rec;
    $('fim-achados').innerHTML = '';
    S.achados.forEach(function (i) { var li = document.createElement('li'); li.textContent = ITENS[i].nome; $('fim-achados').appendChild(li); });
    $('fim-achados-box').hidden = !S.achados.length;
    setTimeout(function () { $('ov-fim').hidden = false; $('btn-jogar-fim').focus(); }, venceu ? 350 : 700);
  }

  /* ---------- desenho ---------- */
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function css(c) { return 'rgb(' + c.join(',') + ')'; }
  function ceuVet(p) {
    var A1 = [[242, 166, 90], [251, 227, 184]], B = [[95, 155, 224], [207, 230, 250]], C = [[62, 111, 181], [246, 201, 139]], a, b, t;
    if (p < 35) { a = A1; b = B; t = p / 35; } else { a = B; b = C; t = (p - 35) / 65; }
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function blob(x, y, w, h, cor) {
    cx.fillStyle = cor; cx.beginPath();
    cx.ellipse(x + w * .5, y + h * .6, w * .5, h * .38, 0, 0, 7);
    cx.ellipse(x + w * .3, y + h * .42, w * .26, h * .34, 0, 0, 7);
    cx.ellipse(x + w * .62, y + h * .36, w * .3, h * .38, 0, 0, 7); cx.fill();
  }

  // Reserva: avião desenhado por código
  function aviaoVet(x, y, giro, t, piscar) {
    cx.save(); cx.translate(x, y); cx.rotate(giro);
    if (piscar) cx.globalAlpha = .45;
    cx.strokeStyle = '#4B3A2A'; cx.lineWidth = 3;
    cx.beginPath(); cx.moveTo(-24, 6); cx.lineTo(-24, -14); cx.moveTo(22, 6); cx.lineTo(22, -14); cx.stroke();
    cx.fillStyle = '#9E1A24'; rr(-46, 9, 92, 15, 8); cx.fill();
    cx.fillStyle = '#C8202B'; rr(-46, 5, 92, 15, 8); cx.fill();
    cx.fillStyle = '#7C121B'; cx.fillRect(-44, 17, 88, 3);
    cx.fillStyle = '#FBE3B8'; cx.fillRect(-8, 9, 7, 5); cx.fillRect(4, 9, 7, 5);
    cx.fillStyle = '#C8202B'; cx.beginPath(); cx.moveTo(-44, 6); cx.lineTo(-62, -16); cx.lineTo(-50, -16); cx.lineTo(-34, 6); cx.fill();
    cx.fillStyle = '#EDE6D3'; rr(-58, -21, 120, 8, 3); cx.fill();
    cx.fillStyle = '#2A3140'; rr(-16, -33, 42, 13, 5); cx.fill();
    cx.fillStyle = '#F2C230'; cx.fillRect(-4, -29, 18, 3);
    var h = 3 + 12 * Math.abs(Math.cos(t * 45));
    cx.fillStyle = 'rgba(30,30,40,.55)'; cx.beginPath(); cx.ellipse(28, -27, 2.5, h, 0, 0, 7); cx.fill();
    cx.beginPath(); cx.ellipse(-19, -27, 2.5, 3 + 12 * Math.abs(Math.sin(t * 45)), 0, 0, 7); cx.fill();
    cx.restore();
  }
  // Avião em pixel art (35×14 px, ampliado 3×); as hélices piscam entre dois quadros
  function aviaoSpr(x, y, t, piscar, esc, alfa) {
    esc = esc || 1; alfa = alfa == null ? 1 : alfa;
    var w = 105 * esc, h = 42 * esc, bob = S.turb ? Math.sin(t * 30) * 3 : 0;
    var sx = Math.round((x - w / 2) / 3) * 3, sy = Math.round((y - h / 2 + bob) / 3) * 3;
    cx.globalAlpha = (piscar ? .45 : 1) * alfa;
    cx.drawImage(A.jahu.img, sx, sy, w, h);
    if (Math.floor(t * 30) % 2) { cx.fillStyle = 'rgba(255,230,150,.6)'; cx.fillRect(sx + 45 * esc, sy, 12 * esc, 18 * esc); cx.fillRect(sx + 78 * esc, sy, 12 * esc, 18 * esc); }
    cx.globalAlpha = 1;
  }

  function passaro(o) {
    var b = Math.sin(o.f) * 9;
    cx.strokeStyle = '#1B2230'; cx.lineWidth = 3; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(o.x - 15, o.y - b); cx.quadraticCurveTo(o.x - 6, o.y + 2, o.x, o.y); cx.quadraticCurveTo(o.x + 6, o.y + 2, o.x + 15, o.y - b); cx.stroke();
  }

  function faixa(img, y0, y1, off) {
    var ox = -(((off % TW) + TW) % TW);
    cx.drawImage(img, 0, y0, TW, y1 - y0, ox, y0, TW, y1 - y0);
    cx.drawImage(img, 0, y0, TW, y1 - y0, ox + TW, y0, TW, y1 - y0);
  }

  function cenario() {
    var p = S.prog;
    if (A.fundo.ok) {
      cx.imageSmoothingEnabled = true;
      faixa(A.fundo.img, 0, HOR, S.ceu); faixa(A.fundo.img, HOR, H, S.ondas);
    } else {
      var c = ceuVet(p), g = cx.createLinearGradient(0, 0, 0, SEA);
      g.addColorStop(0, css(c[0])); g.addColorStop(1, css(c[1]));
      cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
      fundoVet.forEach(function (f) { if (S.estado === 'jogando') f.x -= f.v * (300 + p) * .016; if (f.x < -200) { f.x = W + 60; f.y = rnd(30, SEA - 120); } blob(f.x, f.y, 140 * f.s, 60 * f.s, 'rgba(255,255,255,.55)'); });
      var m = cx.createLinearGradient(0, SEA - 70, 0, H); m.addColorStop(0, '#1D3E8A'); m.addColorStop(1, '#0D1630');
      cx.fillStyle = m; cx.fillRect(0, SEA - 70, W, H - SEA + 70);
      cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 2;
      for (var r = 0; r < 4; r++) { cx.beginPath(); for (var x = 0; x <= W; x += 16) { var yy = SEA - 60 + r * 14 + Math.sin((x + S.ondas * (.4 + r * .15)) / 38 + r) * 3; x ? cx.lineTo(x, yy) : cx.moveTo(x, yy); } cx.stroke(); }
    }
    ilhaDesenhar();
  }

  // A ilha anda junto com o mar; o avião passa na frente dela
  function ilhaDesenhar() {
    if (!S.ilha) return;
    var ix = Math.round(S.ilhaX);
    if (A.ilha.ok) { main.imageSmoothingEnabled = true; main.drawImage(A.ilha.img, ix, SEA - 8 - 173, 560, 173); }
    else { main.fillStyle = '#2F5E3C'; main.beginPath(); main.moveTo(ix, SEA); main.lineTo(ix + 70, SEA - 70); main.lineTo(ix + 190, SEA - 110); main.lineTo(ix + 330, SEA - 40); main.lineTo(ix + 520, SEA); main.fill(); }
  }

  function estrela(r) {
    cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(r * .22, -r * .22); cx.lineTo(r, 0); cx.lineTo(r * .22, r * .22); cx.lineTo(0, r); cx.lineTo(-r * .22, r * .22); cx.lineTo(-r, 0); cx.lineTo(-r * .22, -r * .22); cx.closePath(); cx.fill();
  }

  function entidades() {
    S.col.forEach(function (o) {
      var pulso = 1 + Math.sin(o.f * 6) * .08;
      cx.save(); cx.translate(o.x, o.y); cx.scale(pulso, pulso);
      if (o.t === 'comb') {
        cx.fillStyle = '#C8202B'; rr(-14, -17, 28, 34, 5); cx.fill(); cx.fillStyle = '#7C121B'; cx.fillRect(-6, -21, 12, 6);
        cx.fillStyle = '#fff'; cx.font = '700 18px sans-serif'; cx.textAlign = 'center'; cx.fillText('F', 0, 6);
      } else {
        cx.fillStyle = 'rgba(242,194,48,.3)'; cx.beginPath(); cx.arc(0, 0, 30, 0, 7); cx.fill();
        cx.fillStyle = '#F2C230'; cx.beginPath(); cx.arc(0, 0, 19, 0, 7); cx.fill();
        cx.fillStyle = '#0D1630'; cx.font = '800 20px sans-serif'; cx.textAlign = 'center'; cx.fillText('?', 0, 7);
      }
      cx.restore();
    });
    S.obs.forEach(function (o) {
      if (o.t === 'passaro') { passaro(o); return; }
      blob(o.x, o.y, o.w, o.h, '#3A4256'); blob(o.x + 8, o.y + 10, o.w * .85, o.h * .8, '#262D3E');
      if (Math.sin(S.t * 5 + o.f) > .93) {
        cx.strokeStyle = '#FFE680'; cx.lineWidth = 3; cx.beginPath();
        cx.moveTo(o.x + o.w * .5, o.y + o.h * .7); cx.lineTo(o.x + o.w * .44, o.y + o.h * 1.05); cx.lineTo(o.x + o.w * .54, o.y + o.h * 1.05); cx.lineTo(o.x + o.w * .46, o.y + o.h * 1.4); cx.stroke();
      }
    });
    if (S.turb) {
      cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 2;
      for (var k = 0; k < 14; k++) {
        var sx = ((k * 173 + S.t * 700) % (W + 200)) - 100, sy = 40 + (k * 61) % (SEA - 60);
        cx.beginPath(); cx.moveTo(W - sx, sy); cx.lineTo(W - sx + 70, sy); cx.stroke();
      }
    }
    S.efx.forEach(function (e) { cx.globalAlpha = Math.min(1, e.l * 2); cx.fillStyle = e.c; cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 7); cx.fill(); });
    cx.globalAlpha = 1;
    S.brilhos.forEach(function (b) {                                  // animação dourada ao coletar um objeto histórico
      var u = b.t / .8; cx.save(); cx.translate(b.x, b.y); cx.globalAlpha = 1 - u;
      cx.strokeStyle = '#FFD84A'; cx.lineWidth = 4; cx.beginPath(); cx.arc(0, 0, 14 + u * 58, 0, 7); cx.stroke();
      cx.strokeStyle = '#FFF4B8'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 8 + u * 34, 0, 7); cx.stroke();
      cx.fillStyle = '#FFE680'; cx.rotate(u * 1.2); estrela(26 * (1 - u * .4)); cx.restore();
    });
    var c = S.ch, esc = c ? c.esc : 1, alfa = c ? c.alfa : 1, pisca = S.inv > 0 && Math.floor(S.t * 12) % 2 === 0;
    if (A.jahu.ok) aviaoSpr(S.x, S.y, S.t + (c ? c.t : 0), pisca, esc, alfa);
    else { cx.save(); cx.translate(S.x, S.y); cx.scale(esc, esc); cx.globalAlpha = alfa; aviaoVet(0, 0, S.giro, S.t, pisca); cx.restore(); }
  }

  /* ---------- painel de instrumentos ---------- */
  var DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  function digitos(c, txt, x, y, k, gap, cor) {
    c.fillStyle = cor;
    for (var i = 0; i < txt.length; i++) {
      var d = DIG[txt[i]], ox = x + i * (3 * k + gap);
      for (var j = 0; j < 15; j++) if (d[j] === '1') c.fillRect(ox + (j % 3) * k, y + Math.floor(j / 3) * k, k, k);
    }
  }
  function pad(n, l) { n = String(Math.max(0, Math.round(n))); while (n.length < l) n = '0' + n; return n; }

  function painel() {
    var c = pcx; c.clearRect(0, 0, 2172, 317); c.imageSmoothingEnabled = false;
    c.drawImage(A.painel.img, 0, 0);
    // distância (km)
    digitos(c, pad(Math.min(1, S.prog / 100) * ROTA_KM, 5), 925, 146, 14, 18, '#E4EEFA');
    // velocidade (km/h) e ponteiro
    var kmh = Math.round(S.v * .55), fr = clamp((kmh - 100) / 200, 0, 1);
    if (kmh < 100) fr = 0;
    digitos(c, pad(kmh, 3), 1477, 185, 8, 8, '#F0F4FA');
    var ang = (203 - 225 * fr) * Math.PI / 180, nx = Math.cos(ang), ny = -Math.sin(ang), px = -ny, py = nx;
    c.fillStyle = '#3A2606'; c.beginPath(); c.moveTo(1521 + nx * 90, 155 + ny * 90); c.lineTo(1521 + px * 9, 155 + py * 9); c.lineTo(1521 - px * 9, 155 - py * 9); c.closePath(); c.fill();
    c.fillStyle = '#F5B628'; c.beginPath(); c.moveTo(1521 + nx * 84, 155 + ny * 84); c.lineTo(1521 + px * 6, 155 + py * 6); c.lineTo(1521 - px * 6, 155 - py * 6); c.closePath(); c.fill();
    c.fillStyle = '#F5B628'; c.beginPath(); c.arc(1521, 155, 13, 0, 7); c.fill(); c.fillStyle = '#17192C'; c.beginPath(); c.arc(1521, 155, 6, 0, 7); c.fill();
    // combustível
    var f = S.comb / 100, baixo = S.comb < 25, w = Math.round(260 * f);
    if (w > 0) {
      c.fillStyle = baixo ? '#C8202B' : '#4DC21D'; c.fillRect(1816, 167, w, 50);
      c.fillStyle = baixo ? '#F06A6A' : '#75E839'; c.fillRect(1816, 167, w, 7);
    }
    // casco: quatro barras ao lado do avião vermelho
    var cc = clamp(S.casco, 0, 4), corC = cc >= 3 ? '#4DC21D' : (cc === 2 ? '#F2C230' : '#C8202B'), altoC = cc >= 3 ? '#75E839' : (cc === 2 ? '#FFE680' : '#F06A6A');
    for (var b = 0; b < 4; b++) if (b >= 4 - cc) { c.fillStyle = corC; c.fillRect(395, 167 + b * 17, 70, 13); c.fillStyle = altoC; c.fillRect(395, 167 + b * 17, 70, 3); }
    // horizonte artificial: sobe/desce com a velocidade vertical e inclina com a manobra
    c.save(); c.beginPath(); c.arc(643, 160, 107, 0, 7); c.clip();
    c.translate(643, 160); c.rotate(-S.giro * 1.6); c.translate(0, clamp(-S.vy / 300, -1, 1) * 55);
    c.fillStyle = '#2E92FF'; c.fillRect(-200, -400, 400, 400);
    c.fillStyle = '#7A3805'; c.fillRect(-200, 0, 400, 400);
    c.fillStyle = '#FDFCFB'; c.fillRect(-200, -3, 400, 6);
    c.fillRect(-60, 26, 40, 5); c.fillRect(20, 26, 40, 5); c.fillRect(-10, 56, 20, 5); c.fillRect(-4, -80, 8, 18); c.fillRect(-4, -42, 8, 10);
    c.restore();
    c.fillStyle = '#FDFCFB'; c.fillRect(560, 157, 28, 6); c.fillRect(657, 157, 28, 6); c.fillRect(640, 131, 6, 14);
    c.beginPath(); c.arc(643, 160, 12, 0, 7); c.fill(); c.fillStyle = '#17192C'; c.beginPath(); c.arc(643, 160, 6, 0, 7); c.fill();
    main.imageSmoothingEnabled = true; main.imageSmoothingQuality = 'high';
    main.drawImage(pcv, 0, PY, W, PH);
  }

  function desenhar() {
    main.setTransform(1, 0, 0, 1, 0, 0);
    main.save();
    if (S.shake > 0) main.translate(rnd(-1, 1) * S.shake * 14, rnd(-1, 1) * S.shake * 14);
    cx = main; cenario();
    ecx.setTransform(1, 0, 0, 1, 0, 0); ecx.clearRect(0, 0, ecv.width, ecv.height);
    ecx.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0); ecx.imageSmoothingEnabled = false;
    cx = ecx; entidades(); cx = main;
    main.imageSmoothingEnabled = false; main.drawImage(ecv, 0, 0, W, H);
    if (S.comb < 20 && S.estado === 'jogando' && Math.floor(S.t * 3) % 2 === 0) { main.fillStyle = 'rgba(200,32,43,.18)'; main.fillRect(0, 0, W, PY); }
    main.restore();
    if (A.painel.ok) painel();
  }

  /* ---------- HUD em HTML: só aparece se o painel de pixel art não carregar ---------- */
  function hud() {
    var p = pontos(false);
    $('h-comb').style.width = S.comb + '%'; $('h-comb').parentElement.setAttribute('aria-valuenow', Math.round(S.comb));
    $('h-comb').className = S.comb < 25 ? 'baixo' : '';
    $('h-prog').style.width = S.prog + '%';
    $('h-casco').textContent = '●'.repeat(Math.max(0, S.casco)) + '○'.repeat(Math.max(0, 4 - S.casco));
    $('h-obj').textContent = S.achados.length + '/' + ITENS.length;
    $('h-pts').textContent = p.d + p.o;
  }

  function loop(now) {
    var dt = Math.min(.05, (now - ultimo) / 1000); ultimo = now;
    if (S.estado === 'jogando') { update(dt); hud(); }
    else if (S.estado === 'chegada') { updateChegada(dt); hud(); }
    desenhar();
    if (S.estado !== 'pausa') raf = requestAnimationFrame(loop);
  }

  /* ---------- entradas ---------- */
  function pausar(sim) {
    if (!S || (S.estado !== 'jogando' && S.estado !== 'pausa')) return;
    if (sim && S.estado === 'jogando') { S.estado = 'pausa'; $('ov-pausa').hidden = false; $('btn-retomar').focus(); }
    else if (!sim && S.estado === 'pausa') { S.estado = 'jogando'; $('ov-pausa').hidden = true; fecharDiario(); ultimo = performance.now(); raf = requestAnimationFrame(loop); }
  }
  var MAPA = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
  window.addEventListener('keydown', function (e) {
    if (MAPA[e.key]) { keys[MAPA[e.key]] = true; if (S && (S.estado === 'jogando' || S.estado === 'chegada')) e.preventDefault(); }
    if (e.key === 'Escape' && !$('ov-diario').hidden) { fecharDiario(); return; }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') pausar(S && S.estado === 'jogando');
  });
  window.addEventListener('keyup', function (e) { if (MAPA[e.key]) keys[MAPA[e.key]] = false; });
  window.addEventListener('blur', function () { keys.up = keys.down = false; pausar(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pausar(true); });

  [['t-up', 'up'], ['t-down', 'down']].forEach(function (b) {
    var el = $(b[0]);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); tocar[b[1]] = true; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { tocar[b[1]] = false; }); });
  });

  $('btn-jogar').addEventListener('click', novo);
  $('btn-jogar-fim').addEventListener('click', novo);
  $('btn-retomar').addEventListener('click', function () { pausar(false); });
  $('btn-pausar').addEventListener('click', function () { pausar(true); });
  document.querySelectorAll('.abrir-diario').forEach(function (b) { b.addEventListener('click', function () { if (S && S.estado === 'jogando') pausar(true); abrirDiario(); }); });
  document.querySelectorAll('.btn-som').forEach(function (b) {
    b.addEventListener('click', function () { somOn = !somOn; try { localStorage.setItem('travessia-som', somOn ? '1' : '0'); } catch (e) {} rotuloSom(); if (somOn) somComb(); });
  });
  $('btn-diario-fechar').addEventListener('click', fecharDiario);
  $('btn-diario-limpar').addEventListener('click', function () {
    if (window.confirm && !window.confirm('Apagar todos os registros do diário de bordo?')) return;
    diario = []; salvarDiario(); contador(); montarDiario();
  });
  $('rec-inicio').textContent = recorde(); rotuloSom(); contador();

  S = base();
  desenhar();   // tela de abertura (redesenha quando cada asset termina de carregar)
})();