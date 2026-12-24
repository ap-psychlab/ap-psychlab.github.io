/* Condition the Cat: the stations and the machine (APP.world, APP.machine).
 *   world.near(x, y), world.zone(id), world.anchor(id)   the stations' zones (config.ANCHORS, ZONE)
 *   machine   the Rube Goldberg machine: its art, a run from the wall switch to the lock, and
 *             what the cat's actions do to it. run(n), reset(), tick(dt), catEvent(name, on, t),
 *             abort(n, msg), onPhase(fn), onRunEnd(fn), results(), lastRun(), state(), runNo(),
 *             live(on) (false: the switch flips but starts nothing), setWhy(fn), plank(angle), plankAngle(), plankY(x), toggle, info().
 * Timing is config.MACHINE. The cat is loaded after this file, so it is read as APP.cat when a
 * function runs.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,clamp=APP.clamp,CFG=APP.config,bus=APP.bus;
/* ================= world (stations) ================= */
var world=(function(){
  function zone(k){var a=CFG.ANCHORS[k],Z=CFG.ZONE;return{x0:a.x-a.w/2,x1:a.x+a.w/2,y0:a.top!==undefined?a.top:Z.top,y1:a.bottom!==undefined?a.bottom:Z.bottom}}
  function near(x,y){var o=[],A=CFG.ANCHORS,k,z;for(k in A){z=zone(k);if(x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1)o.push(k)}return o}
  return{near:near,zone:zone,anchor:function(id){return CFG.ANCHORS[id]}};
})();

