/* Condition the Cat: the canvas over the scene (APP.stage): the four animals, and whatever a level
 * draws with them.
 *   stage.draw()               one frame: the level's things behind the animals, the animals, the
 *                              level's things in front (a level's draw(ctx, front))
 *   stage.hold(name, on)       an animal holds a station down, or lets go. name: buttonPressed,
 *                              onPad, crankTurn or seesawPressed
 *   stage.release()            every station let go
 *   stage.home(id)             the animal back in its place, at rest
 *   stage.homeAll(awake)       all four; awake: { id: true } for the ones that are up
 *   stage.click(on)            the switch's "Click!"
 *   stage.grain(c, x, y), stage.treat(c, x, y, turn)   small things more than one level draws
 * The canvas is drawn in scene units: it follows the view.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,CFG=APP.config,crew=APP.crew,view=APP.view,machine=APP.machine,art=APP.rig.art;
var cv=$('#cv'),c=cv.getContext('2d'),scene=$('#scene'),id;
for(id in CFG.CREW)crew.add(id,APP.models[id],CFG.CREW[id]);
function home(id){var a=crew.get(id),o=CFG.CREW[id];a.put(o.x,o.y,o.face);a.posture=o.posture;a.alarm=false;a.mood='calm';a.scared=false;a.look=null;a.shut=false;a.floor=undefined;a.P.roll=0;return a}
function draw(){
  var d=Math.min(3,window.devicePixelRatio||1),w=Math.round(scene.clientWidth*d),h=Math.round(scene.clientHeight*d),b=view.box(),l=APP.levels&&APP.levels.level();
  if(!w||!h)return;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  c.setTransform(w/b.w,0,0,w/b.w,-b.x*w/b.w,-b.y*w/b.w);c.clearRect(b.x,b.y,b.w,b.h);
  if(l&&l.draw)l.draw(c,false);
  crew.draw(c);
  if(l&&l.draw)l.draw(c,true);
}
APP.stage={
  draw:draw,home:home,
  homeAll:function(awake){crew.each(function(a){home(a.id).sleep(!(awake&&awake[a.id]))})},
  hold:function(name,on){APP.held[name]=!!on;machine.catEvent(name,!!on)},
  release:function(){['buttonPressed','onPad','crankTurn','seesawPressed'].forEach(function(n){if(APP.held[n]){APP.held[n]=false;machine.catEvent(n,false)}})},
  click:function(on){$('#clickTxt').classList.toggle('on',!!on)},
  grain:function(c,x,y){c.fillStyle=art('grain');c.strokeStyle=art('grain-dk');c.lineWidth=.5;c.beginPath();c.arc(x,y,1.7,0,7);c.fill();c.stroke()},
  treat:function(c,x,y,turn){
    c.save();c.translate(x,y);c.rotate(turn||0);c.fillStyle=art('treat');c.strokeStyle=art('ink');c.lineWidth=1;
    c.beginPath();c.moveTo(-4,-1.6);c.lineTo(4,-1.6);c.arc(5.2,-1.8,2,Math.PI,Math.PI*2.5);c.arc(5.2,1.8,2,-Math.PI*.5,Math.PI);c.lineTo(-4,1.6);c.arc(-5.2,1.8,2,0,Math.PI*1.5);c.arc(-5.2,-1.8,2,Math.PI*.5,Math.PI*2);c.closePath();c.fill();c.stroke();c.restore();
  }
};
})();
