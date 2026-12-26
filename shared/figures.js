/* Shared figure renderer: window.APPSYCH_FIGURES. A figure is a graph drawn on the page from data
 * (a question's `figure`, or a term visual's in data/term-visuals.js). Images are files: visuals.js
 * shows an item's figure or image, whichever it has, so pages call APPSYCH_VISUALS.mount.
 *
 * APPSYCH_FIGURES.mount(container, figure)
 *   Shows `figure` in `container` (or empties and hides the container when there is none).
 *   Calling it again with the same figure keeps the current drawing, so games can call it on every
 *   re-render. The SVG is drawn at the container's real pixel width, so labels stay readable on
 *   phones, and it redraws when the width changes.
 *   Every figure gets a caption, its alt text, and a "Show data as a table" toggle.
 *   Text sizes follow the container's font size (question-extras.css uses em), so a game can
 *   enlarge a figure with one rule, e.g. .q-figure { font-size: 1.3rem } for projection.
 * APPSYCH_FIGURES.correlation(points)  Pearson r of [[x, y], ...].
 * APPSYCH_FIGURES.stats(curve)         { mean, median, mode } of a distribution's curve (below).
 *
 * Figure data (colors come from theme tokens via question-extras.css):
 *   Common:  type, title, alt (text that describes the graph),
 *            x: { label, min, max, step, decimals?, names? }, y: the same
 *            (bar graphs use x: { label } only, with categories)
 *            names: words in place of some of an axis's numbers, e.g. { "0": "Awake", "1": "REM" };
 *            with names, the axis's other values get no label
 *   scatter: points: [[x, y], ...]
 *   bar:     categories: ["...", ...], series: [{ name, values: [one per category] }, ...],
 *            showValues?: true to print each bar's value above it
 *   line:    series: [{ name, points: [[x, y], ...] }, ...], up to 4, and optionally
 *              smooth: true   a curve through the points (never past them) instead of straight lines
 *              step: true     each value holds until the next point
 *              dots: false    no marker on each point
 *              labels:  [{ x, y, text, place? }]  words at a point; place: "above" (default),
 *                       "below", "left" or "right"
 *              regions: [{ from, to, text }]      named stretches of the x-axis, shaded in turn.
 *                       Where the names don't fit, numbers and a key below take their place.
 *              guides:  [{ y, text, side? }]      dashed level lines; side: "right" (default) or "left"
 *   distribution: curves, a histogram, or both.
 *            curves: up to 3 of { name, mean, sd, skew? } (a normal curve, or a skewed one: skew above
 *              0 has its tail on the right, below 0 on the left, between -1.9 and 1.9) or
 *              { name, peaks: [{ mean, sd, share? }, ...] } (share: each peak's part of the scores).
 *              Each curve covers the same area. y: { label } only: a curve's height has no numbers.
 *            bins: { from, width } with series: [{ name, counts: [one per bin] }, ...], up to 3: a
 *              histogram, with a whole y axis. Bars for whole-number scores start half a number
 *              below (from: 0.5, width: 1). With curves too, the first follows the first series' total.
 *            markers: [{ stat: "mean" | "median" | "mode", text? }] (worked out from the first curve)
 *              or [{ x, text }]: labeled lines from the axis up
 *            bands: true  the 68%, 95% and 99.7% spans of the first curve (a normal one)
 *   Up to 3 series (4 on a line graph). Each series has its own fill pattern (bars) or marker and
 *   dash style (lines), so meaning never depends on color alone.
 */
