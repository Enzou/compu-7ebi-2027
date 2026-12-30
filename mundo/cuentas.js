/* CUENTAS: ingreso con código y PIN, y guardado en la planilla del docente.
   La dirección se pone una sola vez en config.js. Si está vacía, Isla Bit funciona como siempre, sin cuentas. */
window.Cuentas = function (api) {
  'use strict';
  var URL_ = window.ISLA_PLANILLA || '', CS = 'isla-bit-sesion', ses = null, ult = '', reloj, turno = null, falla = 0, estado = '';
  if (!/^https:\/\/script\.google\.com\/|^http:\/\/localhost[:/]/.test(URL_)) return null;
  try { ses = JSON.parse(sessionStorage.getItem(CS)); } catch (e) {}
  var pide = function (o) { var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 30000); return fetch(URL_, { method: 'POST', body: JSON.stringify(o), signal: c.signal }).then(function (r) { return r.json(); }).finally(function () { clearTimeout(t); }); };
  var datos = function () { var p = api.perfil(); return { est: p.est, cof: p.cof, traje: p.traje, reg: p.reg || {}, isl: p.isl || {} }; };
  var pon = function (t) { estado = t; api.estado(t); };
  /* junta lo del servidor con lo de este equipo: queda lo mejor de cada uno */
  function junta(d) {
    var p = api.perfil(), k; p.reg = p.reg || {}; for (k in d.est) p.est[k] = Math.max(p.est[k] || 0, d.est[k]);
    for (k in d.reg) { var a = p.reg[k], b = d.reg[k]; p.reg[k] = a ? [Math.max(a[0], b[0]), Math.min(a[1], b[1]), [a[2], b[2]].filter(Boolean).sort()[0] || ''] : b; }
    p.isl = Object.assign({}, p.isl, d.isl);
    d.cof.forEach(function (c) { if (p.cof.indexOf(c) < 0) p.cof.push(c); });
  }
  function entra(c, p) {
    return pide({ a: 'entra', c: c, p: p }).then(function (r) {
      if (!r.ok) return r.e || 'error'; ses = { c: r.c, t: r.t }; sessionStorage.setItem(CS, JSON.stringify(ses));
      var nuevoAca = api.abre(r.c); junta(r.d); if (nuevoAca) api.perfil().traje = r.d.traje; ult = JSON.stringify(r.d); falla = 0; pon('Guardado'); api.listo(); cambio(); return '';
    }, function () { return 'red'; });
  }
  function envia() {
    clearTimeout(reloj); reloj = null; if (!ses) return Promise.resolve(false); if (turno) return turno.then(function () { return envia(); });
    var d = datos(), s = JSON.stringify(d), c = ses.c; if (s === ult) { pon('Guardado'); return Promise.resolve(true); } pon('Guardando…');
    turno = pide({ a: 'guarda', c: c, t: ses.t, d: d }).then(function (r) {
      turno = null; if (!ses || ses.c !== c) return false;
      if (r.ok) { ult = s; falla = 0; if (JSON.stringify(datos()) === s) pon('Guardado'); else cambio(); return true; }
      if (r.e === 'sesion') { ses = null; sessionStorage.removeItem(CS); api.vencio(c); return false; } return otra();
    }, function () { turno = null; return otra(); });
    return turno;
  }
  function otra() { falla++; pon('Sin conexión: se guarda en este equipo'); clearTimeout(reloj); reloj = setTimeout(envia, Math.min(120, 8 * Math.pow(2, falla)) * 1000 * (.8 + Math.random() * .4)); return false; }
  /* se espera unos segundos para juntar cambios y no mandar todo el grupo a la vez */
  function cambio() { if (!ses || reloj || JSON.stringify(datos()) === ult) return; pon('Guardando…'); reloj = setTimeout(envia, 2500 + Math.random() * 3000); }
  addEventListener('pagehide', function () { if (ses && JSON.stringify(datos()) !== ult && navigator.sendBeacon) navigator.sendBeacon(URL_, JSON.stringify({ a: 'guarda', c: ses.c, t: ses.t, d: datos() })); });
  addEventListener('online', function () { if (ses) envia(); });
  /* Islas: una clave abre su isla; al entrar se pregunta cuáles siguen abiertas. */
  var viejo = function (r) { return r.e === 'pedido'; }; /* planilla con el código anterior: sin claves */
  function isla(k) { return pide({ a: 'isla', k: k, c: ses ? ses.c : '' }).then(function (r) { return r.ok ? r.i : { e: r.e || 'error' }; }, function () { return { e: 'red' }; }); }
  function islas(v) { return pide({ a: 'islas', v: v }).then(function (r) { return r.ok ? r.i : viejo(r) ? 'todas' : null; }, function () { return null; }); }
  return { isla: isla, islas: islas, entra: entra, cambio: cambio, envia: envia, quien: function () { return ses && ses.c; }, estado: function () { return estado; }, sigue: function () { if (ses) { api.abre(ses.c); ult = ''; pon('Guardando…'); envia(); } },
    sale: function () { var fin = function () { ses = null; ult = ''; clearTimeout(reloj); reloj = null; sessionStorage.removeItem(CS); }; return Promise.race([envia(), new Promise(function (r) { setTimeout(r, 6000, false); })]).then(function (ok) { fin(); return ok; }, function () { fin(); return false; }); } };
};
