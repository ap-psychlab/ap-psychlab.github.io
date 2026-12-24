/* Normal Distributions — charts: SVG markup for the stage, drawn at real pixel size so labels stay
 * readable on phones. Each function takes one options object and returns { html, H, … }; the
 * caller sets the <svg>'s viewBox and innerHTML. Art colors are the --art-* variables in
 * style.css and the active palette (board.js: APPSYCH_ND.ramp). Sets APPSYCH_ND.charts.
 *
 *   hist(o)    a histogram. Under a board its bins line up with the board's (x0, binW); alone it
 *              can have a y-axis (yAxis). Options below, at the function.
 *   normal(o)  a normal curve: the 68–95–99.7 bands, the share in each part, shaded areas (for a
 *              percentile rank), marks, and grains (dots that fall in under the curve).
 *   dots(o)    one or more rows of stacked dots on a shared number line, with the looks for a
 *              mean (a dashed line), a range (a bracket) and a standard deviation (a whisker).
 *   line(o)    scores over time (regression toward the mean).
 *
 * Every animated value is a number in the options (an opacity or a progress from 0 to 1), so the
 * stage (lesson.js) animates a chart by tweening numbers and drawing it again. Things move between
 * states rather than appear: bars grow, curves and boxes draw in, lines draw up, labels fade.
 *
 * Text sizes (real pixels): what a student reads is FS (15); the small print of an axis (tick
 * numbers, bin numbers) is FS_S (13). Below 12 only where a label wouldn't fit otherwise. A layout
 * that makes room for text (the rows under a histogram, a curve's brackets) is sized for these.
 */
