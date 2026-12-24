/* Condition the Cat: the level's button in a corner of the scene (APP.tools). Pressing it puts
 * 'tool' with its id on the bus.
 *   tools.show(list)        list of { id, label, icon } (an icon's name in ICONS); [] for none
 *   tools.enable(id, on)    a button that can't be used now is dimmed
 *   tools.lock(on)          every button off (an overlay, a "What if?")
 *   tools.side(left)        which top corner they sit in
 *   tools.reset()
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,bus=APP.bus;
var ICONS={
  food:'<path d="M5 20h22l-3 8H8z"/><circle cx="11" cy="16" r="2.6"/><circle cx="21" cy="16" r="2.6"/><circle cx="16" cy="11.5" r="2.6"/><circle cx="16" cy="17" r="2.6"/>',
  toy:'<path d="M6 4h9M10.500 4v6"/><path d="M10.500 10c6 2 9 8 6 15c-6-1-9-8-6-15zM10.500 10l6 15"/><path d="M24 22V8M20 12l4-4 4 4"/>',
  treat:'<path d="M10 13h12a3 3 0 1 1 3-3a3 3 0 1 1 0 12a3 3 0 1 1-3-3H10a3 3 0 1 1-3 3a3 3 0 1 1 0-12a3 3 0 1 1 3 3z" transform="rotate(-30 16 16)"/>',
  alarm:'<path d="M8 22v-7a8 8 0 0 1 16 0v7M5 22h22M13 26h6"/><path d="M5 5l22 22"/>',
  run:'<path d="M11 7l14 9-14 9z"/>'
};
var tools=(function(){
  var bar=$('#toolbar'),B={},locked=false;
  function paint(){for(var k in B){var off=locked||!B[k].on;B[k].el.setAttribute('aria-disabled',off?'true':'false')}}
  function show(list){
    bar.textContent='';B={};
    (list||[]).forEach(function(t){
      var b=document.createElement('button');b.type='button';b.className='tool state-layer'+(t.wide?' wide':'');b.dataset.tool=t.id;
      b.innerHTML='<svg class="ic" viewBox="0 0 32 32" aria-hidden="true" focusable="false">'+ICONS[t.icon||t.id]+'</svg><span class="tl"></span>';
      b.querySelector('.tl').textContent=t.label;
      b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')!=='true')bus.emit('tool',t.id)});
      bar.appendChild(b);B[t.id]={el:b,on:true};
    });
    paint();
  }
  return{show:show,
    enable:function(id,on){if(B[id]){B[id].on=!!on;paint()}},
    lock:function(v){locked=!!v;paint()},
    side:function(left){bar.classList.toggle('left',!!left)},
    reset:function(){for(var k in B)B[k].on=true;paint()}};
})();
APP.tools=tools;
})();
