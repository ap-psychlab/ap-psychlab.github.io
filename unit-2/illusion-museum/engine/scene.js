/* Hall of Illusions — engine part "scene": the art palette (style.css's --art-* colours, read
   once into pal), quality (High / Low: applyQuality(), setQuality(), the settings buttons),
   reduced motion (reducedMotion(); ?dev's override), the scene, the sky and fog, the sun and the
   sky light, the lamps sharing LAMP_SLOTS real lights (updateLamps()), the kit (kit.js) and the
   collision world (collision.js), "up" for each place (upAt(), from the rooms' up(); floorDisc()
   lays a disc on the floor along it), which room a point is in (roomAt()), and the sun's shadow
   box (fitShadow() once built, followShadow() each frame once the rooms outgrow SHADOW_MAX).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   The shadow box covers the registered rooms' outlines up to SHADOW_MAX (90 m); beyond it
   everything is sunlit, so a roofed room outside it would be lit through its roof. Once the rooms
   outgrow it, the box keeps its size and follows the camera in light space, snapped to whole
   texels so edges don't crawl (the sun stays put); an axis that still fits stays centred.
   Where to change what: a new art colour, PAL_NAMES (and style.css); light strengths, SUN, HEMI;
   pixel ratios, PIXEL_RATIO; what High and Low change, applyQuality() (and userData.quality tags
   in rooms and spaces); the shadow box, fitShadow(), followShadow(), SHADOW_MAX. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('scene', function (E, M) {
  'use strict';
  var Q = E.Q, THREE = E.THREE, UI = E.UI, V3 = E.V3, renderer = E.renderer;
  E.aimSun = aimSun; E.applyQuality = applyQuality; E.fitShadow = fitShadow;
  E.floorDisc = floorDisc; E.followShadow = followShadow; E.qualityOf = qualityOf;
  E.reducedMotion = reducedMotion; E.roomAt = roomAt; E.setQuality = setQuality; E.upAt = upAt;
  E.updateLamps = updateLamps;

  var PIXEL_RATIO = { high: 1.5, low: 1 };   // caps
  var HEMI = { high: 0.95, low: 1.15 };      // Low has no sun, so the sky light makes up for it
  var SUN = 3.4;
  var LAMP_SLOTS = 4;         // real lights for the lamps nearest the camera (a fixed number: no shader recompiles)
  var SHADOW_MAX = 90;        // the sun's shadow box grows to fit the rooms, up to this size (m); past it, it follows the camera
  var QUALITY_KEY = 'illusion-museum.quality';

  /* ---------- Art palette: style.css's --art-* colors, read once ---------- */
  var PAL_NAMES = ['stone', 'stone-dark', 'column', 'floor-a', 'floor-b', 'grout', 'moss', 'grass', 'grass-deep',
    'sky-top', 'sky-horizon', 'sky-light', 'sun', 'haze', 'bounce', 'shaft', 'glow', 'lamp', 'warp',
    'robe', 'robe-cape', 'robe-gold', 'robe-key', 'robe-line', 'robe-fold-dark', 'robe-fold-light', 'robe-motif',
    'legs', 'hood-shade', 'eyes', 'fox-core', 'fox-rim', 'fox-eye', 'fox-glow', 'ring', 'gallery', 'moon', 'moon-glow', 'beam',
    'plaster', 'mask-stand', 'mask-key', 'mask-fill', 'mask-ground', 'tube-floor', 'tube-a', 'tube-ceil', 'tube-b',
    'hall-sun', 'hall-moon', 'hall-banner-day', 'hall-banner-night',
    'ames-wall', 'ames-trim', 'ames-ceil', 'ames-tile-a', 'ames-tile-b', 'ames-window', 'ames-statue',
    'checker-light', 'checker-same', 'checker-ink', 'checker-frame', 'checker-drum', 'checker-table',
    'zoe-drum', 'zoe-trim', 'zoe-paper', 'zoe-ink', 'zoe-ink-far', 'zoe-line',
    'attn-dove', 'attn-crow', 'attn-wall', 'attn-penguin', 'attn-belly', 'attn-beak', 'attn-umbrella',
    'garden-lawn', 'garden-lawn-deep', 'garden-hedge', 'garden-basalt', 'garden-plaster', 'garden-pebble', 'garden-soil',
    'garden-water', 'garden-water-deep', 'garden-petal-moon', 'garden-petal-dusk', 'garden-petal-sun', 'garden-petal-rose'];
  var pal = {};
  (function () {
    var cs = getComputedStyle(document.documentElement);
    PAL_NAMES.forEach(function (n) {
      var key = n.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      pal[key] = new THREE.Color(cs.getPropertyValue('--art-' + n).trim() || '#ff00ff');
    });
  })();

  /* ---------- Quality (the title bar's settings; saved on this device) ---------- */
  E.quality = UI && UI.store ? UI.store.get(QUALITY_KEY, 'high') : 'high';
  if (E.quality !== 'high' && E.quality !== 'low') E.quality = 'high';

  /* ---------- Reduced motion ---------- */
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  E.motionOverride = null;   // ?dev: __museum.motion()
  function reducedMotion() { return E.motionOverride != null ? E.motionOverride : !!(motionQuery && motionQuery.matches); }

  /* ---------- Scene, sky and light ---------- */
  var scene = new THREE.Scene();
  scene.background = pal.skyHorizon.clone();
  scene.fog = new THREE.Fog(pal.haze, 32, 115);

  var sunDir = new V3(0.6, 0.66, -0.45).normalize();   // toward the sun; the hub aims it through the dome
  var sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { top: { value: pal.skyTop }, horizon: { value: pal.skyHorizon }, sunDir: { value: sunDir }, sunCol: { value: pal.sun } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vDir;' +
      'void main(){ float h = clamp(vDir.y,0.0,1.0); vec3 c = mix(horizon, top, pow(h,0.55));' +
      ' float s = max(dot(normalize(vDir), normalize(sunDir)),0.0); c += sunCol * (pow(s,600.0)*2.0 + pow(s,12.0)*0.35);' +
      ' gl_FragColor = vec4(c,1.0); }'
  }));
  sky.renderOrder = -1;
  scene.add(sky);

  // the sky light points along the player's "up" (set each frame), so a place upside down is lit like any other
  var hemi = new THREE.HemisphereLight(pal.skyLight, pal.bounce, HEMI[E.quality]);
  var sun = new THREE.DirectionalLight(pal.sun, SUN);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  hemi.layers.enable(1);
