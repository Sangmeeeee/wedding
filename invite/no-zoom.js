/* Disable in-page pinch, double-click and modifier-wheel zoom on supported browsers.
   Ordinary single-finger scrolling, taps and keyboard text entry remain available. */
(function(){
 function cancel(event){if(event.cancelable)event.preventDefault();}
 function multiTouch(event){if(event.touches && event.touches.length > 1)cancel(event);}
 ["gesturestart","gesturechange","gestureend"].forEach(function(type){document.addEventListener(type,cancel,{passive:false});});
 document.addEventListener("touchstart",multiTouch,{passive:false});
 document.addEventListener("touchmove",multiTouch,{passive:false});
 document.addEventListener("dblclick",cancel,{passive:false});
 document.addEventListener("wheel",function(event){if(event.ctrlKey||event.metaKey)cancel(event);},{passive:false});
 document.addEventListener("keydown",function(event){if((event.ctrlKey||event.metaKey)&&["+", "-", "=", "0", "Add", "Subtract"].includes(event.key))cancel(event);});
})();
