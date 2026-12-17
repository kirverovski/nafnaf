(()=>{
 const picker=document.getElementById('bubble-picker-area'), panel=document.getElementById('bubble-hub-picker');
 const href=document.getElementById('bubble-picker-link'), result=document.getElementById('bubble-area-result');
 const price=document.getElementById('bubble-picker-price'), formArea=document.getElementById('bubble-request-area');
 const zone=document.getElementById('bubble-picker-zone'), note=document.getElementById('bubble-picker-note');
 const all=document.getElementById('bubble-district-all'), cta=document.querySelector('[data-costume-booking]');
 if(!picker||!panel||!href||!result||!price||!formArea||!all||!zone||!note)return;
 const tiles=[...panel.querySelectorAll('[data-district]')], boxes=[...panel.querySelectorAll('[data-zone-panel]')], opts=[...panel.querySelectorAll('[data-select-zone]')];
 const money=new Intl.NumberFormat('ru-RU');
 const formats=document.querySelector('[data-show-package]'), extras=document.getElementById('bubble-extras');
 const booking=document.querySelector('.booking #ttl + p'), order=document.querySelector('.order small');
 const rub=n=>money.format(n)+' ₽';
 function sync(){
  const o=formArea.selectedOptions[0], fee=Number(o.dataset.fee), known=o.dataset.travel==='1', chosen=formats.selectedOptions[0];
  const selected=formats.selectedIndex;
  for(const item of formats.options){
   const sum=Number(item.dataset.showBase)+fee;
   item.value=String(sum);item.textContent=(item.dataset.label?item.dataset.label+' · ':'')+(!known||item.dataset.priceOpen==='1'?'от ':'')+rub(sum);
  }
  formats.selectedIndex=selected;
  const total=Number(chosen.dataset.showBase)+fee;
  extras.dataset.base=String(total);extras.dataset.travel=known?'1':'0';
  const suffix=!o.value?'Выберите район выезда':!known?'Точная цена зависит от вашего адреса':o.dataset.free==='1'?'Выезд бесплатный':'С учётом выезда';
  const summary=(chosen.dataset.label?chosen.dataset.label+' · ':'')+(!known||chosen.dataset.priceOpen==='1'?'от ':'')+rub(total)+' · '+suffix;
  booking.textContent=summary;booking.id='bubble-request-area-price';order.textContent=summary;
  document.querySelectorAll('[data-show]').forEach(b=>b.dataset.area=o.value||'Сочи');
  for(const item of formArea.options)item.defaultSelected=item===o;
  extras.dispatchEvent(new Event('input',{bubbles:true}));
 }
 let expanded='';
 function show(group){
  expanded=group;
  boxes.forEach(b=>b.hidden=group!=='all'&&b.dataset.zonePanel!==group);
  tiles.forEach(t=>t.setAttribute('aria-expanded',String(group==='all'||group===t.dataset.district)));
  all.setAttribute('aria-expanded',String(group==='all'));
  all.textContent=group==='all'?'Свернуть все':'Показать все';
 }
 function render(){
  sync();const o=picker.selectedOptions[0], chosenFormat=formats.selectedOptions[0];
  const chosen=Boolean(o?.value);
  result.hidden=!chosen;
  opts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.selectZone===picker.value)));
  const selectedZone=opts.find(b=>b.dataset.selectZone===picker.value);
  const district=selectedZone?.closest('[data-zone-panel]')?.dataset.zonePanel;
  tiles.forEach(t=>t.dataset.chosen=String(t.dataset.district===district));
  if(!chosen)return;
  href.setAttribute('href',o.dataset.url||'#bubble-areas');
  href.textContent=o.dataset.url?'Открыть страницу района':'Оставить заявку';
  zone.textContent=o.value;
  price.textContent=(o.dataset.minTotal||chosenFormat.dataset.priceOpen==='1'?'от ':'')+money.format(chosenFormat.value)+' ₽';
  note.textContent=o.dataset.minTotal?(['Адлер','Адлерский район'].includes(o.value)?'С учётом выезда. Точная цена зависит от вашего адреса.':'Точная цена зависит от микрорайона.'):o.dataset.free==='1'?'Цена шоу · выезд бесплатный':o.dataset.travel==='1'?'Цена шоу с учётом выезда':'Цена шоу · выезд уточним по адресу';
  if(chosenFormat.dataset.label)note.textContent=chosenFormat.dataset.label+' · '+note.textContent;
 }
 formats.addEventListener('change',render);window.addEventListener('pageshow',()=>{picker.value=formArea.value;render()});
 tiles.forEach(t=>t.addEventListener('click',()=>show(expanded===t.dataset.district?'':t.dataset.district)));
 all.addEventListener('click',()=>show(expanded==='all'?'':'all'));
 opts.forEach(b=>b.addEventListener('click',()=>{
  picker.value=formArea.value=b.dataset.selectZone;
  formArea.dispatchEvent(new Event('change',{bubbles:true}));
  show('');render();
  href.focus({preventScroll:true});
  result.scrollIntoView({block:'nearest'});
 }));
 formArea.addEventListener('change',()=>{picker.value=formArea.value;render()});
 href.addEventListener('click',e=>{if(picker.value&&!picker.selectedOptions[0].dataset.url&&cta){e.preventDefault();cta.click()}});
 picker.value=formArea.value;
 render();panel.hidden=false;
})();
