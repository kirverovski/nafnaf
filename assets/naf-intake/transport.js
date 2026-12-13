/* A lead is successful only after the server acknowledges durable storage. */
(() => {
  "use strict";
  const forms = "form[data-naf-intake]";
  const consents = 'input[type="checkbox"][name="privacy_acknowledged"], input[type="checkbox"][name="consent"], input[type="checkbox"][name="privacy"]';
  const list = [
    "name","phone","program","program_other","package_name","character","date","time","guests","travel_zone","location","address",
    "estimated_total","travel_fee","comment","service","event_type","place_type","budget","target_area","parking","birthday_child",
    "photo","decor","extra","costumes","show_program","costumes_agree","show_agree","contact","rating","message"
  ];
  const tracking = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","yclid"];
  const issued = new WeakMap(), pending = new WeakSet(), widgets = new WeakMap();
  const fail = "Не удалось подтвердить отправку. Ваши данные остались в форме. Попробуйте ещё раз или позвоните нам.";
  class IntakeError extends Error {
    constructor(code) { super(code); this.code=code; }
  }
  function status(form) {
    let node = form.querySelector("[data-lead-status], #reviewFormStatus, [data-naf-intake-status]");
    if (!node) {
      node = form.ownerDocument.createElement("p");
      node.dataset.nafIntakeStatus = "";
      node.setAttribute("role","status");
      node.setAttribute("aria-live","polite");
      node.style.marginBlock = "10px 0";
      form.append(node);
    }
    return node;
  }
  function build(form) {
    const source = form.ownerDocument.defaultView.location;
    const d = new FormData(form), kind=form.dataset.nafIntake;
    const result = {
      kind, consent:[...form.querySelectorAll(consents)].some(x=>x.checked),
      consent_version:form.dataset.nafConsentVersion || "", source_path:source.pathname,
      website:String(d.get("_gotcha")||"")
    };
    for(const key of list){
      const value=d.get(key);
      if(typeof value==="string"&&value.trim())result[key]=value.trim();
    }
    if (!result.program && result.program_other) result.program=result.program_other;
    const program=form.elements.namedItem("program");
    if (program?.tagName==="SELECT"&&program.value) result.program=program.selectedOptions[0].textContent.trim();
    const time=form.elements.namedItem("time");
    if (time?.tagName==="SELECT"&&time.value&&!time.disabled) result.time=time.selectedOptions[0].textContent.trim();
    if (form.ownerDocument.body.dataset.area) result.target_area=form.ownerDocument.body.dataset.area.slice(0,160);
    for(const key of tracking){
      const v=new URLSearchParams(source.search).get(key);
      if(v)result[key]=v.slice(0,150);
    }
    // Never use a user's full browser URL or client-supplied recipient address.
    if(kind==="callback") result.program="Обратный звонок";
    if(kind==="booking"&&form.matches("[data-holiday-lead]")&&!result.program) result.program="Не могу определиться — нужна помощь";
    return result;
  }
  function getAttempt(form, fields) {
    const fingerprint=JSON.stringify(fields);
    let attempt=issued.get(form);
    if (!attempt||attempt.fingerprint!==fingerprint) {
      attempt={fingerprint,id:crypto.randomUUID()};
      issued.set(form,attempt);
    }
    return attempt;
  }
  let loadCaptcha;
  function captchaApi(){
    if (window.smartCaptcha) return Promise.resolve(window.smartCaptcha);
    const origin="https://smartcaptcha.cloud.yandex.ru/captcha.js?render=onload&onload=__nafSmartCaptchaReady";
    if (!loadCaptcha) loadCaptcha = new Promise((resolve,reject)=>{
      const s=document.createElement("script"); s.src=origin; s.async=true;
      const timer=setTimeout(()=>reject(new IntakeError("captcha_unavailable")),9000);
      window.__nafSmartCaptchaReady=()=>{clearTimeout(timer);if(window.smartCaptcha)resolve(window.smartCaptcha);else reject(new IntakeError("captcha_unavailable"));};
      s.onerror=()=>{clearTimeout(timer);reject(new IntakeError("captcha_unavailable"));};
      document.head.append(s);
    }).catch(e=>{loadCaptcha=undefined;throw e;});
    return loadCaptcha;
  }
  async function freshCaptcha(form,sitekey){
    const api=await captchaApi();
    let w=widgets.get(form);
    if(!w){
      const mount=document.createElement("div"); mount.dataset.nafCaptcha="";
      form.append(mount);
      w={id:undefined,wait:null};
      w.id=api.render(mount,{sitekey,invisible:true,hl:"ru",callback:token=>w.wait?.resolve(token)});
      api.subscribe?.(w.id,"network-error",()=>w.wait?.reject(new IntakeError("captcha_unavailable")));
      api.subscribe?.(w.id,"challenge-hidden",()=>setTimeout(()=>w.wait?.reject(new IntakeError("captcha_cancelled")),300));
      widgets.set(form,w);
    }
    api.reset(w.id);
    return new Promise((resolve,reject)=>{
      const settle=(fn,v)=>{clearTimeout(timer);w.wait=null;fn(v);};
      const timer=setTimeout(()=>settle(reject,new IntakeError("captcha_cancelled")),120000);
      w.wait={resolve:t=>settle(resolve,t),reject:e=>settle(reject,e)};
      try { api.execute(w.id); } catch { w.wait?.reject(new IntakeError("captcha_unavailable")); }
    });
  }
  async function send(config,fields,id,token){
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),19000);
    try {
      const r=await fetch(config.endpoint,{method:"POST",mode:"cors",cache:"no-store",credentials:"omit",redirect:"error",
        headers:{"Content-Type":"application/json","Accept":"application/json"},signal:abort.signal,
        body:JSON.stringify({...fields,submission_id:id,captcha_token:token})});
      const json=await r.json().catch(()=>({}));
      if(r.status !== 202 || json.ok !== true || json.id !== id) throw new IntakeError(json.code||"unconfirmed");
      return json;
    } finally {clearTimeout(timer);}
  }
  function clearStatus(event) {
    const target=event.target;
    const form=target instanceof HTMLFormElement?target:target?.closest?.(forms);
    if(!form?.matches(forms)||pending.has(form))return;
    const out=form.querySelector("[data-lead-status], #reviewFormStatus, [data-naf-intake-status]");
    if(out){out.textContent="";delete out.dataset.state;}
    const link=form.querySelector("[data-lead-fallback]");
    if(link)link.hidden=true;
  }
  for(const name of ["input","change","naf-lead-reset"]) document.addEventListener(name,clearStatus,true);
  document.addEventListener("submit",async e=>{
    const f=e.target;
    if(!(f instanceof HTMLFormElement)||!f.matches(forms))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(pending.has(f)||!f.reportValidity())return;
    const cfg=window.NAF_INTAKE_CONFIG;
    const feedback=status(f); feedback.style.display="block"; feedback.dataset.state="";
    const fields=build(f);
    if(!fields.consent){feedback.textContent="Поставьте галочку согласия, чтобы отправить форму.";return;}
    if(!cfg?.endpoint||!cfg?.sitekey){feedback.textContent=fail;return;}
    pending.add(f);
    const fallback=f.querySelector("[data-lead-fallback]");
    const buttons=[...f.querySelectorAll('button[type="submit"],input[type="submit"]')].filter(el=>!el.disabled);
    buttons.forEach(el=>{el.disabled=true;});
    feedback.textContent="Отправляем…"; if(fallback)fallback.hidden=true;
    try{
      const attempt=getAttempt(f,fields);
      // A retry gets a fresh CAPTCHA but keeps the same id until the form changes.
      const token=await freshCaptcha(f,cfg.sitekey);
      await send(cfg,fields,attempt.id,token);
      if(issued.get(f)===attempt)issued.delete(f);
      document.dispatchEvent(new Event("naf:form-delivered"));
      if(f.matches('[data-naf-program-goal]')&&f.elements.namedItem("program")?.value&&fields.phone&&typeof window.ym==="function"){
        try { window.ym(109547647,"reachGoal","naf_program_lead_success"); } catch {}
      }else if(fields.kind==="booking"&&fields.phone&&
        (fields.source_path==="/animators.html"||/^\/animatory\/[a-z0-9-]+\.html$/.test(fields.source_path))&&typeof window.ym==="function"){
        // Count only Cloud-acknowledged animator bookings, not views, clicks or callbacks.
        try { window.ym(109547647,"reachGoal","naf_animator_lead_success"); } catch {}
      }
      f.reset(); feedback.dataset.state="ok";
      feedback.textContent=fields.kind==="review"?"Спасибо! Ваш отзыв отправлен.":"Заявка отправлена. Мы свяжемся с вами по указанному номеру.";
    }catch(error){
      feedback.dataset.state="error"; if(fallback)fallback.hidden=false;
      feedback.textContent=error.code==="bad_phone"?"Введите российский номер телефона, например +7 900 000-00-00.":
        error.code==="name_required"?"Укажите имя.":
        error.code==="bad_field"?"Пожалуйста, сократите слишком длинное поле и попробуйте ещё раз.":
        error.code==="captcha_cancelled"?"Завершите проверку, чтобы отправить форму.":
        error.code==="captcha"||error.code==="captcha_unavailable"?"Проверка не прошла. Попробуйте ещё раз или позвоните нам.":
        error.code==="rate_limit"?"Слишком много попыток. Попробуйте позже или позвоните нам.":fail;
    }finally{
      buttons.forEach(el=>{el.disabled=false;}); pending.delete(f);
    }
  },true);
})();
