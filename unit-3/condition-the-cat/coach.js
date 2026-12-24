/* Condition the Cat: the two lines around the scene (APP.coach).
 *   coach.goal(text)   above the scene: what the level asks for
 *   coach.say(text)    below it: what just happened, one sentence or two
 *   coach.fill(text)   {cat} becomes the cat's name
 *   coach.refresh()    write both again (the cat changed)
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,CFG=APP.config,g='',c='';
function fill(t){return String(t).replace(/\{cat\}/g,CFG.CATS[APP.flow.catId()].name)}
function put(el,t){t=fill(t);if(el.textContent!==t)el.textContent=t}
APP.coach={
  fill:fill,
  goal:function(t){g=t||'';put($('#goal'),g)},
  say:function(t){c=t||'';put($('#coach'),c)},
  refresh:function(){put($('#goal'),g);put($('#coach'),c)}
};
})();
