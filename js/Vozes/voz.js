
/* Vozes de Jahu - Sistema de voz
   ElevenLabs via Cloudflare Worker.
   Mantém a API V.voz e o suporte aos avatares 3D.
   Inclui fallback para SpeechSynthesis do navegador.
*/
(function () {
  'use strict';

  var V = window.VOZES = window.VOZES || {};
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var TTS = window.speechSynthesis;

  var ENDPOINT_TTS =
    'https://vozes-de-jahu.hohnnygabriel.workers.dev/';

  var MS_POR_CHAR = 68;

  var fala = {
    ativa: false,
    texto: '',
    base: 0,
    rate: 1,
    pulso: 0,
    ultimoEvento: 0,
    ate: 0,
    energia: 0,
    visema: null
  };

  var utts = [];
  var audioAtual = null;
  var urlAudio = null;
  var contextoAudio = null;
  var analisador = null;
  var dadosAudio = null;
  var fonteAudio = null;
  var rec = null;
  var sequencia = 0;

  function norm(c) {
    return String(c).toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function vozes() {
    if (!TTS) return [];

    var l = TTS.getVoices() || [];
    var pt = l.filter(function (v) {
      return /^pt/i.test(v.lang);
    });

    pt.sort(function (a, b) {
      return (/pt-BR/i.test(b.lang) ? 1 : 0) -
             (/pt-BR/i.test(a.lang) ? 1 : 0);
    });

    return pt;
  }

  function escolher(uri) {
    var l = vozes();

    for (var i = 0; i < l.length; i++) {
      if (uri && l[i].voiceURI === uri) return l[i];
    }

    for (var j = 0; j < l.length; j++) {
      if (/pt-BR/i.test(l[j].lang)) return l[j];
    }

    return l[0] || null;
  }

  function idPersona(opc) {
    var p = opc.personagem || opc.personaId || opc.persona;

    if (p && typeof p === 'object') {
      p = p.id || p.chave || p.nome;
    }

    p = norm(String(p || ''));

    if (p.indexOf('frei') >= 0 || p === 'galvao') {
      return 'frei';
    }

    if (
      p.indexOf('joao') >= 0 ||
      p.indexOf('barros') >= 0 ||
      p === 'jahu'
    ) {
      return 'joao';
    }

    return '';
  }

  function partir(texto) {
    var partes = [];
    var re = /[^.!?;:\n]+[.!?;:]*\s*/g;
    var m;

    while ((m = re.exec(texto))) {
      if (m[0].trim()) {
        partes.push({ t: m[0], i: m.index });
      }
    }

    var saida = [];

    partes.forEach(function (p) {
      if (p.t.length <= 180) {
        saida.push(p);
        return;
      }

      var re2 = /[^,]+,?\s*/g;
      var m2;
      var acc = '';
      var ini = p.i;

      while ((m2 = re2.exec(p.t))) {
        if ((acc + m2[0]).length > 160 && acc) {
          saida.push({ t: acc, i: ini });
          ini += acc.length;
          acc = '';
        }

        acc += m2[0];
      }

      if (acc) saida.push({ t: acc, i: ini });
    });

    return saida;
  }

  function limparAudio() {
    if (audioAtual) {
      try {
        audioAtual.pause();
        audioAtual.removeAttribute('src');
        audioAtual.load();
      } catch (e) {}

      audioAtual = null;
    }

    if (urlAudio) {
      try {
        URL.revokeObjectURL(urlAudio);
      } catch (e) {}

      urlAudio = null;
    }

    fala.energia = 0;
  }

  function parar() {
    sequencia++;

    fala.ativa = false;
    fala.texto = '';
    fala.pulso = 0;
    fala.visema = null;

    if (TTS) {
      try {
        TTS.cancel();
      } catch (e) {}
    }

    limparAudio();
  }

  function iniciarAnalise(audio) {
    try {
      var AC = window.AudioContext ||
               window.webkitAudioContext;

      if (!AC) return;

      if (!contextoAudio) {
        contextoAudio = new AC();

        analisador = contextoAudio.createAnalyser();
        analisador.fftSize = 256;
        analisador.smoothingTimeConstant = 0.72;

        dadosAudio = new Uint8Array(
          analisador.frequencyBinCount
        );

        analisador.connect(contextoAudio.destination);
      }

      if (contextoAudio.state === 'suspended') {
        contextoAudio.resume();
      }

      if (fonteAudio) {
        try {
          fonteAudio.disconnect();
        } catch (e) {}
      }

      fonteAudio =
        contextoAudio.createMediaElementSource(audio);

      fonteAudio.connect(analisador);

    } catch (e) {
      console.warn(
        'Vozes de Jahu: análise de áudio indisponível.',
        e
      );
    }
  }

  function atualizarEnergia() {
    if (
      !analisador ||
      !dadosAudio ||
      !audioAtual ||
      audioAtual.paused
    ) {
      fala.energia *= 0.78;
      return;
    }

    analisador.getByteFrequencyData(dadosAudio);

    var soma = 0;

    for (
      var i = 2;
      i < Math.min(30, dadosAudio.length);
      i++
    ) {
      soma += dadosAudio[i];
    }

    var media =
      soma /
      Math.max(
        1,
        Math.min(30, dadosAudio.length) - 2
      ) / 255;

    fala.energia = Math.max(
      fala.energia * 0.58,
      Math.min(1, media * 3.2)
    );
  }

  function falarNativo(texto, opc, rate, callbackFim) {
    if (!TTS) {
      callbackFim(false);
      return;
    }

    var partes = partir(texto);
    var voz = escolher(opc.voiceURI);
    var idx = 0;
    var terminou = false;

    function fim(ok) {
      if (terminou) return;

      terminou = true;
      fala.ativa = false;
      callbackFim(ok);
    }

    function proximo() {
      if (!fala.ativa) return;

      if (idx >= partes.length) {
        fim(true);
        return;
      }

      var p = partes[idx++];
      var u = new SpeechSynthesisUtterance(p.t);

      u.lang = 'pt-BR';

      if (voz) u.voice = voz;

      u.rate = rate;
      u.pitch =
        (opc.persona && opc.persona.pitch) || 1;

      u.onstart = function () {
        fala.base =
          performance.now() -
          p.i * (MS_POR_CHAR / rate);

        if (idx === 1 && opc.onInicio) {
          opc.onInicio();
        }
      };

      u.onboundary = function (e) {
        if (e.name && e.name !== 'word') return;

        fala.base =
          performance.now() -
          (p.i + e.charIndex) *
          (MS_POR_CHAR / rate);

        fala.pulso = 1;
        fala.ultimoEvento = performance.now();
      };

      u.onend = proximo;

      u.onerror = function (e) {
        if (
          e &&
          (
            e.error === 'canceled' ||
            e.error === 'interrupted'
          )
        ) {
          return;
        }

        fim(false);
      };

      utts.push(u);

      if (utts.length > 8) utts.shift();

      TTS.speak(u);
    }

    proximo();
  }

  function falar(texto, opc) {
    opc = opc || {};
    texto = String(texto || '').trim();

    parar();

    var minhaSequencia = sequencia;

    if (!texto) {
      if (opc.onFim) opc.onFim(false);
      return false;
    }

    var rate = Math.max(
      0.6,
      Math.min(
        1.5,
        (opc.rate || 1) *
        ((opc.persona && opc.persona.rate) || 1)
      )
    );

    fala.texto = texto;
    fala.rate = rate;
    fala.ativa = true;
    fala.base = performance.now();
    fala.ate = 0;

    var persona = idPersona(opc);

    function fallback() {
      if (
        !fala.ativa ||
        minhaSequencia !== sequencia
      ) {
        return;
      }

      limparAudio();
      fala.ativa = true;

      falarNativo(texto, opc, rate, function (ok) {
        if (opc.onFim) opc.onFim(ok);
      });
    }

    if (!persona) {
      falarNativo(texto, opc, rate, function (ok) {
        if (opc.onFim) opc.onFim(ok);
      });

      return true;
    }

    fetch(ENDPOINT_TTS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        tts: true,
        persona: persona,
        texto: texto
      })
    })
    .then(function (r) {
      if (!r.ok) {
        return r.json()
          .catch(function () { return {}; })
          .then(function (j) {
            throw new Error(
              j.detalhe ||
              j.erro ||
              ('HTTP ' + r.status)
            );
          });
      }

      return r.blob();
    })
    .then(function (blob) {
      if (
        !fala.ativa ||
        minhaSequencia !== sequencia
      ) {
        return;
      }

      urlAudio = URL.createObjectURL(blob);

      audioAtual = new Audio();
      audioAtual.preload = 'auto';
      audioAtual.src = urlAudio;

      iniciarAnalise(audioAtual);

      audioAtual.onplay = function () {
        fala.base = performance.now();

        if (opc.onInicio) opc.onInicio();
      };

      audioAtual.ontimeupdate = function () {
        if (
          audioAtual &&
          isFinite(audioAtual.duration) &&
          audioAtual.duration > 0
        ) {
          fala.base =
            performance.now() -
            (
              audioAtual.currentTime /
              audioAtual.duration
            ) *
            (
              texto.length *
              MS_POR_CHAR /
              rate
            );
        }
      };

      audioAtual.onended = function () {
        if (!fala.ativa) return;

        fala.ativa = false;
        fala.energia = 0;

        limparAudio();

        if (opc.onFim) opc.onFim(true);
      };

      audioAtual.onerror = fallback;

      var resultado = audioAtual.play();

      if (resultado && resultado.catch) {
        resultado.catch(fallback);
      }
    })
    .catch(function (erro) {
      if (
        !fala.ativa ||
        minhaSequencia !== sequencia
      ) {
        return;
      }

      console.warn(
        'Vozes de Jahu: falha no ElevenLabs. Usando voz local.',
        erro
      );

      fallback();
    });

    return true;
  }

  /* Sincronização labial */
  var ABERTURA = {
    a: 1,
    e: 0.62,
    o: 0.78,
    i: 0.34,
    u: 0.42
  };

  function nivel() {
    var agora = performance.now();

    var r = {
      ativa: fala.ativa,
      abertura: 0,
      visema: null,
      pulso: 0
    };

    if (!fala.ativa || !fala.texto) return r;

    atualizarEnergia();

    fala.pulso = Math.max(0, fala.pulso - 0.04);

    r.pulso = Math.max(
      fala.pulso,
      fala.energia
    );

    var pos =
      (agora - fala.base) /
      (MS_POR_CHAR / fala.rate);

    var i = Math.floor(pos);
    var frac = pos - i;

    if (i < 0) return r;

    if (i >= fala.texto.length) {
      i = fala.texto.length - 1;
    }

    var c = norm(fala.texto.charAt(i));

    var env =
      0.55 +
      0.45 * Math.sin(
        Math.PI * Math.min(1, frac)
      );

    if (/[aeiou]/.test(c)) {
      r.visema = c;
      r.abertura = ABERTURA[c] * env;
    }
    else if (/[pbm]/.test(c)) {
      r.visema = 'PP';
      r.abertura = 0;
    }
    else if (/[fv]/.test(c)) {
      r.visema = 'FF';
      r.abertura = 0.12;
    }
    else if (/[.!?]/.test(c)) {
      r.visema = null;
      r.abertura = 0;
    }
    else if (/[,;:\s]/.test(c)) {
      r.visema = null;
      r.abertura = 0.08;
    }
    else if (/[a-z]/.test(c)) {
      r.visema = 'cons';
      r.abertura = 0.28 * env;
    }

    if (audioAtual && !audioAtual.paused) {
      r.abertura = Math.max(
        r.abertura * 0.35,
        fala.energia *
        (r.visema === 'PP' ? 0.12 : 0.92)
      );
    }

    r.abertura = Math.max(
      0,
      Math.min(1, r.abertura)
    );

    return r;
  }

  /* Reconhecimento pelo microfone */
  function ouvir(cb) {
    cb = cb || {};

    if (!SR) {
      if (cb.onErro) cb.onErro('indisponivel');
      return false;
    }

    pararOuvir();

    rec = new SR();
    rec.lang = 'pt-BR';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    var final = '';

    rec.onresult = function (e) {
      var parcial = '';

      for (
        var i = e.resultIndex;
        i < e.results.length;
        i++
      ) {
        var t = e.results[i][0].transcript;

        if (e.results[i].isFinal) {
          final += t;
        } else {
          parcial += t;
        }
      }

      if (cb.onParcial) {
        cb.onParcial(
          (final + parcial).trim()
        );
      }
    };

    rec.onerror = function (e) {
      if (cb.onErro) {
        cb.onErro(e.error || 'erro');
      }
    };

    rec.onend = function () {
      rec = null;

      if (cb.onFim) {
        cb.onFim(final.trim());
      }
    };

    try {
      rec.start();
    } catch (e) {
      if (cb.onErro) cb.onErro('erro');
      return false;
    }

    return true;
  }

  function pararOuvir() {
    if (rec) {
      try {
        rec.stop();
      } catch (e) {}

      rec = null;
    }
  }

  /* Interface pública preservada */
  V.voz = {
    suportaFala: function () {
      return !!TTS || typeof fetch === 'function';
    },

    suportaMicrofone: function () {
      return !!SR;
    },

    vozes: vozes,
    falar: falar,
    parar: parar,
    nivel: nivel,
    ouvir: ouvir,
    pararOuvir: pararOuvir,

    falando: function () {
      return fala.ativa;
    },

    aoCarregarVozes: function (fn) {
      if (TTS && 'onvoiceschanged' in TTS) {
        TTS.onvoiceschanged = fn;
      }
    },

    provedor: function () {
      return 'ElevenLabs com fallback do navegador';
    }
  };

})();
