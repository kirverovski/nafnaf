
"use strict";
const $=id=>document.getElementById(id);
const rails=[...document.querySelectorAll(".rail-actions")];
for(const wrap of rails){
 const rail=$(wrap.dataset.for);
 const buttons=[...wrap.querySelectorAll("[data-way]")];
 const set=()=>{buttons[0].disabled=rail.scrollLeft<=3;buttons[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3};
 const step=dir=>rail.scrollBy({left:dir*rail.clientWidth*.86,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 buttons.forEach(b=>b.addEventListener("click",()=>step(Number(b.dataset.way))));
 rail.addEventListener("scroll",set,{passive:true});window.addEventListener("resize",set);
 rail.grow=set;set();
}
const genreButtons=[...document.querySelectorAll("[data-genre-filter]")];
const genreCards=[...document.querySelectorAll("#catalog-grid [data-genre-card]")];
const countCatalog=$("catalog-count");
let currentGenre="all";
function refreshCatalog(){
 const matches=genreCards.filter(c=>currentGenre==="all"||c.dataset.genreCard===currentGenre);
 genreButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.genreFilter===currentGenre)));
 genreCards.forEach(c=>c.hidden=!matches.includes(c));
 countCatalog.textContent="Программ в подборке: "+matches.length;
}
genreButtons.forEach(b=>b.addEventListener("click",()=>{
 currentGenre=b.dataset.genreFilter;refreshCatalog();
}));
refreshCatalog();
const menu=document.querySelector(".mobile-menu");menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>menu.open=false));
const order=$("order"),regionProgram=$("regional-program"),regionArea=$("regional-area");
const regionDate=$("regional-date");let last=null;
for(const link of document.querySelectorAll("[data-place-pick]")){
 link.addEventListener("click",()=>{
  regionArea.value=link.dataset.placePick;
  requestAnimationFrame(()=>regionArea.focus({preventScroll:true}));
 });
}
function openOrder(program="",callback=false,trigger=null){
 last=trigger;
 $("order-title").textContent=callback?"Заказать звонок":"Обсудить праздник";$("callback-intro").hidden=!callback;
 const s=$("selection");s.hidden=!program;s.textContent=program?"Вы выбрали: "+program:"";
 const f=order.querySelector("form");f.reset();f.querySelector("output").textContent="";f.querySelector("input[type=tel]").setCustomValidity("");
 if(program)regionProgram.value=program;
 $("modal-area").value=regionArea.value;
 f.querySelector("input[type=date]").value=regionDate.value;
 order.showModal();document.body.style.overflow="hidden";order.scrollTop=0;
}
for(const b of document.querySelectorAll("[data-order]"))b.addEventListener("click",()=>openOrder(b.dataset.order,b.hasAttribute("data-order-callback"),b));
order.querySelector(".x").addEventListener("click",()=>order.close());
order.addEventListener("close",()=>{document.body.style.overflow="";last?.focus({preventScroll:true})});

