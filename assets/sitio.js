// Semana actual, filtros del cronograma e índice activo. Sin dependencias.
(function () {
  document.documentElement.classList.add('js');
  var S = window.SEMANAS || [];
  var hoyISO = (function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  var nombres = { 'Intro': 'Módulo introductorio', '1': 'Módulo 1 · Ciudadanía digital', '2': 'Módulo 2 · Dispositivos e Internet', '3': 'Módulo 3 · Datos e información', '4': 'Módulo 4 · Algoritmos', '5': 'Módulo 5 · Programación', '6': 'Módulo 6 · Inteligencia artificial', '7': 'Módulo 7 · Proyecto final' };
  var fmt = function (iso) { var p = iso.split('-'); return +p[2] + '/' + +p[1]; };
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

  // "¿En qué semana estamos?"
  var caja = document.getElementById('hoy');
  if (caja && S.length) {
    var actual = null, prox = null;
    for (var i = 0; i < S.length; i++) {
      // una semana de clase abarca de lunes a domingo para el cálculo
      if (hoyISO >= S[i].ini && hoyISO <= addDays(S[i].fin, 2)) actual = S[i];
      if (!prox && S[i].ini > hoyISO && S[i].mod !== '–') prox = S[i];
    }
    var html;
    if (hoyISO < S[0].ini) {
      var dias = Math.ceil((new Date(S[0].ini + 'T00:00:00') - new Date(hoyISO + 'T00:00:00')) / 864e5);
      html = '<span class="big">🌱</span><div><strong>Primera semana: 1 al 5 de marzo</strong><p>Arrancamos con la presentación del curso y los acuerdos de trabajo. En la semana 2 hacemos la actividad diagnóstica.</p></div>';
    } else if (hoyISO > addDays(S[S.length - 1].fin, 2)) {
      html = '<span class="big">🎓</span><div><strong>Terminaron las clases de 2027</strong><p>¡Gracias por el año! Mirá el calendario de ANEP para las fechas de diciembre y febrero.</p></div>';
    } else if (actual && actual.mod === '–') {
      html = '<span class="big">🏖️</span><div><strong>Semana de receso (' + fmt(actual.ini) + ' al ' + fmt(actual.fin) + ')</strong>' + (prox ? '<p>Volvemos con la semana ' + prox.sem + ': ' + prox.tema + '</p>' : '') + '</div>';
    } else if (actual) {
      html = '<span class="big">📍</span><div><strong>Semana ' + actual.sem + ' · ' + (nombres[actual.mod] || '') + '</strong><p>' + actual.tema + '</p><p><a href="' + (location.pathname.indexOf('cronograma') > -1 ? '#semanas' : 'cronograma.html#semanas') + '">Ver el cronograma completo →</a></p></div>';
    }
    if (html) caja.innerHTML = html; else caja.hidden = true;
  }

  // Contador: comienzo de clases → próximo receso → fin de cursos
  var cont = document.getElementById('contador');
  if (cont) {
    var at = function (iso, h) { return new Date(iso + 'T' + (h || '00:00') + ':00'); };
    // Cada hito: hasta cuándo se cuenta y qué se muestra. Si estamos en un receso, se cuenta la vuelta a clase.
    var HITOS = [
      { desde: null,         hasta: at('2027-03-01'), titulo: 'para el comienzo de clases', icono: '🎒', meta: 'Lunes 1 de marzo de 2027' },
      { desde: at('2027-03-01'), hasta: at('2027-03-22'), titulo: 'para la Semana de Turismo', icono: '🏖️', meta: 'Del 22 al 28 de marzo' },
      { desde: at('2027-03-22'), hasta: at('2027-03-29'), titulo: 'para volver a clase', icono: '🔙', meta: 'Estamos en la Semana de Turismo · volvemos el lunes 29 de marzo', receso: true },
      { desde: at('2027-03-29'), hasta: at('2027-06-28'), titulo: 'para el receso de julio', icono: '❄️', meta: 'Del 28 de junio al 2 de julio' },
      { desde: at('2027-06-28'), hasta: at('2027-07-05'), titulo: 'para volver a clase', icono: '🔙', meta: 'Estamos en el receso de julio · volvemos el lunes 5 de julio', receso: true },
      { desde: at('2027-07-05'), hasta: at('2027-09-20'), titulo: 'para el receso de setiembre', icono: '🌸', meta: 'Del 20 al 24 de setiembre' },
      { desde: at('2027-09-20'), hasta: at('2027-09-27'), titulo: 'para volver a clase', icono: '🔙', meta: 'Estamos en el receso de setiembre · volvemos el lunes 27 de setiembre', receso: true },
      { desde: at('2027-09-27'), hasta: at('2027-11-27'), titulo: 'para el fin de cursos', icono: '🎓', meta: 'Último día de clase: viernes 26 de noviembre' }
    ];
    var dos = function (n) { return String(n).padStart(2, '0'); };
    var celda = function (n, u) { return '<div class="cd-celda"><span class="cd-num">' + n + '</span><span class="cd-u">' + u + '</span></div>'; };
    var ultimo = '';
    var tic = function () {
      var ahora = new Date(), h = null;
      for (var i = 0; i < HITOS.length; i++) {
        if ((!HITOS[i].desde || ahora >= HITOS[i].desde) && ahora < HITOS[i].hasta) { h = HITOS[i]; break; }
      }
      if (!h) { cont.hidden = true; cont.parentNode.classList.add('solo'); return; }
      var ms = h.hasta - ahora, s = Math.floor(ms / 1000);
      var d = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      var html = '<div class="cd-cab"><span class="cd-ico" aria-hidden="true">' + h.icono + '</span><div><p class="cd-tit">Faltan</p></div></div>' +
        '<div class="cd-reloj" role="timer" aria-label="Faltan ' + d + ' días ' + h.titulo + '">' +
        celda(d, d === 1 ? 'día' : 'días') + celda(dos(hh), 'horas') + celda(dos(mm), 'min') + celda(dos(ss), 'seg') + '</div>' +
        '<p class="cd-que"><strong>' + h.titulo + '</strong><br><span>' + h.meta + '</span></p>';
      if (html !== ultimo) { cont.innerHTML = html; ultimo = html; }
      cont.classList.toggle('en-receso', !!h.receso);
    };
    tic(); setInterval(tic, 1000);
  }

  // Resaltar la semana actual y filtros
  var filas = document.querySelectorAll('table.crono tbody tr');
  filas.forEach(function (tr) { if (hoyISO >= tr.dataset.ini && hoyISO <= addDays(tr.dataset.fin, 2)) { tr.classList.add('actual'); tr.setAttribute('aria-current', 'date'); } });
  document.querySelectorAll('.filtro').forEach(function (b) {
    b.setAttribute('aria-pressed', b.classList.contains('activo'));
    b.addEventListener('click', function () {
      document.querySelectorAll('.filtro').forEach(function (x) { x.classList.remove('activo'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('activo'); b.setAttribute('aria-pressed', 'true');
      var f = b.dataset.f;
      filas.forEach(function (tr) { tr.hidden = !(f === 'todos' || tr.dataset.mod === f); });
    });
  });

  // Teoría: subpestañas por unidad (sincronizadas con el #)
  var tabs = document.querySelectorAll('.subtab');
  if (tabs.length) {
    var mostrar = function (id, enfocar) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('aria-controls') === id;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        if (on && enfocar) t.focus();
      });
    };
    var desdeHash = function () {
      var h = location.hash.slice(1), id = h.split('-')[0];
      if (!document.getElementById(id) || !document.getElementById(id).classList.contains('panel')) id = tabs[0].getAttribute('aria-controls');
      mostrar(id);
      if (h && h !== id && document.getElementById(h)) document.getElementById(h).scrollIntoView();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); mostrar(t.getAttribute('aria-controls')); window.scrollTo({ top: document.querySelector('.subtabs').offsetTop - 70 }); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; n.click(); n.focus(); }
      });
    });
    window.addEventListener('hashchange', desdeHash); desdeHash();
  }

  // Índice: marcar la sección visible
  var links = document.querySelectorAll('.indice a');
  if (links.length && 'IntersectionObserver' in window) {
    var mapa = {}; links.forEach(function (a) { mapa[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('visto'); }); var a = mapa[e.target.id]; if (a) a.classList.add('visto'); } });
    }, { rootMargin: '-80px 0px -70% 0px' });
    document.querySelectorAll('.doc h2[id], .doc h3[id]').forEach(function (h) { obs.observe(h); });
  }
})();
