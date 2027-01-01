"use strict";
const $=id=>document.getElementById(id);
const menu=$("menu"),order=$("order"),viewer=$("photo-dialog"),program=$("program-dialog"),choose=$("choose"),request=$("request-form");
const dateField=$("date"),timeField=$("holiday-time"),timeLabel=$("holiday-time-label");
const amount=$("order-amount"),priceNote=$("order-price-note");
const soloCharacter=$("solo-character"),soloLabel=$("solo-character-label");
const pricing=JSON.parse($("holiday-prices").textContent);
const money=new Intl.NumberFormat("ru-RU");
const isSoloProgram=code=>Object.hasOwn(pricing.soloRates,code);
const visitRates=code=>isSoloProgram(code)?pricing.soloRates[code]:pricing.duoRates[code];
const rub=price=>money.format(price)+" ₽";
const travel="Выезд уточним по адресу.";
function visitPeriod(date){
 if(date>="2026-12-01"&&date<="2026-12-29")return 1;
 if(date>="2026-12-30"&&date<="2026-12-31")return 2;
 if(date>="2027-01-01"&&date<="2027-01-07")return 3;
 return 0;
}
function syncTime(){
 const code=choose.value,rows=visitRates(code),band=visitPeriod(dateField.value);
 timeLabel.hidden=!rows;
 timeField.disabled=!rows;
 if(!rows){timeField.value="";return;}
 const signature=code+":"+band;
 if(timeField.dataset.prices===signature)return;
 const previous=timeField.value;
 timeField.replaceChildren(new Option("Выберите время",""), ...rows.map(([t,...rates])=>{
  const price=rates[band-1], label=band?t+" · "+(price==null?"по запросу":rub(price)):t;
  return new Option(label,t);
 }));
 timeField.dataset.prices=signature;
 timeField.value=rows.some(([t])=>t===previous)?previous:"";
}
function showPrice(value,note){
 if(amount.textContent!==value)amount.textContent=value;
 if(priceNote.textContent!==note)priceNote.textContent=note;
}
function syncEstimate(){
 const code=choose.value,date=dateField.value,band=visitPeriod(date),rows=visitRates(code);
 if(!code){showPrice("Выберите программу","Уточним стоимость на 13–14 января.");return;}
 if(document.body.dataset.holidayQuote==="true"){showPrice("По запросу","Стоимость и свободное время на 13–14 января уточнит менеджер.");return;}
 if(rows){
  const slot=rows.find(([t])=>t===timeField.value);
  const minAt=period=>Math.min(...rows.map(row=>row[period]).filter(Number.isFinite));
  if(!date){
   showPrice("от "+rub(minAt(1)),slot?"Выберите дату для выбранного времени.":"Выберите дату и время для точной цены.");
   return;
  }
  if(!band){showPrice("По запросу","На эту дату нет опубликованного тарифа.");return;}
  if(!slot){showPrice("от "+rub(minAt(band)),"Выберите время. "+travel);return;}
  const price=slot[band];
  if(price==null){showPrice("По запросу","Цену на это время уточнит менеджер.");return;}
  showPrice(rub(price),travel);
  return;
 }
 const base=pricing.base[code];
 if(!Number.isFinite(base)){showPrice("По запросу","Уточним цену программы.");return;}
 if(!date){showPrice("от "+rub(base),"Выберите дату праздника.");return;}
 if(!band){showPrice("По запросу","На эту дату нет опубликованного тарифа.");return;}
 const price=band===2?pricing.peakRates[code]:base;
 if(code==="spectacle"&&band!==1){
  showPrice(rub(price),"Уточним, доступен ли спектакль на эту дату. "+travel);
  return;
 }
 const includesTravel=code==="matinee"||code==="corporate";
 showPrice(rub(price),includesTravel?"Выезд уже входит в стоимость.":travel+" Цена не зависит от времени.");
}
function syncForm(){
 const isSolo=isSoloProgram(choose.value);
 soloLabel.hidden=!isSolo;soloCharacter.disabled=!isSolo;
 if(!isSolo)soloCharacter.value="";
 syncTime();syncEstimate();
}
for(const input of [choose,dateField,timeField]){
 input.addEventListener("input",syncForm);
 input.addEventListener("change",syncForm);
}
syncForm();
const returnFocus=new WeakMap(), sheets=[menu,order,viewer,program];
function open(sheet, trigger){
 returnFocus.set(sheet,trigger);
 sheet.showModal();sheet.scrollTop=0;
 document.body.style.overflow="hidden";
}
for(const sheet of sheets){
 sheet.querySelector("[data-close]").addEventListener("click",()=>sheet.close());
 sheet.addEventListener("click",e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();}});
 sheet.addEventListener("close",()=>{
   if(sheets.some(item=>item.open))return;
   document.body.style.overflow="";
   returnFocus.get(sheet)?.focus({preventScroll:true});
 });
}
const holidayMenuButton=$("open-menu");
function pinHolidayMenuButton(button){
 const row=button?.closest(".header-action");
 const main=button?.closest("main");
 if(!row||!main||main.parentElement!==document.body)return;
 const initial=button.getBoundingClientRect();
 const slot=document.createElement("span");
 slot.setAttribute("aria-hidden","true");
 slot.className="holiday-menu-anchor";
 Object.assign(slot.style,{display:"block",flex:"0 0 auto",width:initial.width+"px",height:initial.height+"px"});
 // Detach from the clipped first screen without changing the existing slot,
 // handlers, or native dialog. Body-level positioning also works on iOS.
 button.replaceWith(slot);
 main.before(button);
 Object.assign(button.style,{
  position:"fixed",zIndex:"24",margin:"0",
  top:"max(var(--holiday-menu-top, 12px), env(safe-area-inset-top, 0px))",
  right:"max(var(--holiday-menu-right, 12px), env(safe-area-inset-right, 0px))"
 });
 function align(){
  const rect=slot.getBoundingClientRect();
  const top=Math.max(0,Math.round(rect.top+window.scrollY));
  const right=Math.max(0,Math.round(document.documentElement.clientWidth-rect.right));
  button.style.setProperty("--holiday-menu-top",top+"px");
  button.style.setProperty("--holiday-menu-right",right+"px");
 }
 align();
 window.addEventListener("resize",align,{passive:true});
 window.addEventListener("pageshow",align);
 if("ResizeObserver" in window){
  const observer=new ResizeObserver(align);
  observer.observe(row.closest(".header")||row);
 }
}
pinHolidayMenuButton(holidayMenuButton);
holidayMenuButton.setAttribute("aria-controls","menu");
holidayMenuButton.setAttribute("aria-expanded","false");
holidayMenuButton.addEventListener("click",e=>{
 // The common site menu upgrades this control; keep the local menu as a fallback.
 if(holidayMenuButton.getAttribute("aria-controls")==="site-menu")return;
 open(menu,e.currentTarget);
 holidayMenuButton.setAttribute("aria-expanded","true");
});
menu.addEventListener("close",()=>holidayMenuButton.setAttribute("aria-expanded","false"));
menu.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>menu.close()));
document.addEventListener("click",e=>{
 const detail=e.target.closest("[data-details]");
 if(detail){
  const source=$("details-"+detail.dataset.details);
  if(!source)return;
  $("detail-title").textContent=source.dataset.title;
  $("detail-category").textContent=source.dataset.category;
  $("detail-content").replaceChildren(source.content.cloneNode(true));
  open(program,detail);
  return;
 }
 const b=e.target.closest("[data-book]");
 if(!b)return;
 if(b.dataset.book!==choose.value){choose.value=b.dataset.book;hide();}
 syncTime();
 if(b.dataset.time){
  timeField.value=b.dataset.time;
  hide();
 }
 syncForm();
 const trigger=program.open?returnFocus.get(program):b;
 if(program.open)program.close();
 open(order,trigger);
});
const photoLarge=$("photo-large"),costumeLarge=$("costume-large"),costumeCredit=$("costume-credit");
for(const b of document.querySelectorAll("[data-view], [data-costume-view]")){
 b.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  $("photo-title").textContent=b.dataset.caption;
  const stage=b.querySelector(".costume-stage");
  photoLarge.hidden=!!stage;costumeLarge.hidden=!stage;
  costumeCredit.hidden=!b.dataset.credit;
  if(stage){
   const enlarged=stage.cloneNode(true);
   enlarged.querySelectorAll("img").forEach(img=>{img.loading="eager";img.alt=img.dataset.figure;});
   costumeLarge.replaceChildren(enlarged);
   if(b.dataset.credit)costumeCredit.querySelector("a").href=b.dataset.credit;
  }else{
   costumeLarge.replaceChildren();
   photoLarge.src=b.dataset.view;photoLarge.alt=b.dataset.caption;
  }
  open(viewer,b);
 });
}
const costumeRail=$("costume-rail");
if(costumeRail){
 const carousel=costumeRail.closest(".costume-carousel");
 const slides=Array.from(costumeRail.querySelectorAll(".costume-slide"));
 const dots=Array.from(carousel.querySelectorAll(".costume-dot"));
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
function hide(){request.dispatchEvent(new Event("naf-lead-reset"));}
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const io=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add("shown");io.unobserve(item.target);}}),{threshold:.08});
 document.querySelectorAll(".reveal").forEach(n=>io.observe(n));
 document.documentElement.classList.add("has-reveal");
}

document.addEventListener("naf:holiday-order",e=>{
 if(order.open)return;
 syncForm();open(order,e.detail?.trigger||holidayMenuButton);
});
{
 const siteNavigation=document.createElement("script");
 siteNavigation.src="/assets/animator-landing/menu.js?v=approved-20261228";
 document.head.append(siteNavigation);
}

