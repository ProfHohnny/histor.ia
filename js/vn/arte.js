/* O Milagre de Potunduva · visual provisório
   Cenários e retratos desenhados por código (SVG). Cada item é trocado automaticamente pelo arquivo final
   quando ele existe em assets/vn/ (veja a lista de recursos no documento de game design). */
(function () {
  'use strict';
  var VN = window.VN = window.VN || {};
  var W = 1920, H = 1080, uid = 0;

  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function id(p) { return p + (++uid); }
  function svg(corpo, extra) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" ' + (extra || '') + '>' + corpo + '</svg>'; }

  /* ---------- peças de cenário ---------- */
  function ceu(c) { var g = id('c'); return '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + g + ')"/>'; }
  function astro(x, y, r, cor) { var g = id('a'); return '<defs><radialGradient id="' + g + '"><stop offset="0" stop-color="' + cor + '" stop-opacity="1"/><stop offset=".35" stop-color="' + cor + '" stop-opacity=".55"/><stop offset="1" stop-color="' + cor + '" stop-opacity="0"/></radialGradient></defs><circle cx="' + x + '" cy="' + y + '" r="' + r * 3.2 + '" fill="url(#' + g + ')"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + cor + '"/>'; }
  function estrelas(n, seed, ymax) { var r = rng(seed), s = ''; for (var i = 0; i < n; i++) s += '<circle cx="' + (r() * W | 0) + '" cy="' + (r() * ymax | 0) + '" r="' + (0.8 + r() * 1.8).toFixed(1) + '" fill="#fff" opacity="' + (0.35 + r() * 0.6).toFixed(2) + '"/>'; return s; }
  function serra(y, cor, amp, seed) {
    var r = rng(seed), d = 'M0 ' + H + ' L0 ' + y;
    for (var x = 0; x <= W + 40; x += 40) d += ' L' + x + ' ' + (y + Math.sin(x / 210 + seed) * amp + r() * amp * .6).toFixed(0);
    return '<path d="' + d + ' L' + W + ' ' + H + ' Z" fill="' + cor + '"/>';
  }
  function rio(y, c1, c2, seed, ond) {
    var g = id('r'), r = rng(seed), s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect x="0" y="' + y + '" width="' + W + '" height="' + (H - y) + '" fill="url(#' + g + ')"/><g class="vn-ondula" stroke="#fff" stroke-opacity=".13" stroke-width="3" fill="none">';
    for (var i = 0; i < 16; i++) { var yy = y + 20 + i * ((H - y) / 17), x = r() * W; s += '<path d="M' + (x - 200) + ' ' + yy.toFixed(0) + ' q50 -10 100 0 t100 0 t100 0 t100 0"/>'; }
    return s + '</g>';
  }
  function arvore(x, y, h, cor, tipo) {
    var t = '<rect x="' + (x - h * .035) + '" y="' + (y - h) + '" width="' + h * .07 + '" height="' + h + '" fill="' + cor + '"/>';
    if (tipo === 'palma') { for (var i = -2; i <= 2; i++) t += '<path d="M' + x + ' ' + (y - h) + ' q' + (i * h * .22) + ' ' + (-h * .1) + ' ' + (i * h * .34) + ' ' + (h * .12) + '" stroke="' + cor + '" stroke-width="' + h * .035 + '" fill="none"/>'; return t; }
    return t + '<ellipse cx="' + x + '" cy="' + (y - h) + '" rx="' + h * .26 + '" ry="' + h * .2 + '" fill="' + cor + '"/><ellipse cx="' + (x - h * .16) + '" cy="' + (y - h * .85) + '" rx="' + h * .2 + '" ry="' + h * .15 + '" fill="' + cor + '"/><ellipse cx="' + (x + h * .17) + '" cy="' + (y - h * .88) + '" rx="' + h * .2 + '" ry="' + h * .15 + '" fill="' + cor + '"/>';
  }
  function arvores(seed, y, cor, n, hmin, hmax, tipo) { var r = rng(seed), s = ''; for (var i = 0; i < n; i++) s += arvore((r() * W) | 0, y + r() * 30, hmin + r() * (hmax - hmin), cor, tipo || (r() < .25 ? 'palma' : 'copa')); return s; }
  function margem(y, cor, seed) { var r = rng(seed), d = 'M0 ' + H + ' L0 ' + y; for (var x = 0; x <= W; x += 80) d += ' L' + x + ' ' + (y + r() * 24).toFixed(0); return '<path d="' + d + ' L' + W + ' ' + H + ' Z" fill="' + cor + '"/>'; }
  function canoa(x, y, s, cor) {
    var t = '<g><path d="M' + (x - 150 * s) + ' ' + y + ' Q' + x + ' ' + (y + 46 * s) + ' ' + (x + 150 * s) + ' ' + y + ' L' + (x + 128 * s) + ' ' + (y - 18 * s) + ' L' + (x - 128 * s) + ' ' + (y - 18 * s) + ' Z" fill="' + cor + '"/>';
    for (var i = 0; i < 4; i++) { var px = x - 90 * s + i * 60 * s; t += '<rect x="' + (px - 9 * s) + '" y="' + (y - 62 * s) + '" width="' + 18 * s + '" height="' + 46 * s + '" rx="' + 6 * s + '" fill="' + cor + '"/><circle cx="' + px + '" cy="' + (y - 74 * s) + '" r="' + 11 * s + '" fill="' + cor + '"/><path d="M' + px + ' ' + (y - 40 * s) + ' l' + 40 * s + ' ' + 40 * s + '" stroke="' + cor + '" stroke-width="' + 4 * s + '"/>'; }
    return t + '</g><ellipse cx="' + x + '" cy="' + (y + 22 * s) + '" rx="' + 160 * s + '" ry="' + 8 * s + '" fill="#000" opacity=".18"/>';
  }
  function fogueira(x, y, s) {
    var g = id('f');
    return '<defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffb347" stop-opacity=".85"/><stop offset=".4" stop-color="#e0702a" stop-opacity=".35"/><stop offset="1" stop-color="#e0702a" stop-opacity="0"/></radialGradient></defs><circle class="vn-pisca" cx="' + x + '" cy="' + (y - 40 * s) + '" r="' + 330 * s + '" fill="url(#' + g + ')"/><path d="M' + (x - 70 * s) + ' ' + y + ' L' + (x + 70 * s) + ' ' + (y - 14 * s) + ' M' + (x - 70 * s) + ' ' + (y - 14 * s) + ' L' + (x + 70 * s) + ' ' + y + '" stroke="#2a1a10" stroke-width="' + 14 * s + '"/><g class="vn-pisca"><path d="M' + (x - 38 * s) + ' ' + (y - 10 * s) + ' Q' + (x - 20 * s) + ' ' + (y - 90 * s) + ' ' + x + ' ' + (y - 130 * s) + ' Q' + (x + 22 * s) + ' ' + (y - 80 * s) + ' ' + (x + 40 * s) + ' ' + (y - 10 * s) + ' Z" fill="#ff9d2e"/><path d="M' + (x - 18 * s) + ' ' + (y - 10 * s) + ' Q' + x + ' ' + (y - 70 * s) + ' ' + (x + 20 * s) + ' ' + (y - 10 * s) + ' Z" fill="#ffe08a"/></g>';
  }
  function barraca(x, y, s, cor) { return '<path d="M' + (x - 150 * s) + ' ' + y + ' L' + x + ' ' + (y - 150 * s) + ' L' + (x + 150 * s) + ' ' + y + ' Z" fill="' + cor + '"/><path d="M' + x + ' ' + (y - 150 * s) + ' L' + x + ' ' + y + '" stroke="#000" stroke-opacity=".25" stroke-width="4"/>'; }
  function neblina(y, op) { return '<g class="vn-deriva" fill="#fff" opacity="' + op + '"><ellipse cx="400" cy="' + y + '" rx="520" ry="46"/><ellipse cx="1300" cy="' + (y + 30) + '" rx="620" ry="52"/><ellipse cx="1750" cy="' + (y - 10) + '" rx="380" ry="40"/></g>'; }
  function cruz(x, y, s, cor) { return '<rect x="' + (x - 6 * s) + '" y="' + (y - 150 * s) + '" width="' + 12 * s + '" height="' + 150 * s + '" fill="' + cor + '"/><rect x="' + (x - 42 * s) + '" y="' + (y - 118 * s) + '" width="' + 84 * s + '" height="' + 12 * s + '" fill="' + cor + '"/>'; }
  function capela(x, y, s) { return '<rect x="' + (x - 120 * s) + '" y="' + (y - 130 * s) + '" width="' + 240 * s + '" height="' + 130 * s + '" fill="#e8dcc2"/><path d="M' + (x - 140 * s) + ' ' + (y - 130 * s) + ' L' + x + ' ' + (y - 210 * s) + ' L' + (x + 140 * s) + ' ' + (y - 130 * s) + ' Z" fill="#8a4a32"/><rect x="' + (x - 24 * s) + '" y="' + (y - 80 * s) + '" width="' + 48 * s + '" height="' + 80 * s + '" rx="' + 22 * s + '" fill="#4a3426"/>' + cruz(x, y - 200 * s, .22 * s, '#3a2a1e'); }

  function igreja() {
    var g = id('i'), s = '<defs><radialGradient id="' + g + '" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#6b4a2a"/><stop offset="1" stop-color="#140d08"/></radialGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + g + ')"/>';
    for (var i = 0; i < 5; i++) { var k = 1 - i * .16, w = 1500 * k, x0 = (W - w) / 2; s += '<path d="M' + x0 + ' ' + H + ' L' + x0 + ' ' + (460 + i * 40) + ' Q' + W / 2 + ' ' + (60 + i * 90) + ' ' + (x0 + w) + ' ' + (460 + i * 40) + ' L' + (x0 + w) + ' ' + H + '" fill="none" stroke="#2a1b10" stroke-width="' + (50 * k) + '" opacity=".85"/>'; }
    s += '<rect x="760" y="470" width="400" height="360" fill="#7a5a2a"/><rect x="800" y="510" width="320" height="320" fill="#a07a38" opacity=".7"/><path d="M960 400 L1010 470 L910 470 Z" fill="#c9a24a"/>';
    for (var c = 0; c < 9; c++) { var cx = 640 + c * 80; s += '<g class="vn-pisca"><circle cx="' + cx + '" cy="' + (800 - (c % 2) * 20) + '" r="46" fill="#ffcf7a" opacity=".22"/><rect x="' + (cx - 4) + '" y="' + (810 - (c % 2) * 20) + '" width="8" height="34" fill="#f4e6c4"/><circle cx="' + cx + '" cy="' + (806 - (c % 2) * 20) + '" r="6" fill="#ffd97a"/></g>'; }
    s += '<rect x="250" y="520" width="150" height="330" rx="14" fill="#4a3220"/><rect x="230" y="500" width="190" height="40" rx="10" fill="#5a3f28"/>';
    var r = rng(4); for (var h = 0; h < 40; h++) s += '<circle cx="' + (r() * W | 0) + '" cy="' + (930 + r() * 130 | 0) + '" r="' + (28 + r() * 14 | 0) + '" fill="#0e0905"/>';
    return s;
  }
  function barracaInterior() {
    var g = id('b');
    return '<defs><radialGradient id="' + g + '" cx=".4" cy=".5" r=".75"><stop offset="0" stop-color="#8a5a2c"/><stop offset=".5" stop-color="#4a2f1a"/><stop offset="1" stop-color="#150d08"/></radialGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + g + ')"/><path d="M0 0 L' + W / 2 + ' 140 L' + W + ' 0 Z" fill="#2a1a10" opacity=".7"/><path d="M0 ' + H + ' L' + W / 2 + ' 700 L' + W + ' ' + H + ' Z" fill="#3a2614" opacity=".8"/><rect x="1380" y="180" width="360" height="620" rx="12" fill="#0a0e1a"/><g class="vn-pisca"><circle cx="760" cy="520" r="260" fill="#ffb347" opacity=".28"/><rect x="744" y="520" width="32" height="46" rx="8" fill="#3a2a1a"/><circle cx="760" cy="500" r="16" fill="#ffd97a"/></g><rect x="120" y="840" width="1000" height="60" rx="20" fill="#d8c79a" opacity=".5"/>';
  }
  function mata() {
    var s = ceu(['#05070d', '#0b1118']) + '<g opacity=".5">';
    for (var i = 0; i < 4; i++) s += '<path d="M' + (500 + i * 260) + ' 0 L' + (440 + i * 260) + ' ' + H + ' L' + (560 + i * 260) + ' ' + H + ' Z" fill="#9fb6c8" opacity=".12"/>';
    s += '</g>' + arvores(11, H - 80, '#03050a', 18, 520, 880, 'copa') + arvores(12, H, '#010204', 9, 700, 1000, 'copa');
    return s;
  }
  function pergaminho(rotas) {
    var g = id('p'), f = id('n');
    var s = '<defs><filter id="' + f + '"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .5 0"/></filter><radialGradient id="' + g + '" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#e6d5a8"/><stop offset="1" stop-color="#b79a62"/></radialGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + g + ')"/><rect width="' + W + '" height="' + H + '" filter="url(#' + f + ')" opacity=".55"/><rect x="40" y="40" width="' + (W - 80) + '" height="' + (H - 80) + '" fill="none" stroke="#6a4a22" stroke-width="5" opacity=".5"/>';
    if (rotas) s += '<path d="M380 340 C 700 300, 900 520, 1180 560 S 1500 760, 1580 820" fill="none" stroke="#7b2a1a" stroke-width="8" stroke-dasharray="26 16"/><path d="M200 240 C 260 330, 330 340, 380 340" fill="none" stroke="#3b5a63" stroke-width="10" opacity=".6"/><circle cx="380" cy="340" r="16" fill="#3a2410"/><circle cx="1580" cy="820" r="16" fill="#3a2410"/><g font-family="Georgia,serif" fill="#2c1b0c" font-size="46"><text x="300" y="300">Porto Feliz</text><text x="1400" y="790">Cuiabá</text><text x="700" y="250" font-size="34" font-style="italic">Rio Tietê</text><text x="420" y="940" font-size="36" font-style="italic">Mapa ilustrativo da rota das monções</text></g>';
    return s;
  }

  /* ---------- cenários ---------- */
  var BG = {
    preto: function () { return '<rect width="' + W + '" height="' + H + '" fill="#000"/>'; },
    bg01: function () { return ceu(['#27344f', '#f1b57c']) + astro(1380, 560, 120, '#ffe2b0') + serra(600, '#3a4a58', 20, 1) + serra(650, '#2c3a3f', 30, 2) + rio(690, '#8a9aa0', '#33505a', 3) + canoa(520, 830, .8, '#2a1f17') + canoa(1000, 880, .6, '#2a1f17') + neblina(690, .35) + margem(980, '#1b241c', 4); },
    bg02: function () { return ceu(['#3b4a6b', '#f0a45f']) + astro(1500, 600, 150, '#ffcf8a') + serra(580, '#35445a', 22, 5) + serra(640, '#27343a', 28, 6) + rio(680, '#a58e7e', '#2e4650', 7) + canoa(380, 810, 1, '#20160f') + canoa(940, 870, .85, '#20160f') + canoa(1420, 920, .7, '#20160f') + margem(1000, '#17201a', 8); },
    bg03: function () { return ceu(['#1a2238', '#b8704a']) + estrelas(30, 3, 380) + serra(620, '#1a2330', 22, 9) + rio(680, '#6a5560', '#16263a', 10) + canoa(500, 860, 1.1, '#0c0a0c') + canoa(1100, 900, .9, '#0c0a0c') + arvores(21, 1000, '#0a0e0c', 8, 500, 800) + margem(1010, '#0a0f0c', 11); },
    bg04: function () { return ceu(['#090d1c', '#1b2540']) + estrelas(110, 4, 480) + astro(420, 190, 46, '#e8eefc') + serra(640, '#080b12', 24, 12) + rio(700, '#18253a', '#0a1020', 13) + canoa(260, 880, 1, '#05070a') + barraca(1500, 890, 1.1, '#2a2218') + barraca(1750, 900, .9, '#2a2218') + margem(900, '#0c1210', 14) + fogueira(960, 880, 1.5); },
    bg05: function () { return ceu(['#070b17', '#162038']) + estrelas(90, 5, 420) + serra(620, '#070a10', 24, 15) + rio(660, '#1a2840', '#080e1c', 16) + margem(930, '#0a110e', 17) + '<g transform="translate(900,0) scale(.55)">' + fogueira(1500, 760, 1) + '</g><path d="M300 960 q220 -40 440 0" stroke="#1a120c" stroke-width="30" fill="none"/>'; },
    bg06: barracaInterior,
    bg07: mata,
    bg08: igreja,
    bg09: function () { return ceu(['#161c2a', '#464e60']) + '<g fill="#0e1320" opacity=".8"><ellipse cx="400" cy="220" rx="620" ry="120"/><ellipse cx="1300" cy="160" rx="700" ry="130"/><ellipse cx="1760" cy="300" rx="420" ry="110"/></g>' + serra(640, '#0b1018', 24, 18) + rio(700, '#2a3548', '#0b1220', 19) + '<g transform="skewX(-14) translate(220,0)">' + arvores(22, 1000, '#070a0e', 10, 560, 880) + '</g>'; },
    bg10: function () { return ceu(['#6a7f9a', '#f2d4a6']) + serra(620, '#4e6070', 20, 20) + rio(680, '#b7c0b8', '#486058', 21) + neblina(700, .45) + arvores(23, 1010, '#1c281c', 9, 480, 800) + margem(900, '#2a3523', 24) + '<path d="M520 930 q90 -70 180 0 Z" fill="#3a2e1e"/>' + cruz(610, 905, .9, '#2e2014'); },
    bg11: function () { return ceu(['#7aa0c8', '#f6dfb0']) + astro(1500, 520, 90, '#fff1c8') + serra(600, '#6f8a78', 18, 25) + rio(680, '#a9c0c8', '#4d7480', 26) + margem(860, '#4f6a3a', 27) + arvores(28, 920, '#2d4a28', 7, 420, 700) + capela(1320, 900, 1.6) + cruz(560, 930, 1.8, '#3a2a1e') + '<rect x="520" y="900" width="86" height="40" fill="#2a2a2a" opacity=".85"/>'; },
    bg12: function () { return ceu(['#8fb0cc', '#f9e6bd']) + serra(610, '#789482', 18, 29) + rio(690, '#b8cdd2', '#56808a', 30) + neblina(700, .25) + margem(930, '#58733f', 31) + arvores(32, 990, '#33522c', 8, 420, 720); },
    bg13: function () { return pergaminho(true); },
    bg14: function () { return pergaminho(false); }
  };
  BG.cg01 = function () { return BG.bg06() + '<defs><radialGradient id="gcg"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs><circle cx="1560" cy="470" r="420" fill="url(#gcg)"/><path d="M1560 250 q-100 0 -120 140 l-60 420 h360 l-60 -420 q-20 -140 -120 -140 Z" fill="#fbf1d2"/><path d="M1560 260 q-70 0 -86 90 q86 60 172 0 q-16 -90 -86 -90 Z" fill="#f4dfae"/><path d="M1500 560 q60 40 120 0 M1560 600 l0 150" stroke="#cdb27a" stroke-width="8" fill="none"/>'; };
  BG.cg02 = function () { return BG.bg08(); };

  /* ---------- retratos ---------- */
  var P = {
    tome: { nome: 'Tomé', pele: '#b98a63', cabelo: '#2b1e16', roupa: '#d8cbb1', chapeu: ['palha', '#c8a96a'], detalhe: 'medalha' },
    tomevelho: { nome: 'Tomé', pele: '#a9795a', cabelo: '#b9b4a8', roupa: '#cbbfa3', barba: '#b9b4a8', chapeu: null, rugas: 1 },
    anselmo: { nome: 'Anselmo', pele: '#9c6e4e', cabelo: '#9a958a', roupa: '#6b6b5a', barba: '#a7a296', chapeu: ['aba', '#7c6a4a'], rugas: 1 },
    cipriano: { nome: 'Cipriano', pele: '#7a5238', cabelo: '#1e1510', roupa: '#b8a98a', chapeu: null, detalhe: 'terco' },
    manoel: { nome: 'Manoel Portes', pele: '#c79a73', cabelo: '#3a2a20', roupa: '#e4dac2', colete: '#5a3b2a', barba: '#3a2a20', bigode: 1, chapeu: ['aba', '#3b2a1e'] },
    apolinario: { nome: 'Apolinário', pele: '#8a5b3e', cabelo: '#1a120d', roupa: '#9a8e78', chapeu: ['lenco', '#6a5e8a'] },
    frei: { nome: 'Frei Galvão', pele: '#c9a07a', cabelo: '#9a958a', habito: '#5b3f2a', tonsura: 1, cordao: 1 }
  };
  var EX = {
    neutro: [0, 0, 'a', 'reta'], curioso: [-3, -5, 'a', 'peq'], assustado: [-6, -7, 'arr', 'aberta'], triste: [-8, 0, 'a', 'triste'],
    determinado: [4, 0, 'a', 'reta'], 'sorriso-de-lado': [0, 0, 'a', 'sorriso'], preocupado: [-6, -2, 'a', 'peq'], cetico: [3, 0, 'est', 'reta'],
    'em-oracao': [-3, 0, 'f', 'peq'], autoritario: [4, 0, 'a', 'reta'], irritado: [9, 0, 'est', 'triste'], ferido: [-7, 0, 'est', 'aberta'],
    suplicante: [-9, -4, 'a', 'aberta'], 'em-paz': [0, 0, 'f', 'sorriso'], cabisbaixo: [-5, 0, 'f', 'triste'], revoltado: [9, 0, 'est', 'triste'],
    furtivo: [3, 0, 'lado', 'reta'], sereno: [-2, 0, 'a', 'sorriso'], pregando: [-1, -2, 'a', 'aberta'], compassivo: [-5, 0, 'a', 'sorriso'],
    luminoso: [0, 0, 'f', 'reta'], emocionado: [-6, 0, 'a', 'sorriso']
  };
  function retrato(pid, expr) {
    var d = P[pid]; if (!d) return '';
    var e = EX[expr] || EX.neutro, b = e[0], alt = e[1], olho = e[2], boca = e[3], s = '', tilt = expr === 'cabisbaixo' ? 6 : 0, dy = expr === 'cabisbaixo' ? 14 : 0;
    var lum = pid === 'frei' && expr === 'luminoso';
    if (lum) s += '<defs><radialGradient id="al"><stop offset="0" stop-color="#fff3c8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="290" r="300" fill="url(#al)"/>';
    var roupa = d.habito || d.roupa;
    s += '<path d="M30 560 C30 430 110 392 200 386 C290 392 370 430 370 560 Z" fill="' + roupa + '"/>';
    if (d.colete) s += '<path d="M110 560 C112 450 150 400 200 390 C250 400 288 450 290 560 Z" fill="' + d.colete + '"/><path d="M200 392 L200 560" stroke="#00000044" stroke-width="3"/>';
    if (d.cordao) s += '<path d="M120 560 q80 -90 160 0" stroke="#f1ead8" stroke-width="9" fill="none"/><circle cx="170" cy="505" r="8" fill="#f1ead8"/><circle cx="196" cy="512" r="8" fill="#f1ead8"/><circle cx="222" cy="505" r="8" fill="#f1ead8"/>';
    if (d.detalhe === 'terco') s += '<path d="M150 410 q50 70 100 0" stroke="#3a2a1a" stroke-width="5" fill="none" stroke-dasharray="1 9" stroke-linecap="round"/><path d="M200 470 l0 22 m-8 -8 l16 0" stroke="#3a2a1a" stroke-width="4"/>';
    if (d.detalhe === 'medalha') s += '<path d="M168 400 L200 450 L232 400" stroke="#6a4a2a" stroke-width="4" fill="none"/><circle cx="200" cy="456" r="9" fill="#d6b25a"/>';
    s += '<rect x="170" y="330" width="60" height="70" fill="' + d.pele + '"/><path d="M170 380 q30 24 60 0" fill="#00000022"/>';
    if (lum) { s += '<path d="M200 130 C 120 130 100 230 108 320 L 292 320 C 300 230 280 130 200 130 Z" fill="#5b3f2a" opacity=".92"/><ellipse cx="200" cy="270" rx="46" ry="62" fill="#fff6dc" opacity=".85"/>'; return wrap(s); }
    s += '<g transform="rotate(' + tilt + ' 200 330) translate(0 ' + dy + ')">';
    if (d.habito) s += '<path d="M110 390 q90 40 180 0 l20 40 l-220 0 Z" fill="' + d.habito + '"/>';
    s += '<ellipse cx="200" cy="250" rx="70" ry="86" fill="' + d.pele + '"/><ellipse cx="131" cy="262" rx="11" ry="20" fill="' + d.pele + '"/><ellipse cx="269" cy="262" rx="11" ry="20" fill="' + d.pele + '"/>';
    if (d.rugas) s += '<path d="M156 206 q44 -12 88 0" stroke="#00000030" stroke-width="3" fill="none"/>';
    if (d.cabelo && !(d.chapeu && d.chapeu[0] !== 'lenco')) s += '<path d="M130 245 C124 160 170 150 200 150 C240 150 278 165 270 245 C262 200 240 186 200 186 C165 186 140 200 130 245 Z" fill="' + d.cabelo + '"/>';
    if (d.tonsura) s += '<path d="M132 238 C130 170 168 160 200 160 C232 160 270 170 268 238 C262 196 240 184 200 184 C160 184 138 196 132 238 Z" fill="' + d.cabelo + '"/><ellipse cx="200" cy="172" rx="40" ry="16" fill="' + d.pele + '"/>';
    if (d.barba) s += '<path d="M134 270 C140 350 176 364 200 364 C224 364 260 350 266 270 C250 312 226 318 200 318 C174 318 150 312 134 270 Z" fill="' + d.barba + '"/>';
    if (d.bigode) s += '<path d="M168 300 q32 -14 64 0 q-32 18 -64 0 Z" fill="' + d.barba + '"/>';
    // feições
    var dyb = b * .5, yb = 222 + alt;
    s += '<g stroke="#2a1a12" stroke-width="6" stroke-linecap="round" fill="none"><path d="M158 ' + (yb - dyb) + ' L188 ' + (yb + dyb) + '"/><path d="M212 ' + (yb + dyb) + ' L242 ' + (yb - dyb) + '"/></g>';
    var ox = olho === 'lado' ? 6 : 0;
    if (olho === 'f') s += '<path d="M160 250 q14 10 28 0 M212 250 q14 10 28 0" stroke="#2a1a12" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else { var ry = olho === 'arr' ? 12 : olho === 'est' ? 5 : 8; s += '<ellipse cx="174" cy="250" rx="11" ry="' + ry + '" fill="#f4efe4"/><ellipse cx="226" cy="250" rx="11" ry="' + ry + '" fill="#f4efe4"/><circle cx="' + (174 + ox) + '" cy="250" r="' + (olho === 'arr' ? 4 : 5) + '" fill="#2a1a12"/><circle cx="' + (226 + ox) + '" cy="250" r="' + (olho === 'arr' ? 4 : 5) + '" fill="#2a1a12"/>'; }
    if (expr === 'emocionado') s += '<path d="M168 268 q-4 14 0 22" stroke="#9ec6e8" stroke-width="4" fill="none"/>';
    s += '<path d="M200 258 q-8 28 -2 40 q10 4 16 -2" stroke="#00000044" stroke-width="4" fill="none"/>';
    var m = { reta: 'M176 328 L224 328', sorriso: 'M170 322 Q200 346 230 322', triste: 'M172 336 Q200 316 228 336', peq: 'M184 330 Q200 334 216 330', aberta: 'M178 322 Q200 354 222 322 Z' }[boca];
    s += '<path d="' + m + '" stroke="#3a1a14" stroke-width="5" fill="' + (boca === 'aberta' ? '#5a1f1a' : 'none') + '" stroke-linecap="round"/>';
    var c = d.chapeu;
    if (c && c[0] === 'palha') s += '<ellipse cx="200" cy="186" rx="118" ry="26" fill="' + c[1] + '"/><path d="M138 186 C138 120 262 120 262 186 Z" fill="' + c[1] + '"/><path d="M140 182 q60 12 120 0" stroke="#00000033" stroke-width="6" fill="none"/>';
    if (c && c[0] === 'aba') s += '<ellipse cx="200" cy="184" rx="130" ry="24" fill="' + c[1] + '"/><path d="M142 184 C140 126 260 126 258 184 Z" fill="' + c[1] + '"/><path d="M144 178 q56 10 112 0" stroke="#00000044" stroke-width="7" fill="none"/>';
    if (c && c[0] === 'lenco') s += '<path d="M132 220 C128 160 272 160 268 220 C240 196 160 196 132 220 Z" fill="' + c[1] + '"/><path d="M262 214 l30 24 l-26 4 Z" fill="' + c[1] + '"/>';
    return wrap(s + '</g>');
  }
  function wrap(s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">' + s + '</svg>'; }

  VN.arte = { BG: BG, retrato: retrato, personagens: P, expressoes: Object.keys(EX), cena: function (idBg) { var f = BG[idBg]; return f ? svg(f()) : ''; } };
})();