const footerPanelButtons=[...document.querySelectorAll("button[data-footer-panel]")];
for(const entry of footerPanelButtons){
 const panel=$(entry.dataset.footerPanel);
 if(!panel||typeof panel.showModal!=="function")continue;
 let nextHash="";
 entry.addEventListener("click",()=>{
  nextHash="";panel.scrollTop=0;panel.showModal();document.body.style.overflow="hidden";
 });
 panel.addEventListener("close",()=>{
  document.body.style.overflow="";
  if(!nextHash){entry.focus({preventScroll:true});return;}
  const hash=nextHash,next=$(hash.slice(1));nextHash="";
  if(!next)return;
  requestAnimationFrame(()=>{
    if(!next.hasAttribute("tabindex"))next.setAttribute("tabindex","-1");
    next.focus({preventScroll:true});next.scrollIntoView({behavior:"instant"});
    history.replaceState(null,"",hash);
  });
 });
 if(panel.id==="foot-map"){
  panel.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener("click",e=>{
   const hash=link.getAttribute("href");if(!$(hash.slice(1)))return;
   e.preventDefault();nextHash=hash;panel.close();
  }));
 }
}
document.querySelectorAll(".sample-form").forEach(f=>{
 const tel=f.querySelector("input[type=tel]"),output=f.querySelector("output"),areaField=f.querySelector("input[type=text]"),
       dateField=f.querySelector("input[type=date]"),panel=f.querySelector(".request-handoff"),draft=panel.querySelector("textarea"),copy=panel.querySelector("button");
 const clear=()=>{tel.setCustomValidity("");panel.hidden=true;draft.value="";output.textContent=""};
 f.addEventListener("reset",clear);
 f.addEventListener("input",e=>{if(e.target!==draft)clear()});
 f.addEventListener("submit",e=>{
  e.preventDefault();
  if(!/^\d{10,11}$/.test(tel.value.replace(/\D/g,""))){tel.setCustomValidity("Введите номер из 10 или 11 цифр.");tel.reportValidity();return}
  const chosen=f.id==="regional-form"?regionProgram.value:$("selection").textContent.replace(/^Вы выбрали: /,"");
  const area=areaField.value.trim();
  const day=dateField.value?dateField.value.split("-").reverse().join("."):"";
  const first=$("order").contains(f)&&!$("callback-intro").hidden?"Здравствуйте! Позвоните мне, пожалуйста, по поводу детского праздника "+document.body.dataset.location+".":"Здравствуйте! Хочу уточнить дату и стоимость детского праздника "+document.body.dataset.location+".";
  draft.value=[first,chosen&&"Программа: "+chosen+".",day&&"Дата: "+day+".",area&&"Район или площадка: "+area+".","Телефон: "+tel.value.trim()+"."].filter(Boolean).join("\n");
  panel.hidden=false;output.textContent="Сообщение готово. Скопируйте его и отправьте менеджеру в Telegram.";
  draft.focus({preventScroll:true});draft.scrollIntoView({block:"nearest",behavior:"instant"});
 });
 copy.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(draft.value);output.textContent="Скопировано. Откройте Telegram и вставьте сообщение в чат."}
  catch{draft.focus();draft.select();output.textContent="Текст выделен. Скопируйте его и вставьте в чат."}
 });
});
if("IntersectionObserver" in window){
 const button=$("floating"),main=document.querySelector(".hero-copy .btn"),footer=$("contacts"),request=$("request");
 const update=()=>{const r=request.getBoundingClientRect();const atForm=r.bottom>0&&r.top<=innerHeight*.87;button.hidden=main.getBoundingClientRect().bottom>=30||atForm||footer.getBoundingClientRect().top<=innerHeight*.89;};
 const observer=new IntersectionObserver(update,{rootMargin:"-30px 0px -11% 0px"});[main,footer,request].forEach(el=>observer.observe(el));update();
}

