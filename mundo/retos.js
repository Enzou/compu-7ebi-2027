/* MOTORES de desafíos. Cada función recibe (el, datos, api).
   api.error(texto) marca un error y deja reintentar; api.listo(texto) da el desafío por superado; api.ok(texto) es un aviso positivo. */
(function () {
  'use strict';
  var h = window.h = function (tag, at) {
    var e = document.createElement(tag), k;
    for (k in at || {}) {
      if (k === 'on') for (var ev in at.on) e.addEventListener(ev, at.on[ev]);
      else if (k === 'txt') e.textContent = at.txt;
      else if (k === 'html') e.innerHTML = at.html;
      else if (at[k] === true) e.setAttribute(k, ''); else if (at[k] !== false && at[k] != null) e.setAttribute(k, at[k]);
    }
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null) e.append(c); });
    return e;
  };
  var mezcla = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var btn = function (txt, fn, cl) { return h('button', { type: 'button', class: cl || 'op', txt: txt, on: { click: fn } }); };
  var sacude = function (e) { e.classList.remove('mal'); void e.offsetWidth; e.classList.add('mal'); };
  var apaga = function (el) { el.querySelectorAll('button,input,select').forEach(function (b) { b.disabled = true; }); };
  var R = window.RETOS = {};

  R.quiz = function (el, d, api) {
    var caja = h('div', { class: 'ops' });
    mezcla(d.o.map(function (t, i) { return i; })).forEach(function (i) {
      var b = btn(d.o[i], function () {
        if (i === d.r) { b.classList.add('bien'); apaga(el); api.listo(d.f); }
        else { sacude(b); b.disabled = true; api.error('Esa no es. Probá con otra.'); }
      });
      caja.append(b);
    });
    el.append(caja);
  };

  R.multi = function (el, d, api) {
    var faltan = d.o.filter(function (o) { return o[1]; }).length, cont = h('p', { class: 'nota' }), caja = h('div', { class: 'ops dos' });
    var pinta = function () { cont.textContent = 'Te faltan ' + faltan + (faltan === 1 ? ' opción correcta.' : ' opciones correctas.'); };
    mezcla(d.o).forEach(function (o) {
      var b = btn(o[0], function () {
        b.disabled = true;
        if (o[1]) { b.classList.add('bien'); faltan--; pinta(); if (!faltan) { apaga(el); api.listo('Encontraste todas.'); } else api.ok('¡Bien!'); }
        else { sacude(b); api.error(o[2] || 'Esa no va.'); }
      });
      caja.append(b);
    });
    pinta(); el.append(cont, caja);
  };

  R.clasif = function (el, d, api) {
    var cola = mezcla(d.i), n = 0, carta = h('div', { class: 'carta', 'aria-live': 'polite' }), av = h('p', { class: 'nota' });
    var bins = h('div', { class: 'bins b' + d.b.length }, d.b.map(function (b, i) {
      return btn(b, function () {
        if (n >= cola.length) return;
        if (cola[n][1] === i) { n++; api.ok('“' + cola[n - 1][0] + '”: ' + b + '.'); pinta(); }
        else { sacude(carta); api.error('No es “' + b + '”. Pensalo otra vez.'); }
      }, 'bin c' + i);
    }));
    function pinta() {
      if (n >= cola.length) { carta.textContent = '¡Todo clasificado!'; av.textContent = ''; apaga(el); return api.listo('Clasificaste las ' + n + ' tarjetas.'); }
      carta.textContent = cola[n][0]; carta.classList.remove('entra'); void carta.offsetWidth; carta.classList.add('entra');
      av.textContent = 'Tarjeta ' + (n + 1) + ' de ' + cola.length;
    }
    el.append(av, carta, bins); pinta();
  };

  R.orden = function (el, d, api) {
    var n = 0, lista = h('ol', { class: 'orden' + (d.bloques ? ' bloques' : '') }), pool = h('div', { class: 'ops' });
    var desord; do { desord = mezcla(d.i); } while (d.i.length > 2 && desord.join('|') === d.i.join('|'));
    desord.forEach(function (t) {
      var b = btn(t, function () {
        if (t === d.i[n]) { n++; lista.append(h('li', { txt: t })); b.remove(); if (n === d.i.length) api.listo(d.f); else api.ok('Va en el lugar ' + n + '.'); }
        else { sacude(b); api.error('Todavía no. ¿Qué va en el lugar ' + (n + 1) + '?'); }
      }, 'op' + (d.bloques ? ' bloque' : ''));
      pool.append(b);
    });
    el.append(h('p', { class: 'nota', txt: 'Tocá las piezas en orden.' }), lista, pool);
  };

  R.pares = function (el, d, api) {
    var sel = null, n = 0, A = h('div', { class: 'col' }), B = h('div', { class: 'col' });
    var orden = mezcla(d.p);
    orden.forEach(function (p) {
      var a = btn(p[0], function () { A.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); }); sel = { p: p, b: a }; a.classList.add('sel'); }, 'op izq');
      A.append(a);
    });
    mezcla(d.p).forEach(function (p) {
      var b = btn(p[1], function () {
        if (!sel) return api.ok('Primero tocá uno de la izquierda.');
        if (sel.p === p) {
          n++; var c = 'par' + n; [sel.b, b].forEach(function (x) { x.classList.remove('sel'); x.classList.add('bien', c); x.disabled = true; x.prepend(h('b', { class: 'num', txt: n })); });
          sel = null; if (n === d.p.length) api.listo('Todos los pares unidos.'); else api.ok('¡Par correcto!');
        } else { sacude(b); api.error('Esos dos no van juntos.'); }
      });
      B.append(b);
    });
    el.append(h('p', { class: 'nota', txt: 'Tocá uno de la izquierda y después su pareja.' }), h('div', { class: 'pares' }, A, B));
  };

  R.binario = function (el, d, api) {
    var k = 0, val = [], cont = h('div', { class: 'cristales' }), meta = h('div', { class: 'meta' }), suma = h('p', { class: 'nota', 'aria-live': 'polite' });
    for (var i = d.bits - 1; i >= 0; i--) (function (v) {
      var b = h('button', { type: 'button', class: 'cristal', 'aria-pressed': 'false', 'aria-label': 'Cristal de ' + v }, h('span', { txt: v }), h('b', { txt: '0' }));
      b.onclick = function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 1 : 0; pinta(); };
      val.push([v, b]); cont.append(b);
    })(Math.pow(2, i));
    var total = function () { return val.reduce(function (s, x) { return s + (x[1].getAttribute('aria-pressed') === 'true' ? x[0] : 0); }, 0); };
    function pinta() { meta.innerHTML = 'Número pedido: <b>' + d.n[k] + '</b>'; suma.textContent = k === 0 ? 'Suma encendida: ' + total() : 'Ahora sin ayuda: hacé la suma de memoria.'; }
    el.append(meta, cont, suma, btn('Comprobar', function () {
      if (total() === d.n[k]) {
        var bin = val.map(function (x) { return x[1].lastChild.textContent; }).join('');
        if (++k === d.n.length) { apaga(el); return api.listo(d.n[k - 1] + ' se escribe ' + bin + ' en binario.'); }
        api.ok(d.n[k - 1] + ' es ' + bin + '. ¡Vamos con otro!');
        val.forEach(function (x) { x[1].setAttribute('aria-pressed', 'false'); x[1].lastChild.textContent = '0'; }); pinta();
      } else api.error('Tus cristales suman ' + total() + ' y hacen falta ' + d.n[k] + '.');
    }, 'btn'));
    pinta();
  };

  R.pixel = function (el, d, api) {
    var on = d.f.map(function (r) { return r.split('').map(function () { return 0; }); }), g = h('div', { class: 'pixeles' });
    d.f.forEach(function (fila, y) {
      var r = h('div', { class: 'fila' }, h('code', { txt: fila }));
      fila.split('').forEach(function (c, x) {
        r.append(h('button', { type: 'button', class: 'px', 'aria-pressed': 'false', 'aria-label': 'Fila ' + (y + 1) + ', columna ' + (x + 1), on: { click: function () { on[y][x] ^= 1; this.setAttribute('aria-pressed', !!on[y][x]); } } }));
      });
      g.append(r);
    });
    el.append(g, btn('Comprobar', function () {
      for (var y = 0; y < on.length; y++) if (on[y].join('') !== d.f[y]) return api.error('Revisá la fila ' + (y + 1) + '. Tenés ' + on[y].join('') + '.');
      apaga(el); api.listo('¡Mural terminado! Cada número guardó un punto de la imagen.');
    }, 'btn'));
  };

  R.correo = function (el, d, api) {
    var faltan = d.l.filter(function (l) { return l[1]; }).length, tot = faltan, nota = h('p', { class: 'nota', txt: 'Encontraste 0 de ' + tot + '.' });
    var c = h('div', { class: d.codigo ? 'codigo toca' : 'mail toca' });
    d.l.forEach(function (l) {
      var b = btn(l[0], function () {
        b.disabled = true;
        if (l[1]) { faltan--; b.classList.add('trampa'); b.append(h('small', { txt: l[2] })); nota.textContent = 'Encontraste ' + (tot - faltan) + ' de ' + tot + '.'; if (!faltan) { apaga(el); api.listo('¡No se te escapó ninguna!'); } else api.ok(l[2]); }
        else { sacude(b); api.error('Esa parte está bien. Seguí buscando.'); }
      }, 'linea');
      c.append(b);
    });
    el.append(nota, c);
  };

  R.dns = function (el, d, api) {
    var k = 0, ped = h('div', { class: 'carta' });
    var t = h('div', { class: 'tabla-scroll' }, h('table', { class: 'tab' }, h('tr', {}, h('th', { txt: 'Nombre' }), h('th', { txt: 'Dirección IP' })), d.tabla.map(function (f) { return h('tr', {}, h('td', { txt: f[0] }), h('td', { txt: f[1] })); })));
    var ops = h('div', { class: 'ops dos' }, mezcla(d.tabla).map(function (f) {
      return btn(f[1], function () {
        if (f[0] === d.pedidos[k]) { k++; if (k === d.pedidos.length) { apaga(el); return api.listo('Tradujiste nombres a direcciones, igual que el DNS.'); } api.ok('Pedido enviado.'); pinta(); }
        else { sacude(ped); api.error('Buscá el nombre en la tabla y leé la IP de su fila.'); }
      }, 'op mono');
    }));
    function pinta() { ped.textContent = 'Quiero entrar a ' + d.pedidos[k]; }
    pinta(); el.append(t, ped, ops);
  };

  R.ruta = function (el, d, api) {
    var ns = 'http://www.w3.org/2000/svg', et = 0, en, cam, W = 100, HH = 100;
    var nota = h('p', { class: 'nota' }), caja = h('div', { class: 'red' });
    var nombre = { PC: 'Tu compu', S: 'Servidor' };
    function pinta() {
      caja.innerHTML = '';
      var s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
      d.lin.forEach(function (l) {
        var p = l.split('-'), a = d.nodos[p[0]], b = d.nodos[p[1]], e = document.createElementNS(ns, 'line');
        e.setAttribute('x1', a[0]); e.setAttribute('y1', a[1]); e.setAttribute('x2', b[0]); e.setAttribute('y2', b[1]); e.setAttribute('vector-effect', 'non-scaling-stroke');
        for (var i = 1; i < cam.length; i++) if ((cam[i] === p[0] && cam[i - 1] === p[1]) || (cam[i] === p[1] && cam[i - 1] === p[0])) e.setAttribute('class', 'on');
        s.append(e);
      });
      caja.append(s);
      Object.keys(d.nodos).forEach(function (n) {
        var caido = d.caidas[et].indexOf(n) > -1;
        caja.append(h('button', { type: 'button', class: 'nodo' + (n === en ? ' aca' : '') + (caido ? ' caido' : '') + (cam.indexOf(n) > -1 ? ' vis' : ''), style: 'left:' + d.nodos[n][0] + '%;top:' + d.nodos[n][1] + '%', txt: nombre[n] || n, 'aria-label': (nombre[n] || 'Router ' + n) + (caido ? ', caído' : ''), on: { click: function () { ir(n, this); } } }));
      });
      nota.textContent = 'Envío ' + (et + 1) + ' de ' + d.caidas.length + '. El paquete está en ' + (nombre[en] || 'el router ' + en) + '.';
    }
    function ir(n, b) {
      if (n === en) return;
      if (d.lin.indexOf(en + '-' + n) < 0 && d.lin.indexOf(n + '-' + en) < 0) { sacude(b); return api.error('No hay un cable directo hasta ahí.'); }
      if (d.caidas[et].indexOf(n) > -1) { sacude(b); return api.error('Ese router está caído. Buscá otro camino.'); }
      en = n; cam.push(n);
      if (n === 'S') {
        pinta();
        if (et === d.caidas.length - 1) { apaga(el); return api.listo('¡Entregado! Si un router cae, los paquetes toman otro camino.'); }
        api.ok('¡Llegó! Ahora cambian los routers caídos.'); et++; arranca();
      } else pinta();
    }
    function arranca() { en = 'PC'; cam = ['PC']; pinta(); }
    el.append(nota, caja); arranca();
  };

  R.tabla = function (el, d, api) {
    var k = 0, q = h('div', { class: 'carta' }), celdas = [];
    var t = h('table', { class: 'tab toca' }, h('tr', {}, d.cab.map(function (c) { return h('th', { txt: c }); })), d.fil.map(function (f, y) {
      return h('tr', {}, f.map(function (v, x) {
        var b = btn(v, function () {
          var r = d.preg[k][1];
          if ((r.f == null || r.f === y) && (r.c == null || r.c === x)) {
            celdas.forEach(function (z) { z[0].classList.toggle('luz', (r.f == null || z[1] === r.f) && (r.c == null || z[2] === r.c)); });
            if (++k === d.preg.length) { apaga(el); q.textContent = '¡Consultas resueltas!'; return api.listo('La clave no se repite: por eso identifica a cada registro.'); }
            api.ok('¡Eso es!'); q.textContent = d.preg[k][0];
          } else { sacude(b); api.error('Un registro es una fila. Un campo es una columna.'); }
        }, 'celda');
        celdas.push([b, y, x]); return h('td', {}, b);
      }));
    }));
    q.textContent = d.preg[0][0]; el.append(q, h('div', { class: 'tabla-scroll' }, t));
  };

  /* Robot por bloques. Programa interno: [{c:'A'|'I'|'D'}, {r:n, p:[...]}] */
  function leeProg(s) {
    var i = 0; return (function sub() { var o = []; while (i < s.length && s[i] !== ']') { if (s[i] === 'R') { var n = +s[i + 1]; i += 3; o.push({ r: n, p: sub() }); i++; } else o.push({ c: s[i++] }); } return o; })();
  }
  function corre(mapa, prog) {
    var x, y, dir = 0, pasos = [], DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], fin = null;
    mapa.forEach(function (f, j) { var i = f.indexOf('S'); if (i > -1) { x = i; y = j; } });
    (function sub(p) {
      p.forEach(function (o) {
        if (fin) return;
        if (o.p) { for (var k = 0; k < o.r; k++) sub(o.p); return; }
        if (o.c === 'D') dir = (dir + 1) % 4; else if (o.c === 'I') dir = (dir + 3) % 4;
        else { var nx = x + DX[dir], ny = y + DY[dir], c = (mapa[ny] || '')[nx]; if (!c || c === '#') { fin = 'choque'; pasos.push([x, y, dir]); return; } x = nx; y = ny; }
        pasos.push([x, y, dir]);
      });
    })(prog);
    return { pasos: pasos, llego: !fin && mapa[y][x] === 'G', fin: fin };
  }
  window._robot = { lee: leeProg, corre: corre };
  R.robot = function (el, d, api) {
    var prog = d.prog ? leeProg(d.prog) : [], abierto = null, corriendo = false, nom = { A: 'Avanzar', I: 'Girar a la izquierda', D: 'Girar a la derecha' };
    var tab = h('div', { class: 'tablero', style: '--n:' + d.mapa[0].length }), cod = h('div', { class: 'prog', 'aria-label': 'Tu programa' }), nota = h('p', { class: 'nota' }), bot;
    d.mapa.forEach(function (f, j) { f.split('').forEach(function (c, i) { tab.append(h('i', { class: c === '#' ? 'muro' : c === 'G' ? 'bandera' : '' })); if (c === 'S') bot = [i, j, 0]; }); });
    var muneco = h('span', { class: 'bot' }); tab.append(muneco);
    var ini = bot.slice(), giro = 0;
    function pone(p) { var g = p[2] * 90; while (g - giro > 180) g -= 360; while (giro - g > 180) g += 360; giro = g; muneco.style.transform = 'translate(' + p[0] * 100 + '%,' + p[1] * 100 + '%) rotate(' + g + 'deg)'; }
    var cuenta = function () { return prog.reduce(function (s, o) { return s + 1 + (o.p ? o.p.length : 0); }, 0); };
    function pinta() {
      cod.innerHTML = ''; cod.append(h('div', { class: 'bl ev', txt: 'al empezar' }));
      var fila = function (lista, donde) {
        lista.forEach(function (o, i) {
          var quita = h('button', { type: 'button', class: 'x', txt: '×', 'aria-label': 'Quitar bloque', on: { click: function () { if (corriendo) return; lista.splice(i, 1); if (abierto === o) abierto = null; pinta(); } } });
          if (o.p) { var b = h('div', { class: 'bl rep' }, h('span', { txt: 'repetir ' + o.r + ' veces' }), quita, h('div', { class: 'dentro' + (abierto === o ? ' abierto' : '') })); donde.append(b); fila(o.p, b.lastChild); if (abierto === o) b.lastChild.append(h('em', { txt: 'los bloques van acá adentro' })); }
          else {
            var gira = h('button', { type: 'button', class: 'cam', txt: nom[o.c], title: 'Tocá para cambiar este bloque', on: { click: function () { if (corriendo) return; o.c = { A: 'D', D: 'I', I: 'A' }[o.c]; pinta(); } } });
            donde.append(h('div', { class: 'bl m' + o.c }, gira, quita));
          }
        });
      };
      fila(prog, cod);
      nota.textContent = 'Bloques: ' + cuenta() + ' de ' + d.max + '. Tocá un bloque para cambiarlo o × para quitarlo.';
      if (d.rep) bRep.textContent = abierto ? 'Cerrar repetir' : 'Repetir';
    }
    function suma(c) { if (corriendo) return; if (cuenta() >= d.max) return api.ok('Llegaste al máximo de ' + d.max + ' bloques.'); (abierto ? abierto.p : prog).push({ c: c }); pinta(); }
    var veces = h('select', { 'aria-label': 'Cantidad de repeticiones' }, [2, 3, 4, 5].map(function (n) { return h('option', { value: n, txt: n + ' veces' }); }));
    var bRep = btn('Repetir', function () { if (corriendo) return; if (abierto) { abierto = null; return pinta(); } if (cuenta() >= d.max) return api.ok('Llegaste al máximo de ' + d.max + ' bloques.'); abierto = { r: +veces.value, p: [] }; prog.push(abierto); pinta(); }, 'bl-op rep');
    var paleta = h('div', { class: 'paleta' }, btn('Avanzar', function () { suma('A'); }, 'bl-op mA'), btn('Girar ↺', function () { suma('I'); }, 'bl-op mI'), btn('Girar ↻', function () { suma('D'); }, 'bl-op mD'), d.rep ? [veces, bRep] : null);
    var play = btn('▶ Ejecutar', function () {
      if (corriendo || !prog.length) return; corriendo = true; abierto = null; pinta(); pone(ini); play.disabled = true;
      var r = corre(d.mapa, prog), i = 0;
      (function paso() {
        if (!el.isConnected) return;
        if (i < r.pasos.length && i < 60) { pone(r.pasos[i++]); return setTimeout(paso, 330); }
        corriendo = false; play.disabled = false;
        if (r.llego) { apaga(el); api.listo('¡Llegó! El robot hizo exactamente lo que le escribiste.'); }
        else { sacude(tab); api.error(r.fin ? 'El robot chocó en el paso ' + i + '. ¿Qué bloque lo mandó ahí?' : 'El programa terminó y el robot no está en la bandera.'); setTimeout(function () { if (!corriendo) pone(ini); }, 900); }
      })();
    }, 'btn');
    el.append(h('div', { class: 'robot' }, h('div', {}, tab, play), h('div', {}, paleta, nota, cod)));
    pone(ini); pinta();
  };

  R.busca = function (el, d, api) {
    var meta, lo, hi, n, nota = h('p', { class: 'nota' }), tira = h('div', { class: 'tira' });
    function pinta(ult) {
      tira.innerHTML = '';
      for (var i = 1; i <= d.max; i++) (function (i) { tira.append(h('button', { type: 'button', class: 'cof' + (i === ult ? ' ult' : ''), txt: i, disabled: i < lo || i > hi, on: { click: function () { prueba(i); } } })); })(i);
      nota.textContent = 'Intentos: ' + n + ' de ' + d.int + '. Quedan ' + (hi - lo + 1) + ' cofres posibles.';
    }
    function nuevo() { meta = 1 + Math.floor(Math.random() * d.max); lo = 1; hi = d.max; n = 0; pinta(); }
    function prueba(i) {
      n++;
      if (i === meta) { pinta(i); apaga(el); return api.listo('¡Tesoro en el cofre ' + i + ', en ' + n + (n === 1 ? ' intento' : ' intentos') + '! Mirar siempre el del medio asegura encontrarlo en 6.'); }
      if (i < meta) lo = i + 1; else hi = i - 1;
      if (n >= d.int) { api.error('Se acabaron los intentos: era el ' + meta + '. Probá empezar por el del medio.'); return nuevo(); }
      api.ok('El tesoro está en un número ' + (i < meta ? 'mayor' : 'menor') + ' que ' + i + '.'); pinta();
    }
    el.append(nota, tira); nuevo();
  };

  R.burbuja = function (el, d, api) {
    var v = d.v.slice(), i = 0, fin = v.length - 1, cambio = false, pasada = 1, caja = h('div', { class: 'columnas' }), nota = h('p', { class: 'nota' });
    function pinta() {
      caja.innerHTML = ''; v.forEach(function (x, k) { caja.append(h('div', { class: 'colu' + (k === i || k === i + 1 ? ' ojo' : '') + (k > fin ? ' ok' : ''), style: 'height:' + (28 + x * 24) + 'px' }, h('b', { txt: x }))); });
      nota.textContent = 'Pasada ' + pasada + '. Comparás ' + v[i] + ' con ' + v[i + 1] + '.';
    }
    function decide(cambiar) {
      if ((v[i] > v[i + 1]) !== cambiar) return api.error(cambiar ? 'Ese par ya está en orden. No hace falta cambiar.' : v[i] + ' es mayor que ' + v[i + 1] + ': están al revés.');
      if (cambiar) { var t = v[i]; v[i] = v[i + 1]; v[i + 1] = t; cambio = true; }
      if (++i >= fin) { if (!cambio || fin === 1) { i = -5; fin = -1; pinta(); nota.textContent = 'Orden final: ' + v.join(', '); apaga(el); return api.listo('¡Ordenadas! Los números grandes “suben” como burbujas.'); } i = 0; fin--; cambio = false; pasada++; }
      api.ok(cambiar ? 'Intercambiados.' : 'Quedan como están.'); pinta();
    }
    el.append(nota, caja, h('div', { class: 'bins b2' }, btn('Intercambiar', function () { decide(true); }, 'bin c0'), btn('Dejar así', function () { decide(false); }, 'bin c1')));
    pinta();
  };

  R.feed = function (el, d, api) {
    var cats = [['Fútbol', '⚽'], ['Música', '🎵'], ['Ciencia', '🔬'], ['Animales', '🐾'], ['Cocina', '🍳'], ['Dibujo', '🎨']], w = cats.map(function () { return 1; }), k = 0;
    var barras = h('div', { class: 'barras' }), feed = h('div', { class: 'feed' }), nota = h('p', { class: 'nota' });
    var elige = function () { var s = w.reduce(function (a, b) { return a + b; }), r = Math.random() * s; for (var i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i; return 0; };
    function pinta() {
      var s = w.reduce(function (a, b) { return a + b; });
      barras.innerHTML = ''; cats.forEach(function (c, i) { var p = Math.round(w[i] / s * 100); barras.append(h('div', { class: 'barra-f' }, h('span', { txt: c[0] }), h('i', {}, h('u', { style: 'width:' + p + '%' })), h('b', { txt: p + ' %' }))); });
      if (k >= 6) { feed.innerHTML = ''; nota.textContent = 'Así quedó lo que te muestra la red.'; var m = w.indexOf(Math.max.apply(0, w)); var pc = function (v) { return Math.round(v / s * 100) + ' %'; }; return api.listo('Cada tema empezó en 17 %. Ahora ' + cats[m][0].toLowerCase() + ' ocupa ' + pc(w[m]) + ' y lo que no tocaste bajó a ' + pc(Math.min.apply(0, w)) + '.'); }
      nota.textContent = 'Elección ' + (k + 1) + ' de 6. ¿Cuál mirás?'; feed.innerHTML = '';
      for (var j = 0; j < 4; j++) (function (i) { feed.append(h('button', { type: 'button', class: 'post', on: { click: function () { w[i] *= 2.3; k++; pinta(); } } }, h('span', { txt: cats[i][1], 'aria-hidden': 'true' }), cats[i][0])); })(k === 0 ? j : elige());
    }
    el.append(nota, feed, h('p', { class: 'nota', txt: 'Lo que el algoritmo cree que te gusta:' }), barras); pinta();
  };

  R.traza = function (el, d, api) {
    var c = h('div', { class: 'codigo' }, d.c.map(function (l) { return h('div', { class: 'linea', txt: l }); }));
    var ins = d.r.map(function (r, i) { return h('input', { id: 'tz' + i, type: 'number', inputmode: 'numeric', autocomplete: 'off' }); });
    var f = h('form', { class: 'traza', on: { submit: function (e) {
      e.preventDefault(); var mal = d.r.filter(function (r, i) { return ins[i].value === '' || +ins[i].value !== r[1]; });
      if (!mal.length) { apaga(el); api.listo('Seguiste el programa paso a paso, como la computadora.'); } else api.error('Revisá “' + mal[0][0] + '”. Leé una línea por vez y anotá cada cambio.');
    } } }, d.r.map(function (r, i) { return h('label', { for: 'tz' + i }, r[0] + ' = ', ins[i]); }), h('button', { class: 'btn', txt: 'Comprobar' }));
    el.append(c, f);
  };

  R.puerta = function (el, d, api) {
    var sel = function (ops, lab) { return h('select', { 'aria-label': lab }, h('option', { value: '', txt: '…' }), ops.map(function (o) { return h('option', { value: o, txt: o }); })); };
    var p = d.a.map(function (a, i) { return { a: a, op: sel(['>', '<', '='], 'Operador ' + (i + 1)), v: sel(d.val[i], 'Valor ' + (i + 1)) }; }), conj = p.length > 1 ? sel(['y', 'o'], 'Conector') : null;
    if (d.a[0] === 'nivel') p[0].op.append(h('option', { value: '>=', txt: '≥' }));
    var linea = h('div', { class: 'cond' }, h('b', { txt: 'si' })); p.forEach(function (x, i) { if (i) linea.append(conj); linea.append(h('span', { class: 'var', txt: x.a }), x.op, x.v); }); linea.append(h('b', { txt: 'entonces abrir puerta' }));
    var gente = h('div', { class: 'gente' });
    function dibuja(res) { gente.innerHTML = ''; d.gente.forEach(function (g, i) { var k = Object.keys(g[1])[0]; gente.append(h('div', { class: 'per' + (res ? (res[i] === !!g[2] ? ' bien' : ' err') : '') }, h('b', { txt: g[0] }), h('span', { txt: k + ': ' + g[1][k] }), h('small', { txt: res ? (res[i] ? 'Entra' : 'No entra') : (g[2] ? 'Tiene que entrar' : 'Tiene que quedar afuera') }))); }); }
    var ev = function (x, v) { return x === '>' ? v[0] > v[1] : x === '<' ? v[0] < v[1] : x === '>=' ? v[0] >= v[1] : v[0] === v[1]; };
    dibuja();
    el.append(linea, gente, btn('Probar la puerta', function () {
      if (p.some(function (x) { return !x.op.value || !x.v.value; }) || (conj && !conj.value)) return api.ok('Completá todos los espacios.');
      var res = d.gente.map(function (g) { var r = p.map(function (x) { return ev(x.op.value, [g[1][x.a], +x.v.value]); }); return r.length < 2 ? r[0] : conj.value === 'y' ? r[0] && r[1] : r[0] || r[1]; });
      dibuja(res); var m = d.gente.filter(function (g, i) { return res[i] !== !!g[2]; });
      if (!m.length) { apaga(el); api.listo('La condición funciona con todas las personas.'); } else api.error('Con ' + m[0][0] + ' la puerta se equivoca. Ajustá la condición.');
    }, 'btn'));
  };

  /* Entrenamiento: clasificador real de vecino más cercano sobre dos rasgos (color 0 rojo · 0,6 verde · 1 amarillo; forma 0 redonda · 1 alargada) */
  var fruta = function (tipo, col) { return { t: tipo, c: { rojo: 0, verde: 0.6, amarillo: 1 }[col] + (Math.random() - 0.5) * 0.08, f: (tipo ? 0.9 : 0.1) + (Math.random() - 0.5) * 0.08, col: col }; };
  var predice = function (tr, x) { var m = 9, r = 0; tr.forEach(function (e) { var q = Math.hypot(e.c - x.c, (e.f - x.f) * 0.35); if (q < m) { m = q; r = e.t; } }); return r; };
  var HEX = { rojo: '#e5383b', verde: '#58b947', amarillo: '#ffd21f' };
  var dib = function (x) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + (x.t ? '<path d="M8 8c0 16 9 25 25 24 3 0 3-4 0-5C20 27 14 20 13 8c0-3-5-3-5 0z" fill="' + HEX[x.col] + '" stroke="#1b1140" stroke-width="1.6"/>' : '<path d="M20 12c-10-6-16 2-14 12 2 9 8 13 14 10 6 3 12-1 14-10 2-10-4-18-14-12z" fill="' + HEX[x.col] + '" stroke="#1b1140" stroke-width="1.6"/><path d="M20 12c0-4 2-7 5-8" fill="none" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round"/>') + '</svg>';
  };
  var GR = [[0, 'rojo', 'Manzanas rojas'], [0, 'verde', 'Manzanas verdes'], [1, 'amarillo', 'Bananas amarillas'], [1, 'verde', 'Bananas verdes']];
  var prueba = function (tr) { return GR.map(function (g) { var ok = 0; for (var i = 0; i < 10; i++) if (predice(tr, fruta(g[0], g[1])) === g[0]) ok++; return ok * 10; }); };
  var barras = function (res, ant) { return h('div', { class: 'barras' }, GR.map(function (g, i) { return h('div', { class: 'barra-f' + (res[i] < 75 ? ' baja' : '') }, h('span', { txt: g[2] }), h('i', {}, h('u', { style: 'width:' + res[i] + '%' })), h('b', { txt: (ant ? ant[i] + ' → ' : '') + res[i] + ' %' })); })); };
  window._ia = { fruta: fruta, prueba: prueba };
  R.entrena = function (el, d, api) {
    var base = []; if (d.modo !== 'basico') for (var i = 0; i < 6; i++) base.push(fruta(0, 'rojo'), fruta(1, 'amarillo'));
    var muestra = function (l) { return h('div', { class: 'muestras' }, l.map(function (x) { return h('span', { class: 'fr', html: dib(x) }); })); };
    var res = h('div', { 'aria-live': 'polite' });
    if (d.modo === 'sesgo') {
      el.append(h('p', { class: 'nota', txt: 'Datos de entrenamiento:' }), muestra(base), btn('Probar el modelo', function () {
        this.remove(); var r = prueba(base);
        res.append(h('p', { class: 'nota', txt: 'Aciertos con 10 frutas nuevas de cada grupo:' }), barras(r), h('p', { class: 'preg', txt: '¿Con qué grupo es injusto el modelo?' }));
        res.append(h('div', { class: 'ops dos' }, GR.map(function (g) { return btn(g[2], function () { if (g[2] === 'Manzanas verdes') { this.classList.add('bien'); apaga(el); api.listo('Nunca vio una manzana verde. Por el color, la confunde con una banana.'); } else { sacude(this); this.disabled = true; api.error('Mirá la barra más corta.'); } }); })));
      }, 'btn'), res); return;
    }
    var cupo = d.modo === 'basico' ? 6 : 4, eleg = [], antes = d.modo === 'corregir' ? prueba(base) : null;
    var pool = mezcla([].concat.apply([], GR.map(function (g) { return [1, 2, 3].map(function () { return fruta(g[0], g[1]); }); })));
    var nota = h('p', { class: 'nota' }), caja = h('div', { class: 'muestras elige' });
    var pinta = function () { nota.textContent = 'Elegiste ' + eleg.length + ' de ' + cupo + ' ejemplos.'; go.disabled = eleg.length !== cupo; };
    pool.forEach(function (x) { caja.append(h('button', { type: 'button', class: 'fr', 'aria-pressed': 'false', 'aria-label': (x.t ? 'Banana ' : 'Manzana ') + x.col.replace(/o$/, x.col === 'verde' ? 'e' : 'a'), html: dib(x), on: { click: function () { var j = eleg.indexOf(x); if (j > -1) eleg.splice(j, 1); else if (eleg.length < cupo) eleg.push(x); else return api.ok('Ya elegiste ' + cupo + '. Quitá uno para cambiar.'); this.setAttribute('aria-pressed', eleg.indexOf(x) > -1); pinta(); } } })); });
    var go = btn('Entrenar y probar', function () {
      var r = prueba(base.concat(eleg)), prom = r.reduce(function (a, b) { return a + b; }) / 4;
      res.innerHTML = ''; res.append(h('p', { class: 'nota', txt: antes ? 'Aciertos, antes → después:' : 'Aciertos con frutas nuevas: ' + Math.round(prom) + ' %' }), barras(r, antes));
      if (d.modo === 'basico' ? prom >= 90 : Math.min.apply(0, r) >= 75) { apaga(el); api.listo(d.modo === 'basico' ? 'Funciona porque le mostraste todos los colores de cada fruta.' : 'Con datos variados, el modelo es más justo.'); }
      else { var p = r.indexOf(Math.min.apply(0, r)); api.error('Falla con: ' + GR[p][2].toLowerCase() + '. ¿Le mostraste ejemplos de ese grupo?'); }
    }, 'btn');
    if (antes) el.append(h('p', { class: 'nota', txt: 'Ya se entrenó con esto:' }), muestra(base));
    el.append(nota, caja, go, res); pinta();
  };

  R.ficha = function (el, d, api) {
    var g = api.notas(), ins = d.campos.map(function (c, i) { var t = h('textarea', { id: 'fi' + i, rows: 2, maxlength: 240, placeholder: c[1] }); t.value = g[c[0]] || ''; return t; });
    el.append(h('div', {}, d.campos.map(function (c, i) { return h('div', { class: 'campo' }, h('label', { for: 'fi' + i, txt: c[0] }), ins[i]); })), h('p', { class: 'nota', txt: 'Queda guardado en tu carnet, solo en este equipo. No escribas datos personales.' }),
      btn('Guardar en mi carnet', function () {
        var falta = ins.findIndex(function (t) { return t.value.trim().length < 3; });
        if (falta > -1) { ins[falta].focus(); return api.ok('Falta completar: ' + d.campos[falta][0]); }
        var o = {}; d.campos.forEach(function (c, i) { o[c[0]] = ins[i].value.trim(); }); api.guardar(o); apaga(el); api.listo('Guardado. Lo vas a encontrar en tu carnet.');
      }, 'btn'));
  };

  R.sim = function (el, d, api) {
    el.append(h('a', { class: 'btn', href: window.SITIO + d.url, target: '_blank', rel: 'noopener', txt: 'Abrir el simulador ↗' }), h('p', { class: 'nota', txt: 'Se abre en otra pestaña. Cuando termines, volvé acá.' }), btn('Ya practiqué', function () { apaga(el); api.listo('¡Bien! Ahora, una comprobación.'); }, 'btn sec'));
  };
})();
