/* Shows an item's figure or image, whichever it has: window.APPSYCH_VISUALS
 * Needs shared/figures.js loaded first (it draws the figures) and question-extras.css.
 *
 * APPSYCH_VISUALS.mount(container, item)
 *   item: a question (data/questions.js) or a term visual (data/term-visuals.js). Shows its `figure`
 *         (a graph drawn from data) or its `image` (a file) in `container`; empties and hides the
 *         container when it has neither, or when item is null. Call it on every render: the same
 *         item keeps what's there. A term visual with the status "draft" is marked "Draft".
 *   The container is <div class="q-figure" hidden></div>.
 *
 * image: { src, alt, caption? }
 *   src: the file's name in shared/images/ ("synapse.svg", "visual-cliff.webp"): a square SVG or
 *        WebP. With a slash in it, a path from the page instead.
 *   alt: what the image shows, for screen readers.
 *   The image sits on a light panel in both modes. An SVG file can't use the page's fonts, so its
 *   words are drawn as shapes.
 *   A click or tap on the image opens it large in a dialog; Escape, the close button or another click closes
 *   it. While it's open the page's own keys do nothing, and clocks keep running (APPSYCH_UI.pause doesn't
 *   count it): an enlarged image is still part of the question.
 */
window.APPSYCH_VISUALS = (function () {
  "use strict";
  var here = document.currentScript && document.currentScript.src;
  var FOLDER = here ? new URL("images/", here).href : "../../shared/images/";

  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function picture(image, later) {
    var img = make("img");
    if (later) img.loading = "lazy";   // set before src
    img.decoding = "async";
    img.width = img.height = 1024;     // square: holds its place while it loads
    img.alt = image.alt || "";
    img.src = image.src.indexOf("/") < 0 ? FOLDER + image.src : image.src;
    return img;
  }

  // The image at the window's size, in a dialog of its own over whatever is open
  function enlarge(image) {
    var d = make("dialog", "modal fig-view"), head = make("div", "modal-head"), close = make("button", "icon-btn"), panel = make("div", "fig-panel");
    d.setAttribute("aria-label", "Enlarged image");
    head.appendChild(make("p", "fig-view-caption", image.caption || ""));
    close.type = "button";
    close.title = "Close";
    close.setAttribute("aria-label", "Close the enlarged image");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>';
    head.appendChild(close);
    panel.appendChild(picture(image));
    d.appendChild(head);
    d.appendChild(panel);
    d.addEventListener("click", function (e) { if (!head.contains(e.target) || close.contains(e.target)) d.close(); });
    d.addEventListener("keydown", function (e) { e.stopPropagation(); });
    d.addEventListener("close", function () { setTimeout(function () { d.remove(); }, 300); });   // after it has faded out
    document.body.appendChild(d);
    d.showModal();
  }

  function buildImage(image, later) {
    var wrap = make("figure", "fig fig-image"), panel = make("div", "fig-panel"), zoom = make("button", "fig-zoom");
    zoom.type = "button";
    zoom.title = "Enlarge";
    zoom.setAttribute("aria-label", "Enlarge the image");
    zoom.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg>';
    zoom.addEventListener("click", function () { enlarge(image); });
    zoom.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    panel.appendChild(picture(image, later));
    panel.appendChild(zoom);
    wrap.appendChild(panel);
    if (image.caption) wrap.appendChild(make("figcaption", null, image.caption));
    return wrap;
  }

  function mount(container, item) {
    if (!container) return;
    var image = item && item.image, figure = item && !image ? item.figure : null;
    if (image && container.__visImage === image) return;
    container.__visImage = image || null;
    if (window.APPSYCH_FIGURES) APPSYCH_FIGURES.mount(container, figure);
    else { container.textContent = ""; container.hidden = true; }
    if (image) {
      container.appendChild(buildImage(image, !!item.terms));
      container.hidden = false;
    }
    var shown = container.querySelector(".fig");
    if (shown && item.terms && item.status === "draft" && !shown.querySelector(".fig-draft")) {
      shown.insertBefore(make("p", "fig-draft", "Draft"), shown.firstChild);
    }
  }

  return { mount: mount };
})();
