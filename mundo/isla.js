/* MUNDO 3D: terreno, construcciones, personaje, cámara y controles. Usa three.min.js (r160, licencia MIT). */
(function () {
  'use strict';
  var PI = Math.PI, L = function (a, b, t) { return a + (b - a) * t; }, cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var semilla = 7, rnd = function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  var hex = function (s) { var n = parseInt(s.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  var mix = function (a, b, t) { return [L(a[0], b[0], t), L(a[1], b[1], t), L(a[2], b[2], t)]; };

  /* ── Terreno (sirve también para el mapa 2D, sin WebGL) ── */
  var R = 126, LUG = {}, alt = { intro: 4, m1: 5.5, m2: 1.7, m3: 1.6, m4: 10, m5: 4.6, m6: 11, m7: 7 };
  var piso = { intro: '#74d04a', m1: '#5fd07a', m2: '#e9cf96', m3: '#a274d8', m4: '#2fa84f', m5: '#c9d3e6', m6: '#f2f9ff', m7: '#5b4654' };
  ZONAS.forEach(function (z, i) {
    if (!i) { LUG[z.id] = { x: 0, z: 0, r: 20 }; return; }
    var a = (i - 6) * 2 * PI / 7, d = z.id === 'm2' ? 90 : 78;
    LUG[z.id] = { x: Math.sin(a) * d, z: -Math.cos(a) * d, r: 19, a: a };
  });
  var camp = { x: 27, z: -21, r: 9 }, m7 = LUG.m7, pico = { x: m7.x + Math.sin(m7.a) * 34, z: m7.z - Math.cos(m7.a) * 34 };
  var m6 = LUG.m6, m3 = LUG.m3;
  var tramos = []; ZONAS.forEach(function (z, i) { if (i) { tramos.push([LUG.intro, LUG[z.id]]); if (i < 7) tramos.push([LUG[z.id], LUG[ZONAS[i + 1].id]]); } }); tramos.push([LUG.intro, camp]);
  var dSeg = function (x, z, s) { var a = s[0], b = s[1], dx = b.x - a.x, dz = b.z - a.z, t = cl(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
  var ruido = function (x, z) { return Math.sin(x * .061 + 1.3) * Math.cos(z * .053 - .7) + .5 * Math.sin(x * .13 - z * .11 + 2) + .25 * Math.cos(x * .27 + z * .23); };
  function H(x, z) {
    var d = Math.hypot(x, z), ang = Math.atan2(z, x), borde = R + 5 * Math.sin(ang * 5 + 1) + 4 * Math.sin(ang * 9), t = ss(borde, borde - 24, d);
    var h = 5.2 + 2.3 * ruido(x, z);
    h += 15 * Math.exp(-(Math.pow(x - m6.x + 26, 2) + Math.pow(z - m6.z + 16, 2)) / 190) + 20 * Math.exp(-(Math.pow(x - m6.x - 20, 2) + Math.pow(z - m6.z + 24, 2)) / 170);
    var dm3 = Math.hypot(x - m3.x, z - m3.z); h += 8 * ss(19, 27, dm3) * ss(42, 30, dm3) * (0.6 + .4 * Math.sin(Math.atan2(z - m3.z, x - m3.x) * 3));
    ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < p.r + 16) h = L(h, alt[q.id], ss(p.r + 16, p.r, e)); });
    var ec = Math.hypot(x - camp.x, z - camp.z); if (ec < 18) h = L(h, 4.6, ss(18, 9, ec));
    h = L(-5, h, t);
    var v = Math.hypot(x - pico.x, z - pico.z); if (v < 25) { var c = 27 * Math.pow(1 - v / 25, 1.25); if (v < 5) c = Math.min(c, 17.5 - (5 - v) * .7); h = Math.max(h, 2 + c); }
    return h;
  }
  var A = hex('#69c944'), Bv = hex('#4fbf4a'), AR = hex('#f3dfa2'), RO = hex('#8f7a86'), CAM = hex('#eccf8e'), NI = hex('#f2f9ff'), LAV = hex('#3c2c3a'), FO = hex('#58d6d0');
  var pisoC = {}; Object.keys(piso).forEach(function (k) { pisoC[k] = hex(piso[k]); });
  function colorT(x, z, h) {
    var c = mix(A, Bv, cl(.5 + .5 * ruido(x * 1.7, z * 1.7), 0, 1)), k;
    ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < 44) c = mix(c, pisoC[q.id], ss(q.id === 'intro' ? 30 : 42, 22, e)); });
    if (h > 14 && z < -40 && Math.hypot(x - pico.x, z - pico.z) > 27) c = mix(c, NI, ss(14, 17, h));
    k = 9; tramos.forEach(function (s) { k = Math.min(k, dSeg(x, z, s)); }); if (k < 3) c = mix(c, CAM, ss(3, 2, k) * .85);
    if (h < 1.5) c = mix(AR, c, ss(.7, 1.5, h)); if (h < 0) c = mix(FO, AR, ss(-2.2, 0, h));
    var v = Math.hypot(x - pico.x, z - pico.z); if (v < 25 && h > 2.4) c = mix(LAV, RO, .15 + .3 * Math.abs(Math.sin(Math.atan2(z - pico.z, x - pico.x) * 7)));
    if (v < 4.6) c = hex('#ff7a1a');
    return c;
  }
  /* Posición de misiones y cofres */
  var PUN = {};
  ZONAS.forEach(function (q, i) {
    var l = MISIONES.filter(function (m) { return m.z === q.id && !m.mochila; }), p = LUG[q.id], r = l.length > 6 ? 14 : 12.5;
    l.forEach(function (m, j) { var a = i * .9 + j * 2 * PI / l.length + (q.id === 'intro' ? 1.2 : 0); PUN[m.id] = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r }; });
  });
  MISIONES.filter(function (m) { return m.mochila; }).forEach(function (m, j) { var a = j * 2 * PI / 5 + .3; PUN[m.id] = { x: camp.x + Math.cos(a) * 6.5, z: camp.z + Math.sin(a) * 6.5 }; });

  function pintaMapa(cv) {
    var n = cv.width, g = cv.getContext('2d'), im = g.createImageData(n, n), K = 2 * 142 / n;
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var x = (i - n / 2) * K, z = (j - n / 2) * K, h = H(x, z), c, o = (j * n + i) * 4;
      if (h < -.2) c = mix(hex('#1c6fe0'), hex('#4fd2f0'), ss(-5, -.2, h)); else { c = colorT(x, z, h); var s = cl(1 + (h - H(x + 1.6, z + 1.6)) * .22, .62, 1.3); c = [c[0] * s, c[1] * s, c[2] * s]; }
      im.data[o] = c[0] * 255; im.data[o + 1] = c[1] * 255; im.data[o + 2] = c[2] * 255; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  var Isla = window.Isla = { H: H, LUG: LUG, PUN: PUN, camp: camp, pintaMapa: pintaMapa, pct: function (x, z) { return [50 + x / 2.84, 50 + z / 2.84]; } };

  /* ── Desde acá, WebGL ── */
  Isla.crear = function (canvas, cb) {
    var T = window.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    var esc = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .1, 700); esc.fog = new T.Fog('#a9e2ff', 85, 270);
    var luzS = function (s, sombra) {
      s.add(new T.HemisphereLight('#dff3ff', '#8a78c8', 1.8)); var d = new T.DirectionalLight('#fff0cc', 2.25); d.position.set(38, 60, 26);
      if (sombra) { d.castShadow = true; d.shadow.mapSize.set(1024, 1024); var c = d.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 5; c.far = 170; d.shadow.bias = -.0012; d.shadow.normalBias = .05; }
      s.add(d, d.target); return d;
    };
    var sol = luzS(esc, true);

    /* Constructor: junta muchas piezas en una sola malla con color por vértice */
    function Obra() {
      var P = [], N = [], C = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
      var o = {
        pon: function (g, color, x, y, z, rot, esq) {
          g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); g.computeBoundingBox(); var b = g.boundingBox, a = b.max.y - b.min.y || 1;
          e.set.apply(e, rot || [0, 0, 0]); q.setFromEuler(e); esq = esq || [1, 1, 1]; m.compose(new T.Vector3(x, y, z), q, new T.Vector3(esq[0], esq[1], esq[2])); col.set(color);
          var p = g.attributes.position, ys = []; for (var i = 0; i < p.count; i++) ys.push((p.getY(i) - b.min.y) / a);
          g.applyMatrix4(m); var n = g.attributes.normal;
          for (i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); var f = .74 + .3 * ys[i]; C.push(col.r * f, col.g * f, col.b * f); }
          return o;
        },
        geo: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; },
        caja: function (c, x, y, z, w, a, d, rot) { return o.pon(new T.BoxGeometry(w, a, d), c, x, y + a / 2, z, rot); },
        cil: function (c, x, y, z, r1, r2, a, s, rot) { return o.pon(new T.CylinderGeometry(r1, r2, a, s || 12), c, x, y + a / 2, z, rot); },
        bola: function (c, x, y, z, r, esq, d) { return o.pon(new T.IcosahedronGeometry(r, d == null ? 1 : d), c, x, y, z, null, esq); },
        cono: function (c, x, y, z, r, a, s, rot) { return o.pon(new T.ConeGeometry(r, a, s || 8), c, x, y + a / 2, z, rot); }
      };
      return o;
    }
    var mat = new T.MeshLambertMaterial({ vertexColors: true }), matL = new T.MeshBasicMaterial({ vertexColors: true });
    var O = Obra(), Z = Obra(), cajas = [], circ = [], copas = [];
    /* bloque sólido: se puede chocar y también subirse */
    var solido = function (c, x, y, z, w, a, d) { O.caja(c, x, y, z, w, a, d); cajas.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + a, y]); };
    var redondo = function (x, z, r) { circ.push([x, z, r]); };

    /* Terreno, agua y cielo */
    (function () {
      var n = 170, g = new T.PlaneGeometry(300, 300, n, n); g.rotateX(-PI / 2); var p = g.attributes.position, c = [], k = new T.Color();
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), h = H(x, z), q = colorT(x, z, h); p.setY(i, h); k.setRGB(q[0], q[1], q[2], T.SRGBColorSpace); c.push(k.r, k.g, k.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); var m = new T.Mesh(g, mat); m.receiveShadow = true; esc.add(m);
      var cielo = new T.Mesh(new T.SphereGeometry(500, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
        vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 p;void main(){float h=max(p.y,0.);vec3 c=mix(vec3(.72,.93,1.),vec3(.27,.68,1.),smoothstep(0.,.22,h));c=mix(c,vec3(.09,.30,.92),smoothstep(.18,.85,h));float s=dot(p,normalize(vec3(.5,.62,.34)));c+=vec3(1.,.85,.5)*(smoothstep(.993,.996,s)+.35*pow(max(s,0.),18.));gl_FragColor=vec4(c,1.);}' }));
      esc.add(cielo); Isla._cielo = cielo;
    })();
    var agua = new T.Mesh(new T.CircleGeometry(480, 48), new T.MeshLambertMaterial({ color: '#1fb4f0', transparent: true, opacity: .78 })); agua.rotation.x = -PI / 2; agua.position.y = -.15; esc.add(agua);
    var fondo = new T.Mesh(new T.CircleGeometry(480, 48), new T.MeshLambertMaterial({ color: '#58d6d0' })); fondo.rotation.x = -PI / 2; fondo.position.y = -5.05; esc.add(fondo);

    /* ── Construcciones por zona ── */
    var y0, X, ZZ; var en = function (id) { X = LUG[id].x; ZZ = LUG[id].z; y0 = alt[id]; };
    var cartelT = function (txt, col) {
      var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 96; g.font = '56px Lilita, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var w = Math.min(500, g.measureText(txt).width);
      g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#0b1550'; g.strokeText(txt, 256, 50, 490); g.fillStyle = col || '#fff'; g.fillText(txt, 256, 50, 490);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    };
    (function plaza() {
      en('intro'); O.cil('#dfe7f7', X, y0 - .4, ZZ, 9, 9.6, .8, 32).cil('#3f7bff', X, y0 + .3, ZZ, 7.4, 7.4, .16, 32).cil('#dfe7f7', X, y0 + .38, ZZ, 6.2, 6.2, .14, 32);
      /* computadora gigante */
      solido('#27408f', X, y0, ZZ, 4.4, 1.6, 4.4); O.caja('#f7f1de', X, y0 + 1.6, ZZ, 5.6, 5, 4); O.caja('#e2d7b8', X, y0 + 6.6, ZZ, 5, .5, 3.4); O.caja('#1a2350', X, y0 + 2.5, ZZ + 2.02, 4.5, 3.4, .12); O.caja('#1a2350', X, y0 + 2.5, ZZ - 2.02, 4.5, 3.4, .12); redondo(X, ZZ, 3.3);
      [1, -1].forEach(function (s) { Z.caja('#4df0ff', X - .95, y0 + 4.2, ZZ + 2.1 * s, .5, .9, .1).caja('#4df0ff', X + .95, y0 + 4.2, ZZ + 2.1 * s, .5, .9, .1); for (var i = -2; i < 3; i++) Z.caja('#4df0ff', X + i * .5, y0 + 3.1 + Math.abs(i) * .22, ZZ + 2.1 * s, .5, .25, .1); });
      O.cil('#c9d3e6', X + 1.6, y0 + 7, ZZ, .08, .1, 2.6, 6); Z.bola('#ff4d6d', X + 1.6, y0 + 9.8, ZZ, .32);
      [[-14, -9, '#ff4d6d'], [-16, 3, '#ffb020'], [-9, -15, '#38b6ff']].forEach(function (t) { var a = X + t[0], b = ZZ + t[1], h = H(a, b); solido('#8a5a34', a, h - .2, b, 3.4, 1.3, 1.6); [[-1.7, -1], [1.7, -1], [-1.7, 1], [1.7, 1]].forEach(function (k) { O.cil('#6b4326', a + k[0], h, b + k[1], .1, .1, 3, 6); }); for (var i = 0; i < 5; i++) O.caja(i % 2 ? '#ffffff' : t[2], a - 1.6 + i * .8, h + 2.9, b, .8, .22, 2.9, [.12, 0, 0]); });
      for (var i = 0; i < 8; i++) { var an = i * PI / 4 + .4, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b); O.cil('#33407a', a, h, b, .1, .14, 4.4, 6); O.caja(ZONAS[i].col, a + .75, h + 2.5, b, 1.4, 1.8, .08); redondo(a, b, .35); }
      /* campamento Mochila */
      var h = 4.6; O.bola('#ff8a1f', camp.x, h + 1.7, camp.z, 1.9, [1, 1.15, .8], 2).bola('#ffb35c', camp.x, h + 1.1, camp.z + 1.2, 1.1, [1.1, .8, .7], 2).caja('#8a3d08', camp.x, h + 3.4, camp.z, .9, .5, .4); O.cil('#8a3d08', camp.x - 1.05, h + .3, camp.z - 1.3, .2, .2, 2.7, 6).cil('#8a3d08', camp.x + 1.05, h + .3, camp.z - 1.3, .2, .2, 2.7, 6); redondo(camp.x, camp.z, 2.3);
    })();
    (function fuerte() {
      en('m1'); var p = '#7fb2ea', q = '#4d7fc4'; solido(p, X, y0 - .2, ZZ, 7, 5, 7); solido(q, X, y0 + 4.8, ZZ, 5, 3, 5); O.caja('#24408a', X, y0, ZZ + 3.52, 2.2, 3.2, .1);
      [-3.2, -1.1, 1.1, 3.2].forEach(function (i) { [-3.2, 3.2].forEach(function (j) { O.caja('#a5cdf7', X + i, y0 + 4.8, ZZ + j, .9, .9, .6).caja('#a5cdf7', X + j, y0 + 4.8, ZZ + i, .6, .9, .9); }); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { var a = X + s[0] * 4.4, b = ZZ + s[1] * 4.4; O.cil(q, a, y0 - .3, b, 1.3, 1.5, 7, 10).cil('#a5cdf7', a, y0 + 6.7, b, 1.6, 1.4, .8, 10).cono('#ff4d6d', a, y0 + 7.5, b, 1.8, 2.8, 10); Z.caja('#ffe98a', a + s[0] * 1.3, y0 + 4, b, .15, 1, .5); redondo(a, b, 1.6); });
      /* escudo con candado */
      var c = y0 + 11; O.cil('#ffffff', X, c - 1.9, ZZ, 2.6, 2.6, .5, 6, [PI / 2, 0, 0]); Z.cil('#38e0ff', X, c - 1.85, ZZ + .15, 2.1, 2.1, .4, 6, [PI / 2, 0, 0]); O.caja('#ffd23f', X, c - 2.7, ZZ + .45, 1.5, 1.2, .4); O.pon(new T.TorusGeometry(.5, .14, 6, 14, PI), '#ffd23f', X, c - 1.5, ZZ + .45);
      for (var i = 0; i < 22; i++) { var an = i * 2 * PI / 22; if (i % 11 < 2) continue; var a = X + Math.cos(an) * 18.5, b = ZZ + Math.sin(an) * 18.5, h = H(a, b); O.caja(i % 2 ? p : q, a, h - .4, b, 4.6, 2.3 + (i % 2) * .5, 1, [0, -an + PI / 2, 0]); redondo(a, b, 1.9); }
    })();
    (function puerto() {
      en('m2'); var C = ['#ff8a1f', '#1f9bff', '#22c07a', '#ff4d6d', '#ffd23f'];
      /* faro-antena */
      for (var i = 0; i < 5; i++) O.cil(i % 2 ? '#ff5a3c' : '#ffffff', X, y0 - .2 + i * 2.2, ZZ, 1.9 - i * .2, 2.1 - i * .2, 2.2, 14); O.cil('#24407a', X, y0 + 10.8, ZZ, 1.7, 1.7, .3, 14); Z.cil('#fff3a0', X, y0 + 11.1, ZZ, .8, .8, 1.3, 10); O.cono('#ff5a3c', X, y0 + 12.4, ZZ, 1.4, 1.5, 12); redondo(X, ZZ, 2.5);
      [[-7, -5, 0], [-7, -5, 1], [-3.6, -8, 0], [7, -4, 0], [7, -4, 1], [7, -4, 2], [5, 7, 0], [-6, 6.5, 0], [-6, 6.5, 1]].forEach(function (k, i) { var c = C[i % 5], a = X + k[0], b = ZZ + k[1], h = y0 - .2 + k[2] * 1.9; solido(c, a, h, b, 5, 1.9, 2.1); for (var j = -2; j < 3; j++) O.caja('#ffffff', a + j * .9, h + .3, b + 1.07, .12, 1.3, .06).caja('#ffffff', a + j * .9, h + .3, b - 1.07, .12, 1.3, .06); O.caja('#ffffff', a - 2.52, h + .3, b, .06, 1.3, .12).caja('#ffffff', a + 2.52, h + .3, b, .06, 1.3, .12); });
      var ax = Math.sin(LUG.m2.a), az = -Math.cos(LUG.m2.a);
      for (i = 0; i < 12; i++) { var a = X + ax * (17 + i * 2.1), b = ZZ + az * (17 + i * 2.1); solido(i % 2 ? '#b07a45' : '#c98d52', a, 1.1, b, 4.4, .35, 4.4); }
      /* barco de paquetes */
      a = X + ax * 40 + 10; b = ZZ + az * 40; O.caja('#24407a', a, -.6, b, 6, 2.4, 14).caja('#ffffff', a, 1.8, b + 4.5, 4.4, 3, 3).caja('#ff8a1f', a, 1.8, b - 1, 2.4, 1.8, 2.4).caja('#22c07a', a, 1.8, b - 4, 2.4, 1.8, 2.4);
      /* torres de servidores */
      [[-13, -12], [13, -11], [14, 9]].forEach(function (k) { var a = X + k[0], b = ZZ + k[1], h = H(a, b); solido('#2b3563', a, h - .3, b, 2.2, 5.5, 2.2); for (var j = 0; j < 7; j++) [1, -1].forEach(function (s) { var c = j % 3 ? '#4dffb0' : '#ffb020', y = h + .5 + j * .7; Z.caja(c, a - .5, y, b + 1.12 * s, .7, .16, .05).caja('#38b6ff', a + .55, y, b + 1.12 * s, .3, .16, .05).caja(c, a + 1.12 * s, y, b - .5, .05, .16, .7).caja('#38b6ff', a + 1.12 * s, y, b + .55, .05, .16, .3); }); });
    })();
    var cristal = function (c, x, y, z, r, a, inc) { Z.pon(new T.ConeGeometry(r, a * .35, 5), c, x + Math.sin(inc[1]) * 0, y + a * .82, z, inc); O.pon(new T.CylinderGeometry(r, r * .75, a * .65, 5), c, x, y + a * .325, z, inc); };
    (function barranco() {
      en('m3'); var c = ['#c65bff', '#7b5bff', '#ff5bd8', '#5bd0ff'];
      [[0, 0, 1.5, 11], [2, 1.3, 1, 7.5], [-1.9, 1, 1.1, 8], [.6, -2, .9, 6], [-1.4, -1.6, .8, 5]].forEach(function (k, i) { cristal(c[i % 4], X + k[0], y0 - .4, ZZ + k[1], k[2], k[3], [0, i, 0]); }); redondo(X, ZZ, 3.2);
      for (var i = 0; i < 24; i++) { var an = i * .2618 + .1, r = 17 + rnd() * 6, a = X + Math.cos(an) * r, b = ZZ + Math.sin(an) * r, t = 1.5 + rnd() * 3; if (dSeg(a, b, tramos[4]) < 3.5 || dSeg(a, b, tramos[3]) < 3.5 || dSeg(a, b, tramos[5]) < 3.5) continue; cristal(c[i % 4], a, H(a, b) - .4, b, .35 + t * .12, t, [0, i, 0]); redondo(a, b, .8); }
      /* 0 y 1 gigantes */
      [[-7, -5, 1], [7, -4, 0], [-6.5, 6, 0], [6, 6.5, 1]].forEach(function (k) { var a = X + k[0], b = ZZ + k[1]; O.cil('#4a2c7a', a, y0 - .3, b, 1.7, 2, .8, 8); if (k[2]) Z.caja('#fff3a0', a, y0 + .5, b, .8, 3.4, .8).caja('#fff3a0', a - .55, y0 + 3, b, .7, .7, .8); else Z.pon(new T.TorusGeometry(1.2, .38, 8, 20), '#8ff5ff', a, y0 + 2.4, b, null, [.85, 1.2, 1]); redondo(a, b, 1.6); });
    })();
    (function altos() {
      en('m4'); var p = ['#e8cf8f', '#d6b56c']; for (var i = 0; i < 5; i++) solido(p[i % 2], X, y0 - .2 + i * 1.3, ZZ, 11 - i * 2, 1.3, 11 - i * 2); solido('#c79f55', X, y0 + 6.3, ZZ, 2.2, 2, 2.2); Z.pon(new T.OctahedronGeometry(1), '#4dff7a', X, y0 + 10.4, ZZ);
      for (i = 0; i < 5; i++) solido('#f4e2b0', X, y0 - .2, ZZ + 6.2 - i, 2.2, .75 + i * 1.3, 1);
      for (i = 0; i < 12; i++) { var an = i * PI / 6 + .26, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b), t = 2 + (i * 7 % 5) * .9; O.cil('#e8cf8f', a, h - .3, b, .65, .75, t, 8).caja('#d6b56c', a, h + t - .3, b, 1.7, .45, 1.7); O.bola('#2fa84f', a + .5, h + t + .3, b, .55); redondo(a, b, .95); }
    })();
    (function barrio() {
      en('m5'); var C = ['#ff4d6d', '#4c97ff', '#ffbf00', '#9966ff', '#59c059', '#ff8c1a'];
      /* edificios hechos de bloques de código apilados */
      [[0, 0, 5, 4], [-7.5, -5.5, 4, 3], [7, -6, 4.2, 5], [-6.5, 6.5, 4, 2], [7.4, 5.6, 4, 3], [0, -9, 4, 2], [-19, -8, 4.5, 4], [18, -10, 4.5, 3], [19, 4, 4, 5], [-18, 7, 4, 3]].forEach(function (e, k) {
        var a = X + e[0], b = ZZ + e[1], h = H(a, b) - .3; for (var i = 0; i < e[3]; i++) { var w = e[2] * (i % 2 ? .86 : 1), c = C[(k + i) % 6]; solido(c, a, h + i * 2.2, b, w, 2.2, w); O.caja(c, a - w * .2, h + i * 2.2 + 2.2, b, w * .22, .28, w * .7); [1, -1].forEach(function (s) { for (var j = -1; j < 2; j += 2) Z.caja('#e6fbff', a + j * w * .22, h + i * 2.2 + .75, b + s * (w / 2 + .02), w * .22, .8, .05).caja('#e6fbff', a + s * (w / 2 + .02), h + i * 2.2 + .75, b + j * w * .22, .05, .8, w * .22); }); }
      });
      /* bandera verde */
      O.cil('#ffffff', X, y0 + 8.4, ZZ, .12, .12, 4.4, 6); O.caja('#2fd15a', X + 1.3, y0 + 11, ZZ, 2.4, 1.5, .1);
      for (var i = 0; i < 6; i++) { var an = i * PI / 3 + .5, a = X + Math.cos(an) * 16.5, b = ZZ + Math.sin(an) * 16.5, h = H(a, b); O.cil('#33407a', a, h, b, .09, .12, 3.4, 6); Z.bola('#fff3a0', a, h + 3.6, b, .35); redondo(a, b, .3); }
    })();
    (function nevado() {
      en('m6'); O.cil('#c9d9f0', X, y0 - .3, ZZ, 6.2, 6.6, 1.5, 24); O.pon(new T.SphereGeometry(5.6, 20, 8, 0, 2 * PI, 0, PI / 2), '#eaf4ff', X, y0 + 1.1, ZZ); O.caja('#24407a', X, y0, ZZ + 5.9, 2.6, 3, 1); Z.caja('#4de8e0', X, y0 + .3, ZZ + 6.42, 1.7, 2.2, .06); redondo(X, ZZ, 6.6);
      /* red neuronal sobre el domo */
      var capas = [[-3, [-1.4, 0, 1.4]], [0, [-2.1, -.7, .7, 2.1]], [3, [-.8, .8]]], np = []; capas.forEach(function (c) { np.push(c[1].map(function (v) { return [X + c[0], y0 + 10 + v, ZZ]; })); });
      for (var i = 0; i < 2; i++) np[i].forEach(function (a) { np[i + 1].forEach(function (b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); Z.pon(new T.BoxGeometry(l, .07, .07), '#8ff5ee', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ZZ, [0, 0, Math.atan2(dy, dx)]); }); });
      np.forEach(function (c, i) { c.forEach(function (a) { Z.bola(['#ff4dd2', '#ffd23f', '#4dffb0'][i], a[0], a[1], a[2], .42, null, 2); }); }); O.cil('#8aa0c4', X, y0 + 6.4, ZZ, .15, .2, 1.6, 6);
      for (i = 0; i < 7; i++) { var an = i * .9 + .5, a = X + Math.cos(an) * 18, b = ZZ + Math.sin(an) * 18, h = H(a, b); O.bola('#ffffff', a, h + .7, b, 1, null, 2).bola('#ffffff', a, h + 2, b, .7, null, 2).bola('#ffffff', a, h + 2.95, b, .5, null, 2).cono('#ff8a1f', a, h + 2.75, b + .7, .12, .6, 6, [PI / 2, 0, 0]); redondo(a, b, 1); }
    })();
    /* cohete: malla aparte para poder despegar */
    en('m7'); O.cil('#8b93b8', X, y0 - .4, ZZ, 5.2, 5.8, .9, 20).cil('#ffd23f', X, y0 + .45, ZZ, 4.2, 4.2, .12, 20).cil('#5b628a', X, y0 + .52, ZZ, 3.6, 3.6, .1, 20); solido('#ff4d6d', X - 4, y0, ZZ, .7, 10, .7); [2, 5, 8].forEach(function (i) { O.caja('#ff8fa3', X - 2.8, y0 + i, ZZ, 2.2, .3, .4); }); redondo(X, ZZ, 2.2);
    var K = Obra(); K.cil('#f7faff', 0, 1.2, 0, 1.5, 1.7, 6.5, 16).cono('#ff4d6d', 0, 7.7, 0, 1.5, 3, 16).cil('#38b6ff', 0, 3, 0, 1.68, 1.68, .5, 16).cil('#4a5278', 0, .4, 0, 1.1, 1.5, .8, 12); for (var fi = 0; fi < 3; fi++) { var fa = fi * 2 * PI / 3; K.caja('#ff4d6d', Math.cos(fa) * 2, .2, Math.sin(fa) * 2, 1.6, 2.4, .25, [0, -fa, 0]); } K.pon(new T.CylinderGeometry(.75, .75, .3, 16), '#ffd23f', 0, 5.8, 1.45, [PI / 2, 0, 0]).pon(new T.CylinderGeometry(.55, .55, .3, 16), '#38e0ff', 0, 5.8, 1.55, [PI / 2, 0, 0]);
    var cohete = new T.Mesh(K.geo(), mat); cohete.position.set(X, y0 + .6, ZZ); cohete.castShadow = true; esc.add(cohete);
    var llama = new T.Mesh(new T.ConeGeometry(1, 5, 10), new T.MeshBasicMaterial({ color: '#ffb020' })); llama.rotation.x = PI; llama.position.y = -2.2; llama.visible = false; cohete.add(llama);
    for (fi = 0; fi < 10; fi++) { var fan = fi * .628 + 2, fx = X + Math.cos(fan) * 18, fz = ZZ + Math.sin(fan) * 18; O.pon(new T.DodecahedronGeometry(1.2 + fi % 3 * .5), '#4a3846', fx, H(fx, fz) + .4, fz); redondo(fx, fz, 1.5); }
    Z.cil('#ff7a1a', pico.x, 13.5, pico.z, 4.8, 4.8, .3, 20).cil('#ffd23f', pico.x, 13.65, pico.z, 2.8, 2.8, .3, 14);
    [[.6, 0], [2.4, .1], [4, -.1]].forEach(function (k) { for (var r = 5; r < 22; r += .8) { var an = k[0] + Math.sin(r * .5 + k[0]) * .12, a = pico.x + Math.cos(an) * r, b = pico.z + Math.sin(an) * r, h = H(a, b); if (h > .2 && Math.hypot(a - X, b - ZZ) > 17) Z.pon(new T.BoxGeometry(1.3, .3, 1.1), '#ff7a1a', a, h + .05, b, [0, -an, -.7]); } });

    /* Fuertes y rampas entre zonas: madera, ladrillo y metal */
    var MATS = [['#c98d52', '#8a5a34'], ['#c9674f', '#8f3f30'], ['#9fb0c8', '#5d6c88']];
    var pared = function (m, x, y, z, w, d) { solido(m[0], x, y, z, w, 3.2, d); var ex = w > d; O.caja(m[1], x, y + 1.45, z, w + .08, .3, d + .08).caja(m[1], x, y + 3, z, w + .12, .25, d + .12); [-1, 1].forEach(function (s) { O.caja(m[1], x + (ex ? s * w / 2 : 0), y, z + (ex ? 0 : s * d / 2), .36, 3.25, .36); }); };
    var rampa = function (m, x, y, z) { for (var i = 0; i < 5; i++) cajas.push([x - 2, x + 2, z + 1.6 - i * .8, z + 2.4 - i * .8, y + .64 * (i + 1), y]); O.caja(m[0], x, y + 1.45, z, 4, .25, 5.12, [Math.atan2(3.2, 4), 0, 0]); [-1.85, 1.85].forEach(function (s) { O.caja(m[1], x + s, y + 1.5, z, .3, .35, 5.2, [Math.atan2(3.2, 4), 0, 0]); }); O.caja(m[1], x, y, z - 1.8, .3, 3, .3); };
    var FU = [];
    for (var fu = 0, fk = 0; fu < 600 && FU.length < 13; fu++) {
      var ux = (rnd() - .5) * 200, uz = (rnd() - .5) * 200, uh = H(ux, uz), bien = uh > 2 && Math.hypot(ux - camp.x, uz - camp.z) > 17 && Math.hypot(ux - pico.x, uz - pico.z) > 33;
      for (var uk in LUG) if (Math.hypot(ux - LUG[uk].x, uz - LUG[uk].z) < 27) bien = false;
      if (tramos.some(function (s) { return dSeg(ux, uz, s) < 7.5; }) || FU.some(function (f) { return Math.hypot(f[0] - ux, f[1] - uz) < 26; })) bien = false;
      [[-4, -4], [4, -4], [-4, 6], [4, 6]].forEach(function (k) { if (Math.abs(H(ux + k[0], uz + k[1]) - uh) > 1.5) bien = false; }); if (!bien) continue;
      var um = MATS[fk++ % 3], uy = uh - .5; FU.push([ux, uz]); rampa(um, ux, uy, uz + 3.9); solido(um[0], ux, uy + 2.95, uz, 4, .25, 4); pared(um, ux - 2, uy, uz, .25, 4); pared(um, ux + 2, uy, uz, .25, 4); pared(um, ux, uy, uz - 2, 4, .25);
      if (fk % 2) { pared(MATS[fk % 3], ux - 2, uy + 3.2, uz, .25, 4); pared(MATS[fk % 3], ux, uy + 3.2, uz - 2, 4, .25); O.cil('#33407a', ux + 1.7, uy + 3.2, uz - 1.7, .07, .09, 5, 6).caja(ZONAS[fk % 8].col, ux + .9, uy + 7, uz - 1.7, 1.5, 1, .08); }
    }
    /* bases de misión */
    MISIONES.forEach(function (m) { var p = PUN[m.id], q = ZONAS.find(function (z) { return z.id === m.z; }); p.y = H(p.x, p.z); O.cil('#1b2a78', p.x, p.y - .3, p.z, 1.5, 1.7, .5, 8); Z.cil(m.mochila ? '#ffb35c' : q.col, p.x, p.y + .18, p.z, 1.15, 1.15, .08, 8); });

    /* ── Vegetación instanciada ── */
    var arb = {
      roble: function (o) { o.cil('#8a5a34', 0, 0, 0, .28, .45, 2.4, 7).bola('#4fc24a', 0, 3.6, 0, 1.7).bola('#6fdc55', .9, 3.1, .5, 1.1).bola('#3faf45', -1, 3.2, -.3, 1.2).bola('#8bea62', .1, 4.7, .1, 1); },
      cerezo: function (o) { o.cil('#7a4a3a', 0, 0, 0, .25, .4, 2.3, 7).bola('#ff9ed2', 0, 3.5, 0, 1.6).bola('#ffc2e4', .9, 3, .4, 1.05).bola('#ff7fc0', -.9, 3.1, -.3, 1.1).bola('#ffd6ee', 0, 4.5, 0, .9); },
      pino: function (o) { o.cil('#6b4326', 0, 0, 0, .25, .35, 1.4, 6).cono('#2b8f66', 0, 1, 0, 1.9, 2.4, 8).cono('#35a878', 0, 2.4, 0, 1.5, 2.2, 8).cono('#eaf6ff', 0, 3.8, 0, 1.05, 2, 8); },
      palma: function (o) { for (var i = 0; i < 5; i++) o.cil(i % 2 ? '#c08a4e' : '#a8743c', i * i * .05, i * .9, 0, .2, .26, .95, 6); for (i = 0; i < 7; i++) { var a = i * 2 * PI / 7; o.pon(new T.BoxGeometry(2.3, .1, .6), i % 2 ? '#3fc45a' : '#2fae4c', .9 + Math.cos(a) * 1.05, 4.45, Math.sin(a) * 1.05, [0, -a, -.35]); } o.bola('#7a4a2a', .9, 4.2, .2, .25); },
      hongo: function (o) { o.cil('#e8d5ff', 0, 0, 0, .3, .45, 2, 8).pon(new T.SphereGeometry(1.5, 10, 6, 0, 2 * PI, 0, PI / 2), '#7b5bff', 0, 1.8, 0).bola('#c9b6ff', .6, 2.9, .6, .3).bola('#c9b6ff', -.6, 2.9, -.3, .35); },
      seco: function (o) { o.cil('#3a2a34', 0, 0, 0, .15, .4, 3, 6).cil('#3a2a34', .5, 1.6, 0, .08, .15, 1.5, 5, [0, 0, -.8]).cil('#3a2a34', -.45, 2, 0, .08, .13, 1.3, 5, [0, 0, .8]); }
    }, lista = {}, dum = new T.Object3D();
    var tipo = function (x, z) { var m = 'roble', b = 46; ZONAS.forEach(function (q) { var p = LUG[q.id], e = Math.hypot(x - p.x, z - p.z); if (e < b) { b = e; m = { intro: 'roble', m1: 'roble', m2: 'palma', m3: 'hongo', m4: 'palma', m5: 'cerezo', m6: 'pino', m7: 'seco' }[q.id]; } }); if (m === 'roble' && rnd() < .15) m = 'cerezo'; return m; };
    var libre = function (x, z, r) { if (H(x, z) < 1.5) return false; for (var i = 0; i < tramos.length; i++) if (dSeg(x, z, tramos[i]) < r) return false; for (var k in LUG) if (Math.hypot(x - LUG[k].x, z - LUG[k].z) < LUG[k].r + 2) return false; return Math.hypot(x - camp.x, z - camp.z) > 11 && Math.hypot(x - pico.x, z - pico.z) > 26 && !FU.some(function (f) { return Math.hypot(f[0] - x, f[1] - z) < 8; }); };
    for (var it = 0, ok = 0; it < 4000 && ok < 330; it++) { var tx = (rnd() - .5) * 240, tz = (rnd() - .5) * 240; if (!libre(tx, tz, 3.6) || circ.some(function (c) { return c[3] && Math.hypot(c[0] - tx, c[1] - tz) < 3.2; })) continue; var tt = tipo(tx, tz), es = .8 + rnd() * .7; (lista[tt] = lista[tt] || []).push([tx, H(tx, tz) - .15, tz, es, rnd() * 6]); circ.push([tx, tz, .55 * es, 1]); copas.push([tx, H(tx, tz) + 3.4 * es, tz, 2.1 * es]); ok++; }
    var instancia = function (g, m, l, sombra) { var im = new T.InstancedMesh(g, m, l.length); l.forEach(function (p, i) { dum.position.set(p[0], p[1], p[2]); dum.scale.setScalar(p[3]); dum.rotation.set(0, p[4], 0); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); }); im.castShadow = !!sombra; esc.add(im); im.frustumCulled = false; return im; };
    Object.keys(lista).forEach(function (k) { var o = Obra(); arb[k](o); instancia(o.geo(), mat, lista[k], true); });
    var ro = Obra(); ro.pon(new T.DodecahedronGeometry(.9), '#a9a4c0', 0, .3, 0, null, [1.2, .8, 1]).pon(new T.DodecahedronGeometry(.5), '#c4c0d8', .9, .15, .4); var pr = [];
    for (it = 0; it < 900 && pr.length < 90; it++) { tx = (rnd() - .5) * 240; tz = (rnd() - .5) * 240; if (libre(tx, tz, 3)) { es = .5 + rnd() * 1.3; pr.push([tx, H(tx, tz), tz, es, rnd() * 6]); circ.push([tx, tz, .9 * es]); } } instancia(ro.geo(), mat, pr, true);
    var pa = Obra(); for (it = 0; it < 4; it++) pa.pon(new T.ConeGeometry(.07, .6, 3), it % 2 ? '#a6ee6a' : '#6fd44e', Math.cos(it * 1.6) * .16, .28, Math.sin(it * 1.6) * .16, [Math.sin(it) * .3, 0, Math.cos(it) * .3]); var pl = [];
    for (it = 0; it < 9000 && pl.length < 2600; it++) { tx = (rnd() - .5) * 230; tz = (rnd() - .5) * 230; if (libre(tx, tz, 2.6) && tipo(tx, tz) !== 'pino') pl.push([tx, H(tx, tz), tz, .7 + rnd() * .8, rnd() * 6]); } var pasto = instancia(pa.geo(), mat, pl);
    var nu = Obra(); nu.bola('#ffffff', 0, 0, 0, 5, [1.4, .7, 1], 2).bola('#ffffff', 6, -.6, 1, 3.6, [1.3, .7, 1], 2).bola('#ffffff', -6, -.8, 0, 3.4, [1.3, .7, 1], 2); var nl = []; for (it = 0; it < 16; it++) { var na = it * .9, nr = 100 + rnd() * 170; nl.push([Math.cos(na) * nr, 62 + rnd() * 35, Math.sin(na) * nr, .8 + rnd() * 1.4, rnd() * 6]); } var nubes = instancia(nu.geo(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#7f9fd8', emissiveIntensity: .35 }), nl);

    var est = new T.Mesh(O.geo(), mat); est.castShadow = est.receiveShadow = true; esc.add(est); esc.add(new T.Mesh(Z.geo(), matL));

    /* ── Marcadores ── */
    var icono = function (t, a, b) { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.translate(64, 64); g.rotate(PI / 4); g.fillStyle = '#0b1550'; g.fillRect(-42, -42, 84, 84); g.fillStyle = a; g.fillRect(-34, -34, 68, 68); g.rotate(-PI / 4); g.fillStyle = b; g.font = '64px Lilita, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 4); var x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return x; };
    var tPend = icono('!', '#ffe93b', '#0b1550'), tHecha = icono('★', '#25c46b', '#ffffff'), marcas = {};
    var haz = new T.CylinderGeometry(.3, .55, 40, 10, 1, true), rayo = new T.Mesh(haz, new T.MeshBasicMaterial({ color: '#ffe93b', transparent: true, opacity: .45, depthWrite: false, side: T.DoubleSide, fog: false })); rayo.visible = false; esc.add(rayo);
    MISIONES.forEach(function (m) { var p = PUN[m.id], s = new T.Sprite(new T.SpriteMaterial({ map: tPend, fog: false, depthWrite: false })); s.scale.setScalar(1.9); s.position.set(p.x, p.y + 3, p.z); var n = new T.Sprite(new T.SpriteMaterial({ map: cartelT(m.n), depthWrite: false, fog: false })); n.scale.set(5.4, 1, 1); n.position.set(p.x, p.y + 4.6, p.z); esc.add(s, n); marcas[m.id] = { s: s, n: n }; });
    ZONAS.forEach(function (q) { var p = LUG[q.id], s = new T.Sprite(new T.SpriteMaterial({ map: cartelT(q.n.toUpperCase(), q.col), fog: false, depthWrite: false })); s.scale.set(26, 4.9, 1); s.renderOrder = 9; s.position.set(p.x, alt[q.id] + 20, p.z); esc.add(s); q._s = s; });

    /* Tormenta de bugs */
    var tt2 = (function () { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 128; for (var i = 0; i < 90; i++) { var y = Math.random() * 128, x = Math.random() * 512, w = 60 + Math.random() * 160; [0, -512].forEach(function (o) { var q = g.createLinearGradient(x + o, 0, x + o + w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,' + (.15 + Math.random() * .4) + ')'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + o, y, w, 1 + Math.random() * 7); }); } g.globalCompositeOperation = 'destination-in'; q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.55, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, 512, 128); var q, t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.x = 2; return t; })();
    var torm = {}; ZONAS.forEach(function (q) { var p = LUG[q.id], g = new T.Group(); [[25, 15, .75], [26.5, 19, .5]].forEach(function (k, i) { var t = tt2.clone(); t.needsUpdate = true; var m = new T.Mesh(new T.CylinderGeometry(k[0] + 2, k[0], k[1], 40, 1, true), new T.MeshBasicMaterial({ map: t, color: i ? '#c04dff' : '#7a2bff', transparent: true, opacity: k[2], depthWrite: false, side: T.DoubleSide })); m.position.y = k[1] / 2 - 2; g.add(m); }); g.position.set(p.x, alt[q.id] - 1, p.z); esc.add(g); torm[q.id] = { g: g, op: 1, obj: 1 }; });

    var gT = tt2.clone(); gT.needsUpdate = true; gT.repeat.set(5, 1); var muro = new T.Mesh(new T.CylinderGeometry(235, 205, 110, 60, 1, true), new T.MeshBasicMaterial({ map: gT, color: '#8a35ff', transparent: true, opacity: .8, side: T.BackSide, depthWrite: false, fog: false })); muro.position.y = 42; muro.renderOrder = -1; muro.userData.obj = 1; esc.add(muro); var murOp = 1, rel = 6, relT = 0;

    /* Ómnibus volador con globo */
    var U = Obra(); (function () {
      var n = '#ff9d1f', v = '#8fe8ff'; U.caja(n, 0, 0, 0, 3.4, 2.9, 8.4).caja('#fff3dc', 0, 2.9, 0, 3.1, .35, 8).caja('#1b2a78', 0, .75, 0, 3.5, .35, 8.5).caja('#1b2a78', 0, -.3, 0, 3, .35, 7.6);
      for (var i = -3; i < 4; i++) [-1, 1].forEach(function (s) { U.caja(v, s * 1.72, 1.45, i * 1.12, .06, 1, .84); });
      U.caja(v, 0, 1.35, 4.22, 2.8, 1.15, .06).caja(v, 0, 1.35, -4.22, 2.4, 1, .06).caja('#1b2a78', 0, .1, 4.3, 3.5, .4, .3).caja('#ffffff', 0, 2.6, 4.25, 2.2, .4, .1);
      [-1, 1].forEach(function (s) { U.bola('#fff7b0', s * 1.2, .8, 4.3, .28).bola('#ff4d6d', s * 1.3, .8, -4.3, .22); [-2.6, 2.6].forEach(function (z) { U.pon(new T.CylinderGeometry(.75, .75, .5, 14), '#22264a', s * 1.6, -.15, z, [0, 0, PI / 2]).pon(new T.CylinderGeometry(.35, .35, .56, 10), '#dfe7f7', s * 1.62, -.15, z, [0, 0, PI / 2]); }); U.caja('#33407a', s * 2.5, 1.9, -1.5, 1.8, .22, .4); });
      [[-1.3, 3], [1.3, 3], [-1.3, -3], [1.3, -3]].forEach(function (k) { U.pon(new T.CylinderGeometry(.06, .06, 5.2, 5), '#6b4326', k[0] * 1.15, 5.6, k[1] * .92, [-k[1] * .03, 0, k[0] * -.06]); });
      var g = new T.SphereGeometry(5.4, 16, 12), cs = ['#ff4d6d', '#ffffff', '#38b6ff', '#ffffff']; for (i = 0; i < 16; i++) U.pon(new T.SphereGeometry(5.4, 1, 12, i * PI / 8, PI / 8), cs[i % 4], 0, 12.6, 0, null, [1, 1.12, 1.12]); U.cil('#1b2a78', 0, 6.4, 0, 1.5, 1.1, .7, 12);
    })();
    var bus = new T.Group(); bus.add(new T.Mesh(U.geo(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#ffffff', emissiveIntensity: .06 }))); bus.visible = false; esc.add(bus);
    var helices = [-1, 1].map(function (s) { var o = Obra(); o.caja('#ffffff', 0, -.06, 0, .3, .12, 3.2).caja('#ffffff', 0, -.06, 0, 3.2, .12, .3).bola('#ff4d6d', 0, .1, 0, .3); var m = new T.Mesh(o.geo(), mat); m.position.set(s * 3.3, 2.2, -1.5); bus.add(m); return m; });
    var rut = { on: false, t: 0, a: 0 }, ALT = 100, VB = 14, LAR = 152;
    /* Otros personajes que saltan del ómnibus (decorativos) */
    var botG = (function () { var o = Obra(); o.bola('#c98a5e', 0, 2.2, 0, .34).caja('#7a2bff', 0, 1.1, 0, .7, .85, .45).caja('#22304f', 0, 1.15, -.35, .5, .6, .25).cil('#22304f', -.2, .2, .1, .14, .13, .9, 6, [.3, 0, 0]).cil('#22304f', .2, .2, -.1, .14, .13, .9, 6, [-.3, 0, 0]).cil('#7a2bff', -.45, 1.9, 0, .1, .1, 1.1, 6, [0, 0, .15]).cil('#7a2bff', .45, 1.9, 0, .1, .1, 1.1, 6, [0, 0, -.15]); for (var i = -3; i < 4; i++) o.caja(i % 2 ? '#ffffff' : '#ffd23f', i * .6, 3.5 - i * i * .055, 0, .62, .08, 1.4, [0, 0, -i * .11]); return o.geo(); })();
    var NB = 12, bots = new T.InstancedMesh(botG, mat, NB), bd = [], bc = new T.Color(); bots.frustumCulled = false; bots.visible = false; esc.add(bots); for (var bi = 0; bi < NB; bi++) { bd.push({ on: 0 }); bots.setColorAt(bi, bc.set(['#ffffff', '#ffb3c0', '#a8ffd0', '#a8d8ff'][bi % 4])); }
    /* Líneas de viento en la caída */
    var NV = 46, vG = new T.BufferGeometry(), vP = new Float32Array(NV * 6); vG.setAttribute('position', new T.BufferAttribute(vP, 3)); var viento = new T.LineSegments(vG, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, fog: false })); viento.frustumCulled = false; viento.visible = false; esc.add(viento);
    var vS = []; for (var vi = 0; vi < NV; vi++) vS.push([Math.random() * 6.3, 3 + Math.random() * 9, Math.random() * 26]);

    /* Cofres */
    var co = Obra(); co.caja('#ffb020', 0, 0, 0, 1.4, .7, .9).caja('#ffd23f', 0, .7, 0, 1.5, .4, 1).caja('#5b3bd0', -.45, 0, 0, .16, 1.13, 1.04).caja('#5b3bd0', .45, 0, 0, .16, 1.13, 1.04).caja('#ffffff', 0, .5, .5, .3, .36, .1); var gCo = co.geo(), brillo = new T.MeshBasicMaterial({ color: '#ffe98a', transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), gBr = new T.CylinderGeometry(.5, 1, 4, 10, 1, true), cofres = [];
    COFRES.forEach(function (c, i) { var p = LUG[c[0]], x, z, n = 0; do { var a = rnd() * 2 * PI, r = 21 + rnd() * 13; x = p.x + Math.cos(a) * r; z = p.z + Math.sin(a) * r; n++; } while (n < 200 && (H(x, z) < 1 || Math.hypot(x - pico.x, z - pico.z) < 25 || Math.abs(H(x + 1, z) - H(x - 1, z)) > 1.3 || circ.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < q[2] + 1.6; }) || cajas.some(function (q) { return x > q[0] - 1.5 && x < q[1] + 1.5 && z > q[2] - 1.5 && z < q[3] + 1.5; }))); var g = new T.Group(), m = new T.Mesh(gCo, mat); m.castShadow = true; g.add(m); var b = new T.Mesh(gBr, brillo); b.position.y = 2.4; g.add(b); g.position.set(x, H(x, z), z); g.rotation.y = rnd() * 6; esc.add(g); cofres.push({ g: g, x: x, z: z, on: true }); });

    /* Chispas */
    var cN = 70, cG = new T.BufferGeometry(), cP = new Float32Array(cN * 3), cC = new Float32Array(cN * 3), cV = [], cT = 0; cG.setAttribute('position', new T.BufferAttribute(cP, 3)); cG.setAttribute('color', new T.BufferAttribute(cC, 3)); var chis = new T.Points(cG, new T.PointsMaterial({ size: .38, vertexColors: true, transparent: true })); chis.visible = false; chis.frustumCulled = false; esc.add(chis);
    function festeja(p) { var cs = ['#ffe93b', '#38e0ff', '#ff4dd2', '#4dff7a']; for (var i = 0; i < cN; i++) { cP[i * 3] = p.x; cP[i * 3 + 1] = p.y + 1.5; cP[i * 3 + 2] = p.z; var a = Math.random() * 6.3, v = 2 + Math.random() * 6; cV[i] = [Math.cos(a) * v, 4 + Math.random() * 8, Math.sin(a) * v]; var k = new T.Color(cs[i % 4]); cC[i * 3] = k.r; cC[i * 3 + 1] = k.g; cC[i * 3 + 2] = k.b; } cG.attributes.color.needsUpdate = true; cT = 1.6; chis.visible = true; }

    /* ── Personaje ── */
    function muneco(t) {
      var g = new T.Group(), M = function (c) { return new T.MeshLambertMaterial({ color: c }); }, a = M(t.c[0]), b = M(t.c[1]), d = M(t.c[2]), pi = M(t.piel), pe = M(t.pelo), ne = M('#171a30'), bl = M('#ffffff');
      var add = function (p, geo, m, x, y, z, e) { var q = new T.Mesh(geo, m); q.position.set(x, y, z); if (e) q.scale.set(e[0], e[1], e[2]); q.castShadow = true; p.add(q); return q; };
      var cap = function (r, l) { return new T.CapsuleGeometry(r, l, 4, 10); }, bola = function (r) { return new T.SphereGeometry(r, 16, 12); }, cj = function (x, y, z) { return new T.BoxGeometry(x, y, z); };
      var tor = new T.Group(); tor.position.y = 1.02; g.add(tor);
      add(tor, cap(.3, .32), a, 0, .3, 0, [1.12, 1, .82]); add(tor, cj(.68, .13, .5), d, 0, -.02, 0); add(tor, cj(.2, .15, .06), bl, 0, -.02, .26); add(tor, cj(.34, .26, .06), d, 0, .42, .25);
      add(tor, cj(.56, .66, .28), b, 0, .36, -.36); add(tor, cj(.42, .24, .12), d, 0, .2, -.54); add(tor, cap(.09, .46), d, 0, .76, -.36).rotation.z = PI / 2;
      var cab = new T.Group(); cab.position.y = .88; tor.add(cab); add(cab, bola(.34), pi, 0, .22, 0, [1, 1.05, .98]);
      [-1, 1].forEach(function (s) { add(cab, bola(.095), bl, s * .13, .24, .265, [.95, 1.25, .6]); add(cab, bola(.056), ne, s * .122, .235, .318, [1, 1.25, .6]); add(cab, bola(.018), bl, s * .122 + .02, .268, .352); var ce = add(cab, cap(.017, .1), pe, s * .135, .405, .295); ce.rotation.z = PI / 2 + s * .16; add(cab, bola(.07), pi, s * .335, .2, 0); });
      var son = add(cab, new T.TorusGeometry(.085, .018, 6, 14, PI * .8), ne, 0, .125, .322); son.rotation.set(-.12, 0, PI * 1.1); add(cab, bola(.045), pi, 0, .18, .345);
      var x = t.acc;
      if (x === 'gorro') { add(cab, bola(.365), pe, 0, .27, -.06, [1, .85, .93]); add(cab, bola(.37), a, 0, .37, -.03, [1.01, .72, 1.02]); var vi = add(cab, new T.CylinderGeometry(.27, .27, .045, 20), d, 0, .425, .24, [1, 1, 1.05]); vi.rotation.x = .12; }
      else if (x === 'coleta') { add(cab, bola(.37), pe, 0, .3, -.06, [1, .92, .95]); add(cab, cap(.12, .4), pe, 0, .2, -.5).rotation.x = .5; add(cab, new T.TorusGeometry(.33, .04, 6, 20), d, 0, .42, 0).rotation.x = PI / 2; }
      else if (x === 'antenas') { add(cab, bola(.37), a, 0, .3, -.05, [1.03, .95, 1]); [-1, 1].forEach(function (s) { add(cab, new T.CylinderGeometry(.025, .035, .6), b, s * .24, .82, 0).rotation.z = -s * .2; add(cab, bola(.075), d, s * .3, 1.12, 0); }); add(cab, cj(.58, .17, .1), new T.MeshBasicMaterial({ color: t.c[2] }), 0, .26, .32); }
      else if (x === 'carpincho') { add(cab, bola(.4), pi, 0, .28, -.03, [1, .95, 1.05]); add(cab, bola(.22), pe, 0, .15, .33, [1.05, .85, 1.25]); add(cab, bola(.085), ne, 0, .25, .55, [1.25, .7, .6]); [-1, 1].forEach(function (s) { add(cab, bola(.09), pe, s * .26, .6, -.08); add(cab, bola(.065), ne, s * .2, .4, .31); add(cab, bola(.02), bl, s * .2 + .02, .43, .365); }); add(cab, bola(.15), a, 0, .78, 0); add(cab, bola(.07), M('#3fae45'), .07, .94, 0, [1.4, .4, .8]); }
      else if (x === 'robot') { add(cab, cj(.72, .62, .6), pi, 0, .26, 0); add(cab, cj(.56, .3, .05), ne, 0, .28, .31); [-1, 1].forEach(function (s) { add(cab, cj(.1, .13, .04), new T.MeshBasicMaterial({ color: '#4df0ff' }), s * .14, .28, .345); }); add(cab, new T.CylinderGeometry(.03, .03, .3), b, 0, .7, 0); add(cab, bola(.09), new T.MeshBasicMaterial({ color: '#ff4d6d' }), 0, .88, 0); }
      else if (x === 'casco') { add(cab, bola(.36), pe, 0, .3, -.06, [1, .9, .92]); add(cab, bola(.52), new T.MeshLambertMaterial({ color: '#bfe9ff', transparent: true, opacity: .32 }), 0, .24, 0).castShadow = false; add(cab, new T.TorusGeometry(.42, .08, 8, 22), d, 0, -.08, 0).rotation.x = PI / 2; }
      else if (x === 'cresta') { for (var i = 0; i < 5; i++) add(cab, new T.ConeGeometry(.12, .46, 6), pe, 0, .68 - Math.abs(i - 1.5) * .07, .24 - i * .15).rotation.x = -.25 * i + .3; }
      else if (x === 'corona') { add(cab, bola(.36), pe, 0, .28, -.07, [1, .92, .92]); add(cab, new T.CylinderGeometry(.33, .3, .18, 14, 1, true), new T.MeshLambertMaterial({ color: '#ffc81f', side: T.DoubleSide }), 0, .62, 0); for (i = 0; i < 6; i++) add(cab, new T.ConeGeometry(.07, .2, 5), a, Math.cos(i * PI / 3) * .31, .8, Math.sin(i * PI / 3) * .31); }
      var ext = function (px, py, r, l, m1, m2, m3) { var q = new T.Group(); q.position.set(px, py, 0); add(q, cap(r, l), m1, 0, -l / 2 - r * .4, 0); var c = new T.Group(); c.position.y = -l - r; q.add(c); add(c, cap(r * .92, l), m2, 0, -l / 2, 0); m3(c, l, r); return [q, c]; };
      var br = [-1, 1].map(function (s) { var e = ext(s * .4, .55, .115, .2, a, pi, function (c, l, r) { add(c, bola(.125), d, 0, -l - .08, 0); }); tor.add(e[0]); return e; });
      var pi2 = [-1, 1].map(function (s) { var e = ext(s * .18, 1.0, .145, .26, b, b, function (c, l) { add(c, cap(.12, .2), d, 0, -l - .1, .08, [1.08, 1, .85]).rotation.x = PI / 2; add(c, cj(.27, .06, .47), bl, 0, -l - .19, .08); }); g.add(e[0]); return e; });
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
    var ala = (function () { var o = Obra(); for (var i = -3; i < 4; i++) o.caja(['#ff4d6d', '#ffd23f', '#38e0ff', '#ffffff'][Math.abs(i)], i * .62, 3.75 - i * i * .055, 0, .64, .08, 1.5, [0, 0, -i * .11]); o.cil('#33407a', -.4, 2.5, 0, .03, .03, 1.2, 5).cil('#33407a', .4, 2.5, 0, .03, .03, 1.2, 5); var m = new T.Mesh(o.geo(), mat); m.castShadow = true; return m; })();

    var tabla = (function () { var o = Obra(); o.caja('#38e0ff', 0, .1, 0, .75, .12, 2).caja('#ff4dd2', 0, .22, 0, .5, .03, 1.7); var g = new T.Group(); g.add(new T.Mesh(o.geo(), mat)); var b = new T.Mesh(new T.CylinderGeometry(.45, .2, .16, 12), new T.MeshBasicMaterial({ color: '#8ff5ff', transparent: true, opacity: .7 })); g.add(b); return g; })();
    var radar = new T.Mesh(haz, new T.MeshBasicMaterial({ color: '#38e0ff', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide, fog: false })); radar.visible = false; esc.add(radar); var radT = 0;
    var ju = { cae: false, tabla: false, salto: 0, x: 0, y: 6, z: 9, vy: 0, dir: PI, vel: 0, suelo: true, vuela: false, baila: 0 }, per, perL, tr = 0, luzL, lob = new T.Scene(), camL = new T.PerspectiveCamera(32, 1, .1, 60), giroL = 0;
    luzL = luzS(lob, false); luzL.position.set(4, 7, 8); var ped = Obra(); ped.cil('#1b2a78', 0, -.5, 0, 1.7, 1.9, .5, 40).cil('#38b6ff', 0, -.02, 0, 1.5, 1.5, .05, 40).cil('#24409f', 0, .02, 0, 1.32, 1.32, .03, 40); lob.add(new T.Mesh(ped.geo(), mat));
    function traje(i) { tr = i; if (per) esc.remove(per.g); if (perL) lob.remove(perL.g); per = muneco(TRAJES[i]); perL = muneco(TRAJES[i]); esc.add(per.g); lob.add(perL.g); per.g.rotation.order = 'YXZ'; per.g.add(ala, tabla); ala.visible = ju.vuela; tabla.visible = ju.tabla; }
    traje(0);

    /* ── Controles ── */
    var tec = {}, joy = { x: 0, y: 0 }, yaw = 0, pit = .32, ulti = -9, reloj = 0, modo = 'lobby', cercaDe = null, puedo = true;
    var esTexto = function (e) { return /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || ''); };
    addEventListener('keydown', function (e) {
      if (modo !== 'mundo' || !puedo || esTexto(e) || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toLowerCase(); tec[k] = true;
      if (/^arrow| $/.test(k)) e.preventDefault(); if (k === ' ' && !e.repeat) salta(); if ((k === 'e' || k === 'enter') && !e.repeat && !(k === 'enter' && e.target.tagName === 'BUTTON')) { if (cercaDe) { e.preventDefault(); cb.abrir(cercaDe); } } if (k === 'b' && !e.repeat) usa(4); if (/^[1-4]$/.test(k) && !e.repeat) usa(+k);
    });
    addEventListener('keyup', function (e) { tec[e.key.toLowerCase()] = false; }); addEventListener('blur', function () { tec = {}; });
    var arr = null; canvas.addEventListener('pointerdown', function (e) { if (arr) return; arr = [e.pointerId, e.clientX, e.clientY]; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
    canvas.addEventListener('pointermove', function (e) { if (!arr || e.pointerId !== arr[0]) return; var dx = e.clientX - arr[1], dy = e.clientY - arr[2]; arr[1] = e.clientX; arr[2] = e.clientY; if (modo === 'lobby') { giroL += dx * .01; return; } yaw -= dx * .0055; pit = cl(pit + dy * .004, -.15, 1.15); ulti = reloj; });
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
    var discos = [[LUG.intro.x, LUG.intro.z, 9.1, alt.intro + .45], [LUG.m7.x, LUG.m7.z, 5.3, alt.m7 + .56]].concat(MISIONES.map(function (m) { var p = PUN[m.id]; return [p.x, p.z, 1.5, p.y + .24]; }));
    function suelo(x, z, y) { var h = H(x, z); for (var k = 0; k < discos.length; k++) { var d = discos[k], dx = x - d[0], dz = z - d[1]; if (dx * dx + dz * dz < d[2] * d[2] && y > d[3] - .85) h = Math.max(h, d[3]); } for (var i = 0; i < cajas.length; i++) { var c = cajas[i]; if (x > c[0] - .3 && x < c[1] + .3 && z > c[2] - .3 && z < c[3] + .3 && y > c[4] - .85) h = Math.max(h, c[4]); } return h; }
    function choca(x, z, y) {
      for (var i = 0; i < cajas.length; i++) { var c = cajas[i]; if (x > c[0] - .35 && x < c[1] + .35 && z > c[2] - .35 && z < c[3] + .35 && y <= c[4] - .85 && y + 1.8 > c[5]) return true; }
      return false;
    }
    function empuja() { circ.forEach(function (c) { var dx = ju.x - c[0], dz = ju.z - c[1], d = Math.hypot(dx, dz), r = c[2] + .4; if (d < r && ju.y < H(c[0], c[1]) + 5) { d = d || .01; ju.x = c[0] + dx / d * r; ju.z = c[1] + dz / d * r; } }); }

    var ultD = 7.6;
    function libreCam(max) {
      var sx = Math.sin(yaw) * Math.cos(pit), sy = Math.sin(pit), sz = Math.cos(yaw) * Math.cos(pit), d = 1.6;
      var cop = copas.filter(function (c) { return Math.hypot(c[0] - ju.x, c[2] - ju.z) < max + 3; }), caj = cajas.filter(function (c) { return ju.x > c[0] - max && ju.x < c[1] + max && ju.z > c[2] - max && ju.z < c[3] + max; });
      for (; d < max; d += .4) { var x = ju.x + sx * d, y = ju.y + 1.9 + sy * d, z = ju.z + sz * d; if (cop.some(function (c) { return Math.hypot(c[0] - x, (c[1] - y) * .8, c[2] - z) < c[3] + .3; }) || caj.some(function (c) { return x > c[0] - .4 && x < c[1] + .4 && z > c[2] - .4 && z < c[3] + .4 && y < c[4] + .4 && y > c[5] - .4; })) break; }
      ultD += (Math.min(d, max) - ultD) * (d < ultD ? .5 : .06); return ultD;
    }
    function paso(dt) {
      reloj += dt;
      if (modo === 'lobby') { perL.g.rotation.y = Math.sin(reloj * .5) * .22 + giroL; anima(perL, reloj, reloj < ju.baila ? 'baila' : '', 0); return; }
      var ix = 0, iy = 0; if (puedo) { ix = (tec.d || tec.arrowright ? 1 : 0) - (tec.a || tec.arrowleft ? 1 : 0) + joy.x; iy = (tec.w || tec.arrowup ? 1 : 0) - (tec.s || tec.arrowdown ? 1 : 0) + joy.y; }
      if (rut.on) ix = iy = 0;
      var mag = Math.min(1, Math.hypot(ix, iy)), vmax = ju.cae ? 17 : ju.vuela ? 15 : ju.tabla ? 19 : tec.shift || mag > .97 && joy.y ? 11.5 : 8.6;
      if (mag > .08) {
        ju.baila = 0; var obj = yaw + PI + Math.atan2(-ix, iy), df = Math.atan2(Math.sin(obj - ju.dir), Math.cos(obj - ju.dir)); ju.dir += df * Math.min(1, dt * 11);
        if (!arr && reloj - ulti > .9 && iy > -.3) yaw -= ix * dt * 1.5; /* la cámara acompaña: útil con touchpad */
      }
      ju.vel += (mag * vmax - ju.vel) * Math.min(1, dt * 9);
      var aire = ju.vuela || ju.cae;
      var dx = Math.sin(ju.dir) * ju.vel * dt, dz = Math.cos(ju.dir) * ju.vel * dt, mar = -.7;
      var va = function (x, z) { return (aire || H(x, z) > mar || suelo(x, z, ju.y) > mar) && !choca(x, z, ju.y) && (aire || suelo(x, z, ju.y) - ju.y < 1.5) && Math.hypot(x, z) < (aire ? 160 : 134); };
      if (rut.on) dx = dz = 0;
      if (va(ju.x + dx, ju.z)) ju.x += dx; if (va(ju.x, ju.z + dz)) ju.z += dz; empuja();
      var s = suelo(ju.x, ju.z, ju.y);
      if (rut.on) {
        rut.t += dt; var av = -LAR + rut.t * VB, bx = Math.sin(rut.a) * av, bz = Math.cos(rut.a) * av; bus.position.set(bx, ALT + Math.sin(reloj * 1.3) * .5, bz); bus.rotation.y = rut.a; bus.rotation.z = Math.sin(reloj * 1.1) * .035; ju.x = bx; ju.z = bz; ju.y = ALT; if (av > 112) tira();
      } else if (ju.cae) {
        ju.vy += (-(tec.shift ? 36 : 23) - ju.vy) * Math.min(1, dt * 1.6); ju.y += ju.vy * dt; if (Math.hypot(ju.x, ju.z) > 118) { var kc = Math.hypot(ju.x, ju.z); ju.x -= ju.x / kc * dt * 18; ju.z -= ju.z / kc * dt * 18; } if (ju.y - Math.max(s, 0) < 24) abre();
      } else if (ju.vuela) { ju.y -= 8.5 * dt; if (s < mar) { var k = Math.hypot(ju.x, ju.z); ju.x -= ju.x / k * dt * 9; ju.z -= ju.z / k * dt * 9; if (ju.y < 4) ju.y = 4; } if (ju.y <= s) { ju.y = s; ju.vy = 0; ju.vuela = false; ala.visible = false; ju.suelo = true; cb.sonido('aterriza'); cb.aterrizo(); } }
      else { ju.vy -= 27 * dt; ju.y += ju.vy * dt; if (ju.salto && ju.vy < 2) { ju.salto = 0; abre(); } if (ju.y <= s || (!ju.salto && ju.suelo && ju.vy <= 0 && ju.y - s < .55)) { ju.salto = 0; ju.y = s; ju.vy = 0; ju.suelo = true; } else if (ju.y - s > .6) ju.suelo = false; }
      per.g.position.set(ju.x, ju.y, ju.z); per.g.rotation.y = ju.dir; per.g.rotation.x += ((ju.cae ? 1.15 : 0) - per.g.rotation.x) * Math.min(1, dt * 6); per.g.visible = !rut.on; bus.visible = rut.on || bus.userData.sale > 0; helices.forEach(function (q) { q.rotation.y += dt * 24; });
      if (!rut.on && bus.userData.sale > 0) { bus.userData.sale -= dt; bus.position.x += Math.sin(rut.a) * VB * 1.6 * dt; bus.position.z += Math.cos(rut.a) * VB * 1.6 * dt; } if (rut.on) bus.userData.sale = 7;
      mueveBots(dt); avisaV(); tabla.children[1].scale.setScalar(1 + Math.sin(reloj * 20) * .12); if (ju.tabla) per.g.position.y += .18 + Math.sin(reloj * 5) * .04;
      viento.visible = ju.cae; if (ju.cae) { for (var w = 0; w < NV; w++) { var q0 = vS[w], yy = ju.y - 13 + (q0[2] + reloj * 55) % 26; vP[w * 6] = vP[w * 6 + 3] = ju.x + Math.cos(q0[0]) * q0[1]; vP[w * 6 + 2] = vP[w * 6 + 5] = ju.z + Math.sin(q0[0]) * q0[1]; vP[w * 6 + 1] = yy; vP[w * 6 + 4] = yy + 2.6; } vG.attributes.position.needsUpdate = true; }
      if (radT > 0 && (radT -= dt) <= 0) radar.visible = false;
      anima(per, reloj, ju.cae ? 'cae' : ju.vuela ? 'vuela' : ju.tabla && ju.suelo && reloj > ju.baila ? 'patina' : !ju.suelo ? 'salta' : reloj < ju.baila ? 'baila' : '', cl(ju.vel / 8, 0, 1));
      /* cerca de misiones y cofres */
      var c = null, m = 3.4; for (var id in PUN) { var p = PUN[id], d = Math.hypot(p.x - ju.x, p.z - ju.z); var q = marcas[id]; q.n.visible = d < 34; q.s.position.y = p.y + 3 + Math.sin(reloj * 2.4 + p.x) * .22; if (d < m && Math.abs(ju.y - p.y) < 3) { m = d; c = id; } }
      if (c !== cercaDe) { cercaDe = c; cb.cerca(c); }
      cofres.forEach(function (q, i) { if (!q.on) return; var d = Math.hypot(q.x - ju.x, q.z - ju.z); q.g.visible = d < 95; if (d < 2 && Math.abs(ju.y - q.g.position.y) < 2.5) { q.on = false; q.g.visible = false; festeja(q.g.position); cb.cofre(i); } });
      ZONAS.forEach(function (z) { var t = torm[z.id]; t.op += (t.obj - t.op) * Math.min(1, dt * .9); t.g.visible = t.op > .02; if (t.g.visible) t.g.children.forEach(function (k, i) { k.material.map.offset.x += dt * (i ? -.035 : .05); k.material.opacity = (i ? .7 : .95) * t.op; }); var d = Math.hypot(LUG[z.id].x - ju.x, LUG[z.id].z - ju.z); z._s.visible = d > 30; var es = 1 + ju.y / 75; z._s.scale.set(26 * es, 4.9 * es, 1); });
      gT.offset.x += dt * .012; murOp += (muro.userData.obj - murOp) * Math.min(1, dt); rel -= dt; if (rel < 0) { rel = 4 + Math.random() * 7; relT = .28; } relT -= dt; muro.material.opacity = murOp * (relT > 0 && !lento ? 1 : .78); muro.material.color.set(relT > 0 && !lento ? '#b98aff' : '#8a35ff');
      var kf = ss(12, 75, ju.y); esc.fog.near = 85 + kf * 130; esc.fog.far = (cal ? 270 : 190) + kf * 330; sol.castShadow = cal > 1 && !rut.on;
      if (cT > 0) { cT -= dt; for (var i = 0; i < cN; i++) { cV[i][1] -= 16 * dt; for (var j = 0; j < 3; j++) cP[i * 3 + j] += cV[i][j] * dt; } cG.attributes.position.needsUpdate = true; chis.material.opacity = cl(cT, 0, 1); if (cT <= 0) chis.visible = false; }
      if (cohete.userData.t != null) { var u = cohete.userData.t += dt; llama.visible = u < 12; cohete.position.y = alt.m7 + .6 + (u > 1 ? Math.pow(u - 1, 2) * 1.6 : 0); if (u > 14) { cohete.userData.t = null; cohete.position.y = alt.m7 + .6; llama.visible = false; } }
      nubes.rotation.y += dt * .004; agua.position.y = -.15 + Math.sin(reloj * .8) * .06; rayo.rotation.y += dt;
      /* cámara */
      var dc = rut.on ? 25 : ju.cae ? zoom + 3 : libreCam(ju.vuela ? zoom + 5 : zoom), cx = ju.x + Math.sin(yaw) * Math.cos(pit) * dc, cz = ju.z + Math.cos(yaw) * Math.cos(pit) * dc, cy = ju.y + 1.9 + Math.sin(pit) * dc; cy = Math.max(cy, H(cx, cz) + .7, .6);
      var sv = Math.min(1, dt * 12); cam.position.x += (cx - cam.position.x) * sv; cam.position.y += (cy - cam.position.y) * sv; cam.position.z += (cz - cam.position.z) * sv; cam.lookAt(ju.x, ju.y + (rut.on ? 1 : 1.9), ju.z);
      sol.position.set(ju.x + 38, ju.y + 60, ju.z + 26); sol.target.position.set(ju.x, ju.y, ju.z); Isla._cielo.position.copy(cam.position);
    }
    function mueveBots(dt) {
      var al = false; bd.forEach(function (b, i) {
        if (rut.on && !b.on && rut.t > b.t) { var z = LUG[ZONAS[(i * 3 + 1) % 8].id], a = Math.random() * 6.3; b.on = 1; b.x = bus.position.x; b.y = ALT - 3; b.z = bus.position.z; b.dx = z.x + Math.cos(a) * 14; b.dz = z.z + Math.sin(a) * 14; }
        if (b.on === 1) { var ex = b.dx - b.x, ez = b.dz - b.z, l = Math.hypot(ex, ez) || 1, h = H(b.x, b.z), v = Math.min(13, l); b.x += ex / l * v * dt; b.z += ez / l * v * dt; b.y -= (b.y - h > 45 ? 17 : 6.5) * dt; b.r = Math.atan2(ex, ez); if (b.y < Math.max(h, 0)) b.on = 2; }
        dum.position.set(b.x || 0, b.y || 0, b.z || 0); dum.rotation.set(0, b.r || 0, 0); dum.scale.setScalar(b.on === 1 ? 1 : 0); dum.updateMatrix(); bots.setMatrixAt(i, dum.matrix); if (b.on === 1) al = true;
      }); bots.visible = al; bots.instanceMatrix.needsUpdate = true;
    }
    /* ── Calidad: baja sola si el equipo va lento ── */
    var cal = 2, W = 0, Hh = 0, rat = function () { return cal === 0 ? .7 : cal === 1 ? 1 : Math.min(devicePixelRatio || 1, 1.6); };
    function calidad(n) { cal = n; sol.castShadow = n > 1; pasto.visible = n > 0; esc.fog.far = n ? 270 : 190; mide(true); }
    function mide(f) { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (!f && w === W && h === Hh)) return; W = w; Hh = h; ren.setPixelRatio(rat()); ren.setSize(w, h, false); cam.aspect = camL.aspect = w / h; cam.fov = w < h ? 72 : 58; cam.updateProjectionMatrix(); camL.updateProjectionMatrix(); }
    function dibuja() {
      mide(); if (modo === 'lobby') { var v = W < Hh * .95; camL.position.set(0, 1.75, v ? 11.6 : 6.4); camL.lookAt(0, v ? .95 : 1.22, 0); ren.render(lob, camL); } else ren.render(esc, cam);
    }
    var ant = 0, cu = 0, su = 0, manual = false, lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function bucle(t) {
      if (Isla.parado) return; requestAnimationFrame(bucle); if (!puedo && (rut.on || ju.cae)) { ant = t; return; } var dt = (t - ant) / 1000; ant = t; if (dt > 1) return; if (document.hidden) return;
      if (modo === 'mundo' && !puedo && (cu++ & 3)) { return; } /* con un panel abierto, el mundo casi descansa */
      paso(Math.min(dt, .05)); dibuja();
      if (modo === 'mundo' && puedo && !manual) { su += dt; cu++; if (su > 3) { if (cu / su < 27 && cal > 0) calidad(cal - 1); su = cu = 0; } }
    }
    requestAnimationFrame(bucle);

    return {
      modo: function (m) { modo = m; tec = {}; if (m === 'lobby') ju.baila = 0; }, permite: function (v) { puedo = v; tec = {}; joy.x = joy.y = 0; su = cu = 0; }, traje: traje, baila: function () { ju.baila = reloj + 4; }, salta: salta, joy: joy, jugador: ju,
      camara: function () { return yaw; }, paso: paso, dibuja: dibuja, festeja: function () { festeja(ju); }, despega: function () { cohete.userData.t = 0; },
      sube: function (x, z) { var d = Math.hypot(x, z); rut.a = d > 25 ? Math.atan2(x, z) : Math.random() * 6.28; rut.t = 0; rut.on = true; ju.cae = ju.vuela = ju.tabla = false; ala.visible = tabla.visible = false; ju.vel = 0; ju.vy = 0; ju.y = ALT; ju.salto = 0; bd.forEach(function (b, i) { b.on = 0; b.t = 3.2 + i * 1.15; }); yaw = rut.a + PI + .55; pit = .42; ulti = reloj; var bx = -Math.sin(rut.a) * LAR, bz = -Math.cos(rut.a) * LAR; cam.position.set(bx + Math.sin(yaw) * 40, ALT + 22, bz + Math.cos(yaw) * 40); },
      usa: usa, ruta: function () { return rut.on ? { a: rut.a, l: LAR } : null; }, altura: function () { return Math.max(0, ju.y - Math.max(0, H(ju.x, ju.z))); },
      vuela: function (x, z) { rut.on = false; bus.userData.sale = 0; ju.x = x; ju.z = z; ju.y = 72; ju.vy = -14; ju.vuela = false; ju.cae = true; ju.suelo = false; ju.salto = 0; ju.vel = 0; ala.visible = false; ju.dir = Math.atan2(x, z || .01) + PI; yaw = ju.dir + PI; pit = .42; cam.position.set(x + Math.sin(yaw) * 14, 82, z + Math.cos(yaw) * 14); },
      irA: function (x, z) { ju.x = x; ju.z = z; ju.y = H(x, z); rut.on = ju.cae = ju.vuela = false; ju.salto = 0; ju.vy = 0; per.g.rotation.x = 0; ala.visible = false; cam.position.set(x, ju.y + 6, z + 8); },
      calidad: function (n) { if (n == null) return cal; manual = true; calidad(n); }, mira: function (y, p, d) { yaw = y; if (p != null) pit = p; if (d) zoom = d; },
      estado: function (hechas, abiertos, seguida) { MISIONES.forEach(function (m) { marcas[m.id].s.material.map = hechas(m.id) ? tHecha : tPend; }); cofres.forEach(function (c, i) { c.on = !abiertos(i); c.g.visible = c.on; }); ZONAS.forEach(function (z) { var l = MISIONES.filter(function (m) { return m.z === z.id && !m.mochila; }), n = l.filter(function (m) { return hechas(m.id); }).length; torm[z.id].obj = z.id === 'intro' && !n ? .5 : 1 - n / l.length; }); var tot = MISIONES.filter(function (m) { return !m.mochila; }), hh = tot.filter(function (m) { return hechas(m.id); }).length; muro.userData.obj = 1 - hh / tot.length; if (seguida) { var p = PUN[seguida]; rayo.visible = true; rayo.position.set(p.x, p.y + 20, p.z); } else rayo.visible = false; },
      cofres: cofres, info: function () { return ren.info.render; }, cal: function () { return cal; }
    };
  };
})();
