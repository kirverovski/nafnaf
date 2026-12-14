(() => {
 'use strict';
 const inline=document.getElementById('regional-form');
 const dialog=document.querySelector('#order form.sample-form');
 const heroNames=new Set([...document.querySelectorAll('.character-card [data-order]')].map(btn=>btn.dataset.order));
 const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
 const fields=form=>form.querySelector('.party-rate');
 const zone=form=>fields(form).querySelector('select[name=travel_zone]');
 const size=form=>fields(form).querySelector('select[name=character]');
 function calculate(form){
  const box=fields(form);
  const program=form.elements.program.value;
  const disabled=Boolean(program&&!heroNames.has(program)) || (form===dialog&&!document.getElementById('callback-intro').hidden);
  box.hidden=box.disabled=disabled;
  if(disabled)return;
  const price=Number(size(form).selectedOptions[0].dataset.rate);
  const selectedZone=zone(form).selectedOptions[0];
  const fee=Number(selectedZone.dataset.fee);
  const known=Number.isFinite(fee);
  const total='от '+money(price+(known?fee:0));
  box.querySelector('[data-breakdown]').textContent=known
   ? 'С учётом выезда '+selectedZone.dataset.travelPlace
   : 'Итоговую цену уточним по адресу';
  box.querySelector('[data-total]').textContent=total;
  form.elements.travel_fee.value=known?money(fee):'';
  form.elements.estimated_total.value=known?total:'';
 }
 for(const form of [inline,dialog]){
   form.addEventListener('change',()=>calculate(form));
   form.addEventListener('reset',()=>queueMicrotask(()=>calculate(form)));
   calculate(form);
 }
 dialog.addEventListener('party-open',()=>{
   zone(dialog).value=zone(inline).value;
   size(dialog).value=size(inline).value;
   calculate(inline);
   calculate(dialog);
 });
})();
