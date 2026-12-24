/* Operant Conditioning Lab: the animals (APP.crew). Each is a model (pigeon.js, quad.js, robot.js) with
 * a pose that moves toward where its current move sends it.
 *   crew.add(id, model, o)   o: x, y, s (scale), face (1 right, -1 left), ink
 *   crew.get(id), crew.each(fn), crew.update(dt), crew.draw(ctx)
 * An actor:
 *   P, T            its pose now, and the pose it is heading for (the model's rest() lists them)
 *   st              'idle', 'walk' or 'act'; act: the move's name; t: seconds into it
 *   go(name, o)     play a move. o: dur, done(), and whatever the move reads (a.o)
 *   walk(x, o)      o: done(), speed, face (which way to face on arriving), y (it ends at this y)
 *   stop()          stand idle now; nothing is called back
 *   sleep(on)       asleep: it does nothing until woken
 *   put(x, y, face) place it
 *   top()           the scene point just above its head
 * A model is { rest(), pose(a, dt), draw(ctx, P, a), top(P), dur: { move: seconds }, speed }.
 * pose() sets a.T (or a.P itself for a part it steers directly, naming it in a.raw).
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,FIX={x:1,y:1,s:1,ph:1,ink:1},A={},order=[];
function Actor(id,model,o){
  var a=this,P=model.rest(),k;
  a.id=id;a.model=model;a.P=P;a.T=model.rest();a.home={x:o.x,y:o.y,face:o.face||1};
  P.x=o.x;P.y=o.y;P.s=o.s;P.ink=o.ink||1.2;a.face=o.face||1;
  a.st='idle';a.act=null;a.t=0;a.ph=APP.rand()*9;a.dur=0;a.o={};a.done=null;a.asleep=false;a.blink=2;a.raw={};a.rate=13;a.moved=0;
  model.pose(a,0);for(k in P)if(!FIX[k])P[k]=a.T[k];
}
Actor.prototype={
  go:function(name,o){
    var a=this;o=o||{};a.st='act';a.act=name;a.t=0;a.o=o;a.dur=o.dur||a.model.dur[name]||1;a.done=o.done||null;
    a.x0=a.P.x;a.y0=a.P.y;a.yaw0=a.P.yaw;a.n=0;
  },
  walk:function(x,o){
    var a=this;o=o||{};
    if(Math.abs(x-a.P.x)<1){a.st='idle';a.act=null;a.t=0;if(o.face)a.face=o.face;if(o.y!==undefined)a.P.y=o.y;if(o.done)o.done();return}
    a.st='walk';a.act=null;a.t=0;a.tx=x;a.o=o;a.done=o.done||null;a.x0=a.P.x;a.y0=a.P.y;
  },
  stop:function(){var a=this;a.st='idle';a.act=null;a.t=0;a.done=null;a.o={};if(a.model.end)a.model.end(a)},
  sleep:function(on){this.asleep=!!on;if(on)this.stop()},
  put:function(x,y,face){var a=this;a.P.x=x;a.P.y=y;if(face)a.face=face;a.stop()},
  top:function(){return this.model.top(this.P,this)},
  update:function(dt){
    var a=this,P=a.P,T=a.T,M=a.model,R=M.rest(),k,q,st,d;
    a.t+=dt;a.ph+=dt;a.rate=13;a.raw={};a.moved=0;
    for(k in R)if(!FIX[k])T[k]=R[k];
    if(a.st==='walk'){
      q=a.tx-P.x;a.face=q>0?1:-1;st=Math.min(Math.abs(q),(a.o.speed||M.speed)*dt);P.x+=st*a.face;a.moved=st;if(a.o.y!==undefined)P.y=a.y0+(a.o.y-a.y0)*(1-Math.abs(a.tx-P.x)/Math.max(1,Math.abs(a.tx-a.x0)));
      if(Math.abs(a.tx-P.x)<.5){a.st='idle';a.t=0;if(a.o.face)a.face=a.o.face;d=a.done;a.done=null;if(d)d()}
    }
    M.pose(a,dt);
    for(k in R)if(!FIX[k]&&!a.raw[k])P[k]+=(T[k]-P[k])*(1-Math.exp(-((M.rates&&M.rates[k])||a.rate)*dt));
    a.blink-=dt;if(a.blink<0)a.blink=1.6+APP.rand()*3;
    P.lid=a.asleep||a.shut?1:(a.blink<.12?1:0);
    if(a.st==='act'&&a.t>=a.dur){d=a.done;a.st='idle';a.act=null;a.t=0;a.done=null;if(M.end)M.end(a);if(d)d()}
  },
  draw:function(c){
    var a=this,P=a.P,sh=a.model.shadow?a.model.shadow(P):[30,7,0];
    c.fillStyle=APP.rig.art('ink');c.globalAlpha=.16*sh[2];c.beginPath();c.ellipse(P.x+(sh[3]||0),a.floor!==undefined?a.floor:P.y+1,sh[0]*P.s,sh[1]*P.s,0,0,7);c.fill();c.globalAlpha=1;
    a.model.draw(c,P,a);
  }
};
APP.crew={
  add:function(id,model,o){A[id]=new Actor(id,model,o);order.push(A[id]);return A[id]},
  get:function(id){return A[id]},
  each:function(f){order.forEach(f)},
  update:function(dt){order.forEach(function(a){a.update(dt)})},
  draw:function(c){order.slice().sort(function(a,b){return a.P.y-b.P.y}).forEach(function(a){if(!a.hidden)a.draw(c)})}
};
})();
