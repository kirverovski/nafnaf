(() => {
 "use strict";
 const rail=document.getElementById("hero-rail");
 const guide=document.getElementById("hero-rail-guide");
 if(!rail||!guide)return;
 const button=guide.querySelector("button");
 const label=button.querySelector("span");
 const max=()=>rail.scrollWidth-rail.clientWidth;
 const isEnd=()=>rail.scrollLeft>=max()-4;
 const sync=()=>{
  const rest=max();
  guide.hidden=rest<=4;
  if(guide.hidden)return;
  const end=isEnd();
  guide.toggleAttribute("data-at-end",end);
  const text=end?"К началу ленты":"Листайте, чтобы увидеть всех";
  if(label.textContent!==text)label.textContent=text;
  button.setAttribute("aria-label",end?"К началу ленты героев":"Следующие герои в ленте");
 };
 button.addEventListener("click",()=>{
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior=reduce?"instant":"smooth";
  if(isEnd())rail.scrollTo({left:0,behavior});
  else rail.scrollBy({left:Math.max(1,rail.clientWidth*.78),behavior});
 });
 rail.addEventListener("scroll",sync,{passive:true});
 window.addEventListener("resize",sync,{passive:true});
 if("ResizeObserver" in window)new ResizeObserver(sync).observe(rail);
 if("MutationObserver" in window)new MutationObserver(sync).observe(rail,{attributes:true,subtree:true,attributeFilter:["hidden"]});
 sync();
})();
