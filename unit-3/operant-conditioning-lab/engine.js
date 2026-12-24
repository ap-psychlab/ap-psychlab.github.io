/* Operant Conditioning Lab: what the cat has learned (APP.learning). Pure logic: no page.
 * Each behavior's strength is a rung from 0 to config.LEARN.TOP. A consequence moves the behavior
 * it lands on one rung: up for something that strengthens it, down for something that weakens it.
 *   learning.reset()        forget everything (every level starts fresh)
 *   learning.set(id, rung)  a starting strength
 *   learning.rung(id)       0 when nothing has landed on it
 *   learning.hit(id, dir)   dir 1 or -1; returns { id, from, to }
 *   learning.word(rung)     the meter's word
 *   learning.all()          { id: rung } of everything learned
 *   learning.pick(ids, w)   one of ids, drawn by weight: w(id) is each one's weight
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,L=APP.config.LEARN,clamp=APP.clamp,rungs={};
/* one of ids by weight: w(id) */
function pick(ids,w){var sum=0,i,r;ids.forEach(function(b){sum+=w(b)});r=APP.rand()*sum;for(i=0;i<ids.length;i++){r-=w(ids[i]);if(r<=0)return ids[i]}return ids[0]}
APP.learning={
  reset:function(){rungs={}},
  set:function(id,r){rungs[id]=clamp(r,0,L.TOP)},
  rung:function(id){return rungs[id]||0},
  hit:function(id,dir){var from=rungs[id]||0;rungs[id]=clamp(from+dir,0,L.TOP);return{id:id,from:from,to:rungs[id]}},
  word:function(r){return L.WORDS[r]},
  all:function(){var o={},k;for(k in rungs)o[k]=rungs[k];return o},
  pick:pick
};
})();
