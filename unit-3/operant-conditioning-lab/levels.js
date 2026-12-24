/* Operant Conditioning Lab: the levels (APP.levels): the strip above the scene, and starting, running and
 * finishing a level.
 *   levels.add(level)     a level file registers itself
 *   levels.start(n)       start (or replay) level n; levels.begin() starts the first one not done
 *   levels.next()         the level after this one, or null
 *   levels.finish()       a level calls it when its goal is met: its cards follow
 *   levels.act(fn)        plays a "What if?" in the scene, then calls fn
 *   levels.stop()         no level running
 *   levels.watching()     a "What if?" is playing: the hand moves by itself
 *   levels.over()         the level's goal is met (its cards are up, or it has ended)
 *   levels.level()        the level object running now; levels.current() its number; levels.part(n) level n's
 *   levels.isDone(n), levels.markDone(n), levels.clear() (nothing done, nothing saved), levels.paint()
 *
 * A level is { n, actor, goal, hint, items(), start(ctx), tick(dt), took(id), use(id, o), target(),
 *   carry(), stop(), draw(ctx2d, front), whatIf(done), cards(ctx), busy() }
 *   actor     its animal's id; the others rest in their places, asleep until their level is done
 *   hint      the line under the scene: how to use what it offers
 *   items     what the hand can pick up; took, use, target and carry are the hand's calls (hand.js)
 *   draw      what it adds to the canvas, behind the animals and (front) over them
 *   cards     the cards after it (checkpoint.js's header); a level without cards ends itself
 *   busy      true while leaving would lose something; without it, any behavior with a rung does
 *   ctx       { after(seconds, fn), clear() }: a timer on the game's own clock, dropped when the
 *             level stops
 * The finished levels are saved on the device (config.SAVE), except under ?dev and ?seed.
 * ?level=<1 to 4, or finale> opens that level for the visit, with the ones before it counted as
 * done; nothing is saved or read from the save in that visit.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,CFG=APP.config,bus=APP.bus,hand=APP.hand,meters=APP.meters,coach=APP.coach,learning=APP.learning,view=APP.view,machine=APP.machine,game=APP.game,stage=APP.stage,crew=APP.crew,UI=window.APPSYCH_UI;
var levels=(function(){
  var L={},cur=null,done={},timers=[],watching=false,over=false,strip=$('#levels'),chips={},
      LINK=(function(){var v=new URLSearchParams(location.search).get('level'),n=v==='finale'?5:+v;return n>=1&&n<=5&&n===Math.floor(n)&&(v==='finale'||n<5)?n:0})(),
      SAVES=!APP.DEBUG&&!APP.SEEDED&&!LINK,
      LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var ctx={
    after:function(s,f){timers.push({t:s,f:f})},
    clear:function(){timers=[]}
  };
  if(SAVES)(UI.store.get(CFG.SAVE,[])||[]).forEach(function(n){if(typeof n==='number')done[n]=true});
  for(var q=1;q<LINK;q++)done[q]=true;
  function save(){if(SAVES)UI.store.set(CFG.SAVE,CFG.LEVELS.map(function(d){return d.n}).filter(function(n){return done[n]}))}
  CFG.LEVELS.forEach(function(d){
    var li=document.createElement('li'),b=document.createElement('button'),m=document.createElement('span'),t=document.createElement('span');
    b.type='button';b.className='lv state-layer'+(d.finale?' fin':'');m.className='lvn';t.className='lvt';t.textContent=d.name;
    b.appendChild(m);b.appendChild(t);li.appendChild(b);strip.appendChild(li);
    b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')!=='true'&&!APP.flow.locked())APP.flow.jump(d.n)});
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
  function awake(){var o={};CFG.LEVELS.forEach(function(d){var l=L[d.n];if(l&&l.actor&&(done[d.n]||(cur&&cur.n===d.n)))o[l.actor]=true});return o}
  function stop(){
    if(cur&&cur.stop)cur.stop();
    cur=null;timers=[];watching=false;over=false;$('#scene').classList.remove('watch');meters.reset();hand.items([]);hand.on(false);$('#runBtn').hidden=true;learning.reset();coach.goal('');coach.say('');
    stage.release();stage.click(false);
  }
  function start(n){
    if(!L[n])return;
    stop();cur=L[n];
    machine.live(false);machine.reset();
    view.glide(cur.finale?0:n,.9);
    coach.goal(cur.goal);$('#howLine').textContent=cur.hint||'';
    stage.homeAll(cur.finale?{pigeon:1,cat:1,dog:1,robot:1}:awake());meters.follow(cur.actor?crew.get(cur.actor):null);
    cur.start(ctx);hand.items(cur.items?cur.items():[]);
    paint();APP.flow.refresh();bus.emit('levelStart',n);
  }
  function finish(){
    if(!cur||over)return;
    over=true;done[cur.n]=true;save();hand.on(false);paint();bus.emit('levelDone',cur.n);
    if(cur.cards)APP.checkpoint.open(cur,ctx);
  }
  function act(fn){
    timers=[];watching=true;hand.items(cur.items?cur.items():[]);$('#scene').classList.add('watch');APP.flow.refresh();
    cur.whatIf(function(){watching=false;$('#scene').classList.remove('watch');APP.flow.refresh();fn()});
  }
  game.onTick(function(dt){
    var i,t,due;
    if(!cur)return;
    if(cur.tick)cur.tick(dt);
    hand.update(dt);if(!cur)return;
    for(i=0;i<timers.length;i++)timers[i].t-=dt;
    due=timers.filter(function(x){return x.t<=0});timers=timers.filter(function(x){return x.t>0});
    for(i=0;i<due.length;i++){t=due[i];t.f()}
  });
  return{
    add:function(l){L[l.n]=l},start:start,stop:stop,finish:finish,act:act,
    begin:function(){var n=1;while(done[n]&&L[n+1])n++;start(n)},
    next:function(){return cur&&L[cur.n+1]?cur.n+1:null},
    watching:function(){return watching},
    level:function(){return cur},current:function(){return cur&&cur.n},over:function(){return over},
    part:function(n){return L[n]},isDone:function(n){return !!done[n]},any:function(){for(var k in done)return true;return false},
    markDone:function(n){done[n]=true;save();paint()},clear:function(){done={};save();paint()},paint:paint
  };
})();
APP.levels=levels;
})();
