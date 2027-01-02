/* Exhibit: the spinning silhouette (Depth bay 1 east, a pedestal). Format: registry.js, EXHIBIT. A
   black figure of the Traveler, caught mid-stride, turns on a plinth in front of a pale screen. A
   silhouette has no depth cues, so nothing says whether she turns one way or the other: you see
   one, and sometimes it flips.
   - One view, See it: level, through a far lens (FAR, the view's deep: registry.js, EXHIBIT
     views), so there is no perspective at all. Then a figure turning one way and its mirror image
     (front to back) turning the other make the same outline exactly: a point (x, y, z) turned by
     a lands at x cos a + z sin a across the picture, and (x, y, −z) turned by −a lands there too.
     Through a nearer lens the nearer limb would be a little bigger and give the turn away.
   - The figure and her plinth are lit materials in a space with no lights, so they're black; the screen and the floor behind
     them are unlit (their own color).
   - The first time (run()), she turns for WATCH seconds and then it asks which way (STEP; guide.js). Then, by itself (SHOW), it draws the edges for
     the way they said, and after them the edges for the other way. Then the explanation, and its controls. Under reduced motion she
     turns meanwhile in still pictures, STILL degrees apart.
   - Edges are a few pale lines on the black figure, where one part of her passes in front of another (interposition):
     either hers, or those of her mirror twin turning the other way. Both fit the same outline, so she can be made to
     turn whichever way is chosen. How they're drawn: edges(), below. They fade in (EDGE.out, EDGE.back; at once under reduced motion).
   - The pose: statue()'s stride (traveler.js), at a run and a quarter of the way through the
     stride (POSE), so her legs and sleeves are apart and the cape streams behind her. (Standing still she is nearly the same
     from front and back, and the turn is hard to see.)
   - Controls: Edges (off, clockwise, counterclockwise: seen from above), Pause / Turn and Speed. A drag or ← → turns her by hand; Space
     starts and stops her. Under reduced motion she turns only when asked. Leaving takes the edges off; the speed stays. Start again puts it back.
   - The small model in the hall is the same figure in dark stone, one mesh, turning slowly.
   Colours: --art-spin-screen, --art-spin-floor, --art-spin-stone, --art-spin-edge (style.css). Where to change what: the question, STEP; the lines
   after it, SAY; how long each thing is shown, WATCH and SHOW; where she stands in the picture, FIT. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var POSE = { speed: 5.2, phase: 1.15 };            // statue()'s stride: at a run, legs and sleeves apart
  var SPEED = { min: 15, max: 120, start: 50 };      // degrees a second
  var FAR = 2000, DEEP = 8;                          // See it's camera: how far off, and how much depth it keeps
  // See it: what it shows at FAR, half of it up and down and, at least, across; the camera hook then stands nearer or farther off, so that she and her plinth (foot
  // to top, metres, with a little room round them) fill the picture between the controls and the line at the top (line: how far down it reaches, px; tall: on a stage taller than it's wide)
  var HALF = 1.36, WIDE = 1.02, MID = 0.76, FIT = { foot: -0.2, top: 1.74, line: 64, tall: 118 };
  // the question (guide.js); then the line at the top of the picture over each way's edges: the way they said, the other, and, if it changed, each by name
  var STEP = { name: 'Quick question', ask: 'Seen from above, which way is she turning?', choices: ['Clockwise', 'Counterclockwise', 'It changed'] };
  var SAY = { agree: 'These lines agree with you.', other: 'These lines say the other way. Did she flip?', cw: 'These lines say clockwise.', ccw: 'These lines say counterclockwise. Did she flip?' };
  var WATCH = 8;                                                // seconds she turns before the question
  var SHOW = { wait: 0.8, one: 8, other: 9, rest: 2, fade: 2 };   // seconds: none yet, one way's edges, the other's, none; and how long the edges take to come in meanwhile (half of it to go)
  var STILL = 45;                                               // under reduced motion, degrees from one still picture to the next before the controls come
  var PLINTH = { r: 0.62, h: 0.14 };

  function figure(THREE, pal) {
    var g = M.traveler.statue(THREE, pal, POSE);
    // the hood's shadow and the cloth's insides, as vertex colours
    var sh = g.attributes.shade.array, col = new Float32Array(sh.length * 3);
    for (var i = 0; i < sh.length; i++) col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = sh[i];
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.rotateY(Math.PI);   // facing +z, toward the viewer
    return g;
  }
  /* The edges. Before each picture her nearest surfaces are drawn, straight on, into a map of their own (depth, and which
     surface is the brooch or the shadow in the hood), posed the way the edges are to show; her material then looks
     round each of its own points in that map. A point gets the line's colour where something nearer ends beside it, so a line
     lies on the farther of two surfaces and never outside the figure.
     box: what the map holds, metres: half its width, its foot and its top (0: the plinth's top). size: its texels.
     step: how far in front the nearer surface must be, metres (none of a line at the first, all of it at the second); the
     brooch and the hood's opening are drawn however shallow. line: a line's width in screen pixels; it stops that far short
     of the outline. out, back: seconds to fade out and in */
  var EDGE = { box: [0.8, -0.05, 1.75], size: [1024, 1152], step: [0.022, 0.045], line: 1.8, out: 0.15, back: 0.35 };
  var WAYS = [['', 'Off'], ['cw', 'Clockwise'], ['ccw', 'Counterclockwise']];
  function edges(THREE, geo, color) {
    var W = EDGE.size[0], H = EDGE.size[1], x = EDGE.box[0], y0 = EDGE.box[1], y1 = EDGE.box[2], NEAR = 1, FARZ = 5;
    var target = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    target.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    var cam = new THREE.OrthographicCamera(-x, x, y1, y0, NEAR, FARZ), sc = new THREE.Scene(), turner = new THREE.Group();
    cam.position.z = (NEAR + FARZ) / 2;
    var ids = new Float32Array(geo.attributes.position.count * 3), clasp = geo.userData.clasp, sh = geo.attributes.shade;   // red: the brooch; green: the shadow in the hood
    for (var i = clasp[0] * 3; i < (clasp[0] + clasp[1]) * 3; i++) ids[i] = i % 3 ? 0 : 1;
    for (i = 0; i < sh.count; i++) if (sh.getX(i) < 0.4) ids[i * 3 + 1] = 1;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', geo.attributes.position); g.setAttribute('color', new THREE.BufferAttribute(ids, 3));
    var mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
    turner.add(mesh); sc.add(turner);
    var c = new THREE.Color().copyLinearToSRGB(color);   // as it is on screen: it's added after the lights' colour is worked out
    var u = { eDepth: { value: target.depthTexture }, eIds: { value: target.texture }, eLevel: { value: 0 }, eColor: { value: new THREE.Vector3(c.r, c.g, c.b) }, eLine: { value: 1 } };
    var f = function (n) { return n.toFixed(5); };
    return {
      uniforms: u,
      // the figure's material: the lines go on last, so with none to draw every pixel is as it was
      onto: function (mat) {
        mat.onBeforeCompile = function (sh) {
          Object.keys(u).forEach(function (k) { sh.uniforms[k] = u[k]; });
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vEdge;')
            .replace('#include <project_vertex>', '#include <project_vertex>\n vEdge = (modelMatrix * vec4(transformed, 1.0)).xy;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>',
            'varying vec2 vEdge; uniform highp sampler2D eDepth; uniform sampler2D eIds; uniform float eLevel, eLine; uniform vec3 eColor;',
            'vec2 eUv(vec2 p) { return (p - vec2(' + f(-x) + ', ' + f(y0) + ')) / vec2(' + f(2 * x) + ', ' + f(y1 - y0) + '); }',
            // x: metres from the map's camera (-1: nothing there); y: 1 on the brooch; z: 1 on the shadow in the hood
            'vec3 eAt(vec2 p) { vec2 q = eUv(p); float d = texture2D(eDepth, q).x; return vec3(d >= 1.0 ? -1.0 : d * ' + f(FARZ - NEAR) + ', texture2D(eIds, q).rg); }',
            // is this point just behind the edge of something nearer? (what the surface itself slopes by is taken off)
            'float eOver(vec3 o, vec3 a, vec3 b) { return max(smoothstep(' + f(EDGE.step[0]) + ', ' + f(EDGE.step[1]) + ', o.x - a.x - 1.5 * max(b.x - o.x, 0.0)), step(0.5, max(a.y - o.y, a.x < o.x ? o.z - a.z : 0.0))); }',
            // how much of a line there is at p; far below 0 beside the outline, so that one of a pixel's four points there takes its line away
            'float eLineAt(vec2 p, float r) {',
            ' vec3 o = eAt(p); if (o.x < 0.0) return -9.0; float hit = 0.0;',
            ' for (int i = 0; i < 4; i++) { float t = float(i) * 0.785398; vec2 d = vec2(cos(t), sin(t)) * r;',
            '  for (int j = 0; j < 2; j++) { vec3 a = eAt(p + d), b = eAt(p - d); if (a.x < 0.0 || b.x < 0.0) return -9.0; hit = max(hit, max(eOver(o, a, b), eOver(o, b, a))); d *= 0.5; } }',
            ' return hit; }'].join('\n'))
            .replace('#include <dithering_fragment>', ['#include <dithering_fragment>',
              '{ vec2 px = dFdx(vEdge), py = dFdy(vEdge); if (eLevel > 0.0) { float r = eLine * length(px);',
              ' float e = 0.25 * (eLineAt(vEdge + 0.25 * (px + py), r) + eLineAt(vEdge + 0.25 * (px - py), r) + eLineAt(vEdge - 0.25 * (px + py), r) + eLineAt(vEdge - 0.25 * (px - py), r));',
              ' gl_FragColor.rgb = mix(gl_FragColor.rgb, eColor, max(e, 0.0) * eLevel); } }'].join('\n'));
        };
        mat.customProgramCacheKey = function () { return 'spinning-silhouette-edges'; };
      },
      // before each picture: the map, with her turned to angle (degrees) or as her mirror twin, turned back by as much
      draw: function (renderer, angle, mirrored) {
        mesh.scale.z = mirrored ? -1 : 1; turner.rotation.y = (mirrored ? -angle : angle) * D2R;
        var was = renderer.getRenderTarget();
        renderer.setRenderTarget(target); renderer.render(sc, cam); renderer.setRenderTarget(was);
      }
    };
  }
  function fovFor(half) { return 2 * Math.atan(half / FAR) / D2R; }

  M.exhibit({
    id: 'spinning-silhouette',
    title: 'Spinning silhouette',
    fox: 'Someone is spinning in one of these alcoves. Which way does she turn?',
    room: 'depth',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    terms: ['monocular-depth-cues', 'interposition', 'top-down-processing'],
    ced: ['2.1.A.1', '2.1.B.2'],
    card: {
      start: { text: 'Watch the figure turn for a while.' },
      why: 'Both ways are right. A silhouette has no **monocular depth cues**, the clues to depth that work with one eye: no shading, and nothing in front of anything else. So nothing says whether her front foot swings toward you or away, and your brain picks one.',
      more: 'When your brain changes its mind she flips, though nothing on the screen changes. The lines in Edges show which parts of her pass in front of others, a cue called **interposition**, and that’s enough to settle it. Both sets of lines fit the same black outline. Settling on one answer and seeing only that is **top-down processing**.',
      then: { title: 'Make her flip', text: 'Switch Edges between the two ways. Then turn it off and look at her feet, or glance away and back.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, MID, FAR], look: [0, MID, 0], fov: fovFor(HALF), hfov: fovFor(WIDE), deep: DEEP }
    ],

    // the small model: the same figure in dark stone, about 1 m tall (so it reads from the nave), turning slowly
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.6;
      var mesh = new THREE.Mesh(figure(THREE, ctx.pal), new THREE.MeshLambertMaterial({ color: ctx.pal.maskStand, vertexColors: true }));
      mesh.name = 'spinning-silhouette-model';
      mesh.scale.setScalar(S);
      ctx.kit.place(mesh);
      ctx.animate(function (t) { mesh.rotation.y = t * 0.6; });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      // unlit: the screen behind her and the floor (a thick slab, so its front edge is the ground in See it)
      var flat = function (c) { return new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false }); };
      var screen = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), flat(pal.spinScreen));
      screen.position.set(0, 3, -3.2);
      var floor = new THREE.Mesh(new THREE.BoxGeometry(40, 3, 6.4), flat(pal.spinFloor));
      floor.position.set(0, -PLINTH.h - 1.5, 0);
      sc.add(screen, floor);
      // black, with no lights here: the plinth (it stays put) and the figure
      var stone = new THREE.MeshLambertMaterial({ color: pal.spinStone });
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(PLINTH.r, PLINTH.r, PLINTH.h, 48), new THREE.MeshLambertMaterial({ color: pal.spinStone }));
      plinth.position.y = -PLINTH.h / 2;
      var turner = new THREE.Group();
      var geo = figure(THREE, pal), fig = new THREE.Mesh(geo, stone), lines = edges(THREE, geo, pal.spinEdge);
      lines.onto(stone);
      fig.name = 'spinning-silhouette-figure';
      turner.add(fig);
      sc.add(plinth, turner);
      sc.onBeforeRender = function (renderer) {
        lines.uniforms.eLevel.value = shown ? level : 0;
        if (!shown || !level) return;
        lines.uniforms.eLine.value = EDGE.line * renderer.getPixelRatio();
        lines.draw(renderer, drawn(), shown === 'cw');
      };

      var START = 35, angle = START, speed = SPEED.start, turning = !sctx.reduced(), ui = {};
      var way = '', shown = '', level = 0;   // the edges: the way chosen ('', 'cw', 'ccw': WAYS), the way drawn, how far they've faded in
      var stage = null, since = 0, said = '';   // stage: where the first time has got to (run()): new, watch, ask, wait, one, other or rest; null when it's over; since: seconds in it; said: the way they said, '' if it changed
      function drawn() { return stage && sctx.reduced() ? START + Math.floor((angle - START) / STILL + 1e-6) * STILL : angle; }   // the angle she's drawn at
      function place() { turner.rotation.y = drawn() * D2R; }
      function setTurning(on) { turning = on; M.controls.playing(ui.turn, on); }
      function setWay(w) {
        way = w;
        if (sctx.reduced()) { shown = way; level = way ? 1 : 0; }
        if (ui.ways) ui.ways.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-way') === way)); });
      }
      function fadeEdges(dt) {   // one way's lines go out before the other's come in
        if (shown !== way) { level = Math.max(0, level - dt / (stage ? SHOW.fade / 2 : EDGE.out)); if (!level) shown = way; }
        else if (shown && level < 1) level = Math.min(1, level + dt / (stage ? SHOW.fade : EDGE.back));
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function (answers) { said = ['cw', 'ccw', ''][STEP.choices.indexOf(answers[0])]; to('wait'); setTurning(true); sctx.rest(true); },
        say: sctx.announce
      });
      function to(s) { stage = s; since = 0; }
      function mode(asking) { to(asking ? 'new' : null); ui.guide.hidden = !asking; ui.free.hidden = asking; sctx.guide(asking); if (asking) guide.start(); }
      function fresh() { angle = START; speed = SPEED.start; }
      // the first time, by itself: she turns, the question, the edges for the way they said, the edges for the other
      function run(dt) {
        if (stage === 'new') { fresh(); setTurning(true); sctx.rest(true); to('watch'); }
        since += dt;
        if (stage === 'watch' && since >= WATCH) { to('ask'); if (sctx.reduced()) setTurning(false); sctx.rest(false); guide.next(); }
        else if (stage === 'wait' && since >= SHOW.wait) { to('one'); setWay(said || 'cw'); sctx.line(said ? SAY.agree : SAY.cw); }
        else if (stage === 'one' && since >= SHOW.one) { to('other'); setWay(said === 'ccw' ? 'cw' : 'ccw'); sctx.line(said ? SAY.other : SAY.ccw); }
        else if (stage === 'other' && since >= SHOW.other) { to('rest'); setWay(''); sctx.line(''); }
        else if (stage === 'rest' && since >= SHOW.rest) { angle = drawn(); mode(false); setTurning(!sctx.reduced()); sctx.finish(); }
      }
      function button(label, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.textContent = label;
        b.addEventListener('click', fn);
        return b;
      }
      place();

      return {
        update: function (dt) {
          if (stage) run(dt);
          if (turning) angle += speed * dt;
          if (!sctx.reduced()) fadeEdges(dt);
          place();
        },
        camera: function (id, out) {
          var st = document.getElementById('stage');
          if (!st || !st.clientWidth) return;
          var base = Math.max(2 * HALF / st.clientHeight, 2 * WIDE / st.clientWidth), line = out.aspect < 1 ? FIT.tall : FIT.line, free = Math.max(80, st.clientHeight * out.share - line);   // metres to a pixel at FAR; the room there is for her, px
          var k = Math.max((FIT.top - FIT.foot) / free, 2 * WIDE / st.clientWidth);
          out.eye.z = FAR * k / base;
          out.eye.y = out.look.y = (FIT.top + FIT.foot) / 2 + line / 2 * k;
        },
        controls: function (el) {
          if (sctx.reduced()) setTurning(false);
          ui.turn = M.controls.play(turning, 'Turn', function () { setTurning(!turning); });
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = SPEED.min; r.max = SPEED.max; r.step = 1; r.value = speed;
          r.addEventListener('input', function () { speed = +r.value; });
          lab.appendChild(r);
          var edge = document.createElement('div'), name = document.createElement('span'), seg = document.createElement('div');
          edge.className = 'view-range'; name.id = 'spinEdgesLabel'; name.textContent = 'Edges';
          seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', name.id);
          ui.ways = WAYS.map(function (w) {
            var b = button(w[1], '', function () { setWay(w[0]); });
            b.style.padding = '0 8px';   // (so that the row fits a phone)
            b.setAttribute('data-way', w[0]); seg.appendChild(b);
            return b;
          });
          edge.appendChild(name); edge.appendChild(seg);
          ui.free = document.createElement('div'); ui.free.className = 'view-free';
          [edge, ui.turn, M.controls.speed(lab)].forEach(function (n) { ui.free.appendChild(n); });
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          setWay(way); mode(!sctx.guided());
        },
        drag: function (dx) { if (stage) return; setTurning(false); angle += dx * 0.45; place(); },
        key: function (code) {
          if (stage) return false;
          if (code === 'Space') { setTurning(!turning); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { setTurning(false); angle += code === 'ArrowLeft' ? -15 : 15; place(); return true; }
          return false;
        },
        leave: function () { ui = {}; if (stage) fresh(); to(null); way = shown = ''; level = 0; setTurning(!sctx.reduced()); place(); },
        again: fresh,
        // for scripted checks: its state, and set() to put it at an angle
        set: function (a) { angle = a; place(); },
        debug: function () { return { angle: angle, drawn: drawn(), turning: turning, way: way, shown: shown, level: level, speed: speed, stage: stage, since: since, WATCH: WATCH, SHOW: SHOW, SAY: SAY, screen: '#' + pal.spinScreen.getHexString(), floor: '#' + pal.spinFloor.getHexString() }; }
      };
    }
  });
})();
