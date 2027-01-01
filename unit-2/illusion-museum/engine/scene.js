/* Hall of Illusions — engine part "scene": the art palette (style.css's --art-* colours, read
   once into pal), quality (High / Low: applyQuality(), setQuality(), the menu's buttons),
   reduced motion (reducedMotion(); ?dev's override), the scene, the sky and fog, the sun and the
   sky light and its strength in each room (ROOM sky: skyFor(), easeSky()), the lamps sharing LAMP_SLOTS
   real lights (updateLamps(), LAMPS below), the kit (kit.js) and the
   collision world (collision.js), "up" for each place (upAt(), from the rooms' up(); floorDisc()
   lays a disc on the floor along it), which room a point is in (roomAt()), and the sun's shadow
   box (fitShadow() once built, followShadow() each frame once the rooms outgrow SHADOW_MAX), and
   what day and night look like (applyTime(k): the same lights, fog and sky recoloured, k from 0
   by day to 1 at night; engine/time.js owns the switch and eases k), and whether the room the
   Traveler is in switches the sun off (sunFor(), E.sunless).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   The shadow box covers the registered rooms' outlines up to SHADOW_MAX (90 m); beyond it
   everything is sunlit, so a roofed room outside it would be lit through its roof. Once the rooms
   outgrow it, the box keeps its size and follows the camera in light space, snapped to whole
   texels so edges don't crawl (the sun stays put); an axis that still fits stays centred.
   Night is the day's lights recoloured, never a new light or shadow map (a new light recompiles
   every shader): the sun becomes the moon from the same direction, the sky light turns cool and
   a little stronger, the fog and the sky go dark blue, and the sky's shader swaps the sun's glare
   for the moon's disc and stars. A room's or an exhibit's own unlit pieces follow through
   ctx.time (the rotunda's shafts, dust and pools). Lamps, rings, the fox and shards don't change.
   The sky's shader isn't tone mapped and writes its colours as they are, so the sky's palette
   colours (day and night) are chosen by how they look on screen, not by their hex values.
   LAMPS. The four real lights go to the lamps nearest the Traveler (the camera stands in for her while a
   view is open and for ?dev's free camera: script.js's lights() says which), so turning or zooming the camera
   never changes a lamp. A lamp counts while she is within its far (ctx.lamp: its light's range and 8 m more
   unless it says), and its light fades to nothing over the last metres before that, so a lamp coming into
   reach or leaving it never pops. With more than four in reach, a lamp must be HOLD nearer than one that
   has a light before it takes it; the old one then fades out (FADE.out) and the new one fades in
   (FADE.in): one light can't be in two places. The fades stay under reduced motion (short fades may).
   Everything is set at once, with no fade, when the lights are told to snap (E.lightSnap: placeAt(), so
   every warp and ring; a screen faded to dark; ?dev's view(); a wait longer than both fades), and a
   loop's jump hands each light to its lamp's twin (carryLamps(): the spiral stair).
   THE SKY LIGHT IN A ROOM. A room can say how strong the sky light is while the Traveler is in it (ROOM
   sky, a share of the usual: a number, or [by day, at night]), eased over about a second as she comes in.
   It is one light for the whole museum, so the rooms seen through a doorway get it too: keep it small.
   It makes up for a room having few lamps or none: it follows her "up" and never switches.
   What a room adds stands in for lamplight, so it has the lamps' colour (skyLight()): a room lit this way
   stays warm at night, when the sky light itself is blue.
   Where to change what: a new art colour, PAL_NAMES (and style.css); light strengths, SUN, HEMI; a lamp's
   fades and how much nearer a lamp must be to take a light, FADE, HOLD; how fast a room's sky light eases, SKY_EASE;
   how strong the moon and the night's sky light are, NIGHT; the stars and the moon's disc, the
   sky's shader (STARS);
   pixel ratios, PIXEL_RATIO; what High and Low change, applyQuality() (and userData.quality tags
   in rooms and spaces); the shadow box, fitShadow(), followShadow(), SHADOW_MAX. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('scene', function (E, M) {
  'use strict';
  var Q = E.Q, THREE = E.THREE, UI = E.UI, V3 = E.V3, renderer = E.renderer;
  E.aimSun = aimSun; E.applyQuality = applyQuality; E.fitShadow = fitShadow;
  E.floorDisc = floorDisc; E.followShadow = followShadow; E.qualityOf = qualityOf;
  E.reducedMotion = reducedMotion; E.roomAt = roomAt; E.setQuality = setQuality; E.upAt = upAt;
  E.updateLamps = updateLamps; E.applyTime = applyTime; E.sunFor = sunFor; E.carryLamps = carryLamps;
  E.skyFor = skyFor; E.easeSky = easeSky; E.dayLight = dayLight; E.underAt = underAt; E.setMurk = setMurk;

  var PIXEL_RATIO = { high: 1.5, low: 1 };   // caps
  var HEMI = { high: 0.95, low: 1.15 };      // Low has no sun, so the sky light makes up for it
  var SUN = 3.4;
  var NIGHT = { sun: 0.5, hemi: 1.12 };   // at night: the moon's strength as a share of the sun's, and the sky light's of its own by day
  var LAMP_SLOTS = 4;         // real lights for the lamps nearest the Traveler (a fixed number: no shader recompiles)
  var FADE = { in: 0.5, out: 0.3 };   // a lamp gaining a light, and losing one (s)
  var HOLD = 1;               // a lamp must be this much nearer (m) than one that has a light to take it
  var SKY_EASE = 0.7;         // how fast the sky light eases to a room's own strength (s, the time to close about two thirds of the gap)
  var SHADOW_MAX = 90;        // the sun's shadow box grows to fit the rooms, up to this size (m); past it, it follows the camera
  var QUALITY_KEY = 'illusion-museum.quality';

  /* ---------- Art palette: style.css's --art-* colors, read once ---------- */
  var PAL_NAMES = ['stone', 'stone-dark', 'column', 'floor-a', 'floor-b', 'grout', 'moss', 'grass', 'grass-deep',
    'sky-top', 'sky-horizon', 'sky-light', 'sun', 'haze', 'bounce', 'shaft', 'glow', 'lamp', 'warp',
    'robe', 'robe-cape', 'robe-gold', 'robe-key', 'robe-line', 'robe-fold-dark', 'robe-fold-light', 'robe-motif',
    'legs', 'hood-shade', 'eyes', 'fox-core', 'fox-rim', 'fox-eye', 'fox-glow', 'fox-mark', 'night-fox-mark', 'night-fox-core', 'night-fox-dim', 'ring', 'gallery', 'moon', 'moon-glow', 'beam',
    'glass-1', 'glass-2', 'glass-3', 'glass-4', 'glass-5', 'glass-6', 'glass-7', 'glass-sun', 'glass-pale',
    'plaster', 'mask-stand', 'mask-key', 'mask-fill', 'mask-ground', 'trap-face', 'trap-side', 'trap-sill', 'trap-under', 'trap-edge', 'trap-rod',
    'dragon-skin', 'dragon-gold', 'dragon-wing', 'dragon-paper', 'dragon-ink', 'dragon-table',
    'tube-floor', 'tube-a', 'tube-ceil', 'tube-b',
    'hall-sun', 'hall-moon', 'hall-banner-day', 'hall-banner-night',
    'ames-wall', 'ames-trim', 'ames-ceil', 'ames-tile-a', 'ames-tile-b', 'ames-window', 'ames-statue', 'paint',
    'track-stone', 'track-stone-dark', 'track-stone-light', 'track-stone-groove', 'track-stone-side', 'track-stone-cut', 'track-stone-post', 'track-stone-post-line', 'track-floor', 'track-floor-line',
    'track-blue', 'track-blue-dark', 'track-blue-light', 'track-blue-groove', 'track-blue-side', 'track-blue-post', 'track-blue-post-line', 'track-sign', 'track-sign-lit',
    'track-red', 'track-red-dark', 'track-red-light', 'track-red-groove', 'track-red-side', 'track-red-post', 'track-red-post-line', 'track-jade',
    'track-jade-dark', 'track-jade-light', 'track-jade-groove', 'track-jade-side', 'track-jade-post', 'track-jade-post-line', 'track-ruin', 'track-ruin-dark',
    'track-ruin-light', 'track-ruin-groove', 'track-ruin-side', 'track-ruin-cut', 'track-ruin-post', 'track-ruin-post-line', 'track-moss-a', 'track-moss-b',
    'track-moss-c', 'track-moss-d', 'track-turf', 'track-turf-dark', 'track-turf-light', 'track-rock', 'track-rock-line', 'track-earth',
    'track-earth-dark', 'track-earth-light', 'track-marble', 'track-marble-vein', 'track-marble-rim', 'track-marble-groove', 'track-marble-groove-vein', 'track-marble-groove-light',
    'track-marble-side', 'track-marble-cut', 'track-marble-post', 'track-marble-flute', 'track-marble-blue', 'track-marble-blue-vein', 'track-marble-blue-light', 'track-marble-blue-rim',
    'track-marble-blue-groove', 'track-marble-blue-groove-vein', 'track-marble-blue-groove-light', 'track-marble-blue-side', 'track-marble-blue-post', 'track-marble-blue-flute', 'track-marble-red', 'track-marble-red-vein',
    'track-marble-red-light', 'track-marble-red-rim', 'track-marble-red-groove', 'track-marble-red-groove-vein', 'track-marble-red-groove-light', 'track-marble-red-side', 'track-marble-red-post', 'track-marble-red-flute',
    'track-marble-jade', 'track-marble-jade-vein', 'track-marble-jade-light', 'track-marble-jade-rim', 'track-marble-jade-groove', 'track-marble-jade-groove-vein', 'track-marble-jade-groove-light', 'track-marble-jade-side',
    'track-marble-jade-post', 'track-marble-jade-flute', 'track-marble-floor', 'track-marble-floor-vein', 'track-marble-floor-light', 'track-knob-red', 'track-knob-red-lit', 'track-knob-glint',
    'track-knob-jade', 'track-knob-jade-lit', 'track-sign-edge',
    'ghost', 'ghost-low', 'ghost-fold', 'ghost-line', 'ghost-eye', 'ghost-blush', 'ghost-feet',
    'lantern', 'lantern-dark', 'lantern-cold', 'lantern-dark-cold', 'lantern-inside', 'lantern-inside-lit', 'lantern-glass', 'lantern-warm',
    'path-stone', 'path-kerb', 'path-edge', 'path-line', 'path-lit', 'path-cut',
    'tri-a', 'tri-b', 'tri-c', 'tri-cut', 'ponzo-canvas',
    'cue-sky', 'cue-haze', 'cue-field', 'cue-field-b', 'cue-tuft', 'cue-flower', 'cue-road', 'cue-road-line', 'cue-tree', 'cue-tree-light', 'cue-trunk', 'cue-peak', 'cue-peak-light',
    'cue-snow', 'cue-stone', 'cue-stone-dark', 'cue-stone-deep', 'cue-roof', 'cue-ink', 'cue-frame', 'cue-frame-light', 'cue-frame-dark', 'cue-wall',
    'measure-paper', 'measure-gray', 'measure-ink', 'measure-faint', 'measure-mark', 'measure-copy', 'measure-ring', 'measure-circle', 'measure-post',
    'ride-sky', 'ride-haze', 'ride-cloud', 'ride-hill', 'ride-hill-far', 'ride-hill-near', 'ride-grass', 'ride-grass-deep', 'ride-wheat', 'ride-soil', 'ride-gravel', 'ride-sleeper', 'ride-rail',
    'ride-wood', 'ride-leaf', 'ride-leaf-pale', 'ride-wall', 'ride-roof', 'ride-cover', 'ride-desk', 'ride-dial', 'ride-ink', 'ride-needle',
    'fruit-tomato', 'fruit-banana', 'fruit-pear', 'fruit-orange', 'fruit-plum', 'fruit-grape', 'fruit-leaf', 'fruit-stem', 'fruit-china', 'fruit-wood', 'fruit-floor', 'fruit-plaster', 'fruit-dado', 'fruit-vase', 'fruit-clay', 'fruit-gold', 'fruit-gray',
    'shep-top', 'shep-side', 'shep-shade', 'shep-floor', 'shep-floor-edge', 'shep-under', 'shep-focus', 'shep-gold', 'shep-blue', 'shep-red', 'shep-green',
    'checker-light', 'checker-same', 'checker-ink', 'checker-frame', 'checker-drum', 'checker-table', 'checker-bare',
    'zoe-drum', 'zoe-trim', 'zoe-paper', 'zoe-ink', 'zoe-ink-far', 'zoe-line',
    'blind-paper', 'blind-ink', 'blind-dot', 'blind-board', 'blind-sclera', 'blind-retina', 'blind-fovea', 'blind-nerve',
    'blind-iris', 'blind-pupil', 'blind-lens', 'blind-ray',
    'sculpt-lump', 'sculpt-lump-deep', 'sculpt-screen', 'sculpt-frame', 'sculpt-light',
    'attn-dove', 'attn-crow', 'attn-wall', 'attn-penguin', 'attn-belly', 'attn-beak',
    'shell-cup', 'shell-band', 'shell-cloth', 'shell-trim', 'shell-curtain', 'shell-bird', 'shell-breast',
    'chase-glass', 'chase-lit', 'chase-holder', 'chase-glow',
    'lineup-bed', 'lineup-rail', 'lineup-statue',
    'harbor-sky', 'harbor-sky-low', 'harbor-glow', 'harbor-sun', 'harbor-cloud', 'harbor-far', 'harbor-near', 'harbor-snow', 'harbor-ink', 'harbor-shade', 'harbor-balloon-a', 'harbor-balloon-b', 'harbor-sea-low', 'harbor-sea', 'harbor-sea-deep', 'harbor-cliff', 'harbor-grass', 'harbor-sand', 'harbor-white', 'harbor-stripe', 'harbor-lamp',
    'harbor-wood', 'harbor-wood-dark', 'harbor-sail-a', 'harbor-sail-b', 'harbor-brick', 'harbor-wall', 'harbor-roof-a', 'harbor-roof-b', 'harbor-door', 'harbor-path', 'harbor-tree', 'harbor-tree-light', 'harbor-fox', 'harbor-flower', 'harbor-pot', 'harbor-pot-rim', 'harbor-gold', 'harbor-gold-dark', 'harbor-gap', 'harbor-mark',
    'hallway-wall', 'hallway-trim', 'hallway-tile-a', 'hallway-tile-b', 'hallway-light', 'hallway-patch', 'hallway-cloth-a', 'hallway-cloth-b', 'hallway-gold', 'hallway-pot', 'hallway-leaf', 'hallway-trunk', 'hallway-iron',
    'film-sky', 'film-moon', 'film-gap', 'film-rock', 'film-rock-top', 'film-fox', 'film-fox-far', 'film-ink', 'film-base', 'film-hole', 'projector-body', 'projector-trim',
    'change-wood', 'change-wood-dark', 'change-back', 'change-back-b', 'change-wall', 'change-floor', 'change-gap', 'change-miss',
    'change-red', 'change-blue', 'change-green', 'change-gold', 'change-cream', 'change-plum', 'change-teal', 'change-clay',
    'garden-lawn', 'garden-lawn-deep', 'garden-hedge', 'garden-basalt', 'garden-plaster', 'garden-pebble', 'garden-soil',
    'garden-water', 'garden-water-deep', 'garden-petal-moon', 'garden-petal-dusk', 'garden-petal-sun', 'garden-petal-rose',
    'garden-arch', 'garden-lacquer', 'garden-wood', 'garden-pine', 'garden-maple', 'garden-bamboo', 'garden-gravel',
    'night-sky-top', 'night-sky-horizon', 'night-sky-light', 'night-bounce', 'night-moon', 'night-haze', 'night-shaft',
    'night-disc', 'night-star', 'night-motif', 'dial-day', 'dial-night', 'deep-dark', 'deep-wood', 'deep-wood-dark', 'deep-cloth', 'deep-paper', 'deep-gilt', 'deep-iron',
    'woods-white', 'woods-black', 'woods-soft-white', 'woods-soft-black', 'woods-day', 'woods-night', 'woods-day-ground', 'woods-day-wall', 'woods-night-ground', 'woods-night-wall', 'woods-moon', 'portrait-ground', 'portrait-line',
    'spin-screen', 'spin-floor', 'spin-stone', 'spin-mark', 'spin-edge', 'stairs-top', 'stairs-side', 'stairs-shade', 'stairs-ball', 'after-wall', 'after-dot', 'drift-wall', 'drift-box',
    'ear-note', 'ear-note-lit', 'ear-horn', 'ear-step', 'ear-side', 'ear-ball', 'ear-bar', 'ear-one', 'ear-mark',
    'ear-up', 'ear-down', 'walk-stage', 'walk-light', 'walk-path',
    'fall-rock', 'fall-rock-dark', 'fall-rock-pale', 'fall-moss', 'fall-deep', 'fall-water', 'fall-foam', 'fall-pool', 'fall-dot'];
  var pal = {};
  (function () {
    var cs = getComputedStyle(document.documentElement);
    PAL_NAMES.forEach(function (n) {
      var key = n.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      pal[key] = new THREE.Color(cs.getPropertyValue('--art-' + n).trim() || '#ff00ff');
    });
  })();

  /* ---------- Quality (the menu's buttons; saved on this device) ---------- */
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

  var sunDir = new V3(0.6, 0.66, -0.45).normalize();   // toward the sun (at night, the moon); the hub aims it through the dome
  /* The sky: a gradient with the sun's glare by day; at night (night: 0 to 1) the moon's disc where the sun was and
     stars. Stars: the sky is cut into squares like the faces of a cube (STARS.n a face's side), each square has at most
     one star, somewhere in its middle (so a star never crosses a square's edge), more often where a cube's squares are
     bigger on the sky, so the stars are spread evenly. A star is at least a pixel and a bit wide (fwidth), or it would
     flicker as the camera turns; none twinkle */
  var STARS = { n: 48, share: 0.2, size: 0.0016 };   // squares across a face; the share of them with a star (at a face's middle); a star's radius (radians)
  var skyU = { top: { value: pal.skyTop.clone() }, horizon: { value: pal.skyHorizon.clone() }, sunDir: { value: sunDir }, sunCol: { value: pal.sun },
    night: { value: 0 }, moonCol: { value: pal.nightDisc }, starCol: { value: pal.nightStar } };
  var sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: skyU,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; uniform float night; uniform vec3 moonCol; uniform vec3 starCol; varying vec3 vDir;' +
      'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }' +
      'float stars(vec3 d){ vec3 a = abs(d); float m = max(a.x, max(a.y, a.z)); vec2 uv; float face; float sg;' +
      ' if (m == a.y) { uv = d.xz / a.y; sg = sign(d.y); face = 0.0; } else if (m == a.x) { uv = d.yz / a.x; sg = sign(d.x); face = 2.0; } else { uv = d.xy / a.z; sg = sign(d.z); face = 4.0; }' +
      ' float n = ' + (STARS.n / 2).toFixed(1) + '; vec2 cell = floor(uv * n); vec2 id = cell + (face + 0.5 - 0.5 * sg) * 71.0;' +
      ' vec2 suv = (cell + 0.2 + 0.6 * vec2(hash(id + 1.7), hash(id + 9.2))) / n; float w = 1.0 + dot(suv, suv);' +
      ' if (hash(id) > ' + STARS.share.toFixed(3) + ' * pow(w, -1.5)) return 0.0;' +
      ' vec3 sd = normalize(face < 1.0 ? vec3(suv.x, sg, suv.y) : face < 3.0 ? vec3(sg, suv.x, suv.y) : vec3(suv.x, suv.y, sg));' +
      ' float b = 0.22 + 0.78 * pow(hash(id + 3.1), 3.0); float r = max(' + STARS.size.toFixed(5) + ' * (0.75 + 0.8 * b), length(fwidth(d)) * 1.15);' +
      ' return smoothstep(r, r * 0.3, length(d - sd)) * b; }' +
      'void main(){ vec3 d = normalize(vDir); float h = clamp(vDir.y,0.0,1.0); vec3 c = mix(horizon, top, pow(h,0.55));' +
      ' vec3 sn = normalize(sunDir); float s = max(dot(d, sn),0.0); c += sunCol * (pow(s,600.0)*2.0 + pow(s,12.0)*0.35) * (1.0 - night);' +
      ' if (night > 0.0) { float ang = length(d - sn);' +
      '  c += starCol * stars(d) * night * smoothstep(0.0, 0.14, d.y) * smoothstep(0.07, 0.16, ang);' +
      '  c += moonCol * (pow(s, 140.0) * 0.32 + pow(s, 16.0) * 0.07) * night; c = mix(c, moonCol, smoothstep(0.041, 0.037, ang) * night); }' +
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

  // Lamps: rooms register them (ctx.lamp); the nearest few to the Traveler get one of a fixed set of real lights
  // (LAMPS, in the header). A slot is a real light, the lamp that has it (or null) and how far its fade has got (k)
  var lamps = [], slots = [];
  E.lampsLit = 0; E.lampsNear = 0; E.lightSnap = true; E.lightDt = 0;
  for (var li = 0; li < LAMP_SLOTS; li++) {
    var pl = new THREE.PointLight(pal.lamp, 0, 10, 1.6);
    pl.layers.enable(1);
    slots.push({ light: pl, lamp: null, k: 0 }); scene.add(pl);
  }
  var _lp = new V3();
  function byRank(a, b) { return a.rank - b.rank; }
  function drop(s) { if (s.lamp) s.lamp.slot = null; s.lamp = null; s.k = 0; }
  // eye: the Traveler (or the camera standing in for her); dt: the time since the last call; snap: no fades
  function updateLamps(eye, dt, snap) {
    var i, l, s, near = [];
    for (i = 0; i < lamps.length; i++) {
      l = lamps[i]; l.d = _lp.fromArray(l.at).distanceTo(eye); l.want = false;
      if (l.d < l.far) { l.rank = l.d - (l.slot && !snap ? HOLD : 0); near.push(l); }
    }
    near.sort(byRank);
    E.lampsNear = near.length;
    for (i = 0; i < Math.min(LAMP_SLOTS, near.length); i++) near[i].want = true;
    for (i = 0; i < slots.length; i++) {   // a lamp out of reach has faded to nothing already: its light is free at once
      s = slots[i];
      if (s.lamp && (!(s.lamp.d < s.lamp.far) || (snap && !s.lamp.want))) drop(s);
    }
    var steps = snap ? 1 : Math.max(1, Math.ceil(dt / 0.1)), h = dt / steps;
    for (var n = 0; n < steps; n++) {
      for (i = 0; i < slots.length; i++) {
        s = slots[i];
        if (!s.lamp) continue;
        if (snap) s.k = 1;
        else if (s.lamp.want) s.k = Math.min(1, s.k + h / FADE.in);
        else { s.k -= h / FADE.out; if (s.k <= 0) drop(s); }
      }
      for (i = 0; i < near.length && i < LAMP_SLOTS; i++) {   // a free light goes to the nearest lamp still waiting for one
        l = near[i];
        if (l.slot) continue;
        for (var j = 0; j < slots.length; j++) if (!slots[j].lamp) { slots[j].lamp = l; l.slot = slots[j]; slots[j].k = snap ? 1 : 0; break; }
      }
    }
    E.lampsLit = 0;
    for (i = 0; i < slots.length; i++) {
      s = slots[i]; l = s.lamp;
      if (!l) { s.light.intensity = 0; continue; }
      E.lampsLit++;
      s.light.position.fromArray(l.at);
      s.light.color.copy(l.color);
      s.light.distance = l.range;
      s.light.intensity = l.power * s.k * Math.min(1, (l.far - l.d) / Math.min(8, l.far - l.range));   // fades out before it's dropped
    }
  }
  // a jump that mustn't be seen (ROOM carry returning "all": the spiral stair's loop) has moved the Traveler by m:
  // each light, with its fade, goes to the lamp that stands where its own lamp now seems to be
  function carryLamps(m) {
    var moved = [];
    slots.forEach(function (s) {
      if (!s.lamp) return;
      _lp.fromArray(s.lamp.at).applyMatrix4(m);
      for (var i = 0; i < lamps.length; i++) {
        var a = lamps[i].at;
        if (lamps[i] !== s.lamp && Math.abs(a[0] - _lp.x) + Math.abs(a[1] - _lp.y) + Math.abs(a[2] - _lp.z) < 0.05) { moved.push([s, lamps[i]]); return; }
      }
    });
    // all at once: a twin may be the lamp another of these lights is leaving. A lamp with no twin (one outside the loop,
    // in reach through its wall) keeps its light
    moved.forEach(function (mv) { mv[0].lamp.slot = null; });
    moved.forEach(function (mv) { if (mv[1].slot) drop(mv[1].slot); mv[0].lamp = mv[1]; mv[1].slot = mv[0]; });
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
  // which room a point is in, from the rooms' floor outlines (the readout)
  function inPoly(x, z, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  // the room under the ground that holds a point (ROOM top), or null
  function underAt(p) {
    if (!(p.y < 0)) return null;
    var rs = M.rooms();
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      if (!r._bad && r.top != null && p.y < r.top && p.y > r.floor - 3) for (var k = 0; k < r.outline.length; k++) if (inPoly(p.x, p.z, r.outline[k])) return r;
    }
    return null;
  }
  // (where two rooms' outlines overlap, one above the other, it's the one whose floor is nearest under the point:
  // ROOM floor, the balcony's)
  // passages: true counts a passage too (the sky light's strength: skyFor()); "you're in" never does
  function roomAt(p, passages) {
    var rs = M.rooms(), best = underAt(p);
    if (best) return best;
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i], f = r.floor || 0;
      if (r._bad || !r.outline || r.top != null || (r.kind === 'passage' && !passages) || (r.floor != null && f > p.y + 1) || (best && f <= (best.floor || 0))) continue;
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
    skyLight();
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
    E.draw(performance.now());   // once, even behind the menu, so the change shows
  }
  qualityBtns.forEach(function (b) {
    b.addEventListener('click', function () { setQuality(b.getAttribute('data-quality')); });
  });
  qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === E.quality ? 'true' : 'false'); });

  /* ---------- Day and night: the same lights, fog and sky, recoloured (k: 0 by day, 1 at night) ----------
     Called with every step of the change-over (engine/time.js eases k) and once at the start: colours and uniforms
     only, so nothing recompiles. script.js's step() sets the sun's strength from E.sunPower each frame. Rooms and
     exhibits with unlit pieces of their own that should follow register a function (ctx.time: E.timeHooks) */
  E.night = 0; E.sunPower = SUN; E.timeHooks = [];
  // a room can switch the sun off while the Traveler is in it (ROOM sunless): sunFor() is told the room she's in
  // wherever that is looked up (placeAt(), script.js's step()), and step() reads E.sunless
  E.sunless = false;
  function sunFor(room) { E.sunless = !!(room && room.sunless); }
  // the sky light's strength: the quality's, the night's and the room's (ROOM sky: the header), eased by easeSky().
  // skyFor() is told the room the Traveler is in, passages too (roomAt(p, true)), wherever sunFor() is; ?dev's
  // free camera stands in for her (script.js's lights()). E.skyTest (?dev&sky=) replaces every room's own strength
  E.skyGain = 1; E.skyRoom = null; E.skyTest = null;
  function skyFor(room) { E.skyRoom = room || null; }
  function skyGoal() {
    if (murk) return murk.sky;
    var v = E.skyRoom ? E.skyRoom.sky : null;
    if (v == null) return 1;
    if (E.skyTest != null) return E.skyTest;
    return typeof v === 'number' ? v : v[0] + (v[1] - v[0]) * E.night;
  }
  // the sky light as it is now: its day or night colours, and what a room adds (the part of E.skyGain over 1) in the
  // lamps' colour from above and the day's warm bounce from below
  function skyLight() {
    var g = E.skyGain, x = Math.max(0, g - 1), k = E.night, c = hemi.color, b = hemi.groundColor;
    if (murk) { c.copy(pal.lamp); b.copy(pal.bounce); hemi.intensity = HEMI[E.quality] * g; return; }
    c.copy(pal.skyLight).lerp(pal.nightSkyLight, k);
    b.copy(pal.bounce).lerp(pal.nightBounce, k);
    if (x > 0) {
      c.setRGB((c.r + pal.lamp.r * x) / g, (c.g + pal.lamp.g * x) / g, (c.b + pal.lamp.b * x) / g);
      b.setRGB((b.r + pal.bounce.r * x) / g, (b.g + pal.bounce.g * x) / g, (b.b + pal.bounce.b * x) / g);
    }
    hemi.intensity = HEMI[E.quality] * (1 + (NIGHT.hemi - 1) * k) * g;
  }
  function easeSky(dt, snap) {
    var goal = skyGoal();
    E.skyGain = snap || murk ? goal : goal + (E.skyGain - goal) * Math.exp(-dt / SKY_EASE);
    if (Math.abs(E.skyGain - goal) < 0.002) E.skyGain = goal;
    skyLight();
  }
  // what the sky light at night is of the day's, channel by channel: an unlit piece's day colour times this sits
  // beside lit stone in shade at night as it does by day (given to ctx.time's functions, eased from white)
  var NIGHT_TINT = pal.nightSkyLight.clone().multiplyScalar(NIGHT.hemi), _tint = new THREE.Color();
  NIGHT_TINT.r /= pal.skyLight.r; NIGHT_TINT.g /= pal.skyLight.g; NIGHT_TINT.b /= pal.skyLight.b;
  /* The air: the day's or the night's haze, or what a place under the ground has in its stead (setMurk({ sky, near, far }), told every frame
     by engine/basement.js; null anywhere else): black fog from near to far (m), and sky, the strength of the light from all round, in the
     lamps' color, as a share of the usual sky light. Colors and uniforms only, so nothing recompiles */
  var murk = null, HAZE = [scene.fog.near, scene.fog.far];
  function haze() {
    var f = scene.fog;
    if (murk) { f.color.copy(pal.deepDark); f.near = murk.near; f.far = murk.far; }
    else { f.color.copy(pal.haze).lerp(pal.nightHaze, E.night); f.near = HAZE[0]; f.far = HAZE[1]; }
  }
  function setMurk(m) { if (!m && !murk) return; murk = m; haze(); }
  function applyTime(k) {
    E.night = k;
    sun.color.copy(pal.sun).lerp(pal.nightMoon, k);
    E.sunPower = SUN * (1 + (NIGHT.sun - 1) * k);
    skyLight();
    haze();
    scene.background.copy(pal.skyHorizon).lerp(pal.nightSkyHorizon, k);   // changed in place: script.js keeps it as the sky's background
    skyU.top.value.copy(pal.skyTop).lerp(pal.nightSkyTop, k);
    skyU.horizon.value.copy(pal.skyHorizon).lerp(pal.nightSkyHorizon, k);
    skyU.night.value = k;
    _tint.setRGB(1, 1, 1).lerp(NIGHT_TINT, k);
    for (var i = 0; i < E.timeHooks.length; i++) E.timeHooks[i](k, _tint);
  }

  // what flat ground under the open sky is lit with by day, as a colour to multiply an unlit material's own by: with the
  // renderer's tone mapping the two then look the same (out of the shadows)
  function dayLight(out) {
    var s = E.quality === 'high' ? SUN * Math.max(0, sunDir.y) : 0, h = HEMI[E.quality], c = pal.sun, a = pal.skyLight;
    return out.setRGB((c.r * s + a.r * h) / Math.PI, (c.g * s + a.g * h) / Math.PI, (c.b * s + a.b * h) / Math.PI);
  }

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

  E.SUN = SUN; E.WORLD_UP = WORLD_UP; E.hemi = hemi; E.kit = kit; E.lamps = lamps; E.lampSlots = slots; E.pal = pal;
  E.scene = scene; E.sky = sky; E.sun = sun; E.sunDir = sunDir; E.world = world;
});
