/* Operant Conditioning Lab: the strength meters (APP.meters): a label, a bar of three parts and a word.
 *   meters.station(label, x, y, rung, words)   the level's behavior, over its station (scene
 *                                    units: the middle of its bottom edge); words: its own word
 *                                    for each rung, in place of config.LEARN.WORDS (the bar has
 *                                    one part fewer than there are words)
 *   meters.second(label, x, y, rung)   another behavior of the level's, over its own place
 *   meters.side(label, rung)         anything else a consequence landed on, over the animal
 *   meters.follow(actor)             the animal the side meter stays over
 *   meters.set(which, rung)          'station', 'second' or 'side': the bar moves to the rung, then the word
 *   meters.now(which, on)            its behavior is happening now
 *   meters.full(which)               its goal is reached ('station' if left out)
 *   meters.hide(which), meters.reset(), meters.shown(which), meters.label(which), meters.update()
 * Both look and move the same way. They are HTML over the scene, so their words stay readable
 * when the scene is small.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,clamp=APP.clamp,CFG=APP.config,view=APP.view,learning=APP.learning;
var meters=(function(){
  var scene=$('#scene'),TOP=CFG.LEARN.TOP,M={},who=null;
  function split(bar,parts,n){bar.textContent='';parts.length=0;bar.style.gridTemplateColumns='repeat('+n+',1fr)';for(var i=0;i<n;i++){var p=document.createElement('span');p.appendChild(document.createElement('i'));bar.appendChild(p);parts.push(p)}}
  function make(which){
    var el=document.createElement('div'),lab=document.createElement('span'),bar=document.createElement('span'),word=document.createElement('span'),parts=[];
    el.className='meter '+which;el.setAttribute('role','img');
    lab.className='mlab';bar.className='mbar';word.className='mword';
    split(bar,parts,TOP);
    [lab,bar,word].forEach(function(n){el.appendChild(n)});scene.appendChild(el);
    M[which]={el:el,lab:lab,word:word,bar:bar,parts:parts,on:false,label:'',rung:0,x:0,y:0,tm:0,words:null};
  }
  make('second');make('station');make('side');
  function wd(m,r){return(m.words||CFG.LEARN.WORDS)[r]}
  function paint(m,r,quick){
    var up=r!==m.rung;m.rung=r;clearTimeout(m.tm);
    m.el.classList.toggle('quick',!!quick);
    m.parts.forEach(function(p,i){p.classList.toggle('on',i<r)});
    m.el.setAttribute('aria-label',m.label+': '+wd(m,r)+', '+r+' of '+m.parts.length);
    function w(){m.word.textContent=wd(m,r)}
    if(quick)w();else{
      m.tm=setTimeout(w,CFG.METER.FILL*600);
      m.el.classList.remove('bump');void m.el.offsetWidth;if(up)m.el.classList.add('bump');
    }
  }
  function open(which,label,r,words){
    var m=M[which];m.label=label;m.lab.textContent=label;m.words=words||null;var n=words?words.length-1:TOP;if(m.parts.length!==n)split(m.bar,m.parts,n);m.on=true;m.el.classList.remove('full','bump','now');m.el.classList.add('open');paint(m,r,true);update();
  }
  function hide(which){var m=M[which];m.on=false;m.el.classList.remove('open','full','bump','now')}
  function put(m,x,bottom){
    var w=m.el.offsetWidth,h=m.el.offsetHeight,sw=scene.clientWidth;
    m.el.style.transform='translate('+clamp(x-w/2,6,Math.max(6,sw-w-6)).toFixed(1)+'px,'+Math.max(6,bottom-h).toFixed(1)+'px)';
  }
  /* the side meter steps to the right of the station's where the two would overlap */
  function beside(x,bottom){
    var a=M.station,b=M.side,p,w,ax;
    if(!a.on||getComputedStyle(a.el).position!=='absolute')return x;
    p=view.px(a.x,a.y);w=(a.el.offsetWidth+b.el.offsetWidth)/2+6;ax=clamp(p.x,6+a.el.offsetWidth/2,scene.clientWidth-6-a.el.offsetWidth/2);
    return Math.abs(x-ax)<w&&bottom-b.el.offsetHeight<p.y+4&&bottom>p.y-a.el.offsetHeight-4?ax+w:x;
  }
  function update(){
    var p,t;
    ['station','second'].forEach(function(n){if(M[n].on){p=view.px(M[n].x,M[n].y);put(M[n],p.x,p.y)}});
    if(M.side.on&&who){t=who.top();p=view.px(t[0],t[1]);put(M.side,beside(p.x,p.y-6),p.y-6)}
  }
  return{
    second:function(label,x,y,r){M.second.x=x;M.second.y=y;open('second',label,r)},
    station:function(label,x,y,r,words){M.station.x=x;M.station.y=y;open('station',label,r,words)},
    side:function(label,r){open('side',label,r)},
    follow:function(a){who=a},
    set:function(which,r){if(M[which].on)paint(M[which],r)},
    now:function(which,on){M[which].el.classList.toggle('now',!!on)},
    full:function(w){M[w||'station'].el.classList.add('full')},
    hide:hide,reset:function(){hide('station');hide('side');hide('second')},
    shown:function(which){return M[which].on},label:function(which){return M[which].label},update:update
  };
})();
APP.game.onTick(meters.update);
APP.meters=meters;
})();
