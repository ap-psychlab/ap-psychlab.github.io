/* Operant Conditioning Lab: the animals moving about (APP.roam), during the introduction and before
 * the finale's run. Each wanders within its own part of the floor (config.ZONE) and does something
 * small there; no more than two are busy at once. Under reduced motion they stay where they are.
 *   roam.start()       from their places
 *   roam.home(done)    everyone back to its place, then done()
 *   roam.stop()        nobody is sent anywhere any more
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,CFG=APP.config,crew=APP.crew,rand=APP.rand,lerp=APP.lerp;
var DO={pigeon:['eat','eat','flap'],dog:['sniff','wag','sniff'],cat:['groom','look','groom'],robot:['wave','dance','headspin']},
    WAIT=[1.2,3.4],STEP=14,BACK=.45;   /* seconds between things; the shortest walk (scene units); the longest anyone takes to get back (seconds) */
var S=null,on=false,back=null;
function wait(s){s.busy=false;s.wait=lerp(WAIT[0],WAIT[1],rand())}
function wander(a,s){
  var z=CFG.ZONE[a.id],o=CFG.CREW[a.id],x=lerp(z[0],z[1],rand());
  if(Math.abs(x-a.P.x)<STEP)x=a.P.x>(z[0]+z[1])/2?Math.max(z[0],a.P.x-STEP):Math.min(z[1],a.P.x+STEP);
  s.busy=true;if(a.posture)a.posture='stand';
  a.walk(x,{y:o.y,done:function(){
    s.n++;a.go(DO[a.id][s.n%3],{done:function(){if(o.posture)a.posture=rand()<.7?o.posture:'stand';wait(s)}});
  }});
}
APP.game.onTick(function(dt){
  var busy=0,k;
  if(back){
    back.t+=dt;k=true;crew.each(function(a){if(a.st!=='idle')k=false});
    if(k||back.t>BACK+.1){k=back.done;back=null;k()}
    return;
  }
  if(!on)return;
  for(k in S)if(S[k].busy)busy++;
  crew.each(function(a){var s=S[a.id];if(s.busy)return;s.wait-=dt;if(s.wait<=0&&busy<2){busy++;wander(a,s)}});
});
APP.roam={
  stop:function(){on=false;back=null},
  start:function(){
    if(APP.RM)return;
    var i=0;S={};on=true;['robot','pigeon','cat','dog'].forEach(function(id){S[id]={busy:false,wait:.6+.9*i++,n:0}});
  },
  home:function(done){
    if(!on){done();return}
    on=false;back={t:0,done:done};
    crew.each(function(a){var o=CFG.CREW[a.id];a.stop();if(o.posture)a.posture='stand';a.walk(o.x,{y:o.y,face:o.face,speed:Math.max(50,Math.abs(o.x-a.P.x)/BACK)})});
  }
};
})();
