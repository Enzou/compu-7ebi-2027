// Semana actual, filtros del cronograma e índice activo. Sin dependencias.
(function () {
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
      html = '<span class="big">🌱</span><div><strong>El curso empieza el lunes 1 de marzo de 2027</strong><p>Faltan ' + dias + ' días. Arrancamos con la presentación del curso y los acuerdos de trabajo.</p></div>';
    } else if (hoyISO > addDays(S[S.length - 1].fin, 2)) {
      html = '<span class="big">🎓</span><div><strong>Terminaron las clases de 2027</strong><p>¡Gracias por el año! Mirá el calendario de ANEP para las fechas de diciembre y febrero.</p></div>';
    } else if (actual && actual.mod === '–') {
      html = '<span class="big">🏖️</span><div><strong>Semana de receso (' + fmt(actual.ini) + ' al ' + fmt(actual.fin) + ')</strong>' + (prox ? '<p>Volvemos con la semana ' + prox.sem + ': ' + prox.tema + '</p>' : '') + '</div>';
    } else if (actual) {
      html = '<span class="big">📍</span><div><strong>Semana ' + actual.sem + ' · ' + (nombres[actual.mod] || '') + '</strong><p>' + actual.tema + '</p><p><a href="' + (location.pathname.indexOf('cronograma') > -1 ? '#semanas' : 'cronograma.html#semanas') + '">Ver el cronograma completo →</a></p></div>';
    }
    if (html) caja.innerHTML = html; else caja.parentNode.hidden = true;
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
