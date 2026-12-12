(() => {
 "use strict";
 const prices=document.getElementById("travel-prices");
 if(prices){
  const showFromHash=()=>{if(location.hash==="#travel-prices")prices.open=true;};
  showFromHash();
  window.addEventListener("hashchange",showFromHash);
  document.querySelectorAll('a[href="#travel-prices"]').forEach(link=>{
   link.addEventListener("click",()=>{prices.open=true;});
  });
 }
 const f=document.getElementById("request-form");
 const area=document.getElementById("holiday-travel-zone");
 const program=document.getElementById("order-amount");
 const trip=document.getElementById("holiday-travel-amount");
 const total=document.getElementById("holiday-travel-total");
 if(!f||!area||!program||!trip||!total)return;
 const feeField=f.elements.namedItem("travel_fee"), totalField=f.elements.namedItem("estimated_total");
 const rub=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
 function update(){
  const raw=area.selectedOptions[0]?.getAttribute("data-fee");
  const fee=raw!==null&&raw!==undefined&&/^\d+$/.test(raw)?Number(raw):null;
  const programStr=program.textContent.trim();
  const p=programStr.endsWith("₽")?Number(programStr.replace(/[^\d]/g,"")):NaN;
  const from=programStr.startsWith("от ");
  const canTotal=Number.isFinite(p)&&p>0&&fee!==null;
  trip.textContent=fee===null?"Уточним по адресу":rub(fee);
  total.textContent=canTotal?(from?"от ":"")+rub(p+fee):"После уточнения";
  feeField.value=fee===null?"По адресу":rub(fee);
  totalField.value=canTotal?(from?"от ":"")+rub(p+fee):"По запросу";
 }
 area.addEventListener("input", update);
 area.addEventListener("change", update);
 new MutationObserver(update).observe(program,{childList:true,characterData:true,subtree:true});
 f.addEventListener("submit",update,true);
 update();
})();
