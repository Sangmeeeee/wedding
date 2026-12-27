// One-shot, progressive-enhancement reveal; never leave important content hidden.
(function(){
 if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("reveal-once");observer.unobserve(entry.target)}});
 },{root:null,threshold:.04,rootMargin:"0px 0px -12px 0px"});
 document.querySelectorAll("[data-reveal]").forEach(function(el){observer.observe(el)});
})();
