/* Condition the Cat: the overlays (APP.flow): the opening panel and How to play, the frame of the
 * cards after a level (checkpoint.js fills them) and of the finale's sorting (finale.js), the win
 * moment and the end card. Its own panels in #ov, with their focus trap and keys.
 *   init(), open(panel id), close(to the scene?)
 *   locked()    true while the game takes no input: an overlay, the win moment, a "What if?"
 *   refresh()   apply locked() to the level's button
 *   jump(n)     go to level n, asking first when the level in hand has progress to lose
 *   win()       the win moment, then the end card
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,CFG=APP.config,tools=APP.tools,game=APP.game,levels=APP.levels,learning=APP.learning,UI=window.APPSYCH_UI;
var flow=(function(){
  var ov=$('#ov'),main=$('main'),scene=$('#scene'),
      bars=[].slice.call(document.querySelectorAll('.sitebar,.topbar')),   /* the site bar and title bar: inert under an overlay, like main */
      panels=[].slice.call(ov.querySelectorAll('.dlg')),
      mode='title',openId=null,winning=false,lastFocus=null,escOK=false,wn=0,
      RECAP=['Pigeon: food right after a peck. Positive reinforcement.','Cat: the toy taken away right after a scratch. Negative punishment.',
        'Dog: a treat for each step closer to the whole trick. Shaping.','Robot: the alarm switched off right after a press. Negative reinforcement.'];
  function locked(){return !!openId||winning||levels.watching()}
  function lockAll(){tools.lock(locked())}

  /* ---- overlay: one container, several panels, focus trapped inside; the page behind (main and both bars) made inert ---- */
  function openOv(id,m,opener){
    if(!openId)lastFocus=opener||document.activeElement;
    openId=id;ov.hidden=false;escOK=false;
    panels.forEach(function(p){p.hidden=p.id!==id});
    if(id==='ovTitle')setMode(m||'title');
    main.setAttribute('inert','');bars.forEach(function(b){b.setAttribute('inert','')});
    lockAll();
    ov.scrollTop=0;
    var p=$('#'+id);try{p.focus({preventScroll:true})}catch(e){}
  }
  function closeOv(toScene){
    var f=toScene?null:(lastFocus&&document.body.contains(lastFocus)?lastFocus:null);
    ov.hidden=true;openId=null;main.removeAttribute('inert');bars.forEach(function(b){b.removeAttribute('inert')});lockAll();
    f=f||$('#toolbar .tool[aria-disabled="false"]')||$('#howBtn');
    try{f.focus({preventScroll:true})}catch(e){}
    lastFocus=null;
  }
  function focusables(p){
    return [].slice.call(p.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(n){return !n.disabled&&n.getClientRects().length>0});
  }
  ov.addEventListener('keydown',function(e){
    var p=openId&&$('#'+openId),f,a;
    if(!p)return;
    if(e.key==='Escape'&&escOK){e.preventDefault();closeOv(false);return}
    if(e.key!=='Tab')return;
    f=focusables(p);a=document.activeElement;
    if(!f.length){e.preventDefault();p.focus();return}
    if(e.shiftKey&&(a===f[0]||a===p)){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}
  });
  document.addEventListener('focusin',function(e){if(openId&&!ov.contains(e.target)&&!(e.target.closest&&e.target.closest('dialog'))){var p=$('#'+openId);if(p)p.focus({preventScroll:true})}});

  /* ---- the opening panel, also How to play ---- */
  function setMode(m){
    mode=m;escOK=m==='how';
    $('#ttlH').textContent=m==='how'?'How to play':'Condition the Cat';
    $('#ovClose').textContent=m==='how'?'Back to the game':'Start';
  }
  function dirty(){var l=levels.level(),r=learning.all(),k;if(!l||levels.over())return false;if(l.busy)return l.busy();for(k in r)if(r[k])return true;return false}
  function jump(n){
    if(n===levels.current()&&!dirty())return;
    if(!dirty()){levels.start(n);return}
    UI.confirm({title:'Leave this level?',text:'This level’s meter will start over.',ok:n===levels.current()?'Restart level':'Switch level',cancel:'Keep playing',
      onAnswer:function(y){if(y)levels.start(n)}});
  }
  function over(){
    if(locked())return;
    if(!levels.any()&&!dirty()){levels.clear();levels.start(1);return}
    UI.confirm({title:'Start over?',text:'Every finished level will be locked again, and you’ll start from level 1.',ok:'Start over',cancel:'Keep playing',
      onAnswer:function(y){if(y){levels.clear();levels.start(1)}}});
  }

  /* ---- win moment -> end card ---- */
  function win(){if(winning)return;winning=true;wn=0;$('#winb').hidden=false;lockAll()}
  function tick(dt){
    if(!winning)return;
    wn+=dt;
    if(wn>3.2){
      winning=false;$('#winb').hidden=true;
      $('#enMsg').textContent='Each of the four did its part, and the lock is off. Here’s how you trained them:';
      var ul=$('#enList');ul.textContent='';RECAP.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li)});
      openOv('ovEnd');
    }
  }
  function init(){
    levels.paint();
    $('#overBtn').innerHTML=UI.icons.restart;
    game.holdWhile(function(){return !!openId||UI.pause.active()});
    game.onTick(tick);
    $('#howBtn').addEventListener('click',function(e){if(!locked())openOv('ovTitle','how',e.currentTarget)});
    $('#overBtn').addEventListener('click',over);
    $('#ovClose').addEventListener('click',function(){var first=mode==='title';closeOv(!first);if(first)levels.begin()});
    $('#playAgain').addEventListener('click',function(){closeOv(true);levels.clear();levels.start(1)});
    if(levels.any())levels.begin();else{APP.stage.homeAll({});openOv('ovTitle','title')}
  }
  return{init:init,open:openOv,close:closeOv,locked:locked,refresh:lockAll,jump:jump,win:win};
})();
APP.flow=flow;
})();
