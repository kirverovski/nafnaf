"use strict";
(() => {
 const mq=matchMedia("(prefers-reduced-motion: reduce)");
 const allow=()=>!mq.matches;
 const rail=document.getElementById("review-rail");
 const cards=rail?[...rail.children]:[];
 let track,group,loopWidth=0,duration=0,timer=0,automatic=false,pressed=false,keyFocus=false,ignoreScrollUntil=0;
 function currentOffset(){
  const raw=getComputedStyle(track).transform;
  // Safari can return a 3D matrix for translate3d, even for an x-only shift.
  if(raw==="none")return 0;
  try{return Math.max(0,-new DOMMatrixReadOnly(raw).m41);}
  catch{
   const values=raw.slice(raw.indexOf("(")+1,-1).split(",").map(Number);
   return Math.max(0,-(values[values.length===16?12:4]||0));
  }
 }
 function measure(){
  loopWidth=group?.getBoundingClientRect().width||0;
  duration=loopWidth/49;
 }
 function state(key){if(rail)rail.dataset.autoplayState=key}
 function start(){
  if(!track||!allow()||pressed||keyFocus||document.hidden||automatic)return;
  measure();
  if(loopWidth<=rail.clientWidth||!duration)return;
  const phase=rail.scrollLeft%loopWidth;
  track.style.setProperty("--naf-review-time",duration+"s");
  track.style.setProperty("--naf-review-phase",-(phase/49)+"s");
  ignoreScrollUntil=performance.now()+150;
  rail.scrollLeft=0;
  // Restart from the manual scroll position, without jumping when autoplay resumes.
  rail.classList.add("naf-review-running");automatic=true;state("running");
 }
 function stop(){
  if(!automatic)return;
  const phase=loopWidth?currentOffset()%loopWidth:0;
  automatic=false;
  rail.classList.remove("naf-review-running");
  ignoreScrollUntil=performance.now()+180;
  rail.scrollLeft=phase;
  state("manual");
 }
 function hold(ms=2700){
  stop();
  clearTimeout(timer);
  timer=setTimeout(start,ms);
 }
 if(rail&&cards.length){
  track=document.createElement("div");track.className="naf-review-track";
  group=document.createElement("div");group.className="naf-review-sequence";
  const replica=document.createElement("div");replica.className="naf-review-sequence naf-review-copy";
  replica.setAttribute("aria-hidden","true");
  for(const item of cards){
   const cl=item.cloneNode(true);cl.dataset.copy="true";cl.tabIndex=-1;
   cl.querySelectorAll("[tabindex],a,button").forEach(e=>e.tabIndex=-1);
   group.append(item);replica.append(cl);
  }
  track.append(group,replica);rail.append(track);rail.classList.add("review-strip-ready");
  const press=()=>{pressed=true;hold()};
  const release=()=>{if(pressed){pressed=false;hold()}};
  rail.addEventListener("pointerdown",press,{passive:true});
  window.addEventListener("pointerup",release,{passive:true});
  window.addEventListener("pointercancel",release,{passive:true});
  if(!("PointerEvent" in window)){
   rail.addEventListener("touchstart",press,{passive:true});
   window.addEventListener("touchend",release,{passive:true});
   window.addEventListener("touchcancel",release,{passive:true});
  }
  rail.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)hold()},{passive:true});
  rail.addEventListener("scroll",()=>{if(!automatic&&allow()&&performance.now()>ignoreScrollUntil)hold()},{passive:true});
  rail.addEventListener("focusin",ev=>{
   if(ev.target.matches?.(":focus-visible")){keyFocus=true;hold()}
  });
  rail.addEventListener("focusout",ev=>{
   if(!rail.contains(ev.relatedTarget)&&keyFocus){keyFocus=false;hold(900)}
  });
  window.addEventListener("resize",()=>{
   const before=loopWidth;
   measure();
   if(before!==loopWidth&&automatic){stop();start()}
  },{passive:true});
  document.addEventListener("visibilitychange",()=>{
   if(document.hidden){clearTimeout(timer);pressed=false}
   else start();
  });
 }
 function motionState(){
  if(!allow()){
   stop();clearTimeout(timer);state("reduced");
  }else if(!automatic){state("manual");start()}
 }
 mq.addEventListener?.("change",motionState);
 motionState();
})();

