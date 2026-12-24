/* Condition the Cat: the overlays (APP.flow): the title screen and choosing a cat, How to play,
 * Choose another cat, the frame of the cards after a level (checkpoint.js fills them), the win
 * moment and the end card. Its own panels in #ov, with their focus trap and keys.
 *   init(), open(panel id), close(to the scene?), catId()
 *   locked()    true while the game takes no input: an overlay, the win moment, a "What if?"
 *   refresh()   apply locked() to the laser and the tools
 *   toTitle(), win()
 * Timings are config.FLOW; the cats' title-screen text is config.INTRO. bubbles.js is loaded after
 * this file, so it is read as APP.bubbles.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,NS=APP.NS,CFG=APP.config,DEBUG=APP.DEBUG,machine=APP.machine,cat=APP.cat,tools=APP.tools,ui=APP.ui,game=APP.game,coach=APP.coach,levels=APP.levels,UI=window.APPSYCH_UI;
var flow=(function(){
  var F=CFG.FLOW,ov=$('#ov'),main=$('main'),svg=$('#m'),catPos=$('#catPos'),
      bars=[].slice.call(document.querySelectorAll('.sitebar,.topbar')),   /* the site bar and title bar: inert under an overlay, like main */
      panels=[].slice.call(ov.querySelectorAll('.dlg')),
      RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
      IDS=['latte','cappuccino','mocha'],picks={},bubs={},
      mode='title',openId=null,cur='latte',choosing=false,winning=false,pending=false,lastFocus=null,escOK=false,lastPT='mouse',
      wn={t:0,stage:'',fast:false};
  function locked(){return !!openId||winning||mode==='title'||levels.watching()}
  function lockAll(){var v=locked();ui.lock(v);tools.lock(v)}

  /* ---- overlay: one container, several panels, focus trapped inside; the page behind (main and both bars) made inert,
     so on the title screen the bars can't be used until a cat is chosen ---- */
  function openOv(id,m,opener){
    if(!openId)lastFocus=opener||document.activeElement;
    openId=id;ov.hidden=false;
    if(id!=='ovTitle')escOK=false;      /* only How to play and Choose another cat can be closed with Esc */
    panels.forEach(function(p){p.hidden=p.id!==id});
    if(id==='ovTitle')setMode(m||'title');
    main.setAttribute('inert','');bars.forEach(function(b){b.setAttribute('inert','')});
    lockAll();
    ov.scrollTop=0;
    var p=$('#'+id);try{p.focus({preventScroll:true})}catch(e){}
  }
  function closeOv(toScene){
    var f=toScene?svg:(lastFocus&&document.body.contains(lastFocus)?lastFocus:svg);
    ov.hidden=true;openId=null;main.removeAttribute('inert');bars.forEach(function(b){b.removeAttribute('inert')});lockAll();
    try{f.focus({preventScroll:true})}catch(e){}
    lastFocus=null;
    if(pending&&mode==='play'){pending=false;win(true)}
  }
  function focusables(p){
    return [].slice.call(p.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(n){return !n.disabled&&n.getClientRects().length>0});
  }
  ov.addEventListener('keydown',function(e){
    var p=openId&&$('#'+openId),f,a;
    if(!p)return;
    if(e.key==='Escape'&&escOK&&!choosing){e.preventDefault();closeOv(false);return}
    if(e.key!=='Tab')return;
    f=focusables(p);a=document.activeElement;
    if(!f.length){e.preventDefault();p.focus();return}
    if(e.shiftKey&&(a===f[0]||a===p)){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}
  });
  document.addEventListener('focusin',function(e){if(openId&&!ov.contains(e.target)){var p=$('#'+openId);if(p)p.focus({preventScroll:true})}});

  /* ---- title screen ---- */
  function setMode(m){
    var p=$('#ovTitle'),c=$('#ovClose');
    p.dataset.mode=m;escOK=m!=='title';
    $('#ttlH').textContent=m==='how'?'How to play':m==='swap'?'Choose another cat':'Condition the Cat';
    $('#swapNote').textContent='You’re training '+CFG.CATS[cur].name+'. Another cat carries on from the same place.';
    c.hidden=m==='title';c.textContent=m==='how'?'Back to the game':'Keep playing';
  }
  function show(id){
    IDS.forEach(function(k){var on=k===id;picks[k].classList.toggle('open',on);bubs[k].classList.toggle('open',on)});
    $('#cage').classList.add('has');
  }
  function hide(id){
    picks[id].classList.remove('open');bubs[id].classList.remove('open');
    if(!IDS.some(function(k){return bubs[k].classList.contains('open')}))$('#cage').classList.remove('has');
  }
  function resetPicks(){
    choosing=false;
    IDS.forEach(function(k){picks[k].classList.remove('open','sel','gone');bubs[k].classList.remove('open');bubs[k].querySelector('button').disabled=false});
    $('#cage').classList.remove('has');
  }
  function build(){
    var row=$('#row3'),zone=$('#zone'),src=$('#cat'),clones=[];
    IDS.forEach(function(id,i){
      var I=CFG.INTRO[id],name=CFG.CATS[id].name,pick=document.createElement('div'),cf=document.createElement('div'),tag=document.createElement('span'),
          b=document.createElement('div'),tx=document.createElement('p'),btn=document.createElement('button'),
          sv=document.createElementNS(NS,'svg'),g=document.createElementNS(NS,'g'),sh=document.createElementNS(NS,'ellipse'),c=src.cloneNode(true);
      /* the cat: a clone of the in-game rig, recoloured by data-variant */
      [].forEach.call(c.querySelectorAll('[id]'),function(n){n.removeAttribute('id')});
      c.removeAttribute('id');c.classList.remove('blink');c.dataset.variant=id;c.dataset.pose=I.pose;c.dataset.body=CFG.POSES[I.pose].body;
      sh.setAttribute('class','shadow');sh.setAttribute('rx',52);sh.setAttribute('ry',8);
      g.setAttribute('transform','scale('+I.dir+' 1)');g.appendChild(sh);g.appendChild(c);sv.appendChild(g);
      sv.setAttribute('viewBox','-105 -160 210 180');sv.setAttribute('aria-hidden','true');sv.setAttribute('focusable','false');
      cf.className='cf';cf.appendChild(sv);clones.push(c);
      tag.className='ntag';tag.textContent=name;
      pick.className='pick';pick.dataset.cat=id;pick.appendChild(cf);pick.appendChild(tag);row.appendChild(pick);picks[id]=pick;
      /* the thought bubble, with the real Choose button inside (keyboard and touch use it; the mouse can also just click the cat) */
      b.className='tbub';b.id='tb-'+id;b.style.setProperty('--tx',((i+.5)/3*100).toFixed(1)+'%');
      tx.id='tbt-'+id;tx.textContent=I.blurb;
      btn.type='button';btn.className='primary cbtn';btn.textContent='Choose '+name;btn.setAttribute('aria-describedby',tx.id);
      b.appendChild(tx);b.appendChild(btn);zone.appendChild(b);bubs[id]=b;
      cf.addEventListener('pointerdown',function(e){lastPT=e.pointerType});
      cf.addEventListener('click',function(){if(choosing)return;if(lastPT==='mouse')choose(id);else show(id)});
      pick.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!choosing)show(id)});
      pick.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!b.contains(document.activeElement))hide(id)});
      b.addEventListener('focusin',function(){if(!choosing)show(id)});
      b.addEventListener('focusout',function(e){if(!b.contains(e.relatedTarget))hide(id)});
      btn.addEventListener('click',function(){choose(id)});
    });
    (function blink(){clones.forEach(function(c){if(APP.rand()<.5){c.classList.add('blink');setTimeout(function(){c.classList.remove('blink')},140)}});setTimeout(blink,2200+APP.rand()*3000)})();
  }
  function choose(id){
    if(choosing)return;choosing=true;cur=id;
    IDS.forEach(function(k){picks[k].classList.remove('open');bubs[k].classList.remove('open');bubs[k].querySelector('button').disabled=true;
      picks[k].classList.toggle('sel',k===id);picks[k].classList.toggle('gone',k!==id)});
    $('#cage').classList.remove('has');
    var fresh=mode==='title';
    setTimeout(function(){resetPicks();dress(id);if(fresh)newGame();closeOv(true)},RM?0:F.SELECT_FADE*1000);
  }

  /* the cats differ only in looks and lines, so changing cats touches nothing else */
  function dress(id){cur=id;cat.setVariant(id);coach.refresh()}
  function newGame(){
    winning=false;pending=false;$('#winb').hidden=true;
    if(APP.bubbles)APP.bubbles.reset();
    mode='play';catPos.style.display='';
    levels.begin();lockAll();
  }
  function toTitle(){
    levels.stop();winning=false;pending=false;$('#winb').hidden=true;
    mode='title';catPos.style.display='none';
    resetPicks();openOv('ovTitle','title');
  }

  /* ---- win moment -> end card ---- */
  function win(fast){
    if(winning)return;
    winning=true;wn.t=0;wn.fast=!!fast;wn.stage=fast?'hold':'wait';
    $('#winb').hidden=false;lockAll();
  }
  function tick(dt){
    if(!winning)return;
    wn.t+=dt;
    if(wn.stage==='wait'){if(!cat.state().lock||wn.t>F.WIN_WAIT){cat.walkOut();wn.stage='walk';wn.t=0}}
    else if(wn.stage==='walk'){if(cat.out()||wn.t>F.WIN_WALK){wn.stage='hold';wn.t=0}}
    else if(wn.t>(wn.fast?F.WIN_HOLD_FAST:F.WIN_HOLD)){
      $('#winb').hidden=true;$('#enMsg').textContent=CFG.CATS[cur].name+' ran the whole machine and walked out.';openOv('ovEnd');winning=false;lockAll();
    }
  }
  function init(){
    build();
    dress(cur);levels.paint();
    game.holdWhile(function(){return !!openId||UI.pause.active()});
    machine.onRunEnd(function(r){
      if(mode!=='play'||winning||r.outcome!=='success')return;
      ui.say('The padlock shatters, the cage door swings open, and '+CFG.CATS[cur].name+' walks free!');
      if(openId)pending=true;else win(false);
    });
    game.onTick(tick);
    $('#howBtn').addEventListener('click',function(e){if(!locked())openOv('ovTitle','how',e.currentTarget)});
    $('#swapBtn').addEventListener('click',function(e){if(!locked())openOv('ovTitle','swap',e.currentTarget)});
    $('#ovClose').addEventListener('click',function(){closeOv(false)});
    $('#playAgain').addEventListener('click',toTitle);
    if(DEBUG){
      var row=$('#dbgFlow');
      [['Show title screen',toTitle],['Trigger win moment',function(){win(false)}]].forEach(function(p){
        var b=document.createElement('button');b.textContent=p[0];b.addEventListener('click',p[1]);row.appendChild(b);
      });
    }
    mode='title';catPos.style.display='none';openOv('ovTitle','title');
  }
  return{init:init,open:openOv,close:closeOv,locked:locked,refresh:lockAll,toTitle:toTitle,win:win,catId:function(){return cur}};
})();
APP.flow=flow;
})();
