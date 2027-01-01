/* Hall of Illusions — an exhibit as a short run of questions, in its controls: APPSYCH_MUSEUM.guide(o)
 *
 * Load after registry.js. For a full-size exhibit with a card (registry.js, EXHIBIT card; BUILD CONTEXT, ctx.guide()).
 * One question at a time; answering it shows what happened, in words and in the picture, and Next goes on. Every question
 * and every answer takes the same room, so the picture never moves while they change.
 *   o.steps      [{ name, ask, choices: [text, …], right, told, show(i), enter() }, …]
 *                name: a word or two over the question; right: the index of the right choice, or null where any answer will
 *                do (what did you see?); told: what is said then, one text for all, or a list with one for each choice; enter() sets the
 *                picture for the question, show(i) changes it once choice i is made
 *   o.done(right, of)   the last Next: how many were right, of how many that have a right answer
 *   o.skip()     Skip was pressed
 *   o.say(text)  says it to a screen reader
 * What it returns: .el, to append to the controls; .start() from the first question; .at() { step, answered, right }; .pick(i) and .next(), as the
 * buttons do. Look: style.css (Questions). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var QUICK = 250;   // ms after a change in which a second click is passed over

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  M.guide = function (o) {
    var G = window.APPSYCH_UI && window.APPSYCH_UI.icons, asked = o.steps.filter(function (s) { return s.right != null; }).length;
    var box = el('div', 'guide'), name = el('p', 'guide-name'), body = el('div', 'guide-body'), panes = [], i = 0, answer = null, right = 0, since = 0;
    box.appendChild(name); box.appendChild(body);
    o.steps.forEach(function (s, n) {
      var ask = el('div', 'guide-pane guide-ask'), row = el('div', 'guide-choices'), q = el('p', 'guide-q', s.ask);
      q.id = 'guideQ' + n; row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', q.id);
      s.choices.forEach(function (c, k) { row.appendChild(button('btn ghost', c, function (e) { if (calm()) pick(k, e.detail === 0); })); });
      ask.appendChild(q); ask.appendChild(row); body.appendChild(ask);
      panes[n] = { ask: ask, told: s.choices.map(function (c, k) {
        var t = el('div', 'guide-pane guide-told'), p = el('p', 'guide-fb'), ok = k === s.right;
        if (s.right != null) {
          var m = el('span', 'guide-mark' + (ok ? ' ok' : '')); m.setAttribute('aria-hidden', 'true'); m.innerHTML = G ? G[ok ? 'check' : 'cross'] : '';
          p.appendChild(m); p.appendChild(el('strong', '', ok ? 'Right. ' : 'Not quite. '));
        }
        p.appendChild(document.createTextNode(typeof s.told === 'string' ? s.told : s.told[k]));
        t.appendChild(p); t.appendChild(button('btn', n + 1 < o.steps.length ? 'Next' : 'Finish', function (e) { if (calm()) next(e.detail === 0); }));
        body.appendChild(t); return t;
      }) };
    });
    box.appendChild(button('btn ghost guide-skip', 'Skip', function () { o.skip(); }));

    function calm() { return performance.now() - since > QUICK; }
    function on(pane) { Array.prototype.forEach.call(body.children, function (p) { p.classList.toggle('on', p === pane); }); since = performance.now(); }
    function show(n, focus) {
      var s = o.steps[n];
      i = n; answer = null;
      name.textContent = (n + 1) + ' / ' + o.steps.length + ' · ' + s.name;
      on(panes[n].ask);
      if (s.enter) s.enter();
      if (focus) panes[n].ask.querySelector('button').focus({ preventScroll: true });
      if (n && o.say) o.say(s.name + '. ' + s.ask);
    }
    function pick(k, focus) {
      if (answer != null) return;
      var s = o.steps[i], t = panes[i].told[k];
      answer = k; if (k === s.right) right++;
      on(t);
      if (s.show) s.show(k);
      if (focus) t.querySelector('button').focus({ preventScroll: true });
      if (o.say) o.say(t.querySelector('.guide-fb').textContent);
    }
    function next(focus) {
      if (answer == null) return;
      if (i + 1 < o.steps.length) show(i + 1, focus); else o.done(right, asked);
    }
    return { el: box, start: function () { right = 0; show(0, false); since = 0; }, at: function () { return { step: i, answered: answer, right: right }; }, pick: pick, next: next };
  };
})();
