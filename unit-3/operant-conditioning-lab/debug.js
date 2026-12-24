/* Operant Conditioning Lab: the ?dev panel (APP.debug): start any level, finish the one running, and
 * play any animal's move.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,CFG=APP.config,crew=APP.crew,levels=APP.levels;
if(!APP.DEBUG)return;
$('#dbg').hidden=false;
function btn(row,label,fn){var b=document.createElement('button');b.type='button';b.className='small';b.textContent=label;b.addEventListener('click',fn);$(row).appendChild(b)}
CFG.LEVELS.forEach(function(d){btn('#dbgLevel','Start '+(d.finale?'the finale':'level '+d.n),function(){for(var i=1;i<d.n;i++)levels.markDone(i);levels.start(d.n)})});
btn('#dbgLevel','Finish this level',function(){levels.finish()});
crew.each(function(a){Object.keys(a.model.dur).forEach(function(m){btn('#dbgDo',a.id+': '+m,function(){a.sleep(false);a.go(m,{})})})});
APP.game.onTick(function(){
  var t='';crew.each(function(a){t+=a.id+': '+a.st+(a.act?' '+a.act:'')+(a.asleep?' (asleep)':'')+'  x '+a.P.x.toFixed(0)+'\n'});
  $('#dbgInfo').textContent=t+'learned: '+JSON.stringify(APP.learning.all());
});
})();
