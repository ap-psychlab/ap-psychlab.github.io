// Style guide: color swatches and the color-pair table, built from the live values in theme.css
(function () {
  // Read a token's value in each mode from a hidden element with data-theme set.
  function probe(mode) {
    var p = document.createElement('div');
    p.setAttribute('data-theme', mode);
    p.hidden = true;
    document.body.appendChild(p);
    return getComputedStyle(p);
  }
  var modes = { light: probe('light'), dark: probe('dark') };
  function val(mode, name) { return modes[mode].getPropertyValue('--' + name).trim().toUpperCase(); }

  document.querySelectorAll('.swatches[data-tokens]').forEach(function (box) {
    box.dataset.tokens.trim().split('\n').forEach(function (line) {
      var parts = line.trim().split('|');
      var name = parts[0], use = parts[1];
      var lv = val('light', name) || '(not defined)', dv = val('dark', name) || '(not defined)';
      var sw = document.createElement('div');
      sw.className = 'swatch';
      sw.innerHTML =
        '<span class="chip"><span style="background:' + lv + '"></span><span style="background:' + dv + '"></span></span>' +
        '<div class="info"><code>--' + name + '</code>' +
        '<span class="hex">' + lv + ' · ' + dv + '</span>' +
        '<span class="use">' + use + '</span></div>';
      box.appendChild(sw);
    });
  });

  // Contrast (WCAG 2): relative luminance of a #RRGGBB color
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map(function (c) {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }).reduce(function (sum, c, i) { return sum + c * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    if (x == null || y == null) return null;
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  // [front, back, needs, label]; needs 4.5 = small text, 3 = graphics and borders
  var T = 4.5, G = 3;
  var PAIRS = [
    ['heading', 'bg', T, 'Headings on the page'], ['heading', 'bg-alt', T, 'Headings on panels'], ['heading', 'card', T, 'Headings on cards'],
    ['text', 'bg', T, 'Body text on the page'], ['text', 'bg-alt', T, 'Body text on panels'], ['text', 'card', T, 'Body text on cards'],
    ['muted', 'bg', T, 'Helper text on the page'], ['muted', 'bg-alt', T, 'Helper text on panels'], ['muted', 'card', T, 'Helper text on cards'],
    ['link', 'bg', T, 'Links on the page'], ['link', 'bg-alt', T, 'Links on panels'], ['link', 'card', T, 'Links on cards'],
    ['error', 'bg', T, 'Warning text on the page'], ['error', 'card', T, 'Warning text on cards'],
    ['bg', 'btn', T, 'Primary button'], ['bg', 'btn-hover', T, 'Primary button, hover'], ['heading', 'btn2', T, 'Secondary button'],
    ['bg', 'error', T, 'Text on --error'],
    ['on-accent', 'accent', T, 'Text on --accent'], ['on-accent', 'sage', T, 'Text on --sage'], ['on-accent', 'honey', T, 'Text on --honey'],
    ['on-accent', 'blue', T, 'Text on --blue'], ['on-accent', 'plum', T, 'Text on --plum'], ['on-accent', 'teal', T, 'Text on --teal'],
    ['sitebar-text', 'sitebar', T, 'Site bar text'], ['banner-text', 'banner', T, 'Banner title'], ['banner-sub', 'banner', T, 'Banner subheading'],
    ['accent', 'card', G, '--accent graphic on cards'], ['sage', 'card', G, '--sage graphic on cards'], ['honey', 'card', G, '--honey graphic on cards'],
    ['blue', 'card', G, '--blue graphic on cards'], ['plum', 'card', G, '--plum graphic on cards'], ['teal', 'card', G, '--teal graphic on cards'],
    ['error', 'card', G, '--error graphic on cards'], ['btn', 'bg', G, 'Icon-button border on the page'], ['psi', 'sitebar', G, 'Psi on the site bar'],
    ['on-accent', 'image-panel', T, 'Alt text on the image panel']
  ];
  var tbody = document.querySelector('#pairsTable tbody');
  if (tbody) {
    PAIRS.forEach(function (p) {
      var tr = document.createElement('tr');
      var html = '<td>' + p[3] + '<br><code>--' + p[0] + '</code> on <code>--' + p[1] + '</code></td>';
      ['light', 'dark'].forEach(function (mode) {
        var r = ratio(val(mode, p[0]), val(mode, p[1]));
        var ok = r != null && r >= p[2];
        var sample = p[2] === G
          ? '<span class="pair-sample graphic" style="background:var(--' + p[1] + ');color:var(--' + p[0] + ')"><i></i></span>'
          : '<span class="pair-sample" style="background:var(--' + p[1] + ');color:var(--' + p[0] + ')">Aa</span>';
        html += '<td data-theme="' + mode + '"><span class="pair-cell">' + sample +
          '<span class="pair-result' + (ok ? '' : ' low') + '">' + (r == null ? '?' : r.toFixed(2)) + ' ' + (ok ? mark('check') : mark('cross') + ' low') + '</span></span></td>';
      });
      html += '<td>' + p[2] + ':1</td>';
      tr.innerHTML = html;
      tbody.appendChild(tr);
    });
  }

  // A right or wrong mark as markup (an icon from APPSYCH_UI.icons in a .glyph span)
  function mark(name) { var u = window.APPSYCH_UI; return '<span class="glyph" aria-hidden="true">' + (u ? u.icons[name] : '') + '</span>'; }

  // Example icon from APPSYCH_UI.icons
  var UI = window.APPSYCH_UI;
  document.querySelectorAll('[data-icon]').forEach(function (b) {
    if (UI && UI.icons[b.dataset.icon]) b.innerHTML = UI.icons[b.dataset.icon];
  });

  // Confirm dialog example
  var cBtn = document.getElementById('sgConfirm'), cOut = document.getElementById('sgConfirmResult');
  if (cBtn && UI && UI.confirm) cBtn.addEventListener('click', function () {
    UI.confirm({
      title: 'Start a new puzzle?',
      text: 'Your Easy and Hard puzzles in progress will be cleared.',
      ok: 'New puzzle',
      onAnswer: function (yes) { cOut.textContent = yes ? 'You chose New puzzle.' : 'You chose Keep playing (nothing changed).'; }
    });
  });

  // Sound dialog example (always: it opens even when a choice is saved)
  var sBtn = document.getElementById('sgSoundAsk'), sOut = document.getElementById('sgSoundAskResult');
  if (sBtn && UI && UI.sound && UI.sound.ask) sBtn.addEventListener('click', function () {
    UI.sound.ask({
      always: true,
      onAnswer: function (on) {
        sOut.textContent = on === null ? 'Closed with Escape: no choice, and the activity doesn\u2019t start.' :
          on ? 'Sound on (saved). The activity starts, narrated.' : 'Sound off (saved). The activity starts without narration.';
      }
    });
  });

  // Pause example: a clock that stops while anything covers the page
  var pClock = document.getElementById('sgPauseClock'), pWhy = document.getElementById('sgPauseWhy');
  if (pClock && UI && UI.pause) {
    var secs = 0, tick = null;
    var show = function () { pClock.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'); };
    var run = function (on, why) {
      clearInterval(tick); tick = null;
      if (!on) tick = setInterval(function () { secs++; show(); }, 1000);
      pWhy.textContent = on ? 'Paused: ' + why.join(', ') : 'Running.';
    };
    UI.pause.onChange(run);
    run(UI.pause.active(), UI.pause.why());
  }

  // Print example: the icon opens example options; onBefore notes that it ran, and in which mode
  var pOut = document.getElementById('sgPrintResult');
  if (UI && UI.print) {
    var printGo = false;
    UI.print.onRequest(function () {
      UI.openModal('sgPrintModal', { onClose: function () { if (printGo) { printGo = false; window.print(); } } });
    });
    document.getElementById('sgPrintGo').addEventListener('click', function () { printGo = true; UI.closeModal('sgPrintModal'); });
    UI.print.onBefore(function () {
      pOut.textContent = 'onBefore ran at ' + new Date().toLocaleTimeString() + ', in ' + UI.theme.get() + ' mode.';
    });
  }

  // Figures and images: one example of each kind
  var V = window.APPSYCH_VISUALS;
  function example(box, item, note) {
    var cell = document.createElement('div'), holder = document.createElement('div'), p = document.createElement('p');
    holder.className = 'q-figure';
    p.className = 'caption';
    p.innerHTML = note;
    cell.append(holder, p);
    box.appendChild(cell);
    V.mount(holder, item);
  }
  function wave(size, from) {
    var out = [];
    for (var i = 0; i <= 16; i++) out.push([i / 4, +(size * Math.sin((i / 4 + (from || 0)) * Math.PI)).toFixed(2)]);
    return out;
  }
  if (V) {
    var figs = document.getElementById('sgFigures'), imgs = document.getElementById('sgImages');
    example(figs, { figure: {
      type: 'scatter', title: 'Sleep and memory score', alt: 'Scatterplot of 12 people. The points rise from lower left to upper right.',
      x: { label: 'Hours of sleep', min: 4, max: 10, step: 1 }, y: { label: 'Memory score', min: 0, max: 20, step: 5 },
      points: [[4.5, 6], [5, 8], [5.5, 7], [6, 10], [6.5, 9], [7, 13], [7.2, 11], [7.8, 14], [8, 13], [8.5, 17], [9, 15], [9.4, 18]]
    } }, '<code>scatter</code>');
    example(figs, { figure: {
      type: 'bar', title: 'Words recalled by group', alt: 'Bar graph. Immediate test: spaced group 14, massed group 15. A week later: spaced 11, massed 6.',
      x: { label: 'Test' }, y: { label: 'Words recalled', min: 0, max: 20, step: 5 }, categories: ['Same day', 'A week later'],
      series: [{ name: 'Spaced practice', values: [14, 11] }, { name: 'Massed practice', values: [15, 6] }], showValues: true
    } }, '<code>bar</code>, two series, <code>showValues</code>');
    example(figs, { figure: {
      type: 'line', title: 'Voltage across the membrane', smooth: true, dots: false,
      alt: 'Line graph. Voltage rests at minus 70 millivolts, rises past minus 55, peaks at plus 40, falls below minus 70 and returns to rest.',
      x: { label: 'Time (ms)', min: 0, max: 6, step: 1 }, y: { label: 'Voltage (mV)', min: -90, max: 60, step: 30 },
      series: [{ name: 'Voltage', points: [[0, -70], [1, -70], [1.6, -55], [2.1, 40], [2.8, -60], [3.4, -80], [4.6, -70], [6, -70]] }],
      regions: [{ from: 0, to: 1.6, text: 'Resting' }, { from: 1.6, to: 2.9, text: 'Firing' }, { from: 2.9, to: 4.6, text: 'Recovery period' }, { from: 4.6, to: 6, text: 'Resting' }],
      guides: [{ y: -55, text: 'Threshold' }], labels: [{ x: 2.1, y: 40, text: 'Peak', place: 'right' }]
    } }, '<code>line</code> with <code>smooth</code>, <code>dots: false</code>, <code>regions</code>, <code>guides</code> and <code>labels</code>');
    example(figs, { figure: {
      type: 'line', title: 'Stages over a night of sleep', step: true, dots: false,
      alt: 'Step graph over 8 hours. Deep sleep comes mostly in the first half; REM periods get longer toward morning.',
      x: { label: 'Hours asleep', min: 0, max: 8, step: 1 },
      y: { label: 'Stage', min: 0, max: 4, step: 1, names: { 4: 'Awake', 3: 'REM', 2: 'Stage 1', 1: 'Stage 2', 0: 'Stage 3' } },
      series: [{ name: 'Stage', points: [[0, 4], [0.1, 2], [0.3, 1], [0.7, 0], [1.4, 1], [1.6, 3], [1.8, 1], [2.3, 0], [2.9, 1], [3.2, 3], [3.6, 1], [4.2, 0], [4.4, 1], [4.9, 3], [5.5, 1], [6.3, 3], [7, 1], [7.3, 3], [8, 4]] }]
    } }, '<code>line</code> with <code>step</code> and <code>names</code> on the y-axis');
    example(figs, { figure: {
      type: 'line', title: 'Four sounds', smooth: true, alt: 'Line graph of four waves of different heights.',
      x: { label: 'Time', min: 0, max: 4, step: 1 }, y: { label: 'Air pressure', min: -4, max: 4, step: 2 },
      series: [{ name: 'Loudest', points: wave(4) }, { name: 'Loud', points: wave(3, 0.25) }, { name: 'Soft', points: wave(2, 0.5) }, { name: 'Softest', points: wave(1, 0.75) }]
    } }, '<code>line</code>, four series (the most a line graph can have)');
    example(figs, { figure: {
      type: 'distribution', title: 'A normal curve', bands: true, markers: [{ stat: 'mean' }],
      alt: 'Normal curve. 68 percent of scores fall within 1 standard deviation of the mean, 95 percent within 2 and 99.7 percent within 3.',
      x: { label: 'Standard deviations from the mean', min: -4, max: 4, step: 1, names: { '-3': '\u22123', '-2': '\u22122', '-1': '\u22121', 0: '0', 1: '+1', 2: '+2', 3: '+3' } },
      y: { label: 'Number of scores' }, curves: [{ name: 'Scores', mean: 0, sd: 1 }]
    } }, '<code>distribution</code>: a curve with <code>bands</code> and a <code>markers</code> line');
    example(figs, { figure: {
      type: 'distribution', title: 'A skewed distribution', markers: [{ stat: 'mean' }, { stat: 'median' }, { stat: 'mode' }],
      alt: 'Curve with a long tail on the right. The mode is at the peak, the median is to its right and the mean is farthest right.',
      x: { label: 'Household income (thousands of dollars)', min: 0, max: 200, step: 50 }, y: { label: 'Number of households' },
      curves: [{ name: 'Incomes', mean: 75, sd: 40, skew: 1.5 }]
    } }, '<code>distribution</code>: <code>skew</code>, with the mean, median and mode worked out from the curve');
    example(figs, { figure: {
      type: 'distribution', title: 'Two sections of a test', markers: [{ x: 86, text: '86' }],
      alt: 'Two normal curves centered on 78. Section 1 is tall and narrow; Section 2 is low and wide. A line marks a score of 86.',
      x: { label: 'Score', min: 30, max: 120, step: 10 }, y: { label: 'Number of students' },
      curves: [{ name: 'Section 1', mean: 78, sd: 4 }, { name: 'Section 2', mean: 78, sd: 14 }]
    } }, '<code>distribution</code>: two curves on one figure, and a line at a score');
    example(figs, { figure: {
      type: 'distribution', title: 'A bimodal distribution', alt: 'Curve with two peaks, one near 55 and a taller one near 85.',
      x: { label: 'Score', min: 30, max: 110, step: 10 }, y: { label: 'Number of students' },
      curves: [{ name: 'Scores', peaks: [{ mean: 55, sd: 6, share: 2 }, { mean: 85, sd: 6, share: 3 }] }]
    } }, '<code>distribution</code>: <code>peaks</code>');
    example(figs, { figure: {
      type: 'distribution', title: 'Points per game', alt: 'Histogram for two players. One scores between 13 and 17 in every game; the other from under 5 to over 25.',
      x: { label: 'Points', min: 0, max: 30, step: 5 }, y: { label: 'Games', min: 0, max: 12, step: 2 }, bins: { from: 0, width: 5 },
      series: [{ name: 'Player A', counts: [0, 0, 5, 7, 0, 0] }, { name: 'Player B', counts: [2, 2, 2, 2, 2, 2] }]
    } }, '<code>distribution</code>: a histogram (<code>bins</code>), two series');
    example(figs, { figure: {
      type: 'distribution', title: 'Quiz scores and their curve', alt: 'Histogram of 40 quiz scores from 1 to 10, highest at 6, with a normal curve over it.',
      x: { label: 'Score', min: 0, max: 11, step: 1 }, y: { label: 'Students', min: 0, max: 10, step: 2 }, bins: { from: 0.5, width: 1 },
      series: [{ name: 'Students', counts: [0, 1, 3, 5, 8, 9, 7, 4, 2, 1] }], curves: [{ name: 'Normal curve', mean: 5.8, sd: 1.8 }]
    } }, '<code>distribution</code>: a histogram with a curve over it');
    example(imgs, { image: { src: './samples/diagram.svg', alt: 'Flowchart: Encoding leads to Storage, which leads to Retrieval.', caption: 'A caption, when an image has one' } },
      'A diagram: an SVG file, with labels');
    example(imgs, { status: 'draft', terms: [], image: { src: './samples/scene.webp', alt: 'A tree on a hill under the sun.' } },
      'A scene image: a WebP file, without words (here a term visual that is a draft)');
  }

  // Finished results example: a made-up 10-question quiz, Easy and Hard kept separately
  var R = window.APPSYCH_RESULTS;
  if (R) {
    var sgResults = R.create({
      id: 'sg-results', name: 'the results example',
      settings: [{ key: 'easy', label: 'Easy' }, { key: 'hard', label: 'Hard' }],
      best: { label: 'Best score', format: function (v) { return v + ' / 10'; } },
      count: { label: 'Quizzes finished' },
      attempts: { columns: [{ label: 'Score', value: function (a) { return a.score + ' / 10'; } }] },
      empty: 'Finish a quiz to see your results here.'
    });
    document.getElementById('sgResultsFinish').addEventListener('click', function () {
      var level = document.querySelector('#sgResultsLevel [aria-pressed="true"]').getAttribute('data-key');
      var hints = document.querySelector('#sgResultsHints [aria-pressed="true"]').getAttribute('data-hints') === '1';
      var score = 3 + Math.floor(Math.random() * 8);
      var r = sgResults.finish({ setting: level, value: score, hints: hints, attempt: { score: score } });
      document.getElementById('sgResultsLine').textContent = 'Score: ' + score + ' / 10' +
        (r.text ? ' · ' + r.text : ' · (Storage is blocked: nothing kept.)');
    });
  }

  // Keep the focus example outlined so the style is always visible
  var f = document.getElementById('focusDemo');
  if (f) f.classList.add('show-focus');

  // Fade-through example (Motion)
  var thr = document.getElementById('sgThrough');
  var VIEWS = [['Unit A · 3 activities', 'Science Practices'], ['Unit B · 4 activities', 'Cognition'], ['Any unit · 2 activities', 'Review Activities']];
  function thrFill(i) { thr.innerHTML = '<p class="hint" style="margin:0">' + VIEWS[i][0] + '</p><h3 style="margin:0">' + VIEWS[i][1] + '</h3>'; }
  if (thr) {
    thrFill(0);
    document.querySelector('.sg-through').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var i = +b.getAttribute('data-view');
      if (UI && UI.motion) UI.motion.through(thr, function () { thrFill(i); }); else thrFill(i);
    });
  }

  // Example mode pills and segmented controls: pressing one marks it pressed.
  document.querySelectorAll('#ui .modes, #ui .segmented').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });
})();
