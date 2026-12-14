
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
const countCatalog=$("catalog-count"), search=$("catalog-search"), empty=$("catalog-empty");
const normalizeCatalog=s=>s.toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const cardNames=new Map(genreCards.map(c=>[c,normalizeCatalog(c.querySelector("h3").textContent)]));
let currentGenre="all";
function refreshCatalog(){
 const tokens=normalizeCatalog(search.value).split(" ").filter(Boolean);
 const matches=genreCards.filter(c=>(currentGenre==="all"||c.dataset.genreCard===currentGenre)&&tokens.every(token=>cardNames.get(c).includes(token)));
 genreButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.genreFilter===currentGenre)));
 genreCards.forEach(c=>c.hidden=!matches.includes(c));
 countCatalog.textContent=(tokens.length||currentGenre!=="all"?"Найдено программ: ":"Программ в каталоге: ")+matches.length;
 empty.hidden=matches.length!==0;
}
genreButtons.forEach(b=>b.addEventListener("click",()=>{
 currentGenre=b.dataset.genreFilter;refreshCatalog();
}));
search.addEventListener("input",refreshCatalog);
refreshCatalog();
const menu=document.querySelector(".mobile-menu");menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>menu.open=false));
const order=$("order"),regionProgram=$("regional-program"),regionArea=$("regional-area");
const regionDate=$("regional-date");let last=null;
const cardName=c=>c?.querySelector(".character-name")?.textContent.trim();
const heroOptions=regionProgram.querySelector('optgroup[label="Герои"]');
if(heroOptions&&genreCards.every(c=>c.classList.contains("naf-admin-character"))){
 const options=genreCards.map(c=>new Option(c.querySelector("h3").textContent.trim(),cardName(c)));
 heroOptions.replaceChildren(...options);
}
for(const c of genreCards){
 const name=cardName(c), buy=c.querySelector("[data-order]"), details=c.querySelector("[data-costume]");
 if(name&&buy){buy.dataset.order=name;buy.setAttribute("aria-label","Уточнить дату: "+name);}
 if(name&&details)details.setAttribute("aria-label","Фото и программа: "+name);
}
for(const link of document.querySelectorAll("[data-place-pick]")){
 link.addEventListener("click",()=>{
  regionArea.value=link.dataset.placePick;
  requestAnimationFrame(()=>regionArea.focus({preventScroll:true}));
 });
}
function openFullOrder(program="",callback=false,trigger=null,draft=null){
 last=trigger;
 $("order-title").textContent=callback?"Заказать звонок":draft?"Полная заявка":"Обсудить праздник";$("callback-intro").hidden=!callback;
 order.toggleAttribute("data-from-short",Boolean(draft));
 $("order-back-short").hidden=!draft;
 const s=$("selection");s.hidden=!program;s.textContent=program?"Вы выбрали: "+program:"";
 const f=order.querySelector("form");f.reset();f.querySelector("output").textContent="";f.querySelector("input[type=tel]").setCustomValidity("");
 const out=f.querySelector("[data-naf-intake-status]");if(out)delete out.dataset.state;
 f.querySelector("[data-lead-fallback]").hidden=true;
 document.getElementById("modal-program").value=program||"";
 if(program)regionProgram.value=program;
 $("modal-area").value=regionArea.value;
 f.querySelector("input[type=date]").value=regionDate.value;
 f.dispatchEvent(new Event("party-open"));
 const note=f.querySelector(".dry-note");
 if(note&&document.body.hasAttribute("data-catalog-quote-preview")){note.hidden=true;note.textContent="";}
 if(draft){
  for(const key of ["date","name","phone"])f.elements.namedItem(key).value=draft[key];
  f.elements.namedItem("privacy_acknowledged").checked=draft.privacy_acknowledged;
  if(draft.extra){
   for(const key of ["character","travel_zone","location"])f.elements.namedItem(key).value=draft.extra[key];
   f.dispatchEvent(new Event("change"));
  }
 }
 order.showModal();document.body.style.overflow="hidden";order.scrollTop=0;
 if(draft)$("order-title").focus({preventScroll:true});
}
const shortOrder=window.NafShortOrder?.setup({order,openFull:openFullOrder,regionDate});
function openOrder(program="",callback=false,trigger=null){
 if(callback||!shortOrder)openFullOrder(program,callback,trigger);
 else shortOrder.open(program,trigger);
}
for(const b of document.querySelectorAll("[data-order]")){
 const isCallback=b.hasAttribute("data-order-callback");
 b.setAttribute("aria-haspopup","dialog");
 b.setAttribute("aria-controls",isCallback||!shortOrder?"order":"order-short");
 b.addEventListener("click",()=>openOrder(b.dataset.order,isCallback,b));
}
order.querySelector(".x").addEventListener("click",()=>order.close());
order.addEventListener("close",()=>{document.body.style.overflow="";if(!shortOrder?.backIfNeeded())last?.focus({preventScroll:true})});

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
 const motionState=()=>html.classList.toggle("motion-off",!allow());
 mq.addEventListener?.("change",motionState);
 const entrances=[
  [".hero-copy > .kicker,.hero-copy > .hero-guarantee","up",38],[".hero .cast","picture",70],[".tile-row > a","zoom",67],
  ["main .heading,main .faq > div:first-child,.legal","up",0],
  [".filters,.rail-actions,.show-reset","up",0],[".program,.character-card","up",42],
  [".icon-list > li","zoom",63],[".pack","zoom",96],[".quiz-copy,.quest-copy,.request-copy","left",0],
  [".chooser,.quest img,.request .sample-form,.team-grid > img","picture",0],
  [".cinema .video,.extra-card,.place","zoom",70],
  [".logos > li","zoom",58],[".faq-list > details","up",62],[".bottom-row > *","up",70],
  [".adler-zone-list","left",0]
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
   for(const event of events)event.target.classList.toggle("is-visible",event.isIntersecting);
  },{threshold:.09});
  ribbonList.forEach(el=>work.observe(el));
 }else ribbonList.forEach(el=>el.classList.add("is-visible"));
 motionState();
})();