(function () {
  'use strict';
  const ND = window.APPSYCH_ND = window.APPSYCH_ND || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pdf = (x, mu, sd) => Math.exp(-((x - mu) * (x - mu)) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const TXT = 'var(--art-text)', MUTED = 'var(--art-muted)', LINE = 'var(--art-line)', BG = 'var(--board-bg)';
  const FS = 15, FS_S = 13;
  // The counts under a histogram: FS where the longest fits its bin with room to spare, else 13px
  // (a phone), and at 13px counts that still don't fit alternate between two lines
  function countFit(binW, digits) { const big = digits * 8.6 + 4 <= binW, cw = big ? 8.6 : 7.4; return { fs: big ? FS : 13, cw: cw, stagger: digits * cw > binW - 3 }; }
  function text(x, y, s, o) {
    o = o || {};
    return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || FS) + '"' +
      (o.bold ? ' font-weight="700"' : '') + ' fill="' + (o.fill || TXT) + '"' + (o.alpha != null ? ' opacity="' + f1x(o.alpha) + '"' : '') +
      (o.rot ? ' transform="rotate(' + o.rot + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + ' style="font-variant-numeric:tabular-nums">' + esc(s) + '</text>';
  }
  const f1x = v => (Math.round(v * 100) / 100).toString();
  // A label on a dark plate, so it reads on top of bars and curves
  function plate(x, y, s, o) {
    o = o || {};
    const size = o.size || FS, w = String(s).length * size * 0.58 + 10, a = o.anchor || 'middle';
    const rx = a === 'middle' ? x - w / 2 : a === 'end' ? x - w + 4 : x - 4;
    return '<g' + (o.alpha != null ? ' opacity="' + f1x(o.alpha) + '"' : '') + '><rect x="' + f1(rx) + '" y="' + f1(y - size) + '" width="' + f1(w) + '" height="' + (size + 5) + '" rx="4" fill="' + BG + '" opacity=".85"/>' +
      text(x, y, s, { anchor: a, size: size, bold: o.bold !== false, fill: o.fill }) + '</g>';
  }
  function glow(id, sd) {
    return '<filter id="' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + sd + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  // A rounded box that draws itself: p from 0 (nothing) to 1 (closed), starting at its top left
  function box(x, y, w, h, p, filt) {
    if (!(p > 0)) return '';
    const r = Math.min(6, w / 2, h / 2), a = 'a' + f1(r) + ' ' + f1(r) + ' 0 0 1 ';
    return '<path d="M' + f1(x + r) + ' ' + f1(y) + 'h' + f1(w - 2 * r) + a + f1(r) + ' ' + f1(r) + 'v' + f1(h - 2 * r) + a + f1(-r) + ' ' + f1(r) + 'h' + f1(2 * r - w) + a + f1(-r) + ' ' + f1(-r) + 'v' + f1(2 * r - h) + a + f1(r) + ' ' + f1(-r) + 'z" pathLength="1" fill="none" stroke="var(--latest)" stroke-width="2" stroke-linecap="round"' +
      (p < 1 ? ' stroke-dasharray="1" stroke-dashoffset="' + (1 - p).toFixed(3) + '"' : '') + (filt ? ' filter="url(#' + filt + ')"' : '') + '/>';
  }
  function compact(v) { return v >= 10000 ? Math.round(v / 1000) + 'k' : v >= 1000 ? (v / 1000).toFixed(1).replace('.0', '') + 'k' : String(v); }
  function niceStep(max, want) {
    const raw = max / want, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  /* ---------- Histogram ----------
     o: id (unique, for filter ids), W, x0, binW, bins, total, colorMax, top (room above the plot),
        plotH, counts (count under each bar; default true), percent (bar height = share of all
        beads, so samples of different sizes compare; the curve then stays put), binNames, title,
        vals, scale (what each bar is drawn at, and the top of the scale, where they aren't simply
        the counts and the tallest: board.js, whose bars follow their counts smoothly),
        dim (bar opacity), grow (0–1: how far the bars have grown; they grow from zero, or from
        `from`, each bar's starting share of the plot height, so one shape can move into another),
        fade (opacity of everything drawn on or under the bars but the axis: counts, curve, lines,
        tags, band, sketch; with grow it takes a picture off the stage),
        curve { mu, sd, dash, p (how much is drawn, 0–1), alpha }, fold (0–1: the curve's left
        half turning over onto its right half; foldA its opacity),
        lines [{ name, v, dash, alpha }] (a line draws up from the axis as its alpha rises),
        band { lo, hi, alpha, text } (bins lo–hi lit), sketch [share of the plot height or null],
        tags [{ k, text, alpha }], yAxis { title, alpha }, sketchA (opacity of the sketch),
        zones [{ lo, hi, t, text, alpha }] (areas of the graph lit and named, e.g. "Common";
        t = where its color sits on the palette; bars outside the lit zones dim),
        boxX (0–1: a box drawn around the bin numbers and their title), boxBar { k, p, text }
        (a box drawn around bar k, its count on a plate and a guide across to the y-axis),
        hits (a transparent rect per bin, for the Sandbox's tip)
     Bars touch (a histogram's numbers are in order); neon tubes: a faint fill, a bright outline. */
  // The room a histogram takes under its plot (lesson.js sizes the stage with it)
  function histFoot(binW, digits, counts) { return (counts === false ? 20 : 42 + (countFit(binW, digits).stagger ? 17 : 0)) + 24 + 8; }
  function hist(o) {
    const W = o.W, binW = o.binW, x0 = o.x0 || 0, bins = o.bins, nb = bins.length, id = o.id || 'h';
    const total = o.total != null ? o.total : bins.reduce((a, b) => a + b, 0);
    const top = o.top || 0, plotH = o.plotH || Math.round(clamp(W * 0.24, 110, 190)), base = top + plotH, usable = plotH - 8;
    const showCounts = o.counts !== false;
    const fit = countFit(binW, String(Math.max.apply(null, bins)).length), stagger = showCounts && fit.stagger, extra = stagger ? 17 : 0;
    const rowCount = base + 20, rowBin = base + (showCounts ? 42 + extra : 20), rowTitle = rowBin + 24, H = rowTitle + 8;
    const binX = k => x0 + (k + 0.5) * binW, right = x0 + nb * binW;
    const cv = o.curve, peak = cv ? pdf(cv.mu, cv.mu, cv.sd) : 0, maxC = Math.max.apply(null, bins);
    let yMax = o.percent ? Math.max(0.0001, total ? maxC / total : 0, peak) : Math.max(1, maxC, cv ? total * peak : 0);
    if (o.yMax) yMax = Math.max(yMax, o.yMax);
    if (o.scale) yMax = o.scale;
    const val = c => o.percent ? (total ? c / total : 0) : c;
    const cy = u => base - (o.percent ? 1 : total) * pdf(u, cv.mu, cv.sd) / yMax * usable;
    const grow = o.grow != null ? clamp(o.grow, 0, 1) : 1, fade = o.fade != null ? clamp(o.fade, 0, 1) : 1;
    const fullH = function (k) { const v = o.vals ? o.vals[k] : val(bins[k]); return bins[k] || v > 0 ? Math.max(o.vals ? 0 : 1.5, v / yMax * usable) : 0; };
    const barH = function (k) { const st = o.from ? (o.from[k] || 0) * usable : 0; return st + (fullH(k) - st) * grow; };
    const faded = s => fade < 1 ? '<g opacity="' + f1x(fade) + '">' + s + '</g>' : s;
    let out = '<defs>' + glow(id + 'g', 6) + glow(id + 'c', 3);
    if (cv && cv.p != null && cv.p < 1) out += '<clipPath id="' + id + 'cp"><rect x="0" y="-20" width="' + f1(x0 + (right - x0) * cv.p) + '" height="' + (H + 40) + '"/></clipPath>';
    out += '</defs>';

    if (o.yAxis) {
      if (o.yAxis.alpha != null) out += '<g opacity="' + f1x(o.yAxis.alpha) + '">';
      const step = niceStep(yMax, 4);
      for (let v = 0; v <= yMax + 1e-9; v += step) {
        const y = base - v / yMax * usable;
        out += '<line x1="' + x0 + '" x2="' + f1(right) + '" y1="' + f1(y) + '" y2="' + f1(y) + '" stroke="' + LINE + '" stroke-width="1"/>' +
          text(x0 - 7, y + 4.5, o.percent ? Math.round(v * 100) + '%' : compact(v), { anchor: 'end', size: FS_S, fill: MUTED });
      }
      out += text(15, top + plotH / 2, o.yAxis.title, { rot: -90, fill: MUTED });
      if (o.yAxis.alpha != null) out += '</g>';
    }
    const zones = (o.zones || []).filter(z => z.alpha > 0), zMax = zones.reduce((a, z) => Math.max(a, z.alpha), 0);
    let under = '';
    zones.forEach(function (z) {
      under += '<rect x="' + f1(x0 + z.lo * binW + 1) + '" y="' + (top - 4) + '" width="' + f1((z.hi - z.lo + 1) * binW - 2) + '" height="' + (plotH + 4) + '" rx="6" fill="' + ND.ramp(z.t, 0.17) + '" stroke="' + ND.ramp(z.t, 0.75) + '" stroke-width="1.5" opacity="' + f1x(z.alpha) + '"/>';
    });
    if (o.band && o.band.alpha > 0) {
      const b = o.band, bx = x0 + b.lo * binW, bw = (b.hi - b.lo + 1) * binW;
      under += '<rect x="' + f1(bx) + '" y="' + (top - 4) + '" width="' + f1(bw) + '" height="' + (plotH + 4) + '" fill="' + ND.ramp(1, 0.16) + '" stroke="' + ND.ramp(1, 0.8) + '" stroke-width="1.5" stroke-dasharray="5 4" opacity="' + f1x(b.alpha) + '"/>';
      if (b.text) under += plate(bx + bw / 2, top + 14, b.text, { alpha: b.alpha });
    }
    out += faded(under);
    const dim = o.dim != null ? o.dim : 1;
    let bars = '';
    bins.forEach(function (c, k) {
      const h = barH(k);
      if (h < 0.75) return;
      const x = x0 + k * binW + 0.75, w = binW - 1.5, y = base - h, r = Math.min(4, w / 2, h);
      const col = ND.rampRGB(ND.logT(c || 1, o.colorMax || Math.max(1, total)));
      let lit = !o.band || o.band.alpha <= 0 || (k >= o.band.lo && k <= o.band.hi) ? 1 : 1 - 0.65 * o.band.alpha;
      if (zMax) lit *= 1 - 0.6 * (zMax - zones.reduce((a, z) => k >= z.lo && k <= z.hi ? Math.max(a, z.alpha) : a, 0));
      bars += '<path d="M' + f1(x) + ' ' + base + 'V' + f1(y + r) + 'Q' + f1(x) + ' ' + f1(y) + ' ' + f1(x + r) + ' ' + f1(y) + 'H' + f1(x + w - r) + 'Q' + f1(x + w) + ' ' + f1(y) + ' ' + f1(x + w) + ' ' + f1(y + r) + 'V' + base + '" fill="rgba(' + col + ',.22)" stroke="rgb(' + col + ')" stroke-width="1.75" opacity="' + f1x(lit) + '"/>';
    });
    out += '<g filter="url(#' + id + 'g)" opacity="' + f1x(dim) + '">' + bars + '</g>';
    out += '<line x1="' + f1(x0) + '" x2="' + f1(right) + '" y1="' + base + '" y2="' + base + '" stroke="' + LINE + '" stroke-width="2"/>';
    let over = '';
    if (o.sketch && o.sketchA !== 0) o.sketch.forEach(function (s, k) {
      if (s == null) return;
      const h = Math.max(2, s * usable);
      over += '<rect x="' + f1(x0 + k * binW + 3) + '" y="' + f1(base - h) + '" width="' + f1(binW - 6) + '" height="' + f1(h) + '" rx="3" fill="var(--art-veil-soft)" stroke="var(--latest)" stroke-width="1.75" stroke-dasharray="5 4"' + (o.sketchA != null ? ' opacity="' + f1x(o.sketchA) + '"' : '') + '/>';
    });
    if (cv) {
      let d = '';
      for (let x = x0; x <= right + 0.01; x += 3) d += (d ? 'L' : 'M') + f1(x) + ' ' + f1(cy((x - x0) / binW - 0.5));
      if (o.fold > 0 && o.foldA !== 0) {
        // The left half, hinged at the mean
        const cx = binX(cv.mu);
        let fd = 'M' + f1(x0) + ' ' + base;
        for (let x = x0; x <= cx; x += 3) fd += 'L' + f1(x) + ' ' + f1(cy((x - x0) / binW - 0.5));
        fd += 'L' + f1(cx) + ' ' + f1(cy(cv.mu)) + 'V' + base + 'Z';
        const s = 1 - 2 * clamp(o.fold, 0, 1);
        over += '<g opacity="' + f1x(o.foldA != null ? o.foldA : 1) + '"><path d="' + fd + '" fill="' + ND.ramp(0.15, 0.3) + '" stroke="' + ND.ramp(0.15) + '" stroke-width="2" transform="translate(' + f1(cx) + ' 0) scale(' + f1x(s) + ' 1) translate(' + f1(-cx) + ' 0)"/>' +
          '<line x1="' + f1(cx) + '" x2="' + f1(cx) + '" y1="' + (top - 6) + '" y2="' + base + '" stroke="' + TXT + '" stroke-width="1.5" stroke-dasharray="3 4"/></g>';
      }
      if (cv.p == null || cv.p > 0) over += '<path d="' + d + '" fill="none" stroke="var(--curve' + (cv.dash ? '' : '-solid') + ')" stroke-width="' + (cv.dash ? 2.5 : 3) + '"' + (cv.dash ? ' stroke-dasharray="7 5"' : ' filter="url(#' + id + 'c)"') +
        ' stroke-linejoin="round" stroke-linecap="round"' + (cv.alpha != null ? ' opacity="' + f1x(cv.alpha) + '"' : '') + (cv.p != null && cv.p < 1 ? ' clip-path="url(#' + id + 'cp)"' : '') + '/>';
    }
    // Mean, median and mode lines (told apart by line style and a label, not color). A line draws
    // up from the axis as its alpha rises, and its label fades in with it.
    if (o.lines) o.lines.forEach(function (ln, i) {
      const a = ln.alpha != null ? ln.alpha : 1;
      if (a <= 0) return;
      const x = binX(ln.v), ty = top + 15 + Math.min(i, 2) * 20, rt = x > W - 110;
      over += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + f1(base - (base - ty - 4) * a) + '" y2="' + base + '" stroke="' + TXT + '" stroke-width="2"' + (ln.dash ? ' stroke-dasharray="' + ln.dash + '"' : '') + ' stroke-linecap="round"/>' +
        plate(rt ? x - 6 : x + 6, ty, ln.name + ' ' + (Number.isInteger(ln.v) ? ln.v : ln.v.toFixed(2)), { anchor: rt ? 'end' : 'start', size: FS_S, alpha: a });
    });
    if (o.tags) o.tags.forEach(function (t) {
      if (t.alpha != null && t.alpha <= 0) return;
      const y = base - Math.max(1.5, barH(t.k)) - 8;
      over += plate(clamp(binX(t.k), 34, W - 34), Math.max(top + 13, y), t.text, { alpha: t.alpha, size: 14 });
    });
    zones.forEach(function (z) { over += plate(x0 + (z.lo + z.hi + 1) / 2 * binW, top + 16, z.text, { alpha: z.alpha }); });
    if (o.boxBar && o.boxBar.p > 0) {
      const b = o.boxBar, h = barH(b.k), bx = x0 + b.k * binW, y = base - h;
      over += '<line x1="' + f1(x0) + '" x2="' + f1(bx - 4) + '" y1="' + f1(y) + '" y2="' + f1(y) + '" stroke="var(--latest)" stroke-width="1.5" stroke-dasharray="3 4" opacity="' + f1x(b.p) + '"/>' +
        box(bx - 4, y - 6, binW + 8, h + 10, b.p, id + 'c') + (b.text ? plate(binX(b.k), y - 14, b.text, { alpha: b.p }) : '');
    }
    out += faded(over);
    // Counts under each bar, bin numbers (or names) under those
    const lit = o.boxX > 0.5;
    bins.forEach(function (c, k) {
      const x = binX(k), room = stagger ? binW * 2 - 4 : binW - 3;
      if (showCounts) {
        let label = String(c), fs = fit.fs;
        if (label.length * fit.cw > room) label = compact(c);
        if (label.length * fit.cw > room) fs = 11;
        out += text(x, rowCount + (stagger && k % 2 ? 17 : 0), label, { size: fs, bold: true, alpha: fade < 1 ? fade : null });
      }
      out += text(x, rowBin, o.binNames ? o.binNames[k] : k, { size: o.binNames ? 14 : FS_S, fill: lit ? TXT : MUTED, bold: lit });
      if (o.hits) out += '<rect class="hit" data-k="' + k + '" x="' + f1(x0 + k * binW) + '" y="0" width="' + f1(binW) + '" height="' + (rowBin + 4) + '" fill="transparent"/>';
    });
    if (o.boxX > 0) out += box(x0 - 3, rowBin - 16, right - x0 + 6, rowTitle - rowBin + 24, o.boxX, id + 'c');
    if (o.title) out += text((x0 + right) / 2, rowTitle, o.title, { fill: lit ? TXT : MUTED, bold: lit });
    return { html: out, H: H, top: top, plotH: plotH, usable: usable, base: base, yMax: yMax };
  }

  /* ---------- Normal curve ----------
     o: id, W, H, mu, sd, lo, hi (default mu ± 3.6 sd), top, title, xTitle,
        ticks [{ v, label, sub }], p (how much of the curve is drawn), fill (area opacity),
        bands [a1, a2, a3] (opacity of the parts within 1, 2 and 3 sd), parts [a1, a2, a3]
        (opacity of the share labels: 34%, 13.5%, 2.35%), brackets [a1, a2, a3] (the 68%, 95% and
        99.7% spans under the axis; pass the array to keep their room even while hidden; brRows =
        how many rows of room, default 3),
        shade { from, to, alpha, text } (a lit area with a label), marks [{ v, label, alpha }],
        grains { n, p, alpha } (dots that fall in under the curve), chips [{ text, alpha }],
        geo { t, xa, xb, base, peak } (where the curve starts from: its two ends, its baseline and
        its peak's height in px; t from 0 (there) to 1 (its own place)), plain (0–1: how much of
        the curve is still the white one drawn over a histogram: with geo, 3-5's curve comes out
        of the beads' own; the palette's colors and fill take over as it goes), xAlpha (xTitle's) */
  const BAND_T = [1, 0.5, 0.12];           // where each band's color sits on the palette
  const PART = ['34%', '13.5%', '2.35%'];
  let grainCache = null;
  function grainSet(n) {
    if (grainCache && grainCache.length === n) return grainCache;
    const r = ND.mulberry32(7), g = [];
    for (let i = 0; i < n; i++) {
      // A stratified draw from the normal curve (Box–Muller on evenly spread u), so the shape is steady
      const u = (i + 0.5) / n, v = r(), z = Math.sqrt(-2 * Math.log(1 - u * 0.9999)) * Math.cos(6.2832 * v);
      g.push({ z: clamp(z, -3.4, 3.4), h: r(), delay: r() });
    }
    grainCache = g;
    return g;
  }
  function normal(o) {
    const W = o.W, H = o.H, mu = o.mu, sd = o.sd, id = o.id || 'n';
    const lo = o.lo != null ? o.lo : mu - 3.6 * sd, hi = o.hi != null ? o.hi : mu + 3.6 * sd;
    // Chips: 14px where the row fits, else 12px, and on a second row what still doesn't fit
    const chipBig = o.chips && o.chips.reduce((a, c) => a + c.text.length * 8 + 26, -10) <= W - 4, chipW = c => c.text.length * (chipBig ? 8 : 7) + 16, chipRows = [[]];
    (o.chips || []).forEach(function (c) { const r = chipRows[chipRows.length - 1]; if (r.length && r.reduce((a, x) => a + chipW(x) + 10, 0) + chipW(c) > W - 4) chipRows.push([c]); else r.push(c); });
    const mL = 12, mR = 12, top = (o.top != null ? o.top : 34) + (chipRows.length - 1) * 30, sub = o.ticks && o.ticks.some(t => t.sub);
    const brY = 28 + (sub ? 18 : 0), bottom = brY + (o.brackets ? (o.brRows || 3) * 26 + 4 : 0) + (o.xTitle ? 24 : 0) + 6;
    const mix = (a, b) => o.geo ? a + (b - a) * o.geo.t : b, g0 = o.geo || {};
    const xa = mix(g0.xa, mL), xb = mix(g0.xb, W - mR), pw = xb - xa, pk = pdf(mu, mu, sd);
    const base = mix(g0.base, H - bottom), ph = mix(g0.peak / 0.95, H - bottom - top);
    const X = v => xa + (v - lo) / (hi - lo) * pw, Y = v => base - pdf(v, mu, sd) / pk * ph * 0.95;
    const area = function (a, b) {
      let d = 'M' + f1(X(a)) + ' ' + f1(base);
      const st = (hi - lo) / pw * 3;
      for (let v = a; v < b; v += st) d += 'L' + f1(X(v)) + ' ' + f1(Y(v));
      return d + 'L' + f1(X(b)) + ' ' + f1(Y(b)) + 'V' + f1(base) + 'Z';
    };
    let out = '<defs>' + glow(id + 'g', 4) + '<linearGradient id="' + id + 'r" gradientUnits="userSpaceOnUse" x1="' + f1(X(lo)) + '" x2="' + f1(X(hi)) + '" y1="0" y2="0">';
    for (let i = 0; i <= 16; i++) { const v = lo + (hi - lo) * i / 16; out += '<stop offset="' + f1x(i / 16) + '" stop-color="' + ND.ramp(Math.pow(pdf(v, mu, sd) / pk, 0.6)) + '"/>'; }
    out += '</linearGradient>';
    const p = o.p != null ? o.p : 1;
    if (p < 1) out += '<clipPath id="' + id + 'cp"><rect x="0" y="-20" width="' + f1(xa + pw * p) + '" height="' + (H + 40) + '"/></clipPath>';
    out += '</defs>';
    if (o.title) out += text(W / 2, 18, o.title, { size: 16, bold: true });
    if (o.chips) chipRows.forEach(function (row, ri) {
      let cx = W / 2 - row.reduce((a, c) => a + chipW(c) + 10, -10) / 2;
      row.forEach(function (c) {
        const w = chipW(c), y = 3 + ri * 30;
        out += '<g opacity="' + f1x(c.alpha) + '"><rect x="' + f1(cx) + '" y="' + y + '" width="' + w + '" height="24" rx="12" fill="none" stroke="' + ND.ramp(0.5) + '" stroke-width="1.25"/>' + text(cx + w / 2, y + (chipBig ? 17 : 16), c.text, { size: chipBig ? 14 : 12 }) + '</g>';
        cx += w + 10;
      });
    });
    const plain = o.plain || 0, tint = plain ? ' opacity="' + f1x(1 - plain) + '"' : '';
    const clip = p < 1 ? ' clip-path="url(#' + id + 'cp)"' : '';
    let shadeLabel = '';
    out += '<path d="' + area(lo, hi) + '" fill="url(#' + id + 'r)" opacity="' + f1x((o.fill != null ? o.fill : 0.12) * (1 - plain)) + '"' + clip + '/>';
    if (o.bands) for (let k = 3; k >= 1; k--) {
      const a = o.bands[k - 1];
      if (!(a > 0)) continue;
      out += '<g opacity="' + f1x(a) + '"><path d="' + area(mu - k * sd, mu - (k - 1) * sd) + area(mu + (k - 1) * sd, mu + k * sd) + '" fill="' + ND.ramp(BAND_T[k - 1], 0.34) + '"/>' +
        [-k, k].map(function (s) { const v = mu + s * sd; return '<line x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + f1(Y(v)) + '" y2="' + f1(base) + '" stroke="' + ND.ramp(BAND_T[k - 1]) + '" stroke-width="1.5"/>'; }).join('') + '</g>';
    }
    if (o.shade && o.shade.alpha > 0) {
      const s = o.shade, a = Math.max(lo, s.from), b = Math.min(hi, s.to);
      // The label is centered on the area, or ends at the area's edge when it would cross it. It is drawn later, on top of
      // the curve: under it, the curve's line would cut through the words.
      const half = s.text ? s.text.length * FS * 0.29 + 5 : 0, mid = clamp(X((a + b) / 2), half + 4, W - half - 4), over = mid + half > X(b) - 12;
      out += '<path d="' + area(a, b) + '" fill="var(--art-veil)" stroke="var(--latest)" stroke-width="1.5" opacity="' + f1x(s.alpha) + '"/>';
      if (s.text) shadeLabel = plate(over ? Math.max(s.text.length * FS * 0.5 + 6, X(b) - 10) : mid, base - ph * 0.2, s.text, { anchor: over ? 'end' : 'middle', alpha: s.alpha });
    }
    if (o.grains && o.grains.p > 0) {
      const gs = grainSet(o.grains.n), r = clamp(pw / 150, 1.6, 3);
      let dots = '';
      gs.forEach(function (g) {
        const t = clamp(o.grains.p * 1.7 - g.delay * 0.7, 0, 1);
        if (t <= 0) return;
        const v = mu + g.z * sd, yEnd = base - 3 - g.h * (base - Y(v) - 7), e = t * t;
        dots += '<circle cx="' + f1(X(v)) + '" cy="' + f1(top - 20 + (yEnd - top + 20) * e) + '" r="' + f1(r) + '" fill="' + ND.ramp(Math.pow(pdf(v, mu, sd) / pk, 0.6)) + '"/>';
      });
      out += '<g opacity="' + f1x(0.9 * (o.grains.alpha != null ? o.grains.alpha : 1)) + '">' + dots + '</g>';
    }
    let cd = '';
    for (let x = 0; x <= pw; x += 3) { const cvv = lo + (hi - lo) * x / pw; cd += (cd ? 'L' : 'M') + f1(xa + x) + ' ' + f1(Y(cvv)); }
    if (plain) out += '<path d="' + cd + '" fill="none" stroke="var(--curve-solid)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#' + id + 'g)" opacity="' + f1x(plain) + '"/>';
    out += '<path d="' + cd + '" fill="none" stroke="url(#' + id + 'r)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" filter="url(#' + id + 'g)"' + clip + tint + '/>';
    if (o.parts) o.parts.forEach(function (a, i) {
      if (!(a > 0)) return;
      const sdPx = X(mu + sd) - X(mu), size = sdPx < 46 ? 12 : sdPx < 70 ? 14 : 16;
      [-1, 1].forEach(function (s) {
        // 34% inside the middle band, 13.5% low in its band (clear of the curve), 2.35% above the tail
        const v = mu + s * (i === 2 ? 2.75 : i + 0.5) * sd, y = i === 0 ? base - ph * 0.32 : i === 1 ? base - Math.max(12, ph * 0.07) : Y(v) - 12;
        out += text(X(v), y, PART[i], { size: size, bold: true, alpha: a });
      });
    });
    out += shadeLabel;
    if (o.marks) o.marks.forEach(function (m) {
      if (!(m.alpha > 0)) return;
      out += '<g opacity="' + f1x(m.alpha) + '"><line x1="' + f1(X(m.v)) + '" x2="' + f1(X(m.v)) + '" y1="' + (top + 4) + '" y2="' + f1(base) + '" stroke="' + TXT + '" stroke-width="2"' + (m.dash ? ' stroke-dasharray="' + m.dash + '"' : '') + ' stroke-linecap="round"/>' +
        (m.label ? plate(clamp(X(m.v), m.label.length * 4.1 + 6, W - m.label.length * 4.1 - 6), top, m.label, { size: 14 }) : '') + '</g>';
    });
    out += '<line x1="' + f1(xa) + '" x2="' + f1(xb) + '" y1="' + f1(base) + '" y2="' + f1(base) + '" stroke="' + LINE + '" stroke-width="2"/>';
    if (o.ticks) o.ticks.forEach(function (t) {
      const a = t.alpha != null ? t.alpha : 1;
      if (a <= 0) return;
      out += '<g opacity="' + f1x(a) + '"><line x1="' + f1(X(t.v)) + '" x2="' + f1(X(t.v)) + '" y1="' + f1(base) + '" y2="' + f1(base + 5) + '" stroke="' + MUTED + '" stroke-width="1.5"/>' +
        text(X(t.v), base + 21, t.label, { size: pw < 290 ? 11 : pw < 340 ? 13 : FS, bold: true }) + (t.sub ? text(X(t.v), base + 38, t.sub, { size: pw < 290 ? 10 : pw < 340 ? 11 : FS_S, fill: MUTED }) : '') + '</g>';
    });
    if (o.brackets) o.brackets.forEach(function (a, i) {
      if (!(a > 0)) return;
      const k = i + 1, y = base + brY + i * 26 + 13, xa = X(mu - k * sd), xb = X(mu + k * sd), col = ND.ramp(BAND_T[i]);
      out += '<g opacity="' + f1x(a) + '"><path d="M' + f1(xa) + ' ' + (y - 6) + 'V' + (y + 6) + 'M' + f1(xa) + ' ' + y + 'H' + f1(xb) + 'M' + f1(xb) + ' ' + (y - 6) + 'V' + (y + 6) + '" stroke="' + col + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        plate(W / 2, y + 5, ['68%', '95%', '99.7%'][i]) + '</g>';
    });
    if (o.xTitle && o.xAlpha !== 0) out += text(W / 2, H - 8, o.xTitle, { fill: MUTED, alpha: o.xAlpha });
    return { html: out, H: H, X: X, base: base, top: top };
  }

  /* ---------- Rows of stacked dots on a number line ----------
     o: id, W, H, min, max, step (a stack per step), ticks [v], xTitle, r (largest dot radius),
        rows [{ label, values, alpha, lit(v, i) → opacity, fill(v, i) → color,
                line { v, alpha, text }      a dashed line through the row (a mean)
                bracket { a, b, alpha, text } under the row (the range)
                whisker { mu, sd, alpha, text } one sd either side of the mean }] */
  function dots(o) {
    const W = o.W, H = o.H, id = o.id || 'd', mL = 16, mR = 16, pw = W - mL - mR;
    const X = v => mL + (v - o.min) / (o.max - o.min) * pw;
    const foot = o.rows.map(r => (r.bracket ? 40 : 0) + (r.whisker ? 24 : 0));
    const bottom = 26 + (o.xTitle ? 22 : 0) + 4, topPad = 6;
    const rowH = (H - bottom - topPad - foot.reduce((a, b) => a + b, 0)) / o.rows.length;
    let out = '<defs>' + glow(id + 'g', 3) + '</defs>';
    let y0 = topPad, lastBase = 0;
    o.rows.forEach(function (row, ri) {
      const base = y0 + rowH, stacks = {};
      let maxStack = 1;
      row.values.forEach(function (v) { const b = Math.round((v - o.min) / o.step); stacks[b] = (stacks[b] || 0) + 1; maxStack = Math.max(maxStack, stacks[b]); });
      const head = row.label ? 24 : 6;
      const r = Math.max(1.8, Math.min(o.r || 10, X(o.min + o.step) - X(o.min) > 0 ? (X(o.min + o.step) - X(o.min)) / 2 - 0.75 : 10, (rowH - head - 26) / (maxStack * 2)));
      const seen = {};
      let g = '';
      row.values.forEach(function (v, i) {
        const b = Math.round((v - o.min) / o.step), j = seen[b] = (seen[b] || 0) + 1;
        const a = row.lit ? row.lit(v, i) : 1;
        g += '<circle cx="' + f1(X(o.min + b * o.step)) + '" cy="' + f1(base - 4 - r - (j - 1) * (2 * r + 1.5)) + '" r="' + f1(r) + '" fill="' + (row.fill ? row.fill(v, i) : ND.ramp(stacks[b] / maxStack)) + '" opacity="' + f1x(a) + '"/>';
      });
      const ra = row.alpha != null ? row.alpha : 1;
      out += '<g opacity="' + f1x(ra) + '">';
      out += '<line x1="' + mL + '" x2="' + (W - mR) + '" y1="' + f1(base) + '" y2="' + f1(base) + '" stroke="' + LINE + '" stroke-width="2"/>';
      out += '<g filter="url(#' + id + 'g)">' + g + '</g>';
      if (row.label) out += text(mL, y0 + 15, row.label, { anchor: 'start', bold: true });
      if (row.line && row.line.alpha > 0) {
        const x = X(row.line.v);
        out += '<g opacity="' + f1x(row.line.alpha) + '"><line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + f1(y0 + head + 4) + '" y2="' + f1(base) + '" stroke="' + TXT + '" stroke-width="2" stroke-dasharray="6 4"/>' + (row.line.text ? plate(x + 6, y0 + head + 14, row.line.text, { anchor: 'start', size: FS_S }) : '') + '</g>';
      }
      let fy = base + 4;
      if (row.bracket) {
        // The label sits under the bracket, not on it: on a short bracket it would hide the ends
        const b = row.bracket, y = fy + 8;
        if (b.alpha > 0) out += '<g opacity="' + f1x(b.alpha) + '"><path d="M' + f1(X(b.a)) + ' ' + (y - 5) + 'V' + (y + 5) + 'M' + f1(X(b.a)) + ' ' + y + 'H' + f1(X(b.b)) + 'M' + f1(X(b.b)) + ' ' + (y - 5) + 'V' + (y + 5) + '" stroke="' + TXT + '" stroke-width="2" fill="none" stroke-linecap="round"/>' + text(clamp((X(b.a) + X(b.b)) / 2, b.text.length * 4.1 + 2, W - b.text.length * 4.1 - 2), y + 22, b.text, { size: 14, bold: true }) + '</g>';
        fy += 40;
      }
      if (row.whisker) {
        const w = row.whisker, y = fy + 10, col = ND.ramp(1);
        // A rect, not a line: a filter on a perfectly horizontal line has an empty box and draws nothing
        if (w.alpha > 0) out += '<g opacity="' + f1x(w.alpha) + '"><rect x="' + f1(X(w.mu - w.sd)) + '" y="' + (y - 3) + '" width="' + f1(X(w.mu + w.sd) - X(w.mu - w.sd)) + '" height="6" rx="3" fill="' + col + '" filter="url(#' + id + 'g)"/><circle cx="' + f1(X(w.mu)) + '" cy="' + y + '" r="4" fill="' + BG + '" stroke="' + col + '" stroke-width="2"/>' +
          text(X(w.mu + w.sd) + 8, y + 5, w.text, { anchor: 'start', size: 14, bold: true }) + '</g>';
        fy += 24;
      }
      out += '</g>';
      lastBase = base;
      y0 = base + foot[ri];
    });
    const ty = y0 + 18;
    (o.ticks || []).forEach(function (v) {
      out += '<line x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + f1(lastBase) + '" y2="' + f1(lastBase + 4) + '" stroke="' + MUTED + '" stroke-width="1.5"/>' + text(X(v), ty, v, { size: FS_S, fill: MUTED });
    });
    if (o.xTitle) out += text(W / 2, H - 6, o.xTitle, { fill: MUTED });
    return { html: out, H: H, X: X };
  }

  /* ---------- Scores over time ----------
     o: id, W, H, pts, yMin, yMax, p (points shown so far; a fraction draws part of the next
        line), usual { v, alpha, text }, peak (index of the unusual score), back (opacity of the
        arrow from it to the next score), xTitle, yTitle */
  function line(o) {
    const W = o.W, H = o.H, id = o.id || 'l', mL = 52, mR = 18, top = 30, bottom = 52;
    const pw = W - mL - mR, ph = H - top - bottom, n = o.pts.length;
    const X = i => mL + (i + 0.5) / n * pw, Y = v => top + ph - (v - o.yMin) / (o.yMax - o.yMin) * ph;
    let out = '<defs>' + glow(id + 'g', 4) + '</defs>';
    for (let v = o.yMin; v <= o.yMax; v += 10) out += '<line x1="' + mL + '" x2="' + (W - mR) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '" stroke="' + LINE + '" stroke-width="1"/>' + text(mL - 8, Y(v) + 4.5, v, { anchor: 'end', size: FS_S, fill: MUTED });
    out += text(15, top + ph / 2, o.yTitle, { rot: -90, fill: MUTED }) + text(mL + pw / 2, H - 8, o.xTitle, { fill: MUTED });
    o.pts.forEach(function (v, i) { out += text(X(i), top + ph + 20, i + 1, { size: FS_S, fill: MUTED }); });
    if (o.usual && o.usual.alpha > 0) out += '<g opacity="' + f1x(o.usual.alpha) + '"><line x1="' + mL + '" x2="' + (W - mR) + '" y1="' + f1(Y(o.usual.v)) + '" y2="' + f1(Y(o.usual.v)) + '" stroke="' + TXT + '" stroke-width="2" stroke-dasharray="6 5"/>' +
      '<line x1="' + (mL + 8) + '" x2="' + (mL + 34) + '" y1="' + (top + ph - 14) + '" y2="' + (top + ph - 14) + '" stroke="' + TXT + '" stroke-width="2" stroke-dasharray="6 5"/>' + text(mL + 40, top + ph - 9, o.usual.text, { anchor: 'start', size: 14, bold: true }) + '</g>';
    // A score's dot comes as the line reaches it: its last few percent land slowly, so don't wait for them
    const p = clamp(o.p, 0, n), full = Math.floor(p + 0.04), col = ND.ramp(0.55), hot = ND.ramp(1);
    let d = '';
    for (let i = 0; i < Math.min(full, n); i++) d += (i ? 'L' : 'M') + f1(X(i)) + ' ' + f1(Y(o.pts[i]));
    if (full > 0 && full < n && p > full) { const t = p - full; d += 'L' + f1(X(full - 1) + (X(full) - X(full - 1)) * t) + ' ' + f1(Y(o.pts[full - 1]) + (Y(o.pts[full]) - Y(o.pts[full - 1])) * t); }
    if (d) out += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#' + id + 'g)"/>';
    for (let i = 0; i < Math.min(full, n); i++) {
      const pk = i === o.peak;
      out += '<circle cx="' + f1(X(i)) + '" cy="' + f1(Y(o.pts[i])) + '" r="' + (pk ? 7 : 5) + '" fill="' + (pk ? hot : BG) + '" stroke="' + (pk ? hot : col) + '" stroke-width="2.5"' + (pk ? ' filter="url(#' + id + 'g)"' : '') + '/>' +
        (pk ? plate(X(i), Y(o.pts[i]) - 15, String(o.pts[i])) : '');
    }
    if (o.back > 0 && o.peak != null && o.peak + 1 < n) {
      const x1 = X(o.peak) + 12, y1 = Y(o.pts[o.peak]) + 4, x2 = X(o.peak + 1) + 2, y2 = Y(o.pts[o.peak + 1]) - 14;
      out += '<g opacity="' + f1x(o.back) + '"><path d="M' + f1(x1) + ' ' + f1(y1) + 'Q' + f1(x2 + 6) + ' ' + f1(y1 + 6) + ' ' + f1(x2) + ' ' + f1(y2) + '" fill="none" stroke="' + TXT + '" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M' + f1(x2 - 6) + ' ' + f1(y2 - 8) + 'L' + f1(x2) + ' ' + f1(y2) + 'L' + f1(x2 + 8) + ' ' + f1(y2 - 5) + '" fill="none" stroke="' + TXT + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    return { html: out, H: H };
  }

  ND.charts = { hist: hist, histFoot: histFoot, normal: normal, dots: dots, line: line, pdf: pdf };
})();