(() => {
 const qs=id=>document.getElementById(id);

 // Keep live controls aligned with the homepage design without treating draft
 // texts as contractual terms. The data link points to the existing agreement.
 const docs=document.querySelector("footer .closing-docs");
 if(docs&&!docs.querySelector("[data-site-policy]")){
  const groups=docs.querySelectorAll(".closing-doc-group");
  const privacy=docs.querySelector('a[href*="privacy.html"]');
  if(groups.length===2&&privacy&&!qs("foot-returns")&&!qs("foot-terms")){
   const addDoc=(group,id,label,contents,prepend=false)=>{
    const button=document.createElement("button");
    button.type="button";button.className="closing-link";button.dataset.footerPanel=id;
    button.dataset.sitePolicy="true";button.setAttribute("aria-haspopup","dialog");
    button.setAttribute("aria-controls",id);button.textContent=label;
    prepend?group.prepend(button):group.append(button);
    const panel=document.createElement("dialog");panel.id=id;panel.className="closing-sheet";
    const title=id+"-heading";panel.setAttribute("aria-labelledby",title);
    panel.innerHTML='<div class="closing-sheet-head"><div><p class="closing-sheet-tag">НАФНАФИКИ · СОЧИ</p><h2 id="'+title+'">'+label+'</h2></div><form method="dialog"><button class="x" aria-label="Закрыть" type="submit" autofocus>×</button></form></div><div class="closing-sheet-body">'+contents+'</div>';
    document.body.append(panel);
   };
   addDoc(groups[0],"foot-returns","Отмена, перенос и возврат",
    '<p>Если нужно отменить или перенести заказ либо обсудить возврат, свяжитесь с нами. Укажите дату праздника и имя, на которое он оформлен.</p><p><a href="tel:+79654745262">Позвонить</a> · <a href="https://wa.me/79654745262" target="_blank" rel="noopener noreferrer">Написать в WhatsApp</a></p>',true);
   const agree=document.createElement("a");agree.className="closing-link";agree.dataset.sitePolicy="true";
   agree.href="/privacy.html#consent";agree.textContent="Согласие на обработку персональных данных";privacy.after(agree);
   addDoc(groups[1],"foot-terms","Условия пользования сайтом",
    '<p>Заявка на сайте не подтверждает заказ. Дату, программу и итоговую стоимость согласуем до оплаты.</p><p>Как обрабатываются данные при отправке заявки, указано в <a href="/privacy.html">политике конфиденциальности</a>.</p>');
  }
 }
 for(const entry of document.querySelectorAll("button[data-footer-panel]")){
  const panel=qs(entry.dataset.footerPanel);
  if(!panel||typeof panel.showModal!=="function")continue;
  let previousOverflow="",dest="";
  entry.addEventListener("click",()=>{
   dest="";panel.scrollTop=0;panel.showModal();
   previousOverflow=document.body.style.overflow;
   document.body.style.overflow="hidden";
  });
  panel.addEventListener("close",()=>{
   document.body.style.overflow=previousOverflow;
   const next=dest&&qs(dest.slice(1));dest="";
   if(!next){entry.focus({preventScroll:true});return;}
   if(!next.hasAttribute("tabindex"))next.setAttribute("tabindex","-1");
   requestAnimationFrame(()=>{
    history.replaceState(null,"","#"+next.id);
    next.focus({preventScroll:true});
    next.scrollIntoView({block:"start",behavior:"instant"});
   });
  });
  panel.addEventListener("click",e=>{
   if(e.target!==panel)return;
   const box=panel.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close();
  });
  panel.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener("click",e=>{
   const hash=link.getAttribute("href");if(!qs(hash.slice(1)))return;
   e.preventDefault();dest=hash;panel.close();
  }));
 }
})();

/* Keep the existing gallery menu/footer label pointed at the interactive photo gallery. */
(()=>{const update=()=>{for(const a of document.querySelectorAll('a[href]')){if(a.textContent.trim()!=='Фотогалерея')continue;const href=a.getAttribute('href');if(['#gallery','/newyear.html#gallery','https://nafnafiki.ru/newyear.html#gallery','https://nafnafiki.ru/#gallery'].includes(href))a.href='/gallery/';}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();})();
