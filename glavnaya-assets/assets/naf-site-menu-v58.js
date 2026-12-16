(() => {
 "use strict";
 const sheet=document.getElementById("site-menu");
 const trigger=document.querySelector(".preview-menu-trigger");
 const scroller=sheet?.querySelector(".nf-nav-scroll");
 const closeButton=sheet?.querySelector(".nf-nav-close");
 const contactButton=sheet?.querySelector("[data-nf-menu-contact]");
 if(!sheet||!trigger||!scroller||!closeButton||!contactButton||typeof sheet.showModal!=="function")return;
 let source, previousOverflow="", nextAnchor="", launchContact=false, externalLink=false;
 const groups=Array.from(sheet.querySelectorAll(".nf-nav-group"));
 for(const b of document.querySelectorAll("[data-preview-menu]")){
  b.addEventListener("click",event=>{
   event.preventDefault();
   if(sheet.open)return;
   source=b;previousOverflow=document.body.style.overflow;
   nextAnchor="";launchContact=false;externalLink=false;
   for(const g of groups)g.open=false;
   document.documentElement.classList.add("nf-menu-open");
   sheet.showModal();
   scroller.scrollTop=0;document.body.style.overflow="hidden";
   b.setAttribute("aria-expanded","true");
   closeButton.focus({preventScroll:true});
  });
 }
 closeButton.addEventListener("click",()=>sheet.close());
 contactButton.addEventListener("click",()=>{launchContact=true;sheet.close();});
 sheet.addEventListener("click",event=>{
  if(event.target===sheet){sheet.close();return;}
  const a=event.target.closest?.("a");
  if(!a)return;
  const href=a.getAttribute("href")||"";
  if(href.startsWith("#")){
   const target=document.getElementById(href.slice(1));
   if(!target)return;
   event.preventDefault();nextAnchor=href;sheet.close();
  }else if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
   externalLink=true;sheet.close();
  }
 });
 sheet.addEventListener("close",()=>{
  document.documentElement.classList.remove("nf-menu-open");
  document.body.style.overflow=previousOverflow;
  source?.setAttribute("aria-expanded","false");
  if(launchContact){
   launchContact=false;
   // Reuse the existing contact dialog and its ordinary focus restoration.
   const selection=document.getElementById("selection");
   if(selection){selection.hidden=true;selection.textContent="";}
   if(!order.open){last=source;order.showModal();document.body.style.overflow="hidden";}
   return;
  }
  if(nextAnchor){
   const path=nextAnchor;nextAnchor="";
   const target=document.getElementById(path.slice(1));
   if(!target)return;
   history.replaceState(history.state,"",path);
   const jump=()=>{
    if(sheet.open||order.open)return;
    const heading=target.id==="top"?document.querySelector(".hero h1"):target.querySelector("h1,h2")||target;
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    const top=window.scrollY+target.getBoundingClientRect().top-(target.id==="top"?0:74);
    window.scrollTo({top:Math.max(0,top),behavior:"instant"});
   };
   requestAnimationFrame(()=>requestAnimationFrame(jump));
   setTimeout(()=>{
    const pos=target.getBoundingClientRect().top;
    if(pos>112||pos<-15)jump();
   },120);
  }else if(!externalLink){source?.focus({preventScroll:true});}
 });
 for(const g of groups)g.addEventListener("toggle",()=>{
  if(g.open)for(const peer of groups)if(peer!==g)peer.open=false;
 });
 const dock=document.getElementById("nf-mobile-dock");
 const contact=dock?.querySelector("[data-nf-dock-contact]");
 const contactSheet=document.getElementById("nf-dock-contact");
 if(contact&&contactSheet){
  let contactOverflow="";
  contact.addEventListener("click",()=>{
   if(contactSheet.open)return;
   contactOverflow=document.body.style.overflow;
   contactSheet.showModal();
   document.body.style.overflow="hidden";
  });
  contactSheet.querySelector("[data-nf-contact-close]").addEventListener("click",()=>contactSheet.close());
  contactSheet.addEventListener("click",e=>{if(e.target===contactSheet)contactSheet.close();});
  contactSheet.addEventListener("close",()=>{document.body.style.overflow=contactOverflow;contact.focus({preventScroll:true});});
  document.documentElement.dataset.nafNavReady="true";
 }
 document.documentElement.classList.add("menu-ready");
 trigger.hidden=false;
})();
