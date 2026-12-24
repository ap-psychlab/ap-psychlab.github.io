/* Condition the Cat: thought bubbles over the cat (APP.bubbles): flavor, never instructions.
 *   reset()       a new game
 *   react(tool)   the cat thinks something about the tool that was just used, a moment later
 *   hush()        put the bubble away (something is about to happen)
 *   now()         ?dev: one straight away
 * A timed bubble waits for a calm moment (APP.levels.calm). Lines and timing are config.BUBBLES.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,lerp=APP.lerp,clamp=APP.clamp,CFG=APP.config,DEBUG=APP.DEBUG,cat=APP.cat,game=APP.game,flow=APP.flow,levels=APP.levels,view=APP.view;
var bubbles=(function(){
  var B=CFG.BUBBLES,W=CFG.WORLD,scene=$('#scene'),el=document.createElement('div'),tx=document.createElement('p');
  var clk=0,next=0,left=0,shown=false,lastText='',due=null;
  el.className='tbub gbub';el.setAttribute('aria-hidden','true');el.appendChild(tx);scene.appendChild(el);
  function rnd(a,b){return a+APP.rand()*(b-a)}
  function schedule(){next=clk+rnd(B.INTERVAL[0],B.INTERVAL[1])}
  function blocked(){return flow.locked()}
  function lines(){return (B.LINES[flow.catId()]||[]).concat(B.LINES.any||[])}   /* this cat's own lines plus the shared ones */
  function text(L){return typeof L==='string'?L:L.text}
  /* one of the lines that pass ok(L); never the line just shown */
  function pick(ok){
    var pool=lines().filter(function(L){return text(L)!==lastText&&ok(L)});
    return pool.length?pool[Math.floor(APP.rand()*pool.length)]:null;
  }
  /* maps the cat's head (900-wide scene coordinates) to the rendered SVG, keeps the bubble inside the scene, aims the thought dots at the cat */
  function place(){
    var sr=scene.getBoundingClientRect(),S=cat.state(),
        s=lerp(.5,.74,clamp((S.y-W.fy[0])/(W.fy[1]-W.fy[0]),0,1)),h=B.HEAD[S.body]||B.HEAD.sit,
        c=view.px(S.x+h.x*s*S.dir,S.y+h.y*s),cx=c.x,cy=c.y,
        bw=el.offsetWidth,bh=el.offsetHeight,x=clamp(cx-bw/2,4,Math.max(4,sr.width-bw-4)),y=Math.max(4,cy-bh-B.GAP),
        tb=$('#toolbar').getBoundingClientRect(),tl=tb.left-sr.left-4,tbm=tb.bottom-sr.top+4;
    /* keep the bubble out of the tool bar (slide it left of the bar, or drop it below if there is no room) */
    if(tb.width&&x+bw>tl&&y<tbm){if(tl-bw>=4)x=tl-bw;else y=tbm}
    el.style.left=x.toFixed(1)+'px';el.style.top=y.toFixed(1)+'px';
    el.style.setProperty('--tx',clamp(cx-x,18,Math.max(18,bw-30)).toFixed(1)+'px');
  }
  function say(L,sec){
    lastText=text(L);tx.textContent=lastText;left=sec;shown=true;el.classList.add('open');place();
  }
  function show(){
    var L=pick(function(L){return typeof L==='string'});
    if(L)say(L,B.SHOW);else schedule();
  }
  function react(tool){due={t:B.REACT,tool:tool}}
  function reaction(){
    var punish=due.tool!=='treat',tool=due.tool,L=pick(function(L){return typeof L!=='string'&&(L.tag===tool||(punish&&L.tag==='punished'))});
    due=null;if(L){say(L,B.REACT_SHOW);schedule()}     /* the next timed bubble is a full interval away */
  }
  function hide(){shown=false;el.classList.remove('open')}
  function hush(){due=null;if(shown){hide();schedule()}}
  function tick(dt){
    if(blocked()){due=null;if(shown)hide();return}
    clk+=dt;
    if(due){due.t-=dt;if(due.t<=0)reaction();return}
    if(shown){left-=dt;if(left<=0){hide();schedule()}else place();return}
    if(clk>=next&&levels.calm())show();
  }
  function reset(){clk=0;lastText='';due=null;hide();schedule()}
  game.onTick(tick);
  schedule();
  if(DEBUG){var b=document.createElement('button');b.textContent='Thought bubble now';b.addEventListener('click',function(){if(!blocked()){hide();show()}});$('#dbgFlow').appendChild(b)}
  return{reset:reset,react:react,hush:hush,now:function(){if(!blocked()){hide();show()}}};
})();
APP.bubbles=bubbles;
})();
