(()=>{
const root=document.querySelector('#bubble-extras'), q=s=>root.querySelector(s), btns=[...root.querySelectorAll('button[data-low]')], money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽';
const SHOW=6000;
const extrasOpener=q('[data-extras-booking]');
const dialog=document.querySelector('dialog.booking');
const costumeOpener=document.querySelector('[data-costume-booking]');
const extrasPanel=dialog.querySelector('[data-extras-summary]');
const requestSnapshot=dialog.querySelector('[name="extras_quote_snapshot"]');
let quote,activeQuote;
const TIERS=[[5000,5],[10000,10],[20000,15],[30000,20]];
const tier=x=>TIERS.reduce((pct,[threshold,next])=>x>=threshold?next:pct,0);
function calc(base,travel,opts){
let low=0,high=0,open=false,pending=[];
for(const [a,b,num,title] of opts){
if(!a||!Number.isInteger(num)||num<1||num>9999){pending.push(title);continue}
low+=a*num;high+=Math.max(a,b)*num;open ||= b<0;
}
const discountOpen=open||pending.length>0,upper=discountOpen?Infinity:high;
const savings=x=>Math.round((SHOW+x)*tier(x))/100;
const estimate=x=>base+x-savings(x);
// Prices are whole rubles. At each tier the net price can step down.
const edges=[low,...(discountOpen?[]:[high])];
for(const [point] of TIERS)for(const edge of [point-1,point])if(edge>=low&&edge<=upper)edges.push(edge);
const net=edges.map(estimate);
return {pctMin:tier(low),pctMax:tier(upper),min:Math.min(...net),max:Math.max(...net),discountMin:savings(low),discountMax:discountOpen?null:savings(high),discountOpen,pending,open:discountOpen||!travel}
}
function draw(){
const picked=btns.filter(b=>b.getAttribute('aria-pressed')==='true');
const opts=picked.map(b=>[+b.dataset.low,+b.dataset.high,+(b.parentNode.querySelector('input')?.value??1),b.querySelector('b').textContent]);
const base=+root.dataset.base,travel=root.dataset.travel==='1';
const r=calc(base,travel,opts), range=(a,b)=>money(a)+(b>a?' – '+money(b):'');
q('.ex-selection').textContent=opts.length?'Выбрано: '+opts.map(x=>x[3]+(x[3]==='Гелиевые шары'?' × '+(x[2]||'?'):'')).join(', '):'Выберите дополнения с помощью «+».';
const host=document.querySelector('[name="host_character"]')?.value || '';
q('.ex-host').textContent=host?'Образ ведущего: '+host+' · без доплаты':'';
q('.ex-host').hidden=!host;
const signed=p=>p?'-'+p+'%':'0';
const discountValue=r.discountOpen
 ? (r.pctMin&&r.pctMin!==r.pctMax?'от '+signed(r.pctMin):signed(r.pctMin))
 : (r.pctMin===r.pctMax?signed(r.pctMin):signed(r.pctMin)+' … '+signed(r.pctMax));
const savingValue=r.discountOpen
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
q('.ex-note').textContent=[...(!travel?['Выезд уточним по адресу.']:[]),...(r.pending.length?['Не включено в расчёт: '+r.pending.join(', ')+'. Уточните стоимость или количество.']:[])].join(' ');
quote={
 items:opts.map(([min,max,quantity,name])=>{
   const isUnits=name==='Гелиевые шары',isHourly=['Мобильная съёмка','Бьюти-бар','Аквагрим'].includes(name);
   const usable=Number.isInteger(quantity)&&quantity>0&&quantity<=9999;
   const valid=min&&usable;
   return {name,unit:isUnits?'шт.':isHourly?'ч':null,quantity:usable?quantity:null,minimum:valid?min*quantity:null,
    maximum:valid&&max>=0?Math.max(max,min)*quantity:null,
    costText:!usable?'Уточните количество':!valid?'Цену уточним':max<0?'от '+money(min*quantity):range(min*quantity,Math.max(max,min)*quantity)};
 }),
 host,base,travelIncluded:travel,area:dialog.querySelector('#bubble-request-area').value,
 discountPercentMin:r.pctMin,discountPercentMax:r.pctMax,
 savingsMin:r.discountMin,savingsMax:r.discountMax,
 totalMin:r.min,totalMax:r.open?null:r.max,
 discountText:'Скидка: '+discountValue,savingsText:'Экономия: '+savingValue,
 totalText:q('.ex-total').textContent,note:q('.ex-note').textContent
};
if(activeQuote&&dialog.open&&dialog.hasAttribute('data-extras-mode')){
 activeQuote=quote;
 requestSnapshot.value=JSON.stringify(quote);
 for(const [key,value] of Object.entries({host:quote.host?'Образ ведущего: '+quote.host:'',discount:quote.discountText,savings:quote.savingsText,total:quote.totalText,note:quote.note})){
  const node=extrasPanel.querySelector('[data-extra-'+key+']');
  node.textContent=value;node.hidden=!value;
 }
}
extrasOpener.textContent=r.pctMin>0?'Оформить со скидкой':'Оформить заявку';
root.querySelectorAll('.ex-grid details').forEach(el=>{let n=el.querySelectorAll('button[data-low][aria-pressed=true]').length;el.querySelector('summary small').textContent=n?'Выбрано: '+n:el.querySelectorAll('button[data-low]').length+' услуги'})
}
for(const b of btns)b.addEventListener('click',()=>{let on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.querySelector('i').textContent=on?'−':'+';let field=b.parentNode.querySelector('label');if(field)field.hidden=!on;draw()});
extrasOpener.addEventListener('click',()=>{
 if(dialog.open)return;
 draw();
 const list=extrasPanel.querySelector('ul');
 list.replaceChildren();
 for(const item of quote.items){
  const li=document.createElement('li');
  li.textContent=item.name+(item.unit?' · '+(item.quantity===null?'количество не указано':item.quantity+' '+item.unit):'')+' — '+item.costText;
  list.append(li);
 }
 if(!quote.items.length){
  const li=document.createElement('li');li.textContent='Без дополнений';list.append(li);
 }
 for(const [key,value] of Object.entries({host:quote.host?'Образ ведущего: '+quote.host:'',discount:quote.discountText,savings:quote.savingsText,total:quote.totalText,note:quote.note})){
  const node=extrasPanel.querySelector('[data-extra-'+key+']');
  node.textContent=value;node.hidden=!value;
 }
 activeQuote=quote;requestSnapshot.value=JSON.stringify(activeQuote);requestSnapshot.disabled=false;
 extrasPanel.hidden=false;
 dialog.dataset.extrasMode='';
 costumeOpener.click();
});
dialog.addEventListener('close',()=>{
 if(!dialog.hasAttribute('data-extras-mode'))return;
 delete dialog.dataset.extrasMode;
 extrasPanel.hidden=true;
 activeQuote=null;requestSnapshot.disabled=true;requestSnapshot.value='';
});
root.addEventListener('input',draw);
document.addEventListener('change',e=>{if(e.target.matches('[name="host_character"]'))draw()});
const hostRegion=document.querySelector('#choose-host');
if(hostRegion)new MutationObserver(draw).observe(hostRegion,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
document.addEventListener('reset',e=>{if(e.target.querySelector('[name="host_character"]'))queueMicrotask(draw)});
const areaSelector=dialog.querySelector('#bubble-request-area');
const areaPrice=dialog.querySelector('#bubble-request-area-price');
const areaEstimate=root.querySelector('[data-area-estimate]');
function updateAreaPrice(){
 const opt=areaSelector.selectedOptions[0];
 const base=Number(opt.dataset.minTotal||opt.dataset.base);
 const travel=opt.dataset.travel==='1';
 root.dataset.base=String(base);
 root.dataset.travel=travel?'1':'0';
 areaPrice.textContent=opt.dataset.free==='1'?money(base)+' · выезд бесплатный.':opt.dataset.minTotal?'От '+money(+opt.dataset.minTotal)+(['Адлер','Адлерский район'].includes(opt.value)?' с учётом выезда. Точная цена зависит от вашего адреса.':' · уточните микрорайон.'):money(base)+(travel?' с учётом выезда.':' за программу. Выезд рассчитаем по адресу.');
 areaEstimate.textContent='Шоу мыльных пузырей: '+(opt.dataset.free==='1'?money(base)+' · выезд бесплатный':opt.dataset.minTotal?'от '+money(+opt.dataset.minTotal)+(['Адлер','Адлерский район'].includes(opt.value)?' с учётом выезда':' · уточните микрорайон'):money(base)+(travel?' с учётом выезда':' без выезда'));
 draw();
}
areaSelector.addEventListener('change',()=>{
 for(const option of areaSelector.options)option.defaultSelected=option===areaSelector.selectedOptions[0];
 updateAreaPrice();
});
window.addEventListener('pageshow',updateAreaPrice);
updateAreaPrice();
})();