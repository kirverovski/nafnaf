(()=>{
'use strict';
const root=document.querySelector('#bubble-extras[data-party-extras]');if(!root)return;
const q=s=>root.querySelector(s),buttons=[...root.querySelectorAll('button[data-low]')],picker=q('[data-show-package]'),anim=root.dataset.partyExtras==='anim',rp=document.querySelector('#regional-program'),region=rp?.form,show=document.querySelector('#show-lead-form'),fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}),money=x=>fmt.format(x)+' ₽';
const TIERS=[[5000,5],[10000,10],[20000,15],[30000,20]];
const tier=x=>TIERS.reduce((pct,[threshold,next])=>x>=threshold?next:pct,0);
function calc(base,showBase,travel,baseOpen,opts){
let low=0,high=0,open=false,pending=[];
for(const [a,b,num,title] of opts){
if(!a||!Number.isInteger(num)||num<1||num>9999){pending.push(title);continue}
low+=a*num;high+=Math.max(a,b)*num;open ||= b<0;
}
const discountOpen=open||pending.length>0,upper=discountOpen?Infinity:high;
const savings=x=>Math.round((showBase+x)*tier(x))/100;
const estimate=x=>base+x-savings(x);
// Prices are whole rubles. At each tier the net price can step down.
const edges=[low,...(discountOpen?[]:[high])];
for(const [point] of TIERS)for(const edge of [point-1,point])if(edge>=low&&edge<=upper)edges.push(edge);
const net=edges.map(estimate);
return {pctMin:tier(low),pctMax:tier(upper),min:Math.min(...net),max:Math.max(...net),discountMin:savings(low),discountMax:discountOpen?null:savings(high),discountOpen,pending,open:discountOpen||!travel||baseOpen}
}

function opt(field){return field?.selectedOptions?.[0]}
const pkg={'Стандарт':10990,'Супер':17990,'Мега Пати':33990};
function draw(){
 const selected=buttons.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>[+b.dataset.low,+b.dataset.high,Number(b.parentElement.querySelector('input')?.value??1),b.querySelector('b').textContent]);
 const names=selected.map(x=>x[3]+(x[3]==='Гелиевые шары'?' × '+(x[2]||'?'):'')).join(', ');
 let entry=opt(picker),base=Number(entry.dataset.amount),fee=0,known=false,baseOpen=entry.dataset.open==='1',name=entry.textContent.split(' · ')[0],note='',special=false;
 if(anim){
  const area=opt(region.elements.travel_zone);known=!!area&&area.dataset.fee!==undefined&&area.dataset.fee!==''&&Number.isFinite(+area.dataset.fee);fee=known?Number(area.dataset.fee):0;
  let program=opt(rp);if(program?.parentElement.label==='Пакеты'){base=pkg[program.value];special=true;name=program.textContent;note='Сочетаемость скидок и состав пакета подтвердит менеджер.'}
  else if(program?.parentElement.label==='Шоу'){base=0;special=true;name=program.textContent;note='Стоимость выбранного шоу и итог заказа уточнит менеджер.'}
  else if(program?.value)name=program.textContent+' · '+name;
 }else if(root.dataset.partyExtras==='science'&&picker.value==='2'){let guests=Number(show?.elements.guests?.value);base+=Math.max(0,guests-10)*350;baseOpen=!guests;note='Свыше 10 участников: +350 ₽ за каждого.'}
 const r=calc(base+fee,base,known,baseOpen,selected),range=(a,b)=>a===b?money(a):money(a)+' – '+money(b);
 q('[data-show-price]').textContent=name+': '+(base?(baseOpen?'от ':'')+money(base):'по запросу')+(known?' · выезд '+money(fee):' · выезд уточним по адресу');
 q('.ex-selection').textContent=names?'Выбрано: '+names:'Нажмите «+» у нужных дополнений.';
 const metrics=q('.ex-discount').querySelectorAll('strong');metrics[0].textContent=special?'Уточним':r.pctMin===r.pctMax?r.pctMin+'%':r.pctMin+'–'+r.pctMax+'%';metrics[1].textContent=special?'Уточним':r.discountMax===null||baseOpen?'от '+money(r.discountMin):range(r.discountMin,r.discountMax);
 q('.ex-total').textContent=special?'Итог подтвердит менеджер':'Предварительный итог: '+(r.open?'от '+money(r.min):range(r.min,r.max));
 q('.ex-note').textContent=[note,!known?'Выезд не включён в расчёт.':'Выезд учтён без скидки.',r.pending.length?'Цена или количество требуют уточнения: '+r.pending.join(', ')+'.':''].filter(Boolean).join(' ');
 if(show)q('[data-extras-booking]').dataset.plan=picker.value;
 document.querySelectorAll('form[data-naf-intake="booking"]').forEach(f=>{
   if(f.id==='footer-callback-form')return;
   let h=f.querySelector('[data-party-items]');if(!h){if(!names)return;h=document.createElement('input');h.type='hidden';h.name='extra';h.dataset.partyItems='';f.append(h)}
   h.disabled=!names;h.value=h.defaultValue=names?'Дополнения: '+names:'';
   let p=f.querySelector('[data-party-summary]');if(!p){p=document.createElement('p');p.dataset.partySummary='';(f.querySelector('[type=submit]')||f.lastElementChild).before(p)}p.hidden=!names;p.textContent=h.value;
 });
}
buttons.forEach(b=>b.addEventListener('click',()=>{let on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.querySelector('i').textContent=on?'✓':'+';let l=b.parentElement.querySelector('label');if(l)l.hidden=!on;draw()}));
root.querySelectorAll('.ex-option input').forEach(i=>i.addEventListener('input',()=>{if(+i.value>9999)i.value='9999';if(i.value&&(+i.value<1||!Number.isInteger(+i.value)))i.value='1';draw()}));
picker.addEventListener('change',()=>{if(anim)region.elements.character.value=picker.value;else show.elements.program.value=picker.value;if(anim)region.elements.character.dispatchEvent(new Event('change',{bubbles:true}));draw()});
if(anim){
 region.addEventListener('change',()=>{picker.value=region.elements.character.value;draw()});
 q('[data-extras-booking]').addEventListener('click',()=>{region.scrollIntoView({block:'start'});(rp||region.querySelector('input')).focus({preventScroll:true})});
}else{
 document.addEventListener('click',e=>{let b=e.target.closest('button[data-plan]');if(b){picker.value=b.dataset.plan;draw()}});
 show.addEventListener('change',()=>{picker.value=show.elements.program.value;draw()});show.elements.guests?.addEventListener('input',draw);
}
document.addEventListener('submit',e=>{const f=e.target,h=f.querySelector('[data-party-items]');if(h&&f.dataset.nafIntake!=='booking')h.disabled=true},true);
draw();
})();