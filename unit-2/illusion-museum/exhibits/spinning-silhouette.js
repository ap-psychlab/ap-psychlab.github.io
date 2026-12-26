/* Exhibit: the spinning silhouette (Depth bay 1 east, a pedestal). Format: registry.js, EXHIBIT. A
   black figure of the Traveler, caught mid-stride, turns on a plinth in front of a pale screen. A
   silhouette has no depth cues, so nothing says whether she turns one way or the other: you see
   one, and sometimes it flips. Add light and she turns one way only.
   - See it: level with her middle, through a far lens (FAR, the view's deep: registry.js, EXHIBIT
     views), so there is no perspective at all. Then a figure turning one way and its mirror image
     (front to back) turning the other make the same outline exactly: a point (x, y, z) turned by
     a lands at x cos a + z sin a across the picture, and (x, y, −z) turned by −a lands there too.
     Through a nearer lens the nearer limb would be a little bigger and give the turn away.
   - The silhouette is real: the figure and her plinth are lit materials with the lights off
     (black), in front of a screen and a floor that are unlit (their own colour whatever the
     light). Add light fades the lights up (FADE; at once under reduced motion), and the same
     figure is plainly a solid turning one way: her sleeves pass in front of her (interposition)
     and one side of her is lit.
   - Swap figure puts her mirror twin there, turning the other way (the mesh's z scale and its
     angle both change sign). With the light off no pixel changes, which is the point; with it on you see the two turn
     opposite ways.
   - Edges draws a few pale lines on the black figure, where one part of her passes in front of another (interposition):
     either hers, or those of her mirror twin turning the other way. Both fit the same outline, so she can be made to
     turn whichever way is chosen. The choice is the way the edges say she turns (Clockwise, Counterclockwise), whatever
     figure stands there, so Swap figure still changes no pixel. How they're drawn: edges(), below. They fade in (EDGE.out,
     EDGE.back; at once under reduced motion), and only See it has them: from anywhere nearer the two outlines aren't
     the same. Edges and light take turns: choosing an edge puts the light out, and Add light takes the edges off.
   - From above looks down from the front through an ordinary lens: a mark on the plinth's top
     (unlit, so it shows with the light off) turns with her, and the turn is plain. Side by side
     puts the two together.
   - The pose: statue()'s stride (traveler.js), at a run and a quarter of the way through the
     stride (POSE), so her legs and sleeves are apart and the cape streams behind her. (Standing still she is nearly the same
     from front and back, and the turn is hard to see.)
   - Controls: Pause / Turn, Speed, Edges (not in From above; on a phone one button that steps through them),
     Add light / Remove light, Swap figure, and a line that says what's there. A drag or ← → turns her by hand; Space starts and stops her. Under reduced
     motion she turns only when asked. Leaving puts the light out, takes the edges off and
     puts the first figure back; the speed stays.
   - The small model in the hall is the same figure in dark stone, one mesh, turning slowly.
   Colours: --art-spin-screen, --art-spin-floor, --art-spin-stone, --art-spin-mark, --art-spin-edge (style.css). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var POSE = { speed: 5.2, phase: 1.15 };            // statue()'s stride: at a run, legs and sleeves apart
  var SPEED = { min: 15, max: 120, start: 50 };      // degrees a second
  var FAR = 2000, DEEP = 8;                          // See it's camera: how far off, and how much depth it keeps
  // See it: the height it looks at (the middle of the figure on her plinth) and half of what it shows up and down and,
  // at least, across. The picture is centred above the view bar but its lens spans the whole stage (script.js), so only
  // about four fifths of HALF shows on a laptop. Where the bar leaves less than TALL (a phone held upright), the
  // camera stands farther off until TALL fits (the camera hook)
  var MID = 0.76, HALF = 1.36, WIDE = 1.3, TALL = 1.9;
  var FADE = 0.45;                                   // seconds for the light to come up or go out
  var LIGHT = { key: [-2.6, 3.4, 4.2], keyPower: 2.3, sky: 0.7 };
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
    hint: {
      keys: 'Figure: drag it, or use the left and right arrow keys, to turn it by hand; Space starts or stops it.',
      touch: 'Figure: drag to turn it by hand.'
    },
    placard: {
      saw: 'A black figure of the Traveler, caught mid-stride, turning on the spot. Which way? Keep watching and she may suddenly seem to turn the other way. Some people see one direction first and some the other, and neither is wrong.',
      why: 'A silhouette is flat. It has an outline and nothing else: no shading, no part passing in front of another, nothing looking bigger because it’s nearer. Those are monocular depth cues, and without them nothing says whether her front foot is swinging toward you or away from you. A figure turning one way and its mirror image turning the other way make exactly the same moving outline.\n\nYour brain doesn’t leave it undecided. It settles on one answer and shows you that (top-down processing), and it can switch to the other with nothing on the screen changing.\n\nAdd light and the question goes away. Now you can see her sleeve pass in front of her body (interposition) and which side of her is lit, and she turns one way only.',
      tryThis: 'With the light off, press Swap figure. Her mirror twin is now there, turning the other way, and nothing you see changes. Add light and press it again to watch the two turn opposite ways.\n\nSet Edges to Clockwise or Counterclockwise. A few lines now show which parts of her pass in front of others (interposition), and you’ll probably see her turn the way you chose. Switch to the other and she should flip. Both sets of lines fit the same black outline, which is why the plain silhouette can be seen either way.\n\nTo make the plain silhouette flip, look at her feet, or glance away and back. Then look From above, where the mark on the plinth shows the real turn.'
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, MID, FAR], look: [0, MID, 0], fov: fovFor(HALF), hfov: fovFor(WIDE), deep: DEEP },
      { id: 'above', label: 'From above', eye: [2.1, 3.0, 4.0], look: [0, 0.72, 0], fov: 34, hfov: 36 },
      { id: 'both', label: 'Side by side', split: ['see', 'above'] }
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
      // lit, so black until the light comes up: the plinth (it stays put) and the figure
      var stone = new THREE.MeshLambertMaterial({ color: pal.spinStone, vertexColors: true });
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(PLINTH.r, PLINTH.r, PLINTH.h, 48), new THREE.MeshLambertMaterial({ color: pal.spinStone }));
      plinth.position.y = -PLINTH.h / 2;
      var turner = new THREE.Group();
      var geo = figure(THREE, pal), fig = new THREE.Mesh(geo, stone), lines = edges(THREE, geo, pal.spinEdge);
      lines.onto(stone);
      fig.name = 'spinning-silhouette-figure';
      // the mark on the plinth's top: an arrowhead toward her front, unlit; edge on in See it, so it never shows there
      var ms = new THREE.Shape();
      ms.moveTo(0, PLINTH.r - 0.05); ms.lineTo(0.13, PLINTH.r - 0.27); ms.lineTo(-0.13, PLINTH.r - 0.27); ms.closePath();
      var mark = new THREE.Mesh(new THREE.ShapeGeometry(ms), new THREE.MeshBasicMaterial({ color: pal.spinMark, fog: false, toneMapped: false, side: THREE.DoubleSide }));
      mark.rotation.x = Math.PI / 2; mark.position.y = 0.002;   // flat on the top, pointing +z
      turner.add(fig, mark);
      sc.add(plinth, turner);
      var sky = new THREE.HemisphereLight(pal.maskKey, pal.maskGround, 0);
      var key = new THREE.DirectionalLight(pal.maskKey, 0);
      key.position.fromArray(LIGHT.key);
      sc.add(sky, key);
      // the edges belong to See it's far lens: from anywhere else the two ways' outlines aren't the same
      sc.onBeforeRender = function (renderer, s, camera) {
        var on = shown && camera.position.z > FAR / 2 ? level : 0;
        lines.uniforms.eLevel.value = on;
        if (!on) return;
        lines.uniforms.eLine.value = EDGE.line * renderer.getPixelRatio();
        lines.draw(renderer, angle, shown === 'cw');
      };

      var angle = 35, speed = SPEED.start, turning = !sctx.reduced(), light = false, lit = 0, twin = false, ui = {};
      var way = '', shown = '', level = 0, viewId = 'see';   // the edges: the way chosen ('', 'cw', 'ccw': WAYS), the way drawn, how far they've faded in
      function place() {
        // her twin: mirrored front to back, and turned the other way by as much
        fig.scale.z = twin ? -1 : 1; mark.scale.y = twin ? -1 : 1;
        turner.rotation.y = (twin ? -angle : angle) * D2R;
        sky.intensity = LIGHT.sky * lit; key.intensity = LIGHT.keyPower * lit;
      }
      function read() {
        if (!ui.read) return;
        var t = way && viewId !== 'above' ? 'These edges say she turns ' + (way === 'cw' ? 'clockwise' : 'counterclockwise') + ', seen from above.'
          : !light ? 'A silhouette: nothing in it says which way she turns.'
          : 'Lit: she turns ' + (twin ? 'clockwise' : 'counterclockwise') + ', seen from above.';
        if (t !== ui.said) { ui.said = t; ui.read.textContent = t; }
      }
      function setTurning(on) { turning = on; if (ui.turn) ui.turn.textContent = on ? 'Pause' : 'Turn'; }
      function apply() {   // the light and the edges, as chosen
        if (sctx.reduced()) { lit = light ? 1 : 0; shown = way; level = way ? 1 : 0; }
        if (ui.light) ui.light.textContent = light ? 'Remove light' : 'Add light';
        if (ui.next) ui.next.textContent = 'Edges: ' + WAYS.filter(function (w) { return w[0] === way; })[0][1].toLowerCase();
        if (ui.ways) ui.ways.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-way') === way)); });
        place(); read();
      }
      function setLight(on) { light = on; if (on) way = ''; apply(); }
      function setWay(w) { way = w; if (w) light = false; apply(); }
      function fadeEdges(dt) {   // one way's lines go out before the other's come in
        if (shown !== way) { level = Math.max(0, level - dt / EDGE.out); if (!level) shown = way; }
        else if (shown && level < 1) level = Math.min(1, level + dt / EDGE.back);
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
          if (turning) angle = (angle + speed * dt) % 360;
          var to = light ? 1 : 0;
          if (lit !== to) lit = sctx.reduced() ? to : Math.max(0, Math.min(1, lit + (to > lit ? dt : -dt) / FADE));
          if (sctx.reduced()) { shown = way; level = way ? 1 : 0; } else fadeEdges(dt);
          place();
        },
        view: function (id) { viewId = id; if (ui.edges) ui.edges.hidden = ui.next.hidden = id === 'above'; read(); },
        camera: function (id, out) {
          var st = document.getElementById('stage'), bar = document.getElementById('viewBar');
          if (id !== 'see' || viewId !== 'see' || !st || !st.clientWidth) return;   // (a half of Side by side has no bar over it)
          var perPixel = Math.max(2 * HALF / st.clientHeight, 2 * WIDE / st.clientWidth), above = st.clientHeight - (bar && !bar.hidden ? bar.offsetHeight : 0);
          out.eye.z = FAR * Math.max(1, TALL / (Math.max(1, above) * perPixel));
        },
        controls: function (el) {
          if (sctx.reduced()) setTurning(false);
          ui.turn = button(turning ? 'Pause' : 'Turn', 'btn', function () { setTurning(!turning); });
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = SPEED.min; r.max = SPEED.max; r.step = 1; r.value = speed;
          r.addEventListener('input', function () { speed = +r.value; });
          lab.appendChild(r);
          ui.edges = document.createElement('div'); ui.edges.className = 'view-range when-wide'; ui.edges.hidden = viewId === 'above';
          var name = document.createElement('span'), seg = document.createElement('div');
          name.id = 'spinEdgesLabel'; name.textContent = 'Edges';
          seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', name.id);
          ui.ways = WAYS.map(function (w) {
            var b = button(w[1], '', function () { setWay(w[0]); });
            b.setAttribute('data-way', w[0]); seg.appendChild(b);
            return b;
          });
          ui.edges.appendChild(name); ui.edges.appendChild(seg);
          ui.next = button('', 'btn alt when-narrow', function () {   // the same choice on a phone: a press is the next one
            var i = WAYS.map(function (w) { return w[0]; }).indexOf(way);
            setWay(WAYS[(i + 1) % WAYS.length][0]);
          });
          ui.next.hidden = ui.edges.hidden;
          ui.light = button('', 'btn alt', function () { setLight(!light); });
          ui.swap = button('Swap figure', 'btn alt', function () { twin = !twin; place(); read(); });
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
          ui.said = null;
          [ui.turn, lab, ui.edges, ui.next, ui.light, ui.swap, ui.read].forEach(function (n) { el.appendChild(n); });
          apply();
        },
        drag: function (dx) { setTurning(false); angle = (angle + dx * 0.45 + 360) % 360; place(); },
        key: function (code) {
          if (code === 'Space') { setTurning(!turning); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { setTurning(false); angle = (angle + (code === 'ArrowLeft' ? -15 : 15) + 360) % 360; place(); return true; }
          return false;
        },
        leave: function () { ui = {}; light = false; lit = 0; twin = false; way = shown = ''; level = 0; setTurning(!sctx.reduced()); place(); },
        // for scripted checks: its state, and set() to put it at an angle
        set: function (a) { angle = a; place(); },
        debug: function () { return { angle: angle, turning: turning, light: light, lit: lit, twin: twin, way: way, shown: shown, level: level, speed: speed, screen: '#' + pal.spinScreen.getHexString(), floor: '#' + pal.spinFloor.getHexString() }; }
      };
    }
  });
})();
