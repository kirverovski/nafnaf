'use strict';
// The common menu opens the same contact dialog as the homepage.
var order=document.getElementById('order'),last;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
order?.querySelector('.x')?.addEventListener('click',()=>order.close());
order?.addEventListener('click',e=>{if(e.target===order)order.close()});
order?.addEventListener('close',()=>{document.body.style.overflow='';last?.focus({preventScroll:true})});
document.querySelectorAll('[data-open-dialog]').forEach(button=>{
 const dialog=document.getElementById(button.dataset.openDialog);
 if(!dialog?.showModal)return;
 button.addEventListener('click',()=>dialog.showModal());
});
const photo=document.getElementById('review-photo');
if(photo?.showModal){
 document.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('[data-review-photo]');
  if(!a)return;
  e.preventDefault();
  const img=photo.querySelector('img');
  img.src=a.dataset.reviewPhoto;
  img.alt=a.querySelector('img')?.alt||'Увеличенный скриншот отзыва';
  if(!photo.open)photo.showModal();
 });
 photo.addEventListener('click',e=>{if(e.target===photo)photo.close()});
 photo.addEventListener('close',()=>photo.querySelector('img').removeAttribute('src'));
}
const tabs=[...document.querySelectorAll('[data-filter]')];
const panels=[...document.querySelectorAll('[data-panel]')];
tabs.forEach(button=>button.addEventListener('click',()=>{
 const key=button.dataset.filter;
 for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===button));
 for(const panel of panels)panel.hidden=key!=='all'&&panel.dataset.panel!==key;
 const rail=document.querySelector('.support-video-rail');
 if(rail)window.dispatchEvent(new Event('resize'));
 const status=document.getElementById('filter-status');
 if(status)status.textContent=key==='all'?'Показаны все 18 отзывов.':'Показано 6: '+button.textContent+'.';
}));
document.querySelectorAll('[data-nudge]').forEach(btn=>btn.addEventListener('click',()=>{
 const rail=document.querySelector('.support-video-rail');
 if(!rail)return;
 rail.dispatchEvent(new Event('naf:hold'));
 const card=rail.querySelector('.support-video-tile');
 const gap=parseFloat(getComputedStyle(rail).getPropertyValue('--naf-gap'))||0;
 if(btn.dataset.nudge==='-1'&&rail.scrollLeft<2){rail.scrollLeft=(rail.querySelector('.naf-review-sequence')?.clientWidth||rail.scrollWidth)-rail.clientWidth;}
 rail.scrollBy({left:Number(btn.dataset.nudge)*((card?.getBoundingClientRect().width||240)+gap),behavior:reduce.matches?'instant':'smooth'});
}));

// Compatibility with the previous review-page deep link.
if(location.hash==='#openReviewModal'){
 const b=document.getElementById('openReviewModal');
 if(b)b.click();
}
