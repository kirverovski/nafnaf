(() => {
 "use strict";
 const trigger=document.querySelector(".naf-unified-head .preview-menu-trigger");
 const hero=document.querySelector(".naf-landing-mast");
 if(trigger && !trigger.hidden && hero){
  const origin=document.createElement("span");
  origin.className="home-menu-slot";
  origin.setAttribute("aria-hidden","true");
  trigger.replaceWith(origin);
  trigger.classList.add("home-fixed-menu");
  document.body.prepend(trigger);
  const align=()=>{
   const r=origin.getBoundingClientRect();
   trigger.style.setProperty("--home-menu-top",Math.max(0,Math.round(r.top+window.scrollY))+"px");
   trigger.style.setProperty("--home-menu-right",Math.max(0,Math.round(document.documentElement.clientWidth-r.right))+"px");
  };
  align();
  window.addEventListener("resize",align,{passive:true});
  if("ResizeObserver" in window){
   const observer=new ResizeObserver(align);
   observer.observe(origin.closest(".head-row"));
  }
 }
 const up=document.getElementById("home-back-to-top");
 if(!up)return;
 const sync=()=>{up.hidden=window.scrollY<=300;};
 window.addEventListener("scroll",sync,{passive:true});
 window.addEventListener("pageshow",sync);
 sync();
 up.addEventListener("click",()=>{
  document.querySelector(".naf-unified-head .naf-holiday-brand")?.focus({preventScroll:true});
  if(location.hash && location.hash!=="#top")history.replaceState(history.state,"","#top");
  window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
 });
})();
