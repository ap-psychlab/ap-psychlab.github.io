/* Terms' visuals: window.APPSYCH_TERM_VISUALS
 * One entry per visual: a figure (a graph drawn on the page from data) or an image (a file in
 * shared/images/) that is shown with a term's definition. A question's visual is in the question itself
 * (questions.js).
 * id: lowercase-hyphenated; never renamed once used. An image's file has the same name.
 * status: required: "draft", "active" or "omitted" (retired: kept, so its id stays reserved). Pages show
 *   active ones only; with ?dev in the address, drafts too, marked "Draft".
 * terms: the ids (terms.js) of every term it is shown with. A term may have more than one visual; they show
 *   in this file's order.
 * Then exactly one of:
 * figure: data for a graph; the format is described at the top of shared/figures.js.
 * image: { src, alt, caption? }; described at the top of shared/visuals.js.
 * Pages read a term's visuals through APPSYCH_TOPICS.termVisuals(termId) and show each with
 * APPSYCH_VISUALS.mount. A page that doesn't load this file shows none.
 */
window.APPSYCH_TERM_VISUALS = [
];
