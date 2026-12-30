/**
 * ISLA BIT · Planilla de estudiantes y resultados
 * Se pega en Extensiones → Apps Script de una planilla de Google Sheets.
 * Los datos quedan solo en esa planilla. Al sitio web se le devuelve únicamente
 * el progreso de quien entra con su código y PIN: nunca nombres ni datos de otros.
 * @OnlyCurrentDoc  (el permiso alcanza solo a esta planilla, no al resto de tu Drive)
 */
var MISIONES = [
  ["i1","Aterrizaje","Módulo introductorio","1","¿Qué es la Ciencia de la Computación?"],
  ["i2","Tu equipamiento","Módulo introductorio","2","Matriz FODA como estudiantes"],
  ["m1a","Rastro en la arena","1. Ciudadanía digital","3","Identidad y huella digital"],
  ["m1b","La bóveda","1. Ciudadanía digital","3","Datos personales y sensibles"],
  ["m1c","El impostor","1. Ciudadanía digital","3","Correo electrónico y phishing"],
  ["m1d","Torre de la verdad","1. Ciudadanía digital","4","Verificar información"],
  ["m1e","Escuadrón de cuidado","1. Ciudadanía digital","4","Redes sociales y riesgos en línea"],
  ["m2a","Carga y descarga","2. Dispositivos e Internet","5","Entrada, proceso, salida y almacenamiento"],
  ["m2b","La sala de máquinas","2. Dispositivos e Internet","5 y 6","Hardware, software y sistema operativo"],
  ["m2c","Museo hundido","2. Dispositivos e Internet","6","Hitos de la historia de la computación"],
  ["m2d","Red de muelles","2. Dispositivos e Internet","7","Redes: dispositivos, red local e Internet"],
  ["m2e","Entrega urgente","2. Dispositivos e Internet","8","IP, DNS y el viaje de un mensaje"],
  ["m2f","Isla chatarra","2. Dispositivos e Internet","9","Ciclo de vida, obsolescencia y basura electrónica"],
  ["m3a","Cristales 0 y 1","3. Datos e información","10","Sistema binario"],
  ["m3b","Mochila sin espacio","3. Datos e información","11","Unidades de información"],
  ["m3c","Mural de píxeles","3. Datos e información","12","Imágenes pixelares y vectoriales"],
  ["m3d","El archivo de cristal","3. Datos e información","13","Bases de datos"],
  ["m3e","Permiso denegado","3. Datos e información","13","Permisos, Ley 18.331 y URCDP"],
  ["m4a","La cafetería interplanetaria","4. Algoritmos","14","Descomposición, patrones y abstracción"],
  ["m4b","El robot literal","4. Algoritmos","15","Algoritmos: partes y características"],
  ["m4c","Cofre entre 63","4. Algoritmos","16","Búsqueda lineal y binaria"],
  ["m4d","Columnas en burbuja","4. Algoritmos","16","Ordenamiento"],
  ["m4e","La tormenta te conoce","4. Algoritmos","16","Algoritmos de recomendación"],
  ["m5a","Primeros bloques","5. Programación","17","Programa, lenguaje y secuencias"],
  ["m5b","Contador de puntos","5. Programación","18","Variables y tipos de datos"],
  ["m5c","Cruce de decisiones","5. Programación","19","Estructuras selectivas"],
  ["m5d","Portero lógico","5. Programación","20","Expresiones lógicas y operadores"],
  ["m5e","Bucle infinito","5. Programación","21","Estructuras iterativas"],
  ["m5f","Caza de bugs","5. Programación","22","Integración y depuración"],
  ["m5g","Torneo Bebras","5. Programación","12 y 23","Desafíos al estilo Bebras"],
  ["m5h","Taller de creadores","5. Programación","24 a 26","Proyecto, autoría, licencias e IA"],
  ["m5i","Tres caminos","5. Programación","27","Programar con reglas, con datos y con IA"],
  ["m6a","¿Piensa la máquina?","6. Inteligencia artificial","28","Qué es la IA. Aprendizaje automático y Big Data"],
  ["m6b","Entrená a tu bot","6. Inteligencia artificial","29","Datos, patrones y modelos"],
  ["m6c","Datos torcidos","6. Inteligencia artificial","30","Sesgos: ver dónde falla"],
  ["m6d","Bot justo","6. Inteligencia artificial","31","Corregir un modelo sesgado"],
  ["m6e","¿Real o generado?","6. Inteligencia artificial","32","IA generativa, uso responsable y deepfakes"],
  ["m7a","Plan de vuelo","7. Proyecto final","33","Elección del problema, equipo y plan"],
  ["m7b","Motor versión 1","7. Proyecto final","34","Algoritmo y primera versión"],
  ["m7c","Banco de pruebas","7. Proyecto final","35","Pruebas, mejoras y documentación"],
  ["m7d","¡Despegue!","7. Proyecto final","36","Defensa, muestra y cierre"],
  ["k1","Foto de la isla","Mochila de recursos digitales","","Capturas de pantalla"],
  ["k2","Cada cosa en su formato","Mochila de recursos digitales","","Formatos de archivo"],
  ["k3","Correo aéreo","Mochila de recursos digitales","","Correo electrónico"],
  ["k4","Inventario ordenado","Mochila de recursos digitales","","Carpetas y archivos"],
  ["k5","Base en la nube","Mochila de recursos digitales","","Google Drive"]
];
var ISLAS = [
  ["intro","Plaza Partida","Módulo introductorio"],
  ["m1","Fuerte Firewall","1. Ciudadanía digital"],
  ["m2","Puerto Paquete","2. Dispositivos e Internet"],
  ["m3","Barranco Binario","3. Datos e información"],
  ["m4","Altos Algoritmo","4. Algoritmos"],
  ["m5","Barrio Bloque","5. Programación"],
  ["m6","Nevado Neuronal","6. Inteligencia artificial"],
  ["m7","Volcán Victoria","7. Proyecto final"]
];
var TOTAL_COFRES = 64, TOTAL_TRAJES = 16, SITIO = 'https://enzou.github.io/compu-7ebi-2027/mundo/';
var H_EST = ['Código', 'PIN', 'Nombre', 'Grupo', 'Activo'];
var H_RES = ['Código', 'Nombre', 'Grupo', 'Nivel', 'XP', 'Misiones', 'Estrellas', 'Cofres', 'Última vez'];
var H_DET = ['Código', 'Nombre', 'Grupo', 'Módulo', 'Semana', 'Misión', 'Tema', 'Estrellas', 'Veces jugada', 'Menor cantidad de errores', 'Primera vez'];

