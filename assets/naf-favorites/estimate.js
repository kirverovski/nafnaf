/* Approved party-additions calculation. The prices below are never final quotes. */
(()=>{
'use strict';
const TIERS=[[5000,5],[10000,10],[20000,15],[30000,20]];
const tier=n=>TIERS.reduce((pct,[threshold,next])=>n>=threshold?next:pct,0);
const format=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽';
const finite=n=>Number.isFinite(n)&&n>=0;
const bounded=(n,min=1)=>Math.min(9999,Math.max(min,Math.floor(Number(n)||min)));
const sum=rs=>({lo:rs.reduce((a,b)=>a+b.lo,0),hi:rs.some(r=>r.hi===null)?null:rs.reduce((a,b)=>a+b.hi,0)});
const rangeText=r=>r.hi===null?'от '+format(r.lo):r.lo===r.hi?format(r.lo):format(r.lo)+' – '+format(r.hi);
function parsePrice(value){
 const text=String(value||'').replace(/[\u00a0\u202f]/gu,' ').replace(/\s+/gu,' ').trim();
 // Currency tokens only; age, party duration, number of guests and meters aren't prices.
 const values=[];const re=/(\d+(?: \d{3})*)(?:\s*[–—-]\s*(\d+(?: \d{3})*))?\s*₽/gu;
 for(const m of text.matchAll(re))for(const x of [m[1],m[2]])if(x){const n=Number(x.replace(/ /g,''));if(finite(n)&&n>0)values.push(n)}
 if(!values.length)return null;
 return {lo:Math.min(...values),hi:/\bот\s/iu.test(text)||/(?:^|\s|[(:])от\s/iu.test(text)?null:Math.max(...values)}
}
function rateValid(r){return !!r&&Number.isFinite(r.lo)&&r.lo>0&&(r.hi===null||Number.isFinite(r.hi)&&r.hi>=r.lo)}
function regionOf(it,catalog){
 if(it.district&&Object.hasOwn(catalog.areas||{},it.district))return it.district;
 const norm=t=>String(t||'').trim().toLowerCase().replace(/^в\s+|^на\s+/,'');
 const a=norm(it.area);return Object.keys(catalog.areas||{}).find(k=>norm(catalog.areas[k])===a)||''
}
function details(it,catalog){
 const meta=catalog.programs[it.id]||{},canonical=meta.rate;
 const district=regionOf(it,catalog),qty=bounded(it.qty,canonical?.min||1);
 const unit=canonical?.unit||'',min=canonical?.min||1;
 // Fee applies to the whole selected provider visit, never each hour/ball.
 let fee=meta.fees?.[district];if(fee===undefined&&meta.useSharedTravel)fee=catalog.travel?.[district];
 if(typeof fee==='number')fee={amount:fee,min:false};
 const feeKnown=!!district&&!!fee&&finite(fee.amount);
 const cardRate=parsePrice(it.price);
 const includes=it.includesTravel===true||/уже с уч[её]том выезда|с выездом|с уч[её]том выезда/i.test(it.price||'')||(it.includesTravel===undefined&&feeKnown&&cardRate&&rateValid(canonical)&&cardRate.lo===canonical.lo+fee.amount);
 let rate=cardRate,reason='';
 if(meta.seasonal){rate=null;reason='Тариф зависит от даты и времени.';}
 if(includes&&!meta.seasonal){
   if(!feeKnown){reason='Стоимость выезда в этой цене не разделена.';rate=null}
   else if(rate){const div=/за\s+2\s+часа/i.test(it.price||'')&&unit==='hour'?2:1;
     const lo=(rate.lo-fee.amount)/div,hi=rate.hi===null?null:(rate.hi-fee.amount)/div;
     rate={lo,hi};if(fee.min)rate=rateValid(canonical)?{lo:canonical.lo,hi:canonical.hi}:null;
   }
 }
 // If a price was absent in the source markup, a verified catalogue tariff may supply it.
 if(!meta.seasonal&&!rate&&!it.price&&rateValid(canonical))rate={lo:canonical.lo,hi:canonical.hi};
 if(!rateValid(rate))rate=null;
 // Different character packages are not quantities. This is the displayed minimum/range.
 const service=rate?{lo:rate.lo*qty,hi:rate.hi===null?null:rate.hi*qty}:null;
 const cardQty=/за\s+2\s+часа/i.test(it.price||'')&&unit==='hour'?qty/2:qty;
 const quoted=service&&includes&&feeKnown?{lo:service.lo+fee.amount,hi:fee.min||service.hi===null?null:service.hi+fee.amount}:cardRate?{lo:cardRate.lo*cardQty,hi:cardRate.hi===null?null:cardRate.hi*cardQty}:null;
 return {id:it.id,name:meta.title||it.id,meta,it,unit,min,qty,district,fee:feeKnown?fee:null,included:includes,service,quoted,reason,seasonal:!!meta.seasonal};
}
function discounted(main,extra,rounding='rubles'){
 const upper=extra.hi===null?Infinity:extra.hi;
 const edges=[extra.lo,...(Number.isFinite(upper)?[upper]:[])];
 for(const [p] of TIERS)for(const e of [p-1,p])if(e>=extra.lo&&e<=upper)edges.push(e);
 const savings=(b,x)=>rounding==='kopecks'?Math.round((b+x)*tier(x))/100:Math.round((b+x)*tier(x)/100);
 const net=(b,x)=>Math.round((b+x-savings(b,x))*100)/100;
 const lows=edges.map(x=>net(main.lo,x));
 const high=main.hi===null||extra.hi===null?null:Math.max(...edges.map(x=>net(main.hi,x)));
 return {net:{lo:Math.min(...lows),hi:high},saving:{lo:savings(main.lo,extra.lo),hi:main.hi===null||extra.hi===null?null:savings(main.hi,extra.hi)},pctMin:tier(extra.lo),pctMax:extra.hi===null?20:tier(extra.hi),extras:extra};
}
function compatible(candidate,details){
 if(!candidate.service||candidate.seasonal||!candidate.meta.extras)return false;
 return details.every(it=>{
  if(it.id===candidate.id)return true;
  const r=candidate.meta.extras[it.id];
  if(!r)return false;
  // No discount estimation on a conflicting published tariff. Keep unknown prices explicit.
  if(!it.service)return true;
  if(!rateValid(r))return false;
  const lo=r.lo*it.qty,hi=r.hi===null?null:r.hi*it.qty;
  return it.service.lo===lo&&(it.service.hi===hi||it.service.hi===null||hi===null)
 })
}
function estimate(items,catalog){
 const rows=items.map(it=>details(it,catalog)),known=rows.filter(r=>r.service),pending=rows.filter(r=>!r.service);
 const regular=known.length?sum(known.map(r=>r.service)):null;const visible=rows.filter(r=>r.quoted);const cardSubtotal=visible.length?sum(visible.map(r=>r.quoted)):null;
 const districts=[...new Set(rows.map(r=>r.district).filter(Boolean))],mixed=districts.length>1;
 const travelSum=rows.filter(r=>r.fee&&r.included).reduce((a,r)=>a+r.fee.amount,0);
 // Sum only explicit separate-visit fees captured on regional page; any other travel/delivery still pending.
 const travelOpen=rows.some(r=>r.meta.transport!=='none'&&(!r.fee||!r.included||r.fee.min||r.seasonal));
 const candidates=rows.filter(r=>compatible(r,rows)),primary=candidates[0]||null;
 let joint=null,reason='';
 if(!rows.length)reason='Выберите программы.';
 else if(mixed)reason='Выбраны разные районы. Уточним один адрес и стоимость совместного заказа.';
 else if(pending.length)reason='Цена или условия некоторых позиций требуют уточнения.';
 else if(rows.length===1){joint={net:regular,saving:{lo:0,hi:0},pctMin:0,pctMax:0,primary:rows[0]};reason='Скидка зависит от суммы дополнений.'}
 else if(!primary){joint={net:regular,saving:null,pctMin:null,pctMax:null,primary:null};reason='Это самостоятельные программы или сочетание не подтверждено тарифом дополнений. Скидку уточним.'}
 else{
  // Use only rates in the actual add-ons block; don't add travel to the discount base.
  const extras=rows.filter(r=>r.id!==primary.id).map(r=>{const a=primary.meta.extras[r.id];return {lo:a.lo*r.qty,hi:a.hi===null||r.service.hi===null?null:a.hi*r.qty}});
  const r=discounted(primary.service,sum(extras),catalog.rounding);
  joint={...r,primary};
  reason='Процент зависит от стоимости дополнений к основной услуге. Скидка только на услуги.';
 }
 const mainFee=joint?.primary?.fee||null;
 return {rows,regular,pending,mixed,travelSum,travelOpen,joint,mainFee,reason,cardSubtotal,cardPending:rows.length-visible.length};
}
const api={estimate,parsePrice,tier,discounted,format,rangeText,details};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.NafFavoriteEstimate=api;
})();
