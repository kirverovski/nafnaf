(()=>{
 const picker=document.getElementById('bubble-picker-area'), panel=document.getElementById('bubble-hub-picker');
 const href=document.getElementById('bubble-picker-link'), result=document.getElementById('bubble-area-result');
 const price=document.getElementById('bubble-picker-price'), formArea=document.getElementById('bubble-request-area');
 const zone=document.getElementById('bubble-picker-zone'), note=document.getElementById('bubble-picker-note');
 const all=document.getElementById('bubble-district-all'), cta=document.querySelector('[data-costume-booking]');
 if(!picker||!panel||!href||!result||!price||!formArea||!all||!zone||!note)return;
 const tiles=[...panel.querySelectorAll('[data-district]')], boxes=[...panel.querySelectorAll('[data-zone-panel]')], opts=[...panel.querySelectorAll('[data-select-zone]')];
 const money=new Intl.NumberFormat('ru-RU');
 let expanded='';
 function show(group){
  expanded=group;
  boxes.forEach(b=>b.hidden=group!=='all'&&b.dataset.zonePanel!==group);
  tiles.forEach(t=>t.setAttribute('aria-expanded',String(group==='all'||group===t.dataset.district)));
  all.setAttribute('aria-expanded',String(group==='all'));
  all.textContent=group==='all'?'Свернуть все':'Показать все';
 }
 function render(){
  const o=picker.selectedOptions[0];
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
  price.textContent=(o.dataset.minTotal?'от ':'')+money.format(o.dataset.minTotal||o.dataset.base)+' ₽';
  note.textContent=o.dataset.minTotal?(['Адлер','Адлерский район'].includes(o.value)?'С учётом выезда. Точная цена зависит от вашего адреса.':'Точная цена зависит от микрорайона.'):o.dataset.free==='1'?'Цена шоу · выезд бесплатный':o.dataset.travel==='1'?'Цена шоу с учётом выезда':'Цена шоу · выезд уточним по адресу';
 }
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
