/* Condition the Cat: start. The game's code is in the files index.html loads before this one
 * (config.js's header lists them).
 *
 * Test options:
 *   ?dev         the debug panel (debug.js)
 *   ?seed=<n>    the cat's own choices repeat exactly
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT;
APP.game.start();APP.flow.init();
})();