(() => {
 "use strict";
 const html=document.documentElement;
 const mq=matchMedia("(prefers-reduced-motion: reduce)");
 const allow=()=>!mq.matches;
 const ribbonList=[...document.querySelectorAll(".ribbon")];
 const rail=document.getElementById("review-rail");
 const cards=rail?[...rail.children]:[];
 let cycle=0,frame=0,last=0,targetX=0,holdUntil=0,mouseOver=false,keyboardFocus=false,visible=false,resume=0;
 const model=()=>{
  if(!cards.length)return;
  const copy=rail.querySelector("[data-copy]");
  cycle=copy?copy.offsetLeft-cards[0].offsetLeft:rail.scrollWidth;
 };
 function describe(){
  if(!rail)return;
  rail.dataset.autoplayState=canAuto()?"running":"stopped";
 }
 function getVisible(){
  if(!rail)return false;
  const b=rail.getBoundingClientRect(),h=window.visualViewport?.height||window.innerHeight;
  const inView=Math.min(h,b.bottom)-Math.max(0,b.top);
  return inView>Math.min(70,b.height*.23);
 }
 function canAuto(){
  return !!rail&&visible&&allow()&&!mouseOver&&!keyboardFocus&&!document.hidden&&cycle>rail.clientWidth&&performance.now()>=holdUntil;
 }
 function stop(){
  if(frame){cancelAnimationFrame(frame);frame=0}last=0;
 }
 function maybe(){
  visible=getVisible();
  describe();
  if(canAuto()){
   if(!frame){targetX=rail.scrollLeft;frame=requestAnimationFrame(loop)}
  }else if(frame)stop();
 }
 function loop(now){
  frame=0;
  if(!canAuto()){last=0;describe();return}
  if(Math.abs(rail.scrollLeft-targetX)>2.25)targetX=rail.scrollLeft;
  if(last)targetX+=Math.min(now-last,38)*.027;
  if(targetX>=cycle)targetX-=cycle;
  rail.scrollLeft=targetX;
  last=now;frame=requestAnimationFrame(loop);
 }
 function temporarilyHold(ms=4200){
  holdUntil=performance.now()+ms;clearTimeout(resume);resume=setTimeout(maybe,ms+30);maybe();
 }
 if(rail&&cards.length){
  for(const item of cards){
   const cl=item.cloneNode(true);cl.dataset.copy="true";cl.setAttribute("aria-hidden","true");cl.tabIndex=-1;
   cl.querySelectorAll("[tabindex],a,button").forEach(e=>e.tabIndex=-1);
   rail.append(cl);
  }
  rail.classList.add("auto-strip");model();
  rail.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse"&&matchMedia("(pointer:fine)").matches){mouseOver=true;maybe()}});
  rail.addEventListener("pointerleave",ev=>{if(ev.pointerType==="mouse"){mouseOver=false;maybe()}});
  rail.addEventListener("touchstart",()=>{mouseOver=false;temporarilyHold(5600)},{passive:true});
  rail.addEventListener("touchend",()=>temporarilyHold(4700),{passive:true});
  rail.addEventListener("pointerdown",()=>temporarilyHold(4700),{passive:true});
  rail.addEventListener("wheel",()=>temporarilyHold(4300),{passive:true});
  rail.addEventListener("focusin",ev=>{keyboardFocus=Boolean(ev.target.matches?.(":focus-visible"));maybe()});
  rail.addEventListener("focusout",()=>{keyboardFocus=false;maybe()});
  window.addEventListener("scroll",()=>{if(visible!==getVisible())maybe()},{passive:true});
  window.addEventListener("resize",()=>{model();maybe()},{passive:true});
  document.addEventListener("visibilitychange",maybe);
 }
 function motionState(){
  html.classList.toggle("motion-off",!allow());
  if(!allow()&&rail)rail.scrollTo({left:rail.scrollLeft,behavior:"instant"});
  maybe();
 }
 mq.addEventListener?.("change",motionState);
 const entrances=[
  [".hero-copy > .kicker,.hero-copy > .hero-guarantee","up",38],[".hero .cast","picture",70],[".tile-row > a","zoom",67],
  ["main .heading,main .faq > div:first-child,.legal","up",0],
  [".filters,.rail-actions,.show-reset","up",0],[".program,.character-card","up",42],
  [".icon-list > li","zoom",63],[".pack","zoom",96],[".quiz-copy,.quest-copy,.request-copy","left",0],
  [".chooser,.quest img,.request .sample-form,.team-grid > img","picture",0],
  [".cinema .video,.extra-card,.place","zoom",70],
  [".review-caption","up",0],["#review-rail > :not([data-copy])","side",78],
  [".logos > li","zoom",58],[".faq-list > details","up",62],[".bottom-row > *","up",70],
  [".adler-zone-list","left",0],[".closing-reach,.closing-info","up",68]
 ];
 if("IntersectionObserver" in window){
  const reveal=new IntersectionObserver(events=>{
   for(const event of events)if(event.isIntersecting){
    event.target.classList.add("mx-in");reveal.unobserve(event.target);
   }
  },{threshold:.085,rootMargin:"0px 0px -24px 0px"});
  for(const [selector,kind,delay] of entrances){
   document.querySelectorAll(selector).forEach((el,i)=>{
    if(el.classList.contains("mx"))return;
    el.classList.add("mx");el.dataset.enter=kind;
    el.style.setProperty("--delay",((i%5)*delay)+"ms");reveal.observe(el);
   });
  }
  html.classList.add("motion-ready");
  const work=new IntersectionObserver(events=>{
   for(const event of events)if(event.target===rail)maybe();else event.target.classList.toggle("is-visible",event.isIntersecting);
  },{threshold:.09});
  if(rail)work.observe(rail);
  ribbonList.forEach(el=>work.observe(el));
 }else ribbonList.forEach(el=>el.classList.add("is-visible"));
 motionState();
})();

