/* Condition the Cat: the strength meters (APP.meters): a label, a bar of three parts and a word.
 *   meters.station(label, x, rung)   the level's behavior, over its station (x in scene units)
 *   meters.cat(label, rung)          anything else a consequence landed on, over the cat
 *   meters.set(which, rung)          'station' or 'cat': the bar moves to the rung, then the word
 *   meters.full()                    the station's meter reached its goal
 *   meters.hide(which), meters.reset(), meters.shown(which), meters.update()
 * Both look and move the same way. They are HTML over the scene, so their words stay readable
 * when the scene is small. The station's leaves room below it for the cat's.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,lerp=APP.lerp,clamp=APP.clamp,CFG=APP.config,view=APP.view,cat=APP.cat,learning=APP.learning;
var meters=(function(){
  var scene=$('#scene'),TOP=CFG.LEARN.TOP,W=CFG.WORLD,HEAD=CFG.BUBBLES.HEAD,M={};
  function make(which){
    var el=document.createElement('div'),lab=document.createElement('span'),bar=document.createElement('span'),word=document.createElement('span'),i,p,f,parts=[];
    el.className='meter '+which;el.setAttribute('role','img');
    lab.className='mlab';bar.className='mbar';word.className='mword';
    for(i=0;i<TOP;i++){p=document.createElement('span');f=document.createElement('i');p.appendChild(f);bar.appendChild(p);parts.push(p)}
    [lab,bar,word].forEach(function(n){el.appendChild(n)});scene.appendChild(el);
    M[which]={el:el,lab:lab,word:word,parts:parts,on:false,label:'',rung:0,x:0,tm:0};
  }
  make('station');make('cat');
  function paint(m,r,quick){
    var up=r>m.rung;m.rung=r;clearTimeout(m.tm);
    m.el.classList.toggle('quick',!!quick);
    m.parts.forEach(function(p,i){p.classList.toggle('on',i<r)});
    m.el.setAttribute('aria-label',m.label+': '+learning.word(r)+', '+r+' of '+TOP);
    function w(){m.word.textContent=learning.word(r)}
    if(quick)w();else{
      m.tm=setTimeout(w,CFG.METER.FILL*600);
      m.el.classList.remove('bump');void m.el.offsetWidth;if(up)m.el.classList.add('bump');
    }
  }
  function open(which,label,r){
    var m=M[which];m.label=label;m.lab.textContent=label;m.on=true;m.el.classList.remove('full','bump');m.el.classList.add('open');paint(m,r,true);update();
  }
  function hide(which){var m=M[which];m.on=false;m.el.classList.remove('open','full','bump')}
  function put(m,x,bottom){
    var w=m.el.offsetWidth,h=m.el.offsetHeight,sw=scene.clientWidth;
    m.el.style.transform='translate('+clamp(x-w/2,6,Math.max(6,sw-w-6)).toFixed(1)+'px,'+Math.max(6,bottom-h).toFixed(1)+'px)';
  }
  /* the top of the cat's head, in px from the scene's corner */
  function headAt(x,y,body,dir){var s=lerp(.5,.74,clamp((y-W.fy[0])/(W.fy[1]-W.fy[0]),0,1)),h=HEAD[body]||HEAD.sit;return view.px(x+h.x*s*dir,y+h.y*s)}
  function update(){
    var S=cat.state(),p;
    if(M.cat.on){p=headAt(S.x,S.y,S.body==='lay'?'lay':'sit',S.pose==='spin'?0:S.dir);put(M.cat,p.x,p.y-6)}
    if(M.station.on){p=headAt(M.station.x,CFG.WORLD.fy[0]-6,'sit',0);put(M.station,view.px(M.station.x,0).x,p.y-6-M.station.el.offsetHeight-6)}
  }
  return{
    station:function(label,x,r){M.station.x=x;open('station',label,r)},
    cat:function(label,r){open('cat',label,r)},
    set:function(which,r){if(M[which].on)paint(M[which],r)},
    full:function(){M.station.el.classList.add('full')},
    hide:hide,reset:function(){hide('station');hide('cat')},
    shown:function(which){return M[which].on},label:function(which){return M[which].label},update:update
  };
})();
APP.game.onTick(meters.update);
APP.meters=meters;
})();
