/* Hall of Illusions — the stone the impossible track is made of (exhibits/impossible-track.js, whose sizes it is given).
   Loaded before it; it uses it as APPSYCH_MUSEUM.trackStone.

   make(THREE, pal, sizes)   sizes: { thick, slab }, a tile's thickness and the slab's, in cells. Returns:
     uvOf(name, u, v)   where a point of a surface is in the picture: u across and v down it, in cells
     picture(name)      a material's picture, a THREE.CanvasTexture. One is kept at a time: painting another drops the one before
     names              the materials
   One picture holds every surface of a material, painted in code. REG: where each surface is in it, [x, y, its pixels to a cell]; SIZE: how many cells it
   covers, if not one by one. Surfaces: top0 to top3 and gro0 to gro3, a tile's top and the floor of its channel; side; cut, the channel's edge; ttop, tgro,
   tside and pillar, the blue towers'; l and j (ltop0, lpillar …), what the first lever moves (red) and the second (jade); post; slab and slabside; white.
   The vertex colours of what wears it say only how light each face is. A tile's pictures are turned four ways, and nothing in one runs on to the next: a
   pattern that did would break at a join between two heights.
   A material is a painter for each surface, by name: function (g, w, h, i), g a canvas context at the surface's corner, w and h its size in pixels, i which of
   its pictures. MATERIALS: Sandstone, Mossy ruins, Marble, and mixes of them.
   Where to change what: a stone's colours, --art-track-* (style.css); a new material, MATERIALS. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ATLAS = 2048, PAD = 16;   // the picture's size, and how far each surface is painted past its edges, so that none shows a neighbour's colour
  var REG = { white: [2030, 20, 1], cut: [1900, 700, 1], side: [1040, 272, 224], tside: [1296, 272, 224], slab: [16, 528, 128], slabside: [16, 1600, 128], post: [1088, 528, 224], pillar: [1360, 528, 224],
    ltop0: [1632, 528, 224], lgro0: [1632, 784, 224], lside: [1632, 1040, 224], lpillar: [1632, 1136, 160], jtop0: [16, 1712, 224], jgro0: [272, 1712, 224], jside: [528, 1712, 224], jpillar: [1824, 1136, 160],
    top0: [16, 16, 224], top1: [272, 16, 224], top2: [528, 16, 224], top3: [784, 16, 224], gro0: [1040, 16, 224], gro1: [1296, 16, 224], gro2: [1552, 16, 224], gro3: [1552, 272, 224],
    ttop0: [16, 272, 224], ttop1: [272, 272, 224], tgro0: [528, 272, 224], tgro1: [784, 272, 224] };

  function make(THREE, pal, sizes) {
    var SIZE = { side: [1, sizes.thick], tside: [1, sizes.thick], lside: [1, sizes.thick], jside: [1, sizes.thick], slab: [8, 8], slabside: [8, sizes.slab], post: [1, 5], pillar: [1, 5], lpillar: [1, 5], jpillar: [1, 5] };
    function uvOf(name, u, v) { var r = REG[name]; return [(r[0] + u * r[2]) / ATLAS, 1 - (r[1] + v * r[2]) / ATLAS]; }
    var seed;   // its own random numbers, begun again for each picture: a material always looks the same
    function R() { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    function span(a, b) { return a + (b - a) * R(); }
    function css(name) { return '#' + pal[name].getHexString(); }   // a colour of the palette ("trackStone") for the canvas
    var P = PAD;

    /* ---------- What the painters are made of ---------- */
    function fill(g, w, h, c) { g.fillStyle = c; g.fillRect(-P, -P, w + 2 * P, h + 2 * P); }
    function cloud(g, w, h, c, size, alpha) {   // soft uneven patches about size px across
      var nx = Math.max(3, Math.ceil((w + 2 * P) / size)), ny = Math.max(3, Math.ceil((h + 2 * P) / size)), k = document.createElement('canvas'); k.width = nx; k.height = ny;
      var x = k.getContext('2d'); x.fillStyle = c;
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) { x.globalAlpha = R() * R(); x.fillRect(i, j, 1, 1); }
      g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(k, -P, -P, w + 2 * P, h + 2 * P); g.restore();
    }
    function speck(g, w, h, c, per, r0, r1, alpha) {   // per: how many in 100 × 100 px
      g.save(); g.fillStyle = c;
      for (var n = (w + 2 * P) * (h + 2 * P) / 1e4 * per; n > 0; n--) { g.globalAlpha = alpha * span(0.4, 1); g.beginPath(); g.ellipse(span(-P, w + P), span(-P, h + P), span(r0, r1), span(r0, r1), span(0, 3), 0, 7); g.fill(); }
      g.restore();
    }
    function line(g, x, y, a, len, wob, c, width, alpha) {   // a crack or a vein, wandering
      g.save(); g.strokeStyle = c; g.globalAlpha = alpha; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
      for (var d = 0; d < len; d += 9) { a += span(-wob, wob); x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
      g.lineWidth = width; g.stroke(); g.restore();
    }
    function edge(g, w, h, c, width, alpha) { g.save(); g.strokeStyle = c; g.globalAlpha = alpha; g.lineWidth = width * 2; g.strokeRect(0, 0, w, h); g.restore(); }
    function chips(g, w, h, c, n) {   // worn bites along the edges
      g.save(); g.fillStyle = c;
      for (; n > 0; n--) { var t = span(0.05, 0.95), s = Math.floor(R() * 4), x = s < 2 ? t * w : (s - 2) * w, y = s < 2 ? s * h : t * h, r = span(4, 11); g.globalAlpha = span(0.4, 0.8); g.beginPath(); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.28, q = r * span(0.6, 1.2); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
      g.restore();
    }
    function block(g, x, y, w, h, line, gap, tint) {   // one block, a little lighter or darker than the rest, in its joint
      g.save(); g.globalAlpha = tint * R(); g.fillStyle = R() < 0.5 ? 'black' : 'white'; g.fillRect(x, y, w, h); g.restore();
      g.save(); g.strokeStyle = line; g.lineWidth = gap; g.strokeRect(x, y, w, h); g.restore();
    }
    function blocks(g, w, h, bw, bh, line, gap, tint) {   // coursed blocks, a light edge along the top of each
      for (var y = 0, row = 0; y < h + P; y += bh, row++) for (var x = -(row % 2) * bw / 2; x < w + P; x += bw) {
        block(g, x, y, bw, bh, line, gap, tint);
        g.save(); g.globalAlpha = 0.28; g.strokeStyle = 'white'; g.lineWidth = gap * 0.5; g.beginPath(); g.moveTo(x + gap, y + gap * 1.1); g.lineTo(x + bw - gap, y + gap * 1.1); g.stroke(); g.restore();
      }
    }
    function flags(g, w, h, n, line, gap, tint) {   // paving of uneven slabs, about n px each
      for (var y = 0; y < h;) {
        var rh = Math.round(n * span(0.75, 1.15)), x = -n * R();
        if (h - y - rh < n * 0.5) rh = h - y;
        while (x < w) { var rw = Math.round(n * span(0.8, 1.7)); block(g, x, y, rw, rh, line, gap, tint); x += rw; }
        y += rh;
      }
    }
    function rough(g, w, h, dark, light, k) { cloud(g, w, h, dark, 60, 0.35 * k); cloud(g, w, h, light, 34, 0.4 * k); speck(g, w, h, dark, 26, 0.6, 1.8, 0.3 * k); speck(g, w, h, light, 20, 0.6, 1.6, 0.45 * k); }

    function tufts(g, w, h, n, edges) {   // moss: n clumps of dots, along the edges or anywhere
      for (; n > 0; n--) {
        var s = Math.floor(R() * 4), t = R(), x = edges ? (s < 2 ? t * w : (s - 2) * w) : R() * w, y = edges ? (s < 2 ? s * h : t * h) : R() * h, r = span(7, 22);
        g.save(); g.globalAlpha = 0.85;
        for (var i = 0; i < 26; i++) { var a = R() * 6.28, q = r * Math.sqrt(R()); g.fillStyle = MOSS[Math.floor(R() * MOSS.length)]; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, span(2, 4.5), 0, 7); g.fill(); }
        g.restore();
      }
    }
    var MOSS = ['trackMossA', 'trackMossB', 'trackMossC', 'trackMossD'].map(css);
    function plain(c) { return function (g, w, h) { fill(g, w, h, c); }; }
    function mossy(f, n, low) { return function (g, w, h, i) { f(g, w, h, i); if (i !== 2) tufts(g, w, low ? 26 : h, n, true); }; }   // low: only by the top of a post

    /* ---------- Rough stone: worn tiles, coursed blocks. c, d, l: its colour, a darker and a lighter one ---------- */
    function top(c, d, l, bites) { return function (g, w, h, i) { fill(g, w, h, c); rough(g, w, h, d, l, 1); if (i % 2) line(g, span(0, w), 0, 1.5, span(60, 150), 0.5, d, 1.8, 0.55); edge(g, w, h, l, 7, 0.55); edge(g, w, h, d, 2.5, 0.45); chips(g, w, h, d, bites); }; }
    function low(c, d, l) { return function (g, w, h) { fill(g, w, h, c); cloud(g, w, h, d, 40, 0.5); speck(g, w, h, d, 30, 0.7, 2.2, 0.35); speck(g, w, h, l, 10, 0.6, 1.6, 0.3); }; }
    function thin(c, d, per) { return function (g, w, h) { fill(g, w, h, c); speck(g, w, h, d, per, 0.6, 1.6, 0.4); }; }
    function wall(c, d, l, joint) { return function (g, w, h) { fill(g, w, h, c); rough(g, w, h, d, l, 1); blocks(g, w, h, w / 2, h / 5 * 0.36, joint, 5, 0.16); }; }
    // the four painters of one colour of rough stone, by its name in the palette; k: the surfaces' first letter ('' for the fixed tiles)
    function stone(out, k, name, bites) {
      var d = css(name + 'Dark'), l = css(name + 'Light');
      out[k + 'top'] = top(css(name), d, l, bites); out[k + 'gro'] = low(css(name + 'Groove'), d, l); out[k + 'side'] = thin(css(name + 'Side'), d, k ? 14 : 20);
      out[POST[k]] = wall(css(name + 'Post'), d, l, css(name + 'PostLine'));
      return out;
    }
    var POST = { '': 'post', t: 'pillar', l: 'lpillar', j: 'jpillar' };

    /* ---------- Marble: veins, a gold rim, fluted posts ---------- */
    function veined(c, v, l, n, alpha) {
      return function (g, w, h) {
        fill(g, w, h, c); cloud(g, w, h, v, 80, 0.3); cloud(g, w, h, l, 60, 0.4);
        for (var i = Math.ceil(n * w * h / 5e4); i > 0; i--) {   // each vein twice along the same way: a wide faint line, then a thin one
          var x = span(-P, w), y = span(-P, h), a = 0.75 + span(-0.18, 0.18), len = span(140, 420), k = seed;
          line(g, x, y, a, len, 0.16, v, span(3, 7), alpha * 0.3); seed = k; line(g, x, y, a, len, 0.16, v, span(0.8, 1.8), alpha);
        }
      };
    }
    function rim(f, c) { return function (g, w, h, i) { f(g, w, h, i); g.save(); g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(13, 13, w - 26, h - 26); g.restore(); edge(g, w, h, 'white', 4, 0.5); }; }
    function flutes(f, d) {
      return function (g, w, h) {
        f(g, w, h);
        g.save();
        for (var x = w / 16; x < w; x += w / 8) { g.globalAlpha = 0.3; g.fillStyle = d; g.fillRect(x - 5, -P, 7, h + 2 * P); g.globalAlpha = 0.5; g.fillStyle = 'white'; g.fillRect(x + 2, -P, 3, h + 2 * P); }
        g.globalAlpha = 0.35; g.fillStyle = d; g.fillRect(-P, 34, w + 2 * P, 5);
        g.restore();
      };
    }
    function marble(out, k, name) {
      var v = css(name + 'Vein'), l = k ? css(name + 'Light') : 'white', pale = !k || k === 'j';
      out[k + 'top'] = rim(veined(css(name), v, l, k ? 5 : 4, pale ? 0.58 : 0.6), css(name + 'Rim'));
      out[k + 'gro'] = veined(css(name + 'Groove'), css(name + 'GrooveVein'), css(name + 'GrooveLight'), 3, k ? 0.5 : 0.4);
      out[k + 'side'] = plain(css(name + 'Side'));
      out[POST[k]] = flutes(veined(css(name + 'Post'), v, l, k ? 4 : 3, k ? 0.5 : 0.45), css(name + 'Flute'));
      return out;
    }

    /* ---------- The materials ---------- */
    function over() { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); }
    var slab = css('trackFloor'), joint = css('trackFloorLine'), d = css('trackStoneDark'), l = css('trackStoneLight');
    var colored = stone(stone(stone({}, 't', 'trackBlue', 3), 'l', 'trackRed', 3), 'j', 'trackJade', 3);
    var sand = over(colored, stone({}, '', 'trackStone', 3), {
      cut: plain(css('trackStoneCut')),
      slab: function (g, w, h) { fill(g, w, h, slab); rough(g, w, h, d, l, 0.8); flags(g, w, h, 150, joint, 4, 0.16); for (var i = 0; i < 9; i++) line(g, span(0, w), span(0, h), span(0, 6), span(50, 160), 0.6, joint, 1.6, 0.6); },
      slabside: function (g, w, h) { fill(g, w, h, slab); rough(g, w, h, d, l, 1); blocks(g, w, h, 96, 32, joint, 3, 0.18); }
    });
    var ruin = stone({}, '', 'trackRuin', 5);
    var turf = {   // grass with stones in it, over earth
      slab: function (g, w, h) {
        var dark = css('trackTurfDark'), light = css('trackTurfLight');
        fill(g, w, h, css('trackTurf')); cloud(g, w, h, dark, 90, 0.8); cloud(g, w, h, light, 50, 0.6); speck(g, w, h, dark, 40, 0.8, 2.4, 0.5); speck(g, w, h, light, 34, 0.8, 2, 0.7);
        for (var i = 0; i < 26; i++) {
          g.save(); g.translate(span(0, w), span(0, h)); g.rotate(span(0, 3)); g.fillStyle = css('trackRock'); g.strokeStyle = css('trackRockLine'); g.lineWidth = 4; g.beginPath();
          var r = span(12, 34); for (var j = 0; j < 7; j++) { var a = j / 7 * 6.28; g.lineTo(Math.cos(a) * r * span(0.8, 1.2), Math.sin(a) * r * span(0.6, 0.9)); }
          g.closePath(); g.stroke(); g.fill(); g.restore();
        }
      },
      slabside: function (g, w, h) {
        var dark = css('trackEarthDark');
        fill(g, w, h, css('trackEarth')); cloud(g, w, h, dark, 40, 0.7); speck(g, w, h, css('trackEarthLight'), 22, 1, 4, 0.7); speck(g, w, h, dark, 30, 0.8, 2.6, 0.6);
        for (var x = -P; x < w + P; x += 7) { g.fillStyle = MOSS[Math.floor(R() * 4)]; g.fillRect(x, -P, 8, P + span(4, 17)); }
      }
    };
    var gilt = marble(marble(marble({}, 't', 'trackMarbleBlue'), 'l', 'trackMarbleRed'), 'j', 'trackMarbleJade');
    var white = over(marble({}, '', 'trackMarble'), { cut: plain(css('trackMarbleCut')) });
    var floor = [css('trackMarbleFloor'), css('trackMarbleFloorVein'), css('trackMarbleFloorLight')];
    var hall = over(gilt, white, { slab: veined(floor[0], floor[1], floor[2], 2.2, 0.45), slabside: veined(floor[0], floor[1], floor[2], 5, 0.4) });
    var MATERIALS = {
      'Sandstone': sand,
      'Overgrown sandstone': over(sand, turf, { top: mossy(sand.top, 4), post: mossy(sand.post, 7, true) }),
      'Mossy ruins': over(colored, ruin, turf, { cut: plain(css('trackRuinCut')), top: mossy(ruin.top, 4), post: mossy(ruin.post, 7, true) }),
      'Marble ruins': over(hall, turf, { top: mossy(white.top, 3), post: mossy(white.post, 7, true) }),
      'Marble on sandstone': over(sand, gilt, { top: white.top, gro: white.gro, side: white.side, cut: white.cut }),
      'Marble': hall
    };

    var made = null;   // { name, map }: the one picture kept
    function picture(name) {
      if (made && made.name === name) return made.map;
      var c = document.createElement('canvas'), x, how = MATERIALS[name];
      c.width = c.height = ATLAS; x = c.getContext('2d'); seed = 7;
      x.fillStyle = 'white'; x.fillRect(0, 0, ATLAS, ATLAS);
      Object.keys(REG).forEach(function (at) {
        if (at === 'white') return;
        var r = REG[at], s = at === 'cut' ? [1, 1] : SIZE[at] || [1, 1], w = s[0] * r[2], h = s[1] * r[2], n = /\d$/.exec(at);
        x.save(); x.beginPath(); x.rect(r[0] - PAD, r[1] - PAD, w + 2 * PAD, h + 2 * PAD); x.clip(); x.translate(r[0], r[1]);
        how[at.replace(/\d$/, '')](x, w, h, n ? +n[0] : 0);
        x.restore();
      });
      if (made) made.map.dispose();
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      made = { name: name, map: t };
      return t;
    }
    return { uvOf: uvOf, picture: picture, names: Object.keys(MATERIALS) };
  }
  M.trackStone = { make: make };
})();