/* ================= machine (art, a run and its timing) ================= */
var machine=(function(){
var $=function(s){return document.querySelector(s)};
var NS='http://www.w3.org/2000/svg';
var run=0,crank=0,gA=0;
var R=[[46,110,290,130],[330,190,85,210],[40,270,290,290],[330,350,110,370],[88,430,420,455]];
function ry(i,x){var r=R[i];return r[1]+(x-r[0])/(r[2]-r[0])*(r[3]-r[1])}
function ps(x){return 368+(x-555)*14/135}
var E={l:function(p){return p},i:function(p){return p*p},o:function(p){return 1-(1-p)*(1-p)},io:function(p){return p<.5?2*p*p:1-2*(1-p)*(1-p)}};
function tw(d,f,e){var id=run;e=e||E.l;return new Promise(function(res,rej){var t0=performance.now();(function s(n){if(id!==run)return rej('x');var p=Math.min(1,(n-t0)/(d*1000));f(e(p),p);if(p<1)requestAnimationFrame(s);else res()})(t0)})}
function lerp(a,b,t){return a+(b-a)*t}

/* ---- build gears, tube, rows ---- */
var GN=[11,15,9,33,19,15,9],GA=[70,40,70,112,142,112],GP=11.6,GR=GN.map(function(n){return n*GP/(2*Math.PI)}),GX=[412],GY=[552],GE=[],GL=GN.length;
(function(){
  var i;
  /* crank sits under the bucket platform; each step goes up at angle GA[i] (degrees); gear 3 is the big one (r~61) */
  for(i=0;i<GL-1;i++){var d=GR[i]+GR[i+1],a=GA[i]*Math.PI/180;GX.push(GX[i]+d*Math.cos(a));GY.push(GY[i]-d*Math.sin(a))}
  for(i=1;i<GL;i++){
    var g=document.createElementNS(NS,'g'),r=GR[i],h='';
    h+='<circle r="'+r.toFixed(1)+'" class="sg" style="stroke-dasharray:'+(GP/2)+' '+(GP/2)+'"/>';
    h+='<circle r="'+(r-3.5).toFixed(1)+'" class="sb"/>';
    for(var k=0;k<(i===3?6:4);k++)h+='<line class="ss" x1="0" y1="0" x2="0" y2="'+(r-8).toFixed(1)+'" transform="rotate('+(k*(i===3?60:90))+')"/>';
    h+='<circle r="4" class="sh"/>';
    g.innerHTML=h;$('#gtrain').appendChild(g);GE[i]=g;
  }
})();
/* extra gears behind the main train. Each turns with the crank (angle = sign x crank x 11 / teeth + phase), so they only
   move when the crank does. [x, y, teeth, direction, start angle, loose]. The first one (end of the big gear's row) is the
   "useless" gear: meshed with the big gear, turning, driving nothing. Meshed pairs have their teeth lined up. All stay clear
   of the fan, the balloon and bucket path, both platforms and posts, the wires, the lift, the badges and the tool bar. */
var XG=[[528.6,474.3,10,1,222.01,0],[379.9,336.1,19,1,285.68,0],[349.8,395.3,17,-1,277.88,0]],XE=[];
XG.forEach(function(q,k){
  var g=document.createElementNS(NS,'g'),r=q[2]*GP/(2*Math.PI),h='',sp=r>30?6:4,j;
  h+='<circle r="'+r.toFixed(1)+'" class="sg" style="stroke-dasharray:'+(GP/2)+' '+(GP/2)+'"/><circle r="'+(r-3.5).toFixed(1)+'" class="sb"/>';
  for(j=0;j<sp;j++)h+='<line class="ss" x1="0" y1="0" x2="0" y2="'+(r-8).toFixed(1)+'" transform="rotate('+(j*360/sp)+')"/>';
  h+='<circle r="4" class="sh"/>';
  g.innerHTML=h;if(q[5])g.style.opacity=.8;
  $('#gtrain').insertBefore(g,$('#gtrain').firstChild);XE[k]=g;
});
var FDP=[].slice.call(document.querySelectorAll('#fan .fdp'));   /* fan layers: the front (k 0) and the depth copies behind it */
function applyGears(){
  var i,a,q;
  for(i=0;i<XG.length;i++){q=XG[i];XE[i].setAttribute('transform','translate('+q[0]+' '+q[1]+') rotate('+(q[3]*gA*GN[0]/q[2]+q[4]).toFixed(2)+')')}
  for(i=0;i<GL;i++){
    a=(i%2?-1:1)*gA*GN[0]/GN[i];
    var t='translate('+GX[i].toFixed(1)+' '+GY[i].toFixed(1)+') rotate('+a+')';
    if(i===0)$('#crk').setAttribute('transform',t);else GE[i].setAttribute('transform',t);
    if(i===GL-1){$('#fan').setAttribute('transform','translate('+GX[i].toFixed(1)+' '+GY[i].toFixed(1)+')');FDP.forEach(function(e){var k=+e.getAttribute('data-k');e.setAttribute('transform','translate('+(3.5*k)+' '+(-5.5*k)+') rotate('+a+')')});$('#fan2').setAttribute('transform','translate(392 112) scale(.85) rotate('+a+')')}
  }
}
function setSpring(x){
  var d='M30 86';
  for(var i=1;i<=12;i++)d+=' L'+(30+(x-30)*i/12).toFixed(1)+' '+(86+(i%2?-6:6));
  d+=' L'+x+' 86';
  $('#spc').setAttribute('d',d);$('#spp').setAttribute('x',x);
}
function pts(a){return a.map(function(q){return q.join(',')}).join(' ')}
$('#ramps').innerHTML=R.concat([[555,368,690,382],[342,510,482,510]]).map(function(r){
  /* oblique slab: front edge F, back edge B = F + depth vector D, front thickness T */
  var T=9,dx=7,dy=-11,x1=r[0],y1=r[1]+5,x2=r[2],y2=r[3]+5,
      bx1=x1+dx,by1=y1+dy,bx2=x2+dx,by2=y2+dy,
      rx=x1>x2?x1:x2,ry2=x1>x2?y1:y2;
  return '<polygon class="ssh" points="'+pts([[x1,y1+T],[x2,y2+T],[x2+6,y2+T+7],[x1+6,y1+T+7]])+'"/>'+
    '<polygon class="stp" points="'+pts([[x1,y1],[x2,y2],[bx2,by2],[bx1,by1]])+'"/>'+
    '<line class="gr2" x1="'+((x1+bx1)/2)+'" y1="'+((y1+by1)/2)+'" x2="'+((x2+bx2)/2)+'" y2="'+((y2+by2)/2)+'"/>'+
    '<polygon class="sf" points="'+pts([[x1,y1],[x2,y2],[x2,y2+T],[x1,y1+T]])+'"/>'+
    '<polygon class="se" points="'+pts([[rx,ry2],[rx+dx,ry2+dy],[rx+dx,ry2+dy+T],[rx,ry2+T]])+'"/>'+
    '<line class="shl" x1="'+x1+'" y1="'+(y1+1.5)+'" x2="'+x2+'" y2="'+(y2+1.5)+'"/>';
}).join('');

var names=['Cat flips the wall switch','Cat lies on the switch pad','Cat turns the gear crank','Cat presses the see-saw (unticked: shot too flat)'];
var rows=[];
names.forEach(function(n,i){
  var li=document.createElement('li');
  li.innerHTML='<label class="r"><input type="checkbox" class="tg" checked><span class="n">'+(i+1)+'</span><span class="nm">'+n+'</span><span class="st">✓ Succeeds</span><span class="res"></span></label>';
  $('#steps').appendChild(li);
  var inp=li.querySelector('input'),st=li.querySelector('.st');
  inp.addEventListener('change',function(){st.textContent=inp.checked?'✓ Succeeds':'✕ Fails'});
  rows.push({inp:inp,res:li.querySelector('.res')});
});
function ok(i){return rows[i].inp.checked}
var live=false;   /* whether the wall switch starts a run (and the machine reports on the status line) */
function say(t){if(live)$('#say').textContent=t}
function now(){return performance.now()/1000}

/* ---- runtime state (everything the cat can change) ---- */
var MC=CFG.MACHINE,PT=MC.PLANK.rest,phaseCbs=[],runCbs=[],lastRun=null,windOn=0,
    runSeq=0,whyFn=null;   /* runSeq numbers each run; whyFn(i) adds the reason to a failed step's message */
function newState(){return{state:'idle',step:0,res:[null,null,null,null],t:{},btnOn:false,padOn:false,crankOn:false,seesawOn:false,
  gateP:0,gateLock:false,arrived:false,loaded:false,doneAt:0,outcome:null,failedAt:0}}
var M=newState();
function phase(n){phaseCbs.forEach(function(f){f(n)})}

/* ---- parts ---- */
var ballEl=$('#ball'),bR=0,svgM=$('#m'),fnF=$('#funnelF'),paw1=$('#paw1');
/* ball layer: normally in front of the machine; while it swirls in the funnel it sits between the funnel's back and front parts */
function layer(mid){var want=mid?fnF:paw1;if(ballEl.nextElementSibling!==want)svgM.insertBefore(ballEl,want)}
function ball(x,y,rot){if(rot!==undefined)bR=rot;ballEl.setAttribute('transform','translate('+x+' '+y+') rotate('+bR+')')}
var B={x:460,yb:438,r:6,th:0,inb:false,pop:false};
function rb(){
  var px=B.x+18,py=B.yb+72,r=B.r;
  var pp=B.pop?'none':'';
  var bal=$('#bal');bal.style.display=pp;$('#shine').style.display=pp;$('#knot').style.display=pp;
  bal.setAttribute('cx',B.x);bal.setAttribute('cy',B.yb-r);bal.setAttribute('rx',r*.85);bal.setAttribute('ry',r);
  var sh=$('#shine');sh.setAttribute('cx',B.x-r*.3);sh.setAttribute('cy',B.yb-r*1.3);sh.setAttribute('r',r*.2);
  $('#knot').setAttribute('transform','translate('+B.x+' '+B.yb+')');
  var s=$('#str');s.setAttribute('x1',B.x);s.setAttribute('y1',B.yb);s.setAttribute('x2',B.x);s.setAttribute('y2',B.yb+40);s.style.display=(B.th>0||B.pop)?'none':'';
  $('#buck').setAttribute('transform','translate('+px+' '+py+') rotate('+B.th+')');
  if(B.inb&&B.th>0){var a=B.th*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),lx=-8,ly=-12;ballEl.style.display='';ball(px+lx*c-ly*sn,py+lx*sn+ly*c)}
}
var PL={th:9};
function setPlank(t){PL.th=t;$('#plank').setAttribute('transform','translate(715 555) rotate('+t+')')}
var gateEl=$('#gate'),armEl=$('#arm'),rodEl=$('#rod'),rodOEl=$('#rodO'),whEl=$('#liftWh'),lampEl=$('#lamp');
function setGate(p){
  var dy=68*(1-p),y=346+dy;
  gateEl.setAttribute('transform','translate(0 '+dy+')');armEl.setAttribute('transform','translate(0 '+dy+')');
  rodEl.setAttribute('y2',y);rodOEl.setAttribute('y2',y);
  whEl.setAttribute('transform','translate(71 469) rotate('+(p*720)+')');
  lampEl.style.fill=p>.98?'var(--a-lamp-on)':'var(--a-lamp-off)';
}
function bad(x,y){$('#fx').setAttribute('transform','translate('+x+' '+y+')');$('#fx').setAttribute('opacity',1)}

/* ---- wires: a bolt travels along the wire and ends in a flash; art only, it never delays the spring or the gate ---- */
var wires=(function(){
  var W={1:{p:$('#w1p'),lit:$('#lit1'),b:$('#sB1'),f:$('#sF1'),end:[27,92],fb:434},
         2:{p:$('#w2p'),lit:$('#lit2'),b:$('#sB2'),f:$('#sF2'),end:[71,469],fb:300}};
  function rm(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
  function stop(n){
    var w=W[n];if(w.raf)cancelAnimationFrame(w.raf);w.raf=0;(w.tm||[]).forEach(clearTimeout);w.tm=[];
    w.b.style.display='none';w.f.style.display='none';w.lit.style.display='none';
  }
  function flash(n){
    var w=W[n],f=w.f,x=w.end[0],y=w.end[1],t0=performance.now();
    f.style.display='';
    if(rm()){f.setAttribute('transform','translate('+x+' '+y+')');f.setAttribute('opacity',.9);w.tm.push(setTimeout(function(){f.style.display='none'},260));return}
    (function a(now){
      var p=Math.min(1,(now-t0)/320);
      f.setAttribute('transform','translate('+x+' '+y+') scale('+(.4+.9*p).toFixed(3)+')');f.setAttribute('opacity',(1-p*p).toFixed(3));
      if(p<1)w.raf=requestAnimationFrame(a);else{w.raf=0;f.style.display='none'}
    })(t0);
  }
  function surge(n,dur){
    var w=W[n],L,t0=performance.now();stop(n);
    try{L=w.p.getTotalLength()||w.fb}catch(e){L=w.fb}
    w.tm=[];
    if(rm()){   /* reduced motion: no travel, the whole wire just glows for the travel time, then the flash */
      w.lit.style.strokeDasharray='none';w.lit.style.display='';
      w.tm.push(setTimeout(function(){w.lit.style.display='none';flash(n)},dur*1000));
      return;
    }
    w.b.style.display='';w.lit.style.display='';
    (function f(now){
      var p=Math.min(1,Math.max(0,(now-t0)/(dur*1000))),l=p*L,s=Math.max(0,l-46),q,q1,q2;
      try{q=w.p.getPointAtLength(l);q1=w.p.getPointAtLength(Math.max(0,l-1));q2=w.p.getPointAtLength(Math.min(L,l+1))}catch(e){stop(n);flash(n);return}
      w.b.setAttribute('transform','translate('+q.x.toFixed(1)+' '+q.y.toFixed(1)+') rotate('+(Math.atan2(q2.y-q1.y,q2.x-q1.x)*180/Math.PI).toFixed(1)+')');
      w.lit.style.strokeDasharray='0 '+s.toFixed(1)+' '+(l-s).toFixed(1)+' '+L.toFixed(1);
      if(p<1)w.raf=requestAnimationFrame(f);
      else{w.raf=0;w.b.style.display='none';w.lit.style.display='none';flash(n)}
    })(t0);
  }
  return{surge:surge,reset:function(){stop(1);stop(2)}};
})();

/* ---- results, cat flags, reset ---- */
function setRes(i,st,label){M.res[i]={status:st,t:now()};rows[i].res.textContent=label}
function skip(n){for(var i=0;i<n-1;i++)setRes(i,'skipped','\u2013 skipped')}
function succeed(i){setRes(i,'success','\u2713 done');bus.emit('stepComplete',i+1)}
function finishRun(o){
  M.state='done';M.outcome=o;M.doneAt=now();
  lastRun={outcome:o,failedAt:M.failedAt,t0:M.t.start,t1:M.doneAt,
    steps:M.res.map(function(r){return r?r.status:'not reached'}),times:M.res.map(function(r){return r?r.t:null})};
  runCbs.forEach(function(f){f(lastRun)});
}
function failAt(i,msg){var w=whyFn?whyFn(i):'';setRes(i,'fail','\u2715 stopped here');M.failedAt=i+1;say(msg+(w?' '+w:''));finishRun('fail')}
function updPT(){PT=M.seesawOn?MC.PLANK.pressed:(M.loaded?MC.PLANK.loaded:MC.PLANK.rest)}
function applyFlags(){
  $('#swk').setAttribute('transform',M.btnOn?'translate(0 12)':'');
  $('#pad').setAttribute('transform',M.padOn?'translate(0 4)':'');
  updPT();
}
function syncCat(){   /* after a reset, pick up whatever the cat is still doing */
  var c=APP.cat,s=c&&c.state&&c.state(),a=s&&s.act&&s.act.stage==='on'?s.act.name:'';
  M.btnOn=a==='pressButton';M.padOn=a==='lieOnPad';M.crankOn=a==='pawCrank';M.seesawOn=a==='pressSeesaw';applyFlags();
}
function endAction(name,reason){var c=APP.cat;if(c&&c.end)c.end(reason,name)}
function reset(keep){
  run++;crank=0;gA=0;applyGears();M=newState();
  layer(false);ballEl.style.display='';bR=0;ball(60,86,0);setSpring(46);wires.reset();
  B={x:460,yb:438,r:6,th:0,inb:false,pop:false};rb();
  setPlank(MC.PLANK.rest);setGate(0);
  ['#paw1','#paw2','#paw3','#whap','#fx'].forEach(function(s){$(s).setAttribute('opacity',0)});
  $('#conf').innerHTML='';cannon.reset();door.reset();clock.reset();web.reset();
  if(!keep)rows.forEach(function(r){r.res.textContent=''});
  $('#wind').style.opacity=0;$('#wind2').style.opacity=0;windOn=0;
  ['#belt','#fan2','#wind2'].forEach(function(q){$(q).style.display=MC.FAN2?'':'none'});
  syncCat();
  say('Ready. The cat can flip the wall switch to start the machine.');
  phase('reset');
}

/* ---- motion helpers ---- */
function roll(i,x0,x1,d){return tw(d,function(p){var q=.6*p+.4*p*p,x=lerp(x0,x1,q);ball(x,ry(i,x)-8,x*7)})}
function fall(x0,y0,x1,y1,d){return tw(d||.45,function(p){ball(lerp(x0,x1,1-(1-p)*(1-p)),lerp(y0,y1,p*p))})}
/* the balloon rises until the fan (a spinning crank) blows it over, or it floats away */
function balloonPhase(rise){
  var id=run,W=MC.WEB,held=false,broke=!W.ON,t=0;
  return new Promise(function(res,rej){
    var last=performance.now();
    (function f(n){
      if(id!==run)return rej('x');
      var dt=Math.min(.05,(n-last)/1000);last=n;
      if(!broke){
        if(!held){
          B.yb-=rise*dt*clamp((B.yb-W.Y)/12,.15,1);rb();
          if(B.yb<=W.Y+.4){held=true;t=0;B.yb=W.Y;rb();phase('web')}
        }else{
          t+=dt;B.x=460+web.hold(t,dt);B.yb=W.Y+(rmq()?0:Math.sin(t*6)*1.5);rb();
          if(t>=W.HOLD){broke=true;B.x=460;B.yb=W.Y;rb();web.snap();phase('webbreak')}
        }
        if(!broke){requestAnimationFrame(f);return}
      }else{B.yb-=rise*dt;rb();web.bucket(B.x,B.yb+40)}   /* rim of the bucket's opening */
      if(crank>MC.BLOW_SPEED&&B.yb<=285){web.blown();res('blow');return}
      if(B.yb<=-70){res('away');return}
      requestAnimationFrame(f);
    })(last);
  });
}
function confetti(x,y){
  var cols=['--accent','--sage','--error','--honey','--blue','--plum','--teal'],ps2=[];
  for(var i=0;i<44;i++){
    var e=document.createElementNS(NS,i%2?'rect':'circle');
    if(i%2){e.setAttribute('width',8);e.setAttribute('height',5);e.setAttribute('x',-4);e.setAttribute('y',-2.5)}else e.setAttribute('r',3.5);
    e.style.fill='var('+cols[i%7]+')';$('#conf').appendChild(e);
    var a=-Math.PI/2+(Math.random()-.5)*2.2,v=140+Math.random()*190;
    ps2.push({e:e,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:Math.random()*720-360});
  }
  return tw(2.4,function(p,q){var t=q*2.4;ps2.forEach(function(o){o.e.setAttribute('transform','translate('+(x+o.vx*t)+' '+(y+o.vy*t+260*t*t)+') rotate('+(o.w*t)+')');o.e.setAttribute('opacity',1-Math.max(0,q-.6)/.4)})});
}

/* ---- see-saw point, smoke, cannon ---- */
function pw(lx,ly){var a=PL.th*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[715+lx*c-ly*s,555+lx*s+ly*c]}
function puff(x,y,n){
  var g=$('#smoke'),cs=[],i;
  for(i=0;i<n;i++){var c=document.createElementNS(NS,'circle');c.style.fill='var(--bg)';c.style.stroke='var(--muted)';c.setAttribute('stroke-width',1.5);g.appendChild(c);cs.push(c)}
  var pr=tw(.9,function(p){cs.forEach(function(c,i){c.setAttribute('cx',x+(i-(n-1)/2)*10+p*(i-1)*14);c.setAttribute('cy',y-p*26-i*4);c.setAttribute('r',5+p*(10+i*3));c.setAttribute('opacity',1-p)})});
  pr.catch(function(){});return pr;
}
var LK=[880,490];   /* the padlock the cannonball must hit (right side of the door; hinges are on the left at x=828) */
var door={
  set:function(sw){$('#doorPanel').setAttribute('transform','translate(828 0) scale('+sw+' 1) translate(-828 0)')},
  reset:function(){door.set(1);$('#lock').style.display=''},
  /* the lock shatters into three pieces, then the door swings open */
  open:function(){
    var g=$('#conf'),ps=[['M-9,-6 h9 v15 h-9 z',-110,-130,-300],['M0,-6 h9 v15 h-9 z',25,-150,260],['M-5,-6 v-8 a5,5 0 0 1 10,0 v8',-45,-200,420]].map(function(d,i){
      var e=document.createElementNS(NS,'path');e.setAttribute('d',d[0]);
      e.style.cssText=i<2?'fill:var(--honey);stroke:var(--heading);stroke-width:2':'fill:none;stroke:var(--heading);stroke-width:3.5;stroke-linecap:round';
      g.appendChild(e);return{e:e,vx:d[1],vy:d[2],w:d[3]};
    });
    $('#lock').style.display='none';
    tw(.9,function(p,q){var t=q*.9;ps.forEach(function(o){o.e.setAttribute('transform','translate('+(LK[0]+o.vx*t)+' '+(LK[1]+o.vy*t+420*t*t)+') rotate('+(o.w*t)+')');o.e.setAttribute('opacity',1-Math.max(0,q-.6)/.4)})}).catch(function(){});
    return tw(1.1,function(p){door.set(1-.88*p)},E.io);
  }
};
/* ---- cuckoo clock ---- */
var CK=MC.CLOCK;
function rmq(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
var web=(function(){
  /* after the web snaps the spider drops on its thread and waits. If the fan blows the balloon away to the clock (blown()),
     it climbs back to the top anchor and stays there. If not, the balloon keeps rising and the bucket comes up under the
     spider: it falls into the bucket and is gone (bucket(), called every frame of the rise). mode: 'held' (on the web) |
     'drop' | 'hang' | 'up' (climbing / at the top) | 'in' (fell into the bucket) */
  var g=$('#web'),full=$('#webFull'),torn=$('#webTorn'),sp=$('#webSp'),thr=$('#webThr'),CX=462,CY=194,TOP=-42,DROP=34,W=MC.WEB,s=0,dy=0,mode='held',isBlown=false;   /* TOP: spider offset at the top anchor (458,146): body at y 152 on a short thread */
  function spSet(y,x){if(mode==='in')return;dy=y;sp.setAttribute('transform','translate('+(458+(x||0)).toFixed(1)+' '+(CY+y).toFixed(1)+')');thr.setAttribute('y2',(CY+y-4).toFixed(1))}
  function lean(v){g.setAttribute('transform',v>0.001?'translate('+CX+' '+CY+') scale('+(1+.08*v).toFixed(3)+' 1) translate('+(-CX)+' '+(-CY)+')':'')}
  function until(f){var id=run;return new Promise(function(res,rej){(function k(){if(id!==run)return rej('x');if(f())return res();requestAnimationFrame(k)})()})}
  function reset(){
    mode='held';isBlown=false;
    g.style.display=W.ON?'':'none';full.style.opacity=1;torn.style.opacity=0;thr.style.display='none';sp.style.display='';sp.style.opacity='';s=0;lean(0);spSet(0,0);
  }
  /* held: strain follows whether the fan is blowing; the spider fidgets. Returns the balloon's sideways push. */
  function hold(t,dt){
    var rm=rmq(),tg=(!rm&&crank>MC.BLOW_SPEED)?1:0;
    s+=(tg-s)*Math.min(1,dt*7);lean(s);
    spSet(rm?0:Math.sin(t*13)*1.3,rm?0:Math.sin(t*9)*1.2);
    return rm?0:5*s;
  }
  function snap(){
    var rm=rmq();lean(0);s=0;
    full.style.opacity=0;torn.style.opacity=1;thr.style.display='';
    mode='drop';
    if(rm){spSet(DROP,0);mode='hang';return}   /* reduced motion: static at the end of its drop until blown() or bucket() decides */
    (async function(){
      try{
        await tw(.3,function(p){spSet(DROP*p,0)},E.i);
        await tw(.5,function(p){spSet(DROP+3*Math.sin(p*9)*(1-p),0)});
        if(mode==='in')return;
        mode='hang';
        await until(function(){return isBlown||mode==='in'});
        if(mode==='in')return;
        mode='up';var y0=dy;
        await tw(1.2,function(p){spSet(lerp(y0,TOP,p),0)},E.io);   /* climbs back up and stays at the top anchor on its thread until reset() */
      }catch(e){}
    })();
  }
  /* the fan is blowing the balloon to the clock: the spider is safe and climbs back up */
  function blown(){isBlown=true;if(rmq()&&mode==='hang'){mode='up';spSet(TOP,0)}}
  /* the rising bucket's opening (x, rim y): once it reaches the dangling spider, the spider drops in and disappears */
  function bucket(x,ry){
    if(mode!=='drop'&&mode!=='hang')return;
    if(ry>CY+dy+8)return;
    var x0=458,y0=CY+dy;mode='in';thr.style.display='none';
    if(rmq()){sp.style.display='none';return}
    tw(.22,function(p){
      sp.setAttribute('transform','translate('+lerp(x0,B.x,p).toFixed(1)+' '+lerp(y0,B.yb+42,p).toFixed(1)+') scale('+(1-.5*p).toFixed(2)+')');sp.style.opacity=(1-p).toFixed(2);
    }).then(function(){sp.style.display='none'}).catch(function(){});
  }
  return {reset:reset,hold:hold,snap:snap,blown:blown,bucket:bucket};
})();
var clock=(function(){
  var dr=$('#ckDoor'),hH=$('#ckH'),hM=$('#ckM'),bd=$('#ckBird'),sp=$('#ckSpr'),pf=$('#popfx'),IDLE_M=60,IDLE_H=305,
      DX=683,DY=252,UX=-1,UY=0,REACH=50,BTH=Math.atan2(-UX,UY)*180/Math.PI;   /* the door's centre; the bird's flight direction (straight left); how far the bird flies; the bird's turn so its beak leads */
  function seg(u,a,b){return clamp((u-a)/(b-a),0,1)}
  function hands(m,h){hM.setAttribute('transform','translate(712 254) rotate('+m.toFixed(1)+')');hH.setAttribute('transform','translate(712 254) rotate('+h.toFixed(1)+')')}
  function doorSet(s){dr.setAttribute('transform','translate(694 0) scale('+s.toFixed(3)+' 1) translate(-694 0)')}
  /* the bird: e = 0 (inside the door) to 1 (out over the balloon, pin in it); the spring stretches between the door and the bird's tail */
  function birdSet(e){
    var t=REACH*e,tl=Math.max(0,t-15),px=-UY,py=UX,d='M'+DX+' '+DY,i,f;
    bd.style.display=sp.style.display=e>0.01?'':'none';
    bd.setAttribute('transform','translate('+(DX+UX*t).toFixed(1)+' '+(DY+UY*t).toFixed(1)+') rotate('+BTH.toFixed(1)+')');
    for(i=1;i<=6;i++){f=tl*i/6;d+=' L'+(DX+UX*f+(i%2?-3.5:3.5)*px).toFixed(1)+' '+(DY+UY*f+(i%2?-3.5:3.5)*py).toFixed(1)}
    sp.setAttribute('d',d+' L'+(DX+UX*tl).toFixed(1)+' '+(DY+UY*tl).toFixed(1));
  }
  function scraps(x,y){
    var g=$('#conf'),a=[],i,e,ang;
    for(i=0;i<8;i++){
      e=document.createElementNS(NS,'path');e.setAttribute('d','M0,0 L8,-3 L10,3 Z');
      e.style.cssText='fill:var(--a-red);stroke:var(--heading);stroke-width:1.2;stroke-linejoin:round';g.appendChild(e);
      ang=i/8*Math.PI*2+.3;a.push({e:e,vx:Math.cos(ang)*(70+(i*9)%40),vy:Math.sin(ang)*(70+(i*7)%40)-40,w:(i%2?1:-1)*(240+i*40)});
    }
    tw(.8,function(p,q){var t=q*.8;a.forEach(function(o){o.e.setAttribute('transform','translate('+(x+o.vx*t).toFixed(1)+' '+(y+o.vy*t+300*t*t).toFixed(1)+') rotate('+(o.w*t).toFixed(0)+')');o.e.setAttribute('opacity',(1-Math.max(0,q-.5)/.5).toFixed(2))})})
      .then(function(){a.forEach(function(o){o.e.remove()})}).catch(function(){});
  }
  function reset(){hands(IDLE_M,IDLE_H);doorSet(1);birdSet(0);pf.style.display='none'}
  /* the clock runs on the balloon's drift. wake(t) is called every frame of the blow with t = seconds until the pop:
     the hands spin from WAKE s out, the door opens .55-.3 s out, and the bird pops out over the last .3 s, so its pin reaches the balloon as it arrives.
     Reduced motion: no spinning; the door and the bird jump to open / out. */
  function wake(t){
    var rm=rmq(),W=CK.WAKE,h;
    if(t>W)return;
    if(rm)hands(0,360);else{h=E.io(clamp((W-t)/(W-.2),0,1));hands(lerp(IDLE_M,720,h),lerp(IDLE_H,360,h))}
    doorSet(rm?(t<=.3?.12:1):1-.88*E.io(clamp((.55-t)/.25,0,1)));
    birdSet(rm?(t<=.15?1:0):E.o(clamp((.3-t)/.3,0,1)));
  }
  /* the pin bursts the balloon; then the bird goes back in and the door shuts while the bucket falls (not awaited) */
  function pop(){
    var rm=rmq(),bx=B.x,by=B.yb-B.r;
    birdSet(1);doorSet(.12);
    B.pop=true;rb();
    say('Step 3: POP! The cuckoo’s pin bursts the balloon, and the bucket drops onto the ramp…');
    pf.setAttribute('transform','translate('+bx+' '+by+')'+(rm?'':' scale(.55)'));pf.style.display='';
    if(!rm)scraps(bx,by);
    tw(rm?.4:.6,function(p,q){
      var u=q*(rm?.4:.6);
      if(!rm&&u<.12)pf.setAttribute('transform','translate('+bx+' '+by+') scale('+(.55+.55*E.o(u/.12)).toFixed(2)+')');
      if(u>=.2)pf.style.display='none';
      if(rm){birdSet(u<.2?1:0);doorSet(u<.2?.12:1)}
      else{birdSet(1-E.io(clamp((u-.12)/.3,0,1)));doorSet(.12+.88*E.io(clamp((u-.4)/.2,0,1)))}
    }).then(function(){reset();hands(0,360)}).catch(function(){});
  }
  return{reset:reset,wake:wake,pop:pop};
})();
/* cannon: pivots on the apex of its cradle (plank coordinates CN.px, CN.py); angle 0 = barrel along the plank, -90 = upright */
var CN={px:32,py:-28,mz:34,aim:[747,486]};   /* aim: the funnel exit; the upright cannon hangs on its pivot and keeps pointing there whatever the plank tilt */
var cannon={
  ang:-90,up:true,
  aimAng:function(){var q=pw(CN.px,CN.py);return Math.atan2(CN.aim[1]-q[1],CN.aim[0]-q[0])*180/Math.PI-PL.th},
  track:function(){if(cannon.up)cannon.set(cannon.aimAng())},
  set:function(a){cannon.ang=a;$('#cbar').setAttribute('transform','translate('+CN.px+' '+CN.py+') rotate('+a+')')},
  /* a point given in barrel coordinates (lx along the barrel, ly across it) -> world coordinates, at the current plank and barrel angles */
  pt:function(lx,ly){var a=cannon.ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return pw(CN.px+lx*c-ly*s,CN.py+lx*s+ly*c)},
  tilt:function(){var a0=cannon.ang;cannon.up=false;return tw(.4,function(p){cannon.set(lerp(a0,-24,p))},E.i).then(function(){return tw(.2,function(p){cannon.set(lerp(-24,-30,p))},E.o)})},
  reset:function(){cannon.up=true;cannon.track();cannon.load(false);cannon.fuse(0);cannon.lit(false);$('#smoke').innerHTML=''},
  load:function(v){$('#cball').style.display=v?'':'none'},
  lit:function(v){$('#spark').style.display=v?'':'none'},
  fuse:function(p){
    var f=$('#fuse'),L=f.getTotalLength(),l=(1-p)*L,q=f.getPointAtLength(l);
    f.style.strokeDasharray=l+' '+(2*L);$('#spark').setAttribute('transform','translate('+q.x+' '+q.y+')');
  },
  /* a shot is a parabola launched along the barrel's world angle th (degrees above horizontal). Horizontal speed is steady,
     height = dx*tan(th) - k*dx^2. For a hit k is chosen so the arc ends on the lock; a miss uses the muzzle's own k = G/cos^2(th). */
  shot:function(x0,y0,th,k,x1,dur){
    var t=Math.tan(th*Math.PI/180);
    return tw(dur,function(p){var dx=(x1-x0)*p;ball(x0+dx,y0-(dx*t-k*dx*dx),p*500)});
  },
  /* the caller decides the outcome ('hit' | 'miss' | 'empty') from the see-saw state at the moment the fuse burns out */
  fire:function(out){
    var m=cannon.pt(CN.mz,0),th=-(cannon.ang+PL.th),rad=th*Math.PI/180,cs=Math.cos(rad);
    cannon.lit(false);
    puff(m[0],m[1],out==='empty'?4:2);
    if(out==='empty'){bad(m[0],m[1]-34);failAt(3,'Step 4 fails: the fuse burns out and the cannon fires\u2026 with nothing inside. Pfft. One sad puff of smoke.');return tw(1,function(){})}
    cannon.load(false);ballEl.style.display='';ball(m[0],m[1],0);
    if(out==='hit'){
      say('Step 4: BANG! The see-saw is pressed, so the cannon is tilted just right and the shot arcs up toward the padlock\u2026');
      var dx=LK[0]-m[0],k=(dx*Math.tan(rad)-(m[1]-LK[1]))/(dx*dx);
      return cannon.shot(m[0],m[1],th,k,LK[0],dx/(170*cs)).then(function(){
        ballEl.style.display='none';succeed(3);say('CRACK! The padlock shatters, the cage door swings open, and the cat is free!');finishRun('success');
        confetti(LK[0]-24,LK[1]-10).catch(function(){});return door.open()});
    }
    say('Step 4: BANG! But the see-saw was not pressed, so the cannon is tilted too flat\u2026');
    var X=820,dx2=X-m[0],k2=.0044/(cs*cs),yi=m[1]-(dx2*Math.tan(rad)-k2*dx2*dx2);   /* same muzzle speed as a hit; it reaches the door face just left of the hinges, well below the lock */
    return cannon.shot(m[0],m[1],th,k2,X,Math.max(.2,dx2/(170*cs)))
      .then(function(){return tw(.4,function(p){ball(lerp(X,X-18,p),lerp(yi,576,p*p)-12*p*(1-p)*4,400+p*300)})})
      .then(function(){bad(X-18,yi-16);failAt(3,'Step 4 fails: the shot was too flat, slammed into the cage door below the lock and dropped to the floor. The lock is still on.')});
  }
};

/* ---- the four steps; each returns true to carry on, false when the run ended ---- */
async function stepButton(){
  say('Step 1: CLICK! The signal races up the wire to the spring\u2026');
  wires.surge(1,MC.LAUNCH-.1);   /* surge + flash finish just before the BOING */
  await tw(MC.LAUNCH-.1,function(){});
  await tw(.1,function(p){setSpring(lerp(46,58,p));ball(lerp(60,69,p),86,p*60)});
  succeed(0);say('Step 1: BOING! The spring launches the ball down the ramps.');phase('launch');
  return true;
}
async function stepPad(n){
  var rd=(CFG.BALL_TO_GATE-.5-3*.45)/4;   /* launch arc .5 s + three drops .45 s + four rolls = BALL_TO_GATE */
  if(n===2){skip(2);setSpring(58);ball(69,86,60);say('Step 2: the ball is already rolling. Get the cat onto the switch pad before it reaches the gate!');phase('launch')}
  else say('Step 2: the ball tumbles down the ramps. The gate must be up before the end of the fourth ramp: the cat has to lie on the switch pad.');
  await tw(.5,function(p){ball(lerp(69,98,p),lerp(86,106,p*p),60+p*200)});
  M.step=2;
  await roll(0,96,290,rd);await fall(290,ry(0,290)-8,322,ry(1,322)-8);
  await roll(1,322,86,rd);await fall(86,ry(1,86)-8,56,ry(2,56)-8);
  await roll(2,56,290,rd);await fall(290,ry(2,290)-8,322,ry(3,322)-8);
  await roll(3,322,110,rd);
  M.arrived=true;
  if(M.gateP<MC.GATE_OK){
    await tw(.85,function(p){var t=p*.85;ball(110-95*t,362+300*t*t,-t*400)});
    bad(34,540);failAt(1,M.padOn?'Step 2 fails: the cat got onto the pad too late, so the gate was still going up. The ball sails off the edge.':'Step 2 fails: no cat on the pad means no wall. The ball sails off the edge and bounces away.');
    return false;
  }
  M.gateLock=true;
  say('Step 2: the gate is up! The ball bounces off it and drops onto the last ramp.');
  await tw(.15,function(p){ball(110-15*p,362+6*p)});   /* bounces off the gate's side face */
  await fall(95,368,97,422,.35);
  succeed(1);
  return true;
}
async function stepBalloon(n){
  if(n===3){skip(3);M.gateLock=true;M.gateP=1;setGate(1);ball(418,447,0);say('Step 3: the ball is about to drop into the bucket. Get the cat to the crank!')}
  else await roll(4,97,418,1.8);
  await tw(.45,function(p){ball(418+42*p,447+43*p*p)});
  ballEl.style.display='none';B.inb=true;M.step=3;phase('bucket');
  say('Step 3: the ball plops into the bucket and the balloon inflates!');
  await tw(MC.INFLATE,function(p){B.r=6+28*p;rb()},E.o);
  say('Step 3: the balloon is rising! A spider web will catch it for a few seconds. The cat has to turn the crank so the fan can blow it over to the cuckoo clock before it floats away\u2026');
  var out=await balloonPhase((438+70)/MC.BALLOON_AWAY);
  if(out==='away'){bad(460,40);failAt(2,'Step 3 fails: nobody turned the crank in time, so the fans never started. The balloon and bucket float away into the sky.');return false}
  var y0=B.yb,x0=B.x,woke=false;
  say('Step 3: the fans are spinning! They blow the balloon toward the cuckoo clock…');
  /* a balloon that has risen above the lower fan's wind (centre higher than y 205) is pushed along a straight slope by the upper fan; one still level with the lower fan is pushed across by it */
  var high=MC.FAN2&&y0-B.r<205;
  /* steady drift. It eases in over the first 20 % (the wind picks it up), then moves at a constant speed and is still moving when the pin hits */
  await tw(CK.BLOW,function(p,q){
    var e=q<.2?q*q/.36:(q-.1)/.9;B.x=lerp(x0,CK.X,e);
    B.yb=high?lerp(y0,CK.Y,e):lerp(y0,CK.Y,E.o(Math.min(1,q*1.5)))-Math.sin(q*Math.PI)*6;rb();
    var t=CK.BLOW*(1-q);
    if(!woke&&t<=CK.WAKE){woke=true;say('Step 3: the cuckoo clock whirs awake as the balloon drifts closer…');phase('clock')}
    clock.wake(t);
  });
  clock.pop();succeed(2);phase('pop');
  await tw(CK.FALL,function(p){B.yb=p<.8?lerp(CK.Y,CK.LAND+2,E.i(p/.8)):lerp(CK.LAND+2,CK.LAND,(p-.8)/.2);rb()});   /* the bucket drops onto the ramp with a small bounce */
  say('Step 3: the bucket lands on the ramp and tips\u2026');phase('land');
  await tw(CK.TIP,function(p){B.th=90*p;rb()},E.io);
  return true;
}
async function stepCannon(n){
  var px;
  if(n===4){skip(4);M.gateLock=true;M.gateP=1;setGate(1);B={x:CK.X,yb:CK.LAND,r:8,th:90,inb:false,pop:true};rb();ballEl.style.display='';ball(688,374,0)}
  else{px=B.x+18;await tw(1.3,function(p){var x=lerp(px+12,688,p*(.5+.5*p));ball(x,ps(x)-8,x*7)})}
  M.step=4;
  say('The ball tumbles into the funnel and swirls around\u2026 the fuse is lit! The cat has until it burns out to press the see-saw.');
  cannon.lit(true);M.t.fuse=now();phase('funnel');
  var fuseP=tw(CFG.FUSE_SECONDS,function(p){cannon.fuse(p)});fuseP.catch(function(){});
  layer(true);   /* from here the ball swirls behind the funnel's front wall */
  await tw(.3,function(p){ball(lerp(688,691,p),lerp(374,399,p*p),p*60)});
  await tw(4,function(p){
    var u=.45*p+.55*p*p,w=lerp(54,3,u),yc=400+58*u,f=u*4.2*2*Math.PI;
    ball(747-w*Math.cos(f),yc+.24*w*Math.sin(f),f*57);
  });
  var loaded=$('#dbgLoad').checked,dr=cannon.pt(CN.mz+2,0);
  if(loaded){
    say('Step 4: the ball drops into the upright cannon. Its weight tips the barrel over and tilts the see-saw. The fuse is still burning\u2026');
    await tw(.5,function(p){var y=lerp(460,dr[1],p*p);if(y>486)layer(false);ball(lerp(747,dr[0],p),y,p*200)});
    ballEl.style.display='none';cannon.load(true);M.loaded=true;updPT();
    await cannon.tilt();
  }else{
    say('Step 4: the ball bounces off the see-saw and misses the cannon\u2026');
    var d2=pw(4,-12);
    await tw(.4,function(p){var y=lerp(460,d2[1],p*p);if(y>486)layer(false);ball(lerp(747,d2[0],p),y,p*200)});
    await tw(.7,function(p){ball(lerp(d2[0],680,p),lerp(d2[1],576,p*p)-50*p*(1-p)*4,p*500)});
    ballEl.style.display='none';
  }
  await fuseP;
  /* the fuse burns out: is the cat pressing the see-saw down right now? */
  var pressed=M.seesawOn&&PL.th<=0,out=loaded?(pressed?'hit':'miss'):'empty';
  var fp=cannon.fire(out);
  M.loaded=false;updPT();
  endAction('pressSeesaw','fired');   /* the see-saw action always ends when the cannon fires */
  await fp;
}
async function runFrom(n){
  try{
    if(n<=1&&!(await stepButton()))return;
    if(n<=2&&!(await stepPad(n)))return;
    if(n<=3&&!(await stepBalloon(n)))return;
    await stepCannon(n);
  }catch(e){if(e!=='x')throw e}
}

/* ---- cat events: the only way the cat touches the machine ---- */
function startRun(t){
  if(M.state==='done')reset(false);else rows.forEach(function(r){r.res.textContent=''});
  M.state='running';M.step=1;M.t.start=t;runSeq++;
  runFrom(1).catch(function(e){console.error(e)});
}
function catEvent(name,on,t){
  t=t===undefined?now():t;on=on!==false;
  if(name==='buttonPressed'){
    M.btnOn=on;M.t.button=t;applyFlags();
    if(on&&live&&(M.state==='idle'||M.state==='done'))startRun(t);
  }else if(name==='onPad'){M.padOn=on;if(on){M.t.pad=t;wires.surge(2,.55)}applyFlags()}
  else if(name==='crankTurn'){M.crankOn=on;if(on)M.t.crank=t}
  else if(name==='seesawPressed'){M.seesawOn=on;if(on)M.t.seesaw=t;applyFlags()}
}
/* start at step n (a drill). Step 1 just readies the machine and waits for the cat. */
function drill(n){
  reset(false);n=n||1;
  if(n<=1)return;
  M.state='running';M.t.start=now();runSeq++;
  runFrom(n).catch(function(e){console.error(e)});
}
/* ---- per-frame physics: plank, gate, crank and fan ---- */
function tick(dt){
  var d=PT-PL.th,k;
  if(d){k=MC.PLANK.speed*dt;setPlank(Math.abs(d)<=k?PT:PL.th+(d>0?k:-k))}
  cannon.track();
  /* the gate follows the pad at any time (idle, running, done). Only a locked-open gate stays up, and once the ball has arrived the gate no longer moves. */
  var gt=M.gateLock?1:(M.state==='running'&&M.arrived?M.gateP:(M.padOn?1:0));
  if(M.gateP!==gt){k=dt/MC.GATE_RISE;M.gateP=gt>M.gateP?Math.min(gt,M.gateP+k):Math.max(gt,M.gateP-k);setGate(M.gateP)}
  var ct=M.crankOn?MC.CRANK_SPEED:0;
  crank+=(ct-crank)*(1-Math.exp(-dt/MC.CRANK_TAU));if(!ct&&crank<2)crank=0;
  if(crank>0){gA+=crank*dt;applyGears()}
  var w=crank>MC.BLOW_SPEED?1:0;if(w!==windOn){windOn=w;$('#wind').style.opacity=w;$('#wind2').style.opacity=w}
  if(M.state==='done'&&now()-M.doneAt>MC.AUTO_RESET)reset(true);
}
function info(){
  var on=[M.btnOn&&'button',M.padOn&&'pad',M.crankOn&&'crank',M.seesawOn&&'see-saw'].filter(Boolean).join(', ')||'nobody';
  return 'machine: '+M.state+(M.state==='running'?' (step '+M.step+')':'')+'   gate '+Math.round(M.gateP*100)+'%   crank '+Math.round(crank)+'\u00b0/s   plank '+PL.th.toFixed(0)+'\u00b0\ncat on: '+on+
    (lastRun?'\nlast run: '+lastRun.outcome+(lastRun.failedAt?' at step '+lastRun.failedAt:'')+'  ['+lastRun.steps.join(', ')+']':'');
}

setSpring(46);
$('#rs').addEventListener('click',function(){reset(false)});
reset(false);
return{run:drill,live:function(v){live=!!v;if(!live)$('#say').textContent=''},reset:function(){reset(false)},tick:tick,plank:function(a){PT=a;setPlank(a);cannon.track()},plankAngle:function(){return PL.th},
  plankY:function(x){var a=PL.th*Math.PI/180;return 555+(x-715)*Math.tan(a)-4/Math.cos(a)},
  catEvent:catEvent,abort:function(n,msg){if(M.state!=='done')failAt(n-1,msg)},toggle:ok,info:info,
  onPhase:function(f){phaseCbs.push(f)},onRunEnd:function(f){runCbs.push(f)},
  results:function(){return M.res.slice()},lastRun:function(){return lastRun},state:function(){return M},
  runNo:function(){return M.state==='running'?runSeq:0},setWhy:function(f){whyFn=f}};
})();
APP.world=world;APP.machine=machine;
})();