var H_ISL = ['Isla', 'Unidad', 'Clave', 'Habilitada'];

/* ───────── Menú ───────── */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Isla Bit')
    .addItem('1. Preparar la planilla', 'preparar')
    .addItem('2. Generar códigos y PIN', 'generarCodigos')
    .addItem('3. Tarjetas para imprimir', 'tarjetas')
    .addSeparator()
    .addItem('Cambiar las claves de las islas', 'cambiarClaves')
    .addSeparator()
    .addItem('Actualizar resultados', 'actualizar')
    .addItem('Descargar CSV', 'descargarCsv')
    .addSeparator()
    .addItem('Desbloquear códigos', 'desbloquear')
    .addItem('Borrar resultados de quienes ya no están', 'limpiar')
    .addToUi();
}

function libro_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function hoja_(nombre, titulos) {
  var s = libro_().getSheetByName(nombre);
  if (!s) {
    s = libro_().insertSheet(nombre);
    pon_(s, 1, [titulos]); s.getRange(1, 1, 1, titulos.length).setFontWeight('bold').setBackground('#f6dcc0');
    s.setFrozenRows(1);
  }
  return s;
}
/* Columnas que son texto: evita que Sheets convierta "7-01" en fecha, "7E-01" en número o pierda ceros del PIN. */
var TEXTO = { Islas: [1, 4], Estudiantes: [1, 5], Resultados: [1, 3], Detalle: [1, 7], _Progreso: [1, 2] };
/* Escribe filas desde la fila f. Agranda la hoja si hace falta. */
function pon_(s, f, filas) {
  if (!filas.length) return; var ancho = filas[0].length, x = TEXTO[s.getName()];
  if (s.getMaxRows() < f + filas.length - 1) s.insertRowsAfter(s.getMaxRows(), f + filas.length - 1 - s.getMaxRows());
  if (s.getMaxColumns() < ancho) s.insertColumnsAfter(s.getMaxColumns(), ancho - s.getMaxColumns());
  if (x && f > 1) s.getRange(f, x[0], filas.length, x[1]).setNumberFormat('@');
  s.getRange(f, 1, filas.length, ancho).setValues(filas);
}
function progreso_() { return hoja_('_Progreso', ['Código', 'Datos', 'Actualizado']); }

