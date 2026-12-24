/* Operant Conditioning Lab: the two lines around the scene (APP.coach).
 *   coach.goal(text)   above the scene: what the level asks for
 *   coach.say(text)    below it: what just happened, one sentence or two
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$;
function put(el,t){t=t||'';if(el.textContent!==t)el.textContent=t}
APP.coach={
  goal:function(t){put($('#goal'),t)},
  say:function(t){put($('#coach'),t)}
};
})();
