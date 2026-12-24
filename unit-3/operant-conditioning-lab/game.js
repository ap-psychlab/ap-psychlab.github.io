/* Operant Conditioning Lab: the game loop (APP.game).
 *   Its clock (APP.clock.t, seconds of play) stops while it is held.
 *   onTick(fn)       fn(dt) every frame while the game runs; start()
 *   holdWhile(fn)    the loop stands still while fn() is true (an overlay, a popover, a hidden tab)
 *   step(dt)         one frame by hand (tests)
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT;
var game=(function(){
  var last=performance.now(),vs=[],hold=function(){return false},stopped=false;
  function run(dt){APP.clock.t+=dt;vs.forEach(function(f){f(dt)})}
  function frame(n){
    var dt=Math.min(.05,(n-last)/1000);last=n;
    if(!stopped){if(!hold())run(dt);APP.stage.draw()}
    requestAnimationFrame(frame);
  }
  return{onTick:function(f){vs.push(f)},holdWhile:function(f){hold=f},start:function(){requestAnimationFrame(frame)},
    stop:function(v){stopped=v!==false},
    step:function(dt){run(dt);APP.stage.draw()}};
})();
game.onTick(APP.crew.update);
game.onTick(APP.machine.tick);
APP.game=game;
})();
