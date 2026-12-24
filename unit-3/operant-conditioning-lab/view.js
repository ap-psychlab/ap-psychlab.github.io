/* Operant Conditioning Lab: the part of the scene that shows (APP.view).
 *   view.level(n)      level n's close-up (config.VIEW.LEVEL)
 *   view.full()        the whole scene
 *   view.glide(n, seconds, done)   moves there smoothly (n: a level, or 0 for the whole scene); at
 *                      once under reduced motion
 *   view.box()         { x, y, w, h } showing now, in scene units
 *   view.k()           px per scene unit
 *   view.px(x, y)      a scene point in px from #scene's top left corner
 *   view.at(event)     where a pointer event is, in scene units
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,V=APP.config.VIEW;
var view=(function(){
  var svg=$('#m'),scene=$('#scene'),b=V.FULL,id=0;
  function set(v){b=v;svg.setAttribute('viewBox',[v.x,v.y,v.w,v.h].join(' '));scene.style.setProperty('--ar',(v.w/v.h).toFixed(4))}
  function jump(v){id++;set(v)}
  function of(n){return n?V.LEVEL[n]:V.FULL}
  return{
    level:function(n){jump(of(n))},
    full:function(){jump(V.FULL)},
    glide:function(n,sec,done){
      var a=b,to=of(n),me=++id,t0=performance.now();
      if(APP.RM||(a.x===to.x&&a.w===to.w)){set(to);if(done)done();return}
      (function f(t){
        if(me!==id)return;
        var p=Math.min(1,Math.max(0,(t-t0)/(sec*1000))),e=p<.5?4*p*p*p:1-Math.pow(2-2*p,3)/2,q=e,w;
        if(Math.abs(a.w-to.w)>60){w=a.w*Math.pow(to.w/a.w,e);q=(a.w-w)/(a.w-to.w)}   /* a zoom at an even rate */
        set({x:a.x+(to.x-a.x)*q,y:a.y+(to.y-a.y)*q,w:a.w+(to.w-a.w)*q,h:a.h+(to.h-a.h)*q});
        if(p<1)requestAnimationFrame(f);else{set(to);if(done)done()}
      })(t0);
    },
    box:function(){return b},k:function(){return svg.getBoundingClientRect().width/b.w},
    px:function(x,y){var r=svg.getBoundingClientRect(),s=scene.getBoundingClientRect(),q=r.width/b.w;return{x:r.left-s.left+(x-b.x)*q,y:r.top-s.top+(y-b.y)*q}},
    at:function(e){var r=svg.getBoundingClientRect(),q=b.w/r.width;return{x:b.x+(e.clientX-r.left)*q,y:b.y+(e.clientY-r.top)*q}}
  };
})();
APP.view=view;
})();
