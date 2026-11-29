/* O Milagre de Potunduva · motor da visual novel
   Lê o roteiro (roteiro.js), desenha cenários e retratos (arte.js, ou os arquivos finais de assets/vn/),
   toca o áudio (audio.js) e controla diálogos, escolhas, Caderno do Historiador e telas. */
(function () {
  'use strict';
  var VN = window.VN, R = VN && VN.roteiro, Arte = VN && VN.arte, Som = VN && VN.audio;
  var raiz = document.getElementById('vn');
  if (!raiz || !R || !Arte || !Som) return;

  var SAVE = 'vn-potunduva-save', CFGK = 'vn-potunduva-cfg';
  var NB = { bg01: 'bg01-rio-amanhecer', bg02: 'bg02-rio-fim-de-tarde', bg03: 'bg03-margem-anoitecer', bg04: 'bg04-acampamento-noite', bg05: 'bg05-beira-da-agua', bg06: 'bg06-interior-barraca', bg07: 'bg07-mata-escura', bg08: 'bg08-igreja-sao-paulo', bg09: 'bg09-ventania', bg10: 'bg10-margem-amanhecer', bg11: 'bg11-potunduva-hoje', bg12: 'bg12-margem-hoje', bg13: 'bg13-mapa-moncoes', bg14: 'bg14-pergaminho', cg01: 'cg01-figura-franciscana', cg02: 'cg02-cena-dividida' };
  var SLUG = { tome: 'tome', tomevelho: 'tome-idoso', anselmo: 'anselmo', cipriano: 'cipriano', manoel: 'manoel', apolinario: 'apolinario', frei: 'frei' };
  var SELOS = { doc: 'Documentada', ctx: 'Contexto histórico', trad: 'Tradição', jogo: 'Criado para o jogo' };
  var ICONES = {
    doc: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h8l2 2v10H3z M5 6h6 M5 9h6 M5 12h4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    ctx: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.3 10.3 14 14" stroke="currentColor" stroke-width="1.8"/></svg>',
    trad: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="6" y="7" width="4" height="7" fill="currentColor"/><path d="M8 1.5c1.8 1.7 1.8 3.2 0 4.5-1.8-1.3-1.8-2.8 0-4.5z" fill="currentColor"/></svg>',
    jogo: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 2.5C8 3 5 7 4 13l1 .5c.4-1.7 1-2.8 2-3.6 2.8.2 5-2 6.5-7.4z M2.5 14 6 10.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
  };
  var TOTAL_FICHAS = Object.keys(R.fichas).length;

  var cfg = { fonte: 'm', vel: 'n', contraste: false, movimento: true };
  try { var c0 = JSON.parse(localStorage.getItem(CFGK) || 'null'); if (c0) for (var k0 in c0) cfg[k0] = c0[k0]; } catch (e) {}
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !localStorage.getItem(CFGK)) cfg.movimento = false;

  var E = novoEstado();
  function novoEstado() { return { ci: 0, pi: 0, ins: [], vars: {}, fichas: {}, vistos: {}, expr: {}, palco: {}, cg: null, travado: true, digitando: false, auto: false, log: [], iniciado: false, timer: 0, timerAuto: 0, modal: null, bgId: null, acertos: 0 }; }

  /* ---------- estrutura ---------- */
  raiz.innerHTML =
    '<div class="vn-palco" tabindex="0" aria-label="O Milagre de Potunduva, visual novel">' +
    '<div class="vn-cena"><div class="vn-bg"></div><div class="vn-cg"></div><div class="vn-chars"><div class="vn-slot esq"></div><div class="vn-slot cen"></div><div class="vn-slot dir"></div></div><div class="vn-fx"></div></div>' +
    '<button class="vn-ind" type="button" hidden>✦ Nova ficha</button>' +
    '<div class="vn-barra" hidden><button data-a="auto" type="button" aria-label="Avançar sozinho" aria-pressed="false" title="Avançar sozinho">▶▶</button><button data-a="log" type="button" aria-label="Histórico de diálogos" title="Histórico (L)">☰</button><button data-a="caderno" type="button" aria-label="Caderno do Historiador" title="Caderno (C)">✦ <span class="vn-n">0</span></button><button data-a="som" type="button" aria-label="Som" title="Som (M)">♪</button><button data-a="menu" type="button" aria-label="Menu" title="Menu (Esc)">≡</button></div>' +
    '<div class="vn-caixa" hidden><div class="vn-nome"></div><p class="vn-texto" aria-live="polite"></p><span class="vn-seta" aria-hidden="true">▾</span></div>' +
    '<div class="vn-tela vn-titulo"></div><div class="vn-tela vn-cartela" hidden></div><div class="vn-tela vn-escolha" hidden></div><div class="vn-tela vn-pausa" hidden></div>' +
    '<div class="vn-tela vn-painel" hidden></div><div class="vn-tela vn-balanca" hidden></div><div class="vn-tela vn-fim" hidden></div>' +
    '<div class="vn-tela vn-caderno" hidden></div><div class="vn-tela vn-log" hidden></div><div class="vn-tela vn-menu" hidden></div></div>';
  var $ = function (s) { return raiz.querySelector(s); };
  var palco = $('.vn-palco'), elBg = $('.vn-bg'), elCg = $('.vn-cg'), elChars = $('.vn-chars'), elFx = $('.vn-fx'), elInd = $('.vn-ind'), elBarra = $('.vn-barra');
  var elCaixa = $('.vn-caixa'), elNome = $('.vn-nome'), elTexto = $('.vn-texto'), elSeta = $('.vn-seta');
  var T = { titulo: $('.vn-titulo'), cartela: $('.vn-cartela'), escolha: $('.vn-escolha'), pausa: $('.vn-pausa'), painel: $('.vn-painel'), balanca: $('.vn-balanca'), fim: $('.vn-fim'), caderno: $('.vn-caderno'), log: $('.vn-log'), menu: $('.vn-menu') };
  var MODAIS = ['caderno', 'log', 'menu'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function selo(tipo) { return '<span class="vn-selo vn-selo-' + tipo + '">' + ICONES[tipo] + '<span>' + SELOS[tipo] + '</span></span>'; }
  function aplicarCfg() {
    raiz.dataset.fonte = cfg.fonte; raiz.dataset.contraste = cfg.contraste ? '1' : '0'; raiz.dataset.movimento = cfg.movimento ? '1' : '0';
    try { localStorage.setItem(CFGK, JSON.stringify(cfg)); } catch (e) {}
  }
  function mostrar(nome, sim) { var t = T[nome]; if (t) t.hidden = !sim; }
  function fecharTelas(lista) { (lista || Object.keys(T)).forEach(function (n) { mostrar(n, false); }); }

  /* ---------- arquivos finais, se existirem ---------- */
  var achados = {};
  function achar(base, exts) {
    if (achados[base]) return achados[base];
    achados[base] = new Promise(function (ok) {
      var i = 0;
      (function t() { if (i >= exts.length) return ok(null); var im = new Image(); im.onload = function () { ok(im.src); }; im.onerror = function () { i++; t(); }; im.src = base + '.' + exts[i]; })();
    });
    return achados[base];
  }
  function conteudoImg(prefixo, id, svgHtml, alvo, extsExt) {
    alvo.innerHTML = svgHtml;
    achar('assets/vn/' + prefixo + '/' + (NB[id] || id), extsExt || ['webp', 'jpg', 'png']).then(function (src) { if (src && alvo.isConnected) alvo.innerHTML = '<img src="' + src + '" alt="">'; });
  }

  /* ---------- cenário ---------- */
  function setBg(id, modo) {
    if (E.bgId === id) return; E.bgId = id;
    var n = document.createElement('div'); n.className = 'vn-bgi' + (cfg.movimento ? ' pan' : ''); n.dataset.modo = modo || 'dissolve';
    conteudoImg('bg', id, Arte.cena(id), n);
    elBg.appendChild(n);
    requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('on'); }); });
    var velhas = elBg.querySelectorAll('.vn-bgi');
    setTimeout(function () { for (var i = 0; i < velhas.length - 1; i++) if (velhas[i].parentNode) velhas[i].parentNode.removeChild(velhas[i]); }, modo === 'corte' ? 50 : 1900);
  }
  function setCg(id) {
    E.cg = id; elChars.classList.toggle('oculto', !!id);
    if (!id) { elCg.classList.remove('on'); return; }
    conteudoImg('cg', id, Arte.cena(id), elCg); requestAnimationFrame(function () { elCg.classList.add('on'); });
  }
  function efeito(nome) {
    if (nome === 'flash') { elFx.classList.add('flash'); setTimeout(function () { elFx.classList.remove('flash'); }, 420); }
    if (nome === 'vento') { elFx.classList.add('vento'); setTimeout(function () { elFx.classList.remove('vento'); }, 7000); }
    if (nome === 'tremor' && cfg.movimento) { palco.classList.add('tremor'); setTimeout(function () { palco.classList.remove('tremor'); }, 600); }
  }

  /* ---------- personagens ---------- */
  function retratoEl(pid, expr) {
    var d = document.createElement('div'); d.className = 'vn-ret'; d.dataset.pid = pid; d.dataset.expr = expr;
    desenharRetrato(d, pid, expr); return d;
  }
  function desenharRetrato(d, pid, expr) {
    d.innerHTML = Arte.retrato(pid, expr);
    var base = 'assets/vn/char/p-' + (SLUG[pid] || pid) + '-' + expr;
    achar(base, ['png', 'webp']).then(function (src) { if (src && d.isConnected && d.dataset.expr === expr) d.innerHTML = '<img src="' + src + '" alt="">'; });
  }
  function palcoSet(mapa) {
    E.palco = mapa || {};
    ['esq', 'cen', 'dir'].forEach(function (slot) {
      var el = elChars.querySelector('.vn-slot.' + slot), pid = null;
      for (var k in E.palco) if (E.palco[k] === slot) pid = k;
      var atual = el.querySelector('.vn-ret');
      if (!pid) { if (atual) { atual.classList.remove('on'); (function (a) { setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 450); })(atual); } return; }
      E.vistos[pid] = 1;
      if (atual && atual.dataset.pid === pid) return;
      if (atual && atual.parentNode) atual.parentNode.removeChild(atual);
      var n = retratoEl(pid, E.expr[pid] || 'neutro'); el.appendChild(n);
      requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('on'); }); });
    });
  }
  function setExpr(pid, expr) {
    if (!expr) return; E.expr[pid] = expr; E.vistos[pid] = 1;
    var el = elChars.querySelector('.vn-ret[data-pid="' + pid + '"]');
    if (el && el.dataset.expr !== expr) { el.dataset.expr = expr; desenharRetrato(el, pid, expr); }
  }
  function falante(pid) {
    elChars.querySelectorAll('.vn-slot').forEach(function (s) { s.classList.remove('fala', 'quieto'); });
    if (!pid) return;
    var alvo = elChars.querySelector('.vn-ret[data-pid="' + pid + '"]');
    elChars.querySelectorAll('.vn-slot').forEach(function (s) { var r = s.querySelector('.vn-ret'); if (r) s.classList.add(r === alvo ? 'fala' : 'quieto'); });
  }

  /* ---------- texto ---------- */
  function velocidade() { var m = { l: 22, n: 45, r: 110, i: 0 }; return m[cfg.vel] === undefined ? 45 : m[cfg.vel]; }
  function falar(pid, expr, texto) {
    clearTimeout(E.timerAuto);
    var p = pid && R.personagens[pid];
    if (pid) { setExpr(pid, expr); }
    falante(pid && SLUG[pid] ? pid : null);
    elCaixa.hidden = false; elCaixa.classList.toggle('narrador', !pid);
    elNome.hidden = !pid; if (pid) { elNome.textContent = p ? p.nome : pid; elNome.style.setProperty('--cor', p ? p.cor : '#c6a15b'); }
    E.log.push({ n: pid ? (p ? p.nome : pid) : '', t: texto }); if (E.log.length > 250) E.log.shift();
    elSeta.style.visibility = 'hidden'; E.completo = texto; E.digitando = true;
    var v = velocidade(), t0 = performance.now(); clearInterval(E.timer);
    if (!v) { concluirTexto(); return; }
    elTexto.textContent = '';
    E.timer = setInterval(function () {
      var n = Math.min(texto.length, Math.floor((performance.now() - t0) / 1000 * v));
      elTexto.textContent = texto.slice(0, n);
      if (n >= texto.length) concluirTexto();
    }, 25);
  }
  function concluirTexto() {
    clearInterval(E.timer); elTexto.textContent = E.completo; E.digitando = false; elSeta.style.visibility = 'visible';
    if (E.auto && !E.travado) E.timerAuto = setTimeout(avancar, 1300 + E.completo.length * 32);
  }

  /* ---------- fluxo ---------- */
  function rotulo(nome) {
    var ps = R.cenas[E.ci].passos;
    for (var i = 0; i < ps.length; i++) if (ps[i][0] === '#' && ps[i][1] === nome) return i + 1;
    return ps.length;
  }
  function avancar() {
    if (E.travado || E.modal) return;
    if (E.digitando) { concluirTexto(); return; }
    proximo();
  }
  function dominante() {
    var m = E.vars.oManoel || 0, a = E.vars.oApolinario || 0, g = E.vars.oGrupo || 0;
    return (m > a && m > g) ? 'manoel' : (a > m && a > g) ? 'apolinario' : 'grupo';
  }
  function proximo() {
    var cena = R.cenas[E.ci];
    for (var guarda = 0; guarda < 500; guarda++) {
      var p = E.ins.length ? E.ins.shift() : (E.pi < cena.passos.length ? cena.passos[E.pi++] : null);
      if (!p) { proximaCena(); return; }
      var k = p[0];
      if (k === '#') continue;
      if (k === '>') { E.pi = rotulo(p[1]); continue; }
      if (k === 'palco') { palcoSet(p[1]); continue; }
      if (k === 'inc') { E.vars[p[1]] = (E.vars[p[1]] || 0) + 1; continue; }
      if (k === 'var') { E.vars[p[1]] = p[2]; continue; }
      if (k === 'ficha') { liberar(p[1]); continue; }
      if (k === 'som') { Som.efeito(p[1]); continue; }
      if (k === 'mus') { Som.musica(p[1]); continue; }
      if (k === 'amb') { Som.ambiencia(p[1]); continue; }
      if (k === 'cg') { setCg(p[1]); continue; }
      if (k === 'efeito') { efeito(p[1]); continue; }
      if (k === 'calc') { E.vars.olharDom = dominante(); continue; }
      if (k === '?') { if (String(E.vars[p[1]]) === p[2]) E.ins = p[3].concat(E.ins); continue; }
      if (k === 'n') { falar(null, null, p[1]); return; }
      if (k === 'esc') { abrirEscolha(p[1]); return; }
      if (k === 'pausa') { abrirPausa(p[1]); return; }
      if (k === 'painel') { abrirVersoes(); return; }
      if (k === 'balanca') { abrirBalanca(); return; }
      if (k === 'fim') { abrirFim(); return; }
      falar(k, p[1], p[2]); return;
    }
  }
  function proximaCena() { if (E.ci + 1 < R.cenas.length) iniciarCena(E.ci + 1); else abrirFim(); }

  function salvar() { try { localStorage.setItem(SAVE, JSON.stringify({ ci: E.ci, vars: E.vars, fichas: E.fichas, vistos: E.vistos, acertos: E.acertos })); } catch (e) {} }
  function lerSave() { try { var s = JSON.parse(localStorage.getItem(SAVE) || 'null'); return s && R.cenas[s.ci] ? s : null; } catch (e) { return null; } }

  function iniciarCena(i) {
    E.ci = i; E.pi = 0; E.ins = []; E.travado = true; salvar();
    var cena = R.cenas[i];
    elCaixa.hidden = true; falante(null);
    if (cena.cartela) mostrarCartela(cena); else entrarCena(cena);
  }
  function mostrarCartela(cena) {
    var c = cena.cartela, t = T.cartela, feito = false;
    Som.musica(null); Som.ambiencia(null);
    t.innerHTML = '<div class="vn-cart-corpo"><div class="vn-cart-num">' + esc(c.num) + '</div><h3>' + esc(c.titulo) + '</h3><p>' + esc(c.linha) + '</p></div>';
    mostrar('cartela', true); t.classList.add('on');
    function seguir() { if (feito) return; feito = true; t.onclick = null; t.classList.remove('on'); mostrar('cartela', false); entrarCena(cena); }
    t.onclick = seguir; setTimeout(seguir, cfg.movimento ? 3600 : 2200);
  }
  function entrarCena(cena) {
    setBg(cena.bg, cena.trans || 'dissolve'); setCg(null);
    if ('mus' in cena) Som.musica(cena.mus);
    if ('amb' in cena) Som.ambiencia(cena.amb);
    palcoSet(cena.em || {});
    elBarra.hidden = false; E.travado = false; atualizarContador();
    proximo();
  }

  /* ---------- fichas ---------- */
  function atualizarContador() { var n = Object.keys(E.fichas).length; raiz.querySelectorAll('.vn-n').forEach(function (e) { e.textContent = n; }); }
  var tInd = 0;
  function liberar(idf) {
    if (E.fichas[idf] || !R.fichas[idf]) return;
    E.fichas[idf] = 1; E.ultima = idf; atualizarContador(); salvar();
    elInd.hidden = false; elInd.classList.remove('on'); void elInd.offsetWidth; elInd.classList.add('on');
    clearTimeout(tInd); tInd = setTimeout(function () { elInd.hidden = true; elInd.classList.remove('on'); }, 3200);
  }
  elInd.addEventListener('click', function (e) { e.stopPropagation(); elInd.hidden = true; abrirCaderno('fichas', E.ultima); });

  /* ---------- escolhas e telas ---------- */
  function abrirEscolha(chave) {
    var d = R.escolhas[chave], t = T.escolha; E.travado = true; elCaixa.hidden = true; falante(null);
    t.innerHTML = '<div class="vn-esc-corpo"><p class="vn-esc-p">' + esc(d.p) + '</p>' + d.op.map(function (o, i) { return '<button type="button" class="vn-btn-esc" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd> ' + esc(o.t) + '</button>'; }).join('') + '</div>';
    mostrar('escolha', true);
    var bs = t.querySelectorAll('.vn-btn-esc'); if (bs[0]) bs[0].focus();
    function pick(i) {
      var o = d.op[i]; if (!o) return; Som.efeito('s09'); E.log.push({ n: 'Escolha', t: o.t });
      mostrar('escolha', false); E.pi = rotulo(o.vai); E.travado = false; palco.focus(); proximo();
    }
    bs.forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); pick(+b.dataset.i); }; });
    E.escolhaFn = pick;
  }
  function abrirPausa(d) {
    var t = T.pausa; E.travado = true; elCaixa.hidden = true;
    t.innerHTML = '<div class="vn-pausa-corpo"><h3>' + esc(d.t) + '</h3><p>' + esc(d.x) + '</p><button type="button" class="vn-btn">Continuar</button></div>';
    mostrar('pausa', true); var b = t.querySelector('button'); b.focus();
    b.onclick = function (e) { e.stopPropagation(); Som.efeito('s08'); mostrar('pausa', false); E.travado = false; palco.focus(); proximo(); };
  }
  function abrirVersoes() {
    var t = T.painel; E.travado = true; elCaixa.hidden = true; Som.efeito('s08');
    t.innerHTML = '<div class="vn-painel-corpo"><h3>Contam de várias maneiras</h3><div class="vn-versoes">' + R.versoes.map(function (v) { return '<div class="vn-versao">' + selo('trad') + '<h4>' + esc(v.t) + '</h4><p>' + esc(v.x) + '</p></div>'; }).join('') + '</div><button type="button" class="vn-btn">Continuar</button></div>';
    mostrar('painel', true); var b = t.querySelector('button'); b.focus();
    b.onclick = function (e) { e.stopPropagation(); mostrar('painel', false); E.travado = false; palco.focus(); proximo(); };
  }

  /* Balança do Historiador */
  function abrirBalanca() {
    var t = T.balanca, i = 0; E.travado = true; elCaixa.hidden = true; E.acertos = 0; mostrar('balanca', true);
    function passo() {
      var q = R.balanca[i];
      t.innerHTML = '<div class="vn-bal-corpo"><p class="vn-bal-n">Balança do Historiador · ' + (i + 1) + ' de ' + R.balanca.length + '</p><p class="vn-bal-t">“' + esc(q.t) + '”</p><p class="vn-bal-d">De onde vem essa afirmação?</p><div class="vn-bal-op">' +
        ['doc', 'ctx', 'trad', 'jogo'].map(function (s) { return '<button type="button" class="vn-btn-selo vn-selo-' + s + '" data-s="' + s + '">' + ICONES[s] + '<span>' + SELOS[s] + '</span></button>'; }).join('') + '</div></div>';
      var bs = t.querySelectorAll('.vn-btn-selo'); bs[0].focus();
      bs.forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); resp(b.dataset.s); }; });
    }
    function resp(s) {
      var q = R.balanca[i], ok = s === q.r; if (ok) E.acertos++; Som.efeito('s10');
      t.innerHTML = '<div class="vn-bal-corpo"><p class="vn-bal-n">Balança do Historiador · ' + (i + 1) + ' de ' + R.balanca.length + '</p><p class="vn-bal-t">“' + esc(q.t) + '”</p><p class="vn-bal-res ' + (ok ? 'certo' : 'quase') + '">' + (ok ? 'Isso mesmo.' : 'Quase. O selo certo é “' + SELOS[q.r] + '”.') + '</p><p class="vn-bal-d">' + esc(q.e) + '</p><button type="button" class="vn-btn">' + (i + 1 < R.balanca.length ? 'Próxima' : 'Ver resultado') + '</button></div>';
      var b = t.querySelector('button'); b.focus();
      b.onclick = function (e) { e.stopPropagation(); i++; if (i < R.balanca.length) passo(); else { mostrar('balanca', false); E.travado = false; salvar(); proximo(); } };
    }
    passo();
  }

  /* Tela final */
  function abrirFim() {
    var t = T.fim, guardiao = E.acertos >= 4, n = Object.keys(E.fichas).length; E.travado = true; elCaixa.hidden = true; elBarra.hidden = true; falante(null);
    t.innerHTML = '<div class="vn-fim-corpo"><div class="vn-fim-selo">' + (guardiao ? 'Guardião da Memória' : 'Aprendiz da Memória') + '</div><h3>Fim</h3>' +
      '<p>Você acertou <strong>' + E.acertos + ' de ' + R.balanca.length + '</strong> na Balança do Historiador e abriu <strong>' + n + ' de ' + TOTAL_FICHAS + '</strong> fichas.' + (n < TOTAL_FICHAS ? ' As que faltam estão em outros caminhos da história.' : '') + '</p>' +
      '<div class="vn-fim-col"><div><h4>O que é fictício</h4><p>Tomé, Anselmo e Cipriano, e todas as conversas entre eles, foram criados para o jogo. O que cada personagem sente e diz também.</p></div>' +
      '<div><h4>O que vem da tradição</h4><p>A morte de Manoel Portes, o ataque de Apolinário e a bilocação de Frei Galvão são relatos da tradição religiosa de Potunduva.</p></div></div>' +
      '<h4>Fontes</h4><p class="vn-fim-fontes">Gazeta de São Paulo (Reinaldo Crocco Júnior); Revista de História e Patrimônio (PUC-SP); ACI Prensa; estudos sobre as monções (UnB, Unicamp); livro aberto da USP; Santa Sé e Vatican News; Assembleia Legislativa do Estado de São Paulo; IBGE.</p>' +
      '<p class="vn-fim-convite">Visite Potunduva, converse com os moradores mais velhos e consulte o Museu Municipal de Jaú. A história continua com eles.</p>' +
      '<div class="vn-acoes"><button type="button" class="vn-btn" data-a="de-novo">Jogar de novo</button><button type="button" class="vn-btn vn-btn-claro" data-a="caderno">Abrir o Caderno</button><a class="vn-btn vn-btn-claro" href="#jogos">Voltar aos jogos</a></div></div>';
    mostrar('fim', true); t.querySelector('button').focus(); salvar();
    t.querySelector('[data-a="de-novo"]').onclick = function (e) { e.stopPropagation(); recomecar(); };
    t.querySelector('[data-a="caderno"]').onclick = function (e) { e.stopPropagation(); abrirCaderno('fichas'); };
  }

  /* ---------- Caderno do Historiador ---------- */
  function abrirCaderno(aba, destaque) {
    var t = T.caderno; E.modal = 'caderno'; var filtro = 'todas';
    function render() {
      var abas = [['fichas', 'Fichas'], ['personagens', 'Personagens'], ['versoes', 'Versões'], ['linha', 'Linha do tempo']];
      var h = '<div class="vn-cad"><div class="vn-cad-topo"><h3>Caderno do Historiador</h3><button type="button" class="vn-x" data-a="fechar" aria-label="Fechar o Caderno">×</button></div><div class="vn-abas" role="tablist">' + abas.map(function (a) { return '<button type="button" role="tab" class="vn-aba' + (a[0] === aba ? ' on' : '') + '" data-aba="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><div class="vn-cad-corpo">';
      if (aba === 'fichas') {
        h += '<div class="vn-filtros"><button type="button" class="vn-filtro' + (filtro === 'todas' ? ' on' : '') + '" data-f="todas">Todas ' + Object.keys(E.fichas).length + '/' + TOTAL_FICHAS + '</button>' + Object.keys(SELOS).map(function (s) { return '<button type="button" class="vn-filtro' + (filtro === s ? ' on' : '') + '" data-f="' + s + '">' + ICONES[s] + SELOS[s] + '</button>'; }).join('') + '</div>';
        Object.keys(R.fichas).forEach(function (idf) {
          var f = R.fichas[idf]; if (filtro !== 'todas' && f.tipo !== filtro) return;
          if (E.fichas[idf]) h += '<article class="vn-ficha' + (idf === destaque ? ' destaque' : '') + '" id="vnf-' + idf + '">' + selo(f.tipo) + '<h4>' + esc(f.t) + '</h4><p>' + esc(f.x) + '</p><p class="vn-fonte">Fonte: ' + esc(f.fonte) + '</p></article>';
          else h += '<article class="vn-ficha trancada">' + selo(f.tipo) + '<h4>Ficha ainda não encontrada</h4><p>Siga a história para registrar esta ficha.</p></article>';
        });
      } else if (aba === 'personagens') {
        var nomes = { jogo: 'Criado para o jogo', trad: 'Da tradição', hist: 'Histórico' };
        ['tome', 'anselmo', 'cipriano', 'manoel', 'apolinario', 'frei'].forEach(function (pid) {
          var p = R.personagens[pid];
          if (E.vistos[pid]) h += '<article class="vn-pers"><div class="vn-pers-ret">' + Arte.retrato(pid, 'neutro') + '</div><div><h4>' + esc(p.nome) + '</h4><span class="vn-selo vn-selo-' + (p.selo === 'hist' ? 'doc' : p.selo) + '"><span>' + nomes[p.selo] + '</span></span><p>' + esc(p.desc) + '</p></div></article>';
          else h += '<article class="vn-pers trancada"><div class="vn-pers-ret">?</div><div><h4>Personagem ainda não conhecido</h4></div></article>';
        });
      } else if (aba === 'versoes') {
        if (E.fichas.F15) h += '<p class="vn-cad-intro">Segundo as fontes consultadas, a tradição chegou até nós em versões diferentes.</p>' + R.versoes.map(function (v) { return '<article class="vn-ficha">' + selo('trad') + '<h4>' + esc(v.t) + '</h4><p>' + esc(v.x) + '</p></article>'; }).join('');
        else h += '<article class="vn-ficha trancada"><h4>Ainda não registrado</h4><p>As versões do episódio aparecem depois do capítulo 5.</p></article>';
      } else {
        h += '<ol class="vn-linha">' + R.linha.map(function (l) { var ok = E.fichas[l.req]; return '<li class="' + (ok ? '' : 'trancada') + '"><b>' + (ok ? esc(l.a) : '?') + '</b><span>' + (ok ? esc(l.t) : 'Ainda não descoberto') + '</span>' + (ok ? selo(l.tipo) : '') + '</li>'; }).join('') + '</ol>';
      }
      t.innerHTML = h + '</div></div>';
      t.querySelectorAll('.vn-aba').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); aba = b.dataset.aba; render(); }; });
      t.querySelectorAll('.vn-filtro').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); filtro = b.dataset.f; render(); }; });
      t.querySelector('[data-a="fechar"]').onclick = function (e) { e.stopPropagation(); fecharModal(); };
      var d = t.querySelector('.destaque'); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'center' });
    }
    render(); mostrar('caderno', true); Som.efeito('s08');
    var x = t.querySelector('.vn-x'); if (x) x.focus();
  }
  function abrirLog() {
    var t = T.log; E.modal = 'log';
    t.innerHTML = '<div class="vn-cad"><div class="vn-cad-topo"><h3>Histórico</h3><button type="button" class="vn-x" aria-label="Fechar o histórico">×</button></div><div class="vn-cad-corpo vn-log-corpo">' +
      E.log.map(function (l) { return '<p>' + (l.n ? '<b>' + esc(l.n) + '</b> ' : '') + esc(l.t) + '</p>'; }).join('') + '</div></div>';
    mostrar('log', true); var c = t.querySelector('.vn-log-corpo'); c.scrollTop = c.scrollHeight;
    t.querySelector('.vn-x').onclick = function (e) { e.stopPropagation(); fecharModal(); }; t.querySelector('.vn-x').focus();
  }
  function abrirMenu() {
    var t = T.menu; E.modal = 'menu';
    function opt(nome, chave, vals) { return '<div class="vn-opt"><span>' + nome + '</span><div>' + vals.map(function (v) { return '<button type="button" class="vn-filtro' + (cfg[chave] === v[0] ? ' on' : '') + '" data-c="' + chave + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div></div>'; }
    t.innerHTML = '<div class="vn-cad vn-menu-corpo"><div class="vn-cad-topo"><h3>Menu</h3><button type="button" class="vn-x" aria-label="Fechar o menu">×</button></div><div class="vn-cad-corpo">' +
      opt('Tamanho do texto', 'fonte', [['p', 'P'], ['m', 'M'], ['g', 'G']]) +
      opt('Velocidade do texto', 'vel', [['l', 'Lenta'], ['n', 'Normal'], ['r', 'Rápida'], ['i', 'Instantânea']]) +
      opt('Alto contraste', 'contraste', [[false, 'Desligado'], [true, 'Ligado']]) +
      opt('Movimento', 'movimento', [[true, 'Normal'], [false, 'Reduzido']]) +
      '<div class="vn-opt"><span>Som</span><div><button type="button" class="vn-filtro" data-a="som">' + (Som.ligado() ? 'Ligado' : 'Desligado') + '</button></div></div>' +
      '<div class="vn-opt"><span>Tela</span><div><button type="button" class="vn-filtro" data-a="tela">Tela cheia</button></div></div>' +
      '<div class="vn-acoes"><button type="button" class="vn-btn" data-a="fechar">Voltar ao jogo</button><button type="button" class="vn-btn vn-btn-claro" data-a="titulo">Voltar ao título</button></div></div></div>';
    mostrar('menu', true);
    t.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var v = b.dataset.v; cfg[b.dataset.c] = (v === 'true') ? true : (v === 'false') ? false : v; aplicarCfg(); abrirMenu(); }; });
    t.querySelector('.vn-x').onclick = function (e) { e.stopPropagation(); fecharModal(); };
    t.querySelector('[data-a="fechar"]').onclick = function (e) { e.stopPropagation(); fecharModal(); };
    t.querySelector('[data-a="som"]').onclick = function (e) { e.stopPropagation(); Som.alternar(); abrirMenu(); };
    t.querySelector('[data-a="tela"]').onclick = function (e) { e.stopPropagation(); var el = raiz.querySelector('.vn-palco'); if (el.requestFullscreen) el.requestFullscreen(); };
    t.querySelector('[data-a="titulo"]').onclick = function (e) { e.stopPropagation(); fecharModal(); irTitulo(); };
    t.querySelector('.vn-x').focus();
  }
  function fecharModal() { MODAIS.forEach(function (m) { mostrar(m, false); }); E.modal = null; palco.focus(); }

  /* ---------- título ---------- */
  function irTitulo() {
    Som.parar();
    fecharTelas(); mostrar('titulo', true); elCaixa.hidden = true; elBarra.hidden = true; setCg(null); palcoSet({}); falante(null); setBg('bg01', 'fade'); E.travado = true; E.modal = null;
    var save = lerSave(), t = T.titulo;
    t.innerHTML = '<div class="vn-tit-corpo"><p class="vn-tit-sobre">Plataforma Histór.IA · Jogo 2</p><h2>O Milagre de Potunduva</h2><p class="vn-tit-sub">Uma visual novel sobre fé, memória e história</p>' +
      '<div class="vn-acoes vn-tit-acoes"><button type="button" class="vn-btn" data-a="novo">Começar</button>' + (save && save.ci > 0 ? '<button type="button" class="vn-btn vn-btn-claro" data-a="cont">Continuar</button>' : '') + '<button type="button" class="vn-btn vn-btn-claro" data-a="cad">Caderno</button><button type="button" class="vn-btn vn-btn-claro" data-a="como">Como jogar</button><button type="button" class="vn-btn vn-btn-claro" data-a="som">Som: ' + (Som.ligado() ? 'ligado' : 'desligado') + '</button></div>' +
      '<div class="vn-como" hidden><p>Clique, toque ou use Espaço ou Enter para avançar. As escolhas mudam o que você enxerga, e não o que aconteceu. Cada ficha tem um selo que diz de onde vem a informação: documentada, contexto histórico, tradição ou criada para o jogo. Elas ficam guardadas no Caderno ✦.</p></div>' +
      '<p class="vn-tit-nota">25 a 35 minutos · livre a partir de 12 anos · contém uma cena de violência tratada fora da tela</p></div>';
    t.querySelector('[data-a="novo"]').onclick = function (e) { e.stopPropagation(); Som.ativar(); recomecar(); };
    var c = t.querySelector('[data-a="cont"]'); if (c) c.onclick = function (e) { e.stopPropagation(); Som.ativar(); continuar(save); };
    t.querySelector('[data-a="cad"]').onclick = function (e) { e.stopPropagation(); if (save) { E.fichas = save.fichas || {}; E.vistos = save.vistos || {}; } abrirCaderno('fichas'); };
    t.querySelector('[data-a="como"]').onclick = function (e) { e.stopPropagation(); var b = t.querySelector('.vn-como'); b.hidden = !b.hidden; };
    t.querySelector('[data-a="som"]').onclick = function (e) { e.stopPropagation(); Som.ativar(); Som.alternar(); irTitulo(); };
    t.querySelector('button').focus();
  }
  function recomecar() { E = novoEstado(); E.iniciado = true; fecharTelas(); elInd.hidden = true; try { localStorage.removeItem(SAVE); } catch (e) {} atualizarContador(); palcoSet({}); iniciarCena(0); palco.focus(); }
  function continuar(s) { E = novoEstado(); E.iniciado = true; E.vars = s.vars || {}; E.fichas = s.fichas || {}; E.vistos = s.vistos || {}; E.acertos = s.acertos || 0; fecharTelas(); palcoSet({}); iniciarCena(s.ci); palco.focus(); }

  /* ---------- entradas ---------- */
  palco.addEventListener('click', function (e) { if (e.target.closest('button, a, .vn-tela:not(.vn-cartela)')) return; avancar(); });
  palco.addEventListener('keydown', function (e) {
    var k = e.key;
    if (E.modal) { if (k === 'Escape') { fecharModal(); e.preventDefault(); } return; }
    if (!E.iniciado) return;
    if (!T.escolha.hidden && /^[1-9]$/.test(k)) { if (E.escolhaFn) E.escolhaFn(+k - 1); e.preventDefault(); return; }
    if (e.target.closest && e.target.closest('button, a')) { if (k === ' ') return; }
    if (k === ' ' || k === 'Enter' || k === 'ArrowRight') { if (e.target.tagName === 'BUTTON') return; avancar(); e.preventDefault(); }
    else if (k === 'c' || k === 'C') abrirCaderno('fichas');
    else if (k === 'l' || k === 'L') abrirLog();
    else if (k === 'm' || k === 'M') { Som.alternar(); }
    else if (k === 'Escape') abrirMenu();
  });
  elBarra.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    var a = b.dataset.a;
    if (a === 'auto') { E.auto = !E.auto; b.setAttribute('aria-pressed', E.auto); b.classList.toggle('on', E.auto); if (E.auto && !E.digitando && !E.travado) E.timerAuto = setTimeout(avancar, 600); else clearTimeout(E.timerAuto); }
    if (a === 'log') abrirLog();
    if (a === 'caderno') abrirCaderno('fichas');
    if (a === 'som') { Som.alternar(); }
    if (a === 'menu') abrirMenu();
  });

  aplicarCfg(); atualizarContador(); irTitulo();
  VN.motor = { estado: function () { return E; }, avancar: avancar, irTitulo: irTitulo };
})();