(() => {
 "use strict";
 const sheet=document.getElementById("site-menu"),trigger=document.querySelector(".preview-menu-trigger");
 const first=document.getElementById("menu-first"),services=document.getElementById("menu-services");
 const all=document.getElementById("menu-all-services"),back=document.getElementById("menu-back");
 if(!sheet||!trigger||typeof sheet.showModal!=="function")return;
 let source,prevOverflow="",pendingAnchor="";
 document.documentElement.classList.add("menu-ready");
 trigger.hidden=false;
 function level(two){
  first.hidden=two;services.hidden=!two;
  if(two)back.focus({preventScroll:true});else all.focus({preventScroll:true});
  sheet.querySelector(".menu-inner").scrollTop=0;
 }
 for(const b of document.querySelectorAll("[data-preview-menu]")){
  b.addEventListener("click",e=>{
   e.preventDefault();source=b;prevOverflow=document.body.style.overflow;
   sheet.showModal();document.body.style.overflow="hidden";
   b.setAttribute("aria-expanded","true");level(false);
  });
 }
 all.addEventListener("click",()=>level(true));back.addEventListener("click",()=>level(false));
 sheet.querySelector(".menu-close").addEventListener("click",()=>sheet.close());
 sheet.addEventListener("click",e=>{
  if(e.target===sheet){sheet.close();return}
  const link=e.target.closest("a");
  if(!link)return;
  const href=link.getAttribute("href")||"";
  if(href.startsWith("#")){
   e.preventDefault();pendingAnchor=href;sheet.close("anchor");
  }else sheet.close("link");
 });
 sheet.addEventListener("close",()=>{
  document.body.style.overflow=prevOverflow;
  source?.setAttribute("aria-expanded","false");
  if(pendingAnchor){
   const path=pendingAnchor;pendingAnchor="";
   const target=document.getElementById(path.slice(1));
   if(target){
    history.replaceState(null,"",path);
    const jump=()=>{
     const heading=target.querySelector("h1,h2")||target;
     heading.tabIndex=-1;heading.focus({preventScroll:true});
     const top=window.scrollY+target.getBoundingClientRect().top-74;
     window.scrollTo({top:Math.max(0,top),behavior:"instant"});
    };
    requestAnimationFrame(()=>requestAnimationFrame(jump));
    setTimeout(()=>{
     const pos=target.getBoundingClientRect().top;
     if(pos>110||pos<-15)jump();
    },110);
   }
  }else if(sheet.returnValue!=="link")source?.focus({preventScroll:true});
  sheet.returnValue="";
 });
 sheet.querySelectorAll(".menu-group").forEach(d=>d.addEventListener("toggle",()=>{
  if(d.open)for(const other of sheet.querySelectorAll(".menu-group[open]"))if(other!==d)other.open=false;
 }));
})();

