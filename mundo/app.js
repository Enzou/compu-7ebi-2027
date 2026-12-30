/* APLICACIÓN: progreso, pantallas, misiones, mapa, trajes y carnet. */
/* Se esperan la tipografía (los carteles 3D se dibujan con ella) y las texturas. */
Promise.all([Promise.race([document.fonts ? document.fonts.load('40px Lilita').catch(function () {}) : 0, new Promise(function (r) { setTimeout(r, 2500); })]), window.THREE && !/[?&]sin3d/.test(location.search) ? Isla.carga().catch(function () {}) : 0]).then(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var MI = {}; MISIONES.forEach(function (m) { MI[m.id] = m; }); var ZO = {}; ZONAS.forEach(function (z) { ZO[z.id] = z; });
  var par = new URLSearchParams(location.search);

  /* ── Progreso (solo en este navegador) ── */
  var CL = 'isla-bit-2027', D; try { D = JSON.parse(localStorage.getItem(CL)); } catch (e) {}
  if (!D || !D.perfiles) D = { activo: 'Jugador 1', perfiles: {}, sonido: true };
  var nuevo = function () { return { est: {}, cof: [], traje: 0, notas: {} }; };
  var P = D.perfiles[D.activo] = D.perfiles[D.activo] || nuevo();
  var CU = null, guarda = function () { try { localStorage.setItem(CL, JSON.stringify(D)); } catch (e) {} if (CU) CU.cambio(); };
  var apodo = function () { return D.activo.replace(/^@/, ''); };
  var xp = function () { var s = P.cof.length * 15; for (var k in P.est) if (MI[k]) s += 60 + 20 * P.est[k]; return s; }, PN = 250;
  var nivel = function () { return 1 + Math.floor(xp() / PN); };
  var deZona = function (z) { return MISIONES.filter(function (m) { return m.z === z && !m.mochila; }); }, moch = MISIONES.filter(function (m) { return m.mochila; });
  /* Se carga una isla por vez: Isla.id. Lo de las otras se ve en la pantalla de islas y en el Carnet. */
  var AQ = Isla.id, ZQ = ZO[AQ], MIQ = MISIONES.filter(function (m) { return m.z === AQ; }), cofDe = function (z) { return COFRES.map(function (c, i) { return c[0] === z ? i : -1; }).filter(function (i) { return i > -1; }); }, abiertosDe = function (z) { return cofDe(z).filter(function (i) { return P.cof.indexOf(i) > -1; }).length; };
  var hechas = function (l) { return l.filter(function (m) { return P.est[m.id]; }).length; };

  /* Semana actual del curso, salteando los tres recesos */
  var semana = (function () { var hoy = new Date(), d = new Date(2027, 2, 1), n = 0, rec = ['2-22', '5-28', '8-20']; if (hoy < d) return 0; while (d <= hoy && n < 37) { if (rec.indexOf(d.getMonth() + '-' + d.getDate()) < 0) n++; d.setDate(d.getDate() + 7); } return n; })();
  var sug = function () {
    if (P.sigue && MI[P.sigue] && MI[P.sigue].z === AQ && !P.est[P.sigue]) return MI[P.sigue];
    var num = function (m) { return +m.sem.match(/\d+/g).pop(); }, l = MIQ.filter(function (m) { return !m.mochila && !P.est[m.id]; });
    return l.find(function (m) { return semana && semana < 37 && num(m) >= semana; }) || l[0] || MIQ.find(function (m) { return !P.est[m.id]; }) || null;
  };

  /* ── Sonido ── */
  var ac, tono = function (f, t, d, tipo, v) { if (!D.sonido) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, a); g.gain.setValueAtTime(v || .12, a); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d); } catch (e) {} };
  var son = function (n, v) { ({ traba: function () { tono(150, 0, .07, 'square', .05); tono(110, .12, .07, 'square', .05); tono(190, .24, .12, 'square', .06); }, brillo: function () { var k = Math.max(.004, .035 * (v || 0) * (v || 0)); tono(1320, 0, .5, 'sine', k); tono(1760, .12, .5, 'sine', k); tono(1980, .26, .7, 'sine', k * .8); }, salto: function () { tono(300, 0, .12, 'sine', .07); tono(430, .05, .1, 'sine', .06); }, abre: function () { tono(180, 0, .25, 'triangle', .14); tono(420, .06, .2, 'sine', .08); }, tramp: function () { [260, 390, 580, 870].forEach(function (f, i) { tono(f, i * .05, .16, 'sine', .1); }); }, bocina: function () { tono(330, 0, .22, 'sawtooth', .06); tono(415, 0, .22, 'sawtooth', .05); tono(330, .3, .45, 'sawtooth', .06); tono(415, .3, .45, 'sawtooth', .05); }, aterriza: function () { tono(110, 0, .16, 'sine', .18); }, ok: function () { tono(660, 0, .1); tono(990, .07, .14); }, mal: function () { tono(210, 0, .16, 'square', .045); tono(165, .1, .2, 'square', .045); }, cofre: function () { [523, 659, 784, 1047].forEach(function (f, i) { tono(f, i * .07, .22); }); }, gana: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tono(f, i * .1, .32); }); }, clic: function () { tono(520, 0, .05, 'sine', .05); } }[n] || function () {})(); };

  /* Viento: ruido filtrado mientras se cae o se planea */
  var vie, viento = function (v) { try { if (!vie) { if (!v || !D.sonido) return; tono(1, 0, .01, 'sine', .001); var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .6; vie = ac.createGain(); vie.gain.value = 0; s.connect(f).connect(vie).connect(ac.destination); s.start(); } vie.gain.setTargetAtTime(D.sonido ? v : 0, ac.currentTime, .25); } catch (e) {} };
  var avisar = function (tit, txt, cl) { var a = h('div', { class: 'aviso ' + (cl || '') }, h('b', { txt: tit }), txt ? h('span', { txt: txt }) : null), c = $('#avisos'); c.append(a); while (c.children.length > 3) c.firstChild.remove(); setTimeout(function () { a.remove(); }, 6500); };

  /* ── Mundo ── */
  var toca = matchMedia('(pointer:coarse)').matches, enMundo = false, W = null, volado = false;
  try { W = window.THREE && !par.has('sin3d') ? Isla.crear($('#c'), {
    cerca: function (id) { var b = $('#accion'); b.hidden = !id; if (id && id.indexOf('cofre:') === 0) { b.innerHTML = ''; b.append(h('kbd', { txt: 'E' }), h('span', {}, 'Abrir cofre')); } else if (id) { b.innerHTML = ''; b.append(h('kbd', { txt: 'E' }), h('span', {}, h('small', { txt: P.est[id] ? 'Repetir misión' : 'Jugar misión' }), MI[id].n)); } },
    abrir: function (id) { mision(id); }, sonido: son,
    mouse: function (c) { document.body.classList.toggle('cap', c); if (c && !D.mouse) { D.mouse = 1; guarda(); pista('Mové el mouse para mirar. Esc lo suelta.'); } },
    cofre: function (i, rar, nom) { var c = COFRES[i]; if (P.cof.indexOf(i) < 0) { var n = nivel(); P.cof.push(i); guarda(); botin(c, rar, nom); pinta(); subio(n); } },
    vuelo: function (e) { document.body.dataset.v = e; viento(e === 'cae' ? .16 : e === 'vuela' ? .06 : e === 'bus' ? .03 : 0); $('#bSalto').textContent = e === 'cae' ? 'Abrir' : 'Saltar'; $('#tirarse').hidden = e !== 'bus'; if (e === 'cae') pista(toca ? 'Guiate con la palanca. Tocá Abrir para el planeador.' : 'Guiate con W A S D. Shift acelera y Espacio abre el planeador.'); if (e === 'vuela') pista(''); },
    item: function (n, t) { var b = $('#obj' + n); b.classList.remove('uso'); void b.offsetWidth; b.classList.add('uso'); $('#obj2').setAttribute('aria-pressed', t); },
    habla: function (n, d) { pista(n + ': ' + d); son('ok'); },
    radar: function (d) { pista(d == null ? 'Ya abriste todos los cofres de esta isla.' : 'Cofre más cercano: ' + d + ' m. Seguí el rayo celeste.'); },
    aterrizo: function () { pista('Buscá el rayo amarillo: ahí está tu misión.'); }
  }) : null; } catch (e) { console.error(e); W = null; }
  if (!W) document.body.classList.add('sin3d');
  function botin(c, rar, nom) { var b = $('#botin'); b.innerHTML = ''; b.className = ['comun', 'raro', 'epico', 'legendario'][rar || 0]; b.append(h('p', { class: 'rar', txt: 'Cofre ' + (nom || 'Común').toLowerCase() }), h('h2', { txt: c[1] }), h('p', { txt: c[2] }), h('p', { class: 'xpm', txt: '+15 XP. Quedó en tu glosario.' })); b.hidden = false; clearTimeout(botin.t); botin.t = setTimeout(function () { b.hidden = true; }, 9000); }
  $('#botin').onclick = function () { this.hidden = true; };
  var ajusta = function () { if (W) W.mouse(D.sens || 1, D.inv); }; ajusta();
  var pista = function (t) { var p = $('#pista'); p.textContent = t; clearTimeout(pista.t); pista.t = setTimeout(function () { p.textContent = ''; }, 7000); };

  function pinta() {
    var n = nivel(), s = sug();
    $$('.hexa').forEach(function (e) { e.textContent = n; }); $$('.apodo').forEach(function (e) { e.textContent = apodo(); }); $$('.xp u').forEach(function (e) { e.style.width = (xp() % PN) / PN * 100 + '%'; });
    var ab = abierta(AQ), nc = abiertosDe(AQ), tc = cofDe(AQ).length; $('.tempo p').textContent = ZQ.mod; $('.tempo h1').textContent = ZQ.n; $('.bajada').textContent = ab ? ZQ.txt : 'Esta isla se abre con la clave que te da tu docente.';
    $('.cuenta').textContent = hechas(MIQ) + ' de ' + MIQ.length + ' misiones · ' + nc + ' de ' + tc + ' cofres';
    var bj = $('#jugar'); if (!bj.disabled) bj.textContent = !ab ? 'Poner la clave' : W ? '¡A la isla!' : 'Ver misiones';
    var g = $('#suger'); g.innerHTML = ''; var otra = function (x) { return h('button', { type: 'button', class: 'btn sec', txt: x, on: { click: function () { conCuenta(function () { islas(); }); } } }); };
    if (!ab) g.append(h('p', { class: 'et', txt: 'Isla cerrada' }), h('h2', { txt: 'Falta la clave' }), h('p', { txt: 'Pedísela a tu docente o elegí otra isla que ya tengas abierta.' }), otra('Ver las islas'));
    else if (s) g.append(h('p', { class: 'et', txt: semana && semana < 37 && !P.sigue ? 'Misión de esta semana' : 'Tu próxima misión' }), h('h2', { txt: s.n }), h('p', { txt: s.t }), s.mochila ? h('p', { class: 'dz', style: '--z:#ffb35c', txt: 'Campamento Mochila' }) : '', h('button', { type: 'button', class: 'btn sec', txt: 'Jugar solo esta misión', on: { click: function () { conCuenta(function () { mision(s.id); }); } } }), otra('Cambiar de isla'));
    else g.append(h('h2', { txt: '¡Isla despejada!' }), h('p', { txt: 'Completaste todas las misiones de ' + ZQ.n + '. Podés repetirlas para sumar estrellas.' }), otra('Elegir otra isla'));
    var q = $('#sigue'); q.innerHTML = ''; if (s) q.append(h('small', { txt: s.mochila ? 'Campamento Mochila' : ZO[s.z].n }), h('b', { txt: s.n }), h('span', { id: 'dist' })); q.hidden = !s;
    var tz = ZONAS.filter(function (z) { var l = deZona(z.id); return hechas(l) === l.length; }).length, no = deZona(AQ), nh = hechas(no);
    $('#cT').textContent = tz + '/' + ZONAS.length; $('#cM').textContent = hechas(MIQ) + '/' + MIQ.length; $('#cC').textContent = nc + '/' + tc; $('#esc-n').textContent = nh + ' / ' + no.length; $('#esc-b').style.width = nh / no.length * 100 + '%'; $('#xp-n').textContent = xp() % PN + ' / ' + PN;
    if (W) W.estado(function (id) { return P.est[id]; }, function (i) { return P.cof.indexOf(i) > -1; }, s && s.id);
  }
  var subio = function (antes, aca) { var n = nivel(), aviso = aca || avisar; if (n > antes) { son('gana'); aviso('¡Nivel ' + n + '!', '', 'nivel-a'); TRAJES.forEach(function (t) { if (t.niv > antes && t.niv <= n) aviso('Traje nuevo: ' + t.n, 'Ponételo en Trajes.', t.r); }); } };

  /* ── Paneles ── */
  var velo = $('#velo'), panel = $('#panel'), foco, alCerrar;
  function abre(cl, nodos, fin) { if (velo.hidden) foco = document.activeElement; panel.className = cl; panel.innerHTML = ''; panel.append.apply(panel, nodos.filter(Boolean)); velo.hidden = false; alCerrar = fin; panel.scrollTop = 0; if (W) W.permite(false); var f = $('#ptit', panel); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } }
  function cierra() { if (velo.hidden) return; if (window.speechSynthesis) speechSynthesis.cancel(); velo.hidden = true; panel.innerHTML = ''; if (W) { W.permite(true); if (enMundo) W.captura(); } var f = alCerrar; alCerrar = null; if (f) f(); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); if (enMundo && document.activeElement) document.activeElement.blur(); }
  var X = function () { return h('button', { type: 'button', class: 'cerrar', 'aria-label': 'Cerrar', txt: '×', on: { click: cierra } }); };
  velo.addEventListener('pointerdown', function (e) { if (e.target === velo && !/mision/.test(panel.className)) cierra(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return cierra();
    if (e.key === 'Tab' && !velo.hidden) { var l = $$('button,a[href],input,select,textarea', panel).filter(function (x) { return !x.disabled && x.offsetParent; }); if (l.length) { if (e.shiftKey && (document.activeElement === l[0] || !panel.contains(document.activeElement))) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } } }
    if (enMundo && velo.hidden && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'm') mapa();
  });

  /* ── Misión ── */
  var leer = function (t) { if (!window.speechSynthesis) return; if (speechSynthesis.speaking) return speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices(); u.lang = 'es-UY'; u.voice = v.find(function (x) { return /es[-_](UY|AR)/.test(x.lang); }) || v.find(function (x) { return /^es/.test(x.lang); }) || null; u.rate = .95; speechSynthesis.speak(u); };
  function mision(id) {
    var m = MI[id], z = ZO[m.z], k = -1, err = 0, cuerpo = h('div', { class: 'cuerpo' }), pie = h('div', { class: 'pie', 'aria-live': 'polite' }), pasos = h('div', { class: 'pasos', 'aria-hidden': 'true' }, m.retos.map(function () { return h('i'); }));
    abre('mision', [h('header', { style: '--z:' + z.col }, h('div', {}, h('p', { txt: (m.mochila ? 'Campamento Mochila' : z.n) + (m.mochila ? '' : ' · Semana ' + m.sem) }), h('h2', { id: 'ptit', txt: m.n })), pasos, X()), cuerpo, pie]);
    var texto = '';
    function intro() {
      texto = m.t + '. ' + m.idea;
      cuerpo.append(h('div', { class: 'brief' }, h('p', { class: 'tema', txt: m.t }), h('p', { class: 'idea', txt: m.idea }),
        h('p', { class: 'nota', txt: m.retos.length + (m.retos.length === 1 ? ' desafío.' : ' desafíos.') + ' Podés equivocarte y volver a probar.' }),
        h('div', { class: 'fila-b' }, h('button', { type: 'button', class: 'btn', txt: 'Empezar', on: { click: sigue } }), h('button', { type: 'button', class: 'btn sec', txt: 'Escuchar', on: { click: function () { leer(texto); } } }), enlaces())));
    }
    function enlaces() { return h('span', { class: 'enl' }, h('a', { href: SITIO + (m.pag || 'teoria.html#' + m.teo), target: '_blank', rel: 'noopener', txt: m.pag ? 'Paso a paso ↗' : 'Leer más ↗' }), (m.mas || []).map(function (e) { return h('a', { href: /^http/.test(e[1]) ? e[1] : SITIO + e[1], target: '_blank', rel: 'noopener', txt: e[0] + ' ↗' }); })); }
    function sigue() {
      if (window.speechSynthesis) speechSynthesis.cancel(); k++; cuerpo.innerHTML = ''; pie.innerHTML = ''; pie.className = 'pie'; panel.scrollTop = 0; cuerpo.scrollTop = 0; son('clic');
      $$('i', pasos).forEach(function (i, j) { i.className = j < k ? 'h' : j === k ? 'a' : ''; });
      if (k >= m.retos.length) return fin();
      var d = m.retos[k], c = h('div', { class: 'reto r-' + d.t }), q = h('h3', { txt: d.q, tabindex: -1 }), hecho = false; texto = d.q + '. ' + (d.o ? d.o.map(function (o) { return o[0].length > 1 ? o[0] : o; }).join('. ') : '');
      cuerpo.append(h('div', { class: 'cab' }, q, h('button', { type: 'button', class: 'oir', 'aria-label': 'Escuchar la consigna', title: 'Escuchar', html: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9zM15 8.5a4.5 4.5 0 0 1 0 7M17.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill-rule="evenodd"/></svg>', on: { click: function () { leer(texto); } } })), c);
      var di = function (cl, t) { pie.className = 'pie ' + cl; pie.innerHTML = ''; pie.append(h('p', { txt: t })); };
      RETOS[d.t](c, d, { error: function (t) { err++; son('mal'); di('mal-p', t); }, ok: function (t) { son('ok'); di('', t); },
        listo: function (t) { if (hecho) return; hecho = true; son('ok'); di('bien-p', t || '¡Bien!'); var b = h('button', { type: 'button', class: 'btn', txt: k === m.retos.length - 1 ? 'Terminar misión' : 'Siguiente', on: { click: sigue } }); pie.append(b); b.focus({ preventScroll: true }); },
        notas: function () { return P.notas[id] || {}; }, guardar: function (o) { P.notas[id] = o; guarda(); } });
      q.focus({ preventScroll: true });
    }
    function fin() {
      var est = err <= 1 ? 3 : err <= 4 ? 2 : 1, antes = P.est[id] || 0, nv = nivel(), x0 = xp(); P.est[id] = Math.max(antes, est); P.reg = P.reg || {}; var rg = P.reg[id], hoy = new Date(); P.reg[id] = rg ? [rg[0] + 1, Math.min(rg[1], err), rg[2]] : [1, err, hoy.getFullYear() + '-' + ('0' + (hoy.getMonth() + 1)).slice(-2) + '-' + ('0' + hoy.getDate()).slice(-2)]; if (P.sigue === id) delete P.sigue; guarda();
      var gan = xp() - x0, zl = deZona(m.z), limpia = !antes && !m.mochila && hechas(zl) === zl.length, s = sug();
      son('gana'); pinta(); if (W) { W.festeja(); W.baila(); }
      panel.classList.add('gano'); var premios = h('div', { class: 'premios' }); subio(nv, function (a, b, c) { premios.append(h('p', { class: c }, h('b', { txt: a }), b ? h('span', { txt: b }) : null)); });
      cuerpo.append(h('div', { class: 'victoria' }, h('p', { class: 'gran', txt: limpia ? '¡Zona despejada!' : '¡Misión cumplida!' }), h('p', { class: 'estrellas', role: 'img', 'aria-label': est + ' de 3 estrellas' }, [1, 2, 3].map(function (i) { return h('i', { class: i <= est ? 'on' : '', txt: '★' }); })),
        h('p', { class: 'mas', txt: gan ? '+' + gan + ' XP' : 'Ya tenías esta misión con ' + antes + (antes === 1 ? ' estrella' : ' estrellas') }),
        h('p', { txt: limpia ? 'La tormenta se fue de ' + z.n + '. ¡Isla completa!' : est < 3 ? 'Repetila con menos errores para ganar 3 estrellas.' : 'La resolviste casi sin errores.' }),
        premios, h('div', { class: 'fila-b' }, h('button', { type: 'button', class: 'btn', txt: enMundo ? 'Seguir explorando' : 'Listo', on: { click: cierra } }), s ? h('button', { type: 'button', class: 'btn sec', txt: 'Siguiente: ' + s.n, on: { click: function () { cierra(); mision(s.id); } } }) : h('button', { type: 'button', class: 'btn sec', txt: 'Elegir otra isla', on: { click: function () { cierra(); islas(); } } }), h('button', { type: 'button', class: 'btn sec', txt: 'Repetir', on: { click: function () { cierra(); mision(id); } } }))));
      alCerrar = function () { if (id === 'm7d' && enMundo && W && !antes) { W.despega(); pista('¡Despegó tu proyecto!'); } };
      $('.btn', cuerpo).focus({ preventScroll: true });
    }
    intro();
  }

  /* ── Mapa y lista de misiones ── */
  var cache; function mapaCv() { if (!cache) { cache = document.createElement('canvas'); cache.width = cache.height = 440; Isla.pintaMapa(cache); } return cache; }
  /* Capa del mapa: cuadrícula A1–H8, tormenta sobre las zonas pendientes, círculo de la próxima misión y ruta del ómnibus */
  function capa(s) {
    var n = 'http://www.w3.org/2000/svg', g = document.createElementNS(n, 'svg'), t = '', i; g.setAttribute('viewBox', '0 0 100 100'); g.setAttribute('aria-hidden', 'true');
    for (i = 1; i < 8; i++) t += '<path class="cu" d="M' + i * 12.5 + ' 0V100M0 ' + i * 12.5 + 'H100"/>'; for (i = 0; i < 8; i++) t += '<text x="' + (i * 12.5 + 6.2) + '" y="3.4">' + 'ABCDEFGH'[i] + '</text><text x="1.6" y="' + (i * 12.5 + 7) + '">' + (i + 1) + '</text>';
    [ZQ].forEach(function (z) { var l = deZona(z.id), q = Isla.pct(Isla.LUG[z.id].x, Isla.LUG[z.id].z), f = 1 - hechas(l) / l.length; if (f) t += '<circle class="to" cx="' + q[0] + '" cy="' + q[1] + '" r="15.5" style="opacity:' + (.25 + .4 * f) + '"/>'; });
    if (s) { var p = Isla.pct(Isla.PUN[s.id].x, Isla.PUN[s.id].z); t += '<circle class="ci" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'; }
    var r = enMundo && W && W.ruta(); if (r) { var a = Isla.pct(-Math.sin(r.a) * r.l, -Math.cos(r.a) * r.l), b = Isla.pct(Math.sin(r.a) * r.l, Math.cos(r.a) * r.l); t += '<line class="ru" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }
    g.innerHTML = t; return g;
  }
  function mapa(zid) {
    var s = sug(), cv = h('canvas', { width: 440, height: 440, 'aria-hidden': 'true' }); cv.getContext('2d').drawImage(mapaCv(), 0, 0);
    var caja = h('div', { class: 'isla' }, cv, capa(s)), lista = h('div', { class: 'lista' });
    var L = [ZQ].concat(AQ === 'intro' ? [{ id: 'moch', n: 'Campamento Mochila', mod: 'Mochila de recursos digitales', col: '#ffb35c', txt: 'Herramientas para todo el año, con los simuladores de la web.' }] : []);
    L.forEach(function (z) {
      var p = z.id === 'moch' ? Isla.camp : Isla.LUG[z.id], q = Isla.pct(p.x, p.z), l = z.id === 'moch' ? moch : deZona(z.id), n = hechas(l);
      var b = h('button', { type: 'button', class: 'pin' + (n === l.length ? ' ok' : '') + (z.id === 'moch' ? ' chico' : ''), 'data-z': z.id, style: 'left:' + q[0] + '%;top:' + q[1] + '%;--z:' + z.col, on: { click: function () { ver(z.id); } } }, h('b', { txt: z.id === 'moch' ? 'Mochila' : z.n }), h('span', { txt: n + '/' + l.length })); caja.append(b);
    });
    if (W && enMundo) { var q = Isla.pct(W.jugador.x, W.jugador.z); caja.append(h('i', { class: 'yo', style: 'left:' + q[0] + '%;top:' + q[1] + '%' })); }
    function ver(id) {
      var z = L.find(function (x) { return x.id === id; }), l = id === 'moch' ? moch : deZona(id); $$('.pin', caja).forEach(function (b) { b.classList.toggle('sel', b.dataset.z === id); }); lista.innerHTML = '';
      lista.append.apply(lista, [h('div', { class: 'zt', style: '--z:' + z.col }, h('p', { txt: z.mod }), h('h3', { txt: z.n }), h('p', { txt: z.txt })), W ? h('button', { type: 'button', class: 'btn', txt: 'Volar hasta acá', on: { click: function () { var p = id === 'moch' ? Isla.camp : Isla.LUG[id]; var prim = l.find(function (m) { return !P.est[m.id]; }); if (prim) { P.sigue = prim.id; guarda(); } cierra(); entra(p.x, p.z); } } }) : null,
        h('ul', {}, l.map(function (m) { var e = P.est[m.id]; return h('li', { class: e ? 'ok' : '' }, h('button', { type: 'button', on: { click: function () { cierra(); mision(m.id); } } }, h('b', { txt: m.n }), h('span', { txt: m.t }), h('small', { txt: e ? '★'.repeat(e) + '☆'.repeat(3 - e) : m.mochila ? 'Todo el año' : 'Semana ' + m.sem }))); }))].filter(Boolean));
      lista.scrollTop = 0;
    }
    abre('mapa', [h('header', {}, h('h2', { id: 'ptit', txt: 'Mapa de ' + ZQ.n }), h('button', { type: 'button', class: 'btn sec', txt: 'Cambiar de isla', on: { click: function () { islas(); } } }), X()), h('div', { class: 'mapa-g' }, caja, lista)]); ver(L.some(function (z) { return z.id === zid; }) ? zid : s && s.mochila ? 'moch' : AQ);
  }

  /* ── Trajes ── */
  function trajes() {
    var n = nivel(), g = h('div', { class: 'trajes' }); TRAJES.map(function (t, i) { return i; }).sort(function (a, b) { return TRAJES[a].niv - TRAJES[b].niv || a - b; }).forEach(function (i) { var t = TRAJES[i];
      var ok = n >= t.niv; g.append(h('button', { type: 'button', class: 'traje ' + t.r + (P.traje === i ? ' sel' : ''), disabled: !ok, 'aria-pressed': P.traje === i, on: { click: function () { P.traje = i; guarda(); son('ok'); if (W) { W.traje(i); W.baila(); } trajes(); } } }, h('img', { class: 'mu', src: 'trajes/' + i + '.webp', alt: '', width: 300, height: 380 }), h('b', { txt: t.n }), h('span', { txt: ok ? (P.traje === i ? 'Puesto' : 'Tocá para usarlo') : 'Se abre en el nivel ' + t.niv })));
    });
    abre('trajes-p', [h('header', {}, h('h2', { id: 'ptit', txt: 'Trajes' }), X()), h('p', { class: 'nota', txt: 'Estás en el nivel ' + n + '. Cada misión y cada cofre dan XP.' }), g]);
  }

  /* ── Código de progreso: 46 misiones × 2 bits + 64 cofres + traje + control ── */
  var AB = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  function codigo() { var b = 0n; MISIONES.forEach(function (m) { b = b * 4n + BigInt(P.est[m.id] || 0); }); COFRES.forEach(function (c, i) { b = b * 2n + (P.cof.indexOf(i) > -1 ? 1n : 0n); }); b = b * 16n + BigInt(P.traje); b = b * 1021n + (b % 1021n); var s = ''; for (var i = 0; i < 40; i++) { s = AB[Number(b % 32n)] + s; b /= 32n; } return s.match(/.{4}/g).join('-'); }
  function carga(t) { t = t.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); var nc = t.length === 28 ? 32 : 64; var nt = t.length === 40 ? 16n : 8n; if (t.length !== 28 && t.length !== 36 && t.length !== 40) return false; var b = 0n; /* 28 letras: cuando había 32 cofres. 36: cuando había 8 trajes */ for (var i = 0; i < t.length; i++) { var k = AB.indexOf(t[i]); if (k < 0) return false; b = b * 32n + BigInt(k); } var c = b % 1021n; b /= 1021n; if (b % 1021n !== c) return false; P.traje = Number(b % nt); if (!TRAJES[P.traje]) P.traje = 0; b /= nt; P.cof = []; for (i = nc - 1; i >= 0; i--) { if (b % 2n) P.cof.push(i); b /= 2n; } P.est = {}; for (i = MISIONES.length - 1; i >= 0; i--) { var e = Number(b % 4n); if (e) P.est[MISIONES[i].id] = e; b /= 4n; } guarda(); return b === 0n; }
  window._cod = { ver: codigo, carga: carga };

  /* ── Carnet ── */
  function carnet() { var conCta = D.activo[0] === '@';
    var ap = h('input', { id: 'apodo', maxlength: 18, value: D.activo, autocomplete: 'off' }), cod = h('input', { id: 'codin', placeholder: 'Pegá acá un código', autocomplete: 'off', spellcheck: 'false' }), cg = codigo();
    var otros = Object.keys(D.perfiles).filter(function (n) { return n[0] !== '@'; }), sel = h('select', { id: 'perfil', on: { change: function () { D.activo = this.value; P = D.perfiles[D.activo]; guarda(); if (W) W.traje(P.traje); pinta(); carnet(); } } }, otros.map(function (n) { return h('option', { value: n, txt: n, selected: n === D.activo }); }));
    var notas = []; MISIONES.forEach(function (m) { var n = P.notas[m.id]; if (n) for (var k in n) notas.push(h('div', {}, h('dt', { txt: k }), h('dd', { txt: n[k] }))); });
    abre('carnet', [h('header', {}, h('h2', { id: 'ptit', txt: 'Carnet de ' + apodo() }), X()),
      h('div', { class: 'cifras' }, h('p', {}, h('b', { txt: nivel() }), 'nivel'), h('p', {}, h('b', { txt: hechas(MISIONES) + '/' + MISIONES.length }), 'misiones'), h('p', {}, h('b', { txt: Object.keys(P.est).reduce(function (s, k) { return s + P.est[k]; }, 0) }), 'estrellas'), h('p', {}, h('b', { txt: P.cof.length + '/' + COFRES.length }), 'cofres')),
      h('div', { class: 'zonas' }, ZONAS.map(function (z) { var l = deZona(z.id), n = hechas(l); return h('div', { style: '--z:' + z.col }, h('span', { txt: z.n }), h('i', {}, h('u', { style: 'width:' + n / l.length * 100 + '%' })), h('b', { txt: n + '/' + l.length })); })),
      notas.length ? h('section', { class: 'misnotas' }, h('h3', { txt: 'Lo que escribí' }), h('dl', {}, notas)) : null,
      P.cof.length ? h('section', { class: 'glos' }, h('h3', { txt: 'Mi glosario' }), h('dl', {}, P.cof.slice().sort(function (a, b) { return a - b; }).map(function (i) { return h('div', {}, h('dt', { txt: COFRES[i][1] }), h('dd', { txt: COFRES[i][2] })); }))) : null,
      h('section', { class: 'noimp' }, h('h3', { txt: conCta ? 'Guardar tu carnet' : 'Seguir en otra computadora' }), conCta ? h('p', { txt: 'En otra computadora entrá con el mismo código y PIN: tu avance ya está ahí.' }) : h('p', { txt: 'Copiá este código y cargalo en el otro equipo. Guarda misiones, estrellas, cofres y traje. Lo que escribiste no viaja en el código.' }), conCta ? null : h('p', { class: 'cod', txt: cg }),
        h('div', { class: 'fila-b' }, conCta ? null : h('button', { type: 'button', class: 'btn', txt: 'Copiar código', on: { click: function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText(cg) : Promise.reject()).then(function () { b.textContent = 'Copiado'; }, function () { getSelection().selectAllChildren($('.cod', panel)); b.textContent = 'Seleccionado: usá Ctrl + C'; }); } } }), h('button', { type: 'button', class: 'btn sec', txt: 'Imprimir o guardar PDF', on: { click: function () { print(); } } })),
        conCta ? null : h('form', { class: 'fila-b', on: { submit: function (e) { e.preventDefault(); var previo = JSON.stringify([P.est, P.cof, P.traje]); if (carga(cod.value)) { if (W) W.traje(P.traje); pinta(); carnet(); $('#cerr').textContent = 'Progreso cargado.'; $('#cerr').className = 'bien-t'; } else { var a = JSON.parse(previo); P.est = a[0]; P.cof = a[1]; P.traje = a[2]; guarda(); $('#cerr').textContent = 'Ese código no es válido. Revisá que esté completo.'; } } } }, h('label', { for: 'codin', txt: 'Cargar un código' }), cod, h('button', { class: 'btn sec', txt: 'Cargar' })), h('p', { id: 'cerr', role: 'alert' })),
      CU && CU.quien() ? h('section', { class: 'noimp' }, h('h3', { txt: 'Tu cuenta' }), h('p', { txt: 'Entraste con el código ' + CU.quien() + '. Tu avance se guarda solo y lo ve tu docente. Lo que escribiste queda en este equipo.' }), h('p', { class: 'cta-e', txt: CU.estado() }), h('div', { class: 'fila-b' }, h('button', { type: 'button', class: 'btn sec', txt: 'Cerrar sesión', on: { click: salir } }))) :
      h('section', { class: 'noimp' }, h('h3', { txt: 'Quién juega' }), h('p', { txt: 'Usá un apodo, no tu nombre completo. Si comparten el equipo, cada persona crea su perfil.' }),
        h('form', { class: 'fila-b', on: { submit: function (e) { e.preventDefault(); var n = ap.value.trim().replace(/^@+/, ''); if (!n || n === D.activo) return; if (D.perfiles[n]) { $('#aerr').textContent = 'Ya hay un perfil con ese apodo.'; return; } D.perfiles[n] = P; delete D.perfiles[D.activo]; D.activo = n; guarda(); pinta(); carnet(); } } }, h('label', { for: 'apodo', txt: 'Apodo' }), ap, h('button', { class: 'btn sec', txt: 'Cambiar' })), h('p', { id: 'aerr', role: 'alert' }),
        h('div', { class: 'fila-b' }, otros.length > 1 ? [h('label', { for: 'perfil', txt: 'Cambiar de perfil' }), sel] : null, h('button', { type: 'button', class: 'btn sec', txt: 'Crear otro perfil', on: { click: function () { var i = 1; while (D.perfiles['Jugador ' + i]) i++; D.activo = 'Jugador ' + i; P = D.perfiles[D.activo] = nuevo(); guarda(); if (W) W.traje(0); pinta(); carnet(); } } }))) ]);
  }

  function ayuda() {
    var f = function (a, b) { return h('div', {}, h('dt', { txt: a }), h('dd', { txt: b })); };
    abre('ayuda', [h('header', {}, h('h2', { id: 'ptit', txt: 'Cómo se juega' }), X()),
      h('p', { txt: 'Cada isla trabaja una unidad y se abre con la clave que da tu docente. El ómnibus volador la cruza: tirate donde quieras, caminá hasta un rombo amarillo y resolvé la misión. Cuando completás todas, la tormenta se va.' }),
      h('dl', { class: 'teclas' }, f('W A S D o flechas', 'Caminar'), f('Shift', 'Correr'), f('Espacio', 'Tirarse del ómnibus, abrir el planeador y saltar'), f('1', 'Trampolín: te lanza al aire y volvés a planear'), f('2', 'Patineta voladora para ir más rápido'), f('3', 'Radar: marca el cofre más cercano'), f('Mouse', 'Mirar alrededor. Hacé clic en la isla para usarlo y Esc para soltarlo'), f('E o clic', 'Jugar la misión o abrir el cofre que tenés al lado'), f('Rueda', 'Acercar o alejar la cámara'), f('M', 'Abrir el mapa o cambiar de isla'), f('4 o B', 'Bailar'), f('En el celular', 'Palanca a la izquierda, saltar a la derecha y arrastrar para mirar')),
      h('h3', { txt: 'Estrellas y cofres' }), h('p', { txt: 'Con 1 error o ninguno ganás 3 estrellas. Los cofres brillan y suenan cuando te acercás. Cada uno esconde una palabra del glosario.' }),
      W ? h('div', { class: 'fila-b' }, h('label', { for: 'cal', txt: 'Calidad gráfica' }), h('select', { id: 'cal', on: { change: function () { W.calidad(+this.value); } } }, [[2, 'Alta'], [1, 'Media'], [0, 'Baja, para equipos lentos']].map(function (o) { return h('option', { value: o[0], txt: o[1], selected: W.calidad() === o[0] }); }))) : null,
      W ? h('div', { class: 'fila-b' }, h('label', { for: 'sens', txt: 'Sensibilidad del mouse' }), h('input', { id: 'sens', type: 'range', min: '0.3', max: '2.5', step: '0.1', value: D.sens || 1, on: { input: function () { D.sens = +this.value; guarda(); ajusta(); } } }), h('label', { class: 'inv' }, h('input', { type: 'checkbox', checked: !!D.inv, on: { change: function () { D.inv = this.checked; guarda(); ajusta(); } } }), 'Invertir arriba y abajo')) : null,
      h('p', { class: 'nota', txt: 'También se puede jugar sin la isla 3D: abrí Misiones y elegí del mapa.' }), h('p', { class: 'nota', txt: CU && CU.quien() ? 'Tu docente ve tus misiones, estrellas, errores, cofres y fechas. Lo que escribís en las misiones queda en este equipo.' : 'Tu progreso queda en este navegador. No se envía a ningún lado.' })]);
  }

  /* ── Cuentas (solo si config.js tiene la dirección de la planilla) ── */
  var perfilLibre = function () { var n = Object.keys(D.perfiles).filter(function (k) { return k[0] !== '@'; })[0] || 'Jugador 1'; D.activo = n; P = D.perfiles[n] = D.perfiles[n] || nuevo(); };
  var usa = function () { if (W) W.traje(P.traje); pinta(); cuenta(); };
  function cuenta() { var c = $('#cuenta'); c.hidden = !CU; if (!CU) return; c.innerHTML = ''; var q = CU.quien(); c.append(h('span', { txt: q ? q + ' · ' + CU.estado() : 'Jugás sin cuenta: tu docente no ve tu avance.' }), h('button', { type: 'button', txt: q ? 'Cerrar sesión' : 'Entrar', on: { click: q ? salir : function () { ingreso(); } } })); }
  function ingreso(msj, luego) {
    var c = h('input', { id: 'inC', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 20, required: true }), p = h('input', { id: 'inP', type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: 4, required: true }), er = h('p', { class: 'cta-err', role: 'alert', txt: msj || '' }), b = h('button', { class: 'btn', txt: 'Entrar' });
    abre('ingreso', [h('header', {}, h('h2', { id: 'ptit', txt: 'Entrá a Isla Bit' }), X()), h('p', { txt: 'Usá el código y el PIN que te dio tu docente.' }),
      h('form', { on: { submit: function (e) { e.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = 'Entrando…'; er.textContent = ''; CU.entra(c.value, p.value).then(function (x) { b.disabled = false; b.textContent = 'Entrar'; if (!x) { cierra(); if (luego) luego(); return; }
        er.textContent = { datos: 'El código o el PIN no coinciden. Revisalos y probá de nuevo.', bloqueado: 'Hubo muchos intentos con ese código. Esperá media hora o avisale a tu docente.', red: 'No hay conexión con la planilla. Revisá internet y probá de nuevo.' }[x] || 'No se pudo entrar. Probá de nuevo en un minuto.'; p.value = ''; p.focus(); }); } } },
        h('label', { for: 'inC', txt: 'Código' }), c, h('label', { for: 'inP', txt: 'PIN' }), p, er, h('div', { class: 'fila-b' }, b, h('button', { type: 'button', class: 'btn sec', txt: 'Jugar sin cuenta', on: { click: function () { sinCuenta = true; sessionStorage.setItem('isla-bit-libre', 1); cierra(); if (luego) luego(); } } }))),
      h('p', { class: 'nota', txt: 'Se guardan tus misiones, estrellas, errores, cofres y fechas. Solo los ve tu docente.' })]); setTimeout(function () { c.focus(); }, 60);
  }
  var sinCuenta = !!sessionStorage.getItem('isla-bit-libre'); function salir() { var b = this; if (b && b.tagName) { b.disabled = true; b.textContent = 'Guardando…'; } CU.sale().then(function (ok) { perfilLibre(); sinCuenta = false; sessionStorage.removeItem('isla-bit-libre'); guarda(); cierra(); if (enMundo) $('#bInicio').click(); usa(); avisar('Cerraste la sesión', ok ? 'Tu avance quedó guardado.' : 'No se pudo enviar. Quedó en este equipo y se manda cuando vuelvas a entrar acá.'); }); }
  var conCuenta = function (f) { if (CU && !CU.quien() && !sinCuenta) ingreso('', f); else f(); };
  CU = window.Cuentas ? Cuentas({ perfil: function () { return P; }, estado: function () { cuenta(); }, listo: function () { guarda(); usa(); revisa(); }, vencio: function vencio(c) { cuenta(); if (!velo.hidden) return setTimeout(vencio, 1500, c); if (CU.quien()) return; usa(); ingreso('Pasó mucho tiempo. Volvé a entrar para seguir guardando.'); $('#inC').value = c; },
    abre: function (c) { var k = '@' + c, n = !D.perfiles[k]; D.activo = k; P = D.perfiles[k] = D.perfiles[k] || nuevo(); return n; } }) : null;
  if (CU && CU.quien()) CU.sigue(); else if (D.activo[0] === '@') perfilLibre(); cuenta();

  /* ── Islas: cada una se abre con su clave ── */
  var todas = !CU; /* sin planilla no hay claves */
  function abierta(z) { return todas || !!(P.isl && P.isl[z]); }
  /* pregunta a la planilla qué islas siguen abiertas; sin conexión vale lo último que se supo */
  function revisa() { if (!CU) return Promise.resolve(); var q = P; return CU.islas(P.isl || {}).then(function (r) { if (r === 'todas') todas = true; else if (r && q === P) { if (JSON.stringify(r) !== JSON.stringify(P.isl || {})) { P.isl = r; guarda(); } } pinta(); }); }
  function viaja(z) {
    if (z === AQ) { cierra(); return entra(); }
    try { localStorage.setItem('isla-bit-isla', z); sessionStorage.setItem('isla-bit-ir', 1); } catch (e) {} guarda();
    $('#ptit').textContent = 'Viajando a ' + ZO[z].n + '…'; location.href = location.pathname + '?isla=' + z + (par.has('sin3d') ? '&sin3d' : '');
  }
  var minis = {}; function mini(z, cv) { if (!minis[z]) { minis[z] = document.createElement('canvas'); minis[z].width = minis[z].height = 150; Isla.terreno(z).pintaMapa(minis[z]); } cv.getContext('2d').drawImage(minis[z], 0, 0); }
  function islas(msj, luego) {
    var cl = h('input', { id: 'inK', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 30, required: true, placeholder: 'Por ejemplo: LUPA-000' }), er = h('p', { class: 'cta-err' + (msj ? ' info' : ''), role: 'alert', txt: msj || '' }), b = h('button', { class: 'btn', txt: 'Abrir isla' }), g = h('div', { class: 'islas' });
    var f = h('form', { class: 'clave', on: { submit: function (e) {
      e.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = 'Abriendo…'; er.textContent = ''; er.classList.remove('info');
      CU.isla(cl.value).then(function (x) {
        b.disabled = false; b.textContent = 'Abrir isla'; if (x.e) { son('mal'); er.textContent = { datos: 'Esa clave no abre ninguna isla. Revisala y probá de nuevo.', cerrada: 'Esa isla está cerrada por ahora. Avisale a tu docente.', bloqueado: 'Hubo muchos intentos. Esperá unos minutos o avisale a tu docente.', red: 'No hay conexión con la planilla. Revisá internet y probá de nuevo.' }[x.e] || 'No se pudo abrir. Probá de nuevo en un minuto.'; cl.focus(); cl.select(); return; }
        P.isl = Object.assign({}, P.isl, x); guarda(); son('gana'); pinta(); var ids = Object.keys(x); if (luego && x[AQ]) { cierra(); return luego(); } if (ids.length === 1) return viaja(ids[0]); cl.value = ''; dib();
      });
    } } }, h('label', { for: 'inK', txt: 'Clave de la isla' }), cl, b);
    function dib() {
      g.innerHTML = ''; f.hidden = todas || ZONAS.every(function (z) { return abierta(z.id); });
      ZONAS.forEach(function (z, i) {
        var a = abierta(z.id), l = MISIONES.filter(function (m) { return m.z === z.id; }), n = hechas(l), cv = h('canvas', { width: 150, height: 150, 'aria-hidden': 'true' });
        g.append(h('button', { type: 'button', class: 'isl' + (a ? '' : ' cerr') + (n === l.length ? ' lista-ok' : ''), style: '--z:' + z.col, on: { click: function () { if (a) { son('clic'); return viaja(z.id); } er.classList.add('info'); er.textContent = 'Para entrar a ' + z.n + ' escribí la clave que te dio tu docente.'; cl.focus(); } } },
          h('span', { class: 'fo' }, cv, a ? null : h('i', { html: '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0zm2 4v4h2v-4z"/></svg>' })),
          h('small', { txt: z.mod }), h('b', { txt: z.n }), h('span', { class: 'es', txt: a ? n + ' de ' + l.length + ' misiones' : 'Cerrada: pedí la clave' })));
        setTimeout(function () { mini(z.id, cv); }, 40 + i * 30);
      });
    }
    abre('islas-p', [h('header', {}, h('h2', { id: 'ptit', txt: 'Elegí tu isla' }), X()), f, er, g]); dib();
    var antes = JSON.stringify(P.isl); revisa().then(function () { if (g.isConnected && (todas || JSON.stringify(P.isl) !== antes)) dib(); }); if (!f.hidden && !toca) setTimeout(function () { cl.focus(); }, 60);
  }
  var conIsla = function (f) { if (abierta(AQ)) f(); else islas(P.isl && Object.keys(P.isl).length ? '' : 'Escribí la clave que te dio tu docente para abrir tu primera isla.', f); };

  /* ── Navegación ── */
  function entra(x, z) {
    if (!W) return mapa();
    enMundo = true; document.body.className = 'mundo'; $('#lobby').hidden = true; $('#hud').hidden = false; W.modo('mundo'); W.permite(true); $('.accion').hidden = true;
    if (x == null) { var s = sug(), p = s ? Isla.PUN[s.id] : { x: 0, z: 0 }; W.sube(p.x, p.z); son('bocina'); pista('Elegí dónde caer. El rayo amarillo marca tu misión.'); } else W.vuela(x, z); if (document.activeElement) document.activeElement.blur(); pinta();
  }
  $('#jugar').onclick = function () { son('clic'); conCuenta(function () { conIsla(function () { entra(); if (W) W.captura(); }); }); };
  $('#bInicio').onclick = function () { enMundo = false; document.body.className = 'lobby'; $('#hud').hidden = true; viento(0); $('#lobby').hidden = false; W.modo('lobby'); pinta(); };
  var IR = { mapa: function () { mapa(); }, islas: function () { conCuenta(function () { islas(); }); }, trajes: trajes, carnet: carnet, ayuda: ayuda }; $$('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { son('clic'); IR[b.dataset.ir](); }); });
  $('#mini').onclick = function () { mapa(); }; $('#sigue').onclick = function () { var s = sug(); mapa(s ? s.mochila ? 'moch' : s.z : null); }; $('#accion').onclick = function () { W.actua(); };
  $$('.objetos button').forEach(function (b, i) { b.onclick = function () { W.usa(i + 1); this.blur(); }; }); $('#tirarse').onclick = function () { W.salta(); this.blur(); }; $('#bBus').onclick = function () { entra(); }; var bs = $('#bSon'), psn = function () { bs.setAttribute('aria-pressed', D.sonido); bs.textContent = D.sonido ? 'Sonido: sí' : 'Sonido: no'; }; bs.onclick = function () { D.sonido = !D.sonido; guarda(); psn(); this.blur(); }; psn();

  if (W) {
    var pal = $('#palanca'), id = null, mueve = function (e) { var r = pal.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.max(1, Math.hypot(dx, dy)); W.joy.x = dx / l; W.joy.y = -dy / l; pal.firstElementChild.style.transform = 'translate(' + dx / l * 36 + 'px,' + dy / l * 36 + 'px)'; };
    pal.addEventListener('pointerdown', function (e) { id = e.pointerId; pal.setPointerCapture(id); mueve(e); }); pal.addEventListener('pointermove', function (e) { if (e.pointerId === id) mueve(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { pal.addEventListener(n, function () { id = null; W.joy.x = W.joy.y = 0; pal.firstElementChild.style.transform = ''; }); });
    $('#bSalto').addEventListener('pointerdown', function (e) { e.preventDefault(); W.salta(); });
    /* minimapa y brújula, 8 veces por segundo */
    var mc = $('#mini canvas').getContext('2d'), RU = ['N', 'NO', 'O', 'SO', 'S', 'SE', 'E', 'NE'], ult = '';
    setInterval(function () {
      if (!enMundo || !velo.hidden || document.hidden) return; var j = W.jugador, p = Isla.pct(j.x, j.z), e = 1.45; mc.fillStyle = '#1c6fe0'; mc.fillRect(0, 0, 220, 220); mc.drawImage(mapaCv(), 110 - p[0] * 4.4 * e * .5, 110 - p[1] * 4.4 * e * .5, 440 * e * .5, 440 * e * .5);
      $('#yo').style.transform = 'rotate(' + (Math.PI - j.dir) + 'rad)'; var s = sug(), m = $('#meta'); m.hidden = !s;
      if (s) { var t = Isla.PUN[s.id], q = Isla.pct(t.x, t.z), dx = (q[0] - p[0]) * 4.4 * e * .5 / 2.2, dy = (q[1] - p[1]) * 4.4 * e * .5 / 2.2, l = Math.max(Math.abs(dx), Math.abs(dy)); if (l > 44) { dx *= 44 / l; dy *= 44 / l; } m.style.left = 50 + dx + '%'; m.style.top = 50 + dy + '%'; var ds = $('#dist'); if (ds) ds.textContent = Math.round(Math.hypot(t.x - j.x, t.z - j.z)) + ' m'; }
      $('#alt b').textContent = Math.round(W.altura()) + ' m'; $('#alt i').style.bottom = Math.min(100, W.altura()) + '%';
      var y = ((W.camara() % 6.2832) + 6.2832) % 6.2832; $('.brujula b').textContent = RU[Math.round(y / (Math.PI / 4)) % 8]; if (s) { var an = Math.atan2(-(Isla.PUN[s.id].x - j.x), -(Isla.PUN[s.id].z - j.z)), df = Math.atan2(Math.sin(y - an), Math.cos(y - an)); $('.brujula div').style.left = Math.max(2, Math.min(98, 50 + df / 1.6 * 50)) + '%'; }
      var lu = '', z = ZONAS.find(function (z) { var o = Isla.LUG[z.id]; return Math.hypot(o.x - j.x, o.z - j.z) < 27; }); lu = z ? z.n : 'Afueras de la isla'; if (lu !== ult) { ult = lu; $('#lugar').textContent = lu; }
    }, 125);
  }
  $('#jugar').disabled = false; $('#jugar').textContent = W ? '¡A la isla!' : 'Ver misiones';

  window._app = { W: W, mision: mision, mapa: mapa, trajes: trajes, carnet: carnet, entra: entra, islas: islas, P: function () { return P; }, pinta: pinta };
  if (W) W.traje(P.traje); pinta();
  /* Enlaces directos para compartir: ?mision=m3a · ?zona=m3 · ?isla=m3 */
  var ir = sessionStorage.getItem('isla-bit-ir'); sessionStorage.removeItem('isla-bit-ir'); revisa();
  var pide = MI[par.get('mision')] ? function () { mision(par.get('mision')); } : ZO[par.get('zona')] ? function () { mapa(); } : ir ? function () { entra(); } : null;
  if (pide) conCuenta(function () { conIsla(pide); });
});
