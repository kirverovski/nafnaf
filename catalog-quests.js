(() => {
 'use strict';
 for(const toggle of document.querySelectorAll('[data-quest-more]')){
   const panel=document.getElementById(toggle.getAttribute('aria-controls'));
   if(!panel)continue;
   panel.hidden=true;
   toggle.hidden=false;
   toggle.addEventListener('click',()=>{
     const willOpen=panel.hidden;
     panel.hidden=!willOpen;
     toggle.setAttribute('aria-expanded',String(willOpen));
   });
 }
 const d=document.getElementById('quest-book'), info=window.NAF_QUEST_DATA;
 if(!d||!info||typeof d.showModal!=='function')return;
 const form=d.querySelector('form[data-naf-intake]');
 const {program,package_name:plan,guests,travel_zone:district,travel_fee:tripField,estimated_total:totalField}=form.elements;
 const estimate=form.querySelector('[data-quest-estimate]');
 const programPrice=estimate.querySelector('[data-quest-program-price]');
 const travelPrice=estimate.querySelector('[data-quest-travel-price]');
 const totalPrice=estimate.querySelector('[data-quest-total]');
 const extra=estimate.querySelector('[data-quest-extra]');
 const rubles=new Intl.NumberFormat('ru-RU');
 const money=amount=>rubles.format(amount)+' ₽';
 const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 let opener;
 const setEstimate=()=>{
   const q=info[program.value];if(!q)return;
   const option=q.options.find(x=>x[2]===plan.value)||q.options[0];
   const price=q.animator?option[1].replace(/^от\s+/,''):option[1];
   const estimateMoney=n=>(q.animator?'от ':'')+money(n);
   const base=/^\d[\d\s]*₽$/.test(price)?Number(price.replace(/\D/g,'')):NaN;
   const guestCount=Number(guests.value);
   const more=q.add&&Number.isInteger(guestCount)&&guestCount>10&&guestCount<=200?(guestCount-10)*q.add:0;
   const amount=base+more;
   const feeStr=district.selectedOptions[0]?.dataset.fee;
   const fee=feeStr===undefined?NaN:Number(feeStr);
   const quoted=Number.isFinite(fee)&&Number.isFinite(amount);
   setText(programPrice,Number.isFinite(amount)?estimateMoney(amount):price);
   setText(travelPrice,Number.isFinite(fee)?money(fee):'Уточним по адресу');
   setText(totalPrice,quoted?estimateMoney(amount+fee):'После уточнения');
   extra.hidden=!q.extra;
   setText(extra,q.extra||'');
   tripField.value=Number.isFinite(fee)?money(fee):'По адресу';
   totalField.value=quoted?estimateMoney(amount+fee):'По запросу';
 };
 const fill=(id,key)=>{
   if(!info[id])id=Object.keys(info)[0];
   program.value=id;
   plan.replaceChildren(...info[id].options.map(x=>{
     const node=document.createElement('option');
     node.value=x[2];node.textContent=x[0]+' · '+x[1];
     return node;
   }));
   if(key&&info[id].options.some(x=>x[2]===key))plan.value=key;
   setEstimate();
 };
 program.addEventListener('change',()=>fill(program.value));
 plan.addEventListener('change',setEstimate);
 district.addEventListener('change',setEstimate);
 guests.addEventListener('input',setEstimate);
 form.addEventListener('reset',()=>queueMicrotask(()=>fill(program.value)));
 for(const b of document.querySelectorAll('[data-quest-book]')){
    b.addEventListener('click',()=>{
     opener=b;
     fill(b.dataset.quest||document.body.dataset.questPage,b.dataset.plan);
     d.showModal();
     // Native autofocus is on the close button, never on a select (iOS opens it).
     d.scrollLeft=0;
     d.scrollTop=0;
    });
 }
 d.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 d.addEventListener('click',event=>{if(event.target===d)d.close()});
 fill(document.body.dataset.questPage);
})();

(() => {
 const config=window.NAF_INTAKE_CONFIG;
 const ready=Boolean(config?.endpoint && config?.sitekey);
 for(const form of document.querySelectorAll(".quest-page form[data-naf-intake]")){
  const button=form.querySelector('button[type="submit"]');
  const notice=form.querySelector('[data-review-offline]');
  if(button)button.disabled=!ready;
  if(notice)notice.hidden=ready;
 }
})();
