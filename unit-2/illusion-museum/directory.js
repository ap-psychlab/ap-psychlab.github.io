/* Hall of Illusions — the fox's directory: APPSYCH_MUSEUM.directory
 *
 * Load after registry.js. Fills the directory dialog (index.html, #directory) with a map and a
 * list; script.js opens the dialog and calls render() each time:
 *   APPSYCH_MUSEUM.directory.render(mapEl, listEl, data)
 *   data = {
 *     rooms: [{ id, name, label, sub, outline, kind, under, here, visited,
 *               warps: [{ id, name, at }], exhibits: [{ id, title, seen, puzzle, solved }] }]
 *            in directory order, passages already left out
 *     passages: [{ outline }], optional: passages (the twisting hall), drawn on the map only,
 *            under the rooms, so the rooms they join look joined
 *     you:   [x, z], where the character stands
 *     go:    function (warpId), called when a warp point is chosen
 *   }
 * The map (an SVG, north up, drawn from the rooms' floor outlines in theme colours): the room
 * you're in filled with the accent, a "you are here" ring, a dot for each warp point (filled once
 * its room is visited) and the room names (hidden under 600px; the list carries them there; an
 * annex's is the one word "annex", and a room that gives a label shows that in place of its name; "annex" east and west of the rotunda sits below its floor and to the north-west above it,
 * since a wing's name there is longer than the wing and would run under it; south of the rotunda it sits to the right of its
 * floor; the names' size stops growing once the map is about 125 m across, LABEL_MAX). The dots answer the mouse and touch only and aren't focusable: the list's Go buttons are the
 * keyboard's way to every warp point. An "upper" room (the balcony) is drawn dashed, above, and so is a room under
 * the ground (under: true, the basement), without its name.
 * The list: each room with a Go button per warp point ("You're here" for the room you're in), a
 * check once visited, and its exhibits beneath, checked once seen; a puzzle is labelled "puzzle"
 * and marked with a crescent (a moon shard) once solved.
 * The map's dots are 3.2 m hit circles.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var NS = 'http://www.w3.org/2000/svg';
  var LABEL_MAX = 5.2;   // the names' size on the map, in metres of the plan, at most: they mustn't grow as the museum does (the rooms don't)
  var CHECK = '<svg class="dir-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
  var CRESCENT = '<svg class="dir-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 3.6a8.6 8.6 0 1 0 5 14.6 7 7 0 1 1-5-14.6z"/></svg>';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function check(label, icon) {
    var s = el('span', 'dir-done');
    s.innerHTML = icon || CHECK;
    s.appendChild(el('span', 'sr-only', label));
    return s;
  }

  function renderMap(mapEl, data) {
    mapEl.textContent = '';
    var xs = [], zs = [];
    data.rooms.concat(data.passages || []).forEach(function (r) { (r.outline || []).forEach(function (p) { p.forEach(function (q) { xs.push(q[0]); zs.push(q[1]); }); }); });
    if (!xs.length) return;
    var pad = 3, x0 = Math.min.apply(null, xs) - pad, x1 = Math.max.apply(null, xs) + pad, z0 = Math.min.apply(null, zs) - pad, z1 = Math.max.apply(null, zs) + pad;
    var w = x1 - x0, h = z1 - z0, fs = Math.min(Math.max(w, h) / 24, LABEL_MAX);
    var root = svg('svg', { viewBox: [x0, z0, w, h].map(function (n) { return n.toFixed(2); }).join(' '), class: 'dir-svg', 'aria-hidden': 'true', focusable: 'false' });
    // passages, floors, then names, then the warp dots and you on top
    (data.passages || []).forEach(function (r) {
      (r.outline || []).forEach(function (poly) {
        root.appendChild(svg('polygon', { points: poly.map(function (q) { return q[0] + ',' + q[1]; }).join(' '), class: 'dir-floor pass' }));
      });
    });
    var upper = [];
    data.rooms.forEach(function (r) {
      if (r.kind === 'upper' || r.under) { upper.push(r); return; }
      floors(r);
    });
    upper.forEach(floors);
    function floors(r) {
      (r.outline || []).forEach(function (poly) {
        root.appendChild(svg('polygon', {
          points: poly.map(function (q) { return q[0] + ',' + q[1]; }).join(' '),
          class: 'dir-floor' + (r.here ? ' here' : '') + (r.kind === 'upper' ? ' upper' : r.under ? ' under' : '')
        }));
      });
    }
    data.rooms.forEach(function (r) {
      var poly = (r.outline || [])[0];
      if (!poly || r.under) return;   // (a room under another: its name would lie over that one's)
      var bx = poly.map(function (q) { return q[0]; }), bz = poly.map(function (q) { return q[1]; });
      var cx = (Math.min.apply(null, bx) + Math.max.apply(null, bx)) / 2, cz = (Math.min.apply(null, bz) + Math.max.apply(null, bz)) / 2;
      if (r.kind === 'hub') cz += fs * 2.2;   // below the centre, clear of the start's dot
      // an annex is named "annex" alone, its wing's name being beside it; east and west of the rotunda that name runs
      // along the same line, so there the word goes just below the annex's floor
      // (in the middle of the whole annex; off its floor, the word keeps the plain colour when you're there)
      var annex = r.kind === 'annex', below = false, beside = false;
      if (annex) {
        var all = [].concat.apply([], r.outline), ax = all.map(function (q) { return q[0]; }), az = all.map(function (q) { return q[1]; });
        cx = (Math.min.apply(null, ax) + Math.max.apply(null, ax)) / 2; cz = (Math.min.apply(null, az) + Math.max.apply(null, az)) / 2;
        var diagonal = cz < 0 && Math.abs(Math.abs(cx) - Math.abs(cz)) < 5;   // (the gallery's name fills the ground below that one)
        below = diagonal || Math.abs(cx) > Math.abs(cz);
        beside = !below && cz > 0;   // (a short one: the word would cover it, and the dot)
        if (beside) cx = Math.max.apply(null, ax) + fs * 0.4;
        if (diagonal) cz = Math.min.apply(null, az) - fs * 0.75;
        else if (below) cz = Math.max.apply(null, az) + fs * 0.75;
      }
      var t = svg('text', { x: cx.toFixed(2), y: cz.toFixed(2), class: 'dir-label' + (r.here && !below && !beside ? ' here' : ''), 'font-size': fs.toFixed(2), 'text-anchor': beside ? 'start' : 'middle', 'dominant-baseline': 'middle' });
      t.textContent = annex ? 'annex' : r.label || r.name;
      root.appendChild(t);
    });
    data.rooms.forEach(function (r) {
      (r.warps || []).forEach(function (wp) {
        var g = svg('g', { class: 'dir-warp' + (r.visited ? ' visited' : '') });
        var tt = svg('title'); tt.textContent = (r.here ? 'You’re here: ' : 'Warp to ') + wp.name; g.appendChild(tt);
        g.appendChild(svg('circle', { cx: wp.at[0], cy: wp.at[2], r: 3.2, class: 'dir-hit' }));
        g.appendChild(svg('circle', { cx: wp.at[0], cy: wp.at[2], r: 0.9, class: 'dir-dot' }));
        if (!r.here) g.addEventListener('click', function () { data.go(wp.id); });
        else g.classList.add('here');
        root.appendChild(g);
      });
    });
    if (data.you) root.appendChild(svg('circle', { cx: data.you[0].toFixed(2), cy: data.you[1].toFixed(2), r: 1.8, class: 'dir-you' }));
    mapEl.appendChild(root);
  }

  function renderList(listEl, data) {
    listEl.textContent = '';
    var ul = el('ul', 'dir-list');
    data.rooms.forEach(function (r) {
      var li = el('li', 'dir-room' + (r.here ? ' here' : ''));
      var row = el('div', 'dir-row');
      var name = el('div', 'dir-name');
      name.appendChild(el('strong', null, r.name));
      if (r.sub) { name.appendChild(document.createTextNode(' ')); name.appendChild(el('span', 'dir-sub', r.sub)); }
      if (r.visited) name.appendChild(check('visited'));
      row.appendChild(name);
      if (r.here) row.appendChild(el('span', 'dir-here', 'You’re here'));
      else (r.warps || []).forEach(function (wp) {
        var b = el('button', 'btn alt', r.warps.length > 1 ? 'Go: ' + wp.name : 'Go');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to ' + wp.name);
        b.addEventListener('click', function () { data.go(wp.id); });
        row.appendChild(b);
      });
      li.appendChild(row);
      if (r.exhibits && r.exhibits.length) {
        var ex = el('ul', 'dir-exhibits');
        r.exhibits.forEach(function (x) {
          var xi = el('li', x.seen ? 'seen' : '', x.title);
          if (x.puzzle) { xi.appendChild(document.createTextNode(' ')); xi.appendChild(el('span', 'dir-sub', 'puzzle')); }
          if (x.solved) xi.appendChild(check('solved', CRESCENT));
          else if (x.seen) xi.appendChild(check('seen'));
          ex.appendChild(xi);
        });
        li.appendChild(ex);
      }
      ul.appendChild(li);
    });
    listEl.appendChild(ul);
  }

  M.directory = {
    check: check,   // the mark beside something seen, with its word for a screen reader (the listening stand's list too)
    render: function (mapEl, listEl, data) { renderMap(mapEl, data); renderList(listEl, data); }
  };
})();
