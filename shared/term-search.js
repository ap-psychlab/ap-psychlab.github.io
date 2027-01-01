/* Searching terms by name, misspellings included: window.APPSYCH_TERM_SEARCH
 *
 * Used by Term Browser and the "Choose terms" dialog (term-picker.js). No other file needed; load it
 * before the script that uses it:
 *   <script src="../../shared/term-search.js" defer></script>
 *
 *   var S = APPSYCH_TERM_SEARCH;
 *   var q = S.query(input.value);     what was typed, ready to compare; "" when there's nothing to look for
 *   S.inName(term, q)                 true when q is in the term's name or an alias
 *   S.close(terms, input.value)       for a search that found nothing: the terms found by a searchNames
 *                                     entry, or else the closest names (below)
 *
 *   To mark matches in a text:
 *   var low = S.norm(text);           lowercase, straight quotes; as long as text, so positions agree
 *   S.find(low, q, from)              the first match from a position on: { at, end } in text, or null
 *
 * What query() and find() ignore: capitals, periods ("vs", "vs."), the kind of apostrophe, and a final
 *   "s" or "es" on what was typed (names are singular).
 *
 * close(terms, text) returns null, or { spelled, hits: { <term id>: q } }, where q is the spelling found
 *   in that term's name or an alias, ready for find().
 *   - First, the terms' searchNames (terms.js), which are never shown: when what was typed is in one,
 *     from the start of a word, those terms are the hits, spelled is true and q is what was typed.
 *     Hyphens, slashes and apostrophes don't matter there ("fight or flight").
 *   - Words are compared one by one, in order, with the words of each name. The last one typed may be
 *     only the start of a word.
 *   - A slip is one letter added, left out, changed or swapped with the next. What was typed may have
 *     one for every 5 letters in all its words together (so none under 5), with at most two in a word.
 *     The start of a word may have slips only from 6 letters up, and its first letter must be right.
 *   - The spelling with the fewest slips wins, a whole word before the start of one; more than one can
 *     tie. The hits are the terms a search for that spelling finds.
 *   - spelled: true when there are no slips, only different punctuation ("long term memory").
 *   - A single word that is in one of the terms' definitions isn't a misspelling: null.
 *   Pass every term being searched, not only the ones on show, and call it only when none of them
 *   matches: a correctly spelled term must never bring up another one.
 */
window.APPSYCH_TERM_SEARCH = (function () {
  "use strict";

  function norm(s) { return String(s).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"'); }
  function singular(w) { var stem = w.replace(/(es|s)$/, ""); return stem.length >= 3 ? stem : w; }
  function query(text) { return singular(norm(text).replace(/\./g, "").trim()); }
  function names(t) { return [t.term].concat(t.aliases || []); }

  // q has no periods; the text's are skipped, and the match still covers the original text.
  function find(low, q, from) {
    if (!q) return null;
    for (var at = low.indexOf(q.charAt(0), from || 0); at !== -1; at = low.indexOf(q.charAt(0), at + 1)) {
      for (var i = at, n = 0; i < low.length && n < q.length; i++) {
        if (low.charAt(i) === q.charAt(n)) n++;
        else if (low.charAt(i) !== ".") break;
      }
      if (n === q.length) return { at: at, end: i };
    }
    return null;
  }
  function inName(t, q) { return names(t).some(function (name) { return !!find(norm(name), q); }); }

  // A searchNames entry, or what was typed, with only spaces between words and none of the apostrophes
  function plain(s) { return " " + norm(s).replace(/['.]/g, "").replace(/[\s\/-]+/g, " ").trim(); }
  function inSearchNames(t, q) { return (t.searchNames || []).some(function (name) { return plain(name).indexOf(q) !== -1; }); }

  /* ---------- Misspellings ---------- */
  // The words of norm()ed text without periods, as { w, at, end }; w has no apostrophes
  function words(low) {
    var out = [], re = /[a-z0-9']+/g, m;
    while ((m = re.exec(low))) { var w = m[0].replace(/'/g, ""); if (w) out.push({ w: w, at: m.index, end: re.lastIndex }); }
    return out;
  }
  // How many slips the typed words may have between them
  function allowed(typed) { return Math.floor(typed.join("").length / 5); }

  // The slips between what was typed and a word, or Infinity when there are more than max.
  // start: what was typed may be only the word's beginning (half a slip more, unless it's exact).
  function slips(typed, word, max, start) {
    if (typed === word || (start && word.indexOf(typed) === 0)) return 0;
    if (!max || typed.length - word.length > max || (!start && word.length - typed.length > max)) return Infinity;
    var before, last = [], row, i, j;
    for (j = 0; j <= word.length; j++) last.push(j);
    for (i = 1; i <= typed.length; i++) {
      row = [i];
      for (j = 1; j <= word.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
      }
      before = last; last = row;
    }
    var n = last[word.length];
    if (start && typed.length >= 6 && typed[0] === word[0]) {
      var least = Math.min.apply(null, last);
      if (least <= max) n = Math.min(n, least + 0.5);
    }
    return n <= max + 0.5 ? n : Infinity;
  }
  function wordSlips(typed, word, max, start) {
    var stem = singular(typed);
    return Math.min(slips(typed, word, max, start), stem === typed ? Infinity : slips(stem, word, max, start));
  }

  function close(terms, text) {
    var typedName = query(text), listed = {}, q = plain(typedName);
    if (q !== " ") terms.forEach(function (t) { if (inSearchNames(t, q)) listed[t.id] = typedName; });
    if (Object.keys(listed).length) return { spelled: true, hits: listed };

    var clean = function (x) { return norm(x).replace(/\./g, ""); };
    var typed = words(clean(text)).map(function (x) { return x.w; }), spellings = [];
    if (!typed.length) return null;
    if (typed.length === 1 && terms.some(function (t) {
      return words(clean(t.definition || "")).some(function (x) { return x.w === typed[0]; });
    })) return null;

    var max = allowed(typed), best = max + 0.5;   // the fewest slips so far; the half is slips()'s
    var counted = {};   // "<which typed word> <word>": its slips
    function count(i, word) {
      var key = i + " " + word;
      return key in counted ? counted[key] : (counted[key] = wordSlips(typed[i], word, Math.min(max, 2), i === typed.length - 1));
    }
    terms.forEach(function (t) {
      names(t).forEach(function (name) {
        var low = clean(name), parts = words(low);
        for (var p = 0; p + typed.length <= parts.length; p++) {
          var total = 0;
          for (var i = 0; i < typed.length && total <= best; i++) total += count(i, parts[p + i].w);
          if (total > best) continue;
          if (total < best) { best = total; spellings = []; }
          var found = low.slice(parts[p].at, parts[p + typed.length - 1].end);
          if (spellings.indexOf(found) === -1) spellings.push(found);
        }
      });
    });
    if (!spellings.length) return null;
    var hits = {};
    terms.forEach(function (t) {
      var q = spellings.filter(function (x) { return inName(t, x); })[0];
      if (q) hits[t.id] = q;
    });
    return { spelled: best === 0, hits: hits };
  }

  return { norm: norm, query: query, find: find, inName: inName, close: close };
})();
