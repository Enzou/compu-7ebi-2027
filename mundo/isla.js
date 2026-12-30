/* MUNDO 3D: terreno, construcciones, personaje, cámara y controles. Usa three.min.js (r160, licencia MIT). */
(function () {
  'use strict';
  var PI = Math.PI, L = function (a, b, t) { return a + (b - a) * t; }, cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var semilla = 7, rnd = function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  var hex = function (s) { var n = parseInt(s.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  var mix = function (a, b, t) { return [L(a[0], b[0], t), L(a[1], b[1], t), L(a[2], b[2], t)]; };

  /* ── Terreno (sirve también para el mapa 2D, sin WebGL) ── */
  /* Cada unidad temática es una isla propia. terreno(Q) arma la de la zona Q, centrada en el origen; las demás quedan lejísimos y no influyen. */
  function terreno(Q) {
  var nq = ZONAS.findIndex(function (z) { return z.id === Q; }), R = 72, MED = 84, LEJOS = 1e5, LUG = {}, alt = { intro: 4, m1: 5.5, m2: 1.7, m3: 1.6, m4: 10, m5: 4.6, m6: 11, m7: 7 };
  var piso = { intro: '#7c9a45', m1: '#6f9150', m2: '#dcc79a', m3: '#7b6796', m4: '#5b8a3c', m5: '#a9adb3', m6: '#eef4fa', m7: '#57494c' };
  ZONAS.forEach(function (z, i) {
    var a = i ? (i - 6) * 2 * PI / 7 : 0, d = z.id !== Q ? LEJOS * (i + 1) : { m2: 26, m6: -8, m7: -14 }[z.id] || 0; /* el puerto va contra la costa; la nieve y el volcán dejan lugar a sus cerros */
    LUG[z.id] = { x: Math.sin(a) * d, z: -Math.cos(a) * d, r: i ? 19 : 20, a: a };
  });
  var yo = LUG[Q], camp = Q === 'intro' ? { x: 27, z: -21, r: 9 } : { x: -LEJOS, z: LEJOS, r: 9 }, m7 = LUG.m7, pico = { x: m7.x + Math.sin(m7.a) * 34, z: m7.z - Math.cos(m7.a) * 34 };
  var m6 = LUG.m6, m3 = LUG.m3;
  /* senderos desde el centro hacia la costa, sin pasar por el muelle ni los cerros */
  var tramos = (Q === 'm1' ? [.14, 3.28] : [0, 2.2, -2.2].map(function (g) { return yo.a + PI / 2 + g; })).map(function (g) { return [yo, { x: yo.x + Math.cos(g) * 46, z: yo.z + Math.sin(g) * 46 }]; }); if (Q === 'intro') tramos.push([yo, camp]);
  var dSeg = function (x, z, s) { var a = s[0], b = s[1], dx = b.x - a.x, dz = b.z - a.z, t = cl(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
  var ruido = function (x, z) { return Math.sin(x * .061 + 1.3) * Math.cos(z * .053 - .7) + .5 * Math.sin(x * .13 - z * .11 + 2) + .25 * Math.cos(x * .27 + z * .23); };
  function H(x, z) {
    var d = Math.hypot(x, z), ang = Math.atan2(z, x), borde = R + 5 * Math.sin(ang * (3 + nq % 4) + nq * 1.7) + 3 * Math.sin(ang * (7 + nq % 3) + nq), t = ss(borde, borde - 24, d);
    var h = 5.2 + 2.3 * ruido(x, z);
    h += 15 * Math.exp(-(Math.pow(x - m6.x + 26, 2) + Math.pow(z - m6.z + 16, 2)) / 190) + 20 * Math.exp(-(Math.pow(x - m6.x - 20, 2) + Math.pow(z - m6.z + 24, 2)) / 170);
    var dm3 = Math.hypot(x - m3.x, z - m3.z); h += 8 * ss(19, 27, dm3) * ss(42, 30, dm3) * (0.6 + .4 * Math.sin(Math.atan2(z - m3.z, x - m3.x) * 3));
    ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < p.r + 16) h = L(h, alt[q.id], ss(p.r + 16, p.r, e)); });
    var ec = Math.hypot(x - camp.x, z - camp.z); if (ec < 18) h = L(h, 4.6, ss(18, 9, ec));
    h = L(-5, h, t);
    var v = Math.hypot(x - pico.x, z - pico.z); if (v < 25) { var c = 27 * Math.pow(1 - v / 25, 1.25); if (v < 5) c = Math.min(c, 17.5 - (5 - v) * .7); h = Math.max(h, 2 + c); }
    return h;
  }
  var A = hex('#7f9c42'), Bv = hex('#567f35'), AR = hex('#e6d3a6'), RO = hex('#847a74'), CAM = hex('#b3956a'), NI = hex('#eef4fa'), LAV = hex('#3a3033'), FO = hex('#a8b79a');
  var pisoC = {}; Object.keys(piso).forEach(function (k) { pisoC[k] = hex(piso[k]); });
  function colorT(x, z, h) {
    var c = mix(A, Bv, cl(.5 + .5 * ruido(x * 1.7, z * 1.7), 0, 1)), k;
    ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < 62) c = mix(c, pisoC[q.id], ss(q.id === 'intro' ? 30 : 60, 26, e)); });
    if (h > 14 && Q === 'm6') c = mix(c, NI, ss(14, 17, h));
    k = 9; tramos.forEach(function (s) { k = Math.min(k, dSeg(x, z, s)); }); if (k < 3) c = mix(c, CAM, ss(3, 2, k) * .85);
    if (h < 1.5) c = mix(AR, c, ss(.7, 1.5, h)); if (h < 0) c = mix(FO, AR, ss(-2.2, 0, h));
    var v = Math.hypot(x - pico.x, z - pico.z); if (v < 25 && h > 2.4) c = mix(LAV, RO, .15 + .3 * Math.abs(Math.sin(Math.atan2(z - pico.z, x - pico.x) * 7)));
    if (v < 4.6) c = hex('#ff7a1a');
    return c;
  }
  /* Cuánto hay de arena, nieve, camino y roca en cada punto (el resto es pasto) */
  function pesos(x, z, h) {
    var a = ss(1.7, .8, h), n = 0, c = 0, ro = 0, k = 9, q = function (id) { return ss(id === 'm5' || id === 'm3' ? 36 : 56, 22, Math.hypot(x - LUG[id].x, z - LUG[id].z)); };
    tramos.forEach(function (s) { k = Math.min(k, dSeg(x, z, s)); }); c = Math.max(ss(3, 1.8, k), q('m5'), q('m3') * .85); a = Math.max(a, q('m2')); n = q('m6'); if (h > 14 && Q === 'm6') n = Math.max(n, ss(14, 17, h)); if (k < 3) n *= 1 - ss(3, 1.8, k) * .7;
    var v = Math.hypot(x - pico.x, z - pico.z); ro = Math.max(q('m7') * .75, v < 26 && h > 2.4 ? 1 : 0); if (ro > .5) { a = n = 0; c *= .4; } if (h < 0) { a = 1; c = n = ro = 0; }
    var s = a + n + c + ro; return s > 1 ? [a / s, n / s, c / s, ro / s] : [a, n, c, ro];
  }
  /* Posición de misiones y cofres */
  var PUN = {};
  ZONAS.forEach(function (q, i) { if (q.id !== Q) return;
    var l = MISIONES.filter(function (m) { return m.z === q.id && !m.mochila; }), p = LUG[q.id], r = l.length > 6 ? 14 : 12.5;
    l.forEach(function (m, j) { var a = i * .9 + j * 2 * PI / l.length + (q.id === 'intro' ? 1.2 : 0); PUN[m.id] = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; });
  });
  if (Q === 'intro') MISIONES.filter(function (m) { return m.mochila; }).forEach(function (m, j) { var a = j * 2 * PI / 5 + .3; PUN[m.id] = { x: camp.x + Math.cos(a) * 6.5, z: camp.z + Math.sin(a) * 6.5 }; });

  function pintaMapa(cv) {
    var n = cv.width, g = cv.getContext('2d'), im = g.createImageData(n, n), K = 2 * MED / n;
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var x = (i - n / 2) * K, z = (j - n / 2) * K, h = H(x, z), c, o = (j * n + i) * 4;
      if (h < -.2) c = mix(hex('#1c6fe0'), hex('#4fd2f0'), ss(-5, -.2, h)); else { c = colorT(x, z, h); var s = cl(1 + (h - H(x + 1.6, z + 1.6)) * .22, .62, 1.3); c = [c[0] * s, c[1] * s, c[2] * s]; }
      im.data[o] = c[0] * 255; im.data[o + 1] = c[1] * 255; im.data[o + 2] = c[2] * 255; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  return { id: Q, R: R, MED: MED, H: H, LUG: LUG, PUN: PUN, alt: alt, camp: camp, pico: pico, tramos: tramos, dSeg: dSeg, colorT: colorT, pesos: pesos, pintaMapa: pintaMapa, pct: function (x, z) { return [50 + x / MED * 50, 50 + z / MED * 50]; } };
  }
  /* Isla que se carga: la del enlace (?isla=, ?zona= o ?mision=), la última elegida o la primera */
  var Q = (function () {
    var u = new URLSearchParams(location.search), m = MISIONES.find(function (m) { return m.id === u.get('mision'); }), g; try { g = localStorage.getItem('isla-bit-isla'); } catch (e) {}
    return [m && m.z, u.get('zona'), u.get('isla'), g, 'intro'].find(function (k) { return ZONAS.some(function (z) { return z.id === k; }); });
  })();
  var TE = terreno(Q), H = TE.H, LUG = TE.LUG, PUN = TE.PUN, alt = TE.alt, camp = TE.camp, pico = TE.pico, tramos = TE.tramos, dSeg = TE.dSeg, colorT = TE.colorT, pesos = TE.pesos, LADO = 200;
  var ZS = ZONAS.filter(function (z) { return z.id === Q; }), MIS = MISIONES.filter(function (m) { return m.z === Q; });
  var Isla = window.Isla = { id: Q, terreno: terreno, H: H, LUG: LUG, PUN: PUN, MED: TE.MED, camp: camp, pintaMapa: TE.pintaMapa, pct: TE.pct };

  /* Texturas propias (carpeta texturas). Si alguna falla, el mundo se ve con colores lisos. */
  Isla.carga = function () {
    var T = window.THREE, X = Isla.tex = {}, img = function (n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'texturas/' + n + '.webp'; }); };
    var capas = function (i) { var c = document.createElement('canvas'), n = i.height / 512, g; c.width = 512; c.height = i.height; g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); var t = new T.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, 512, i.height).data.buffer), 512, 512, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    var lisa = function () { var t = new T.DataArrayTexture(new Uint8Array(48).fill(127), 1, 1, 12); t.needsUpdate = true; return t; };
    return Promise.all([img('color').then(capas).catch(lisa), img('altura').then(capas).catch(lisa), img('agua').catch(function () { return null; }), img('follaje').catch(function () { return null; })]).then(function (a) { X.col = a[0]; X.alt = a[1]; var d = X.alt.image, k = document.createElement('canvas'), n = k.width = k.height = d.width; if (n > 1) k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.data.buffer, n * n * 40, n * n * 4), n, n), 0, 0); X.tela = new T.CanvasTexture(k); X.tela.wrapS = X.tela.wrapT = T.RepeatWrapping; X.tela.repeat.set(2, 2); [['agua', 2], ['foll', 3]].forEach(function (k) { var t = X[k[0]] = new T.Texture(a[k[1]] || document.createElement('canvas')); if (k[1] === 3) t.colorSpace = T.SRGBColorSpace; else t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; }); });
  };

  /* ── Desde acá, WebGL ── */
  Isla.crear = function (canvas, cb) {
    var T = window.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1;
    var esc = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .1, 700); esc.fog = new T.Fog('#b4d0e4', 85, 270);
    var hemis = [], luzS = function (s, sombra) {
      var hm = new T.HemisphereLight('#cfe3f7', '#7d7455', .75); hemis.push(hm); s.add(hm); var d = new T.DirectionalLight('#fff0d6', 3.4); d.position.set(38, 60, 26);
      if (sombra) { d.castShadow = true; d.shadow.mapSize.set(2048, 2048); var c = d.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 5; c.far = 170; d.shadow.bias = -.0012; d.shadow.normalBias = .05; }
      s.add(d, d.target); return d;
    };
    var sol = luzS(esc, true);

    /* Materiales con textura en capas: 0 hormigón, 1 madera, 2 ladrillo, 3 piedra, 4 chapa, 5 pasto, 6 tierra, 7 arena, 8 roca, 9 nieve, 10 tela, 11 corteza, 12 dorado */
    var X_ = Isla.tex, uT = { value: 0 }, uJ = { value: new T.Vector3() }, pares = [];
    var BUMP = 'vec3 relieve(vec3 n,vec2 dh){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a);return normalize(abs(d)*n-sign(d)*(dh.x*a+dh.y*b));}';
    var cambia = function (s, u, vs1, vs2, fs1, col, nor, rug) {
      for (var k in u) s.uniforms[k] = u[k]; s.vertexShader = vs1 + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vs2);
      s.fragmentShader = fs1 + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + col).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (nor || '')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (rug || '')); if (nor) s.fragmentShader = s.fragmentShader.replace('void main() {', BUMP + '\nvoid main() {');
    };
    /* par de materiales: el primero para calidad alta, el segundo liviano */
    var par = function (op, comp) { var o = Object.assign({ vertexColors: true }, op), l = Object.assign({}, o); delete l.roughness; delete l.metalness; delete l.envMapIntensity; var a = new T.MeshStandardMaterial(Object.assign({ roughness: .9 }, o)), b = new T.MeshLambertMaterial(l); if (comp) { a.onBeforeCompile = function (s) { comp(s, true); }; b.onBeforeCompile = function (s) { comp(s, false); }; var k = comp.toString().length + '-' + Math.random(); a.customProgramCacheKey = function () { return k + 'a'; }; b.customProgramCacheKey = function () { return k + 'b'; }; } return { a: a, b: b }; };
    var cal = (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 2, malla = function (g, p, n) { var m = n ? new T.InstancedMesh(g, cal > 1 ? p.a : p.b, n) : new T.Mesh(g, cal > 1 ? p.a : p.b); if (p.a) { pares.push([m, p]); } return m; };
    var compObra = function (s, alta) {
      cambia(s, { uC: { value: X_.col }, uA: { value: X_.alt } }, 'attribute float capa;varying float vC;varying vec3 vP,vN2;\n', 'vC=capa;vP=position;vN2=normal;',
        'uniform mediump sampler2DArray uC,uA;varying float vC;varying vec3 vP,vN2;const float ES[13]=float[13](.27,.5,.5,.27,.3,1.5,.3,.3,.3,.3,2.6,.7,1.);\n',
        'vec3 an=abs(vN2);vec2 tu=an.y>an.x&&an.y>an.z?vP.xz:an.x>an.z?vP.zy:vP.xy;int ci=int(vC+.5);float cf=float(min(ci,11));tu*=ES[ci];vec3 tx=texture(uC,vec3(tu,cf)).rgb*2.;if(ci<12)diffuseColor.rgb*=ci==4||ci==2?tx:mix(vec3(dot(tx,vec3(.3,.6,.1))),tx,.35)*vec3(1.03,1.,.96);',
        alta ? '{float h0=texture(uA,vec3(tu,cf)).r;vec2 ex=dFdx(tu),ey=dFdy(tu);float kx=max(1.,.004/length(ex)),ky=max(1.,.004/length(ey));vec2 dh=vec2((texture(uA,vec3(tu+ex*kx,cf)).r-h0)/kx,(texture(uA,vec3(tu+ey*ky,cf)).r-h0)/ky);normal=relieve(normal,dh*.04/max(ES[ci],.25)*(ci==10?.05:ci==12?.0:ci==0?.14:ci==5?.45:ci==4?.5:1.));}' : '', alta ? 'roughnessFactor=ci==4?.42:ci==10?.95:ci==12?.24:roughnessFactor;metalnessFactor=ci==12?.9:ci==4?.35:0.;' : '');
    };
    var mat = par({}, compObra), matL = { a: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) }, vidrio = par({ roughness: .07, metalness: .85, envMapIntensity: 1.3 }), piel = par({ roughness: .62 }); matL.b = matL.a;
    /* Constructor: junta muchas piezas en una sola malla con color y material por vértice */
    var DE = { '#8a5a34': 1, '#6b4326': 1, '#b07a45': 1, '#c98d52': 1, '#8a3d08': 1, '#c9674f': 2, '#8f3f30': 2, '#7fb2ea': 3, '#4d7fc4': 3, '#a5cdf7': 3, '#e8cf8f': 3, '#d6b56c': 3, '#c79f55': 3, '#f4e2b0': 3, '#9fb0c8': 4, '#5d6c88': 4, '#2b3563': 4, '#33407a': 4, '#c9d3e6': 4, '#8b93b8': 4, '#5b628a': 4, '#4a5278': 4, '#4a3846': 8 };
    var CN = { '#ff4d6d': '#b0444c', '#3f7bff': '#566f8c', '#27408f': '#39465e', '#1b2a78': '#2c3547', '#24407a': '#2f4560', '#33407a': '#454c5c', '#ff8a1f': '#c4752f', '#1f9bff': '#3d749c', '#22c07a': '#43836a', '#ffd23f': '#d3a53c', '#4c97ff': '#7590ab', '#ffbf00': '#c9a552', '#9966ff': '#857a98', '#59c059': '#7f966e', '#ff8c1a': '#c28a55', '#ff5a3c': '#b04a3c', '#ff9d1f': '#d48b30', '#2fa84f': '#567f45', '#dfe7f7': '#c9c7c1', '#f7f1de': '#d6d0bf', '#e2d7b8': '#c4bba2', '#ffb35c': '#d29a5e', '#8b93b8': '#8b9099', '#5b628a': '#5c626e', '#4a2c7a': '#4b4456', '#b07a45': '#9a7146', '#ff8fa3': '#c2777c', '#7fb2ea': '#a9b4bf', '#4d7fc4': '#8794a3', '#a5cdf7': '#c3ccd4', '#e8cf8f': '#d3c196', '#d6b56c': '#c0a873', '#c79f55': '#b0955e', '#f4e2b0': '#dccfa8', '#c98d52': '#b98a57', '#8a5a34': '#7d5a3a', '#c9674f': '#b56a52', '#8f3f30': '#8a5140', '#4a3846': '#5a4d50' };
    function Obra(luz) {
      var P = [], N = [], C = [], K = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color(), capa = null, ao = .3, hs = {};
      var o = {
        k: function (n) { capa = n; return o; }, ao: function (n) { ao = n; return o; },
        pon: function (g, color, x, y, z, rot, esq) {
          var pa = g.parameters || {}, liso = g.userData.liso || (pa.radialSegments >= 10 || pa.widthSegments >= 10 && pa.heightSegments >= 4 || pa.tubularSegments || pa.capSegments || pa.detail >= 2);
          if (!g.index && liso && pa.detail >= 2) { var pp = g.attributes.position, nn = g.attributes.normal; for (var w = 0; w < pp.count; w++) nn.setXYZ(w, pp.getX(w) / pa.radius, pp.getY(w) / pa.radius, pp.getZ(w) / pa.radius); }
          g = g.index ? g.toNonIndexed() : g; if (!liso) g.computeVertexNormals(); g.computeBoundingBox(); var b = g.boundingBox, a = b.max.y - b.min.y || 1;
          e.set.apply(e, rot || [0, 0, 0]); q.setFromEuler(e); esq = esq || [1, 1, 1]; m.compose(new T.Vector3(x, y, z), q, new T.Vector3(esq[0], esq[1], esq[2])); col.set(!luz && CN[color] || color); col.getHSL(hs); col.setHSL(hs.h, hs.s * .84, hs.l * .97);
          var p = g.attributes.position, ys = [], cp = capa == null ? DE[color] || 0 : capa; for (var i = 0; i < p.count; i++) ys.push((p.getY(i) - b.min.y) / a);
          g.applyMatrix4(m); var n = g.attributes.normal;
          for (i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); var f = 1.03 - ao * (1 - ys[i]); C.push(col.r * f, col.g * f, col.b * f); K.push(cp); }
          return o;
        },
        geo: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('capa', new T.Float32BufferAttribute(K, 1)); return g; },
        caja: function (c, x, y, z, w, a, d, rot) { return o.pon(new T.BoxGeometry(w, a, d), c, x, y + a / 2, z, rot); },
        cil: function (c, x, y, z, r1, r2, a, s, rot) { return o.pon(new T.CylinderGeometry(r1, r2, a, s ? s > 8 ? s * 2 : s : 24), c, x, y + a / 2, z, rot); },
        bola: function (c, x, y, z, r, esq, d) { return o.pon(new T.SphereGeometry(r, 18, 12), c, x, y, z, null, esq); },
        cono: function (c, x, y, z, r, a, s, rot) { return o.pon(new T.ConeGeometry(r, a, s >= 8 ? 20 : s || 8), c, x, y + a / 2, z, rot); }
      };
      return o;
    }
    var roca = function (r, s) { var g = new T.IcosahedronGeometry(r, 4), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + .2 * Math.sin(x * 2.3 + s) * Math.cos(z * 2.9 + s * 2) + .13 * Math.sin(y * 4.7 + x * 3.1 + s) + .06 * Math.sin(x * 9 + z * 8 + s * 3) * Math.cos(y * 8); var c = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); k *= L(1, .84 / c, .45); p.setXYZ(i, x * r * k, y * r * k, z * r * k); } g.deleteAttribute('uv'); g.deleteAttribute('normal'); var mm = {}, id = [], nor = []; for (i = 0; i < p.count; i++) { var ky = [p.getX(i), p.getY(i), p.getZ(i)].map(function (v) { return Math.round(v * 500); }).join(); if (mm[ky] == null) { mm[ky] = nor.length; nor.push(new T.Vector3()); } id.push(mm[ky]); } var A1 = new T.Vector3(), B1 = new T.Vector3(), C1 = new T.Vector3(); for (i = 0; i < p.count; i += 3) { A1.fromBufferAttribute(p, i); B1.fromBufferAttribute(p, i + 1).sub(A1); C1.fromBufferAttribute(p, i + 2).sub(A1); B1.cross(C1); for (var j = 0; j < 3; j++) nor[id[i + j]].add(B1); } var na = new Float32Array(p.count * 3); nor.forEach(function (v) { v.normalize(); }); for (i = 0; i < p.count; i++) nor[id[i]].toArray(na, i * 3); g.setAttribute('normal', new T.BufferAttribute(na, 3)); g.parameters = {}; g.userData.liso = true; return g; };
    var O = Obra(), Z = Obra(true), V = Obra(), cajas = [], circ = [], copas = [];
    /* bloque sólido: se puede chocar y también subirse */
    var solido = function (c, x, y, z, w, a, d) { O.caja(c, x, y, z, w, a, d); cajas.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + a, y]); };
    var redondo = function (x, z, r) { circ.push([x, z, r]); };

    /* Cielo con nubes: se dibuja una sola vez y sirve de fondo y de reflejo */
    (function () {
      var ce = new T.Scene(), sm = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 p;float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(q);q=q*2.03+vec2(17.,9.);a*=.5;}return s;}' +
          'void main(){vec3 d=normalize(p),S=normalize(vec3(.5,.62,.34));float h=max(d.y,0.);vec3 c=mix(vec3(.62,.76,.90),vec3(.23,.45,.82),smoothstep(0.,.3,h));c=mix(c,vec3(.055,.17,.52),smoothstep(.2,.95,h));float s=max(dot(d,S),0.);c+=vec3(1.,.82,.55)*(.28*pow(s,6.)+.5*pow(s,60.));vec3 sol=vec3(1.,.93,.8)*smoothstep(.9988,.9994,s)*30.;' +
          'if(d.y>.015){vec2 q=d.xz/(d.y+.12)*1.15+3.7;float n=fb(q),m=smoothstep(.5,.78,n+.12*fb(q*3.1)-.06),l=clamp((n-fb(q+S.xz*.16))*3.2+.62,0.,1.);vec3 nu=mix(vec3(.50,.58,.70),vec3(1.12,1.08,1.02),l);float f=smoothstep(.015,.16,d.y);c=mix(c,nu,m*f*.92);sol*=1.-m;}c+=sol;if(d.y<0.)c=mix(vec3(.45,.62,.74),vec3(.12,.24,.27),smoothstep(0.,-.25,d.y));gl_FragColor=vec4(c,1.);}' });
      ce.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), sm)); var rt = new T.WebGLCubeRenderTarget(1024, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), tm = ren.toneMapping; ren.toneMapping = T.NoToneMapping; new T.CubeCamera(.1, 50, rt).update(ren, ce); ren.toneMapping = tm; esc.background = rt.texture;
      var pm = new T.PMREMGenerator(ren); Isla._amb = pm.fromScene(ce, 0, .1, 50).texture; esc.environment = Isla._amb; pm.dispose();
    })();
    /* Terreno: mezcla pasto, tierra, arena, nieve y roca según el lugar y la pendiente */
    (function () {
      var n = 160, g = new T.PlaneGeometry(LADO, LADO, n, n); g.rotateX(-PI / 2); var p = g.attributes.position, c = [], w = [], k = new T.Color();
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), h = H(x, z), q = colorT(x, z, h), e = pesos(x, z, h); p.setY(i, h); k.setRGB(q[0], q[1], q[2], T.SRGBColorSpace); c.push(k.r, k.g, k.b); w.push(e[0], e[1], e[2], e[3]); }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('peso', new T.Float32BufferAttribute(w, 4)); g.computeVertexNormals();
      var mt = par({ roughness: .95 }, function (s, alta) {
        cambia(s, { uC: { value: X_.col }, uA: { value: X_.alt } }, 'attribute vec4 peso;varying vec4 vW;varying vec3 vP,vN2;\n', 'vW=peso;vP=position;vN2=normal;',
          'uniform mediump sampler2DArray uC,uA;varying vec4 vW;varying vec3 vP,vN2;float gP[5];float alto(vec2 u){float s=0.;if(gP[0]>.02)s+=gP[0]*texture(uA,vec3(u,5.)).r;if(gP[1]>.02)s+=gP[1]*texture(uA,vec3(u,7.)).r;if(gP[2]>.02)s+=gP[2]*texture(uA,vec3(u,9.)).r;if(gP[3]>.02)s+=gP[3]*texture(uA,vec3(u,6.)).r;if(gP[4]>.02)s+=gP[4]*texture(uA,vec3(u*.6,8.)).r*2.2;return s;}\n',
          'vec2 tu=vP.xz*.31;float ro=max(vW.w,smoothstep(.86,.72,normalize(vN2).y)*(1.-vW.x)*(1.-vW.y*.6));vec4 w4=vW*(1.-ro);w4.w=0.;float m0=texture(uC,vec3(vP.xz*.023,6.)).g*2.;float br=texture(uA,vec3(tu*.7,8.)).r;w4.z=clamp(w4.z+(br-.45)*w4.z*(1.-w4.z)*3.,0.,1.);gP[1]=w4.x;gP[2]=w4.y;gP[3]=w4.z*(1.-w4.x-w4.y);gP[4]=ro;gP[0]=max(0.,1.-gP[1]-gP[2]-gP[3]-gP[4]);' +
          'vec3 tx=vec3(0.);if(gP[0]>.01)tx+=gP[0]*mix(texture(uC,vec3(tu,5.)).rgb,texture(uC,vec3(tu*.23,5.)).rgb,.35);if(gP[1]>.01)tx+=gP[1]*texture(uC,vec3(tu,7.)).rgb;if(gP[2]>.01)tx+=gP[2]*texture(uC,vec3(tu,9.)).rgb;if(gP[3]>.01)tx+=gP[3]*texture(uC,vec3(tu,6.)).rgb;vec3 rr=vec3(0.);if(gP[4]>.01){vec3 an=abs(vN2);an/=an.x+an.y+an.z;rr=texture(uC,vec3(vP.xz*.16,8.)).rgb*an.y+texture(uC,vec3(vP.zy*.16,8.)).rgb*an.x+texture(uC,vec3(vP.xy*.16,8.)).rgb*an.z;}diffuseColor.rgb=diffuseColor.rgb*tx*2.*mix(.72,1.2,clamp(m0*.55,0.,1.))+rr*2.*gP[4]*mix(vec3(.20,.18,.165),diffuseColor.rgb,.45);',
          alta ? '{float h0=alto(tu);vec2 ex=dFdx(tu),ey=dFdy(tu);float kx=max(1.,.004/length(ex)),ky=max(1.,.004/length(ey));vec2 dh=vec2((alto(tu+ex*kx)-h0)/kx,(alto(tu+ey*ky)-h0)/ky);normal=relieve(normal,dh*.13);}' : '');
      });
      var m = malla(g, mt); m.receiveShadow = true; esc.add(m);
    })();
    var agua = (function () {
      var n = 256, d = new Uint8Array(n * n * 4); for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) d[(j * n + i) * 4] = cl((H(((i + .5) / n - .5) * LADO, ((j + .5) / n - .5) * LADO) + 5) / 6, 0, 1) * 255; var pf = new T.DataTexture(d, n, n); pf.minFilter = pf.magFilter = T.LinearFilter; pf.needsUpdate = true;
      var mt = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .09, metalness: 0, transparent: true, envMapIntensity: 1.1 }); mt.onBeforeCompile = function (s) {
        cambia(s, { uF: { value: pf }, uN: { value: X_.agua }, uT: uT }, 'varying vec3 vP;\n', 'vP=(modelMatrix*vec4(position,1.)).xyz;', 'uniform sampler2D uF,uN;uniform float uT;varying vec3 vP;\n',
          'vec2 fu=vP.xz/' + LADO + '.+.5;float pr=(fu.x<0.||fu.y<0.||fu.x>1.||fu.y>1.)?0.:texture2D(uF,fu).r;float hh=pr*6.-5.;vec3 n1=texture2D(uN,vP.xz*.045+uT*vec2(.012,.008)).xyz*2.-1.,n2=texture2D(uN,vP.xz*.13-uT*vec2(.017,-.012)).xyz*2.-1.;vec2 on=(n1.xy+n2.xy*.6)/(1.+length(vViewPosition)*.012);float so=smoothstep(-4.6,-.1,hh);diffuseColor.rgb=mix(vec3(.004,.045,.085),vec3(.03,.27,.27),so*so);float es=smoothstep(-1.25,-.1,hh)*smoothstep(.15,.75,.5+.5*sin(hh*7.-uT*1.1+on.x*2.4))*smoothstep(-.5,.5,on.y+.35)+smoothstep(-.33,-.05,hh+on.x*.12);es=clamp(es,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.92,.93),es*.8);diffuseColor.a=mix(.97,.5,so*so)+es*.35;',
          'normal=normalize((viewMatrix*vec4(normalize(vec3(on.x*.16,1.,on.y*.16)),0.)).xyz);', 'roughnessFactor=mix(.07,.7,es);');
      }; var m = new T.Mesh(new T.CircleGeometry(900, 48), mt); m.rotation.x = -PI / 2; m.position.y = -.15; esc.add(m); return m;
    })();

    /* ── Construcciones por zona ── */
    var y0, X, ZZ; var en = function (id) { X = LUG[id].x; ZZ = LUG[id].z; y0 = alt[id]; };
    var cartelT = function (txt, col) {
      var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 96; g.font = '56px Lilita, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var w = Math.min(500, g.measureText(txt).width);
      g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#0b1550'; g.strokeText(txt, 256, 50, 490); g.fillStyle = col || '#fff'; g.fillText(txt, 256, 50, 490);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    };
    var fuegos = [];
    (function plaza() { if (Q !== 'intro') return;
      en('intro'); O.cil('#dfe7f7', X, y0 - .4, ZZ, 9, 9.6, .8, 32).cil('#3f7bff', X, y0 + .3, ZZ, 7.4, 7.4, .16, 32).cil('#dfe7f7', X, y0 + .38, ZZ, 6.2, 6.2, .14, 32);
      /* computadora gigante */
      solido('#27408f', X, y0, ZZ, 4.4, 1.6, 4.4); O.caja('#f7f1de', X, y0 + 1.6, ZZ, 5.6, 5, 4); O.caja('#e2d7b8', X, y0 + 6.6, ZZ, 5, .5, 3.4); V.caja('#1b2440', X, y0 + 2.5, ZZ + 2.02, 4.5, 3.4, .12).caja('#1b2440', X, y0 + 2.5, ZZ - 2.02, 4.5, 3.4, .12); redondo(X, ZZ, 3.3);
      [1, -1].forEach(function (s) { Z.caja('#4df0ff', X - .95, y0 + 4.2, ZZ + 2.1 * s, .5, .9, .1).caja('#4df0ff', X + .95, y0 + 4.2, ZZ + 2.1 * s, .5, .9, .1); for (var i = -2; i < 3; i++) Z.caja('#4df0ff', X + i * .5, y0 + 3.1 + Math.abs(i) * .22, ZZ + 2.1 * s, .5, .25, .1); });
      O.cil('#c9d3e6', X + 1.6, y0 + 7, ZZ, .08, .1, 2.6, 6); Z.bola('#ff4d6d', X + 1.6, y0 + 9.8, ZZ, .32);
      [[-14, -9, '#ff4d6d'], [-16, 3, '#ffb020'], [-9, -15, '#38b6ff']].forEach(function (t) { var a = X + t[0], b = ZZ + t[1], h = H(a, b); solido('#8a5a34', a, h - .2, b, 3.4, 1.3, 1.6); [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]].forEach(function (k) { O.cil('#6b4326', a + k[0], h, b + k[1], .1, .1, 3, 6); }); for (var i = 0; i < 5; i++) O.caja(i % 2 ? '#ffffff' : t[2], a - 1.6 + i * .8, h + 2.9, b, .8, .22, 2.9, [.12, 0, 0]); });
      for (var i = 0; i < 8; i++) { var an = i * PI / 4 + .4, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b); O.cil('#33407a', a, h, b, .1, .14, 4.4, 6); O.k(10).caja(ZONAS[i].col, a + .75, h + 2.5, b, 1.4, 1.8, .06).k(null); redondo(a, b, .35); }
      /* campamento Mochila */
      var h = 4.6; O.bola('#ff8a1f', camp.x, h + 1.7, camp.z, 1.9, [1, 1.15, .8], 2).bola('#ffb35c', camp.x, h + 1.1, camp.z + 1.2, 1.1, [1.1, .8, .7], 2).caja('#8a3d08', camp.x, h + 3.4, camp.z, .9, .5, .4); O.cil('#8a3d08', camp.x - 1.05, h + .3, camp.z - 1.3, .2, .2, 2.7, 6).cil('#8a3d08', camp.x + 1.05, h + .3, camp.z - 1.3, .2, .2, 2.7, 6); redondo(camp.x, camp.z, 2.3);
    })();
    (function fuerte() { if (Q !== 'm1') return;
      en('m1'); var p = '#7fb2ea', q = '#4d7fc4'; solido(p, X, y0 - .2, ZZ, 7, 5, 7); solido(q, X, y0 + 4.8, ZZ, 5, 3, 5); O.k(1).caja('#6e4d30', X, y0, ZZ + 3.52, 2.1, 3.1, .16).k(4); [.5, 1.6, 2.6].forEach(function (h) { O.caja('#33363c', X, y0 + h, ZZ + 3.6, 2.1, .16, .08); }); O.k(3).caja('#a5cdf7', X - 1.25, y0, ZZ + 3.6, .4, 3.4, .4).caja('#a5cdf7', X + 1.25, y0, ZZ + 3.6, .4, 3.4, .4).caja('#a5cdf7', X, y0 + 3.1, ZZ + 3.6, 2.9, .5, .45).k(null); [-1.9, 1.9].forEach(function (s) { O.k(1).cil('#5a4028', X + s, y0 + 1.9, ZZ + 3.75, .06, .04, .7, 10).k(null); fuegos.push([X + s, y0 + 2.75, ZZ + 3.78]); });
      [-3.2, -1.1, 1.1, 3.2].forEach(function (i) { [-3.2, 3.2].forEach(function (j) { O.caja('#a5cdf7', X + i, y0 + 4.8, ZZ + j, .9, .9, .6).caja('#a5cdf7', X + j, y0 + 4.8, ZZ + i, .6, .9, .9); }); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { var a = X + s[0] * 4.4, b = ZZ + s[1] * 4.4; O.cil(q, a, y0 - .3, b, 1.3, 1.5, 7, 10).cil('#a5cdf7', a, y0 + 6.7, b, 1.6, 1.4, .8, 10).cono('#ff4d6d', a, y0 + 7.5, b, 1.8, 2.8, 10); Z.caja('#ffe98a', a + s[0] * 1.3, y0 + 4, b, .15, 1, .5); redondo(a, b, 1.6); });
      /* escudo con candado */
      var c = y0 + 11; O.cil('#ffffff', X, c - 1.9, ZZ, 2.6, 2.6, .5, 6, [PI / 2, 0, 0]); Z.cil('#38e0ff', X, c - 1.85, ZZ + .15, 2.1, 2.1, .4, 6, [PI / 2, 0, 0]); O.caja('#ffd23f', X, c - 2.7, ZZ + .45, 1.5, 1.2, .4); O.pon(new T.TorusGeometry(.5, .14, 6, 14, PI), '#ffd23f', X, c - 1.5, ZZ + .45);
      for (var i = 0; i < 22; i++) { var an = i * 2 * PI / 22; if (i % 11 < 2) continue; var a = X + Math.cos(an) * 18.5, b = ZZ + Math.sin(an) * 18.5, h = H(a, b); O.caja(i % 2 ? p : q, a, h - .4, b, 4.6, 2.3 + (i % 2) * .5, 1, [0, -an + PI / 2, 0]); redondo(a, b, 1.9); copas.push([a, h + .8, b, 1.7]); }
    })();
    (function puerto() { if (Q !== 'm2') return;
      en('m2'); var C = ['#ff8a1f', '#1f9bff', '#22c07a', '#ff4d6d', '#ffd23f'];
      /* faro-antena */
      for (var i = 0; i < 5; i++) O.cil(i % 2 ? '#ff5a3c' : '#ffffff', X, y0 - .2 + i * 2.2, ZZ, 1.9 - i * .2, 2.1 - i * .2, 2.2, 14); O.cil('#24407a', X, y0 + 10.8, ZZ, 1.7, 1.7, .3, 14); Z.cil('#fff3a0', X, y0 + 11.1, ZZ, .8, .8, 1.3, 10); O.cono('#ff5a3c', X, y0 + 12.4, ZZ, 1.4, 1.5, 12); redondo(X, ZZ, 2.5);
      [[-7, -5, 0], [-7, -5, 1], [-3.6, -8, 0], [7, -4, 0], [7, -4, 1], [7, -4, 2], [5, 7, 0], [-6, 6.5, 0], [-6, 6.5, 1]].forEach(function (k, i) { var c = C[i % 5], a = X + k[0], b = ZZ + k[1], h = y0 - .2 + k[2] * 1.9; O.k(4); solido(c, a, h, b, 5, 1.9, 2.1); O.k(null); for (var j = -2; j < 3; j++) O.k(4).caja(c, a + j * .95, h + .12, b + 1.06, .3, 1.66, .07).caja(c, a + j * .95, h + .12, b - 1.06, .3, 1.66, .07).k(null); [-1, 1].forEach(function (s) { O.k(12); [-.55, -.2, .2, .55].forEach(function (z) { O.cil('#8f959c', a + s * 2.55, h + .1, b + z, .025, .025, 1.7, 10); }); O.k(4).caja(c, a + s * 2.52, h, b, .08, .14, 2.14).caja(c, a + s * 2.52, h + 1.77, b, .08, .14, 2.14).k(null); }); });
      var ax = Math.sin(LUG.m2.a), az = -Math.cos(LUG.m2.a);
      for (i = 0; i < 12; i++) { var a = X + ax * (17 + i * 2.1), b = ZZ + az * (17 + i * 2.1); solido(i % 2 ? '#b07a45' : '#c98d52', a, 1.1, b, 4.4, .35, 4.4); }
      /* barco de paquetes */
      a = X + ax * 40 + 10; b = ZZ + az * 40; O.caja('#24407a', a, -.6, b, 6, 2.4, 14).caja('#ffffff', a, 1.8, b + 4.5, 4.4, 3, 3).caja('#ff8a1f', a, 1.8, b - 1, 2.4, 1.8, 2.4).caja('#22c07a', a, 1.8, b - 4, 2.4, 1.8, 2.4);
      /* torres de servidores */
      [[-13, -12], [13, -11], [14, 9]].forEach(function (k) { var a = X + k[0], b = ZZ + k[1], h = H(a, b); solido('#2b3563', a, h - .3, b, 2.2, 5.5, 2.2); for (var j = 0; j < 7; j++) [1, -1].forEach(function (s) { var c = j % 3 ? '#4dffb0' : '#ffb020', y = h + .5 + j * .7; Z.caja(c, a - .5, y, b + 1.12 * s, .7, .16, .05).caja('#38b6ff', a + .55, y, b + 1.12 * s, .3, .16, .05).caja(c, a + 1.12 * s, y, b - .5, .05, .16, .7).caja('#38b6ff', a + 1.12 * s, y, b + .55, .05, .16, .3); }); });
    })();
    var cristal = function (c, x, y, z, r, a, inc) { V.ao(.45).pon(new T.ConeGeometry(r, a * .35, 5), c, x, y + a * .82, z, inc).pon(new T.CylinderGeometry(r, r * .75, a * .65, 5), c, x, y + a * .325, z, inc); };
    (function barranco() { if (Q !== 'm3') return;
      en('m3'); var c = ['#c65bff', '#7b5bff', '#ff5bd8', '#5bd0ff'];
      [[0, 0, 1.5, 11], [2, 1.3, 1, 7.5], [-1.9, 1, 1.1, 8], [.6, -2, .9, 6], [-1.4, -1.6, .8, 5]].forEach(function (k, i) { cristal(c[i % 4], X + k[0], y0 - .4, ZZ + k[1], k[2], k[3], [0, i, 0]); }); redondo(X, ZZ, 3.2);
      for (var i = 0; i < 24; i++) { var an = i * .2618 + .1, r = 17 + rnd() * 6, a = X + Math.cos(an) * r, b = ZZ + Math.sin(an) * r, t = 1.5 + rnd() * 3; if (tramos.some(function (s) { return dSeg(a, b, s) < 3.5; })) continue; cristal(c[i % 4], a, H(a, b) - .4, b, .35 + t * .12, t, [0, i, 0]); redondo(a, b, .8); }
      /* 0 y 1 gigantes */
      [[-7, -5, 1], [7, -4, 0], [-6.5, 6, 0], [6, 6.5, 1]].forEach(function (k) { var a = X + k[0], b = ZZ + k[1]; O.cil('#4a2c7a', a, y0 - .3, b, 1.7, 2, .8, 8); if (k[2]) Z.caja('#fff3a0', a, y0 + .5, b, .8, 3.4, .8).caja('#fff3a0', a - .55, y0 + 3, b, .7, .7, .8); else Z.pon(new T.TorusGeometry(1.2, .38, 8, 20), '#8ff5ff', a, y0 + 2.4, b, null, [.85, 1.2, 1]); redondo(a, b, 1.6); });
    })();
    (function altos() { if (Q !== 'm4') return;
      en('m4'); var p = ['#e8cf8f', '#d6b56c']; for (var i = 0; i < 5; i++) solido(p[i % 2], X, y0 - .2 + i * 1.3, ZZ, 11 - i * 2, 1.3, 11 - i * 2); solido('#c79f55', X, y0 + 6.3, ZZ, 2.2, 2, 2.2); Z.pon(new T.OctahedronGeometry(1), '#4dff7a', X, y0 + 10.4, ZZ);
      for (i = 0; i < 5; i++) solido('#f4e2b0', X, y0 - .2, ZZ + 6.2 - i, 2.2, .75 + i * 1.3, 1);
      for (i = 0; i < 12; i++) { var an = i * PI / 6 + .26, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b), t = 2 + (i * 7 % 5) * .9; O.cil('#e8cf8f', a, h - .3, b, .65, .75, t, 8).caja('#d6b56c', a, h + t - .3, b, 1.7, .45, 1.7); O.bola('#2fa84f', a + .5, h + t + .3, b, .55); redondo(a, b, .95); }
    })();
    (function barrio() { if (Q !== 'm5') return;
      en('m5'); var C = ['#ff4d6d', '#4c97ff', '#ffbf00', '#9966ff', '#59c059', '#ff8c1a'];
      /* edificios hechos de bloques de código apilados */
      [[0, 0, 5, 4], [-7.5, -5.5, 4, 3], [7, -6, 4.2, 5], [-6.5, 6.5, 4, 2], [7.4, 5.6, 4, 3], [0, -9, 4, 2], [-19, -8, 4.5, 4], [18, -10, 4.5, 3], [19, 4, 4, 5], [-18, 7, 4, 3]].forEach(function (e, k) {
        var a = X + e[0], b = ZZ + e[1], h = H(a, b) - .3; for (var i = 0; i < e[3]; i++) { var w = e[2] * (i % 2 ? .86 : 1), c = C[(k + i) % 6]; solido(c, a, h + i * 2.2, b, w, 2.2, w); O.caja('#d8d2c6', a, h + i * 2.2 + 2.08, b, w + .18, .16, w + .18);
          [1, -1].forEach(function (s) { for (var j = -1; j < 2; j += 2) { var u = w * .24, y = h + i * 2.2 + .72, vx = a + j * w * .23, vz = b + j * w * .23, z = b + s * (w / 2 + .03), x = a + s * (w / 2 + .03);
            V.caja('#6f8796', vx, y, z, u, .95, .05).caja('#6f8796', x, y, vz, .05, .95, u); O.caja('#e6e2d8', vx, y - .1, z, u + .2, .1, .2).caja('#e6e2d8', vx, y + .95, z, u + .16, .09, .12).caja('#e6e2d8', x, y - .1, vz, .2, .1, u + .2).caja('#e6e2d8', x, y + .95, vz, .12, .09, u + .16);
            [-1, 0, 1].forEach(function (k) { var g = k ? .07 : .04; O.k(1).caja('#ece8df', vx + k * u / 2, y, z, g, .95, .1).caja('#ece8df', x, y, vz + k * u / 2, .1, .95, g).k(null); });
            if (i && (k + i + j) % 3 === 0 && s > 0) { O.caja('#cfc9bd', vx, y - .32, z + .35, u + .5, .12, .8).k(4); for (var q = -3; q < 4; q++) O.caja('#3b3f47', vx + q * (u + .4) / 6, y - .2, z + .72, .03, .6, .03); O.caja('#3b3f47', vx, y + .4, z + .72, u + .5, .05, .05).k(null); }
            else if (i && (k + i) % 2 === 0 && j > 0) O.k(4).caja('#cdd0d2', x + s * .16, y - .55, vz, .34, .42, .62).k(null); } });
          if (!i) { O.k(1).caja('#6a4a33', a, h, b + w / 2 + .03, w * .16, 1.75, .1).k(null).caja('#d8d2c6', a, h + 1.75, b + w / 2 + .2, w * .26, .1, .5); }
          if (i === e[3] - 1) { var az = h + (i + 1) * 2.2; [1, -1].forEach(function (s) { O.caja('#d8d2c6', a, az, b + s * (w / 2 - .02), w + .1, .38, .16).caja('#d8d2c6', a + s * (w / 2 - .02), az, b, .16, .38, w + .1); }); O.k(1).cil('#7b5a3b', a + w * .2, az + .35, b - w * .2, .5, .5, 1, 12).cono('#5b5f66', a + w * .2, az + 1.35, b - w * .2, .62, .45, 12).k(4); O.caja('#a9adb0', a - w * .22, az, b + w * .15, .8, .5, .6).cil('#8d9298', a - w * .1, az, b - w * .25, .03, .03, 1.7, 10).k(null); } }
      });
      /* bandera verde */
      O.cil('#ffffff', X, y0 + 8.4, ZZ, .12, .12, 4.4, 6); O.caja('#2fd15a', X + 1.3, y0 + 11, ZZ, 2.4, 1.5, .1);
      for (var i = 0; i < 6; i++) { var an = i * PI / 3 + .5, a = X + Math.cos(an) * 16.5, b = ZZ + Math.sin(an) * 16.5, h = H(a, b); O.cil('#33407a', a, h, b, .09, .12, 3.4, 6); Z.bola('#fff3a0', a, h + 3.6, b, .35); redondo(a, b, .3); }
    })();
    (function nevado() { if (Q !== 'm6') return;
      en('m6'); O.cil('#c9d9f0', X, y0 - .3, ZZ, 6.2, 6.6, 1.5, 24); O.pon(new T.SphereGeometry(5.6, 20, 8, 0, 2 * PI, 0, PI / 2), '#eaf4ff', X, y0 + 1.1, ZZ); O.caja('#24407a', X, y0, ZZ + 5.9, 2.6, 3, 1); Z.caja('#4de8e0', X, y0 + .3, ZZ + 6.42, 1.7, 2.2, .06); redondo(X, ZZ, 6.6);
      /* red neuronal sobre el domo */
      var capas = [[-3, [-1.4, 0, 1.4]], [0, [-2.1, -.7, .7, 2.1]], [3, [-.8, .8]]], np = []; capas.forEach(function (c) { np.push(c[1].map(function (v) { return [X + c[0], y0 + 10 + v, ZZ]; })); });
      for (var i = 0; i < 2; i++) np[i].forEach(function (a) { np[i + 1].forEach(function (b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); Z.pon(new T.BoxGeometry(l, .07, .07), '#8ff5ee', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ZZ, [0, 0, Math.atan2(dy, dx)]); }); });
      np.forEach(function (c, i) { c.forEach(function (a) { Z.bola(['#ff4dd2', '#ffd23f', '#4dffb0'][i], a[0], a[1], a[2], .42, null, 2); }); }); O.cil('#8aa0c4', X, y0 + 6.4, ZZ, .15, .2, 1.6, 6);
      for (i = 0; i < 7; i++) { var an = i * .9 + .5, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b); O.k(9).bola('#ffffff', a, h + .7, b, 1, null, 2).bola('#ffffff', a, h + 2, b, .7, null, 2).bola('#ffffff', a, h + 2.95, b, .5, null, 2).cono('#ff8a1f', a, h + 2.75, b + .7, .12, .6, 6, [PI / 2, 0, 0]).k(null); redondo(a, b, 1); }
    })();
    /* cohete: malla aparte para poder despegar */
    var O7 = O; if (Q !== 'm7') O = Obra(); /* en las otras islas la base del cohete se descarta */
    en('m7'); O.cil('#8b93b8', X, y0 - .4, ZZ, 5.2, 5.8, .9, 20).cil('#ffd23f', X, y0 + .45, ZZ, 4.2, 4.2, .12, 20).cil('#5b628a', X, y0 + .52, ZZ, 3.6, 3.6, .1, 20); solido('#ff4d6d', X - 4, y0, ZZ, .7, 10, .7); [2, 5, 8].forEach(function (i) { O.caja('#ff8fa3', X - 2.8, y0 + i, ZZ, 2.2, .3, .4); }); redondo(X, ZZ, 2.2);
    var K = Obra().k(4); K.cil('#f7faff', 0, 1.2, 0, 1.5, 1.7, 6.5, 16).cono('#ff4d6d', 0, 7.7, 0, 1.5, 3, 16).cil('#38b6ff', 0, 3, 0, 1.68, 1.68, .5, 16).cil('#4a5278', 0, .4, 0, 1.1, 1.5, .8, 12); for (var fi = 0; fi < 3; fi++) { var fa = fi * 2 * PI / 3; K.caja('#ff4d6d', Math.cos(fa) * 2, .2, Math.sin(fa) * 2, 1.6, 2.4, .25, [0, -fa, 0]); } K.pon(new T.CylinderGeometry(.75, .75, .3, 16), '#ffd23f', 0, 5.8, 1.45, [PI / 2, 0, 0]).pon(new T.CylinderGeometry(.55, .55, .3, 16), '#38e0ff', 0, 5.8, 1.55, [PI / 2, 0, 0]);
    var cohete = malla(K.geo(), mat); cohete.position.set(X, y0 + .6, ZZ); cohete.castShadow = true; esc.add(cohete);
    var llama = new T.Mesh(new T.ConeGeometry(1, 5, 10), new T.MeshBasicMaterial({ color: '#ffb020' })); llama.rotation.x = PI; llama.position.y = -2.2; llama.visible = false; cohete.add(llama);
    for (fi = 0; fi < 10; fi++) { var fan = fi * .628 + 2, fx = X + Math.cos(fan) * 18, fz = ZZ + Math.sin(fan) * 18; O.k(8).pon(roca(1.3 + fi % 3 * .55, fi), '#6a5a5c', fx, H(fx, fz) + .35, fz, [0, fi, 0]).k(null); redondo(fx, fz, 1.5); }
    O = O7; cohete.visible = Q === 'm7';
    var lava = (function () { if (Q !== 'm7') return null;
      var P = [], I = [], S = [], n = 0; for (var k = 0; k <= 32; k++) { var a = k * PI / 16; P.push(pico.x + Math.cos(a) * 4.9, 13.75, pico.z + Math.sin(a) * 4.9); S.push(0); if (k) I.push(33, k, k - 1); } P.push(pico.x, 13.75, pico.z); S.push(0); n = 34;
      [[.6, 0], [2.4, .1], [4, -.1]].forEach(function (k) { var pr = -1; for (var r = 4.2; r < 23; r += .5) { var an = k[0] + Math.sin(r * .5 + k[0]) * .12, w = .55 + .3 * Math.sin(r * 1.3 + k[0]) + (r < 6 ? .4 : 0), cx = pico.x + Math.cos(an) * r, cz = pico.z + Math.sin(an) * r; if (H(cx, cz) < .2 || Math.hypot(cx - X, cz - ZZ) < 17) break; for (var j = -2; j < 3; j++) { var x = cx - Math.sin(an) * w * j / 2, z = cz + Math.cos(an) * w * j / 2; P.push(x, H(x, z) + (Math.abs(j) === 2 ? -.08 : .2 - Math.abs(j) * .05), z); S.push(Math.abs(j) / 2); } if (pr >= 0) for (j = 0; j < 4; j++) I.push(pr + j, pr + j + 1, n + j, pr + j + 1, n + j + 1, n + j); pr = n; n += 5; } });
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('borde', new T.Float32BufferAttribute(S, 1)); g.setIndex(I);
      var m = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.onBeforeCompile = function (s) { s.uniforms.uT = uT; s.vertexShader = 'attribute float borde;varying vec3 vP;varying float vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vB=borde;'); s.fragmentShader = 'uniform float uT;varying vec3 vP;varying float vB;float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 q=vP.xz*1.4+vec2(0.,vP.y*1.2+uT*.35);float n=ns(q)*.6+ns(q*2.7+uT*.1)*.4;n=1.-abs(n*2.-1.);float c=smoothstep(.35,.95,n)*(1.-vB*.75);diffuseColor.rgb=mix(vec3(.05,.018,.012),mix(vec3(1.3,.13,.01),vec3(3.2,1.25,.22),c),smoothstep(.1,.6,c+.12));'); };
      var q = new T.Mesh(g, m); esc.add(q); return q;
    })();

    /* Fuertes y rampas entre zonas: madera, ladrillo y metal */
    var MATS = [['#c98d52', '#8a5a34'], ['#c9674f', '#8f3f30'], ['#9fb0c8', '#5d6c88']];
    var pared = function (m, x, y, z, w, d) { solido(m[0], x, y, z, w, 3.2, d); var ex = w > d; O.caja(m[1], x, y + 1.45, z, w + .08, .3, d + .08).caja(m[1], x, y + 3, z, w + .12, .25, d + .12); [-1, 1].forEach(function (s) { O.caja(m[1], x + (ex ? s * w / 2 : 0), y, z + (ex ? 0 : s * d / 2), .36, 3.25, .36); }); };
    var rampa = function (m, x, y, z) { for (var i = 0; i < 5; i++) cajas.push([x - 2, x + 2, z + 1.6 - i * .8, z + 2.4 - i * .8, y + .64 * (i + 1), y]); O.caja(m[0], x, y + 1.45, z, 4, .25, 5.12, [Math.atan2(3.2, 4), 0, 0]); [-1.85, 1.85].forEach(function (s) { O.caja(m[1], x + s, y + 1.5, z, .3, .35, 5.2, [Math.atan2(3.2, 4), 0, 0]); }); O.caja(m[1], x, y, z - 1.8, .3, 3, .3); };
    var FU = [];
    for (var fu = 0, fk = 0; fu < 900 && FU.length < 5; fu++) {
      var ux = (rnd() - .5) * 120, uz = (rnd() - .5) * 120, uh = H(ux, uz), bien = uh > 2 && Math.hypot(ux - camp.x, uz - camp.z) > 17 && Math.hypot(ux - pico.x, uz - pico.z) > 33;
      for (var uk in LUG) if (Math.hypot(ux - LUG[uk].x, uz - LUG[uk].z) < 26) bien = false;
      if (tramos.some(function (s) { return dSeg(ux, uz, s) < 7.5; }) || FU.some(function (f) { return Math.hypot(f[0] - ux, f[1] - uz) < 26; })) bien = false;
      [[-4, -4], [4, -4], [-4, 6], [4, 6]].forEach(function (k) { if (Math.abs(H(ux + k[0], uz + k[1]) - uh) > 1.5) bien = false; }); if (!bien) continue;
      var um = MATS[fk++ % 3], uy = uh - .5; FU.push([ux, uz, uy]); rampa(um, ux, uy, uz + 3.9); solido(um[0], ux, uy + 2.95, uz, 4, .25, 4); pared(um, ux - 2, uy, uz, .25, 4); pared(um, ux + 2, uy, uz, .25, 4); pared(um, ux, uy, uz - 2, 4, .25);
      if (fk % 2) { pared(MATS[fk % 3], ux - 2, uy + 3.2, uz, .25, 4); pared(MATS[fk % 3], ux, uy + 3.2, uz - 2, 4, .25); O.cil('#33407a', ux + 1.7, uy + 3.2, uz - 1.7, .07, .09, 5, 6).k(10).caja(ZONAS[fk % 8].col, ux + .9, uy + 7, uz - 1.7, 1.5, 1, .06).k(null); }
    }
    /* bases de misión */
    MIS.forEach(function (m) { var p = PUN[m.id], q = ZONAS.find(function (z) { return z.id === m.z; }); p.y = H(p.x, p.z); var c = m.mochila ? '#ffb35c' : q.col; O.k(3).cil('#98938b', p.x, p.y - .3, p.z, 1.5, 1.66, .5, 14).k(4).cil('#48505c', p.x, p.y + .18, p.z, 1.28, 1.32, .05, 14).k(null); for (var i = 0; i < 8; i++) O.k(12).pon(new T.CylinderGeometry(.04, .055, .05, 6), '#b9a27a', p.x + Math.cos(i * PI / 4) * 1.4, p.y + .21, p.z + Math.sin(i * PI / 4) * 1.4).k(null); Z.pon(new T.TorusGeometry(1.12, .035, 5, 32), c, p.x, p.y + .235, p.z, [PI / 2, 0, 0]).pon(new T.TorusGeometry(.62, .02, 4, 24), c, p.x, p.y + .235, p.z, [PI / 2, 0, 0]); for (i = 0; i < 4; i++) Z.caja(c, p.x + Math.cos(i * PI / 2) * .87, p.y + .225, p.z + Math.sin(i * PI / 2) * .87, .3, .02, .035, [0, -i * PI / 2, 0]); });

    /* ── Vegetación instanciada ── */
    /* follaje: tarjetas recortadas del atlas (0 hojas, 1 pino, 2 palma) con normales hacia afuera */
    var UVF = [[0, .5], [.5, .5], [0, 0]];
    function Hojas() {
      var P = [], N = [], U = [], C = [], I = [], m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), col = new T.Color(), o = {
        /* w×a: tamaño; el borde izquierdo nace en (x,y,z) si base es verdadero */
        carta: function (k, color, x, y, z, w, a, rot, cx, cy, cz, base, tono) {
          q.setFromEuler(new T.Euler(rot[0], rot[1], rot[2], 'YXZ')); m.compose(v.set(x, y, z).clone(), q, new T.Vector3(1, 1, 1)); col.set(color); var n0 = P.length / 3, x0 = base ? 0 : -w / 2;
          [[x0, -a / 2, 0, 0], [x0 + w, -a / 2, 1, 0], [x0 + w, a / 2, 1, 1], [x0, a / 2, 0, 1]].forEach(function (e) { v.set(e[0], e[1], 0).applyMatrix4(m); P.push(v.x, v.y, v.z); U.push(UVF[k][0] + .004 + e[2] * .492, UVF[k][1] + .004 + e[3] * .492); v.set(v.x - cx, (v.y - cy) * 1.1 + .25, v.z - cz).normalize(); N.push(v.x, v.y, v.z); C.push(col.r * tono, col.g * tono, col.b * tono); });
          I.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3); return o;
        },
        copa: function (cs, x, y, z, r, n, w) { for (var i = 0; i < n; i++) { var u = 1 - 2 * (i + .5) / n, f = i * 2.39996, s = Math.sqrt(1 - u * u), d = r * (.62 + .3 * ((i * 7 % 10) / 10)); o.carta(0, cs[i % cs.length], x + Math.cos(f) * s * d, y + u * d * .82, z + Math.sin(f) * s * d, w, w, [i * 1.7, i * 2.3, i * 1.1], x, y - r * .3, z, false, .62 + .42 * (u * .5 + .5)); } return o; },
        geo: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
      }; return o;
    }
    var brisa = 'vec4 w0=vec4(position,1.);\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;\n#endif\nfloat fa=max(position.y-.6,0.)*.022;transformed.x+=sin(uT*1.6+w0.x*.35+w0.z*.2)*fa+sin(uT*4.3+w0.x*2.+position.y*3.)*fa*.35;transformed.z+=cos(uT*1.3+w0.z*.3)*fa*.7;';
    var foll = par({ map: X_.foll, alphaTest: .42, side: T.DoubleSide, roughness: .8, envMapIntensity: .7 }, function (s) { cambia(s, { uT: uT }, 'uniform float uT;\n', brisa, '', '', ''); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal*=faceDirection;'); });
    var tronco = function (o, c, a, r1, r2, ram) { o.k(11).ao(.1).pon(new T.CylinderGeometry(r1, r2, a, 12, 1), c, 0, a / 2, 0).pon(new T.CylinderGeometry(r2 * .95, r2 * 1.7, .5, 12, 1), c, 0, .22, 0); for (var i = 0; i < ram; i++) { var an = i * 2.4, l = 1.5; o.pon(new T.CylinderGeometry(r1 * .3, r1 * .7, l, 10, 1), c, Math.cos(an) * .5, a + .35, Math.sin(an) * .5, [Math.sin(an) * .75, 0, -Math.cos(an) * .75]); } };
    var arb = {
      roble: function (o, f) { tronco(o, '#8d6f52', 2.7, .24, .38, 5); var c = ['#7fa04a', '#8fae50', '#6f9342']; f.copa(c, 0, 3.9, 0, 1.75, 46, 1.55).copa(c, 1, 3.2, .4, 1.1, 18, 1.3).copa(c, -1, 3.3, -.4, 1.15, 18, 1.3); },
      cerezo: function (o, f) { tronco(o, '#7a5a4c', 2.4, .2, .34, 5); var c = ['#f3a9c4', '#ffd0dd', '#e98fb2']; f.copa(c, 0, 3.6, 0, 1.6, 44, 1.45).copa(c, .95, 3, .4, 1, 16, 1.2).copa(c, -.95, 3.1, -.3, 1.05, 16, 1.2); },
      pino: function (o, f) { tronco(o, '#6f5540', 5.6, .05, .26, 0); for (var n = 0; n < 9; n++) { var y = 1.1 + n * .54, l = 2.05 * (1 - n / 9.6), m = 8 - (n >> 1); for (var i = 0; i < m; i++) { var a = i * 2 * PI / m + n * .7; [0, 1].forEach(function (e) { f.carta(1, n > 5 && !e ? '#dfe9ee' : i % 2 ? '#5f8a62' : '#4f7a58', 0, y + e * .03, 0, l, l * .8, [e ? PI / 2 : .5, a, -.32], 0, y - 1.6, 0, true, .6 + n * .05); }); } } },
      palma: function (o, f) { o.k(11).ao(.1); for (var i = 0; i < 9; i++) o.pon(new T.CylinderGeometry(.17, .22, .56, 12, 1), i % 2 ? '#a58560' : '#94744f', i * i * .0145, .25 + i * .5, 0, [0, 0, -i * .028]); o.pon(new T.SphereGeometry(.16, 12, 8), '#6b4a2c', 1.05, 4.35, .16).pon(new T.SphereGeometry(.16, 12, 8), '#6b4a2c', .8, 4.33, -.14); for (i = 0; i < 13; i++) { var a = i * 2.39996, c = i > 8 ? .45 : -.05 - (i % 3) * .2; [-.55, .55].forEach(function (e) { f.carta(2, i % 2 ? '#8fb04e' : '#7c9f45', .93, 4.55, 0, 2.7, 1.15, [e + PI / 2, a, c], .9, 3.4, 0, true, .72 + (i % 4) * .08); }); } },
      hongo: function (o) { o.k(10).cil('#e6dccb', 0, 0, 0, .28, .45, 2, 8).pon(new T.SphereGeometry(1.5, 24, 12, 0, 2 * PI, 0, PI * .55), '#76609c', 0, 1.7, 0, null, [1, .85, 1]).pon(new T.CylinderGeometry(1.45, .3, .3, 24), '#cbbfae', 0, 1.62, 0); [[.7, .55], [-.8, .3], [.1, -.9], [-.3, 1], [1.15, -.35], [0, .1]].forEach(function (p, i) { var h = Math.sqrt(Math.max(0, 2.25 - p[0] * p[0] - p[1] * p[1])) * .85; o.pon(new T.SphereGeometry(.2 + i % 3 * .05, 12, 8), '#e4dcf0', p[0], 1.7 + h, p[1], null, [1, .4, 1]); }); },
      seco: function (o) { o.k(11).ao(.1).cil('#4a3f3b', 0, 0, 0, .13, .36, 3.2, 12); [[.5, 1.6, -.8, .1, 1.7], [-.45, 2, .8, .08, 1.5], [.3, 2.8, -.5, .06, 1.2], [-.2, 2.9, .6, .05, 1]].forEach(function (b, i) { o.cil('#4a3f3b', b[0], b[1], i % 2 ? .1 : -.1, b[3] * .4, b[3], b[4], 9, [0, 0, b[2]]).cil('#4a3f3b', b[0] * 2, b[1] + .6, i % 2 ? .3 : -.3, .02, .045, .9, 9, [i % 2 ? .7 : -.7, 0, b[2] * .5]); }); }
    }, lista = {}, dum = new T.Object3D();
    var tipo = function (x, z) { var m = 'roble', b = 1e3; ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < b) { b = e; m = { intro: 'roble', m1: 'roble', m2: 'palma', m3: 'hongo', m4: 'palma', m5: 'cerezo', m6: 'pino', m7: 'seco' }[q.id]; } }); if (m === 'roble' && rnd() < .15) m = 'cerezo'; return m; };
    var libre = function (x, z, r) { if (H(x, z) < 1.5) return false; for (var i = 0; i < tramos.length; i++) if (dSeg(x, z, tramos[i]) < r) return false; for (var k in LUG) if (Math.hypot(x - LUG[k].x, z - LUG[k].z) < LUG[k].r + 2) return false; return Math.hypot(x - camp.x, z - camp.z) > 11 && Math.hypot(x - pico.x, z - pico.z) > 26 && !FU.some(function (f) { return Math.hypot(f[0] - x, f[1] - z) < 8; }); };
    for (var it = 0, ok = 0; it < 4000 && ok < 135; it++) { var tx = (rnd() - .5) * 140, tz = (rnd() - .5) * 140; if (!libre(tx, tz, 3.6) || circ.some(function (c) { return c[3] && Math.hypot(c[0] - tx, c[1] - tz) < 3.2; })) continue; var tt = tipo(tx, tz), es = .8 + rnd() * .7; (lista[tt] = lista[tt] || []).push([tx, H(tx, tz) - .15, tz, es, rnd() * 6]); circ.push([tx, tz, .55 * es, 1]); copas.push([tx, H(tx, tz) + 3.4 * es, tz, 2.1 * es]); ok++; }
    var plantas = [], instancia = function (g, m, l, sombra, cerca) { if (!l.length) return; var im = malla(g, m, l.length); l.forEach(function (p, i) { dum.position.set(p[0], p[1], p[2]); dum.scale.setScalar(p[3]); dum.rotation.set(0, p[4], 0); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); }); im.castShadow = !!sombra; im.receiveShadow = true; esc.add(im); im.frustumCulled = false; plantas.push([im, l, im.instanceMatrix.array.slice(), cerca || 1e3]); return im; };
    /* solo se dibujan las plantas y rocas que están cerca y delante de la cámara */
    var ultP = -9, recorta = function () { if (reloj - ultP < .2 && reloj > ultP) return; ultP = reloj; var R = cal > 1 || ju.y > 30 ? 400 : cal ? 140 : 95, fx = ju.x - cam.position.x, fz = ju.z - cam.position.z, k = Math.hypot(fx, fz) || 1, todo = ju.y > 30 || pit > .9; fx /= k; fz /= k; plantas.forEach(function (p) { var a = p[0].instanceMatrix.array, n = 0; p[1].forEach(function (q, i) { var x = q[0] - cam.position.x, z = q[2] - cam.position.z, d = Math.hypot(x, z); if (d < R && d < p[3] && (todo || d < 26 || x * fx + z * fz > d * .3)) { a.set(p[2].subarray(i * 16, i * 16 + 16), n * 16); n++; } }); p[0].count = n; p[0].instanceMatrix.needsUpdate = true; }); };
    Object.keys(lista).forEach(function (k) { var o = Obra(), f = Hojas(); arb[k](o, f); instancia(o.geo(), mat, lista[k], true); f = f.geo(); if (f.index.count) instancia(f, foll, lista[k], true); });
    var pr = [[], [], []];
    for (it = 0, ok = 0; it < 900 && ok < 42; it++) { tx = (rnd() - .5) * 140; tz = (rnd() - .5) * 140; if (libre(tx, tz, 3)) { es = .5 + rnd() * 1.3; pr[ok++ % 3].push([tx, H(tx, tz), tz, es, rnd() * 6]); circ.push([tx, tz, .9 * es]); } }
    pr.forEach(function (l, i) { var ro = Obra().k(8).ao(.35); ro.pon(roca(.95, i * 3 + 1), '#a39a90', 0, .28, 0, null, [1.2, .85, 1]).pon(roca(.5, i + 5), '#b0a79b', .95, .12, .4).pon(roca(.3, i + 9), '#958c82', -.8, .1, .75); instancia(ro.geo(), mat, l, true); });

    var otros = function (n, r, f) { n = Math.round(n * .45); var l = []; for (var i = 0; i < n * 9 && l.length < n; i++) { var x = (rnd() - .5) * 140, z = (rnd() - .5) * 140; if (libre(x, z, r) && f(x, z)) l.push([x, H(x, z) - .03, z, .6 + rnd() * .8, rnd() * 6]); } return l; }, verde = function (x, z) { return !/pino|seco|hongo/.test(tipo(x, z)) && pesos(x, z, H(x, z))[0] < .2; };
    (function () {
      var a = Hojas(); a.copa(['#6f8f42', '#83a14c', '#5f7f3a'], 0, .42, 0, .75, 20, .95).copa(['#7b9a48', '#6a8a3e'], .65, .32, .25, .5, 10, .75); instancia(a.geo(), foll, otros(190, 3, verde), true, 110);
      [['#e9d34f', '#d8b437'], ['#e6e2ea', '#c9b7dc'], ['#d8645a', '#c4483f']].forEach(function (c) { var o = Obra().k(10).ao(.1); for (var i = 0; i < 7; i++) { var an = i * 2.4, d = .12 + i * .075, x = Math.cos(an) * d, z = Math.sin(an) * d, h = .28 + i % 3 * .08; o.pon(new T.CylinderGeometry(.008, .012, h, 4), '#5f8038', x, h / 2, z); for (var k = 0; k < 5; k++) o.pon(new T.ConeGeometry(.04, .02, 5, 1, true), c[i % 2], x + Math.cos(k * 1.257) * .042, h, z + Math.sin(k * 1.257) * .042); o.pon(new T.SphereGeometry(.026, 4, 2), '#b98a2a', x, h + .012, z); } instancia(o.geo(), mat, otros(85, 2.2, verde), false, 45); });
      var p = Obra().k(8).ao(.2); for (var i = 0; i < 6; i++) { var g = new T.IcosahedronGeometry(.09 + i % 3 * .05, 1); p.pon(g, i % 2 ? '#a79f95' : '#8f877d', Math.cos(i * 2.1) * .55, .02, Math.sin(i * 2.1) * (.2 + i * .1), [i, i * 2, 0], [1.2, .7, 1]); } instancia(p.geo(), mat, otros(230, 1.2, function () { return true; }), false, 40);
      var tr = Obra().k(11).ao(.1); tr.pon(new T.CylinderGeometry(.24, .3, 2.6, 12), '#7a6048', 0, .22, 0, [0, 0, PI / 2]).k(1).pon(new T.CylinderGeometry(.21, .21, .02, 12), '#c9a877', 1.31, .22, 0, [0, 0, PI / 2]).k(11).pon(new T.CylinderGeometry(.05, .09, .6, 8), '#7a6048', .3, .5, .1, [.5, 0, .3]); instancia(tr.geo(), mat, otros(26, 3.4, verde), true);
    })();

    /* Pasto denso alrededor del jugador: el shader lo apoya en el terreno */
    var pasto = (function () {
      var n = 161, F = T.DataUtils.toHalfFloat, d = new Uint16Array(n * n * 4), c = new Uint8Array(n * n * 4), i, j;
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var x = i * LADO / 160 - LADO / 2, z = j * LADO / 160 - LADO / 2, h = H(x, z), e = pesos(x, z, h), k = colorT(x, z, h), o = (j * n + i) * 4, in0 = Math.hypot(x - LUG.intro.x, z - LUG.intro.z) < 11 ? 0 : 1; d[o] = F(h); d[o + 1] = F(cl(1 - (e[0] + e[1] + e[2] + e[3]) * 1.6, 0, 1) * in0 * (Math.hypot(H(x + .5, z) - H(x - .5, z), H(x, z + .5) - H(x, z - .5)) > .75 ? 0 : 1)); c[o] = k[0] * 255; c[o + 1] = k[1] * 255; c[o + 2] = k[2] * 255; c[o + 3] = 255; }
      var tex = function (a, t) { var q = new T.DataTexture(a, n, n, T.RGBAFormat, t); q.minFilter = q.magFilter = T.LinearFilter; q.needsUpdate = true; return q; }, tA = tex(d, T.HalfFloatType), tC = tex(c, T.UnsignedByteType); tC.colorSpace = T.SRGBColorSpace;
      var P = [], C = [], N = []; for (i = 0; i < 7; i++) { var an = i * 2.4, r0 = .05 + i * .045, bx = Math.cos(an) * r0, bz = Math.sin(an) * r0, al = .2 + (i * 5 % 7) * .034, dx = Math.cos(an * 1.7) * .13, dz = Math.sin(an * 1.7) * .13, wx = Math.cos(an + 1.3) * .015, wz = Math.sin(an + 1.3) * .015, p = [[-1, 0, 0], [1, 0, 0], [-.75, .55, .35], [.75, .55, .35], [0, 1, 1]].map(function (q) { return [bx + wx * q[0] + dx * q[2], al * q[1], bz + wz * q[0] + dz * q[2], q[1]]; }); [0, 1, 2, 1, 3, 2, 2, 3, 4].forEach(function (v) { P.push(p[v][0], p[v][1], p[v][2]); N.push(0, 1, 0); C.push(p[v][3]); }); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('alto', new T.Float32BufferAttribute(C, 1));
      var NP = 15000, S = 46, off = new Float32Array(NP * 4); for (i = 0; i < NP; i++) { off[i * 4] = Math.random() * S; off[i * 4 + 1] = Math.random() * S; off[i * 4 + 2] = Math.random() * 6.28; off[i * 4 + 3] = .65 + Math.random() * .8; } var ig = new T.InstancedBufferGeometry(); ['position', 'normal', 'alto'].forEach(function (k) { ig.setAttribute(k, g.attributes[k]); }); ig.setAttribute('off', new T.InstancedBufferAttribute(off, 4)); ig.instanceCount = NP; ig.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
      var mt = par({ vertexColors: false, side: T.DoubleSide, roughness: .85, envMapIntensity: .6 }, function (s) {
        cambia(s, { uA: { value: tA }, uC: { value: tC }, uJ: uJ, uT: uT }, 'uniform sampler2D uA,uC;uniform vec3 uJ;uniform float uT;attribute vec4 off;attribute float alto;varying vec3 vG;\n',
          'vec2 ce=mod(off.xy-uJ.xz+23.,46.)-23.+uJ.xz;vec2 uu=((ce+100.)/200.*160.+.5)/161.;vec4 da=texture2D(uA,uu);float ds=length(ce-uJ.xz),es=off.w*smoothstep(.35,.9,da.g+fract(off.z*7.)*.25)*smoothstep(23.,15.,ds);float cs=cos(off.z),sn=sin(off.z);vec3 q=position*es;q.xz=mat2(cs,sn,-sn,cs)*q.xz;float vi=(sin(uT*1.8+ce.x*.4+ce.y*.25)*.09+sin(uT*4.+ce.x*1.7)*.03)*alto*alto*es;q.x+=vi;q.z+=vi*.6;vec2 em=ce-uJ.xz;float cerca=smoothstep(.9,.1,length(em))*step(abs(uJ.y-da.r),1.);q.xz+=normalize(em+.001)*cerca*alto*.3;q.y*=1.-cerca*.6;transformed=vec3(ce.x,da.r-.03,ce.y)+q;if(es<.12)transformed=vec3(0.,-90.,0.);vG=texture2D(uC,uu).rgb*mix(.62,1.3,alto)*(.82+.36*fract(off.z*3.));',
          'varying vec3 vG;\n', 'diffuseColor.rgb=vG;', ''); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal*=faceDirection;');
      });
      var m = malla(ig, mt); m.receiveShadow = true; m.frustumCulled = false; esc.add(m); m.userData.n = function (c) { m.visible = c > 0; ig.instanceCount = c > 1 ? NP : 4500; }; return m;
    })();
    /* Nubes sueltas, para atravesarlas desde el ómnibus */
    var tN = X_.foll.clone(); tN.repeat.set(.49, .49); tN.offset.set(.505, .005); tN.needsUpdate = true;
    var nubes = new T.Group(); for (it = 0; it < 30; it++) { var na = it * 2.4, nr = 105 + (it * 37 % 100) / 100 * 170, nb = new T.Sprite(new T.SpriteMaterial({ map: tN, transparent: true, depthWrite: false, fog: false, opacity: .82, color: it % 3 ? '#ffffff' : '#e6ecf4' })), ne2 = 34 + (it * 53 % 100) / 100 * 40; nb.position.set(Math.cos(na) * nr, 58 + (it * 29 % 100) / 100 * 34, Math.sin(na) * nr); nb.scale.set(ne2, ne2 * .72, 1); nubes.add(nb); } esc.add(nubes);

    var est = malla(O.geo(), mat); est.castShadow = est.receiveShadow = true; esc.add(est); esc.add(new T.Mesh(Z.geo(), matL.a)); esc.add(malla(V.geo(), vidrio));

    /* ── Marcadores ── */
    var tHaz = (function () { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 8; c.height = 128; var q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fillRect(0, 0, 8, 128); return new T.CanvasTexture(c); })();
    var icono = function (t, a, b) { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.translate(64, 64); g.rotate(PI / 4); g.fillStyle = '#0b1550'; g.fillRect(-42, -42, 84, 84); g.fillStyle = a; g.fillRect(-34, -34, 68, 68); g.rotate(-PI / 4); g.fillStyle = b; g.font = '64px Lilita, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 4); var x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return x; };
    var tPend = icono('!', '#ffe93b', '#0b1550'), tHecha = icono('★', '#25c46b', '#ffffff'), marcas = {};
    var haz = new T.CylinderGeometry(.3, .55, 40, 10, 1, true), rayo = new T.Mesh(haz, new T.MeshBasicMaterial({ map: tHaz, color: '#ffe15a', transparent: true, opacity: .38, depthWrite: false, side: T.DoubleSide, fog: false })); rayo.visible = false; esc.add(rayo);
    MIS.forEach(function (m) { var p = PUN[m.id], s = new T.Sprite(new T.SpriteMaterial({ map: tPend, fog: false, depthWrite: false })); s.scale.setScalar(1.15); s.position.set(p.x, p.y + 3, p.z); var n = new T.Sprite(new T.SpriteMaterial({ map: cartelT(m.n), depthWrite: false, fog: false })); n.scale.set(3.9, .73, 1); n.position.set(p.x, p.y + 3.95, p.z); esc.add(s, n); marcas[m.id] = { s: s, n: n }; });
    ZS.forEach(function (q) { var p = LUG[q.id], s = new T.Sprite(new T.SpriteMaterial({ map: cartelT(q.n.toUpperCase(), q.col), fog: false, depthWrite: false })); s.scale.set(17, 3.2, 1); s.renderOrder = 9; s.position.set(p.x, alt[q.id] + 20, p.z); esc.add(s); q._s = s; });

    /* Tormenta de bugs */
    var tt2 = (function () { var c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 512, A = c.height = 128, im = g.createImageData(W, A), sem = [], v = function (o, x, y, n) { x = (x % n + n) % n; return sem[(o * 997 + y * 131 + x * 17) % 4096]; }; for (var i = 0; i < 4096; i++) sem.push(Math.random()); for (var y = 0; y < A; y++) for (var x = 0; x < W; x++) { var s = 0, a = .55; for (var o = 0; o < 5; o++) { var n = 5 << o, u = x / W * n, w = y / A * n * .55, iu = Math.floor(u), iw = Math.floor(w), fu = ss(0, 1, u - iu), fw = ss(0, 1, w - iw); s += a * L(L(v(o, iu, iw, n), v(o, iu + 1, iw, n), fu), L(v(o, iu, iw + 1, n), v(o, iu + 1, iw + 1, n), fu), fw); a *= .5; } var k = (y * W + x) * 4, b = 90 + 165 * ss(.25, .85, s); im.data[k] = im.data[k + 1] = im.data[k + 2] = b; im.data[k + 3] = 255 * ss(.3, .75, s) * ss(0, .6, y / A); } g.putImageData(im, 0, 0); var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.x = 2; return t; })();
    var torm = {}; ZS.forEach(function (q) { var p = LUG[q.id], g = new T.Group(); [[25, 15, .75], [26.5, 19, .5]].forEach(function (k, i) { var t = tt2.clone(); t.needsUpdate = true; var m = new T.Mesh(new T.CylinderGeometry(k[0] + 2, k[0], k[1], 40, 1, true), new T.MeshBasicMaterial({ map: t, color: i ? '#a79ab8' : '#6b5f82', transparent: true, opacity: k[2], depthWrite: false, side: T.DoubleSide })); m.position.y = k[1] / 2 - 2; g.add(m); }); g.position.set(p.x, alt[q.id] - 1, p.z); esc.add(g); torm[q.id] = { g: g, op: 1, obj: 1 }; });

    var gT = tt2.clone(); gT.needsUpdate = true; gT.repeat.set(5, 1); var muro = new T.Mesh(new T.CylinderGeometry(165, 140, 100, 60, 1, true), new T.MeshBasicMaterial({ map: gT, color: '#5c5670', transparent: true, opacity: .8, side: T.BackSide, depthWrite: false, fog: false })); muro.position.y = 42; muro.renderOrder = -1; muro.userData.obj = 1; esc.add(muro); var murOp = 1, rel = 6, relT = 0;

    /* Fuego de antorchas, humo del volcán y montañas lejanas */
    var luces = [], humo = [], tHu = X_.foll.clone(); tHu.repeat.set(.49, .49); tHu.offset.set(.505, .005); tHu.needsUpdate = true;
    for (var hi = 0; hi < 9; hi++) { var hs = new T.Sprite(new T.SpriteMaterial({ map: tHu, color: '#6b6462', transparent: true, opacity: .5, depthWrite: false, fog: false })); hs.userData.f = hi / 9; esc.add(hs); humo.push(hs); }
    (function () { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; var q = g.createRadialGradient(32, 40, 2, 32, 34, 30); q.addColorStop(0, 'rgba(255,244,200,1)'); q.addColorStop(.35, 'rgba(255,170,60,.85)'); q.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; fuegos.forEach(function (f) { var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.material.color.setScalar(2); s.position.set(f[0], f[1], f[2]); esc.add(s); luces.push(s); }); })();
    (function () { var P = [], I = [], C = [], n = 0, cA = new T.Color('#7d93a8'), cB = new T.Color('#a9bccb'); for (var k = 0; k < 5; k++) { var a0 = k * 1.31 + .5, R = 470 + k % 3 * 50, N = 44; for (var i = 0; i <= N; i++) { var u = i / N, an = a0 + (u - .5) * (.5 + k % 2 * .28), e = Math.sin(u * PI), h = e * (26 + 20 * Math.abs(Math.sin(u * 7 + k * 2)) + 9 * Math.abs(Math.sin(u * 23 + k)) + 4 * Math.sin(u * 61)); P.push(Math.cos(an) * R, -6, Math.sin(an) * R, Math.cos(an) * R, h, Math.sin(an) * R); C.push(cB.r, cB.g, cB.b, cA.r, cA.g, cA.b); if (i) I.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; } } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); var m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })); m.renderOrder = -2; esc.add(m); })();

    /* Ómnibus volador con globo */
    var U = Obra(); (function () {
      var n = '#ff9d1f', v = '#8fe8ff'; U.caja(n, 0, 0, 0, 3.4, 2.9, 8.4).caja('#fff3dc', 0, 2.9, 0, 3.1, .35, 8).caja('#1b2a78', 0, .75, 0, 3.5, .35, 8.5).caja('#1b2a78', 0, -.3, 0, 3, .35, 7.6);
      for (var i = -3; i < 4; i++) [-1, 1].forEach(function (s) { U.caja(v, s * 1.72, 1.45, i * 1.12, .06, 1, .84); });
      U.caja(v, 0, 1.35, 4.22, 2.8, 1.15, .06).caja(v, 0, 1.35, -4.22, 2.4, 1, .06).caja('#1b2a78', 0, .1, 4.3, 3.5, .4, .3).caja('#ffffff', 0, 2.6, 4.25, 2.2, .4, .1);
      [-1, 1].forEach(function (s) { U.bola('#fff7b0', s * 1.2, .8, 4.3, .28).bola('#ff4d6d', s * 1.3, .8, -4.3, .22); [-2.6, 2.6].forEach(function (z) { U.pon(new T.CylinderGeometry(.75, .75, .5, 14), '#22264a', s * 1.6, -.15, z, [0, 0, PI / 2]).pon(new T.CylinderGeometry(.35, .35, .56, 10), '#dfe7f7', s * 1.62, -.15, z, [0, 0, PI / 2]); }); U.caja('#33407a', s * 2.5, 1.9, -1.5, 1.8, .22, .4); });
      [[-1.3, 3], [1.3, 3], [-1.3, -3], [1.3, -3]].forEach(function (k) { U.pon(new T.CylinderGeometry(.06, .06, 5.2, 5), '#6b4326', k[0] * 1.15, 5.6, k[1] * .92, [-k[1] * .03, 0, k[0] * -.06]); });
      var g = new T.SphereGeometry(5.4, 16, 12), cs = ['#ff4d6d', '#ffffff', '#38b6ff', '#ffffff']; for (i = 0; i < 16; i++) U.pon(new T.SphereGeometry(5.4, 1, 12, i * PI / 8, PI / 8), cs[i % 4], 0, 12.6, 0, null, [1, 1.12, 1.12]); U.cil('#1b2a78', 0, 6.4, 0, 1.5, 1.1, .7, 12);
    })();
    var bus = new T.Group(); bus.add(malla(U.geo(), mat)); bus.visible = false; esc.add(bus);
    var helices = [-1, 1].map(function (s) { var o = Obra(); o.caja('#ffffff', 0, -.06, 0, .3, .12, 3.2).caja('#ffffff', 0, -.06, 0, 3.2, .12, .3).bola('#ff4d6d', 0, .1, 0, .3); var m = malla(o.geo(), mat); m.position.set(s * 3.3, 2.2, -1.5); bus.add(m); return m; });
    var rut = { on: false, t: 0, a: 0 }, ALT = 100, VB = 14, LAR = 112;
    /* Otros personajes que saltan del ómnibus (decorativos) */
    var botG = (function () { var o = Obra(); o.bola('#c98a5e', 0, 2.2, 0, .34).caja('#7a2bff', 0, 1.1, 0, .7, .85, .45).caja('#22304f', 0, 1.15, -.35, .5, .6, .25).cil('#22304f', -.2, .2, .1, .14, .13, .9, 6, [.3, 0, 0]).cil('#22304f', .2, .2, -.1, .14, .13, .9, 6, [-.3, 0, 0]).cil('#7a2bff', -.45, 1.9, 0, .1, .1, 1.1, 6, [0, 0, .15]).cil('#7a2bff', .45, 1.9, 0, .1, .1, 1.1, 6, [0, 0, -.15]); for (var i = -3; i < 4; i++) o.caja(i % 2 ? '#ffffff' : '#ffd23f', i * .6, 3.5 - i * i * .055, 0, .62, .08, 1.4, [0, 0, -i * .11]); return o.geo(); })();
    var NB = 12, bots = malla(botG, mat, NB), bd = [], bc = new T.Color(); bots.frustumCulled = false; bots.visible = false; esc.add(bots); for (var bi = 0; bi < NB; bi++) { bd.push({ on: 0 }); bots.setColorAt(bi, bc.set(['#ffffff', '#ffb3c0', '#a8ffd0', '#a8d8ff'][bi % 4])); }
    /* Líneas de viento en la caída */
    var NV = 46, vG = new T.BufferGeometry(), vP = new Float32Array(NV * 6); vG.setAttribute('position', new T.BufferAttribute(vP, 3)); var viento = new T.LineSegments(vG, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, fog: false })); viento.frustumCulled = false; viento.visible = false; esc.add(viento);
    var vS = []; for (var vi = 0; vi < NV; vi++) vS.push([Math.random() * 6.3, 3 + Math.random() * 9, Math.random() * 26]);

    /* Vecinos: un personaje por zona que saluda y da una pista. Solo se dibujan de cerca. */
    var vec = VECINOS.filter(function (q) { return q.z === Q; }).map(function (q, i) { var p = LUG[q.z], x, z, n = 0; do { var a = 2.1 + i * 1.7 + n * .41, k = 8.2 + n % 5 * .9; x = p.x + Math.cos(a) * k; z = p.z + Math.sin(a) * k; n++; } while (n < 200 && (circ.some(function (c) { return Math.hypot(c[0] - x, c[1] - z) < c[2] + 1.3; }) || cajas.some(function (c) { return x > c[0] - 1.3 && x < c[1] + 1.3 && z > c[2] - 1.3 && z < c[3] + 1.3; }) || MIS.some(function (m) { return Math.hypot(PUN[m.id].x - x, PUN[m.id].z - z) < 4.4; }))); circ.push([x, z, .45]); return { q: q, x: x, z: z, m: null, dicho: false }; });
    /* Carpinchos de la costa y los senderos */
    var gCa = (function () {
      var c = '#8f6540', o = '#6f4c30', b = Obra().k(5).ao(.25); b.pon(roca(.52, 2), c, 0, .66, -.08, null, [.88, .82, 1.32]).pon(new T.SphereGeometry(.42, 20, 14), c, 0, .7, -.42, null, [.98, .95, 1]).pon(new T.SphereGeometry(.34, 18, 12), c, 0, .82, .5, [-.5, 0, 0], [.85, .95, 1.05]);
      b.pon(new T.SphereGeometry(.26, 20, 14), c, 0, 1.06, .78, null, [.84, .86, 1.12]).pon(new T.CylinderGeometry(.16, .2, .34, 16), c, 0, 1.0, 1.0, [PI / 2, 0, 0], [.98, 1, .95]).pon(new T.SphereGeometry(.165, 18, 12), o, 0, 1.0, 1.17, null, [.98, .92, .5]).k(10).pon(new T.SphereGeometry(.06, 10, 6), '#241a14', 0, 1.07, 1.235, null, [1.5, .7, .5]);
      [-1, 1].forEach(function (s) { b.k(5).pon(new T.SphereGeometry(.065, 10, 8), o, s * .17, 1.28, .66, null, [.8, 1.1, .5]).k(10).pon(new T.SphereGeometry(.034, 10, 8), '#0d0906', s * .188, 1.17, .9); }); var P1 = Obra().k(5).ao(.3), P2 = Obra().k(5).ao(.3); [[-1, 1, P1], [1, -1, P1], [1, 1, P2], [-1, -1, P2]].forEach(function (k) { k[2].pon(new T.CylinderGeometry(.12, .075, .46, 12), c, k[0] * .24, -.2, k[1] * .42, null).pon(new T.SphereGeometry(.09, 10, 6), '#4a3526', k[0] * .24, -.43, k[1] * .42 + .05, null, [1, .5, 1.4]); }); return [b.geo(), P1.geo(), P2.geo()];
    })(), carp = [];
    (function () { var s = 7, al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (var n = 0; n < 4000 && carp.length < 16; n++) { var x = (al() - .5) * 136, z = (al() - .5) * 136, h = H(x, z), i = carp.length, pa = i % 4 ? carp[i - i % 4] : null; if (i < 4) { x = LUG[Q].x + 20 + (al() - .5) * 9; z = LUG[Q].z + 9 + (al() - .5) * 9; h = H(x, z); } else if (pa) { x = pa.x0 + (al() - .5) * 9; z = pa.z0 + (al() - .5) * 9; h = H(x, z); } else if (h > 2.6) continue; if (h < .5 || Math.hypot(H(x + 1, z) - h, H(x, z + 1) - h) > .5 || Math.hypot(x - LUG.m7.x, z - LUG.m7.z) < 45 || circ.some(function (c) { return Math.hypot(c[0] - x, c[1] - z) < c[2] + 1; }) || cajas.some(function (c) { return x > c[0] - 1.5 && x < c[1] + 1.5 && z > c[2] - 1.5 && z < c[3] + 1.5; }) || carp.some(function (c) { return Math.hypot(c.x0 - x, c.z0 - z) < 1.9; })) continue;
      var g = new T.Group(), ms = gCa.map(function (q, k) { var m = malla(q, mat); m.castShadow = m.receiveShadow = true; if (k) m.position.y = .46; g.add(m); return m; }); g.scale.setScalar(i % 4 === 3 ? .55 : .85 + al() * .25); g.rotation.order = 'YXZ'; esc.add(g); carp.push({ g: g, p: ms, x: x, z: z, x0: x, z0: z, d: al() * 6.3, o: al() * 6.3, t: al() * 6, v: 0, f: al() * 9 }); } })();
    function mueveVecinos(dt) {
      vec.forEach(function (n) { var d = Math.hypot(n.x - ju.x, n.z - ju.z), ve = d < (cal > 1 ? 48 : 30) && ju.y < 40; if (ve && !n.m) { n.m = muneco(TRAJES[n.q.t]); n.m.g.position.set(n.x, suelo(n.x, n.z, H(n.x, n.z) + 1), n.z); esc.add(n.m.g); var s = new T.Sprite(new T.SpriteMaterial({ map: cartelT(TRAJES[n.q.t].n, '#ffe9b0'), depthWrite: false, fog: false, toneMapped: false })); s.scale.set(3, .56, 1); s.position.y = 2.75; n.m.g.add(s); } if (!n.m) return; n.m.g.visible = ve; if (!ve) return;
        var ce = d < 5.5, ob = ce ? Math.atan2(ju.x - n.x, ju.z - n.z) : Math.atan2(LUG[n.q.z].x - n.x, LUG[n.q.z].z - n.z) + PI; n.m.g.rotation.y += Math.atan2(Math.sin(ob - n.m.g.rotation.y), Math.cos(ob - n.m.g.rotation.y)) * Math.min(1, dt * 4); anima(n.m, reloj + n.x, n.q.baila && !ce ? 'baila' : '', 0); if (ce) { n.m.br[1][0].rotation.set(0, 0, 2.55 + Math.sin(reloj * 9) * .25); n.m.br[1][1].rotation.x = 0; }
        if (d < 4 && !n.dicho && !rut.on && !ju.cae && !ju.vuela) { n.dicho = true; cb.habla(TRAJES[n.q.t].n, n.q.dice); } if (d > 9) n.dicho = false; });
      carp.forEach(function (c) { var d = Math.hypot(c.x - ju.x, c.z - ju.z); c.g.visible = d < (cal > 1 ? 85 : 50); if (!c.g.visible) return; c.t -= dt; if (c.t < 0) { c.an = !c.an; c.t = c.an ? 2 + Math.random() * 3 : 3 + Math.random() * 7; var l = Math.hypot(c.x - c.x0, c.z - c.z0); c.o = l > 3 ? Math.atan2(c.x0 - c.x, c.z0 - c.z) : Math.random() * 6.3; } var va = c.an && d > 2.6 ? .8 : 0; c.v += (va - c.v) * Math.min(1, dt * 4); if (c.v > .05) c.d += Math.atan2(Math.sin(c.o - c.d), Math.cos(c.o - c.d)) * Math.min(1, dt * 2); var nx = c.x + Math.sin(c.d) * c.v * dt, nz = c.z + Math.cos(c.d) * c.v * dt; if (H(nx, nz) > .3 && !circ.some(function (q) { return Math.hypot(q[0] - nx, q[1] - nz) < q[2] + .6; }) && !choca(nx, nz, H(nx, nz))) { c.x = nx; c.z = nz; } else { c.o += 2; c.d += dt * 2; }
        c.f += c.v * dt * 7; var y = H(c.x, c.z), sx = Math.sin(c.d), cz = Math.cos(c.d); c.g.position.set(c.x, y - .01, c.z); c.g.rotation.set(-Math.atan2(H(c.x + sx * .5, c.z + cz * .5) - H(c.x - sx * .5, c.z - cz * .5), 1), c.d, 0); c.p[1].rotation.x = Math.sin(c.f) * .5 * c.v; c.p[2].rotation.x = -c.p[1].rotation.x; c.p[0].position.y = Math.abs(Math.sin(c.f)) * .02 * c.v + Math.sin(reloj * 1.8 + c.x0) * .006; c.p[0].rotation.x = c.v < .1 && Math.sin(reloj * .25 + c.z0) > .3 ? .07 : 0; });
    }

    /* Cofres: base, tapa con bisagra, luz y monedas adentro */
    var RAR = [['Común', '#8d99a6', '#b9c6d2'], ['Raro', '#2f7fd6', '#5fb4ff'], ['Épico', '#8a3fd0', '#c67bff'], ['Legendario', '#d98a14', '#ffc44d']], gB = [], gT2 = [], OR = '#e3a93a';
    RAR.forEach(function (q) {
      var b = Obra().ao(.25), l = Obra().ao(.12), i;
      b.k(1).caja('#a06a3c', 0, .1, -.44, 1.5, .62, .09).caja('#a06a3c', 0, .1, .44, 1.5, .62, .09).caja('#93602f', -.73, .1, 0, .09, .62, .9).caja('#93602f', .73, .1, 0, .09, .62, .9).caja('#5e3d20', 0, .08, 0, 1.5, .1, .94);
      b.k(4); [-.76, .76].forEach(function (x) { [-.47, .47].forEach(function (z) { b.caja(q[1], x, .02, z, .16, .72, .16); }); }); b.k(12); [-.42, .42].forEach(function (x) { b.caja(OR, x, .06, .485, .13, .68, .04).caja(OR, x, .06, -.485, .13, .68, .04); }); b.caja(OR, 0, .68, .47, 1.56, .07, .1).caja(OR, 0, .68, -.47, 1.56, .07, .1).caja(OR, -.75, .68, 0, .1, .07, .9).caja(OR, .75, .68, 0, .1, .07, .9).caja(OR, 0, .04, .47, 1.56, .08, .1);
      [-.7, .7].forEach(function (x) { b.pon(new T.TorusGeometry(.11, .025, 8, 16), OR, x * 1.16, .42, 0, [0, PI / 2, 0]); [.2, .62].forEach(function (y) { [.555, -.555].forEach(function (z) { b.pon(new T.SphereGeometry(.035, 10, 4), OR, x * 1.085, y, z); }); }); });
      for (i = 0; i < 34; i++) { var a = i * 2.4, r0 = Math.sqrt(i / 34); b.pon(new T.CylinderGeometry(.09, .09, .025, 10), i % 5 ? '#ffc94a' : q[2], Math.cos(a) * r0 * .58, .56 + (1 - r0) * .15, Math.sin(a) * r0 * .32, [i % 3 * .5 - .4, 0, i % 4 * .4 - .5]); }
      /* tapa: medio cilindro hueco; el origen está en la bisagra */
      l.k(1); for (i = 0; i < 9; i++) { var an = (i + .5) / 9 * PI; l.caja(i % 2 ? '#a06a3c' : '#8f5c30', 0, Math.sin(an) * .42 - .035, .47 + Math.cos(an) * .47, 1.46, .07, .19, [PI / 2 - an, 0, 0]); } [-.72, .72].forEach(function (x) { l.pon(new T.CylinderGeometry(.44, .44, .07, 24, 1, false, 0, PI), '#7e5029', x, 0, .47, [0, 0, PI / 2], [.94, 1, 1.02]); });
      [[-.76, 4, q[1], .16], [.76, 4, q[1], .16], [-.42, 12, OR, .13], [.42, 12, OR, .13]].forEach(function (f) { l.k(f[1]); for (i = 0; i < 12; i++) { var an = (i + .5) / 12 * PI; l.caja(f[2], f[0], Math.sin(an) * .465 - .025, .47 + Math.cos(an) * .515, f[3], .05, .155, [PI / 2 - an, 0, 0]); } });
      l.k(12).caja(OR, 0, 0, .97, 1.56, .07, .1).caja(OR, 0, 0, -.03, 1.56, .07, .1).caja(OR, 0, -.2, 1.01, .28, .34, .07).pon(new T.CylinderGeometry(.05, .05, .03, 16), '#2a1c10', 0, .02, 1.05, [PI / 2, 0, 0]).caja('#2a1c10', 0, -.11, 1.035, .035, .1, .03); gB.push(b.geo()); gT2.push(l.geo());
    });
    var tHalo = (function () { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; var q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
    var gHaz = new T.CylinderGeometry(1.15, .55, 5, 24, 1, true), cofres = [], fuU = {}, ADI = { blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false };
    COFRES.forEach(function (c, i) { if (c[0] !== Q) return;
      var p = LUG[c[0]], x, z, y, gi, n = 0, j = COFRES.slice(0, i).filter(function (k) { return k[0] === c[0]; }).length, q = RAR[i % 4], f = null;
      if (j === 1 || j === 5) { var dm = 75; FU.forEach(function (k, u) { var d = Math.hypot(k[0] - p.x, k[1] - p.z); if (!fuU[u] && d < dm) { dm = d; f = u; } }); }
      if (f != null) { fuU[f] = 1; f = FU[f]; x = f[0] - .7; z = f[1] - 1.05; y = f[2] + 3.2; gi = 0; }
      else { do { var a = rnd() * 2 * PI, r = (j === 0 || j === 4) && n < 120 ? 15.5 + rnd() * 3 : 21 + rnd() * (j > 3 ? 20 : 13); x = p.x + Math.cos(a) * r; z = p.z + Math.sin(a) * r; n++; } while (n < 400 && (H(x, z) < 1 || Math.hypot(x - pico.x, z - pico.z) < 25 || Math.abs(H(x + 1, z) - H(x - 1, z)) > .9 || Math.abs(H(x, z + 1) - H(x, z - 1)) > .9 || circ.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < q[2] + 1.9; }) || cajas.some(function (q) { return x > q[0] - 1.8 && x < q[1] + 1.8 && z > q[2] - 1.8 && z < q[3] + 1.8; }) || MIS.some(function (m) { return Math.hypot(PUN[m.id].x - x, PUN[m.id].z - z) < 5.5; }) || cofres.some(function (o) { return Math.hypot(o.x - x, o.z - z) < (n < 250 ? 9 : 5); }))); y = Math.min(H(x, z), H(x + .6, z), H(x - .6, z), H(x, z + .5), H(x, z - .5)) - .02; gi = Math.atan2(p.x - x, p.z - z); }
      var g = new T.Group(), b = malla(gB[i % 4], mat), t = new T.Group(), l = malla(gT2[i % 4], mat); b.castShadow = b.receiveShadow = l.castShadow = true; t.position.set(0, .75, -.47); t.add(l); g.add(b, t);
      var hz = new T.Mesh(gHaz, new T.MeshBasicMaterial(Object.assign({ map: tHaz, color: q[2], opacity: .34, side: T.DoubleSide }, ADI))), ha = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: tHalo, color: q[2], opacity: .5 }, ADI))); hz.position.y = 3.1; ha.position.y = .75; ha.scale.setScalar(3.4); g.add(hz, ha);
      g.position.set(x, y, z); g.rotation.y = gi; g.scale.setScalar(1.15); esc.add(g); cajas.push([x - .62, x + .62, z - .62, z + .62, y + 1.1, y]); cofres[i] = { g: g, x: x, z: z, on: true, b: b, t: t, hz: hz, ha: ha, a: 0, v: 0, rar: i % 4 };
    });
    var luzC = new T.PointLight('#ffd27a', 0, 9, 1.6), abriendo = null, sonC = 0; esc.add(luzC);
    function abreCofre(i) { var q = cofres[i]; if (!q.on || abriendo) return; q.on = false; abriendo = { q: q, i: i, t: 0 }; cercaDe = null; cb.cerca(null); ju.baila = 0; ju.dir = Math.atan2(q.x - ju.x, q.z - ju.z); luzC.color.set(RAR[q.rar][2]); luzC.position.set(q.x, q.g.position.y + 1.3, q.z); cb.sonido('traba'); }
    var lej = function (q) { return ss(2, 7, Math.hypot(cam.position.x - q.x, cam.position.z - q.z)); };
    function mueveCofres(dt) {
      var c = null, m = 2.9; cofres.forEach(function (q, i) {
        var d = Math.hypot(q.x - ju.x, q.z - ju.z), dy = Math.abs(ju.y - q.g.position.y); q.g.visible = d < 110; if (!q.g.visible) return; q.b.visible = q.t.visible = d < (cal > 1 ? 60 : cal ? 42 : 30); var osc = Math.sin(reloj * 2.6 + i);
        if (q.on) { q.t.rotation.x = d < 6 && dy < 3 ? -.05 - .05 * Math.abs(Math.sin(reloj * 9)) * (Math.sin(reloj * 1.7) > .3 ? 1 : 0) : 0; q.hz.visible = q.ha.visible = true; q.hz.material.opacity = (.17 + osc * .04) * lej(q); q.ha.material.opacity = .5 + osc * .12; if (d < m && dy < 1.6) { m = d; c = i; } if (d < 13 && reloj - sonC > 1.15) { sonC = reloj; cb.sonido('brillo', 1 - d / 14); } }
        else if (!abriendo || abriendo.q !== q) { q.hz.visible = q.ha.visible = false; q.t.rotation.x = -1.85; }
      });
      if (abriendo) {
        var a = abriendo, q = a.q; a.t += dt; var u = cl((a.t - .3) / .55, 0, 1), k = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); q.t.rotation.x = a.t < .3 ? -.07 * Math.abs(Math.sin(a.t * 34)) : -1.85 * k; var br = cl(u * 2, 0, 1) * cl((2.6 - a.t) / 1.2, 0, 1); luzC.intensity = br * 13; q.hz.visible = q.ha.visible = true; q.hz.material.opacity = br * .42 * lej(q); q.ha.material.opacity = br * .7; q.ha.scale.setScalar(3.4 + br * 2.4);
        if (a.t > .42 && !a.f) { a.f = 1; festeja({ x: q.x, y: q.g.position.y - .6, z: q.z }, RAR[q.rar][2]); cb.sonido('cofre'); } if (a.t > .85 && !a.g) { a.g = 1; cb.cofre(a.i, q.rar, RAR[q.rar][0]); } if (a.t > 2.6) { abriendo = null; luzC.intensity = 0; q.ha.scale.setScalar(3.4); }
      }
      return c;
    }
    function actua() { if (!cercaDe) return false; if (cercaDe.indexOf('cofre:') === 0) abreCofre(+cercaDe.slice(6)); else cb.abrir(cercaDe); return true; }

    /* Chispas */
    var cN = 70, cG = new T.BufferGeometry(), cP = new Float32Array(cN * 3), cC = new Float32Array(cN * 3), cV = [], cT = 0; cG.setAttribute('position', new T.BufferAttribute(cP, 3)); cG.setAttribute('color', new T.BufferAttribute(cC, 3)); var chis = new T.Points(cG, new T.PointsMaterial({ size: .55, map: tHalo, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); chis.visible = false; chis.frustumCulled = false; esc.add(chis);
    function festeja(p, uno) { var cs = uno ? [uno, '#ffd873', '#fff3cf', uno] : ['#ffe93b', '#38e0ff', '#ff4dd2', '#4dff7a']; for (var i = 0; i < cN; i++) { cP[i * 3] = p.x; cP[i * 3 + 1] = p.y + 1.5; cP[i * 3 + 2] = p.z; var a = Math.random() * 6.3, v = 2 + Math.random() * 6; cV[i] = [Math.cos(a) * v, 4 + Math.random() * 8, Math.sin(a) * v]; var k = new T.Color(cs[i % 4]); cC[i * 3] = k.r; cC[i * 3 + 1] = k.g; cC[i * 3 + 2] = k.b; } cG.attributes.color.needsUpdate = true; cT = 1.6; chis.visible = true; }

    /* ── Personaje ── */
    function muneco(t) {
      var x0 = t.acc, cz0 = t.cuerpo, F = t.fem, g = new T.Group(), S = function (c, r, tela) { return new T.MeshStandardMaterial({ color: c, roughness: r, bumpMap: tela ? X_.tela : null, bumpScale: tela ? 1.1 : 0, envMapIntensity: .8 }); }, M = function (c) { return S(c, .8, true); }, ap = function (c) { var k = new T.Color(c), q = {}; k.getHSL(q); return k.setHSL(q.h, q.s * .68, q.l * .82); }, a = M(ap(t.c[0])), b = M(ap(t.c[1])), d = M(ap(t.c[2])), pi = S(new T.Color(t.piel).multiply(new T.Color('#f2dcd0')), .55), pe = S(t.pelo, .6), ne = S('#17181f', .35), bl = S('#f2f1ec', .7), oj = S('#fbfaf6', .15), ir = S('#5a3a22', .2), la = S('#b5675a', .5), me = S('#c9ced6', .25); me.metalness = .9; a.side = T.DoubleSide; var brz = cz0 ? pi : a, ant = cz0 || t.corto ? pi : a, le = t.medias ? M(ap(t.medias)) : b; if (cz0 === 'carpincho') { pi.roughness = 1; pi.bumpMap = X_.tela; pi.bumpScale = 2; }
      var add = function (p, geo, m, x, y, z, e) { var q = new T.Mesh(geo, m); q.position.set(x, y, z); if (e) q.scale.set(e[0], e[1], e[2]); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
      var cap = function (r, l) { return new T.CapsuleGeometry(r, l, r < .03 ? 2 : 5, r < .03 ? 7 : 14); }, bola = function (r) { return r < .05 ? new T.SphereGeometry(r, 10, 7) : r < .2 ? new T.SphereGeometry(r, 18, 12) : new T.SphereGeometry(r, 28, 20); }, torno = function (l, ar) { var q = new T.LatheGeometry(new T.SplineCurve(l.map(function (p) { return new T.Vector2(p[0], p[1]); })).getPoints(ar ? 26 : l.length * 2), ar ? 30 : 22), p = q.attributes.position; if (ar) { for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.atan2(x, z), k = 1 + ar * (Math.sin(y * 46 + Math.sin(f * 2) * 2.4 + Math.cos(f) * 1.5) * .6 + Math.sin(y * 83 - Math.sin(f * 3 + 1) * 2) * .35); p.setXYZ(i, x * k, y, z * k); } q.computeVertexNormals(); var n = q.attributes.normal, m = 27; for (i = 0; i < m; i++) { var u = i, w = 30 * m + i, a0 = n.getX(u) + n.getX(w), a1 = n.getY(u) + n.getY(w), a2 = n.getZ(u) + n.getZ(w), h = Math.hypot(a0, a1, a2) || 1; n.setXYZ(u, a0 / h, a1 / h, a2 / h); n.setXYZ(w, a0 / h, a1 / h, a2 / h); } } return q; };
      /* caja de bordes redondeados */
      var cj = function (w, h, p, r) { r = Math.min(r || .05, w / 2.2, h / 2.2, p / 2.2); var s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, k = r * .55; s.moveTo(-x, -y - k); s.lineTo(x, -y - k); s.quadraticCurveTo(x + k, -y - k, x + k, -y); s.lineTo(x + k, y); s.quadraticCurveTo(x + k, y + k, x, y + k); s.lineTo(-x, y + k); s.quadraticCurveTo(-x - k, y + k, -x - k, y); s.lineTo(-x - k, -y); s.quadraticCurveTo(-x - k, -y - k, -x, -y - k); var q = new T.ExtrudeGeometry(s, { depth: p - r * .9, bevelEnabled: true, bevelThickness: r * .45, bevelSize: r * .45, bevelSegments: 2, curveSegments: 3 }); q.translate(0, 0, -(p - r * .9) / 2); return q; };
      /* mechones: esfera con ondas finas */
      var melena = function (r) { var q = new T.SphereGeometry(r, r > .2 ? 60 : 26, r > .2 ? 26 : 12), p = q.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.atan2(x, z + r * .5), k = 1 + .02 * Math.sin(f * 26 + y * 14) + .03 * Math.sin(f * 11 - y * 9) + .016 * Math.sin(f * 47 + y * 22); p.setXYZ(i, x * k, y * k, z * k); } q.computeVertexNormals(); return q; };
      var tor = new T.Group(); tor.position.y = 1.02; g.add(tor);
      if (!cz0) {
      /* buzo: cuerpo, puño inferior, cierre, bolsillos, capucha y cordones */
      add(tor, torno(F ? [[.222, -.1], [.232, -.03], [.205, .1], [.208, .24], [.238, .4], [.228, .53], [.17, .61], [.095, .655], [.082, .66]] : [[.215, -.1], [.235, -.02], [.225, .1], [.235, .26], [.262, .42], [.25, .53], [.19, .61], [.1, .655], [.085, .66]], .022), a, 0, 0, 0, [1.08, 1, .74]); add(tor, torno([[.2, -.13], [.232, -.125], [.24, -.07], [.232, -.02], [.21, -.015]]), d, 0, 0, 0, [1.09, 1, .76]);
      if (t.ropa === 'peto') { add(tor, cj(.27, .27, .03, .04), b, 0, .27, .165).rotation.x = -.04; add(tor, cj(.13, .1, .02, .02), d, 0, .3, .187); [-1, 1].forEach(function (s) { var q = add(tor, cap(.022, .2), b, s * .12, .47, .165, [1, 1, .6]); q.rotation.set(-.32, 0, s * .06); add(tor, bola(.018), me, s * .115, .385, .192, [1, 1, .5]); }); add(tor, torno([[.225, -.13], [.24, -.04], [.222, .08], [.215, .13]], .02), b, 0, 0, 0, [1.09, 1, .77]); }
      else if (t.ropa === 'abierta') { add(tor, cj(.15, .56, .05, .03), d, 0, .27, .17).rotation.x = -.04; [-1, 1].forEach(function (s) { add(tor, cj(.035, .6, .05, .015), a, s * .085, .27, .19).rotation.x = -.05; add(tor, cj(.12, .1, .025, .02), a, s * .15, .4, .155).rotation.y = s * .45; add(tor, cj(.05, .16, .03, .015), a, s * .075, .555, .15).rotation.z = s * .5; add(tor, bola(.013), me, s * .15, .43, .176); }); }
      else { add(tor, cj(.022, .62, .02, .01), me, 0, .26, .188).rotation.x = -.05; [-1, 1].forEach(function (s) { add(tor, cj(.15, .13, .03, .03), d, s * .125, .1, .158).rotation.y = s * .42; add(tor, cap(.011, .15), bl, s * .055, .47, .192).rotation.x = .12; }); }
      if (t.falda) add(tor, new T.LatheGeometry([[.215, -.02], [.25, -.1], [.29, -.2], [.315, -.29]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 36), (function () { var k = M(ap(t.falda)); k.side = T.DoubleSide; return k; })(), 0, 0, 0, [1.05, 1, .85]);
      if (t.panuelo) { add(tor, new T.TorusGeometry(.105, .038, 10, 24), M(ap(t.panuelo)), 0, .64, 0, [1.1, .95, 1.2]).rotation.x = PI / 2; add(tor, new T.ConeGeometry(.1, .17, 4), M(ap(t.panuelo)), 0, .53, .165, [1.1, 1, .25]).rotation.x = PI; }
      var cu = add(tor, new T.TorusGeometry(.125, .05, 12, 28), a, 0, .63, -.02, [1.05, .85, .9]); cu.rotation.x = PI / 2 - .25; add(tor, bola(.15), a, 0, .56, -.15, [1.1, .85, .6]); add(tor, cap(.075, .1), pi, 0, .68, 0);
      /* mochila */
      add(tor, cj(.4, .5, .2, .09), b, 0, .32, -.29); add(tor, cj(.3, .2, .08, .05), d, 0, .2, -.41); add(tor, cj(.32, .02, .02, .008), me, 0, .4, -.392); add(tor, cap(.05, .3), d, 0, .62, -.28).rotation.z = PI / 2; [-1, 1].forEach(function (s) { var c = add(tor, new T.TorusGeometry(.215, .026, 8, 22, PI), b, s * .155, .36, -.035, [1, 1.12, 1]); c.rotation.y = -PI / 2; });
      }
      if (cz0 === 'carpincho') {
        var pg = torno([[.03, -.2], [.2, -.17], [.31, -.06], [.35, .1], [.34, .28], [.28, .46], [.2, .58], [.1, .66]]), pv = pg.attributes.position; for (var i1 = 0; i1 < pv.count; i1++) { var fx = pv.getX(i1), fy = pv.getY(i1), fz = pv.getZ(i1), fk = 1 + .014 * Math.sin(fy * 60 + Math.atan2(fx, fz) * 9) + .01 * Math.sin(Math.atan2(fx, fz) * 31 + fy * 25); pv.setXYZ(i1, fx * fk, fy, fz * fk); } pg.computeVertexNormals();
        add(tor, pg, pi, 0, 0, 0, [1, 1, .92]); add(tor, bola(.27), S(new T.Color(t.piel).lerp(new T.Color('#e8cfa8'), .4), 1, true), 0, .13, .135, [.84, 1.12, .82]);
        /* chaleco abierto, pañuelo y bolso con termo */
        var ch = new T.LatheGeometry([[.33, -.02], [.372, .1], [.362, .28], [.302, .46], [.215, .59]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 36, .55, 2 * PI - 1.1); add(tor, ch, a, 0, 0, 0, [1, 1, .94]); [-1, 1].forEach(function (s) { add(tor, cj(.1, .09, .03, .03), d, s * .27, .1, .22).rotation.y = s * .85; });
        add(tor, new T.TorusGeometry(.185, .055, 12, 28), M('#4f9fc8'), 0, .575, 0, [1, .95, 1]).rotation.x = PI / 2; add(tor, new T.ConeGeometry(.12, .22, 4), M('#4f9fc8'), .04, .45, .265, [1.1, 1, .3]).rotation.x = PI - .25;
        add(tor, cj(.34, .32, .16, .08), b, 0, .24, -.4); add(tor, new T.CylinderGeometry(.045, .045, .3, 16), me, .22, .34, -.4); add(tor, new T.CylinderGeometry(.047, .047, .06, 16), ne, .22, .5, -.4);
      }
      var cab = new T.Group(); cab.position.y = .725; cab.scale.setScalar(.59); tor.add(cab);
      var cr = bola(.34), cp = cr.attributes.position; for (var i0 = 0; i0 < cp.count; i0++) { var cy = cp.getY(i0) / .34, cz = cp.getZ(i0) / .34, k0 = cy < 0 ? 1 - .24 * cy * cy : 1; cp.setXYZ(i0, cp.getX(i0) * k0 * .93, cy * .37, cp.getZ(i0) * (cz > 0 && cy < 0 ? 1 - .06 * cy * cy : 1)); } cr.computeVertexNormals(); if (x0 !== 'carpincho' && x0 !== 'robot' && !cz0) add(cab, cr, pi, 0, .22, 0);
      if (x0 !== 'carpincho' && x0 !== 'robot' && !cz0) {
        [-1, 1].forEach(function (s) { add(cab, bola(.062), oj, s * .122, .25, .268, [1.12, .82, .7]); add(cab, bola(.034), ir, s * .12, .25, .3, [1, 1, .5]); add(cab, bola(.018), ne, s * .12, .25, .3155, [1, 1, .4]); add(cab, bola(.006), S('#ffffff', .1), s * .12 + .012, .262, .322); var pa = add(cab, new T.SphereGeometry(.069, 20, 10, 0, 2 * PI, 0, PI * .3), pi, s * .122, .25, .268, [1.13, .9, .74]); pa.rotation.x = .18; var ce = add(cab, cap(.013, .1), pe, s * .124, .342, .302); ce.rotation.set(0, s * .35, PI / 2 + s * .06); if (F) { for (var pk = 0; pk < 3; pk++) add(cab, cap(.0055, .03), ne, s * (.165 + pk * .013), .283 - pk * .008, .29 - pk * .008).rotation.z = -s * (.7 + pk * .25); add(cab, bola(.022), S(t.aro || '#e8c35a', .25), s * .325, .145, 0); } var or = add(cab, bola(.066), pi, s * .312, .22, -.01, [.45, 1.1, .75]); or.rotation.y = s * .3; });
        add(cab, cap(.021, .07), pi, 0, .205, .325).rotation.x = -.2; add(cab, bola(.036), pi, 0, .163, .338, [1.15, .8, .85]); var bc = add(cab, new T.TorusGeometry(.075, .0125, 8, 20, 1.75), la, 0, .155, .306, [1, 1, .8]); bc.rotation.set(.1, 0, -PI / 2 - .875); 
      }
      var x = t.acc;
      if (x === 'gorro') { add(cab, melena(.352), pe, 0, .27, -.06, [1, .88, .93]); add(cab, bola(.37), a, 0, .39, -.03, [1.01, .72, 1.02]); add(cab, new T.TorusGeometry(.35, .02, 8, 36), d, 0, .42, -.02).rotation.x = PI / 2; var vi = add(cab, new T.CylinderGeometry(.27, .27, .045, 20), d, 0, .445, .26, [1, 1, 1.05]); vi.rotation.x = .12; }
      else if (x === 'coleta') { add(cab, melena(.365), pe, 0, .315, -.065, [1, .92, .95]); add(cab, melena(.15), pe, 0, .1, -.47, [.9, 2.1, .9]).rotation.x = .35; add(cab, new T.TorusGeometry(.07, .025, 8, 18), d, 0, .36, -.42); add(cab, new T.TorusGeometry(.33, .04, 6, 20), d, 0, .42, 0).rotation.x = PI / 2; }
      else if (x === 'antenas') { add(cab, bola(.365), a, 0, .33, -.06, [1.03, .92, 1]); [-1, 1].forEach(function (s) { add(cab, new T.CylinderGeometry(.025, .035, .6), b, s * .24, .82, 0).rotation.z = -s * .2; add(cab, bola(.075), d, s * .3, 1.12, 0); }); add(cab, cj(.6, .15, .1, .06), new T.MeshBasicMaterial({ color: t.c[2] }), 0, .26, .32); }
      else if (x === 'carpincho') {
        cab.scale.setScalar(.78); cab.position.y = .6; var hc = new T.Color(t.pelo); add(cab, melena(.33), pi, 0, .27, -.06, [.95, .94, 1.12]); add(cab, cj(.37, .34, .4, .16), pi, 0, .2, .26); add(cab, cj(.345, .25, .12, .11), S(hc, 1, true), 0, .215, .44); add(cab, cj(.2, .1, .04, .04), ne, 0, .29, .5); [-1, 1].forEach(function (s) { add(cab, bola(.022), S('#000000', .4), s * .055, .285, .527); });
        add(cab, cap(.009, .1), ne, 0, .165, .508); add(cab, cap(.009, .13), ne, 0, .105, .5).rotation.z = PI / 2; add(cab, cj(.07, .055, .02, .008), oj, 0, .082, .497);
        [-1, 1].forEach(function (s) { var o1 = add(cab, bola(.085), S(hc, 1, true), s * .22, .55, -.14, [.8, 1, .5]); o1.rotation.set(-.2, s * .5, -s * .35); add(cab, bola(.05), S('#8a5f4c', .9), s * .226, .555, -.105, [.75, 1, .4]).rotation.y = s * .5; add(cab, bola(.058), S(hc, .9), s * .19, .42, .19, [.85, 1, 1]); add(cab, bola(.046), S('#140d08', .08), s * .208, .425, .207); add(cab, bola(.011), S('#ffffff', .1), s * .23, .447, .245); for (var k = 0; k < 3; k++) { add(cab, cap(.0025, .17), ne, s * .23, .18 + k * .03, .42).rotation.set(0, s * .5, PI / 2 + s * (k - 1) * .18); } });
        add(cab, bola(.13), S('#e8842a', .6), 0, .68, -.05, [1, .88, 1]); add(cab, cap(.012, .03), M('#5a4326'), 0, .805, -.05); add(cab, bola(.065), S('#4f8f3a', .5), .065, .815, -.05, [1.3, .2, .7]).rotation.z = .3;
      }
      else if (x === 'banana') {
        /* cuerpo curvo en dos mitades: la de arriba gira con la cabeza */
        cab.scale.setScalar(1); cab.position.y = .4; var bm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, envMapIntensity: .8 }), ban = function (y0, y1, dy, ot) {
          var N = 34, M2 = 40, P = [], C = [], I = [], c1 = new T.Color('#f0c22e'), c2 = new T.Color('#7a5a22'), c3 = new T.Color('#a9b43c'), k = new T.Color(); for (var i = 0; i <= N; i++) { var y = y0 + (y1 - y0) * i / N, u = (y + .22) / 1.52, R = .262 * Math.pow(Math.max(.0001, Math.sin(PI * Math.min(1, .07 + u * .8))), .55) * (u > .8 ? L(1, .2, ss(.8, .93, u)) : 1) * (u < .06 ? L(.55, 1, u / .06) : 1); if (ot > 0 ? y < .4 : y > .4) R *= .965; var zc = -.3 * Math.pow(Math.max(0, y - .35), 2) - .1 * Math.pow(Math.min(0, y - .35), 2); for (var j = 0; j <= M2; j++) { var f = j / M2 * 2 * PI, q = R * (1 + .045 * Math.cos(f * 5)); P.push(Math.sin(f) * q, y - dy, Math.cos(f) * q + zc); k.copy(c1).lerp(c3, ss(.72, .9, u) * .75).lerp(c2, Math.max(ss(.9, .97, u), ss(.05, 0, u))); var mo = Math.sin(f * 7 + y * 31) * Math.sin(f * 13 - y * 17 + 2); if (mo > .86) k.lerp(c2, .5); k.multiplyScalar(1 - .14 * Math.pow(Math.max(0, Math.cos(f * 5)), 8)); C.push(k.r, k.g, k.b); if (i && j) { var o = i * (M2 + 1) + j; I.push(o - M2 - 2, o - M2 - 1, o, o - M2 - 2, o, o - 1); } } }
          var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
        bm.side = T.DoubleSide; add(tor, ban(-.22, .48, 0, 0), bm, 0, 0, 0); add(cab, ban(.32, 1.3, .4, 1), bm, 0, 0, 0);
        /* cara, lentes redondos y auriculares */
        [-1, 1].forEach(function (s) { add(cab, bola(.052), oj, s * .088, .36, .187, [1, 1.15, .6]); add(cab, bola(.028), ir, s * .085, .36, .212, [1, 1.1, .5]); add(cab, bola(.015), ne, s * .085, .36, .224, [1, 1.1, .4]); add(cab, bola(.006), S('#ffffff', .1), s * .085 + .01, .372, .229); add(cab, new T.TorusGeometry(.073, .009, 10, 32), ne, s * .088, .36, .225); add(cab, cap(.012, .06), S('#7a5a22', .8), s * .09, .468, .185).rotation.z = PI / 2 - s * .2; add(cab, cap(.006, .18), ne, s * .185, .37, .13).rotation.set(PI / 2, 0, 0);
          add(cab, new T.CylinderGeometry(.07, .07, .05, 24), a, s * .262, .36, -.03).rotation.z = PI / 2; add(cab, new T.TorusGeometry(.055, .022, 10, 24), ne, s * .238, .36, -.03).rotation.y = PI / 2; add(cab, bola(.035), S('#e59a4a', .7), s * .15, .27, .19, [1, .6, .4]); });
        add(cab, cap(.007, .02), ne, 0, .365, .235).rotation.z = PI / 2; add(cab, new T.TorusGeometry(.268, .02, 10, 40, PI), a, 0, .37, -.03, [1, 1.12, 1]); var bo = add(cab, new T.TorusGeometry(.05, .01, 8, 22, PI), ne, 0, .262, .24); bo.rotation.set(-.12, 0, PI); add(cab, bola(.03), S('#c4564e', .6), 0, .225, .235, [.9, .5, .4]);
        /* pañuelo, pantalón corto y mochila */
        add(tor, new T.TorusGeometry(.262, .035, 10, 34), d, 0, .36, -.005, [1, 1, 1]).rotation.x = PI / 2; add(tor, new T.ConeGeometry(.13, .22, 4), d, 0, .25, .262, [1.1, 1, .25]).rotation.x = PI; add(tor, torno([[.17, -.19], [.252, -.14], [.27, -.03], [.268, .05]], .02), b, 0, 0, -.01, [1, 1, 1]); add(tor, new T.TorusGeometry(.268, .014, 8, 32), me, 0, .05, -.01).rotation.x = PI / 2; add(tor, cj(.34, .36, .17, .08), a, 0, .2, -.34); add(tor, cj(.24, .14, .06, .04), d, 0, .12, -.44);
      }
      /* peinados */
      else if (x === 'largo') { add(cab, melena(.36), pe, 0, .3, -.065, [1, .92, .95]); var lg = add(cab, melena(.3), pe, 0, -.06, -.2, [1.08, 1.45, .55]); lg.rotation.x = -.1; [-1, 1].forEach(function (s) { add(cab, melena(.12), pe, s * .285, .02, -.02, [.6, 2.5, .95]).rotation.z = s * .05; add(cab, melena(.14), pe, s * .17, .47, .2, [1.25, .5, .75]).rotation.z = -s * .42; }); }
      else if (x === 'afro') { [-1, 1].forEach(function (s) { add(cab, melena(.215), pe, s * .27, .57, -.06); [0, 1, 2, 3, 4, 5].forEach(function (k) { add(cab, melena(.1), pe, s * .27 + Math.cos(k * 1.05) * .15, .57 + Math.sin(k * 1.05) * .15, -.02); }); add(cab, new T.TorusGeometry(.12, .03, 10, 24), d, s * .185, .47, -.05).rotation.set(0, PI / 2, 0); }); add(cab, melena(.352), pe, 0, .28, -.07, [1, .92, .93]); add(cab, new T.TorusGeometry(.345, .035, 10, 36), d, 0, .4, -.015).rotation.x = PI / 2 - .12; }
      else if (x === 'rodete') { add(cab, melena(.358), pe, 0, .3, -.068, [1, .92, .94]); add(cab, melena(.15), pe, 0, .68, -.14, [1, .85, 1]); add(cab, new T.TorusGeometry(.1, .028, 10, 24), d, 0, .6, -.13).rotation.x = PI / 2 - .2; var ha = add(cab, melena(.15), pe, .1, .475, .2, [1.5, .45, .7]); ha.rotation.z = -.3; add(cab, melena(.12), pe, -.17, .47, .19, [1.1, .5, .75]).rotation.z = .5; [-1, 1].forEach(function (s) { add(cab, new T.TorusGeometry(.082, .01, 10, 32), S('#c98a3a', .3), s * .122, .245, .322); add(cab, cap(.006, .28), S('#c98a3a', .3), s * .26, .255, .16).rotation.set(PI / 2, 0, -s * .5); }); add(cab, cap(.007, .03), S('#c98a3a', .3), 0, .255, .345).rotation.z = PI / 2; }
      else if (x === 'trenza') { add(cab, melena(.36), pe, 0, .31, -.066, [1, .93, .95]); add(cab, melena(.15), pe, -.1, .475, .2, [1.5, .45, .7]).rotation.z = .3; add(cab, melena(.12), pe, .17, .47, .19, [1.1, .5, .75]).rotation.z = -.5; for (var i2 = 0; i2 < 8; i2++) { [-1, 1].forEach(function (s) { add(cab, melena(.075), pe, .2 + s * .03 + i2 * .012, .1 - i2 * .085, -.24 + i2 * .055 + (i2 > 3 ? (i2 - 3) * .012 : 0), [.9, 1.25, .8]).rotation.z = s * .55; }); } add(cab, new T.TorusGeometry(.05, .02, 8, 18), d, .295, -.56, .19).rotation.x = PI / 2; add(cab, melena(.055), pe, .3, -.63, .2, [1, 1.5, 1]); add(cab, new T.TorusGeometry(.34, .022, 8, 36), a, 0, .41, -.02).rotation.x = PI / 2 - .1; }
      else if (x === 'corto') { add(cab, melena(.37), pe, 0, .285, -.07, [1.03, .95, .97]); [-1, 1].forEach(function (s) { add(cab, melena(.12), pe, s * .295, .12, .03, [.6, 1.55, 1]); }); add(cab, melena(.17), pe, .07, .455, .2, [1.6, .5, .65]).rotation.z = -.14; add(cab, melena(.11), pe, -.21, .43, .19, [.9, .7, .7]).rotation.z = .6; add(cab, cj(.09, .035, .03, .012), d, -.22, .47, .255).rotation.set(0, -.6, .5); }
      else if (x === 'robot') { add(cab, cj(.7, .6, .58, .12), pi, 0, .26, 0); add(cab, cj(.54, .3, .05, .05), ne, 0, .28, .31); [-1, 1].forEach(function (s) { add(cab, cj(.1, .13, .04), new T.MeshBasicMaterial({ color: '#4df0ff' }), s * .14, .28, .345); }); add(cab, new T.CylinderGeometry(.03, .03, .3), b, 0, .7, 0); add(cab, bola(.09), new T.MeshBasicMaterial({ color: '#ff4d6d' }), 0, .88, 0); }
      else if (x === 'casco') { add(cab, melena(.35), pe, 0, .31, -.065, [1, .9, .92]); add(cab, bola(.52), new T.MeshStandardMaterial({ color: '#cfe6f2', transparent: true, opacity: .2, roughness: .03, metalness: .3, envMapIntensity: 1.8, depthWrite: false }), 0, .24, 0).castShadow = false; add(cab, new T.TorusGeometry(.42, .08, 8, 22), d, 0, -.08, 0).rotation.x = PI / 2; }
      else if (x === 'cresta') { add(cab, melena(.347), pe, 0, .27, -.075, [1, .84, .93]); for (var i = 0; i < 9; i++) add(cab, melena(.1), pe, (i % 2 - .5) * .05, .62 - Math.pow(i - 3, 2) * .011, .25 - i * .075, [.55, 2.1, .8]).rotation.x = .45 - .2 * i; }
      else if (x === 'corona') { add(cab, melena(.355), pe, 0, .3, -.07, [1, .92, .92]); add(cab, new T.CylinderGeometry(.33, .3, .18, 36, 1, true), new T.MeshStandardMaterial({ color: '#ffc42e', roughness: .22, metalness: 1, side: T.DoubleSide }), 0, .62, 0); for (i = 0; i < 6; i++) add(cab, new T.ConeGeometry(.07, .2, 5), a, Math.cos(i * PI / 3) * .31, .8, Math.sin(i * PI / 3) * .31); }
      /* brazos y piernas: hombro o cadera, y codo o rodilla */
      var ext = function (px, py) { var q = new T.Group(), c = new T.Group(); q.position.set(px, py, 0); q.add(c); return [q, c]; };
      var br = [-1, 1].map(function (s) {
        var gr = cz0 === 'carpincho' ? 1.3 : cz0 ? .8 : F ? .9 : 1, e = ext(s * (cz0 === 'carpincho' ? .27 : cz0 ? .225 : F ? .232 : .252), cz0 === 'banana' ? .34 : cz0 ? .42 : .5), c = e[1]; c.position.y = -.3; e[0].scale.set(gr, cz0 === 'carpincho' ? .92 : 1, gr); add(e[0], bola(.1), brz, 0, -.015, 0, [1, 1, .95]); add(e[0], torno([[.074, -.31], [.08, -.2], [.092, -.08], [.096, 0]], cz0 ? 0 : .05), brz, 0, 0, 0); if (ant !== brz) add(e[0], torno([[.078, -.3], [.092, -.29], [.094, -.24], [.084, -.22]]), d, 0, 0, 0); add(c, bola(ant === a ? .079 : .066), ant, 0, 0, 0); add(c, ant === a ? torno([[.06, -.23], [.076, -.2], [.074, -.08], [.076, 0]], .06) : torno([[.044, -.26], [.05, -.2], [.066, -.08], [.066, 0]]), ant, 0, 0, 0); if (ant === a) add(c, torno([[.05, -.262], [.062, -.255], [.066, -.225], [.058, -.2]]), d, 0, 0, 0);
        if (cz0 === 'carpincho') { add(c, bola(.062), S(t.pelo, 1, true), 0, -.3, .01, [.85, 1.1, 1.1]); for (var k = -1; k < 2; k++) add(c, cap(.016, .035), S('#3a2a20', .6), 0, -.375, .012 + k * .035); tor.add(e[0]); return e; }
        add(c, cj(.05, .1, .09, .035), pi, 0, -.3, .005); for (var k = 0; k < 4; k++) { add(c, cap(.0125, .035), pi, 0, -.362 + (k === 3 ? .008 : 0), .036 - k * .024); add(c, cap(.0118, .026), pi, -s * .012, -.4 + (k === 3 ? .012 : 0), .036 - k * .024).rotation.z = -s * .45; } add(c, cap(.0145, .045), pi, -s * .012, -.305, .062).rotation.x = -.55; if (s < 0) { add(c, new T.TorusGeometry(.052, .011, 8, 22), ne, 0, -.262, 0).rotation.x = PI / 2; add(c, cj(.02, .045, .045, .012), me, -.052, -.262, 0); }
        tor.add(e[0]); return e;
      });
      var pi2 = [-1, 1].map(function (s) {
        var e = ext(s * (cz0 === 'carpincho' ? .16 : .118), 1.0), c = e[1]; if (cz0) e[0].scale.x = e[0].scale.z = cz0 === 'carpincho' ? 1.25 : .92; c.position.y = -.44; add(e[0], bola(.125), b, 0, -.02, 0, [1, 1, 1]); add(e[0], torno([[.088, -.45], [.096, -.35], [.115, -.18], [.126, -.02]], .035), b, 0, 0, 0); add(e[0], cj(.03, .16, .13, .03), b, s * .115, -.24, 0); if (cz0) { add(c, bola(.078), pi, 0, 0, 0); add(c, torno([[.05, -.42], [.056, -.36], [.074, -.16], [.078, 0]]), pi, 0, 0, 0); add(e[0], torno([[.1, -.45], [.112, -.44], [.112, -.4], [.1, -.39]]), d, 0, 0, 0); } else { add(c, bola(.092), le, 0, 0, 0); add(c, torno([[.072, -.385], [.084, -.37], [.082, -.3], [.092, -.14], [.09, 0]], .045), le, 0, 0, 0); } if (t.botas) { add(c, torno([[.08, -.45], [.095, -.4], [.1, -.28], [.108, -.2], [.104, -.185]], .02), d, 0, 0, 0); add(c, torno([[.104, -.215], [.116, -.21], [.116, -.175], [.104, -.17]]), bl, 0, 0, 0); } if (cz0 !== 'carpincho') add(c, torno([[.062, -.42], [.07, -.41], [.068, -.37]]), bl, 0, 0, 0);
        if (cz0 === 'carpincho') { var pt = S(t.pelo, 1, true); add(c, bola(.085), pt, 0, -.485, .02, [.9, .75, 1.1]); add(c, cj(.15, .075, .22, .035), pt, 0, -.52, .1); for (var k = -1; k < 2; k++) add(c, cap(.022, .04), S('#3a2a20', .6), k * .047, -.53, .215).rotation.x = PI / 2; g.add(e[0]); return e; }
        /* zapatilla: suela, capellada, puntera, lengüeta y cordones */
        add(c, cj(.135, .055, .33, .05), bl, 0, -.532, .055); add(c, cj(.12, .1, .2, .05), d, 0, -.47, -.005); var em = add(c, bola(.075), d, 0, -.485, .12, [.82, .7, 1.25]); em.rotation.x = .12; add(c, bola(.06), bl, 0, -.503, .185, [.98, .5, .62]); add(c, cj(.06, .03, .12, .015), bl, 0, -.425, .07).rotation.x = .55; for (var k = 0; k < 3; k++) add(c, cap(.007, .06), bl, 0, -.418 - k * .013, .085 + k * .026).rotation.z = PI / 2;
        g.add(e[0]); return e;
      });
      return { g: g, tor: tor, cab: cab, br: br, pi: pi2 };
    }
    function anima(m, t, est, v) {
      var b = m.br, p = m.pi, s = Math.sin(t * 10.5) * v; m.g.children[0].position.y = 1.02; m.tor.rotation.set(0, 0, 0); m.cab.rotation.set(0, 0, 0);
      var pon = function (e, x, z, c) { e[0].rotation.set(x, 0, z); e[1].rotation.x = c; };
      if (est === 'cae') { var fl = Math.sin(t * 13) * .07; pon(b[0], -.5 + fl, -1.75, -.5); pon(b[1], -.5 - fl, 1.75, -.5); pon(p[0], .25 + fl, -.3, .75); pon(p[1], .25 - fl, .3, .75); m.cab.rotation.x = -.6; }
      else if (est === 'patina') { pon(b[0], -.2, -.9, -.5); pon(b[1], -.2, .9, -.5); pon(p[0], -.55, -.12, .6); pon(p[1], .25, .12, .5); m.tor.rotation.y = .5; m.cab.rotation.y = -.45; }
      else if (est === 'vuela') { pon(b[0], PI * .93, -.35, 0); pon(b[1], PI * .93, .35, 0); pon(p[0], .25 + Math.sin(t * 3) * .15, 0, .4); pon(p[1], -.1 - Math.sin(t * 3) * .15, 0, .5); m.tor.rotation.x = .15; }
      else if (est === 'salta') { pon(b[0], -.6, -.7, -.7); pon(b[1], -.6, .7, -.7); pon(p[0], -.9, 0, 1.1); pon(p[1], .35, 0, .7); }
      else if (est === 'baila') { var q = Math.sin(t * 8), w = Math.sin(t * 4); m.tor.position.y = 1.02 + Math.abs(q) * .1; m.tor.rotation.set(0, w * .5, q * .16); pon(b[0], -1.4 + q * .9, -.5, -1.3); pon(b[1], -1.4 - q * .9, .5, -1.3); pon(p[0], -.35 * Math.max(0, q), -.12, .6 * Math.max(0, q)); pon(p[1], -.35 * Math.max(0, -q), .12, .6 * Math.max(0, -q)); m.cab.rotation.z = -q * .2; }
      else if (v > .05) { pon(b[0], s * .95, -.12, -1.15 * v); pon(b[1], -s * .95, .12, -1.15 * v); pon(p[0], -s * 1.0, 0, .25 + Math.max(0, s) * 1.1); pon(p[1], s * 1.0, 0, .25 + Math.max(0, -s) * 1.1); m.tor.position.y = 1.02 + Math.abs(Math.cos(t * 10.5)) * .09 * v; m.tor.rotation.x = .16 * v; m.tor.rotation.y = s * .14; }
      else { var r = Math.sin(t * 2.2); pon(b[0], .05, -.16 - r * .02, -.2); pon(b[1], .05, .16 + r * .02, -.2); pon(p[0], 0, -.07, .02); pon(p[1], 0, .07, .02); m.tor.position.y = 1.02 + r * .015; m.cab.rotation.y = Math.sin(t * .7) * .25; }
    }
    var ala = (function () { var o = Obra().k(10).ao(.12), C = ['#e8495f', '#f2f2ee', '#2f7fd6', '#f5b52e']; for (var i = -8; i < 9; i++) o.caja(C[Math.abs(i) >> 1 & 3], i * .27, 3.72 - i * i * .0125, 0, .285, .045, 1.7, [0, 0, -i * .085]); o.k(4); [-.55, .55].forEach(function (z) { for (var i = -8; i < 9; i++) o.caja('#3a4358', i * .27, 3.67 - i * i * .0125, z, .285, .04, .05, [0, 0, -i * .085]); }); [-1, 1].forEach(function (s) { o.cil('#3a4358', s * .37, 2.2, 0, .022, .022, 1.5, 10).cil('#1c2230', s * .37, 2.16, 0, .036, .036, .2, 10); }); var m = malla(o.geo(), mat); m.castShadow = true; return m; })();

    var tabla = (function () { var o = Obra(); o.caja('#38e0ff', 0, .1, 0, .75, .12, 2).caja('#ff4dd2', 0, .22, 0, .5, .03, 1.7); var g = new T.Group(); g.add(malla(o.geo(), mat)); var b = new T.Mesh(new T.CylinderGeometry(.45, .2, .16, 12), new T.MeshBasicMaterial({ color: '#8ff5ff', transparent: true, opacity: .7 })); g.add(b); return g; })();
    var radar = new T.Mesh(haz, new T.MeshBasicMaterial({ map: tHaz, color: '#38e0ff', transparent: true, opacity: .7, depthWrite: false, side: T.DoubleSide, fog: false })); radar.visible = false; esc.add(radar); var radT = 0;
    var ju = { cae: false, tabla: false, salto: 0, x: 0, y: 6, z: 9, vy: 0, dir: PI, vel: 0, suelo: true, vuela: false, baila: 0 }, per, perL, tr = 0, luzL, lob = new T.Scene(), camL = new T.PerspectiveCamera(32, 1, .1, 60), giroL = 0;
    luzL = luzS(lob, true); luzL.position.set(4, 7, 8); var ped = Obra().k(4); ped.cil('#1b2a78', 0, -.5, 0, 1.7, 1.9, .5, 40).cil('#38b6ff', 0, -.02, 0, 1.5, 1.5, .05, 40).cil('#24409f', 0, .02, 0, 1.32, 1.32, .03, 40); var pm2 = malla(ped.geo(), mat); pm2.receiveShadow = true; lob.add(pm2); lob.environment = Isla._amb;
    function traje(i) { tr = i; if (per) esc.remove(per.g); if (perL) lob.remove(perL.g); per = muneco(TRAJES[i]); perL = muneco(TRAJES[i]); esc.add(per.g); lob.add(perL.g); per.g.rotation.order = 'YXZ'; per.g.add(ala, tabla); ala.visible = ju.vuela; tabla.visible = ju.tabla; }
    traje(0);

    /* ── Controles ── */
    var tec = {}, joy = { x: 0, y: 0 }, yaw = 0, pit = .32, ulti = -9, reloj = 0, modo = 'lobby', cercaDe = null, puedo = true;
    var esTexto = function (e) { return /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || ''); };
    addEventListener('keydown', function (e) {
      if (modo !== 'mundo' || !puedo || esTexto(e) || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toLowerCase(); tec[k] = true;
      if (/^arrow| $/.test(k)) e.preventDefault(); if (k === ' ' && !e.repeat) salta(); if ((k === 'e' || k === 'enter') && !e.repeat && !(k === 'enter' && e.target.tagName === 'BUTTON')) { if (actua()) e.preventDefault(); } if (k === 'b' && !e.repeat) usa(4); if (/^[1-4]$/.test(k) && !e.repeat) usa(+k);
    });
    addEventListener('keyup', function (e) { tec[e.key.toLowerCase()] = false; }); addEventListener('blur', function () { tec = {}; });
    /* Mouse: con un clic queda capturado y mover la mano gira la cámara; el clic actúa. Sin captura también responde, y arrastrar sirve en pantallas táctiles. */
    var arr = null, cap = false, sens = 1, inv = 1, mx = 0, my = 0;
    function gira(dx, dy, k) { if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; yaw -= dx * .0026 * k * sens; pit = cl(pit + dy * .0021 * k * sens * inv, -.75, 1.25); ulti = reloj; }
    function captura() { if (cap || modo !== 'mundo' || !puedo || !canvas.requestPointerLock || !matchMedia('(pointer: fine)').matches) return; try { var p = canvas.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    document.addEventListener('pointerlockchange', function () { cap = document.pointerLockElement === canvas; if (cap && !puedo) document.exitPointerLock(); arr = null; cb.mouse(cap); });
    document.addEventListener('mousemove', function (e) { if (cap && puedo) gira(e.movementX, e.movementY, 1); });
    canvas.addEventListener('pointerdown', function (e) { if (cap) { if (e.button === 0) { if (rut.on || ju.cae) salta(); else actua(); } return; } if (arr) return; arr = [e.pointerId, e.clientX, e.clientY]; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
    canvas.addEventListener('click', function (e) { if (e.pointerType !== 'touch') captura(); });
    canvas.addEventListener('pointermove', function (e) { if (cap) return; if (!arr) { if (modo === 'mundo' && puedo && e.pointerType === 'mouse') gira(e.movementX || 0, e.movementY || 0, .8); return; } if (e.pointerId !== arr[0]) return; var dx = e.clientX - arr[1], dy = e.clientY - arr[2]; arr[1] = e.clientX; arr[2] = e.clientY; if (modo === 'lobby') { giroL += dx * .01; return; } gira(dx, dy, 2); });
    addEventListener('mousemove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
    ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function (e) { if (arr && e.pointerId === arr[0]) arr = null; }); });
    var zoom = 7.6; canvas.addEventListener('wheel', function (e) { if (modo === 'mundo') { zoom = cl(zoom + e.deltaY * .006, 4.5, 14); e.preventDefault(); } }, { passive: false });
    var estV = ''; function avisaV() { var e = rut.on ? 'bus' : ju.cae ? 'cae' : ju.vuela ? 'vuela' : ''; if (e !== estV) { estV = e; cb.vuelo(e); } }
    function tira() { rut.on = false; ju.cae = true; ju.vuela = false; ju.suelo = false; ju.vy = -4; ju.vel = 8; per.g.visible = true; ju.dir = bus.rotation.y; ju.x = bus.position.x; ju.z = bus.position.z; ju.y = ALT - 3; pit = .75; cb.sonido('salto'); }
    function abre() { ju.cae = false; ju.vuela = true; ala.visible = true; pit = .42; cb.sonido('abre'); }
    function usa(n) {
      if (rut.on || ju.cae || ju.vuela) return;
      if (n === 1 && ju.suelo) { ju.vy = 36; ju.suelo = false; ju.salto = 1; ju.baila = 0; cb.sonido('tramp'); festeja(ju); }
      if (n === 2) { ju.tabla = !ju.tabla; tabla.visible = ju.tabla; ju.baila = 0; cb.sonido('ok'); }
      if (n === 3) { var m = 1e9, c = null; cofres.forEach(function (q) { var d = Math.hypot(q.x - ju.x, q.z - ju.z); if (q.on && d < m) { m = d; c = q; } }); if (c) { radT = 15; radar.visible = true; radar.position.set(c.x, c.g.position.y + 20, c.z); } cb.sonido('ok'); cb.radar(c ? Math.round(m) : null); }
      if (n === 4) ju.baila = reloj + 5; cb.item(n, ju.tabla);
    }
    function salta() { if (rut.on) { if (rut.t > 1.2) tira(); return; } if (ju.cae) return abre(); if (ju.vuela) return; if (ju.suelo) { ju.vy = 10.5; ju.suelo = false; ju.baila = 0; cb.sonido('salto'); } else if (ju.y - suelo(ju.x, ju.z, ju.y) > 3) { ju.vuela = true; ala.visible = true; } }
    var discos = [[LUG.intro.x, LUG.intro.z, 9.1, alt.intro + .45], [LUG.m7.x, LUG.m7.z, 5.3, alt.m7 + .56]].concat(MIS.map(function (m) { var p = PUN[m.id]; return [p.x, p.z, 1.5, p.y + .24]; }));
    function suelo(x, z, y) { var h = H(x, z); for (var k = 0; k < discos.length; k++) { var d = discos[k], dx = x - d[0], dz = z - d[1]; if (dx * dx + dz * dz < d[2] * d[2] && y > d[3] - .85) h = Math.max(h, d[3]); } for (var i = 0; i < cajas.length; i++) { var c = cajas[i]; if (x > c[0] - .3 && x < c[1] + .3 && z > c[2] - .3 && z < c[3] + .3 && y > c[4] - .85) h = Math.max(h, c[4]); } return h; }
    function choca(x, z, y) {
      for (var i = 0; i < cajas.length; i++) { var c = cajas[i]; if (x > c[0] - .35 && x < c[1] + .35 && z > c[2] - .35 && z < c[3] + .35 && y <= c[4] - .85 && y + 1.8 > c[5]) return true; }
      return false;
    }
    function empuja() { circ.forEach(function (c) { var dx = ju.x - c[0], dz = ju.z - c[1], d = Math.hypot(dx, dz), r = c[2] + .4; if (d < r && ju.y < H(c[0], c[1]) + 5) { d = d || .01; ju.x = c[0] + dx / d * r; ju.z = c[1] + dz / d * r; } }); }

    var ultD = 7.6, mlx = 0, mly = 0, fo = null;
    function libreCam(max) {
      var sx = Math.sin(yaw) * Math.cos(pit), sy = Math.sin(pit), sz = Math.cos(yaw) * Math.cos(pit), d = 1.6;
      var cop = copas.filter(function (c) { return Math.hypot(c[0] - ju.x, c[2] - ju.z) < max + 3; }), caj = cajas.filter(function (c) { return ju.x > c[0] - max && ju.x < c[1] + max && ju.z > c[2] - max && ju.z < c[3] + max; });
      for (; d < max; d += .4) { var x = ju.x + sx * d, y = ju.y + 1.75 + sy * d, z = ju.z + sz * d; if (cop.some(function (c) { return Math.hypot(c[0] - x, (c[1] - y) * .8, c[2] - z) < c[3] + .3; }) || caj.some(function (c) { return x > c[0] - .4 && x < c[1] + .4 && z > c[2] - .4 && z < c[3] + .4 && y < c[4] + .4 && y > c[5] - .4; })) break; }
      ultD += (Math.min(d, max) - ultD) * (d < ultD ? .5 : .06); return ultD;
    }
    function paso(dt) {
      reloj += dt;
      if (modo === 'lobby') { perL.g.rotation.y = Math.sin(reloj * .5) * .22 + giroL; var bl = reloj < ju.baila; anima(perL, reloj, bl ? 'baila' : '', 0); if (!bl) { mlx += (mx - mlx) * Math.min(1, dt * 6); mly += (my - mly) * Math.min(1, dt * 6); perL.cab.rotation.set(mly * .4, mlx * .75, 0); perL.tor.rotation.y = mlx * .22; } return; }
      var ix = 0, iy = 0; if (puedo) { ix = (tec.d || tec.arrowright ? 1 : 0) - (tec.a || tec.arrowleft ? 1 : 0) + joy.x; iy = (tec.w || tec.arrowup ? 1 : 0) - (tec.s || tec.arrowdown ? 1 : 0) + joy.y; }
      if (rut.on) ix = iy = 0;
      var mag = Math.min(1, Math.hypot(ix, iy)), vmax = ju.cae ? 17 : ju.vuela ? 15 : ju.tabla ? 19 : tec.shift || mag > .97 && joy.y ? 11.5 : 8.6;
      if (mag > .08) {
        ju.baila = 0; var obj = yaw + PI + Math.atan2(-ix, iy), df = Math.atan2(Math.sin(obj - ju.dir), Math.cos(obj - ju.dir)); ju.dir += df * Math.min(1, dt * 11);
        if (!arr && !cap && reloj - ulti > .9 && iy > -.3) yaw -= ix * dt * 1.5; /* la cámara acompaña: útil con touchpad */
      }
      ju.vel += (mag * vmax - ju.vel) * Math.min(1, dt * 9);
      var aire = ju.vuela || ju.cae;
      var dx = Math.sin(ju.dir) * ju.vel * dt, dz = Math.cos(ju.dir) * ju.vel * dt, mar = -.7;
      var va = function (x, z) { return (aire || H(x, z) > mar || suelo(x, z, ju.y) > mar) && !choca(x, z, ju.y) && (aire || suelo(x, z, ju.y) - ju.y < 1.5) && Math.hypot(x, z) < (aire ? 112 : 94); };
      if (rut.on) dx = dz = 0;
      if (va(ju.x + dx, ju.z)) ju.x += dx; if (va(ju.x, ju.z + dz)) ju.z += dz; empuja();
      var s = suelo(ju.x, ju.z, ju.y);
      if (rut.on) {
        rut.t += dt; var av = -LAR + rut.t * VB, bx = Math.sin(rut.a) * av, bz = Math.cos(rut.a) * av; bus.position.set(bx, ALT + Math.sin(reloj * 1.3) * .5, bz); bus.rotation.y = rut.a; bus.rotation.z = Math.sin(reloj * 1.1) * .035; ju.x = bx; ju.z = bz; ju.y = ALT; if (av > 30) tira();
      } else if (ju.cae) {
        ju.vy += (-(tec.shift ? 36 : 23) - ju.vy) * Math.min(1, dt * 1.6); ju.y += ju.vy * dt; if (Math.hypot(ju.x, ju.z) > 62) { var kc = Math.hypot(ju.x, ju.z); ju.x -= ju.x / kc * dt * 18; ju.z -= ju.z / kc * dt * 18; } if (ju.y - Math.max(s, 0) < 24) abre();
      } else if (ju.vuela) { ju.y -= 8.5 * dt; if (s < mar) { var k = Math.hypot(ju.x, ju.z); ju.x -= ju.x / k * dt * 9; ju.z -= ju.z / k * dt * 9; if (ju.y < 4) ju.y = 4; } if (ju.y <= s) { ju.y = s; ju.vy = 0; ju.vuela = false; ala.visible = false; ju.suelo = true; cb.sonido('aterriza'); cb.aterrizo(); } }
      else { ju.vy -= 27 * dt; ju.y += ju.vy * dt; if (ju.salto && ju.vy < 2) { ju.salto = 0; abre(); } if (ju.y <= s || (!ju.salto && ju.suelo && ju.vy <= 0 && ju.y - s < .55)) { ju.salto = 0; ju.y = s; ju.vy = 0; ju.suelo = true; } else if (ju.y - s > .6) ju.suelo = false; }
      per.g.position.set(ju.x, ju.y, ju.z); per.g.rotation.y = ju.dir; per.g.rotation.x += ((ju.cae ? 1.15 : 0) - per.g.rotation.x) * Math.min(1, dt * 6); per.g.visible = !rut.on; bus.visible = rut.on || bus.userData.sale > 0; helices.forEach(function (q) { q.rotation.y += dt * 24; });
      if (!rut.on && bus.userData.sale > 0) { bus.userData.sale -= dt; bus.position.x += Math.sin(rut.a) * VB * 1.6 * dt; bus.position.z += Math.cos(rut.a) * VB * 1.6 * dt; } if (rut.on) bus.userData.sale = 7;
      mueveBots(dt); mueveVecinos(dt); avisaV(); tabla.children[1].scale.setScalar(1 + Math.sin(reloj * 20) * .12); if (ju.tabla) per.g.position.y += .18 + Math.sin(reloj * 5) * .04;
      viento.visible = ju.cae; if (ju.cae) { for (var w = 0; w < NV; w++) { var q0 = vS[w], yy = ju.y - 13 + (q0[2] + reloj * 55) % 26; vP[w * 6] = vP[w * 6 + 3] = ju.x + Math.cos(q0[0]) * q0[1]; vP[w * 6 + 2] = vP[w * 6 + 5] = ju.z + Math.sin(q0[0]) * q0[1]; vP[w * 6 + 1] = yy; vP[w * 6 + 4] = yy + 2.6; } vG.attributes.position.needsUpdate = true; }
      if (radT > 0 && (radT -= dt) <= 0) radar.visible = false;
      anima(per, reloj, ju.cae ? 'cae' : ju.vuela ? 'vuela' : ju.tabla && ju.suelo && reloj > ju.baila ? 'patina' : !ju.suelo ? 'salta' : reloj < ju.baila ? 'baila' : '', cl(ju.vel / 8, 0, 1));
      /* cerca de misiones y cofres */
      var c = null, m = 3.4; for (var id in PUN) { var p = PUN[id], d = Math.hypot(p.x - ju.x, p.z - ju.z); var q = marcas[id]; q.n.visible = d < 34; q.s.position.y = p.y + 3 + Math.sin(reloj * 2.4 + p.x) * .22; if (d < m && Math.abs(ju.y - p.y) < 3) { m = d; c = id; } }
      var qc = mueveCofres(dt); if (qc != null) c = 'cofre:' + qc; if (abriendo || rut.on || ju.cae || ju.vuela) c = null; if (c !== cercaDe) { cercaDe = c; cb.cerca(c); }
      ZS.forEach(function (z) { var t = torm[z.id]; t.op += (t.obj - t.op) * Math.min(1, dt * .9); t.g.visible = t.op > .02; if (t.g.visible) t.g.children.forEach(function (k, i) { k.material.map.offset.x += dt * (i ? -.035 : .05); k.material.opacity = (i ? .34 : .5) * t.op; }); var d = Math.hypot(LUG[z.id].x - ju.x, LUG[z.id].z - ju.z); z._s.visible = d > 30; var es = 1 + ju.y / 75; z._s.scale.set(17 * es, 3.2 * es, 1); });
      gT.offset.x += dt * .012; murOp += (muro.userData.obj - murOp) * Math.min(1, dt); rel -= dt; if (rel < 0) { rel = 4 + Math.random() * 7; relT = .28; } relT -= dt; muro.material.opacity = murOp * (relT > 0 && !lento ? 1 : .78); muro.material.color.set(relT > 0 && !lento ? '#cfc6ee' : '#5c5670');
      var kf = ss(12, 75, ju.y); esc.fog.near = [45, 70, 85][cal] + kf * 130; esc.fog.far = [105, 160, 270][cal] + kf * (600 - [105, 160, 270][cal]); sol.castShadow = cal > 1 && !rut.on;
      if (cT > 0) { cT -= dt; for (var i = 0; i < cN; i++) { cV[i][1] -= 16 * dt; for (var j = 0; j < 3; j++) cP[i * 3 + j] += cV[i][j] * dt; } cG.attributes.position.needsUpdate = true; chis.material.opacity = cl(cT, 0, 1); if (cT <= 0) chis.visible = false; }
      if (cohete.userData.t != null) { var u = cohete.userData.t += dt; llama.visible = u < 12; cohete.position.y = alt.m7 + .6 + (u > 1 ? Math.pow(u - 1, 2) * 1.6 : 0); if (u > 14) { cohete.userData.t = null; cohete.position.y = alt.m7 + .6; llama.visible = false; } }
      humo.forEach(function (s, i) { var u = (reloj * .045 + s.userData.f) % 1; s.position.set(pico.x + u * 26 + Math.sin(i * 2 + reloj * .3) * 1.5, 14 + u * 34, pico.z + u * 9); s.scale.set(7 + u * 24, 6 + u * 20, 1); s.material.opacity = .55 * ss(0, .12, u) * (1 - u); }); luces.forEach(function (s, i) { var k = 1 + .12 * Math.sin(reloj * 13 + i * 2) + .08 * Math.sin(reloj * 29 + i); s.scale.set(.75, 1.1 * k, 1); });
      nubes.rotation.y += dt * .004; agua.position.y = -.15 + Math.sin(reloj * .8) * .06; rayo.rotation.y += dt;
      /* cámara: gira al instante con el mouse, por encima del hombro */
      uT.value = reloj; uJ.value.set(ju.x, ju.y, ju.z);
      var dc0 = rut.on ? 25 : ju.cae ? zoom + 3 : libreCam(ju.vuela ? zoom + 5 : zoom); if (!fo) fo = { x: ju.x, y: ju.y, z: ju.z, d: dc0 + (rut.on ? 22 : 4) }; var sv = Math.min(1, dt * 16); fo.x += (ju.x - fo.x) * sv; fo.y += (ju.y - fo.y) * sv; fo.z += (ju.z - fo.z) * sv; fo.d += (dc0 - fo.d) * Math.min(1, dt * (dc0 < fo.d ? 14 : 4));
      var dc = fo.d, ho = rut.on || W < Hh ? 0 : .55 * cl(dc / 6, 0, 1), px = fo.x + Math.cos(yaw) * ho, pz = fo.z - Math.sin(yaw) * ho, cp = Math.cos(pit), cx = px + Math.sin(yaw) * cp * dc, cz = pz + Math.cos(yaw) * cp * dc, ey = fo.y + (rut.on ? 1 : 1.75), cy = ey + Math.sin(pit) * dc, pisoC = Math.max(H(cx, cz) + .45, .4), sube = Math.max(0, pisoC - cy); cy += sube;
      cam.position.set(cx, cy, cz); cam.lookAt(px, ey + sube * (pit < 0 ? 1 : 0), pz);
      recorta(); sol.position.set(ju.x + 38, ju.y + 60, ju.z + 26); sol.target.position.set(ju.x, ju.y, ju.z);
    }
    function mueveBots(dt) {
      var al = false; bd.forEach(function (b, i) {
        if (rut.on && !b.on && rut.t > b.t) { var z = LUG[Q], a = Math.random() * 6.3, k = 8 + Math.random() * 24; b.on = 1; b.x = bus.position.x; b.y = ALT - 3; b.z = bus.position.z; b.dx = z.x + Math.cos(a) * k; b.dz = z.z + Math.sin(a) * k; }
        if (b.on === 1) { var ex = b.dx - b.x, ez = b.dz - b.z, l = Math.hypot(ex, ez) || 1, h = H(b.x, b.z), v = Math.min(13, l); b.x += ex / l * v * dt; b.z += ez / l * v * dt; b.y -= (b.y - h > 45 ? 17 : 6.5) * dt; b.r = Math.atan2(ex, ez); if (b.y < Math.max(h, 0)) b.on = 2; }
        dum.position.set(b.x || 0, b.y || 0, b.z || 0); dum.rotation.set(0, b.r || 0, 0); dum.scale.setScalar(b.on === 1 ? 1 : 0); dum.updateMatrix(); bots.setMatrixAt(i, dum.matrix); if (b.on === 1) al = true;
      }); bots.visible = al; bots.instanceMatrix.needsUpdate = true;
    }
    /* ── Calidad: baja sola si el equipo va lento ── */
    var W = 0, Hh = 0, rat = function () { return cal === 0 ? .7 : cal === 1 ? 1 : Math.min(devicePixelRatio || 1, 1.5); };
    function calidad(n) { cal = n; sol.castShadow = n > 1; sol.intensity = n > 1 ? 3.4 : 4.4; hemis.forEach(function (q, i) { q.intensity = n > 1 || i ? .75 : 1.5; }); pares.forEach(function (p) { p[0].material = n > 1 ? p[1].a : p[1].b; }); matL.a.color.setScalar(n > 1 ? 1.9 : 1); ZS.forEach(function (z) { z._s.material.color.setScalar(n > 1 ? 1.3 : 1); }); for (var id in marcas) { marcas[id].s.material.color.setScalar(n > 1 ? 1.3 : 1); marcas[id].n.material.color.setScalar(n > 1 ? 1.3 : 1); } pasto.userData.n(n); nubes.visible = n > 0; esc.fog.far = n ? 270 : 190; mide(true); }
    function mide(f) { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (!f && w === W && h === Hh)) return; W = w; Hh = h; ren.setPixelRatio(rat()); ren.setSize(w, h, false); if (pos && cal > 1) pos.tam(w * rat(), h * rat()); cam.aspect = camL.aspect = w / h; cam.fov = w < h ? 72 : 58; cam.updateProjectionMatrix(); camL.updateProjectionMatrix(); }
    /* Calidad alta: sombras de contacto, resplandor, curva de cine y color */
    var pos = (function () {
      if (!ren.capabilities.isWebGL2) return null; var es = new T.Scene(), ca = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; es.add(q);
      var vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', M = function (f, un, fin) { return new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + f, uniforms: un, depthTest: false, depthWrite: false, toneMapped: !!fin }); }, V = function (v) { return { value: v }; };
      var RT = function (o) { return new T.WebGLRenderTarget(4, 4, Object.assign({ type: T.HalfFloatType, depthBuffer: false }, o)); }, A = RT({ depthBuffer: true, samples: 4 }), S = RT(), S2 = RT(), B = [RT(), RT(), RT(), RT()]; A.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
      var lin = 'uniform vec2 nf;float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}', nf = V(new T.Vector2(.1, 700)), pr = V(new T.Vector2()), px = V(new T.Vector2());
      var mS = M('uniform sampler2D D;uniform vec2 pr,px;' + lin + 'vec3 P(vec2 c){float z=lz(texture2D(D,c).r);return vec3((c*2.-1.)*pr*z,-z);}void main(){vec3 p=P(u);if(-p.z>130.){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float r=.75,o=0.,t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,sc=min(r/-p.z,.14);for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,g=t+float(i)*2.39996;vec2 q=u+vec2(cos(g)/pr.x,sin(g)/pr.y)*sc*sqrt(k)*.5;vec3 v=P(q)-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.02+p.z*.0012)/(l+.02)*smoothstep(r*r*2.,0.,l);}float ao=max(0.,1.-o*.15);gl_FragColor=vec4(mix(ao,1.,smoothstep(70.,130.,-p.z)));}', { D: V(A.depthTexture), pr: pr, px: px, nf: nf });
      var mA = M('uniform sampler2D I,D;uniform vec2 px;' + lin + 'void main(){float z=lz(texture2D(D,u).r),s=0.,w=0.;for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){vec2 q=u+vec2(float(x),float(y))*px;float g=step(abs(lz(texture2D(D,q).r)-z),.12+z*.02)+.001;s+=texture2D(I,q).r*g;w+=g;}gl_FragColor=vec4(s/w);}', { I: V(S.texture), D: V(A.depthTexture), px: px, nf: nf });
      var mB = M('uniform sampler2D I;uniform vec2 px;uniform float um;void main(){vec3 s=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 c=min(texture2D(I,u+vec2(float(i),float(j))*px).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));s+=c*max(0.,l-um)/max(l,.001);}gl_FragColor=vec4(s/9.,1.);}', { I: V(null), px: V(new T.Vector2()), um: V(1.15) });
      var mG = M('uniform sampler2D I;uniform vec2 di;void main(){vec3 s=texture2D(I,u).rgb*.2;float w=.2;for(int i=1;i<6;i++){float k=exp(-float(i*i)*.1)*.2;s+=(texture2D(I,u+di*float(i)).rgb+texture2D(I,u-di*float(i)).rgb)*k;w+=2.*k;}gl_FragColor=vec4(s/w,1.);}', { I: V(null), di: V(new T.Vector2()) });
      var mF = M('uniform sampler2D I,O,B1,B2;void main(){vec3 c=texture2D(I,u).rgb*mix(vec3(.30,.31,.35),vec3(1.),texture2D(O,u).r);c+=texture2D(B1,u).rgb*.22+texture2D(B2,u).rgb*.2;vec2 v=u-.5;c*=1.-dot(v,v)*.55;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.9);c*=mix(vec3(.95,.99,1.07),vec3(1.05,1.,.94),smoothstep(.02,.7,l));gl_FragColor=vec4(c*1.12,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', { I: V(A.texture), O: V(S2.texture), B1: V(B[1].texture), B2: V(B[3].texture) }, true);
      var pasa = function (m, d) { q.material = m; ren.setRenderTarget(d || null); ren.render(es, ca); }, borra = function (a, b, x, y) { mG.uniforms.I.value = a.texture; mG.uniforms.di.value.set(x, 0); pasa(mG, b); mG.uniforms.I.value = b.texture; mG.uniforms.di.value.set(0, y); pasa(mG, a); };
      return { tam: function (w, h) { w = Math.round(w); h = Math.round(h); var f = function (r, k) { r.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }; A.setSize(w, h); f(S, 2); f(S2, 2); f(B[0], 4); f(B[1], 4); f(B[2], 14); f(B[3], 14); px.value.set(2 / w, 2 / h); },
        pinta: function () { var k = Math.tan(cam.fov * PI / 360), w = A.width, h = A.height; pr.value.set(k * cam.aspect, k); ren.setRenderTarget(A); ren.render(esc, cam); pasa(mS, S); pasa(mA, S2); mB.uniforms.I.value = A.texture; mB.uniforms.um.value = 1.15; mB.uniforms.px.value.set(1.5 / w, 1.5 / h); pasa(mB, B[1]); borra(B[1], B[0], 4 / w, 4 / h); mB.uniforms.I.value = B[1].texture; mB.uniforms.um.value = 0; mB.uniforms.px.value.set(4 / w, 4 / h); pasa(mB, B[3]); borra(B[3], B[2], 14 / w, 14 / h); pasa(mF); } };
    })();
    function dibuja() {
      mide(); if (modo === 'lobby') { var v = W < Hh * .95; camL.position.set(0, 1.75, v ? 11.6 : 6.4); camL.lookAt(0, v ? .95 : 1.22, 0); ren.render(lob, camL); } else if (cal > 1 && pos) pos.pinta(); else ren.render(esc, cam);
    }
    var ant = 0, cu = 0, su = 0, manual = false, lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function bucle(t) {
      if (Isla.parado) return; requestAnimationFrame(bucle); if (!puedo && (rut.on || ju.cae)) { ant = t; return; } var dt = (t - ant) / 1000; ant = t; if (dt > 1) return; if (document.hidden) return;
      if (modo === 'mundo' && !puedo && (cu++ & 3)) { return; } /* con un panel abierto, el mundo casi descansa */
      paso(Math.min(dt, .05)); dibuja();
      if (modo === 'mundo' && puedo && !manual) { su += dt; cu++; if (su > 3) { if (cu / su < 27 && cal > 0) calidad(cal - 1); su = cu = 0; } }
    }
    [esc, lob].forEach(function (s) { s.traverse(function (o) { if (o.material && /Basic|Sprite|Points|LineBasic/.test(o.material.type)) o.material.toneMapped = false; }); });
    calidad(cal); requestAnimationFrame(bucle);

    return {
      /* foto del traje con fondo transparente: sirve para rehacer trajes/N.webp */
      retrato: function (i, giro) { traje(i); perL.g.rotation.y = giro == null ? -.32 : giro; anima(perL, .4, '', 0); perL.cab.rotation.y = .18; pm2.visible = false; var c = new T.PerspectiveCamera(22, canvas.width / canvas.height, .1, 40); c.position.set(0, 1.45, 6.1); c.lookAt(0, 1.17, 0); ren.render(lob, c); pm2.visible = true; return canvas.toDataURL('image/webp', .86); },
      escena: esc, vecinos: vec, carpinchos: carp, captura: captura, suelta: function () { if (cap) document.exitPointerLock(); }, mouse: function (s, v) { sens = s; inv = v ? -1 : 1; }, actua: actua, capturado: function () { return cap; },
      modo: function (m) { modo = m; tec = {}; if (m === 'lobby') ju.baila = 0; }, permite: function (v) { puedo = v; if (!v && cap) document.exitPointerLock(); tec = {}; joy.x = joy.y = 0; su = cu = 0; }, traje: traje, baila: function () { ju.baila = reloj + 4; }, salta: salta, joy: joy, jugador: ju,
      camara: function () { return yaw; }, paso: paso, dibuja: dibuja, festeja: function () { festeja(ju); }, despega: function () { cohete.userData.t = 0; },
      sube: function (x, z) { var d = Math.hypot(x, z); rut.a = d > 25 ? Math.atan2(x, z) : Math.random() * 6.28; rut.t = 0; rut.on = true; ju.cae = ju.vuela = ju.tabla = false; ala.visible = tabla.visible = false; ju.vel = 0; ju.vy = 0; ju.y = ALT; ju.salto = 0; bd.forEach(function (b, i) { b.on = 0; b.t = 2.4 + i * .8; }); yaw = rut.a + PI + .55; pit = .42; ulti = reloj; var bx = -Math.sin(rut.a) * LAR, bz = -Math.cos(rut.a) * LAR; ju.x = bx; ju.z = bz; fo = null; },
      usa: usa, ruta: function () { return rut.on ? { a: rut.a, l: LAR } : null; }, altura: function () { return Math.max(0, ju.y - Math.max(0, H(ju.x, ju.z))); },
      vuela: function (x, z) { rut.on = false; bus.userData.sale = 0; ju.x = x; ju.z = z; ju.y = 72; ju.vy = -14; ju.vuela = false; ju.cae = true; ju.suelo = false; ju.salto = 0; ju.vel = 0; ala.visible = false; ju.dir = Math.atan2(x, z || .01) + PI; yaw = ju.dir + PI; pit = .42; fo = null; },
      irA: function (x, z) { ju.x = x; ju.z = z; ju.y = H(x, z); rut.on = ju.cae = ju.vuela = false; ju.salto = 0; ju.vy = 0; per.g.rotation.x = 0; ala.visible = false; fo = null; },
      calidad: function (n) { if (n == null) return cal; manual = true; calidad(n); }, mira: function (y, p, d) { yaw = y; if (p != null) pit = p; if (d) zoom = d; },
      estado: function (hechas, abiertos, seguida) { MIS.forEach(function (m) { marcas[m.id].s.material.map = hechas(m.id) ? tHecha : tPend; }); cofres.forEach(function (q, i) { if (!abriendo || abriendo.q !== q) q.on = !abiertos(i); }); ZS.forEach(function (z) { var l = MIS.filter(function (m) { return m.z === z.id && !m.mochila; }), n = l.filter(function (m) { return hechas(m.id); }).length; torm[z.id].obj = z.id === 'intro' && !n ? .5 : 1 - n / l.length; }); var tot = MIS.filter(function (m) { return !m.mochila; }), hh = tot.filter(function (m) { return hechas(m.id); }).length; muro.userData.obj = 1 - hh / tot.length; if (seguida && PUN[seguida]) { var p = PUN[seguida]; rayo.visible = true; rayo.position.set(p.x, p.y + 20, p.z); } else rayo.visible = false; },
      cofres: cofres, info: function () { return ren.info.render; }, cal: function () { return cal; }
    };
  };
})();
