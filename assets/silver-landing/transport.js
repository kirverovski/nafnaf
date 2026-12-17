/* A lead is successful only after the server acknowledges durable storage. */
(() => {
  "use strict";
  const forms = "form[data-naf-intake]";
  const consents = 'input[type="checkbox"][name="privacy_acknowledged"], input[type="checkbox"][name="consent"], input[type="checkbox"][name="privacy"]';
  const newConsentRevision = "2026-12-14-yc-v2";
  const reviewedConsent = new WeakSet();
  function prepareConsent(form) {
    if (reviewedConsent.has(form)) return;
    const checkbox = form.querySelector(consents);
    const label = checkbox?.closest("label") ||
      (checkbox?.id && [...form.querySelectorAll("label[for]")].find(node=>node.htmlFor===checkbox.id)) ||
      checkbox?.parentElement;
    if (!label || label === form || !form.contains(label)) return;
    // Do not carry consent from an older form state into the new policy.
    if (checkbox.checked) checkbox.checked = false;
    reviewedConsent.add(form);
  }
  function prepareConsentUnder(element) {
    if (element.matches?.(forms)) prepareConsent(element);
    element.querySelectorAll?.(forms).forEach(prepareConsent);
  }
  function startConsentPreparation() {
    prepareConsentUnder(document);
    if (typeof MutationObserver === "function" && document.body) {
      new MutationObserver(changes => {
        for (const change of changes) for (const node of change.addedNodes) {
          if (node.nodeType === 1) prepareConsentUnder(node);
        }
      }).observe(document.body,{childList:true,subtree:true});
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",startConsentPreparation,{once:true});
  else startConsentPreparation();

  const list = [
    "name","phone","program","program_other","package_name","character","date","time","guests","travel_zone","location","address",
    "estimated_total","travel_fee","comment","service","event_type","place_type","budget","target_area","parking","birthday_child",
    "photo","decor","extra","costumes","show_program","costumes_agree","show_agree","contact","rating","message"
  ];
  const tracking = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","yclid"];
  const issued = new WeakMap(), pending = new WeakSet();
  // Capture the booking entry point, not the values the guest later chooses.
  const origins = new WeakMap();
  const cleanLabel = (label, max) => Array.from(String(label ?? "").replace(/[\x00-\x1f\x7f]/g," ").replace(/\s+/g," ").trim()).slice(0,max).join("");
  function rememberUnder(target, program, trigger) {
    if (!target) return;
    const snapshot = Object.freeze({
      sourceProgram: cleanLabel(program,160),
      sourceAction: cleanLabel(trigger?.dataset?.sourceAction || trigger?.textContent || trigger?.getAttribute("aria-label"),100)
    });
    if (target.matches(forms)) origins.set(target,snapshot);
    else target.querySelectorAll(forms).forEach(form=>origins.set(form,snapshot));
  }
  const byId = id => id && document.getElementById(id);
  const holidayPrograms = Object.freeze({
    solo:"Экспресс-поздравление", express:"Экспресс-поздравление", duo:"Экспресс-поздравление",
    medium:"Программа «Медиум»", spectacle:"Детский спектакль", matinee:"Новогодний утренник", corporate:"Новогодний корпоратив"
  });
  document.addEventListener("click", event => {
    const b = event.target?.closest?.('button,a,[role="button"],input[type="button"]');
    if (!b || b.disabled) return;
    const d = b.dataset;
    // Explicit attributes for new controls; IDs scope attribution to the form(s) opened.
    const bubble = byId("bubble-lead");
    if (bubble && (d.show !== undefined || d.extrasBooking !== undefined)) {
      // The extras opener triggers the costume control internally. Preserve the real opener.
      if (!(d.costumeBooking !== undefined && bubble.closest("dialog")?.hasAttribute("data-extras-mode"))) {
        rememberUnder(bubble, bubble.dataset.sourceProgram, b);
      }
    } else if (d.sourceForm) {
      rememberUnder(byId(d.sourceForm),d.sourceProgram,b);
    } else if (d.book !== undefined) {
      const option = Array.from(byId("choose")?.options ?? []).find(o=>d.book && o.value===d.book);
      rememberUnder(byId("request-form"),d.sourceProgram || holidayPrograms[d.book] || option?.textContent,b);
    } else if (d.questBook !== undefined) {
      const key = d.quest || document.body.dataset.questPage;
      const program = window.NAF_QUEST_DATA?.[key]?.name || b.closest("article")?.querySelector("h3")?.textContent;
      rememberUnder(byId("quest-book"),program,b);
    } else if (d.plan !== undefined && byId("show-lead-form")) {
      const sheet = byId("show-lead-form");
      const option = Array.from(sheet.querySelector('select[name="program"]')?.options ?? []).find(o=>o.value===d.plan);
      rememberUnder(sheet,option?.textContent?.split(/\s*·\s*/)[0] || document.querySelector("h1")?.textContent,b);
    } else if (d.quickInquiry !== undefined) {
      rememberUnder(byId("qi-dialog"),d.sourceProgram,b);
    } else if (b.id === "costume-request" || d.order !== undefined) {
      const fromGallery = b.id === "costume-request";
      const gallery = fromGallery ? b.closest("dialog") : null;
      const name = gallery?.querySelector("h2")?.textContent ||
        b.closest(".character-card")?.querySelector(".character-copy h3")?.textContent || d.order;
      rememberUnder(byId("order-short"),name,b);
      rememberUnder(byId("order"),name,b);
    } else if (d.discountOffer !== undefined) {
      const sheet = byId("discount-enquiry");
      const option = Array.from(sheet?.querySelector('select[name="program"]')?.options ?? []).find(o=>o.value===d.discountOffer);
      rememberUnder(sheet,option?.textContent,b);
    } else if (d.openDialog || d.footerPanel) {
      rememberUnder(byId(d.openDialog || d.footerPanel),d.sourceProgram,b);
    } else if (b.matches(".openOrder,#orderFromService")) {
      const name = b.closest(".service-card")?.dataset.title || byId("serviceTitle")?.textContent;
      rememberUnder(byId("orderForm"),name,b);
    } else if (b.matches("#openModal,.openModalBtn")) {
      rememberUnder(byId("contactForm"),"",b);
    }
  },true);
  document.addEventListener("naf:holiday-order",event=>{
    if(!byId("order")?.open) rememberUnder(byId("request-form"),"",event.detail?.trigger);
  },true);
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
    const origin = origins.get(form);
    const pageTitle = form.ownerDocument.title.replace(/\s*\|\s*Нафнафики\s*$/i,"");
    const result = {
      kind, consent:[...form.querySelectorAll(consents)].some(x=>x.checked),
      consent_version:reviewedConsent.has(form) ? newConsentRevision : (form.dataset.nafConsentVersion || ""), source_path:source.pathname,
      sourcePage:cleanLabel(pageTitle || form.ownerDocument.querySelector("h1")?.textContent,200),
      sourceProgram:origin?.sourceProgram || cleanLabel(form.dataset.sourceProgram,160) || "Не привязана к программе",
      sourceAction:origin?.sourceAction || "Общая форма",
      website:String(d.get("_gotcha")||"")
    };
    for(const key of list){
      const values = d.getAll(key).filter(value=>typeof value==="string"&&value.trim()).map(value=>value.trim());
      if(values.length)result[key]=[...new Set(values)].join(", ");
    }
    if(form.matches("[data-naf-silver-lead]")){
      result.program=cleanLabel(form.dataset.sourceProgram,160);
      result.target_area=cleanLabel(d.get("travel_zone") || form.dataset.sourceArea,160);
      const format=document.querySelector('[data-show-package]')?.selectedOptions[0];
      if(format)result.package_name=cleanLabel(format.dataset.label,100);
      const character=cleanLabel(d.get("host_character"),120);
      if(character)result.character=character;
      const snapshot=d.get("extras_quote_snapshot");
      if(snapshot){
        const quote=JSON.parse(snapshot);
        if(quote.showVariant)result.package_name=cleanLabel(quote.showVariant,100);
        const items=quote.items.map(item => cleanLabel(item.name,60)+(item.unit?" × "+(item.quantity===null?"уточнить":item.quantity+" "+item.unit):""));
        const extra=[quote.guestSurcharge?"Доплата за гостей сверх 20: "+quote.guestsOverLimit+" × 350 ₽ = "+quote.guestSurcharge+" ₽":"",items.length?items.join("; "):"Без дополнений",quote.discountText,quote.savingsText,quote.note].filter(Boolean).join("; ");
        result.extra=cleanLabel(extra,700);
        const total=cleanLabel(quote.totalText,150).replace(/^(?:Предварительно|Итого)(?:\s+со скидкой)?\s*:?\s*/i,"");
        if(total.length<=40)result.estimated_total=total;
        else result.extra=cleanLabel(total+"; "+result.extra,700);
      }
    }
    if (!result.program && result.program_other) result.program=result.program_other;
    const program=form.elements.namedItem("program");
    if (program?.tagName==="SELECT"&&program.value) result.program=program.selectedOptions[0].textContent.trim();
    const time=form.elements.namedItem("time");
    if (time?.tagName==="SELECT"&&time.value&&!time.disabled) result.time=time.selectedOptions[0].textContent.trim();
    if (!result.target_area && form.ownerDocument.body.dataset.area) result.target_area=form.ownerDocument.body.dataset.area.slice(0,160);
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
  async function send(config,fields,id){
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),19000);
    try {
      const r=await fetch(config.endpoint,{method:"POST",mode:"cors",cache:"no-store",credentials:"omit",redirect:"error",
        headers:{"Content-Type":"application/json","Accept":"application/json"},signal:abort.signal,
        body:JSON.stringify({...fields,submission_id:id,validation_mode:"background_v1"})});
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
    let fields;
    try{ fields=build(f); }
    catch {
      feedback.dataset.state="error";
      feedback.textContent=fail;
      return;
    }
    if(!fields.consent){feedback.textContent="Поставьте галочку согласия, чтобы отправить форму.";return;}
    if(!cfg?.endpoint){feedback.textContent=fail;return;}
    pending.add(f);
    const fallback=f.querySelector("[data-lead-fallback]");
    const buttons=[...f.querySelectorAll('button[type="submit"],input[type="submit"]')].filter(el=>!el.disabled);
    buttons.forEach(el=>{el.disabled=true;});
    feedback.textContent="Отправляем…"; if(fallback)fallback.hidden=true;
    try{
      const attempt=getAttempt(f,fields);
      // Keep the same id on retry so the server cannot save the same lead twice.
      await send(cfg,fields,attempt.id);
      if(issued.get(f)===attempt)issued.delete(f);
      document.dispatchEvent(new Event("naf:form-delivered"));
      // A server-accepted New Year booking also qualifies when the guest wants help choosing.
      if(fields.kind==="booking"&&f.matches("[data-holiday-lead][data-naf-program-goal]")&&fields.name&&fields.phone&&typeof window.ym==="function"){
        try { window.ym(109547647,"reachGoal","naf_program_lead_success"); } catch {}
      }else if(fields.kind==="booking"&&fields.phone&&
        (fields.source_path==="/animators.html"||/^\/animatory\/[a-z0-9-]+\.html$/.test(fields.source_path))&&typeof window.ym==="function"){
        // Count only Cloud-acknowledged animator bookings, not views, clicks or callbacks.
        try { window.ym(109547647,"reachGoal","naf_animator_lead_success"); } catch {}
      }
      if(fields.kind==="booking"&&fields.name&&fields.phone&&f.matches("[data-naf-silver-lead]")&&typeof window.ym==="function"){
        try { window.ym(109547647,"reachGoal","naf_show_lead_success"); } catch {}
      }
      if(fields.kind==="callback"&&fields.phone&&
        f.matches('#footer-callback-form[data-naf-intake="callback"],#naf-callback-form[data-holiday-lead="callback"][data-naf-intake="callback"]')&&typeof window.ym==="function"){
        try { window.ym(109547647,"reachGoal","naf_callback_lead_success"); } catch {}
      }
      f.reset(); feedback.dataset.state="ok";
      feedback.textContent=fields.kind==="review"?"Спасибо! Ваш отзыв отправлен.":"Заявка отправлена. Мы свяжемся с вами по указанному номеру.";
    }catch(error){
      feedback.dataset.state="error"; if(fallback)fallback.hidden=false;
      feedback.textContent=error.code==="bad_phone"?"Введите российский номер телефона, например +7 900 000-00-00.":
        error.code==="name_required"?"Укажите имя.":
        error.code==="bad_field"?"Пожалуйста, сократите слишком длинное поле и попробуйте ещё раз.":
        error.code==="rate_limit"?"Слишком много попыток. Попробуйте позже или позвоните нам.":fail;
    }finally{
      buttons.forEach(el=>{el.disabled=false;}); pending.delete(f);
    }
  },true);
})();