;(() => {
 const byId=id=>document.getElementById(id);
 const dialog=byId("costume-view");
 if(typeof dialog.showModal!=="function")return;
 const body=byId("costume-view-body"),stage=byId("costume-stage"),photo=byId("costume-photo"),thumbs=byId("costume-thumbs"),error=byId("costume-error");
 const title=byId("costume-title"),desc=byId("costume-description"),price=byId("costume-price"),facts=byId("costume-facts"),close=byId("costume-close");
 const nav=byId("costume-nav"),prev=byId("costume-prev"),next=byId("costume-next"),larger=byId("costume-larger"),smaller=byId("costume-smaller"),reset=byId("costume-reset"),zoomText=byId("costume-zoom-text");
 const data=JSON.parse(byId("costume-data").textContent);
 // Keep rich text from CMS fields inert and copy only basic formatting tags.
 function applyDescription(value,fallback){
  if(!value){desc.textContent=fallback||"";return;}
  const t=document.createElement("template");t.innerHTML=value;
  const heading=t.content.querySelector("h3");
  if(heading?.textContent.trim()==="О программе")heading.remove();
  // The dialog already has its own heading. Plain text in the description
  // is intentional here: it never inserts arbitrary CMS HTML into the page.
  const chunks=[...t.content.childNodes].map(n=>n.textContent.trim()).filter(Boolean);
  desc.textContent=chunks.join("\n")||fallback||"";
 }
 function usableImage(path){
  if(!path)return false;
  try {const u=new URL(path,location.href);return u.origin===location.origin&&/\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(u.pathname);}catch{return false;}
 }
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const pointers=new Map();
 let item=null,origin=null,orderSelected=false,index=0,zoom=1,x=0,y=0,anchor=null,mode=null,oldOverflow="";
 const paint=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;
  const iw=photo.naturalWidth,ih=photo.naturalHeight;
  const imageIsReady=photo.complete&&iw>0&&ih>0;
  let maxX=0,maxY=0;
  if (imageIsReady&&w&&h){
   const file=item?.photos[index];
   const [left,top,right,bottom]=file?.bounds||[0,0,1,1];
   const ox=(left+right)/2,oy=(top+bottom)/2;
   const bw=(right-left)*iw,bh=(bottom-top)*ih;
   const margin=Math.max(6,Math.min(14,w*.027));
   const scale=Math.min((w-2*margin)/bw,(h-2*margin)/bh);
   const imgW=iw*scale,imgH=ih*scale;
   photo.style.width=imgW+"px";photo.style.height=imgH+"px";
   photo.style.left=(w/2-ox*imgW)+"px";photo.style.top=(h/2-oy*imgH)+"px";
   photo.style.transformOrigin=(ox*100)+"% "+(oy*100)+"%";
   maxX=Math.max(0,(bw*scale*zoom-w)/2+margin);
   maxY=Math.max(0,(bh*scale*zoom-h)/2+margin);
  }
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
  photo.alt=file.alt||(item.displayName||item.name)+", фото "+(index+1);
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
  const card=source.closest(".naf-admin-character");
  const found=data[source.dataset.costume]||null;
  if(!found&&!card)return;
  if(card){
   const image=card.querySelector(".card-img");
   const paths=(card.dataset.images||"").split(",").map(x=>x.trim()).filter(usableImage);
   const imgPath=image?.getAttribute("src");
   if(usableImage(imgPath)&&!paths.includes(imgPath))paths.unshift(imgPath);
   const photos=paths.map(src=>found?.photos.find(p=>p.src===src)||{src,original:true});
   const name=cardName(card)||card.dataset.title;
   const price=card.dataset.price===card.dataset.priceBaseline&&found ? found.price :
     (found ? [card.dataset.price,...found.price.slice(1)] : [card.dataset.price]);
   const duration=card.querySelector(".character-copy p")?.textContent.trim()||found?.duration;
   item={...found,name,displayName:card.querySelector("h3")?.textContent.trim()||name,program:name,
       photos,price,duration,age:card.querySelector('[data-card-fact="age"]')?.textContent.trim()||found?.age};
  }else item=found;
  origin=source;orderSelected=false;
  title.textContent=item.displayName||item.name;
  applyDescription(card?.dataset.full,card?.dataset.description||item.desc);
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
   b.className="costume-thumb";b.type="button";b.setAttribute("aria-label",p.alt||"Фото "+(i+1)+" из "+item.photos.length);
   img.src=p.src;img.alt="";img.decoding="async";b.append(img);b.addEventListener("click",()=>show(i));thumbs.append(b);
  }
  oldOverflow=document.body.style.overflow;
  dialog.showModal();document.body.style.overflow="hidden";dialog.scrollTop=0;
  if(item.photos.length){error.hidden=true;show(Number(source.dataset.frame)||0);}
  else{photo.removeAttribute("src");error.hidden=false;byId("costume-count").value="";}
  stage.hidden=item.photos.length===0;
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

