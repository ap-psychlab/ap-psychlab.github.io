/* Condition the Cat: the game loop (APP.game), and the glue that turns the cat's actions into
 * machine events.
 *   onTick(fn)       fn(dt) every frame while the game runs; start()
 *   holdWhile(fn)    the loop stands still while fn() is true (an overlay, a popover, a hidden tab)
 *   perform(id)      ?dev: the cat does a station's action for its full length
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,bus=APP.bus,machine=APP.machine,cat=APP.cat,tools=APP.tools;
var game=(function(){
  var last=performance.now(),vs=[],hold=function(){return false};
  function frame(n){
    var dt=Math.min(.05,(n-last)/1000);last=n;
    if(!hold())vs.forEach(function(f){f(dt)});
    requestAnimationFrame(frame);
  }
  return{onTick:function(f){vs.push(f)},holdWhile:function(f){hold=f},start:function(){requestAnimationFrame(frame)},
    perform:function(id){var b=CFG.BEHAVIORS[id];return cat.play(b.animation,{dur:b.maxDuration})},
    step:function(dt){vs.forEach(function(f){f(dt)})}};
})();
game.onTick(cat.update);
game.onTick(tools.update);
game.onTick(machine.tick);

/* ================= glue: cat events -> machine, stepComplete -> cat.end ================= */
(function(){
  var CAT_EVT={pressButton:'buttonPressed',lieOnPad:'onPad',pawCrank:'crankTurn',pressSeesaw:'seesawPressed'},
      STEP_ACT={1:'pressButton',2:'lieOnPad',3:'pawCrank',4:'pressSeesaw'};
  cat.onAction(function(name,stage){var e=CAT_EVT[name];if(e)machine.catEvent(e,stage==='start',performance.now()/1000)});
  bus.on('stepComplete',function(n){cat.end('step '+n,STEP_ACT[n])});
})();
APP.game=game;
})();
