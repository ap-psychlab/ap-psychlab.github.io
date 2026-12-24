/* Operant Conditioning Lab: start. The game's code is in the files index.html loads before this one
 * (config.js's header lists them).
 *
 * Options:
 *   ?level=<n>   1 to 4, or finale: opens that level for the visit (levels.js)
 * Test options:
 *   ?dev         the debug panel (debug.js); nothing is saved
 *   ?seed=<n>    the animals' own choices repeat exactly; nothing is saved
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT;
APP.game.start();APP.flow.init();
})();