sun.layers.enable(1);   // they light an exhibit's own view too (alone views: layer 1)
  function aimSun(dir, target) {
    sunDir.copy(dir).normalize();
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(sunDir, 80);
  }
  aimSun(sunDir, new V3());

  // Lamps: rooms register them (ctx.lamp); the nearest few get one of a fixed set of real lights
  var lamps = [], lampLights = [];
  E.lampsLit = 0;
  for (var li = 0; li < LAMP_SLOTS; li++) {
    var pl = new THREE.PointLight(pal.lamp, 0, 10, 1.6);
    pl.layers.enable(1);
    lampLights.push(pl); scene.add(pl);
  }
  var _lp = new V3();
  function byDistance(a, b) { return a.d - b.d; }
  function updateLamps(eye) {
    lamps.forEach(function (l) { l.d = _lp.fromArray(l.at).distanceTo(eye); });
    var near = lamps.filter(function (l) { return l.d < l.far; }).sort(byDistance);   // far: range + 26 unless the lamp says (ctx.lamp)
    E.lampsLit = Math.min(LAMP_SLOTS, near.length);
    lampLights.forEach(function (light, i) {
      var l = near[i];
      if (!l) { light.intensity = 0; return; }
      light.position.fromArray(l.at);
      light.color.copy(l.color);
      light.distance = l.range;
      light.intensity = l.power * Math.min(1, (l.far - l.d) / Math.min(8, l.far - l.range));   // fades out before it's dropped
    });
  }

  /* ---------- The kit, the collision world and "up" for each place ---------- */
  var kit = M.kit.create(THREE, pal);
  var world = new M.collision.World();
  var WORLD_UP = new V3(0, 1, 0);
  E.upRooms = [];             // built rooms with an up() (registry.js, ROOM)
  function upAt(p, out) {
    for (var i = 0; i < E.upRooms.length; i++) if (E.upRooms[i].up(p, out)) return out.normalize();
    return out.copy(WORLD_UP);
  }
  // which room a point is in, from the rooms' floor outlines (the readout; later, saved progress)
  function inPoly(x, z, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  // (where two rooms' outlines overlap, one above the other, it's the one whose floor is nearest under the point:
  // ROOM floor, the balcony's)
  function roomAt(p) {
    var rs = M.rooms(), best = null;
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i], f = r.floor || 0;
      if (r._bad || !r.outline || r.kind === 'passage' || (r.floor != null && f > p.y + 1) || (best && f <= (best.floor || 0))) continue;
      for (var k = 0; k < r.outline.length; k++) if (inPoly(p.x, p.z, r.outline[k])) { best = r; break; }
    }
    return best;
  }

  /* ---------- Quality: High = real sun and shadows; Low = no shadow map, sun pools, pixel ratio 1 ---------- */
  var qualityBtns = Array.prototype.slice.call(document.querySelectorAll('[data-quality]'));
  function applyQuality() {
    var high = E.quality === 'high';
    renderer.setPixelRatio(Math.min(PIXEL_RATIO[E.quality], window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = high;
    sun.castShadow = high;
    sun.visible = high;
    hemi.intensity = HEMI[E.quality];
    qualityOf(scene);
    E.shows.forEach(function (s) { if (s.space) qualityOf(s.space.scene); });
    qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === E.quality ? 'true' : 'false'); });
  }
  function qualityOf(sc) {
    sc.traverse(function (o) {
      if (o.userData.quality) o.visible = o.userData.quality === E.quality;
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
    });
  }
  function setQuality(q) {
    if (q !== 'high' && q !== 'low') return;
    E.quality = q;
    if (UI && UI.store) UI.store.set(QUALITY_KEY, q);
    applyQuality();
    if (!E.ready) return;
    E.resize();
    E.draw(performance.now());   // once, even behind the settings popover, so the change shows
  }
  qualityBtns.forEach(function (b) {
    b.addEventListener('click', function () { setQuality(b.getAttribute('data-quality')); });
  });
  qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === E.quality ? 'true' : 'false'); });

  // a square plane lying on the floor at p (along "up" there), raised by lift
  var _fq2 = new Q(), _fu2 = new V3();
  function floorDisc(p, size, lift) {
    var g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2);
    upAt(p, _fu2);
    g.applyQuaternion(_fq2.setFromUnitVectors(WORLD_UP, _fu2));
    g.translate(p.x + _fu2.x * lift, p.y + _fu2.y * lift, p.z + _fu2.z * lift);
    return g;
  }

  // Fit the sun's shadow box to the registered rooms' outlines, so roofed rooms stay shaded
  function fitShadow() {
    var xs = [], zs = [];
    M.rooms().forEach(function (r) {
      if (r._bad) return;
      (r.outline || []).forEach(function (poly) { poly.forEach(function (p) { xs.push(p[0]); zs.push(p[1]); }); });
    });
    if (!xs.length) return;
    var x0 = Math.min.apply(null, xs) - 2, x1 = Math.max.apply(null, xs) + 2, z0 = Math.min.apply(null, zs) - 2, z1 = Math.max.apply(null, zs) + 2;
    var centre = new V3((x0 + x1) / 2, 0, (z0 + z1) / 2);
    sun.target.position.copy(centre);
    sun.position.copy(centre).addScaledVector(sunDir, 100);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    var sc = sun.shadow.camera, lv = new THREE.Matrix4().lookAt(sun.position, sun.target.position, new V3(0, 1, 0));
    lv.setPosition(sun.position); lv.invert();
    var lo = new V3(Infinity, Infinity, Infinity), hi = new V3(-Infinity, -Infinity, -Infinity), p = new V3();
    [x0, x1].forEach(function (x) { [z0, z1].forEach(function (z) { [-1, 26].forEach(function (y) { p.set(x, y, z).applyMatrix4(lv); lo.min(p); hi.max(p); }); }); });
    var w = Math.min(SHADOW_MAX, hi.x - lo.x), h = Math.min(SHADOW_MAX, hi.y - lo.y), cx = (lo.x + hi.x) / 2, cy = (lo.y + hi.y) / 2;
    sc.left = cx - w / 2; sc.right = cx + w / 2; sc.bottom = cy - h / 2; sc.top = cy + h / 2;
    sc.near = Math.max(1, -hi.z - 5); sc.far = -lo.z + 5;
    sc.updateProjectionMatrix();
    // wider than the cap: the box keeps its size and follows the camera, in whole texels (so the
    // shadows' edges don't crawl as it moves); the sun stays where it is
    var fx = hi.x - lo.x > SHADOW_MAX, fy = hi.y - lo.y > SHADOW_MAX;
    shadowFollow = fx || fy ? { lv: lv, w: w, h: h, fx: fx, fy: fy, x0: cx, y0: cy, tx: w / sun.shadow.mapSize.x, ty: h / sun.shadow.mapSize.y, cx: NaN, cy: NaN } : null;
  }
  var shadowFollow = null, _sv = new V3();
  function followShadow(eye) {
    var f = shadowFollow;
    if (!f) return;
    _sv.copy(eye).applyMatrix4(f.lv);
    var cx = f.fx ? Math.round(_sv.x / f.tx) * f.tx : f.x0, cy = f.fy ? Math.round(_sv.y / f.ty) * f.ty : f.y0;
    if (cx === f.cx && cy === f.cy) return;
    f.cx = cx; f.cy = cy;
    var sc = sun.shadow.camera;
    sc.left = cx - f.w / 2; sc.right = cx + f.w / 2; sc.bottom = cy - f.h / 2; sc.top = cy + f.h / 2;
    sc.updateProjectionMatrix();
  }

  E.SUN = SUN; E.WORLD_UP = WORLD_UP; E.hemi = hemi; E.kit = kit; E.lamps = lamps; E.pal = pal;
  E.scene = scene; E.sky = sky; E.sun = sun; E.world = world;
});
