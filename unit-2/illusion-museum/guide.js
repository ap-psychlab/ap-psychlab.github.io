/* Hall of Illusions — an exhibit as a short run of questions, in its controls: APPSYCH_MUSEUM.guide(o)
 *
 * Load after registry.js. For an exhibit with a card (registry.js, EXHIBIT card; BUILD CONTEXT, ctx.guide()).
 * One question at a time, about what the player sees, so any answer will do. An answer goes straight on to the next question, and
 * nothing says what's behind it until the last is answered. Every question takes the same room, so the picture never moves.
 *   o.steps      [{ name, ask, choices: [text, …], enter() }, …]
 *                name: a word or two over the question, numbered if there's more than one; enter() sets the picture for it
 *   o.done(answers)   the last has been answered: what was chosen, as the choices' own words
 *   o.say(text)  says it to a screen reader
 * What it returns: .el, to append to the controls; .start() from the first question; .at() { step, answers }; .pick(i), as the
 * buttons do. Look: style.css (Questions). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var QUICK = 250;   // ms after a change in which a second click is passed over

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  M.guide = function (o) {
    var box = el('div', 'guide'), name = el('p', 'guide-name'), body = el('div', 'guide-body'), panes = [], i = 0, answers = [], since = 0;
    box.appendChild(name); box.appendChild(body);
    o.steps.forEach(function (s, n) {
      var ask = el('div', 'guide-pane'), row = el('div', 'guide-choices'), q = el('p', 'guide-q', s.ask);
      q.id = 'guideQ' + n; row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', q.id);
      s.choices.forEach(function (c, k) { row.appendChild(button('btn ghost', c, function (e) { if (performance.now() - since > QUICK) pick(k, e.detail === 0); })); });
      ask.appendChild(q); ask.appendChild(row); body.appendChild(ask); panes[n] = ask;
    });

    function show(n, focus) {
      var s = o.steps[n];
      i = n;
      name.textContent = (o.steps.length > 1 ? (n + 1) + ' / ' + o.steps.length + ' · ' : '') + s.name;
      panes.forEach(function (p, k) { p.classList.toggle('on', k === n); });
      since = performance.now();
      s.enter();
      if (focus) panes[n].querySelector('button').focus({ preventScroll: true });
      if (n && o.say) o.say(s.name + '. ' + s.ask);
    }
    function pick(k, focus) {
      answers[i] = o.steps[i].choices[k];
      if (i + 1 < o.steps.length) show(i + 1, focus); else o.done(answers.slice());
    }
    return { el: box, start: function () { answers = []; show(0, false); since = 0; }, at: function () { return { step: i, answers: answers.slice() }; }, pick: pick };
  };
})();
