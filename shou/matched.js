(()=>{
 const pick=(sel,from=document)=>from.querySelector(sel);
 const menu=pick('#show-menu');
 if(menu){
   const menuButton=pick('[data-menu]');
   menuButton.addEventListener('click',()=>menu.showModal());
   for(const a of menu.querySelectorAll('[data-menu-close]')) a.addEventListener('click',()=>menu.close());
   menu.addEventListener('close',()=>menuButton.focus());
 }
 const contact=pick('[data-contact]'), links=pick('.contact-links');
 if(contact&&links){
   const toggle=open=>{links.hidden=!open;contact.setAttribute('aria-expanded',String(open));};
   contact.addEventListener('click',()=>toggle(links.hidden));
   document.addEventListener('click',e=>{if(!links.hidden&&!e.target.closest('.contact-float')) toggle(false);});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!links.hidden){toggle(false);contact.focus();}});
 }
 const inline=pick('#inline-inquiry');
 
 const rail=pick('.photo-rail'), dots=[...document.querySelectorAll('[data-slide]')];
 if(!rail||!dots.length) return;
 const slides=[...rail.querySelectorAll('button')];
 const end=()=>Math.max(0,rail.scrollWidth-rail.clientWidth);
 const position=el=>Math.max(0,Math.min(end(),el.offsetLeft-rail.offsetLeft-(rail.clientWidth-el.offsetWidth)/2));
 let idx=0;
 const choose=n=>{idx=(n+slides.length)%slides.length;dots.forEach((b,i)=>b.setAttribute('aria-current',String(i===idx)));};
 const move=n=>{choose(n);rail.scrollTo({left:position(slides[idx]),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
 let timer;
 rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{let best=0;slides.forEach((el,i)=>{if(Math.abs(rail.scrollLeft-position(el))<Math.abs(rail.scrollLeft-position(slides[best])))best=i;});choose(best);},170);},{passive:true});
 pick('[data-gallery-prev]').addEventListener('click',()=>move(idx-1));
 pick('[data-gallery-next]').addEventListener('click',()=>move(idx+1));
 dots.forEach((d,i)=>d.addEventListener('click',()=>move(i)));
})();
