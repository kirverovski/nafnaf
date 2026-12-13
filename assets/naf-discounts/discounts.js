(() => {
 'use strict';
 const enquiry=document.getElementById('discount-enquiry');
 const offer=enquiry?.querySelector('select[name="program"]');
 let opener;
 for(const button of document.querySelectorAll('[data-discount-offer]')){
  button.addEventListener('click',()=>{
   if(!enquiry?.showModal || enquiry.open || !offer)return;
   opener=button;
   const key=button.dataset.discountOffer;
   offer.value=Array.from(offer.options).some(o=>o.value===key)?key:'help';
   enquiry.showModal();
   enquiry.scrollLeft=0;enquiry.scrollTop=0;
  });
 }
 enquiry?.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 for(const dialog of document.querySelectorAll('.discount-dialog')){
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 }
 const copy=document.querySelector('[data-discount-copy]');
 const code=document.getElementById('discount-code');
 const status=document.querySelector('[data-discount-copied]');
 if(copy&&code&&status){
  copy.hidden=false;
  copy.addEventListener('click',async ()=>{
   if(navigator.clipboard?.writeText){
    try{
     await navigator.clipboard.writeText(code.textContent.trim());
     status.textContent='Промокод скопирован.';
     return;
    } catch {}
   }
   const sel=window.getSelection();
   if(sel){const range=document.createRange();range.selectNodeContents(code);sel.removeAllRanges();sel.addRange(range);}
   status.textContent='Выделили промокод. Его можно скопировать вручную.';
  });
 }
 const dockDiscount=document.querySelector('#nf-mobile-dock .mbn-discounts, #nf-mobile-dock a[href$="/discounts.html"]');
 if(dockDiscount){
  dockDiscount.setAttribute('href','#akcii');
  dockDiscount.setAttribute('aria-current','page');
 }
})();

(() => {
 const config=window.NAF_INTAKE_CONFIG;
 const ready=Boolean(config?.endpoint && config?.sitekey);
 const form=document.querySelector("#discount-enquiry form[data-naf-intake]");
 const button=form?.querySelector('button[type="submit"]');
 const notice=form?.querySelector('[data-review-offline]');
 if(button)button.disabled=!ready;
 if(notice)notice.hidden=ready;
})();
