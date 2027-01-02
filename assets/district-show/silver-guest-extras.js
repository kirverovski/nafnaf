(()=>{
const root=document.querySelector('#bubble-extras'), q=s=>root.querySelector(s), btns=[...root.querySelectorAll('button[data-low]')], money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽';
const packagePicker=q('[data-show-package]');
const formHost=document.querySelector('[name="host_character"]');
packagePicker.addEventListener('change',draw);
const extrasOpener=q('[data-extras-booking]');
const dialog=document.querySelector('dialog.booking');
const costumeOpener=document.querySelector('[data-costume-booking]');
const extrasPanel=dialog.querySelector('[data-extras-summary]');
const requestSnapshot=dialog.querySelector('[name="extras_quote_snapshot"]');
const guests=dialog.querySelector('[name="guests"]');
const fullForm=dialog.querySelector('#full');
const guestsTotal=dialog.querySelector('[data-silver-guest-total]');
const areaSelector=dialog.querySelector('#bubble-request-area');
const INCLUDED_GUESTS=20, EXTRA_GUEST_PRICE=350;
let quote;
function guestPricing(){
 const n=guests.valueAsNumber;
 const count=Number.isSafeInteger(n)&&n>=1&&n<=Math.floor(Number.MAX_SAFE_INTEGER/(2*EXTRA_GUEST_PRICE))?n:null;
 const over=count!==null?Math.max(0,count-INCLUDED_GUESTS):0;
 return {count,over,surcharge:over*EXTRA_GUEST_PRICE};
}
const TIERS=[[5000,5],[10000,10],[20000,15],[30000,20]];
const tier=x=>TIERS.reduce((pct,[threshold,next])=>x>=threshold?next:pct,0);
function calc(base,showBase,travel,baseOpen,opts,surcharge){
let low=0,high=0,open=false,pending=[];
for(const [a,b,num,title] of opts){
if(!a||!Number.isInteger(num)||num<1||num>9999){pending.push(title);continue}
low+=a*num;high+=Math.max(a,b)*num;open ||= b<0;
}
const discountOpen=open||pending.length>0,upper=discountOpen?Infinity:high;
const savings=x=>Math.round((showBase+x)*tier(x))/100;
const estimate=x=>base+x-savings(x)+surcharge;
// Prices are whole rubles. At each tier the net price can step down.
const edges=[low,...(discountOpen?[]:[high])];
for(const [point] of TIERS)for(const edge of [point-1,point])if(edge>=low&&edge<=upper)edges.push(edge);
const net=edges.map(estimate);
return {pctMin:tier(low),pctMax:tier(upper),min:Math.min(...net),max:Math.max(...net),discountMin:savings(low),discountMax:discountOpen?null:savings(high),discountOpen,pending,open:discountOpen||!travel||baseOpen}
}
function draw(){
const picked=btns.filter(b=>b.getAttribute('aria-pressed')==='true');
const opts=picked.map(b=>[+b.dataset.low,+b.dataset.high,+(b.parentNode.querySelector('input')?.value??1),b.querySelector('b').textContent]);
const chosen=packagePicker.options[packagePicker.selectedIndex];
const base=Number(chosen.value),showBase=Number(chosen.dataset.showBase),baseOpen=chosen.dataset.priceOpen==='1',travel=root.dataset.travel==='1',addressMin=root.dataset.addressMin==='1';
q('[data-show-price]').textContent='Программа'+(chosen.dataset.label?' («'+chosen.dataset.label+'»)':'')+': '+(baseOpen||addressMin||!travel?'от ':'')+money(base)+(travel?' · с учётом выезда':'');
if(!areaSelector){const intro=dialog.querySelector('#ttl + p');intro.textContent=chosen.dataset.label+' · от '+money(base)+' · '+document.querySelector('.hero small').textContent;}
const gp=guestPricing();
const r=calc(base,showBase,travel,baseOpen||addressMin,opts,gp.surcharge), range=(a,b)=>money(a)+(b>a?' – '+money(b):'');
q('.ex-selection').textContent=opts.length?'Выбрано: '+opts.map(x=>x[3]+(x[3]==='Гелиевые шары'?' × '+(x[2]||'?'):'')).join(', '):'Выберите дополнения с помощью «+».';
const host=formHost.value.trim();
q('.ex-host').textContent=host?'Ведущий или образ: '+host+' · по согласованию':'';
q('.ex-host').hidden=!host;
const signed=p=>p?'-'+p+'%':'0';
const discountValue=r.discountOpen
 ? (r.pctMin&&r.pctMin!==r.pctMax?'от '+signed(r.pctMin):signed(r.pctMin))
 : (r.pctMin===r.pctMax?signed(r.pctMin):signed(r.pctMin)+' … '+signed(r.pctMax));
const savingValue=r.discountOpen||baseOpen
 ? (r.discountMin?'от '+money(r.discountMin):money(0))
 : range(r.discountMin,r.discountMax);
const discountLine=q('.ex-discount');
discountLine.hidden=false;
function metric(label,value){
 const tile=document.createElement('span'), name=document.createElement('span'), val=document.createElement('strong');
 name.className='ex-metric-label';name.textContent=label;
 val.className='ex-metric-value';val.textContent=value;
 tile.append(name,val);return tile;
}
discountLine.replaceChildren(metric('Скидка',discountValue),metric('Экономия',savingValue));
q('.ex-total').textContent='Предварительно: '+(r.open?'от '+money(r.min):range(r.min,r.max));
q('.ex-note').textContent=[...(addressMin?['Точная цена зависит от вашего адреса.']:!travel?['Выезд уточним по адресу.']:[]),...(baseOpen?['Точная стоимость программы уточняется.']:[]),...(chosen.dataset.caveat?[chosen.dataset.caveat]:[]),...(r.pending.length?['Не включено в расчёт: '+r.pending.join(', ')+'. Уточните стоимость или количество.']:[])].join(' ');
quote={
 items:opts.map(([min,max,quantity,name])=>{
   const isUnits=name==='Гелиевые шары',isHourly=['Мобильная съёмка','Бьюти-бар','Аквагрим'].includes(name);
   const usable=Number.isInteger(quantity)&&quantity>0&&quantity<=9999;
   const valid=min&&usable;
   return {name,unit:isUnits?'шт.':isHourly?'ч':null,quantity:usable?quantity:null,minimum:valid?min*quantity:null,
    maximum:valid&&max>=0?Math.max(max,min)*quantity:null,
    costText:!usable?'Уточните количество':!valid?'Цену уточним':max<0?'от '+money(min*quantity):range(min*quantity,Math.max(max,min)*quantity)};
 }),
 host,area:areaSelector?.value||'',guests:gp.count,guestsOverLimit:gp.over,guestSurcharge:gp.surcharge,base,showBase,showVariant:chosen.dataset.label,travelIncluded:travel,
 discountPercentMin:r.pctMin,discountPercentMax:r.pctMax,
 savingsMin:r.discountMin,savingsMax:baseOpen?null:r.discountMax,
 totalMin:r.min,totalMax:r.open?null:r.max,
 discountText:'Скидка: '+discountValue,savingsText:'Экономия: '+savingValue,
 totalText:q('.ex-total').textContent,note:q('.ex-note').textContent
};
guestsTotal.textContent=gp.surcharge?quote.totalText+' · доплата за гостей: '+money(gp.surcharge):'';
guestsTotal.hidden=!gp.surcharge;
refreshPanel();
extrasOpener.textContent=r.pctMin>0?'Оформить со скидкой':'Оформить заявку';
root.querySelectorAll('.ex-grid details').forEach(el=>{let n=el.querySelectorAll('button[data-low][aria-pressed=true]').length;el.querySelector('summary small').textContent=n?'Выбрано: '+n:el.querySelectorAll('button[data-low]').length+' услуги'})
}
for(const b of btns)b.addEventListener('click',()=>{let on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.querySelector('i').textContent=on?'−':'+';let field=b.parentNode.querySelector('label');if(field)field.hidden=!on;draw()});
function refreshPanel(){
 if(!quote)return;
 const visible=dialog.open&&(dialog.hasAttribute('data-extras-mode')||!fullForm.hidden);
 extrasPanel.hidden=!visible;
 requestSnapshot.disabled=!visible;
 if(!visible){requestSnapshot.value='';return;}
 const list=extrasPanel.querySelector('ul');
 const texts=quote.items.length?quote.items.map(item=>item.name+(item.unit?' · '+(item.quantity===null?'количество не указано':item.quantity+' '+item.unit):'')+' — '+item.costText):['Без дополнений'];
 if(quote.guestSurcharge)texts.push('Доплата за гостей сверх 20: '+quote.guestsOverLimit+' × '+money(EXTRA_GUEST_PRICE)+' = '+money(quote.guestSurcharge));
 list.replaceChildren(...texts.map(text=>{const el=document.createElement('li');el.textContent=text;return el;}));
 for(const [key,value] of Object.entries({host:quote.host?'Образ ведущего: '+quote.host:'',discount:quote.discountText,savings:quote.savingsText,total:quote.totalText,note:quote.note})){
  const node=extrasPanel.querySelector('[data-extra-'+key+']');
  node.textContent=value;node.hidden=!value;
 }
 requestSnapshot.value=JSON.stringify(quote);
}
extrasOpener.addEventListener('click',()=>{
 if(dialog.open)return;
 dialog.dataset.extrasMode='';
 costumeOpener.click();
 draw();
});
function updateGuests(){draw();}
guests.addEventListener('input',updateGuests);
guests.addEventListener('change',updateGuests);
dialog.addEventListener('close',()=>{delete dialog.dataset.extrasMode;queueMicrotask(draw);});
dialog.addEventListener('click',e=>{if(e.target.closest('.more'))queueMicrotask(draw);});
const formModeWatcher=new MutationObserver(refreshPanel);
formModeWatcher.observe(dialog,{attributes:true,attributeFilter:['open']});
formModeWatcher.observe(fullForm,{attributes:true,attributeFilter:['hidden']});
root.addEventListener('input',draw);
document.addEventListener('change',e=>{if(e.target.matches('[name="host_character"]'))draw()});
const hostRegion=document.querySelector('#choose-host');
if(hostRegion)new MutationObserver(draw).observe(hostRegion,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
document.addEventListener('reset',e=>{if(e.target.querySelector('[name="host_character"]'))queueMicrotask(draw)});
window.addEventListener('pageshow',draw);
draw();
})();