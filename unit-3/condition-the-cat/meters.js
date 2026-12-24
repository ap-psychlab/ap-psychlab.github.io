/* Condition the Cat: the strength meters (APP.meters): a label, a bar of three parts and a word.
 *   meters.station(label, x, y, rung, words)   the level's behavior, over its station (scene
 *                                    units: the middle of its bottom edge); words: its own word
 *                                    for each rung, in place of config.LEARN.WORDS
 *   meters.side(label, rung)         anything else a consequence landed on, over the animal
 *   meters.follow(actor)             the animal the side meter stays over
 *   meters.set(which, rung)          'station' or 'side': the bar moves to the rung, then the word
 *   meters.now(which, on)            its behavior is happening now
 *   meters.full()                    the station's meter reached its goal
 *   meters.hide(which), meters.reset(), meters.shown(which), meters.label(which), meters.update()
 * Both look and move the same way. They are HTML over the scene, so their words stay readable
 * when the scene is small.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,clamp=APP.clamp,CFG=APP.config,view=APP.view,learning=APP.learning;
var meters=(function(){
  var scene=$('#scene'),TOP=CFG.LEARN.TOP,M={},who=null;
  function make(which){
    var el=document.createElement('div'),lab=document.createElement('span'),bar=document.createElement('span'),word=document.createElement('span'),i,p,f,parts=[];
    el.className='meter '+which;el.setAttribute('role','img');
    lab.className='mlab';bar.className='mbar';word.className='mword';
    for(i=0;i<TOP;i++){p=document.createElement('span');f=document.createElement('i');p.appendChild(f);bar.appendChild(p);parts.push(p)}
    [lab,bar,word].forEach(function(n){el.appendChild(n)});scene.appendChild(el);
    M[which]={el:el,lab:lab,word:word,parts:parts,on:false,label:'',rung:0,x:0,y:0,tm:0,words:null};
  }
  make('station');make('side');
  function wd(m,r){return(m.words||CFG.LEARN.WORDS)[r]}
  function paint(m,r,quick){
    var up=r!==m.rung;m.rung=r;clearTimeout(m.tm);
    m.el.classList.toggle('quick',!!quick);
    m.parts.forEach(function(p,i){p.classList.toggle('on',i<r)});
    m.el.setAttribute('aria-label',m.label+': '+wd(m,r)+', '+r+' of '+TOP);
    function w(){m.word.textContent=wd(m,r)}
    if(quick)w();else{
      m.tm=setTimeout(w,CFG.METER.FILL*600);
      m.el.classList.remove('bump');void m.el.offsetWidth;if(up)m.el.classList.add('bump');
    }
  }
  function open(which,label,r,words){
    var m=M[which];m.label=label;m.lab.textContent=label;m.words=words||null;m.on=true;m.el.classList.remove('full','bump','now');m.el.classList.add('open');paint(m,r,true);update();
  }
  function hide(which){var m=M[which];m.on=false;m.el.classList.remove('open','full','bump','now')}
  function put(m,x,bottom){
    var w=m.el.offsetWidth,h=m.el.offsetHeight,sw=scene.clientWidth;
    m.el.style.transform='translate('+clamp(x-w/2,6,Math.max(6,sw-w-6)).toFixed(1)+'px,'+Math.max(6,bottom-h).toFixed(1)+'px)';
  }
  function update(){
    var p,t;
    if(M.station.on){p=view.px(M.station.x,M.station.y);put(M.station,p.x,p.y)}
    if(M.side.on&&who){t=who.top();p=view.px(t[0],t[1]);put(M.side,p.x,p.y-6)}
  }
  return{
    station:function(label,x,y,r,words){M.station.x=x;M.station.y=y;open('station',label,r,words)},
    side:function(label,r){open('side',label,r)},
    follow:function(a){who=a},
    set:function(which,r){if(M[which].on)paint(M[which],r)},
    now:function(which,on){M[which].el.classList.toggle('now',!!on)},
    full:function(){M.station.el.classList.add('full')},
    hide:hide,reset:function(){hide('station');hide('side')},
    shown:function(which){return M[which].on},label:function(which){return M[which].label},update:update
  };
})();
APP.game.onTick(meters.update);
APP.meters=meters;
})();
