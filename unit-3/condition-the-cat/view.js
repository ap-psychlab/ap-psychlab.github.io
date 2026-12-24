/* Condition the Cat: the part of the scene that shows (APP.view).
 *   view.level(x)      a level's close-up, from this x (config.VIEW.LEVEL)
 *   view.full()        the whole scene
 *   view.box()         { x, y, w, h } showing now, in scene units
 *   view.k()           px per scene unit
 *   view.px(x, y)      a scene point in px from #scene's top left corner
 *   view.at(e)         a pointer event's place in the scene, kept inside it
 * The cat is kept inside a level's view (cat.bounds).
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,clamp=APP.clamp,V=APP.config.VIEW;
var view=(function(){
  var svg=$('#m'),scene=$('#scene'),b=V.FULL;
  function set(v){b=v;svg.setAttribute('viewBox',[v.x,v.y,v.w,v.h].join(' '));scene.style.setProperty('--ar',(v.w/v.h).toFixed(4))}
  function k(){return svg.getBoundingClientRect().width/b.w}
  return{
    level:function(x){set({x:x,y:V.LEVEL.y,w:V.LEVEL.w,h:V.LEVEL.h});APP.cat.bounds(x+V.EDGE,x+V.LEVEL.w-V.EDGE)},
    full:function(){set(V.FULL);APP.cat.bounds(APP.config.WORLD.fx[0],APP.config.WORLD.fx[1])},
    box:function(){return b},k:k,
    px:function(x,y){var r=svg.getBoundingClientRect(),s=scene.getBoundingClientRect(),q=r.width/b.w;return{x:r.left-s.left+(x-b.x)*q,y:r.top-s.top+(y-b.y)*q}},
    at:function(e){var r=svg.getBoundingClientRect();return[b.x+clamp((e.clientX-r.left)/r.width,0,1)*b.w,b.y+clamp((e.clientY-r.top)/r.height,0,1)*b.h]}
  };
})();
APP.view=view;
})();
