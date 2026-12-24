/* Condition the Cat: the tool grid, the laser and the status line (APP.tools, APP.audio, APP.ui).
 *   tools.show([names])   the tools a level uses, each in its own place in the 2 x 2 (config.TOOLBAR.CELL)
 *   tools.use(name)       the only path that respects cooldowns and the lock; emits tool(name)
 *   tools.dropTreat(x, y0, y1)   a treat falling straight down in the scene, from a feeder to the floor
 *   tools.update(dt), tools.lock(on), tools.reset(), tools.clear(), tools.list
 *   ui.say(text), ui.laser ({ on, x, y }), ui.lock(on)   the laser by mouse, touch and keys
 *   audio   a stub: no sounds
 * What a tool does to the cat is the level's business. Cooldowns and effect lengths are config.TOOLBAR.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,NS=APP.NS,lerp=APP.lerp,clamp=APP.clamp,CFG=APP.config,bus=APP.bus,cat=APP.cat,view=APP.view;
/* ================= tools / audio / ui ================= */
var tools=(function(){
  var TB=CFG.TOOLBAR,W=CFG.WORLD,order=['treat','spray'],S={},list=[],locked=false,bar=$('#toolbar'),
      RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),mo=RM?0:1,svg=$('#m'),g=document.createElementNS(NS,'g');
  g.setAttribute('id','toolfx');g.setAttribute('pointer-events','none');$('#laser').parentNode.insertBefore(g,$('#laser'));
  var INFO={
    treat:{label:'Treat',pun:false,icon:'<ellipse cx="14" cy="16" rx="10" ry="6.5"/><path d="M24 16l6-5.5v11z"/><circle cx="8.5" cy="14.5" r="1" fill="currentColor"/><path d="M13 11.5l3 9"/>'},
    spray:{label:'Spray',pun:true,icon:'<rect x="7" y="15" width="12" height="13" rx="2.5"/><path d="M10 15v-4h9l2 2v2M19 17l4 2M21 8.5h-3"/><circle cx="25" cy="9" r="1" fill="currentColor"/><circle cx="27.5" cy="12" r="1" fill="currentColor"/><circle cx="25" cy="15" r="1" fill="currentColor"/>'}
  };
  function mkBtn(id){
    var i=INFO[id],b=document.createElement('button');
    b.type='button';b.hidden=true;b.style.gridArea=TB.CELL[id][1]+' / '+TB.CELL[id][0];b.className='tool'+(i.pun?' pun':'');b.dataset.tool=id;b.setAttribute('aria-disabled','false');
    b.innerHTML='<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">'+i.icon+'</svg><span class="tl">'+i.label+'</span>'+
      '<svg class="cd" viewBox="-36 -36 72 72" aria-hidden="true"><path d=""/><text x="0" y="8"></text></svg>';
    b.addEventListener('click',function(){use(id)});
    bar.appendChild(b);
    S[id]={rem:0,total:1,b:b,path:b.querySelector('.cd path'),txt:b.querySelector('.cd text'),key:''};
  }
  order.forEach(mkBtn);
  function show(ids){order.forEach(function(k){S[k].b.hidden=ids.indexOf(k)<0});bar.hidden=!ids.length}
  function pieD(f){var a=clamp(f,0,.9995)*Math.PI*2,r=34;return 'M0 0 L0 '+(-r)+' A'+r+' '+r+' 0 '+(a>Math.PI?1:0)+' 1 '+(r*Math.sin(a)).toFixed(2)+' '+(-r*Math.cos(a)).toFixed(2)+' Z'}
  function paint(id){
    var s=S[id],cool=s.rem>0,key=cool?Math.ceil(s.rem*10):'r';
    if(key===s.key)return;s.key=key;
    s.b.classList.toggle('cool',cool);
    s.b.setAttribute('aria-disabled',cool?'true':'false');
    s.b.setAttribute('aria-label',INFO[id].label+(cool?', ready in '+Math.ceil(s.rem)+' seconds':''));
    if(cool){s.path.setAttribute('d',pieD(s.rem/s.total));s.txt.textContent=Math.ceil(s.rem)}
  }
  function use(id){
    var s=S[id];if(locked||!s||s.rem>0||s.b.hidden)return false;
    s.rem=s.total=TB.COOLDOWN[id];   /* each tool's cooldown is independent */
    fxStart(id);
    bus.emit('tool',id);
    order.forEach(paint);
    return true;
  }
  /* ---- visible effects, drawn in cat space (x offsets are multiplied by the facing direction so text never mirrors) ---- */
  function mk(tag,a,par){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);(par||g).appendChild(e);return e}
  var DROP='M0,-9 C5,-2 5,3 0,3 C-5,3 -5,-2 0,-9Z';
  function fxStart(id,fall){
    var f={id:id,t:0,fall:fall,dur:TB.FX[id],root:mk('g',{}),p:[]},r=f.root,i;
    if(id==='treat'){f.p.push(mk('ellipse',{rx:10,ry:6,style:'fill:var(--honey);stroke:var(--heading);stroke-width:2'},r),mk('path',{d:'M9,0 l8,-5 v10z',style:'fill:var(--honey);stroke:var(--heading);stroke-width:2'},r))}
    else if(id==='spray'){
      var bt=mk('g',{},r);mk('rect',{x:-6,y:-4,width:20,height:34,rx:4,style:'fill:var(--blue);stroke:var(--heading);stroke-width:2'},bt);
      mk('path',{d:'M-6,0 h-10 v-8 h24 v8',style:'fill:var(--blue);stroke:var(--heading);stroke-width:2'},bt);
      f.p.push(bt);for(i=0;i<5;i++)f.p.push(mk('circle',{r:4,style:'fill:var(--blue);fill-opacity:.7;stroke:var(--heading);stroke-width:1'},r));
      f.p.push(mk('path',{d:DROP,style:'fill:var(--blue);stroke:var(--heading);stroke-width:1.5'},r));
    }
    list.push(f);
  }
  function fxStep(f,h){
    var p=f.t/f.dur,d=h.d,hx=h.hx,hy=h.hy,i,q,e=function(x){return x*x*(3-2*x)},fade=Math.min(1,p*8,(1-p)*6),P=f.p;
    f.root.setAttribute('transform','translate('+h.x.toFixed(1)+' '+h.y.toFixed(1)+') scale('+h.k.toFixed(3)+')');
    function at(el,x,y,rot,op){el.setAttribute('transform','translate('+(d*x).toFixed(1)+' '+y.toFixed(1)+')'+(rot?' rotate('+rot.toFixed(1)+')':''));if(op!==undefined)el.setAttribute('opacity',op.toFixed(2))}
    if(f.id==='treat'){   /* falls to the floor in front of the cat (where the eating pose has it), and is there when TOOLBAR.LAND says */
      q=Math.min(1,f.t/TB.LAND.treat);var y=hy-170+(-7-(hy-170))*q*q,x=71,o=f.t<TB.LAND.treat?1:0;
      if(f.fall){x=0;y=0;f.root.setAttribute('transform','translate('+f.fall[0]+' '+(f.fall[1]+(f.fall[2]-f.fall[1])*q*q).toFixed(1)+') scale(.85)');d=1}
      at(P[0],x,y,mo*q*180,o);at(P[1],x,y,mo*q*180,o);
    }else if(f.id==='spray'){
      P[0].setAttribute('transform','translate('+(d*(hx+112)).toFixed(1)+' '+(hy-6)+') scale('+d+' 1)');P[0].setAttribute('opacity',fade.toFixed(2));
      for(i=1;i<=5;i++){q=clamp((p-.08-i*.06)/.45,0,1);at(P[i],hx+86-(hx+86-(hx+18))*q,hy+Math.sin(i*2)*8*q,0,(q>0&&q<1?1:0)*.9)}
      q=clamp((p-.5)/.5,0,1);P[6].setAttribute('transform','translate('+(d*(hx+36)).toFixed(1)+' '+(hy-26+q*16*mo).toFixed(1)+') scale(1.4)');P[6].setAttribute('opacity',(q>0?Math.min(1,(1-q)*3):0).toFixed(2));
    }
  }
  function head(){var s=cat.state(),lay=s.body==='lay';return{x:s.x,y:s.y,d:s.dir,k:1.35*lerp(.5,.74,clamp((s.y-W.fy[0])/(W.fy[1]-W.fy[0]),0,1)),hx:lay?100:34,hy:lay?-44:-104}}
  function update(dt){
    var i,s,f;
    for(i=0;i<order.length;i++){s=S[order[i]];if(s.rem>0)s.rem=Math.max(0,s.rem-dt);paint(order[i])}
    if(list.length){var h=head();for(i=list.length-1;i>=0;i--){f=list[i];f.t+=dt;if(f.t>=f.dur){f.root.remove();list.splice(i,1)}else fxStep(f,h)}}
  }
  order.forEach(paint);
  return{list:order,show:show,use:use,dropTreat:function(x,y0,y1){fxStart('treat',[x,y0,y1])},update:update,lock:function(v){locked=!!v},
    reset:function(){order.forEach(function(k){S[k].rem=0;S[k].key=''});list.forEach(function(f){f.root.remove()});list.length=0;order.forEach(paint)},
    clear:function(){order.forEach(function(k){S[k].rem=0;paint(k)})}};
})();
var audio={ctx:null,init:function(){if(!this.ctx&&window.AudioContext)this.ctx=new AudioContext()}};
var ui=(function(){
  var svg=$('#m'),dot=$('#laser'),L={on:false,x:450,y:625},drag=false,locked=false;
  function set(on,x,y){
    if(x!==undefined){L.x=x;L.y=y}
    L.on=on&&!locked;dot.style.display=L.on?'':'none';
    if(L.on)dot.setAttribute('transform','translate('+L.x.toFixed(1)+' '+L.y.toFixed(1)+')');
    cat.laser(L.on,L.x,L.y);
  }
  /* the dot exists only while the left mouse button (or a finger) is held down on the scene */
  function stop(){if(drag){drag=false;set(false)}}
  svg.addEventListener('pointerdown',function(e){if(locked||(e.pointerType==='mouse'&&e.button!==0))return;drag=true;try{svg.setPointerCapture(e.pointerId)}catch(x){}var p=view.at(e);set(true,p[0],p[1])});
  svg.addEventListener('pointermove',function(e){if(drag){var p=view.at(e);set(true,p[0],p[1])}});
  svg.addEventListener('pointerup',stop);svg.addEventListener('pointercancel',stop);svg.addEventListener('lostpointercapture',stop);
  svg.addEventListener('blur',function(){set(false)});
  svg.addEventListener('keydown',function(e){
    if(locked)return;
    var k=e.key,st=(e.shiftKey?3:1)*CFG.LASER.KEYSTEP,dx=0,dy=0;
    if(k==='ArrowLeft')dx=-st;else if(k==='ArrowRight')dx=st;else if(k==='ArrowUp')dy=-st;else if(k==='ArrowDown')dy=st;
    else if(k==='Escape'){set(false);return}
    else if(k===' '||k==='Enter'){e.preventDefault();if(L.on)set(false);else set(true,cat.state().x,cat.state().y);return}
    else return;
    var b=view.box();
    if(!L.on){L.x=cat.state().x;L.y=cat.state().y}   /* the dot starts at the cat's feet */
    e.preventDefault();set(true,clamp(L.x+dx,b.x,b.x+b.w),clamp(L.y+dy,b.y,b.y+b.h));
  });
  return{say:function(t){$('#say').textContent=t},laser:L,lock:function(v){locked=!!v;if(locked){drag=false;set(false)}}};
})();
APP.tools=tools;APP.audio=audio;APP.ui=ui;
})();
