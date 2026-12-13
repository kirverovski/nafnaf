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
  rail.addEventListener("naf:hold",()=>hold(6500));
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


/* Keep the static holiday siblings on the same public contact component. */
(() => {
 const header=document.querySelector("header.header.shell");
 const footer=document.querySelector("footer.contact-ending");
 if(!header||!footer||!header.querySelector(".header-phone"))return;
 const canonicalNumber="+7 (965) 474-52-62",call="tel:+79654745262";
 for(const el of [header.querySelector(".header-phone"),footer.querySelector(".closing-tel")]) {
  if(!el)continue;
  el.setAttribute("href",call);
  el.textContent=canonicalNumber;
  if(el.hasAttribute("aria-label"))el.setAttribute("aria-label","Позвонить: "+canonicalNumber);
 }
 const social=footer.querySelector(".closing-social");
 if(social&&!social.querySelector(".contact-wa-mark"))social.innerHTML="\n    <a class=\"closing-channel channel-max\" aria-label=\"MAX\" title=\"MAX\" href=\"https://max.ru/u/f9LHodD0cOL0OJUZMmoUbL_nn3hX7E8AfjA9xqHTZ54bXV3me0yTwdmjR6M\" target=\"_blank\" rel=\"noopener noreferrer\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M11.9 2.2c5.62 0 9.75 4.12 9.75 9.48 0 5.71-4.06 9.39-9.78 9.39-1.27 0-2.77-.33-3.85-.95-.25-.14-.53-.1-.76.04l-2.95 1.3c-.91.4-1.55-.17-1.55-1.08v-5.73A10.2 10.2 0 0 1 2.4 11.7c0-5.35 4-9.5 9.5-9.5Z\"/><path fill=\"#fffdf6\" d=\"M12.04 6.11c3.16 0 5.4 2.25 5.4 5.51 0 3.21-2.18 5.35-5.28 5.35-1.35 0-2.38-.4-3.1-1.07l-1.83 1.3c-.51.36-.9.03-.9-.47v-5.1c0-3.37 2.32-5.52 5.71-5.52Z\"/></svg></a>\n    <a class=\"closing-channel channel-tg\" aria-label=\"Telegram\" title=\"Telegram\" href=\"https://t.me/nafsochi\" target=\"_blank\" rel=\"noopener noreferrer\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M21.52 3.51a.87.87 0 0 0-.88-.14L2.79 10.28a.82.82 0 0 0 .04 1.55l4.6 1.51 10.03-6.38c.32-.2.5.22.25.43l-8.2 7.64-.37 4.6c.4.01.58-.18.81-.4l2.26-2.2 4.7 3.47c.86.47 1.44.23 1.65-.82l3.34-15.29a.9.9 0 0 0-.38-.88Z\"/></svg></a>\n    <a class=\"closing-channel channel-wa\" aria-label=\"WhatsApp\" title=\"WhatsApp\" href=\"https://wa.me/79654745262\" target=\"_blank\" rel=\"noopener noreferrer\"><svg class=\"contact-wa-mark\" width=\"23\" height=\"23\" viewBox=\"0 0 720 720\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M360,0C161.18,0,0,161.18,0,360c0,65.41,17.45,126.75,47.94,179.61L0,720l187.02-44.21c51.34,28.18,110.28,44.21,172.98,44.21,198.82,0,360-161.18,360-360S558.82,0,360,0ZM360,655.52c-60.17,0-116.13-17.98-162.82-48.87l-110.49,28.14,30.99-105.61c-33.53-47.93-53.2-106.26-53.2-169.19,0-163.21,132.31-295.52,295.52-295.52s295.52,132.31,295.52,295.52-132.31,295.52-295.52,295.52Z\" fill=\"currentColor\"></path><path d=\"M444.35,407.52l87.1,41.06c4,1.88,6.56,5.94,6.2,10.34-.94,11.46-5.54,34.43-26.13,55.02-58.12,58.12-162.49-7.64-166.74-10.18-25.67-13.79-50.06-32.24-73.19-55.36s-41.58-47.52-55.37-73.19c-2.55-4.24-68.31-108.61-10.18-166.74,20.59-20.59,43.56-25.19,55.02-26.13,4.41-.36,8.46,2.2,10.34,6.2l41.07,87.1c1.94,4.12,1.09,9.02-2.13,12.24l-30.61,30.61c-6.62,6.62-8.56,16.93-4,25.11,11.17,20.03,26.19,39.32,43.59,57.07,17.75,17.4,37.04,32.43,57.07,43.59,8.18,4.56,18.48,2.62,25.11-4l30.61-30.61c3.22-3.22,8.12-4.08,12.24-2.13Z\" fill=\"currentColor\"></path></svg></a>\n    <a class=\"closing-channel channel-phone\" aria-label=\"Позвонить\" title=\"Позвонить\" href=\"tel:+79654745262\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M7.1 3.2c.55-.16 1.1.12 1.33.63l1.33 3.2c.18.42.06.91-.28 1.2L8 9.54c-.16.16-.17.35-.08.53 1.26 2.45 3.01 4.2 5.46 5.46.19.1.39.08.54-.09l1.31-1.49c.3-.34.78-.46 1.22-.28l3.19 1.34c.51.21.79.77.63 1.31l-.54 1.9a2.42 2.42 0 0 1-2.57 1.78C9.04 19.29 4.21 14.45 3.5 6.35A2.4 2.4 0 0 1 5.28 3.8l1.82-.6Z\"/></svg></a>\n   ";
 if(social){
  const phone=social.querySelector(".channel-phone");
  const wa=social.querySelector(".channel-wa");
  if(phone)phone.setAttribute("href",call);
  if(wa)wa.setAttribute("href","https://wa.me/79654745262");
 }
 const banner="/assets/newyear-2027/media/images/logo-banner.webp";
 for(const logo of [header.querySelector(".brand img"),footer.querySelector(".closing-logo img")]){
  if(logo)logo.setAttribute("src",banner);
 }
 const previous=footer.querySelector(".closing-rating .closing-yandex");
 if(previous){
  const image=document.createElement("img");
  image.className="closing-yandex-icon";
  image.src="/assets/newyear-2027/media/yandex-maps.svg";
  image.alt="";
  image.width=32;image.height=32;image.loading="lazy";image.decoding="async";
  image.style.flex="none";
  previous.replaceWith(image);
 }
})();
