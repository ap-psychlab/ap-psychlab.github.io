/* Condition the Cat: the part of the scene that shows (APP.view).
 *   view.level(n)      level n's close-up (config.VIEW.LEVEL)
 *   view.full()        the whole scene
 *   view.box()         { x, y, w, h } showing now, in scene units
 *   view.k()           px per scene unit
 *   view.px(x, y)      a scene point in px from #scene's top left corner
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,V=APP.config.VIEW;
var view=(function(){
  var svg=$('#m'),scene=$('#scene'),b=V.FULL;
  function set(v){b=v;svg.setAttribute('viewBox',[v.x,v.y,v.w,v.h].join(' '));scene.style.setProperty('--ar',(v.w/v.h).toFixed(4))}
  function k(){return svg.getBoundingClientRect().width/b.w}
  return{
    level:function(n){set(V.LEVEL[n])},
    full:function(){set(V.FULL)},
    box:function(){return b},k:k,
    px:function(x,y){var r=svg.getBoundingClientRect(),s=scene.getBoundingClientRect(),q=r.width/b.w;return{x:r.left-s.left+(x-b.x)*q,y:r.top-s.top+(y-b.y)*q}}
  };
})();
APP.view=view;
})();
