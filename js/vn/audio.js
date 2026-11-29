/* O Milagre de Potunduva · áudio
   Música, ambiências e efeitos provisórios gerados no navegador (WebAudio).
   Se existir um arquivo em assets/vn/audio/ com o nome combinado (.ogg ou .mp3), ele é usado no lugar. */
(function () {
  'use strict';
  var VN = window.VN = window.VN || {};
  var ctx = null, mestre = null, ruidoBuf = null, ligado = true, musAtual = null, ambAtual = null;
  try { ligado = localStorage.getItem('vn-som') !== '0'; } catch (e) {}

  var NOMES = {
    m01: 'm01-tema-do-rio', m02: 'm02-tensao-leve', m03: 'm03-noite-no-acampamento', m04: 'm04-melancolia', m05: 'm05-suspense',
    m06: 'm06-agonia', m07: 'm07-a-presenca', m08: 'm08-despedida', m09: 'm09-legado',
    a01: 'a01-rio-corrente', a02: 'a02-noite-na-mata', a03: 'a03-vento-forte', a04: 'a04-interior-de-igreja', a05: 'a05-manha',
    s01: 's01-remos', s02: 's02-canoa-na-barranca', s03: 's03-fogueira', s04: 's04-respiracao', s05: 's05-passos-na-mata',
    s06: 's06-trovao', s07: 's07-sino', s08: 's08-papel', s09: 's09-clique', s10: 's10-confirmacao'
  };
  var MUS = {
    m01: { n: [146.8, 220, 349.2], t: 'triangle', v: .05 }, m02: { n: [73.4, 110, 155.6], t: 'sawtooth', v: .028, f: 420 },
    m03: { n: [196, 293.7, 493.9], t: 'triangle', v: .045 }, m04: { n: [110, 164.8, 261.6], t: 'sine', v: .07 },
    m05: { n: [55, 82.4, 116.5], t: 'sawtooth', v: .03, f: 360, trem: 5 }, m06: { n: [73.4, 110, 138.6, 207.7], t: 'sawtooth', v: .026, f: 520 },
    m07: { n: [261.6, 392, 523.3, 659.3], t: 'sine', v: .05, vib: 5 }, m08: { n: [174.6, 261.6, 349.2], t: 'triangle', v: .05 },
    m09: { n: [146.8, 220, 293.7, 370], t: 'triangle', v: .055 }
  };

  function AC() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); mestre = ctx.createGain(); mestre.gain.value = ligado ? 1 : 0; mestre.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function ruido() {
    if (ruidoBuf) return ruidoBuf;
    var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (ruidoBuf = b);
  }
  function fonteRuido() { var s = ctx.createBufferSource(); s.buffer = ruido(); s.loop = true; return s; }
  function rampa(g, v, t) { var n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(v, n + t); }
  function canal(v, t) { var g = ctx.createGain(); g.gain.value = 0; g.connect(mestre); rampa(g, v, t || 1.5); return g; }

  /* arquivos finais, se existirem */
  var cache = {};
  function arquivo(nome) {
    if (cache[nome]) return cache[nome];
    cache[nome] = new Promise(function (ok) {
      var exts = ['ogg', 'mp3'], i = 0;
      (function tentar() {
        if (i >= exts.length) return ok(null);
        var a = new Audio(); a.preload = 'auto';
        var fim = setTimeout(function () { a.onerror(); }, 1200);
        a.oncanplaythrough = function () { clearTimeout(fim); a.oncanplaythrough = a.onerror = null; ok(a.src); };
        a.onerror = function () { clearTimeout(fim); a.oncanplaythrough = a.onerror = null; i++; tentar(); };
        a.src = 'assets/vn/audio/' + nome + '.' + exts[i];
      })();
    });
    return cache[nome];
  }
  function tocarArquivo(src, vol, laco) {
    var a = new Audio(src); a.loop = !!laco; a.volume = 0; var alvo = ligado ? vol : 0, h;
    a.play().catch(function () {});
    h = setInterval(function () { a.volume = Math.min(alvo, a.volume + .05); if (a.volume >= alvo) clearInterval(h); }, 80);
    return { a: a, parar: function () { clearInterval(h); var q = setInterval(function () { a.volume = Math.max(0, a.volume - .08); if (a.volume <= 0) { clearInterval(q); a.pause(); } }, 80); }, mudo: function (m) { a.volume = m ? 0 : vol; } };
  }

  /* música provisória: acorde suave em camadas */
  function pad(id) {
    var d = MUS[id]; if (!d) return null;
    var g = canal(d.v * 3, 2.5), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = d.f || 1100; f.connect(g);
    var oscs = [];
    d.n.forEach(function (fr, i) {
      [-4, 4].forEach(function (det) {
        var o = ctx.createOscillator(); o.type = d.t; o.frequency.value = fr; o.detune.value = det + i;
        var og = ctx.createGain(); og.gain.value = .33; o.connect(og); og.connect(f); o.start(); oscs.push(o);
        if (d.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = d.vib * (.8 + i * .1); lg.gain.value = 6; l.connect(lg); lg.connect(o.detune); l.start(); oscs.push(l); }
      });
    });
    var lf = ctx.createOscillator(), lg2 = ctx.createGain(); lf.frequency.value = d.trem || .09; lg2.gain.value = d.trem ? d.v * .9 : d.v * .7; lf.connect(lg2); lg2.connect(g.gain); lf.start(); oscs.push(lf);
    return { parar: function () { rampa(g, 0, 1.6); setTimeout(function () { oscs.forEach(function (o) { try { o.stop(); } catch (e) {} }); g.disconnect(); }, 1900); }, mudo: function () {} };
  }

  /* ambiências provisórias */
  function amb(id) {
    var parts = [], timers = [], g = canal(1, 2.2);
    function ruidoFiltrado(tipo, freq, q, vol) { var s = fonteRuido(), f = ctx.createBiquadFilter(), ng = ctx.createGain(); f.type = tipo; f.frequency.value = freq; f.Q.value = q || .7; ng.gain.value = vol; s.connect(f); f.connect(ng); ng.connect(g); s.start(); parts.push(s); return ng; }
    function lfo(alvo, hz, prof) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = hz; lg.gain.value = prof; l.connect(lg); lg.connect(alvo); l.start(); parts.push(l); }
    if (id === 'a01') { var w = ruidoFiltrado('lowpass', 650, .5, .16); lfo(w.gain, .17, .05); ruidoFiltrado('bandpass', 1800, 1.2, .015); }
    else if (id === 'a02') {
      ruidoFiltrado('lowpass', 240, .5, .05);
      var c = ctx.createOscillator(), cg = ctx.createGain(); c.frequency.value = 4300; cg.gain.value = 0; c.connect(cg); cg.connect(g); c.start(); parts.push(c);
      var l = ctx.createOscillator(), lg = ctx.createGain(); l.type = 'square'; l.frequency.value = 11; lg.gain.value = .012; l.connect(lg); lg.connect(cg.gain); l.start(); parts.push(l);
      var f = ctx.createOscillator(), fg = ctx.createGain(); f.frequency.value = 180; fg.gain.value = 0; f.connect(fg); fg.connect(g); f.start(); parts.push(f);
      timers.push(setInterval(function () { if (!ctx) return; var n = ctx.currentTime; fg.gain.cancelScheduledValues(n); fg.gain.setValueAtTime(0, n); fg.gain.linearRampToValueAtTime(.015, n + .03); fg.gain.linearRampToValueAtTime(0, n + .2); }, 2600));
    }
    else if (id === 'a03') { var v = ruidoFiltrado('bandpass', 420, .6, .02); var n = ctx.currentTime; v.gain.cancelScheduledValues(n); v.gain.setValueAtTime(.02, n); v.gain.linearRampToValueAtTime(.2, n + 22); lfo(v.gain, .23, .03); ruidoFiltrado('highpass', 2500, .5, .01); }
    else if (id === 'a04') { ruidoFiltrado('bandpass', 520, .8, .035); var d = ctx.createOscillator(), dg = ctx.createGain(); d.frequency.value = 92; dg.gain.value = .02; d.connect(dg); dg.connect(g); d.start(); parts.push(d); }
    else if (id === 'a05') {
      var r = ruidoFiltrado('lowpass', 500, .5, .06); lfo(r.gain, .12, .02);
      timers.push(setInterval(function () { if (!ctx) return; var o = ctx.createOscillator(), og = ctx.createGain(), t = ctx.currentTime, f0 = 2200 + Math.random() * 1400; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, t + .12); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.018, t + .02); og.gain.linearRampToValueAtTime(0, t + .16); o.connect(og); og.connect(g); o.start(t); o.stop(t + .2); }, 900));
    }
    return { parar: function () { timers.forEach(clearInterval); rampa(g, 0, 1.8); setTimeout(function () { parts.forEach(function (p) { try { p.stop(); } catch (e) {} }); g.disconnect(); }, 2100); }, mudo: function () {} };
  }

  function trocar(tipo, id) {
    var atual = tipo === 'm' ? musAtual : ambAtual;
    if (atual && atual.id === id) return;
    if (atual) atual.h && atual.h.parar();
    var reg = { id: id, h: null };
    if (tipo === 'm') musAtual = reg; else ambAtual = reg;
    if (!id) return;
    if (!AC()) return;
    arquivo(NOMES[id]).then(function (src) {
      var atualNow = tipo === 'm' ? musAtual : ambAtual;
      if (atualNow !== reg) return;
      reg.h = src ? tocarArquivo(src, tipo === 'm' ? .5 : .4, true) : (tipo === 'm' ? pad(id) : amb(id));
    });
  }

  /* efeitos provisórios */
  function rajada(tipo, freq, dur, vol, atraso) {
    var t = ctx.currentTime + (atraso || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido(); f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.04, dur / 3)); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); g.connect(mestre); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function tom(freq, dur, vol, atraso, tipo) {
    var t = ctx.currentTime + (atraso || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(mestre); o.start(t); o.stop(t + dur + .05);
  }
  var SFX = {
    s01: function () { for (var i = 0; i < 3; i++) rajada('bandpass', 800, .28, .12, i * .55); },
    s02: function () { tom(80, .35, .3); rajada('lowpass', 300, .25, .2); },
    s03: function () { for (var i = 0; i < 9; i++) rajada('highpass', 3000, .03, .08, Math.random() * 2); },
    s04: function () { rajada('bandpass', 600, .6, .1); rajada('bandpass', 560, .7, .1, .8); },
    s05: function () { for (var i = 0; i < 8; i++) rajada('lowpass', 500, .06, .12, i * .18); },
    s06: function () { rajada('lowpass', 140, 2.2, .35); },
    s07: function () { [440, 880, 1320].forEach(function (f, i) { tom(f, 3, .12 / (i + 1)); }); },
    s08: function () { rajada('highpass', 4000, .15, .08); },
    s09: function () { tom(900, .05, .06, 0, 'triangle'); },
    s10: function () { tom(660, .18, .08); tom(990, .3, .08, .12); }
  };
  function efeito(id) {
    if (!ligado || !AC()) return;
    var f = SFX[id]; if (!f) return;
    arquivo(NOMES[id]).then(function (src) { if (src) { var a = new Audio(src); a.volume = .6; a.play().catch(function () {}); } else f(); });
  }

  VN.audio = {
    ativar: function () { AC(); },
    musica: function (id) { trocar('m', id); },
    ambiencia: function (id) { trocar('a', id); },
    efeito: efeito,
    ligado: function () { return ligado; },
    alternar: function () {
      ligado = !ligado; try { localStorage.setItem('vn-som', ligado ? '1' : '0'); } catch (e) {}
      if (mestre) mestre.gain.value = ligado ? 1 : 0;
      [musAtual, ambAtual].forEach(function (r) { if (r && r.h && r.h.mudo) r.h.mudo(!ligado); });
      return ligado;
    },
    parar: function () { trocar('m', null); trocar('a', null); }
  };
})();