function preparar() {
  var e = hoja_('Estudiantes', H_EST);
  e.getRange(2, 1, e.getMaxRows() - 1, 5).setNumberFormat('@');
  hojaIslas_(); hoja_('Resultados', titulosRes_()); hoja_('Detalle', H_DET);
  progreso_().hideSheet(); secreto_();
  libro_().setActiveSheet(e);
  SpreadsheetApp.getUi().alert('Listo. En la hoja Islas están las claves. En la hoja Estudiantes completá Nombre y Grupo y después usá "Generar códigos y PIN".');
}

/* Hoja Islas: una fila por unidad. Se juega con la clave; con "no" en Habilitada nadie entra; sin clave, entran todos. */
function hojaIslas_() {
  var s = libro_().getSheetByName('Islas'); if (s) return s;
  s = hoja_('Islas', H_ISL); pon_(s, 2, ISLAS.map(function (i) { return [i[1], i[2], clave_(), 'sí']; }));
  s.setColumnWidth(1, 150); s.setColumnWidth(2, 220); return s;
}
function clave_() {
  var p = ['LUPA', 'NUBE', 'PIXEL', 'ROBOT', 'CABLE', 'MOUSE', 'FARO', 'COMETA', 'TECLA', 'CHIP', 'RADAR', 'PUENTE', 'MAPA', 'CODIGO', 'ANTENA', 'BRUJULA'], n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16);
  return p[n % p.length] + '-' + ('00' + Math.floor(n / 16) % 1000).slice(-3);
}
function islas_() {
  var s = libro_().getSheetByName('Islas'), n = s ? s.getLastRow() - 1 : 0, v = n > 0 ? s.getRange(2, 1, n, 4).getValues() : [];
  return ISLAS.map(function (i) {
    var f = v.filter(function (x) { return limpio_(x[0]) === limpio_(i[1]); })[0];
    return { id: i[0], clave: f ? limpio_(f[2]) : '', abierta: !!f && !/^no$/i.test(String(f[3]).trim()) };
  });
}
function cambiarClaves() {
  var ui = SpreadsheetApp.getUi(); if (ui.alert('Todas las islas van a tener una clave nueva y las anteriores dejan de servir. El avance no se pierde. ¿Seguimos?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var s = hojaIslas_(), n = s.getLastRow() - 1; s.getRange(2, 3, n, 1).setValues(s.getRange(2, 1, n, 1).getValues().map(function () { return [clave_()]; })); aviso_('Listo. Las claves nuevas están en la hoja Islas.');
}

function generarCodigos() {
  var s = hoja_('Estudiantes', H_EST), n = s.getLastRow() - 1; if (n < 1) return aviso_('Primero completá Nombre y Grupo.');
  var r = s.getRange(2, 1, n, 5), v = r.getValues(), usados = {}, nuevos = 0;
  v.forEach(function (f) { if (f[0]) usados[limpio_(f[0])] = true; });
  v.forEach(function (f) {
    if (!String(f[2]).trim() && !String(f[3]).trim()) return;
    if (!f[0]) { var g = (limpio_(f[3]) || 'E').replace(/^(?=\d)/, 'G'), /* G7E-01: Excel lee 7E-01 como número */
      i = 1, c; do { c = g + '-' + ('0' + i++).slice(-2); } while (usados[limpio_(c)]); usados[limpio_(c)] = true; f[0] = c; nuevos++; }
    if (!f[1]) f[1] = pin_(); if (f[4] === '') f[4] = 'sí';
  });
  pon_(s, 2, v); aviso_(nuevos + ' códigos nuevos. Los que ya existían no cambiaron.');
}
function pin_() { var p; do { p = ('000' + (parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 10000)).slice(-4); } while (/^(\d)\1+$/.test(p) || p === '1234' || p === '4321'); return p; }
function aviso_(t) { SpreadsheetApp.getUi().alert(t); }
function limpio_(t) { return String(t).toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, ''); }

function estudiantes_() {
  var s = hoja_('Estudiantes', H_EST), n = s.getLastRow() - 1; if (n < 1) return [];
  return s.getRange(2, 1, n, 5).getValues().filter(function (f) { return f[0]; }).map(function (f) {
    return { codigo: String(f[0]), id: limpio_(f[0]), pin: ('000' + String(f[1]).trim()).slice(-4), sinPin: !String(f[1]).trim(), nombre: String(f[2]), grupo: String(f[3]), activo: !/^no$/i.test(String(f[4]).trim()) };
  });
}

/* ───────── Pedidos del sitio ───────── */
function doGet() { return json_({ ok: true, isla: 'Isla Bit' }); }
function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);
    if (p.a === 'entra') return json_(entra_(p));
    if (p.a === 'guarda') return json_(guarda_(p));
    if (p.a === 'isla') return json_(isla_(p));
    if (p.a === 'islas') return json_({ ok: true, i: abiertas_(p.v || {}) });
    return json_({ ok: false, e: 'pedido' });
  } catch (x) { console.error(x); return json_({ ok: false, e: 'error' }); }
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function entra_(p) {
  var id = limpio_(p.c || '').slice(0, 20), cache = CacheService.getScriptCache(), k = 'mal' + id, mal = +cache.get(k) || 0;
  if (mal >= 10) return { ok: false, e: 'bloqueado' };
  var est = estudiantes_().filter(function (x) { return x.id === id; })[0];
  if (!est || est.sinPin || !est.activo || est.pin !== String(p.p || '').trim()) { cache.put(k, String(mal + 1), 1800); return { ok: false, e: 'datos' }; }
  cache.remove(k);
  return { ok: true, c: est.codigo, t: firma_(est, Date.now() + 12 * 3600e3), d: lee_(est.id).d };
}
/* Pase de una isla: vale mientras no cambien su clave. */
function pase_(i) { return i.clave ? Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('isla|' + i.id + '|' + i.clave, secreto_())).slice(0, 16) : 'libre'; }
function abiertas_(v) { var o = {}; islas_().forEach(function (i) { var p = pase_(i); if (i.abierta && (!i.clave || v[i.id] === p)) o[i.id] = p; }); return o; }
function isla_(p) {
  var k = limpio_(p.k || '').slice(0, 30), q = limpio_(p.c || '').slice(0, 20), cache = CacheService.getScriptCache(), c = 'isla' + q, mal = +cache.get(c) || 0;
  if (mal >= (q ? 20 : 300)) return { ok: false, e: 'bloqueado' }; /* sin cuenta el límite es de todo el grupo */
  var i = islas_().filter(function (x) { return k && x.clave === k; });
  if (!i.length) { cache.put(c, String(mal + 1), 600); return { ok: false, e: 'datos' }; }
  i = i.filter(function (x) { return x.abierta; }); if (!i.length) return { ok: false, e: 'cerrada' };
  var v = {}; i.forEach(function (x) { v[x.id] = pase_(x); }); return { ok: true, i: v };
}
function secreto_() { var q = PropertiesService.getScriptProperties(), s = q.getProperty('secreto'); if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); q.setProperty('secreto', s); } return s; }
function firma_(est, hasta) { return hasta + '.' + Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(est.id + '|' + est.pin + '|' + hasta, secreto_())); }
function guarda_(p) {
  var id = limpio_(p.c || ''), est = estudiantes_().filter(function (x) { return x.id === id; })[0], hasta = +String(p.t || '').split('.')[0];
  if (!est || !est.activo || !(hasta > Date.now()) || firma_(est, hasta) !== p.t) return { ok: false, e: 'sesion' };
  var nuevo = valida_(p.d || {}), candado = LockService.getScriptLock();
  if (!candado.tryLock(20000)) return { ok: false, e: 'ocupado' };
  try {
    var x = lee_(id), d = junta_(x.d, nuevo), s = progreso_(), ahora = new Date();
    pon_(s, x.fila || s.getLastRow() + 1, [[id, JSON.stringify(d), ahora]]);
    escribeRes_(est, d, ahora); SpreadsheetApp.flush();
    return { ok: true, d: d };
  } finally { candado.releaseLock(); }
}
function lee_(id) {
  var s = progreso_(), n = s.getLastRow() - 1; if (n < 1) return { fila: 0, d: valida_({}) };
  var v = s.getRange(2, 1, n, 2).getValues();
  for (var i = 0; i < n; i++) if (String(v[i][0]) === id) return { fila: i + 2, d: valida_(JSON.parse(v[i][1] || '{}')) };
  return { fila: 0, d: valida_({}) };
}
/* Solo entran números dentro de rango y misiones que existen. */
function valida_(d) {
  var o = { est: {}, cof: [], traje: 0, reg: {}, isl: {} }, ent = function (x, a, b) { x = Math.floor(+x); return x >= a ? Math.min(x, b) : a; };
  MISIONES.forEach(function (m) {
    var e = ent((d.est || {})[m[0]], 0, 3), r = (d.reg || {})[m[0]]; if (!e) return; o.est[m[0]] = e;
    if (Array.isArray(r)) o.reg[m[0]] = [ent(r[0], 1, 999), ent(r[1], 0, 999), /^\d{4}-\d\d-\d\d$/.test(r[2]) ? r[2] : ''];
  });
  (Array.isArray(d.cof) ? d.cof : []).forEach(function (c) { if (c === Math.floor(c) && c >= 0 && c < TOTAL_COFRES && o.cof.indexOf(c) < 0) o.cof.push(c); });
  ISLAS.forEach(function (i) { var x = (d.isl || {})[i[0]]; if (typeof x === 'string' && /^[\w-]{4,24}$/.test(x)) o.isl[i[0]] = x; });
  o.traje = ent(d.traje, 0, TOTAL_TRAJES - 1); return o;
}
/* Nunca se pierde avance: queda lo mejor de cada lado. */
function junta_(a, b) {
  var o = { est: {}, cof: a.cof.slice(), traje: b.traje, reg: {}, isl: {} };
  MISIONES.forEach(function (m) {
    var k = m[0], e = Math.max(a.est[k] || 0, b.est[k] || 0), x = a.reg[k], y = b.reg[k]; if (!e) return; o.est[k] = e;
    if (x && y) o.reg[k] = [Math.max(x[0], y[0]), Math.min(x[1], y[1]), [x[2], y[2]].filter(Boolean).sort()[0] || '']; else if (x || y) o.reg[k] = x || y;
  });
  ISLAS.forEach(function (i) { var x = b.isl[i[0]] || a.isl[i[0]]; if (x) o.isl[i[0]] = x; });
  b.cof.forEach(function (c) { if (o.cof.indexOf(c) < 0) o.cof.push(c); }); return o;
}

