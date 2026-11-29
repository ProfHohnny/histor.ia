/* Vozes de Jahu · aplicativo
   Liga o chat, o agente (cerebro.js), a voz do navegador (voz.js) e o avatar 3D (avatar3d.js). */
(function () {
  'use strict';
  var V = window.VOZES;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CFGK = 'vozes-cfg';
  var cfg = { falar: true, rate: 1, voiceURI: '', endpoint: '', persona: 'joao' };
  try { var c0 = JSON.parse(localStorage.getItem(CFGK) || 'null'); if (c0) for (var k in c0) cfg[k] = c0[k]; } catch (e) {}
  function salvarCfg() { try { localStorage.setItem(CFGK, JSON.stringify(cfg)); } catch (e) {} }

  var persona = V.personas[cfg.persona] || V.personas.joao;
  var historico = { joao: [], frei: [] }, estado = { joao: {}, frei: {} };
  var ocupado = false, ultimoEnvio = 0, avatar = null, escutando = false;
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var elLog = $('log'), elEntrada = $('entrada'), elStatus = $('status'), elModo = $('modo'), elMic = $('mic'), elEnviar = $('enviar');

  function status(t, erro) { elStatus.textContent = t || ''; elStatus.classList.toggle('erro', !!erro); }

  /* ---------- mensagens ---------- */
  function addMsg(papel, texto, extra) {
    extra = extra || {};
    var li = document.createElement('div'); li.className = 'msg msg-' + papel;
    var nome = papel === 'user' ? 'Você' : persona.curto;
    var h = '<div class="msg-nome">' + esc(nome) + '</div><div class="msg-texto">' + esc(texto) + '</div>';
    if (papel === 'ia') {
      h += '<div class="msg-acoes"><button type="button" class="btn-mini" data-a="ouvir">Ouvir</button></div>';
      if (extra.aviso) h += '<p class="msg-aviso">' + esc(extra.aviso) + '</p>';
      if (extra.fontes && extra.fontes.length) {
        var rot = { doc: 'Documentado', trad: 'Tradição', ctx: 'Contexto' };
        h += '<details class="msg-fontes"><summary>Fontes desta resposta (' + extra.fontes.length + ')</summary><ul>' + extra.fontes.map(function (f) { return '<li><span class="tag tag-' + f.tipo + '">' + (rot[f.tipo] || '') + '</span> <strong>' + esc(f.tema) + '</strong><br><span class="fonte">' + esc(f.fonte) + '</span></li>'; }).join('') + '</ul></details>';
      }
    }
    li.innerHTML = h;
    var b = li.querySelector('[data-a="ouvir"]'); if (b) b.addEventListener('click', function () { falar(texto); });
    elLog.appendChild(li); elLog.scrollTop = elLog.scrollHeight;
    return li;
  }
  function digitando(sim) {
    var d = elLog.querySelector('.msg-digitando');
    if (sim && !d) { d = document.createElement('div'); d.className = 'msg msg-ia msg-digitando'; d.innerHTML = '<div class="msg-nome">' + esc(persona.curto) + '</div><div class="msg-texto"><span class="pontos"><i></i><i></i><i></i></span> pensando…</div>'; elLog.appendChild(d); elLog.scrollTop = elLog.scrollHeight; }
    if (!sim && d) d.remove();
  }

  /* ---------- personagem ---------- */
  function mostrarPersona(p, inicial) {
    persona = p; cfg.persona = p.id; salvarCfg();
    document.querySelectorAll('.persona-aba').forEach(function (b) { var on = b.dataset.p === p.id; b.setAttribute('aria-selected', on); b.classList.toggle('on', on); });
    $('chatNome').textContent = p.nome; $('chatPapel').textContent = p.papel; $('avisoIa').textContent = p.aviso;
    document.querySelector('.palco3d').style.setProperty('--cor', p.cor);
    $('sugestoes').innerHTML = p.sugestoes.map(function (s) { return '<button type="button" class="chip">' + esc(s) + '</button>'; }).join('');
    document.querySelectorAll('.chip').forEach(function (c) { c.addEventListener('click', function () { enviar(c.textContent); }); });
    elLog.innerHTML = '';
    if (historico[p.id].length) historico[p.id].forEach(function (m) { addMsg(m.r === 'user' ? 'user' : 'ia', m.t, { fontes: m.fontes }); });
    else addMsg('ia', p.saudacao);
    V.voz.parar(); $('legenda').textContent = ''; $('palco3d').classList.remove('falando');
    if (avatar) avatar.trocar(p);
    status('');
  }
  document.querySelectorAll('.persona-aba').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.p !== persona.id) mostrarPersona(V.personas[b.dataset.p]); }); });

  /* ---------- envio ---------- */
  function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto || ocupado) return;
    if (Date.now() - ultimoEnvio < 900) return;
    ultimoEnvio = Date.now(); ocupado = true; elEnviar.disabled = true;
    V.voz.parar(); V.voz.pararOuvir();
    addMsg('user', texto); historico[persona.id].push({ r: 'user', t: texto });
    elEntrada.value = ''; autoAltura();
    digitando(true); status('');
    var pid = persona.id;
    V.cerebro.responder(persona, texto, { endpoint: cfg.endpoint, historico: historico[pid].map(function (m) { return { role: m.r === 'user' ? 'user' : 'assistant', content: m.t }; }), estado: estado[pid] })
      .then(function (r) {
        digitando(false);
        if (r.ids && r.ids.length) estado[pid].ultimo = r.ids[0];
        if (persona.id !== pid) return;        // trocou de personagem enquanto esperava
        historico[pid].push({ r: 'ia', t: r.texto, fontes: r.fontes });
        addMsg('ia', r.texto, { fontes: r.fontes, aviso: r.aviso });
        elModo.textContent = r.modo === 'ia' ? 'IA online' : 'Modo local'; elModo.classList.toggle('online', r.modo === 'ia');
        if (cfg.falar) falar(r.texto);
      })
      .catch(function () { digitando(false); addMsg('ia', 'Tive um problema para responder agora. Tente de novo em instantes.'); })
      .then(function () { ocupado = false; elEnviar.disabled = false; elEntrada.focus(); });
  }
  $('form').addEventListener('submit', function (e) { e.preventDefault(); enviar(elEntrada.value); });
  elEntrada.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(elEntrada.value); } });
  function autoAltura() { elEntrada.style.height = 'auto'; elEntrada.style.height = Math.min(140, elEntrada.scrollHeight) + 'px'; }
  elEntrada.addEventListener('input', autoAltura);

  /* ---------- voz ---------- */
  function falar(texto) {
    if (!V.voz.suportaFala()) { status('Seu navegador não tem voz sintetizada. A resposta continua escrita.', true); return; }
    $('legenda').textContent = texto;
    V.voz.falar(texto, {
      persona: persona.voz, rate: cfg.rate, voiceURI: cfg.voiceURI,
      onInicio: function () { $('palco3d').classList.add('falando'); },
      onFim: function () { $('palco3d').classList.remove('falando'); $('legenda').textContent = ''; }
    });
    $('palco3d').classList.add('falando');
  }
  $('pararFala').addEventListener('click', function () { V.voz.parar(); $('palco3d').classList.remove('falando'); $('legenda').textContent = ''; });
  $('falarResp').checked = cfg.falar; $('falarResp').addEventListener('change', function () { cfg.falar = this.checked; salvarCfg(); if (!cfg.falar) $('pararFala').click(); });
  $('vel').value = cfg.rate; $('vel').addEventListener('input', function () { cfg.rate = +this.value; salvarCfg(); });
  function preencherVozes() {
    var sel = $('vozSel'), l = V.voz.vozes(); if (!sel) return;
    sel.innerHTML = l.length ? l.map(function (v) { return '<option value="' + esc(v.voiceURI) + '">' + esc(v.name) + ' (' + esc(v.lang) + ')</option>'; }).join('') : '<option value="">Padrão do navegador</option>';
    if (cfg.voiceURI) sel.value = cfg.voiceURI;
  }
  $('vozSel').addEventListener('change', function () { cfg.voiceURI = this.value; salvarCfg(); });
  preencherVozes(); V.voz.aoCarregarVozes(preencherVozes);
  if (!V.voz.suportaFala()) { $('falarResp').checked = false; $('falarResp').disabled = true; cfg.falar = false; $('semVoz').hidden = false; }

  /* microfone */
  var MSG = { 'not-allowed': 'O navegador bloqueou o microfone. Permita o acesso e tente de novo.', 'service-not-allowed': 'O navegador bloqueou o reconhecimento de voz.', 'no-speech': 'Não ouvi nada. Tente de novo, falando mais perto do microfone.', 'audio-capture': 'Não encontrei um microfone.', network: 'O reconhecimento de voz precisa de conexão com a internet.', indisponivel: 'Seu navegador não reconhece voz. Use o Chrome ou o Edge, ou escreva a pergunta.' };
  function parouEscuta() { escutando = false; elMic.setAttribute('aria-pressed', 'false'); elMic.classList.remove('on'); }
  elMic.addEventListener('click', function () {
    if (escutando) { V.voz.pararOuvir(); return; }
    if (!V.voz.suportaMicrofone()) { status(MSG.indisponivel, true); return; }
    V.voz.parar(); escutando = true; elMic.setAttribute('aria-pressed', 'true'); elMic.classList.add('on'); status('Ouvindo… fale sua pergunta.');
    V.voz.ouvir({
      onParcial: function (t) { elEntrada.value = t; autoAltura(); },
      onErro: function (e) { status(MSG[e] || 'Não consegui usar o microfone agora.', e !== 'no-speech' ? true : false); parouEscuta(); },
      onFim: function (t) { var ok = escutando; parouEscuta(); if (t) { status(''); enviar(t); } else if (ok && !elStatus.classList.contains('erro') && /Ouvindo/.test(elStatus.textContent)) status('Não ouvi nada. Tente de novo.'); }
    });
  });
  if (!V.voz.suportaMicrofone()) { elMic.classList.add('indisponivel'); elMic.title = 'Seu navegador não reconhece voz. Use o Chrome ou o Edge.'; }

  /* ---------- IA online (opcional) ---------- */
  var elEnd = $('endpoint'), elTeste = $('testarIA');
  if (elEnd) {
    elEnd.value = cfg.endpoint || '';
    elTeste.addEventListener('click', function () {
      var url = elEnd.value.trim(), msg = $('iaMsg');
      if (!url) { cfg.endpoint = ''; salvarCfg(); msg.textContent = 'IA online desligada. O agente usa só as biografias, no modo local.'; elModo.textContent = 'Modo local'; elModo.classList.remove('online'); return; }
      if (!/^https:\/\//i.test(url)) { msg.textContent = 'O endereço precisa começar com https://.'; return; }
      msg.textContent = 'Testando…';
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ping: true }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok) throw new Error('resposta inesperada'); cfg.endpoint = url; salvarCfg(); msg.textContent = 'Conectado. As próximas respostas usam a IA online, com as biografias como base.'; })
        .catch(function () { msg.textContent = 'Não consegui conectar a esse endereço. Confira o Worker e a permissão de origem (CORS).'; });
    });
    if (cfg.endpoint) { elModo.textContent = 'IA online (aguardando)'; }
  }

  /* ---------- avatar 3D ---------- */
  function semAvatar(motivo) { $('palco3d').classList.add('sem3d'); $('modeloInfo').textContent = motivo || 'Não foi possível iniciar o modelo 3D neste navegador.'; }
  mostrarPersona(persona, true);
  try {
    import('./avatar3d.js').then(function (m) {
      try {
        avatar = m.criarAvatar($('avatar'), { nivel: V.voz.nivel, persona: persona, reduzirMovimento: reduz, aoCarregarModelo: function (p, info) { $('modeloInfo').textContent = 'Modelo 3D de ' + p.curto + ': ' + info + '.'; } });
        $('modeloInfo').textContent = 'Busto estilizado provisório. Seus modelos 3D entram automaticamente (veja “Modelos 3D” abaixo).';
      } catch (e) { semAvatar('Seu navegador não conseguiu iniciar o WebGL. A conversa continua funcionando.'); }
    }).catch(function () { semAvatar('Não consegui carregar o Three.js (precisa de internet). A conversa continua funcionando.'); });
  } catch (e) { semAvatar(); }

  window.VOZES.app = { enviar: enviar, estado: function () { return { persona: persona.id, historico: historico, cfg: cfg }; } };
})();
