(()=>{
const costumeRail=document.querySelector("#host-costume-rail");
if(costumeRail){
 const showcase=costumeRail.closest(".host-costume-showcase");
 const fit=()=>showcase.style.setProperty("--host-page-width",document.documentElement.clientWidth+"px");
 fit();
 addEventListener("resize",fit,{passive:true});
 const carousel=costumeRail.closest(".costume-carousel");
 const slides=Array.from(costumeRail.querySelectorAll(".costume-slide"));
 const choices=[...document.querySelectorAll("[data-host-choices]")];
 const dialog=document.querySelector("#host-costume-photo");
 const dots=Array.from(carousel.querySelectorAll(".costume-dot"));
 slides.forEach(slide=>slide.addEventListener("click",()=>{
  const stage=slide.querySelector(".costume-stage").cloneNode(true);
  stage.querySelectorAll("img").forEach(i=>i.loading="eager");
  dialog.querySelector(".host-photo-stage").replaceChildren(stage);
  dialog.querySelector(".host-photo-title").textContent=slide.dataset.caption;
  if(!dialog.open)dialog.showModal();
 }));
 dialog.querySelector(".host-photo-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 // Native snapping across either seam; only the middle cycle is interactive.
 const count=slides.length;
 const wrap=i=>(i%count+count)%count;
 function mirror(slide){
  const copy=document.createElement("div");
  copy.className="costume-slide";
  copy.setAttribute("aria-hidden","true");
  copy.innerHTML=slide.innerHTML;
  copy.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
  return copy;
 }
 costumeRail.prepend(...slides.map(mirror));
 costumeRail.append(...slides.map(mirror));
 const cells=Array.from(costumeRail.querySelectorAll(".costume-slide"));
 cells.forEach(cell=>cell.style.scrollSnapStop="always");
 let active=0, current=-1, raf=null, pointer=null, suppressClick=false, timer;
 const stop=i=>cells[i].offsetLeft+(cells[i].offsetWidth-costumeRail.clientWidth)/2;
 function update(){
  raf=null;
  const left=costumeRail.scrollLeft;
  const nearest=cells.reduce((best,_,i)=>Math.abs(stop(i)-left)<Math.abs(stop(best)-left)?i:best,0);
  if(current===nearest)return;
  current=nearest;
  active=wrap(current);
  cells.forEach((s,i)=>{
   s.toggleAttribute("data-current",i===current);
   if(Math.abs(i-current)===1)s.dataset.neighbor=i<current?"prev":"next";
   else delete s.dataset.neighbor;
  });
  slides.forEach((slide,i)=>slide.tabIndex=i===active?0:-1);
  choices.forEach((row,i)=>row.hidden=i!==active);
  dots.forEach((dot,i)=>{
   if(i===active)dot.setAttribute("aria-current","true");
   else dot.removeAttribute("aria-current");
  });
 }
 function go(i,instant=false){
  const index=instant?count+wrap(i):current+i-active;
  const snapNow=instant||reduced.matches;
  costumeRail.scrollTo({left:stop(index<0||index>=cells.length?count+wrap(i):index),behavior:snapNow?"instant":"smooth"});
  if(snapNow)update();
 }
 function settle(){
  if(pointer)return;
  update();
  if(current!==count+active)go(active,true);
 }
 carousel.dataset.ready="";
 go(0,true);
 costumeRail.addEventListener("scroll",()=>{
  if(raf===null)raf=requestAnimationFrame(update);
  clearTimeout(timer);
  timer=setTimeout(settle,180);
 },{passive:true});
 costumeRail.addEventListener("scrollend",settle);
 dots.forEach((dot,i)=>dot.addEventListener("click",()=>go(i,true)));
 costumeRail.addEventListener("click",event=>{
  if(suppressClick){suppressClick=false;event.stopImmediatePropagation();event.preventDefault();return;}
  const index=cells.indexOf(event.target.closest(".costume-slide"));
  if(index<0||index===current&&index===count+active)return;
  event.preventDefault();event.stopPropagation();
  if(index===current){go(active,true);slides[active].click();}
  else go(active+index-current);
 },true);
 carousel.addEventListener("keydown",event=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  event.preventDefault();
  const origin=dots.indexOf(document.activeElement);
  const from=origin<0?active:origin;
  const target=event.key==="Home"?0:event.key==="End"?slides.length-1:from+(event.key==="ArrowLeft"?-1:1);
  go(target,true);
  if(origin>=0)dots[wrap(target)].focus({preventScroll:true});
  else if(event.target.matches(".costume-slide"))costumeRail.focus({preventScroll:true});
 });
 costumeRail.addEventListener("pointerdown",event=>{
  suppressClick=false;
  if(event.pointerType!=="mouse"||event.button!==0)return;
  pointer={id:event.pointerId,x:event.clientX,left:costumeRail.scrollLeft,from:active,dragged:false};
 });
 costumeRail.addEventListener("pointermove",event=>{
  if(!pointer||event.pointerId!==pointer.id||event.buttons!==1)return;
  const delta=event.clientX-pointer.x;
  if(!pointer.dragged&&Math.abs(delta)<8)return;
  if(!pointer.dragged){
   pointer.dragged=true;
   costumeRail.setPointerCapture(event.pointerId);
   costumeRail.classList.add("is-dragging");
  }
  costumeRail.scrollLeft=pointer.left-delta;
 });
 function finish(event){
  if(!pointer||event.pointerId!==pointer.id)return;
  if(pointer.dragged){
   suppressClick=true;
   const delta=event.clientX-pointer.x;
   const to=Math.abs(delta)>32&&active===pointer.from?pointer.from+(delta<0?1:-1):active;
   costumeRail.classList.remove("is-dragging");
   go(to);
  }
  pointer=null;
 }
 costumeRail.addEventListener("pointerup",finish);
 costumeRail.addEventListener("pointercancel",finish);
 if("ResizeObserver" in window)new ResizeObserver(()=>go(Math.max(0,active),true)).observe(costumeRail);
}

})();
