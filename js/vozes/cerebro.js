/* Vozes de Jahu · agente
   Modo local: busca nas biografias (corpus.js) e responde em primeira pessoa.
   Modo online: envia a pergunta e os trechos relevantes ao Worker da Cloudflare.
   Se o servidor falhar, mantém a resposta local e informa o motivo. */
(function () {
  'use strict';

  var V = window.VOZES;
  if (!V || !V.corpus) {
    console.error('Vozes de Jahu: carregue corpus.js antes de cerebro.js.');
    return;
  }

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  var PARADA = {};
  ('a o as os um uma sao uns umas de do da dos das em no na nos por para com sem e ou que se me te lhe nos eu tu ele ela ao aos pela pelo pelas pelos mas ja ainda so tambem entao la aqui seu sua seus suas meu minha meus minhas isso isto aquilo esse essa esses essas este esta estes estas mais muito muita pode poderia gostaria queria quero sabe saber')
    .split(' ').forEach(function (p) { PARADA[p] = 1; });

  var GENERICA = {};
  'quem voce foi como qual quais onde quando conte fale sobre era ser tem ter fez fazer'
    .split(' ').forEach(function (p) { GENERICA[p] = 1; });

  var cache = {};

  function indice(pid) {
    if (cache[pid]) return cache[pid];

    var lista = V.corpus[pid];
    if (!Array.isArray(lista)) return { itens: [], df: {} };

    var df = {};
    var itens = lista.map(function (e) {
      var ks = {};
      (e.k || []).forEach(function (k) {
        var n = norm(k);
        if (n) ks[n] = 1;
      });

      Object.keys(ks).forEach(function (k) {
        df[k] = (df[k] || 0) + 1;
      });

      var texto = {};
      norm((e.f || '') + ' ' + (e.tema || '')).split(' ').forEach(function (t) {
        if (t.length >= 4 && !PARADA[t]) texto[t] = 1;
      });

      return { e: e, ks: ks, texto: texto };
    });

    cache[pid] = { itens: itens, df: df };
    return cache[pid];
  }

  function tokens(q) {
    return norm(q).split(' ').filter(function (t) {
      return t && !PARADA[t];
    });
  }

  function raiz(t) {
    return t.length >= 7 ? t.slice(0, 6) : t.length >= 5 ? t.slice(0, 5) : t;
  }

  function pontuar(pid, pergunta) {
    var ix = indice(pid);
    var tk = tokens(pergunta);

    return ix.itens.map(function (it) {
      var s = 0, g = 0;

      tk.forEach(function (t) {
        if (GENERICA[t]) {
          if (it.ks[t]) g += .15;
          return;
        }

        if (it.ks[t]) {
          s += 4 / Math.sqrt(ix.df[t] || 1);
          return;
        }

        if (t.length >= 5) {
          var r = raiz(t);
          var kk = Object.keys(it.ks).filter(function (k) {
            return k.length >= 5 &&
              (k.indexOf(r) === 0 || t.indexOf(raiz(k)) === 0);
          })[0];

          if (kk) {
            s += 2 / Math.sqrt(ix.df[kk] || 1);
            return;
          }
        }

        if (it.texto[t]) s += .4;
      });

      return { e: it.e, s: s + Math.min(1, g) };
    }).sort(function (a, b) { return b.s - a.s; });
  }

  var OFENSA = /\b(idiota|burro|burra|imbecil|merda|porra|caralho|puta|fdp|otario|babaca)\b/;
  var FORA = /\b(bitcoin|internet|celular|whatsapp|instagram|tiktok|futebol|copa do mundo|trump|lula|bolsonaro|chatgpt|covid|pandemia|eleicao|eleicoes|presidente atual|politico atual)\b/;

  function intencao(persona, pergunta) {
    var n = norm(pergunta);
    var ia = /(voce e (real|uma ia|ia|um robo|de verdade|humano)|e uma ia|e real|esta vivo|ressuscit|e de verdade|voce existe|inteligencia artificial)/.test(n);

    if (!n) return null;

    if (OFENSA.test(n)) {
      return {
        t: 'Prefiro conversar com respeito. Se quiser, pergunte sobre a minha vida e o que as fontes registram.',
        tipo: 'regra'
      };
    }

    if (/^(oi|ola|ola tudo bem|bom dia|boa tarde|boa noite|e ai|salve|paz)\b/.test(n) && n.split(' ').length <= 4) {
      return {
        t: persona.id === 'frei'
          ? 'A paz esteja com você. O que gostaria de saber sobre a minha vida e a tradição que me cerca?'
          : 'Olá! Pode perguntar sobre a minha vida, o Jahú e a travessia de 1927.',
        tipo: 'regra'
      };
    }

    if (ia) {
      return {
        t: 'Não sou. Sou uma recriação feita com inteligência artificial, a partir de biografias e documentos. Não são as palavras reais de ' +
          persona.nome + ', e posso me enganar. Por isso, mostro abaixo as fontes de cada resposta.',
        tipo: 'regra'
      };
    }

    if (/(fonte|fontes|referencia|referencias|de onde|como (voce )?sabe|bibliografia)/.test(n)) {
      var fs = {};
      V.corpus[persona.id].forEach(function (e) {
        String(e.fonte || '').split(';').forEach(function (f) {
          if (f.trim()) fs[f.trim()] = 1;
        });
      });
      return {
        t: 'Minhas respostas vêm de: ' + Object.keys(fs).slice(0, 8).join('; ') +
          '. Cada resposta mostra, logo abaixo, o trecho de onde veio.',
        tipo: 'regra'
      };
    }

    if (/(obrigad|valeu|grato|grata)/.test(n)) {
      return { t: 'Eu que agradeço. Se tiver mais perguntas, estou aqui.', tipo: 'regra' };
    }

    if (/\b(tchau|ate logo|ate mais|adeus|ate breve)\b/.test(n)) {
      return {
        t: persona.id === 'frei' ? 'Vá em paz. Até a próxima conversa.' : 'Até logo! Volte quando quiser conversar mais.',
        tipo: 'regra'
      };
    }

    /* Temas posteriores à vida do personagem são enviados ao modelo para que
       ele explique que ocorreram depois de sua morte, sem fingir tê-los vivido. */

    return null;
  }

  function quemEhVoce(pergunta) {
    var n = norm(pergunta);
    return /(quem (e|foi|eh) (voce|vc)|se apresent|fale sobre voce|sobre voce|conte (a )?sua (historia|vida)|quem e vc|sua biografia|resumo (da sua )?vida)/.test(n);
  }

  function responderLocal(persona, pergunta, estado) {
    var it = intencao(persona, pergunta);
    if (it) return { texto: it.t, fontes: [], modo: 'local', tipo: it.tipo };

    var lista = V.corpus[persona.id] || [];
    var escolhidos = [];

    if (quemEhVoce(pergunta)) {
      if (lista[0]) escolhidos = [lista[0]];
    } else {
      var n = norm(pergunta);

      if (/(mais detalhes|conte mais|explique melhor|e depois|continue|pode detalhar|me explique)/.test(n) &&
          estado && estado.ultimo) {
        var u = lista.filter(function (e) { return e.id === estado.ultimo; })[0];
        if (u) {
          return {
            texto: 'Em resumo, segundo as fontes: ' + u.f,
            fontes: [{ tema: u.tema, fonte: u.fonte, tipo: u.tipo }],
            modo: 'local',
            ids: [u.id]
          };
        }
      }

      var pts = pontuar(persona.id, pergunta);
      var a = pts[0], b = pts[1];

      if (!a || a.s < 1.7) {
        return {
          texto: persona.semResposta || 'Não encontrei essa informação nas fontes disponíveis.',
          fontes: [],
          modo: 'local',
          semResposta: true
        };
      }

      escolhidos = [a.e];
      if (b && b.s >= 3 && b.s >= .6 * a.s && b.e.id !== a.e.id) {
        escolhidos.push(b.e);
      }
    }

    var texto = escolhidos.map(function (e) { return e.r; }).join(' ');
    if (escolhidos.some(function (e) { return e.tipo === 'trad'; }) &&
        !/tradição|tradicao|contam|relato/i.test(texto)) {
      texto += ' Isso pertence à tradição, e não a um documento da época.';
    }

    return {
      texto: texto,
      fontes: escolhidos.map(function (e) {
        return { tema: e.tema, fonte: e.fonte, tipo: e.tipo };
      }),
      modo: 'local',
      ids: escolhidos.map(function (e) { return e.id; })
    };
  }

  /* Busca na memória pessoal e na biblioteca histórica compartilhada. */
  function trechosParaIA(persona, pergunta) {
    var pessoal = pontuar(persona.id, pergunta);
    var comum = pontuar('comum', pergunta);
    var todos = pessoal.concat(comum)
      .filter(function (p) { return p.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });

    var vistos = {};
    var selecionados = [];
    todos.forEach(function (p) {
      if (selecionados.length >= 7 || vistos[p.e.id]) return;
      vistos[p.e.id] = true;
      selecionados.push(p.e);
    });

    return selecionados.map(function (e) {
      return {
        id: e.id,
        tema: e.tema,
        tipo: e.tipo,
        fonte: e.fonte,
        texto: e.f
      };
    });
  }

  function remoto(cfg, persona, pergunta, historico) {
    var trechos = trechosParaIA(persona, pergunta);

    var ctl = new AbortController();
    var temporizador = setTimeout(function () { ctl.abort(); }, 30000);

    return fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        persona: persona.id,
        pergunta: String(pergunta).slice(0, 400),
        historico: (historico || []).slice(-6),
        trechos: trechos
      })
    })
    .then(function (r) {
      return r.text().then(function (corpo) {
        var j;
        try { j = corpo ? JSON.parse(corpo) : {}; }
        catch (e) { throw new Error('O Worker devolveu uma resposta que não é JSON (HTTP ' + r.status + ').'); }

        if (!r.ok) {
          var detalhe = j.detalhe || j.erro || ('HTTP ' + r.status);
          throw new Error(String(detalhe).slice(0, 220));
        }

        if (!j || typeof j.resposta !== 'string' || !j.resposta.trim()) {
          throw new Error('O Worker respondeu, mas não enviou o campo "resposta".');
        }

        return {
          texto: j.resposta.trim(),
          fontes: trechos.map(function (x) {
            return { tema: x.tema, fonte: x.fonte, tipo: x.tipo };
          }),
          modo: 'ia'
        };
      });
    })
    .catch(function (e) {
      if (e && e.name === 'AbortError') {
        throw new Error('tempo limite excedido ao consultar a IA');
      }
      throw e;
    })
    .finally(function () {
      clearTimeout(temporizador);
    });
  }

  function responder(persona, pergunta, opc) {
    opc = opc || {};
    var local = responderLocal(persona, pergunta, opc.estado);

    /* Com endpoint configurado, perguntas abertas também chegam ao modelo.
       O corpus é contexto prioritário; quando não houver trecho, o modelo deve
       responder apenas com conhecimento histórico geral seguro e declarar limites. */
    if (!opc.endpoint || local.tipo === 'regra') {
      return Promise.resolve(local);
    }

    return remoto({ endpoint: opc.endpoint }, persona, pergunta, opc.historico)
      .catch(function (erro) {
        local.modo = 'local';
        local.aviso = 'A IA online não respondeu (' +
          String(erro && erro.message || erro).slice(0, 180) +
          '). Esta resposta veio do modo local.';
        return local;
      });
  }

  V.cerebro = {
    responder: responder,
    responderLocal: responderLocal,
    pontuar: pontuar,
    norm: norm
  };
})();
