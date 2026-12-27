(()=>{'use strict';
const menu=document.getElementById('site-menu');
if(menu){const contacts=menu.querySelector('a[href="#contacts"]');if(contacts)contacts.href='/contacts.html';}
const top=document.getElementById('nf-site-back-to-top'), sections=[...document.querySelectorAll('#page,#list')];
if(!top||!sections.length)return;
function active(){return sections.find(e=>e.classList.contains('show'))}
function sync(){top.hidden=(active()?.scrollTop||0)<=300}
for(const section of sections){section.addEventListener('scroll',sync,{passive:true});new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['class']});}
top.addEventListener('click',e=>{const panel=active();if(!panel)return;e.preventDefault();e.stopImmediatePropagation();panel.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},true);
sync();
})();