window.APPSYCH_FIGURES = (function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var MARKERS = ["circle", "square", "triangle", "diamond"];
  var uid = 0;

  function el(name, attrs, parent, text) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function ticks(ax) {
    var out = [];
    for (var i = 0, v = ax.min; v <= ax.max + 1e-9; i++, v = ax.min + i * ax.step) out.push(+v.toFixed(6));
    return out;
  }
  function fmt(v, ax) { return (ax && ax.decimals != null ? Number(v).toFixed(ax.decimals) : String(v)).replace("-", "\u2212"); }
  // A value as the axis writes it: its name if it has one, else (with names) nothing
  function tickText(v, ax) { return ax.names ? (ax.names[v] || "") : fmt(v, ax); }
  function valueText(v, ax) { return ax.names && ax.names[v] || fmt(v, ax); }

  // Words on the drawing, with an outline in the background color so lines behind don't cut them
  function say(parent, x, y, text, anchor, cls) {
    return el("text", { x: x, y: y, "text-anchor": anchor || "middle", "class": cls || "fig-label" }, parent, text);
  }
  function widthOf(svg, text) {
    var t = say(svg, 0, 0, text), w = t.getBBox().width;
    svg.removeChild(t);
    return w;
  }
  // Moves words that would run past the drawing's left or right edge back inside it
  function keepIn(node, W) {
    var b = node.getBBox(), dx = b.x < 2 ? 2 - b.x : b.x + b.width > W - 2 ? W - 2 - b.x - b.width : 0;
    if (dx) node.setAttribute("x", +node.getAttribute("x") + dx);
  }

  // The plot's margins and scales. top: extra room above it for labels.
  function layout(fig, W, H, cats, k, top) {
    var small = W < 420, y = fig.y;
    var left = (small ? 50 : 62) * k;
    if (y.hide) left = (small ? 26 : 34) * k;
    if (y.names) {
      var longest = Object.keys(y.names).reduce(function (n, v) { return Math.max(n, y.names[v].length); }, 0);
      left = Math.min(W * 0.4, Math.max(left, (longest * (small ? 6.4 : 7.2) + (small ? 34 : 42)) * k));
    }
    var m = { l: left, r: (small ? 14 : 16) * k, t: 14 * k + (top || 0), b: (small ? 50 : 56) * k };
    var pw = W - m.l - m.r, ph = H - m.t - m.b, xs;
    if (cats) {
      var band = pw / cats.length;
      xs = function (i) { return m.l + band * (i + 0.5); };
      xs.band = band;
    } else xs = function (v) { return m.l + (v - fig.x.min) / (fig.x.max - fig.x.min) * pw; };
    return { x: xs, y: function (v) { return m.t + ph - (v - y.min) / (y.max - y.min) * ph; },
      m: m, pw: pw, ph: ph, small: small, r: (small ? 4 : 5) * Math.min(k, 1.5) };
  }

  // Gridlines, axes, tick labels and axis titles; returns the layout for the data layer
  function frame(svg, fig, W, H, cats, k, top) {
    var f = layout(fig, W, H, cats, k, top), m = f.m, y = fig.y;
    var g = el("g", { "class": "fig-axes" }, svg);
    if (!y.hide) ticks(y).forEach(function (v) {
      var yy = f.y(v);
      el("line", { x1: m.l, x2: m.l + f.pw, y1: yy, y2: yy, "class": "fig-grid" }, g);
      el("text", { x: m.l - 8 * k, y: yy + 4 * k, "text-anchor": "end", "class": "fig-tick" }, g, tickText(v, y));
    });
    if (cats) cats.forEach(function (c, i) {
      el("text", { x: f.x(i), y: m.t + f.ph + 20 * k, "text-anchor": "middle", "class": "fig-tick" }, g, c);
    });
    else ticks(fig.x).forEach(function (v) {
      keepIn(el("text", { x: f.x(v), y: m.t + f.ph + 20 * k, "text-anchor": "middle", "class": "fig-tick" }, g, tickText(v, fig.x)), W);
    });
    el("line", { x1: m.l, x2: m.l + f.pw, y1: m.t + f.ph, y2: m.t + f.ph, "class": "fig-axis" }, g);
    if (!y.hide) el("line", { x1: m.l, x2: m.l, y1: m.t, y2: m.t + f.ph, "class": "fig-axis" }, g);
    el("text", { x: m.l + f.pw / 2, y: H - 10 * k, "text-anchor": "middle", "class": "fig-axis-title" }, g, fig.x.label);
    if (y.label) el("text", { x: 0, y: 0, "text-anchor": "middle", "class": "fig-axis-title",
      transform: "translate(" + (f.small ? 14 : 18) * k + "," + (m.t + f.ph / 2) + ") rotate(-90)" }, g, y.label);
    return f;
  }

  function marker(parent, shape, cx, cy, r, cls) {
    if (shape === "square") return el("rect", { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, "class": cls }, parent);
    if (shape === "triangle") {
      var h = r * 1.25;
      return el("polygon", { points: [cx, cy - h, cx + h, cy + h * 0.8, cx - h, cy + h * 0.8].join(" "), "class": cls }, parent);
    }
    if (shape === "diamond") {
      var d = r * 1.35;
      return el("polygon", { points: [cx, cy - d, cx + d, cy, cx, cy + d, cx - d, cy].join(" "), "class": cls }, parent);
    }
    return el("circle", { cx: cx, cy: cy, r: r, "class": cls }, parent);
  }

  /* ---------- Curves ---------- */
  // A smooth path through points in x order that stays between neighboring values (monotone cubic)
  function smoothPath(p) {
    var n = p.length, d = [], t = [], i;
    if (n < 3) return "M" + p.map(function (q) { return q.join(","); }).join("L");
    for (i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    t.push(d[0]);
    for (i = 1; i < n - 1; i++) {
      var h0 = p[i][0] - p[i - 1][0], h1 = p[i + 1][0] - p[i][0];
      t.push(d[i - 1] * d[i] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]));
    }
    t.push(d[n - 2]);
    var out = "M" + p[0].join(",");
    for (i = 0; i < n - 1; i++) {
      var h = (p[i + 1][0] - p[i][0]) / 3;
      out += "C" + [p[i][0] + h, p[i][1] + t[i] * h, p[i + 1][0] - h, p[i + 1][1] - t[i + 1] * h, p[i + 1][0], p[i + 1][1]].join(",");
    }
    return out;
  }

  // A distribution's curve as { at(x): its height (total area 1), lo, hi: where it has any }.
  // A skewed curve is a shifted gamma curve, mirrored for a tail on the left.
  function density(c) {
    var parts = (c.peaks || [c]).map(function (q) {
      var share = q.share == null ? 1 : q.share, g = q.skew || 0;
      if (!g) return { share: share, lo: q.mean - 5 * q.sd, hi: q.mean + 5 * q.sd,
        raw: function (x) { var z = (x - q.mean) / q.sd; return Math.exp(-z * z / 2); } };
      var dir = g > 0 ? 1 : -1, a = 4 / (g * g), th = q.sd * Math.abs(g) / 2, start = q.mean - dir * a * th;
      var top = (a - 1) * Math.log(a - 1) - (a - 1), far = start + dir * (a * th + 7 * q.sd);
      return { share: share, lo: Math.min(start, far), hi: Math.max(start, far), raw: function (x) {
        var u = dir * (x - start) / th;
        return u <= 0 ? 0 : Math.exp((a - 1) * Math.log(u) - u - top);
      } };
    });
    var total = parts.reduce(function (n, q) { return n + q.share; }, 0);
    parts.forEach(function (q) {
      var n = 2000, w = (q.hi - q.lo) / n, sum = 0;
      for (var i = 0; i < n; i++) sum += q.raw(q.lo + (i + 0.5) * w);
      q.scale = q.share / total / (sum * w);
    });
    return {
      lo: Math.min.apply(null, parts.map(function (q) { return q.lo; })),
      hi: Math.max.apply(null, parts.map(function (q) { return q.hi; })),
      at: function (x) { return parts.reduce(function (n, q) { return n + q.raw(x) * q.scale; }, 0); }
    };
  }
  function stats(curve) {
    var d = density(curve), n = 4000, w = (d.hi - d.lo) / n, sum = 0, mean = 0, median = null, mode = d.lo, best = -1;
    for (var i = 0; i < n; i++) {
      var x = d.lo + (i + 0.5) * w, h = d.at(x);
      if (h > best) { best = h; mode = x; }
      sum += h * w; mean += x * h * w;
      if (median === null && sum >= 0.5) median = x;
    }
    return { mean: mean, median: median, mode: mode };
  }
  var STAT_NAMES = { mean: "Mean", median: "Median", mode: "Mode" };
  // A distribution's markers as [{ x, text, stat }], left to right
  function markersOf(fig) {
    var st = null;
    return (fig.markers || []).map(function (k) {
      if (k.stat && !st) st = stats(fig.curves[0]);
      return { x: k.stat ? st[k.stat] : k.x, text: k.text || STAT_NAMES[k.stat], stat: k.stat };
    }).sort(function (a, b) { return a.x - b.x; });
  }

  var draw = {
    scatter: function (svg, fig, W, H, id, k) {
      var f = frame(svg, fig, W, H, null, k);
      var g = el("g", { "class": "fig-points" }, svg);
      fig.points.forEach(function (p) { marker(g, "circle", f.x(p[0]), f.y(p[1]), f.r, "fig-dot"); });
    },
    bar: function (svg, fig, W, H, id, k) {
      var f = frame(svg, fig, W, H, fig.categories, k);
      var n = fig.series.length, inner = f.x.band * (n > 1 ? 0.78 : 0.5), bw = inner / n;
      fig.series.forEach(function (s, si) {
        var g = el("g", { "class": "fig-s" + si }, svg);
        s.values.forEach(function (v, ci) {
          var x0 = f.x(ci) - inner / 2 + si * bw, y0 = f.y(v), base = f.m.t + f.ph;
          el("rect", { x: x0 + 2, y: y0, width: Math.max(1, bw - 4), height: Math.max(0, base - y0),
            fill: si ? "url(#fig-pat" + si + "-" + id + ")" : null, "class": "fig-bar" }, g);
          if (fig.showValues) el("text", { x: x0 + bw / 2, y: y0 - 6 * k, "text-anchor": "middle", "class": "fig-val" }, g, fmt(v, fig.y));
        });
      });
    },
    line: function (svg, fig, W, H, id, k, key) {
      var regions = fig.regions || [], lineH = 16 * k, rows = 0, names = [];
      if (regions.length) {
        var guess = layout(fig, W, H, null, k);
        names = regions.map(function (r) { return fitWords(svg, r.text, Math.abs(guess.x(r.to) - guess.x(r.from)) - 6); });
        if (names.some(function (n) { return !n; })) {
          names = regions.map(function (r, i) { return [String(i + 1)]; });
          showKey(key, regions);
        }
        rows = Math.max.apply(null, names.map(function (n) { return n.length; }));
      }
      var f = frame(svg, fig, W, H, null, k, rows * lineH), m = f.m, back = svg.firstChild;
      if (regions.length) {
        var shade = el("g", { "class": "fig-regions" });
        svg.insertBefore(shade, back);
        regions.forEach(function (r, i) {
          var x0 = f.x(r.from), x1 = f.x(r.to);
          el("rect", { x: x0, y: m.t, width: x1 - x0, height: f.ph, "class": "fig-region" + (i % 2 ? " alt" : "") }, shade);
          names[i].forEach(function (line, j) {
            say(svg, (x0 + x1) / 2, m.t - 6 * k - (names[i].length - 1 - j) * lineH, line);
          });
        });
      }
      (fig.guides || []).forEach(function (d) {
        el("line", { x1: m.l, x2: m.l + f.pw, y1: f.y(d.y), y2: f.y(d.y), "class": "fig-guide" }, svg);
      });
      fig.series.forEach(function (s, si) {
        var g = el("g", { "class": "fig-s" + si }, svg);
        var pts = s.points.map(function (p) { return [f.x(p[0]), f.y(p[1])]; });
        if (fig.step) pts = pts.reduce(function (out, p, i) {
          if (i) out.push([p[0], pts[i - 1][1]]);
          out.push(p);
          return out;
        }, []);
        el("path", { d: fig.smooth && !fig.step ? smoothPath(pts) : "M" + pts.map(function (p) { return p.join(","); }).join("L"),
          "class": "fig-line" }, g);
        if (fig.dots !== false) s.points.forEach(function (p) { marker(g, MARKERS[si], f.x(p[0]), f.y(p[1]), f.r, "fig-mark"); });
      });
      (fig.guides || []).forEach(function (d) {
        var left = d.side === "left";
        say(svg, left ? m.l + 6 * k : m.l + f.pw - 4 * k, f.y(d.y) - 6 * k, d.text, left ? "start" : "end");
      });
      (fig.labels || []).forEach(function (l) {
        var x = f.x(l.x), y = f.y(l.y), gap = f.r + 6 * k, at = l.place || "above";
        keepIn(at === "left" ? say(svg, x - gap, y + 4 * k, l.text, "end") : at === "right" ? say(svg, x + gap, y + 4 * k, l.text, "start") :
          say(svg, x, at === "below" ? y + gap + 10 * k : y - gap, l.text), W);
      });
    },
    distribution: function (svg, fig, W, H, id, k) {
      var curves = fig.curves || [], bars = fig.bins ? fig.series : [], n = bars.length;
      var shapes = curves.map(density), x = fig.x, i;
      var by = n ? bars[0].counts.reduce(function (a, b) { return a + b; }, 0) * fig.bins.width : 1;
      var top = 0, steps = 240;
      shapes.forEach(function (d) { for (i = 0; i <= steps; i++) top = Math.max(top, d.at(x.min + (x.max - x.min) * i / steps)); });
      var view = n ? fig : { x: x, y: { label: (fig.y || {}).label, min: 0, max: top * 1.06, hide: true } };

      // Marker labels: side by side above the plot; where they'd meet, the outer two turn outward and
      // those between them move up
      var marks = markersOf(fig), rowH = 17 * k, guess = layout(view, W, H, null, k), rows = 0;
      marks.forEach(function (q) { q.w = widthOf(svg, q.text); q.px = guess.x(q.x); q.row = 0; q.anchor = "middle"; });
      var meet = marks.some(function (q, j) { return j && q.px - marks[j - 1].px < (q.w + marks[j - 1].w) / 2 + 8 * k; });
      if (meet) marks.forEach(function (q, j) {
        if (!j) q.anchor = "end"; else if (j === marks.length - 1) q.anchor = "start"; else q.row = j;
      });
      marks.forEach(function (q) { rows = Math.max(rows, q.row + 1); });

      var f = frame(svg, view, W, H, null, k, rows * rowH), base = f.m.t + f.ph;
      bars.forEach(function (s, si) {
        var g = el("g", { "class": "fig-s" + si }, svg);
        s.counts.forEach(function (v, bi) {
          var a = f.x(fig.bins.from + bi * fig.bins.width), wide = f.x(fig.bins.from + (bi + 1) * fig.bins.width) - a;
          var one = (wide - (n > 1 ? 4 : 1)) / n, y0 = f.y(v);
          if (v) el("rect", { x: a + (n > 1 ? 2 : 0.5) + si * one, y: y0, width: Math.max(1, one), height: base - y0,
            fill: si ? "url(#fig-pat" + si + "-" + id + ")" : null, "class": "fig-bar" }, g);
        });
      });
      shapes.forEach(function (d, ci) {
        var g = el("g", { "class": "fig-s" + (ci + n) }, svg), pts = [];
        for (i = 0; i <= steps; i++) {
          var v = x.min + (x.max - x.min) * i / steps;
          pts.push(f.x(v) + "," + f.y(d.at(v) * by));
        }
        if (!n) el("path", { d: "M" + f.x(x.min) + "," + base + "L" + pts.join("L") + "L" + f.x(x.max) + "," + base + "Z", "class": "fig-area" }, g);
        el("path", { d: "M" + pts.join("L"), "class": "fig-line" }, g);
      });
      var words = [];
      if (fig.bands) {
        var c = curves[0], peak = shapes[0].at(c.mean) * by;
        [[1, "68%", 0.5], [2, "95%", 0.27], [3, "99.7%", 0.09]].forEach(function (b) {
          var x0 = f.x(c.mean - b[0] * c.sd), x1 = f.x(c.mean + b[0] * c.sd), y0 = f.y(peak * b[2]);
          [x0, x1].forEach(function (px) { el("line", { x1: px, x2: px, y1: base, y2: y0, "class": "fig-guide" }, svg); });
          el("line", { x1: x0, x2: x1, y1: y0, y2: y0, "class": "fig-span" }, svg);
          words.push([(x0 + x1) / 2, y0 + 4 * k, b[1]]);
        });
      }
      marks.forEach(function (q) {
        el("line", { x1: q.px, x2: q.px, y1: base, y2: f.m.t - q.row * rowH - 3 * k, "class": "fig-marker" + (q.stat ? " " + q.stat : "") }, svg);
      });
      marks.forEach(function (q) {
        var side = q.anchor === "end" ? 4 * k : q.anchor === "start" ? -4 * k : 0;
        keepIn(say(svg, q.px + side, f.m.t - q.row * rowH - 6 * k, q.text, q.anchor), W);
      });
      words.forEach(function (w) {
        var t = say(svg, w[0], w[1], w[2]), b = t.getBBox();
        svg.insertBefore(el("rect", { x: b.x - 3, y: b.y, width: b.width + 6, height: b.height, "class": "fig-label-bg" }), t);
      });
    }
  };

  // Words on one line or two that fit in `room` pixels, or null when they can't
  function fitWords(svg, text, room) {
    if (widthOf(svg, text) <= room) return [text];
    var parts = text.split(" "), best = null, bestW = Infinity;
    for (var i = 1; i < parts.length; i++) {
      var two = [parts.slice(0, i).join(" "), parts.slice(i).join(" ")];
      var w = Math.max(widthOf(svg, two[0]), widthOf(svg, two[1]));
      if (w < bestW) { bestW = w; best = two; }
    }
    return bestW <= room ? best : null;
  }
  // The key below the drawing when regions are numbered
  function showKey(key, regions) {
    regions.forEach(function (r) {
      var li = document.createElement("li");
      li.textContent = r.text;
      key.appendChild(li);
    });
    key.hidden = false;
  }

  function legend(fig, id) {
    var bars = fig.type === "bar" || fig.bins ? (fig.series || []).length : 0;
    var all = (fig.series || []).concat(fig.type === "distribution" ? fig.curves || [] : []);
    if (all.length < 2) return null;
    var ul = document.createElement("ul");
    ul.className = "fig-legend";
    all.forEach(function (s, i) {
      var li = document.createElement("li");
      var svg = el("svg", { viewBox: "0 0 30 16", width: 30, height: 16, "aria-hidden": "true", focusable: "false" }, li);
      var g = el("g", { "class": "fig-s" + i }, svg);
      if (i < bars) {
        var key = "lg" + id + "-" + i;
        if (i) patterns(svg, key);
        el("rect", { x: 3, y: 1, width: 24, height: 14, fill: i ? "url(#fig-pat" + i + "-" + key + ")" : null, "class": "fig-bar" }, g);
      } else {
        el("line", { x1: 1, x2: 29, y1: 8, y2: 8, "class": "fig-line" }, g);
        if (fig.type === "line" && fig.dots !== false) marker(g, MARKERS[i], 15, 8, 4, "fig-mark");
      }
      li.appendChild(document.createTextNode(s.name));
      ul.appendChild(li);
    });
    return ul;
  }

  // Hatch patterns for bar series 2 and 3 (series 1 is a solid fill)
  function patterns(svg, id) {
    var defs = el("defs", {}, svg);
    [[1, 45], [2, -45]].forEach(function (a) {
      var p = el("pattern", { id: "fig-pat" + a[0] + "-" + id, width: 7, height: 7, patternUnits: "userSpaceOnUse",
        patternTransform: "rotate(" + a[1] + ")" }, defs);
      el("rect", { width: 7, height: 7, "class": "fig-pat-bg fig-pat-bg" + a[0] }, p);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 7, "class": "fig-pat-line" }, p);
    });
  }

  function table(fig) {
    var t = document.createElement("table"), head, rows;
    if (fig.type === "scatter") {
      head = [fig.x.label, fig.y.label];
      rows = fig.points.map(function (p) { return [fmt(p[0], fig.x), fmt(p[1], fig.y)]; });
    } else if (fig.type === "bar") {
      head = [fig.x.label].concat(fig.series.map(function (s) { return s.name; }));
      rows = fig.categories.map(function (c, i) {
        return [c].concat(fig.series.map(function (s) { return fmt(s.values[i], fig.y); }));
      });
    } else if (fig.type === "distribution") {
      var marks = markersOf(fig), num = function (v) { return fmt(+v.toFixed(fig.x.decimals != null ? fig.x.decimals : 1)); };
      if (fig.bins) {
        head = [fig.x.label].concat(fig.series.map(function (s) { return s.name || fig.y.label; }));
        rows = fig.series[0].counts.map(function (c, i) {
          var a = fig.bins.from + i * fig.bins.width, b = a + fig.bins.width, whole = fig.bins.width === 1 && a % 1 !== 0;
          return [whole ? fmt(a + 0.5) : fmt(a) + " to " + fmt(b)].concat(fig.series.map(function (s) { return fmt(s.counts[i]); }));
        });
      } else {
        var shapes = fig.curves.map(density), at = ticks(fig.x), top = 0;
        shapes.forEach(function (d) { for (var i = 0; i <= 240; i++) top = Math.max(top, d.at(fig.x.min + (fig.x.max - fig.x.min) * i / 240)); });
        head = [fig.x.label].concat(fig.curves.map(function (c) {
          return (fig.curves.length > 1 && c.name ? c.name + ": height" : "Height") + " (tallest = 100)";
        }));
        rows = at.map(function (v) {
          return [valueText(v, fig.x)].concat(shapes.map(function (d) { return fmt(Math.round(d.at(v) / top * 100)); }));
        });
      }
      marks.forEach(function (q) { rows.push([q.text + (q.stat || q.text !== fmt(q.x) ? " (line at " + num(q.x) + ")" : " (line)")]); });
    } else {
      var xsSeen = [];
      fig.series.forEach(function (s) { s.points.forEach(function (p) { if (xsSeen.indexOf(p[0]) < 0) xsSeen.push(p[0]); }); });
      xsSeen.sort(function (a, b) { return a - b; });
      head = [fig.x.label].concat(fig.series.map(function (s) { return s.name || fig.y.label; }));
      rows = xsSeen.map(function (xv) {
        return [valueText(xv, fig.x)].concat(fig.series.map(function (s) {
          var hit = s.points.filter(function (p) { return p[0] === xv; })[0];
          return hit ? valueText(hit[1], fig.y) : "–";
        }));
      });
    }
    var tr = t.createTHead().insertRow();
    head.forEach(function (h) { var th = document.createElement("th"); th.scope = "col"; th.textContent = h; tr.appendChild(th); });
    var body = t.createTBody();
    rows.forEach(function (r) {
      var row = body.insertRow();
      r.forEach(function (v) { row.insertCell().textContent = v; });
      if (r.length === 1 && head.length > 1) row.cells[0].colSpan = head.length;
    });
    return t;
  }

  function build(fig) {
    var id = ++uid;
    var wrap = document.createElement("figure");
    wrap.className = "fig";
    if (fig.title) {
      var cap = document.createElement("figcaption");
      cap.textContent = fig.title;
      wrap.appendChild(cap);
    }
    var box = document.createElement("div");
    box.className = "fig-box";
    wrap.appendChild(box);
    var key = document.createElement("ol");
    key.className = "fig-key";
    key.hidden = true;
    wrap.appendChild(key);
    var lg = legend(fig, id);
    if (lg) wrap.appendChild(lg);
    var det = document.createElement("details");
    det.className = "fig-data";
    var sum = document.createElement("summary");
    sum.textContent = "Show data as a table";
    det.appendChild(sum);
    det.appendChild(table(fig));
    wrap.appendChild(det);

    var lastW = 0;
    function paint(again) {
      var W = Math.round(box.clientWidth);
      if (!W || (W === lastW && again !== true)) return;
      lastW = W;
      var k = Math.min(2, Math.max(.85, (parseFloat(getComputedStyle(box).fontSize) || 16) / 16));
      var H = Math.round(Math.max(230 * k, Math.min(360 * k, W * 0.6)));
      box.textContent = "";
      key.textContent = "";
      key.hidden = true;
      var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img", "aria-label": fig.alt || fig.title || "Graph" }, box);
      patterns(svg, id);
      draw[fig.type](svg, fig, W, H, id, k, key);
    }
    // Words are measured to place them, so a figure drawn before the page's font has loaded is drawn again
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(function () { paint(true); });
    return { node: wrap, paint: paint, box: box };
  }

  function mount(container, figure) {
    if (!container) return;
    if (container.__figData === figure && figure) { if (container.__fig) container.__fig.paint(); return; }
    if (container.__obs) { container.__obs.disconnect(); container.__obs = null; }
    container.__figData = figure || null;
    container.__fig = null;
    container.textContent = "";
    if (!figure || !draw[figure.type]) { container.hidden = true; return; }
    container.hidden = false;
    var f = build(figure);
    container.__fig = f;
    container.appendChild(f.node);
    f.paint();
    if (window.ResizeObserver) {
      container.__obs = new ResizeObserver(function () { f.paint(); });
      container.__obs.observe(f.box);
    } else {
      window.addEventListener("resize", function () { f.paint(); });
    }
  }

  function correlation(points) {
    var n = points.length, mx = 0, my = 0, sxy = 0, sxx = 0, syy = 0;
    points.forEach(function (p) { mx += p[0] / n; my += p[1] / n; });
    points.forEach(function (p) {
      sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); syy += (p[1] - my) * (p[1] - my);
    });
    return sxy / Math.sqrt(sxx * syy);
  }

  return { mount: mount, correlation: correlation, stats: stats };
})();
