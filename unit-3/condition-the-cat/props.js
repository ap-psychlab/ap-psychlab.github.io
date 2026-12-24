/* Condition the Cat: things a level adds to the scene (APP.props).
 *   props.feeder.show(x)   the automatic feeder comes down from the top of a level's view
 *   props.feeder.time(p)   its timer ring, 0 (just dropped) to 1 (about to drop)
 *   props.feeder.open()    its flap opens for a moment
 *   props.feeder.hide()
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,V=APP.config.VIEW.LEVEL;
var feeder=(function(){
  var el=$('#feeder'),ring=$('#fdRing'),C=2*Math.PI*13,tm=0;
  function time(p){ring.setAttribute('stroke-dasharray',(C*p).toFixed(2)+' '+C.toFixed(2))}
  return{
    show:function(x){$('#fdAt').setAttribute('transform','translate('+x+' '+V.y+')');time(0);el.classList.add('on')},
    hide:function(){el.classList.remove('on','drop')},
    time:time,
    open:function(){el.classList.add('drop');clearTimeout(tm);tm=setTimeout(function(){el.classList.remove('drop')},350)}
  };
})();
APP.props={feeder:feeder};
})();
