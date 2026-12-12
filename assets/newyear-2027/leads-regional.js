(() => {
 "use strict";
 const okText="Заявка отправлена. Мы свяжемся с вами по указанному номеру.";
 const transportError="Не удалось подтвердить отправку. Данные не потеряны: можно повторить или связаться с нами по телефону.";
 const trackable=["utm_source","utm_medium","utm_campaign","utm_content","utm_term","yclid"];
 for(const form of document.querySelectorAll("form[data-holiday-lead]")){
  const result=form.querySelector("[data-lead-status]"), submit=form.querySelector('button[type="submit"]'), phone=form.querySelector('[name="phone"]');
  const booking=form.dataset.holidayLead==="booking";
  const program=form.querySelector('select[name="program"]');
  const fallback=form.querySelector("[data-lead-fallback]");
  const defaultLabel=submit.textContent;
  let sending=false,submitted=false;
  function reset(){
   phone.setCustomValidity("");
   if(sending)return;
   submitted=false;submit.disabled=false;submit.textContent=defaultLabel;
   result.textContent="";result.removeAttribute("data-state");fallback.hidden=true;
  }
  form.addEventListener("input",reset);
  form.addEventListener("change",reset);
  form.addEventListener("naf-lead-reset",reset);
  form.addEventListener("submit",async e=>{
   e.preventDefault();
   if(sending||submitted)return;
   let digits=phone.value.replace(/\D/g,"");
   if(digits.length===11&&"78".includes(digits[0]))digits=digits.slice(1);
   if(digits.length!==10){
    phone.setCustomValidity("Введите российский номер из 10 цифр или номер с +7.");
    phone.reportValidity();return;
   }
   const data=new FormData(form);
   const name=String(data.get("name")||"").trim();
   if(booking&&!name){form.elements.namedItem("name").focus();return;}
   if(booking&& !String(data.get("location")||"").trim()){form.elements.namedItem("location").focus();return;}
   const concrete=Boolean(program&&program.value);
   data.set("phone","+7"+digits);
   if(booking)data.set("name",name);
   data.set("source",booking?"Новогодняя страница · заявка":"Новогодняя страница · обратный звонок");
   data.set("program",booking?(concrete?program.selectedOptions[0].textContent.trim():"Не могу определиться — нужна помощь"):"Обратный звонок");
   data.set("page","https://nafnafiki.ru"+location.pathname);
   data.set("target_area",document.body.dataset.area||"");
   const params=new URLSearchParams(location.search);
   for(const key of trackable){if(params.has(key)) data.set(key,params.get(key).slice(0,200));}
   if(booking){
    const time=form.elements.namedItem("time");
    if(time?.value&&!time.disabled)data.set("time",time.selectedOptions[0].textContent.trim());
   }
   sending=true;submit.disabled=true;submit.textContent="Отправляем…";result.textContent="";
   fallback.hidden=true;
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),15000);
   try {
    const response=await fetch(form.action,{method:"POST",body:data,headers:{Accept:"application/json"},signal:controller.signal});
    if(!response.ok){
     const error=response.status===429?"Слишком много попыток. Подождите минуту или свяжитесь с нами по телефону.":transportError;
     result.dataset.state="error";result.textContent=error;fallback.hidden=false;return;
    }
    const accepted=await response.json();
    if(accepted?.ok===false||accepted?.error||accepted?.errors?.length)throw new Error("not accepted");
    submitted=true;result.dataset.state="ok";result.textContent=okText;
    submit.textContent="Заявка отправлена";
    if(concrete&&["/ded-moroz/tsentralnyy-rayon.html", "/ded-moroz/sochi-center.html", "/ded-moroz/mamayka.html", "/ded-moroz/novyy-sochi.html", "/ded-moroz/donskaya.html", "/ded-moroz/makarenko.html", "/ded-moroz/zavokzalnyy.html", "/ded-moroz/khostinskiy-rayon.html", "/ded-moroz/khosta.html", "/ded-moroz/matsesta.html", "/ded-moroz/bytkha.html", "/ded-moroz/kudepsta.html", "/ded-moroz/svetlana.html", "/ded-moroz/malyy-akhun.html", "/ded-moroz/adlerskiy-rayon.html", "/newyear-adler.html", "/ded-moroz/kurortnyy-gorodok.html", "/ded-moroz/chkalovskiy.html", "/ded-moroz/golubye-dali.html", "/ded-moroz/blinovo.html", "/ded-moroz/krasnaya-polyana.html", "/ded-moroz/esto-sadok.html", "/ded-moroz/roza-khutor.html", "/ded-moroz-dagomyse.html", "/ded-moroz/loo.html", "/ded-moroz/vardane.html"].includes(location.pathname)&&typeof window.ym==="function"){
     // Match the existing Direct conversion: Formspree accepted a programme and contact.
     try {window.ym(109547647,"reachGoal","naf_program_lead_success");} catch {}
    }
   } catch {
    result.dataset.state="error";result.textContent=transportError;fallback.hidden=false;
   } finally {
    clearTimeout(timeout);
    sending=false;
    if(!submitted){submit.disabled=false;submit.textContent=defaultLabel;}
   }
  });
 }
})();
