/* The notice on questions that haven't been reviewed yet: window.APPSYCH_QUESTION_NOTICE
 *
 * APPSYCH_QUESTION_NOTICE.mount(container, q)
 *   Shows the notice in `container` while the question's status is "draft", and empties and
 *   hides the container otherwise (reviewed, or no question). Call it on every render.
 *
 * Every question game shows it: <p class="q-notice" id="qNotice" hidden></p> as the last thing in
 * the question card, after the explanation, so it never comes between the question and its
 * choices. Its look is in question-extras.css. Questions only, not terms. The wording is only here.
 */
window.APPSYCH_QUESTION_NOTICE = (function () {
  "use strict";
  var TEXT = "Written with AI and not yet reviewed by a teacher.";

  function mount(container, q) {
    if (!container) return;
    var draft = !!q && q.status === "draft";
    container.textContent = draft ? TEXT : "";
    container.hidden = !draft;
  }

  return { mount: mount };
})();
