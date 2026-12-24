/* Condition the Cat: the ?dev panel (APP.debug): jump to a level's parts, run the whole machine by
 * itself or with a scripted cat, force poses, show the station zones, and the event log. Does
 * nothing without ?dev.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,NS=APP.NS,CFG=APP.config,DEBUG=APP.DEBUG,world=APP.world,machine=APP.machine,cat=APP.cat,ui=APP.ui,game=APP.game,levels=APP.levels,learning=APP.learning,view=APP.view;
var debug=(function(){
  if(!DEBUG)return{};
  $('#dbg').hidden=false;
  var rowP=$('#dbgPose'),rowA=$('#dbgAnch'),rowL=$('#dbgLevel'),A=CFG.ANCHORS,g=document.createElementNS(NS,'g'),rings={},hold=$('#dbgHold');
  function btn(row,label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);row.appendChild(b);return b}
  /* ---- levels ---- */
  btn(rowL,'Restart this level',function(){levels.start(levels.current()||1)});
  btn(rowL,'Finish this level',function(){if(!levels.current())levels.start(1);levels.finish()});
  btn(rowL,'Clear cooldowns',function(){APP.tools.clear()});
  /* ---- the whole machine: no level, the full scene, a live switch ---- */
  function whole(){if(levels.current()){levels.stop();cat.auto(false);cat.restart(CFG.FLOW.START.x,CFG.FLOW.START.y)}view.full();machine.live(true)}
  /* ---- poses and stations ---- */
  ['pressButton','lieOnPad','pawCrank','pressSeesaw','pawPlant','jumpBox','flinch','eat','wait','spin','sit','lay','lick'].forEach(function(p){
    btn(rowP,p,function(){cat.reset();if(CFG.POSES[p].dur)cat.play(p,{dur:hold.checked?Infinity:undefined});else cat.setPose(p)});
  });
  btn(rowP,'Release',function(){cat.release()});
  btn(rowA,'Whole scene',whole);
  Object.keys(A).forEach(function(k){btn(rowA,k,function(){whole();cat.auto(false);cat.reset();cat.walkTo(A[k].x,A[k].y)})});
  Object.keys(A).forEach(function(k){
    var c=document.createElementNS(NS,'rect'),t=document.createElementNS(NS,'text'),z=world.zone(k);
    c.setAttribute('x',z.x0);c.setAttribute('y',z.y0);c.setAttribute('width',z.x1-z.x0);c.setAttribute('height',z.y1-z.y0);
    t.setAttribute('x',A[k].x);t.setAttribute('y',k==='plant'||k==='box'?655:597);t.setAttribute('class','dbgt');
    g.appendChild(c);g.appendChild(t);rings[k]={c:c,t:t};
  });
  g.style.display='none';$('#dbgA').appendChild(g);
  $('#dbgShow').addEventListener('change',function(e){g.style.display=e.target.checked?'':'none'});
  /* ---- machine drills and the scripted cat ---- */
  var script={on:false,h:[]};
  function later(ms,fn){script.h.push(setTimeout(fn,ms))}
  function tryDo(id,n){if(!script.on||game.perform(id)||n<=0)return;later(250,function(){tryDo(id,n-1)})}
  machine.onPhase(function(p){
    if(p==='reset'){script.h.forEach(clearTimeout);script.h=[];return}
    if(!script.on)return;
    if(p==='launch'&&machine.toggle(1))later(Math.max(0,CFG.BALL_TO_GATE-5)*1000,function(){tryDo('pad',40)});
    if(p==='bucket'&&machine.toggle(2))tryDo('crank',40);
    if(p==='funnel'&&machine.toggle(3))later(1500,function(){tryDo('seesaw',40)});
  });
  document.querySelectorAll('.drill').forEach(function(b){b.addEventListener('click',function(){
    var n=+b.dataset.n;whole();machine.run(n);
    if(script.on&&n===1){
      if(machine.toggle(0))tryDo('button',40);
      else machine.abort(1,'Step 1 fails: the cat never flips the switch, so the machine never starts.');
    }
  })});
  Object.keys(CFG.BEHAVIORS).forEach(function(id){btn($('#dbgDo'),id,function(){whole();game.perform(id)})});
  $('#dbgScript').addEventListener('change',function(e){script.on=e.target.checked});
  /* ---- readout ---- */
  game.onTick(function(){
    var s=cat.state(),k,n,on,r,a=learning.all();
    for(k in A){n=cat.nearTime(k);on=n>0;r=rings[k];
      r.c.setAttribute('style','fill:'+(on?'var(--sage)':'none')+';fill-opacity:.4;stroke:var(--error);stroke-width:2;'+(on?'':'stroke-dasharray:5 4'));
      r.t.textContent=k+(on?' near '+n.toFixed(1)+'s':'')}
    $('#dbgInfo').textContent='level: '+(levels.current()||'none')+'   learned: '+(Object.keys(a).map(function(x){return x+' '+a[x]}).join(', ')||'nothing')+
      '\npose: '+s.pose+(s.act?'   action: '+s.act.name+' / '+s.act.stage:'')+'\nx: '+s.x.toFixed(0)+'   y: '+s.y.toFixed(0)+
      '\nlaser: '+(s.L.on?'on at '+s.L.x.toFixed(0)+', '+s.L.y.toFixed(0)+(s.eng?' (cat follows)':' (cat ignores it)'):'off')+'\n'+machine.info();
  });
  return{whole:whole};
})();
APP.debug=debug;
})();