/* ───────── Resultados ───────── */
function titulosRes_() { return H_RES.concat(MISIONES.map(function (m) { return m[1]; })); }
function filaRes_(est, d, cuando) {
  var n = 0, s = 0, xp = d.cof.length * 15; for (var k in d.est) { n++; s += d.est[k]; xp += 60 + 20 * d.est[k]; }
  return [est.codigo, est.nombre, est.grupo, 1 + Math.floor(xp / 250), xp, n, s, d.cof.length, cuando || ''].concat(MISIONES.map(function (m) { return d.est[m[0]] || ''; }));
}
function escribeRes_(est, d, cuando) {
  var s = hoja_('Resultados', titulosRes_()), n = s.getLastRow() - 1, f = 0;
  if (n > 0) s.getRange(2, 1, n, 1).getValues().some(function (v, i) { if (limpio_(v[0]) === est.id) { f = i + 2; return true; } });
  var fila = filaRes_(est, d, cuando); pon_(s, f || n + 2, [fila]);
}
function arma_() {
  var s = progreso_(), n = s.getLastRow() - 1, p = {}, res = [], det = [];
  if (n > 0) s.getRange(2, 1, n, 3).getValues().forEach(function (v) { p[v[0]] = { d: valida_(JSON.parse(v[1] || '{}')), f: v[2] }; });
  estudiantes_().forEach(function (e) {
    var x = p[e.id] || { d: valida_({}), f: '' }; res.push(filaRes_(e, x.d, x.f));
    MISIONES.forEach(function (m) { var r = x.d.reg[m[0]] || ['', '', '']; if (x.d.est[m[0]]) det.push([e.codigo, e.nombre, e.grupo, m[2], m[3], m[1], m[4], x.d.est[m[0]], r[0], r[1], r[2]]); });
  });
  return { res: res, det: det };
}
function actualizar() {
  var candado = LockService.getScriptLock(); candado.waitLock(30000);
  try {
    var a = arma_(); [['Resultados', titulosRes_(), a.res], ['Detalle', H_DET, a.det]].forEach(function (h) {
      var s = hoja_(h[0], h[1]); if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).clearContent();
      pon_(s, 1, [h[1]]); pon_(s, 2, h[2]);
    }); SpreadsheetApp.flush(); return a;
  } finally { candado.releaseLock(); }
}
/* Punto y coma y marca de UTF-8: así Excel en español lo abre bien, con tildes y columnas. */
function csv_(titulos, filas) {
  var zona = Session.getScriptTimeZone();
  return '\ufeff' + [titulos].concat(filas).map(function (f) { return f.map(function (c) {
    if (Object.prototype.toString.call(c) === '[object Date]') c = Utilities.formatDate(c, zona, 'yyyy-MM-dd HH:mm');
    var esTexto = typeof c === 'string'; c = String(c); if (esTexto && /^[=+\-@]/.test(c)) c = "'" + c;
    return /[";\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
}
function descargarCsv() {
  var a = actualizar(), hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var datos = JSON.stringify([['isla-bit-resultados-' + hoy + '.csv', csv_(titulosRes_(), a.res)], ['isla-bit-detalle-' + hoy + '.csv', csv_(H_DET, a.det)]]).replace(/</g, '\\u003c');
  var html = '<style>body{font:16px sans-serif}a{display:block;margin:10px 0;padding:12px;background:#e8883a;color:#fff;text-align:center;text-decoration:none;border-radius:6px}p{margin:4px 0}</style>' +
    '<p><b>Resultados:</b> una fila por estudiante.</p><div id="a"></div><p><b>Detalle:</b> una fila por misión hecha.</p><div id="b"></div>' +
    '<script>var d=' + datos + ';["a","b"].forEach(function(k,i){var l=document.createElement("a");l.href=URL.createObjectURL(new Blob([d[i][1]],{type:"text/csv;charset=utf-8"}));l.download=d[i][0];l.textContent="Descargar "+d[i][0];document.getElementById(k).append(l);});<\/script>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(430).setHeight(260), 'Descargar CSV');
}

function tarjetas() {
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var l = estudiantes_().filter(function (e) { return e.activo && !e.sinPin; }); if (!l.length) return aviso_('Todavía no hay códigos. Usá "Generar códigos y PIN".');
  var html = '<style>body{font:14px sans-serif}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t{border:1px dashed #888;padding:10px;break-inside:avoid}.t b{font-size:20px}@media print{button{display:none}}</style><button onclick="print()">Imprimir</button><div class="g">' +
    l.map(function (e) { return '<div class="t">' + esc(e.nombre) + ' · ' + esc(e.grupo) + '<br>Código <b>' + esc(e.codigo) + '</b> &nbsp; PIN <b>' + esc(e.pin) + '</b><br><small>' + SITIO + '</small></div>'; }).join('') + '</div>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(700).setHeight(520), 'Tarjetas de Isla Bit');
}
function desbloquear() { CacheService.getScriptCache().removeAll(estudiantes_().map(function (e) { return 'mal' + e.id; })); aviso_('Todos los códigos quedaron desbloqueados.'); }
function limpiar() {
  var ui = SpreadsheetApp.getUi(); if (ui.alert('Se borra para siempre el progreso de los códigos que ya no están en la hoja Estudiantes. ¿Seguimos?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var ids = {}; estudiantes_().forEach(function (e) { ids[e.id] = true; }); var s = progreso_(), n = 0;
  for (var i = s.getLastRow(); i > 1; i--) if (!ids[String(s.getRange(i, 1).getValue())]) { s.deleteRow(i); n++; }
  actualizar(); aviso_(n + ' registros borrados.');
}
