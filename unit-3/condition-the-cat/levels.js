/* Condition the Cat: the levels (APP.levels): the strip above the scene, and starting, running and
 * finishing a level.
 *   levels.add(level)     a level file registers itself
 *   levels.start(n)       start (or replay) level n; levels.begin() starts over from level 1
 *   levels.next()         the level after this one, or null while there isn't one
 *   levels.finish()       a level calls it when its goal is met: its cards follow
 *   levels.act(fn)        plays a "What if?" in the scene, then calls fn
 *   levels.stop()         no level running (a whole machine run)
 *   levels.watching()     a "What if?" is playing: the laser and tools are off
 *   levels.calm()         nothing is happening that a thought bubble would distract from
 *   levels.current(), levels.isDone(n), levels.markDone(n)
 *
 * A level is { n, x, goal, tools: [names], start(ctx), tick(dt), tool(name), stop(), calm(),
 *   whatIf(done), cards(ctx) }
 *   x         the left edge of its view (config.VIEW.LEVEL)
 *   cards     the cards after it (checkpoint.js's header)
 *   ctx       { after(seconds, fn), clear() }: a timer on the game's own clock, dropped when the
 *             level stops
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,CFG=APP.config,bus=APP.bus,cat=APP.cat,tools=APP.tools,meters=APP.meters,coach=APP.coach,learning=APP.learning,view=APP.view,machine=APP.machine,game=APP.game,UI=window.APPSYCH_UI;
var levels=(function(){
  var L={},cur=null,done={},timers=[],watching=false,over=false,strip=$('#levels'),chips={},
      LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var ctx={
    after:function(s,f){timers.push({t:s,f:f})},
    clear:function(){timers=[]}
  };
  CFG.LEVELS.forEach(function(d){
    var li=document.createElement('li'),b=document.createElement('button'),m=document.createElement('span'),t=document.createElement('span');
    b.type='button';b.className='lv state-layer'+(d.finale?' fin':'');m.className='lvn';t.className='lvt';t.textContent=d.name;
    b.appendChild(m);b.appendChild(t);li.appendChild(b);strip.appendChild(li);
    b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')!=='true'&&!APP.flow.locked())start(d.n)});
    chips[d.n]={b:b,m:m,d:d};
  });
  function isOpen(n){return !!L[n]&&(n===1||!!done[n]||!!done[n-1])}
  function paint(){
    CFG.LEVELS.forEach(function(d){
      var c=chips[d.n],here=!!cur&&cur.n===d.n,open=isOpen(d.n),nm=d.finale?'Finale':'Level '+d.n+', '+d.name;
      c.b.classList.toggle('here',here);c.b.classList.toggle('done',!!done[d.n]);
      if(here)c.b.setAttribute('aria-current','step');else c.b.removeAttribute('aria-current');
      c.b.setAttribute('aria-disabled',open?'false':'true');
      c.b.setAttribute('aria-label',nm+(done[d.n]?', done':'')+(open?'':', not open yet'));
      c.m.textContent='';
      if(done[d.n])c.m.appendChild(UI.glyph('check'));
      else if(!open){var s=document.createElement('span');s.className='glyph';s.setAttribute('aria-hidden','true');s.innerHTML=LOCK;c.m.appendChild(s)}
      else c.m.textContent=d.finale?'':d.n;
    });
  }
  function stop(){
    if(cur&&cur.stop)cur.stop();
    cur=null;timers=[];watching=false;over=false;$('#scene').classList.remove('watch');meters.reset();tools.reset();tools.show([]);learning.reset();coach.goal('');coach.say('');
  }
  function start(n){
    if(!L[n])return;
    stop();cur=L[n];
    machine.live(false);machine.reset();view.level(cur.x);tools.show(cur.tools);coach.goal(cur.goal);
    cat.auto(true);cur.start(ctx);
    paint();APP.flow.refresh();bus.emit('levelStart',n);
  }
  function finish(){
    if(!cur||over)return;
    over=true;done[cur.n]=true;tools.show([]);paint();bus.emit('levelDone',cur.n);
    APP.checkpoint.open(cur,ctx);
  }
  function act(fn){
    timers=[];watching=true;$('#scene').classList.add('watch');APP.flow.refresh();
    cur.whatIf(function(){watching=false;$('#scene').classList.remove('watch');APP.flow.refresh();fn()});
  }
  game.onTick(function(dt){
    var i,t,due;
    if(!cur)return;
    if(cur.tick)cur.tick(dt);
    for(i=0;i<timers.length;i++)timers[i].t-=dt;
    due=timers.filter(function(x){return x.t<=0});timers=timers.filter(function(x){return x.t>0});
    for(i=0;i<due.length;i++){t=due[i];t.f()}
  });
  bus.on('tool',function(name){if(cur&&!over&&cur.tool)cur.tool(name)});
  return{
    add:function(l){L[l.n]=l},start:start,stop:stop,finish:finish,act:act,
    begin:function(){done={};start(1)},
    next:function(){return cur&&L[cur.n+1]?cur.n+1:null},
    watching:function(){return watching},calm:function(){return !!cur&&!over&&!watching&&(!cur.calm||cur.calm())},
    current:function(){return cur&&cur.n},isDone:function(n){return !!done[n]},markDone:function(n){done[n]=true;paint()},paint:paint
  };
})();
APP.levels=levels;
})();