;(() => {
 const byId=id=>document.getElementById(id);
 const dialog=byId("costume-view");
 if(typeof dialog.showModal!=="function")return;
 const body=byId("costume-view-body"),stage=byId("costume-stage"),photo=byId("costume-photo"),thumbs=byId("costume-thumbs"),error=byId("costume-error");
 const title=byId("costume-title"),desc=byId("costume-description"),price=byId("costume-price"),facts=byId("costume-facts"),close=byId("costume-close");
 const nav=byId("costume-nav"),prev=byId("costume-prev"),next=byId("costume-next"),larger=byId("costume-larger"),smaller=byId("costume-smaller"),reset=byId("costume-reset"),zoomText=byId("costume-zoom-text");
 const data=JSON.parse(byId("costume-data").textContent);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const pointers=new Map();
 let item=null,origin=null,orderSelected=false,index=0,zoom=1,x=0,y=0,anchor=null,mode=null,oldOverflow="";
 const paint=()=>{
  const w=stage.clientWidth,h=stage.clientHeight,ratio=photo.naturalWidth/Math.max(1,photo.naturalHeight)||1;
  const fw=Math.min(w,h*ratio),fh=Math.min(h,w/ratio);
  const maxX=Math.max(0,(fw*zoom-w)/2),maxY=Math.max(0,(fh*zoom-h)/2);
  x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
  stage.style.setProperty("--pan-x",x+"px");stage.style.setProperty("--pan-y",y+"px");stage.style.setProperty("--magnification",String(zoom));
  stage.classList.toggle("zoomed",zoom>1);
  zoomText.value=Math.round(zoom*100)+"%";smaller.disabled=reset.disabled=zoom===1;larger.disabled=zoom>=4;
 };
 const zoomTo=(value,point)=>{
  const was=zoom;zoom=clamp(value,1,4);
  if(point){const r=stage.getBoundingClientRect(),rx=point.x-r.left-r.width/2,ry=point.y-r.top-r.height/2;
   x=rx-(rx-x)*zoom/was;y=ry-(ry-y)*zoom/was;
  }
  paint();
 };
 const fit=()=>{zoom=1;x=0;y=0;paint()};
 function show(i){
  if(!item)return;
  index=(i+item.photos.length)%item.photos.length;
  const file=item.photos[index];
  photo.alt=item.name+", фото "+(index+1);
  photo.classList.toggle("is-original",file.original);
  error.hidden=true;photo.src=file.src;
  byId("costume-count").value=(index+1)+" / "+item.photos.length;
  let active;
  for(const [j,button] of [...thumbs.children].entries()){
   button.setAttribute("aria-current",String(index===j));
   if(index===j)active=button;
  }
  if(active&&(active.offsetLeft<thumbs.scrollLeft||active.offsetLeft+active.offsetWidth>thumbs.scrollLeft+thumbs.clientWidth)){
   const left=active.getBoundingClientRect().left-thumbs.getBoundingClientRect().left;
   thumbs.scrollLeft+=left<0?left:left+active.offsetWidth-thumbs.clientWidth+4;
  }
  fit();
 }
 function open(source){
  const found=data[source.dataset.costume];
  if(!found)return;
  item=found;origin=source;orderSelected=false;
  title.textContent=item.name;desc.textContent=item.desc;
  price.replaceChildren();
  item.price.forEach((part,i)=>{if(i)price.append(document.createElement("br"));price.append(document.createTextNode(part));});
  facts.replaceChildren();
  [item.duration,item.age].filter(Boolean).forEach(part=>{const li=document.createElement("li");li.textContent=part;facts.append(li)});
  facts.hidden=!facts.children.length;
  const art=source.closest(".character-card,.costume-alt").querySelector(".character-art");
  const style=getComputedStyle(art);
  ["--t-light","--t-start","--t-end"].forEach(p=>body.style.setProperty(p,style.getPropertyValue(p)));
  const multiple=item.photos.length>1;
  thumbs.replaceChildren();thumbs.hidden=nav.hidden=!multiple;
  if(multiple)for(const [i,p] of item.photos.entries()){
   const b=document.createElement("button"),img=document.createElement("img");
   b.className="costume-thumb";b.type="button";b.setAttribute("aria-label","Фото "+(i+1)+" из "+item.photos.length);
   img.src=p.src;img.alt="";img.decoding="async";b.append(img);b.addEventListener("click",()=>show(i));thumbs.append(b);
  }
  oldOverflow=document.body.style.overflow;
  dialog.showModal();document.body.style.overflow="hidden";dialog.scrollTop=0;show(Number(source.dataset.frame)||0);
  close.focus({preventScroll:true});
 }
 for(const source of document.querySelectorAll("[data-costume]")){
  source.addEventListener("click",e=>{
   if((e.button!==undefined&&e.button!==0)||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();open(source);
  });
 }
 close.addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
 byId("costume-request").addEventListener("click",()=>{orderSelected=true;dialog.close()});
 dialog.addEventListener("close",()=>{
  document.body.style.overflow=oldOverflow;
  stage.classList.remove("dragging");pointers.clear();anchor=mode=null;
  photo.removeAttribute("src");thumbs.replaceChildren();
  if(orderSelected)openOrder(item.program||item.name,false,origin);
  else origin?.focus({preventScroll:true});
  origin=item=null;orderSelected=false;
 });
 photo.addEventListener("load",()=>{if(dialog.open){error.hidden=true;paint()}});
 photo.addEventListener("error",()=>{if(dialog.open&&photo.hasAttribute("src"))error.hidden=false});
 new ResizeObserver(()=>{if(dialog.open)paint()}).observe(stage);
 prev.addEventListener("click",()=>show(index-1));next.addEventListener("click",()=>show(index+1));
 larger.addEventListener("click",()=>zoomTo(zoom*1.35));smaller.addEventListener("click",()=>zoomTo(zoom/1.35));
 reset.addEventListener("click",fit);
 stage.addEventListener("dblclick",e=>zoom>1?fit():zoomTo(2,{x:e.clientX,y:e.clientY}));
 stage.addEventListener("wheel",e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&zoom===1)return;
  e.preventDefault();zoomTo(zoom*Math.exp(clamp(-e.deltaY,-150,150)*.002),{x:e.clientX,y:e.clientY});
 },{passive:false});
 stage.addEventListener("keydown",e=>{
  if(e.key==="+"||e.key==="="){e.preventDefault();zoomTo(zoom*1.35);return}
  if(e.key==="-"){e.preventDefault();zoomTo(zoom/1.35);return}
  if(e.key==="0"){e.preventDefault();fit();return}
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
  if(zoom===1&&item?.photos.length>1&&["ArrowLeft","ArrowRight"].includes(e.key)){
   e.preventDefault();show(index+(e.key==="ArrowLeft"?-1:1));return;
  }
  if(zoom>1){e.preventDefault();x+=e.key==="ArrowLeft"?40:e.key==="ArrowRight"?-40:0;y+=e.key==="ArrowUp"?40:e.key==="ArrowDown"?-40:0;paint()}
 });
 const coords=e=>({x:e.clientX,y:e.clientY});
 const distance=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 const baseline=()=>{
  const [a,b]=pointers.values();
  anchor=a?{x:a.x,y:a.y,span:b?distance(a,b):0,zoom,panX:x,panY:y,lastY:a.y,pinched:Boolean(b)}:null;
 };
 stage.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0||pointers.size>=2)return;
  mode=null;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,coords(e));baseline();
  if(zoom>1)stage.classList.add("dragging");
 });
 stage.addEventListener("pointermove",e=>{
  if(!pointers.has(e.pointerId)||!anchor)return;
  pointers.set(e.pointerId,coords(e));const [a,b]=pointers.values();
  if(b&&anchor.span){
   zoomTo(anchor.zoom*distance(a,b)/anchor.span,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});return;
  }
  const dx=a.x-anchor.x,dy=a.y-anchor.y;
  if(anchor.zoom>1){x=anchor.panX+dx;y=anchor.panY+dy;paint();return;}
  if(!mode&&(Math.abs(dx)>10||Math.abs(dy)>10))mode=Math.abs(dy)>Math.abs(dx)?"vertical":"horizontal";
  if(e.pointerType!=="mouse"&&mode==="vertical")dialog.scrollTop-=a.y-anchor.lastY;
  anchor.lastY=a.y;
 });
 function release(e){
  if(!pointers.has(e.pointerId))return;
  if(e.type==="pointerup"&&anchor&&!anchor.pinched&&pointers.size===1&&mode==="horizontal"&&zoom===1&&item?.photos.length>1&&Math.abs(e.clientX-anchor.x)>38){
   show(index+(e.clientX<anchor.x?1:-1));
  }
  const wasPinched=anchor?.pinched;pointers.delete(e.pointerId);baseline();
  if(anchor&&wasPinched)anchor.pinched=true;
  if(!pointers.size){stage.classList.remove("dragging");mode=null;}
 }
 for(const name of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(name,release);
})();

