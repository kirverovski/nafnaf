"use strict";
(() => {
  const {items,packs,areas}=PARTY_CATALOG;
  const services=new Map([...items,...packs].map(item=>[item.id,item]));
  const areaBySlug=new Map(areas.map(a=>[a.slug,a]));
  const groupNames={center:"Центральный район",khosta:"Хостинский район",adler:"Адлерский район",laz:"Лазаревский район"};
  const $=id=>document.getElementById(id);
  const el=(tag,cls,value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!=null)node.textContent=value;return node;};
  const rub=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
  const labelAge=n=>n+(n===1?" год":n>=2&&n<=4?" года":" лет");
  const opts={age:"", area:"", kind:"anim", showAll:false, demoTravel:true};
  let viewCount=6, chosen=new Map(), units=new Map(), exampleUndo=null;
  const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for(let n=1;n<=17;n++){const opt=el("option",null,labelAge(n));opt.value=n;$("age").append(opt);}
  for(const [id,name] of Object.entries(groupNames)){
    const group=el("optgroup");group.label=name;
    for(const a of areas.filter(a=>a.group===id)){const opt=el("option",null,a.name);opt.value=a.slug;group.append(opt);}
    $("area").append(group);
  }
  function ageFits(item){const n=Number(opts.age);return !n || ((item.minAge??0)<=n && (item.maxAge==null || n<=item.maxAge));}
  function selectedPack(){return [...chosen.values()].find(c=>c.kind==="pack");}
  function displayPrice(row){return row.price==null?"По запросу":(row.start?"от ":"")+rub(row.price);}
  function current(item){
    const count=units.get(item.id)??1;
    return {...item, units:item.duo ? count:null, price:item.duo&&count===2 ? item.duo:item.price};
  }
  function itemButton(item){
    const active=chosen.has(item.id);
    const action=el("button","item-toggle",active?"Добавлено":"Добавить");
    action.type="button";action.dataset.pick=item.id;
    action.setAttribute("aria-label",(active?"Убрать: ":"Добавить: ")+item.name);
    action.setAttribute("aria-pressed",active?"true":"false");
    if (item.kind==="anim" && selectedPack() && !active) action.disabled=true;
    return action;
  }
  function renderCatalog(focus){
    const pool=items.filter(item=>item.kind===opts.kind);
    const filtered=opts.showAll?pool:pool.filter(ageFits);
    const unavailable=pool.length-pool.filter(ageFits).length;
    const displayed=filtered.slice(0,viewCount);
    $("filter-note").textContent=opts.age && opts.kind!=="extras" ? "Возраст: "+labelAge(Number(opts.age))+". Подбор по указанным возрастным ограничениям." : "";
    $("age-toggle").hidden=!opts.age||!unavailable;
    $("package-blocked").hidden=!(opts.kind==="anim" && selectedPack());
    $("cards").replaceChildren();
    if(!displayed.length)$("cards").append(el("p","catalog-empty","Для этого возраста в разделе нет подходящих программ. Посмотрите другие категории."));
    for(const item of displayed){
      const row=current(item);
      const card=el("article","service-card"+(chosen.has(item.id)?" is-selected":""));
      const art=el("div","card-art");
      if(item.image){const img=el("img",item.original?"original":"");img.src=item.image;img.alt="";img.loading="lazy";img.decoding="async";art.append(img);}
      else{const icon=el("span","symbol",item.kind==="extras"?"✷":"✦");icon.setAttribute("aria-hidden","true");art.append(icon);}
      if(item.age){art.append(el("span","card-tag",item.age));}
      const content=el("div","card-body");
      content.append(el("h3",null,item.name));
      const detail=[item.duration,item.detail].filter(Boolean).join(" · ");
      if(detail)content.append(el("small",null,detail));
      content.append(el("span","card-price",displayPrice(row)));
      if(item.duo){
        const select=el("select","small-select");select.dataset.units=item.id;select.setAttribute("aria-label","Количество артистов: "+item.name);
        for(const [value,name] of [[1,"1 артист"],[2,"2 артиста"]]){const opt=el("option",null,name);opt.value=value;opt.selected=row.units===value;select.append(opt);}
        select.disabled=Boolean(selectedPack());
        content.append(select);
      }
      content.append(itemButton(item)); card.append(art,content);$("cards").append(card);
    }
    $("show-more").hidden=filtered.length<=displayed.length;
    $("show-more").textContent="Ещё "+Math.min(6,filtered.length-displayed.length)+" из "+(filtered.length-displayed.length);
    if(focus?.button)$("cards").querySelector('[data-pick="'+focus.button+'"]')?.focus({preventScroll:true});
    if(focus?.units)$("cards").querySelector('[data-units="'+focus.units+'"]')?.focus({preventScroll:true});
  }
  function renderPackages(focus){
    $("package-grid").replaceChildren();
    for(const item of packs){
      const card=el("article","pack");
      const price=el("div","pack-rate");
      price.append(el("s",null,rub(item.old)),el("strong",null,rub(item.price)),el("span","package-saving","Выгода "+rub(item.old-item.price)));
      card.append(el("h3",null,item.name),el("p",null,item.detail),price,itemButton(item));
      $("package-grid").append(card);
    }
    if(focus)$("package-grid").querySelector('[data-pick="'+focus+'"]')?.focus({preventScroll:true});
  }
  function getQuote(){
    const area=areaBySlug.get(opts.area);
    const fee=(area && opts.demoTravel)?area.exampleFee:null;
    return {area,fee,calc:PartyPricing.quote([...chosen.values()],fee)};
  }
  function renderQuote(focusRemove){
    const {area,fee,calc}=getQuote(), has=chosen.size!==0;
    $("line-items").replaceChildren();
    for(const row of chosen.values()){
      const li=el("li");const text=el("span",null,row.kind==="pack"?"Пакет «"+row.name+"»":row.name);
      text.append(el("small",null,[row.units?(row.units===2?"2 артиста":"1 артист"):"",displayPrice(row)].filter(Boolean).join(" · ")));
      const del=el("button","remove","×");del.type="button";del.dataset.remove=row.id;del.setAttribute("aria-label","Убрать из расчёта: "+row.name);
      li.append(text,del);$("line-items").append(li);
    }
    if(focusRemove)$("line-items").querySelector("button")?.focus({preventScroll:true});
    $("estimate-context").textContent=[opts.age?labelAge(Number(opts.age)):"",area?.name??""].filter(Boolean).join(" · ") || "Возраст и район пока не указаны.";
    $("empty").hidden=has;$("breakdown").hidden=!has;$("estimate-total").hidden=!has;
    $("mobile-summary").hidden=!has;$("copy").disabled=!has;$("reset").disabled=!has&&!opts.age&&!opts.area&&!$("address").value.trim();
    const prefix=calc.from||calc.unpriced||calc.pendingTravel?"от ":"";
    $("base").textContent=calc.knownCount?(calc.from?"от ":"")+rub(calc.baseline):"Уточняется";
    $("savings-label").textContent=calc.isPackage?"Выгода по пакету":calc.percent?"Выгода · "+calc.percent+"%":"Выгода";
    $("savings").textContent=calc.saving?"−"+rub(calc.saving):"—";
    $("travel").textContent=fee===null?"Уточняется":rub(fee)+" · пример";
    const total=calc.knownCount?prefix+rub(calc.total):"Уточняется";
    $("total").value=total;$("mobile-total").textContent=total;
    const notes=[];
    if(has && calc.unpriced)notes.push("Позиции «по запросу» не включены в сумму.");
    if(has && calc.pendingTravel)notes.push(area?"Выезд не включён, его нужно уточнить по адресу.":"Выберите район, чтобы увидеть пример стоимости выезда.");
    if(has && calc.isPackage)notes.push("Пакетная выгода не складывается со скидкой конструктора.");
    if(chosen.has("pack-super")&&(chosen.has("bubbles")||chosen.has("cryo")))notes.push("В «Супер» уже входит одно шоу. Проверьте, нужно ли второе.");
    if(chosen.has("pack-mega")&&chosen.has("paper"))notes.push("В «Мега Пати» уже входит бумажное шоу. Проверьте, нужно ли второе.");
    if([...chosen.values()].some(row=>!ageFits(row)))notes.push("Некоторые выбранные программы рассчитаны на другой возраст.");
    $("quote-status").textContent=notes.join(" ");
    $("weight").hidden=!has||calc.isPackage;
    $("next-tier").textContent=calc.programCount>=4?"Достигнута максимальная примерная скидка на программы: 15%.":calc.programCount===0?"Выберите программы с ценой, чтобы рассчитать скидку.":'Добавьте ещё одну программу с ценой: примерная скидка станет '+PartyPricing.scale[calc.programCount+1]+'%.';
    document.querySelectorAll(".tiers li").forEach(step=>{
      if(+step.dataset.step===Math.min(calc.programCount,4))step.setAttribute("aria-current","step");
      else step.removeAttribute("aria-current");
    });
  }
  function hideCopy(){ $("copy-fallback").hidden=true;$("copy-note").textContent=""; }
  function pick(id,isPackage){
    const item=services.get(id);if(!item)return;
    hideCopy();
    if(chosen.has(id))chosen.delete(id);
    else{
      if(isPackage){for(const [k,row] of chosen)if(row.kind==="pack"||row.kind==="anim")chosen.delete(k);}
      if(item.kind==="anim"&&selectedPack())return;
      chosen.set(id,current(item));
    }
    renderCatalog(isPackage?null:{button:id});renderPackages(isPackage?id:null);renderQuote(false);
  }
  $("categories").addEventListener("click",event=>{
    const button=event.target.closest("[data-kind]");if(!button)return;
    opts.kind=button.dataset.kind;viewCount=6;
    for(const b of $("categories").querySelectorAll("button"))b.setAttribute("aria-pressed",b===button?"true":"false");
    renderCatalog();
  });
  $("cards").addEventListener("click",event=>{const b=event.target.closest("[data-pick]");if(b)pick(b.dataset.pick,false);});
  $("cards").addEventListener("change",event=>{
    const id=event.target.dataset.units;if(!services.has(id))return;
    units.set(id,Number(event.target.value));
    if(chosen.has(id))chosen.set(id,current(services.get(id)));
    hideCopy();renderCatalog({units:id});renderQuote(false);
  });
  $("package-grid").addEventListener("click",event=>{const b=event.target.closest("[data-pick]");if(b)pick(b.dataset.pick,true);});
  $("line-items").addEventListener("click",event=>{
    const b=event.target.closest("[data-remove]");if(!b)return;
    chosen.delete(b.dataset.remove);hideCopy();renderCatalog();renderPackages();renderQuote(true);
  });
  $("show-more").addEventListener("click",()=>{const old=viewCount;viewCount+=6;renderCatalog();$("cards").querySelectorAll(".item-toggle")[old]?.focus({preventScroll:true});});
  $("all-ages").addEventListener("change",event=>{opts.showAll=event.target.checked;viewCount=6;renderCatalog();});
  $("age").addEventListener("change",event=>{
    opts.age=event.target.value;opts.showAll=false;$("all-ages").checked=false;viewCount=6;hideCopy();renderCatalog();renderQuote(false);
  });
  $("area").addEventListener("change",event=>{opts.area=event.target.value;hideCopy();renderQuote(false);});
  $("address").addEventListener("input",()=>{hideCopy();$("reset").disabled=!chosen.size&&!opts.age&&!opts.area&&!$("address").value.trim();});
  $("travel-example").addEventListener("change",event=>{opts.demoTravel=event.target.checked;hideCopy();renderQuote(false);});
  function sync(){
    $("age").value=opts.age;$("area").value=opts.area;$("all-ages").checked=opts.showAll;$("travel-example").checked=opts.demoTravel;
    for(const b of $("categories").querySelectorAll("button"))b.setAttribute("aria-pressed",b.dataset.kind===opts.kind?"true":"false");
    hideCopy();renderCatalog();renderPackages();renderQuote(false);
  }
  $("reset").addEventListener("click",()=>{
    chosen.clear();units.clear();opts.age="";opts.area="";opts.showAll=false;opts.kind="anim";opts.demoTravel=true;
    $("address").value="";viewCount=6;exampleUndo=null;$("load-example").textContent="Показать пример";sync();
    $("details").scrollIntoView({behavior:reduced()?"instant":"smooth"});
  });
  $("load-example").addEventListener("click",()=>{
    if(exampleUndo){
      Object.assign(opts,exampleUndo.opts);chosen=exampleUndo.chosen;units=exampleUndo.units;$("address").value=exampleUndo.address;viewCount=exampleUndo.viewCount;
      exampleUndo=null;$("load-example").textContent="Показать пример";
    } else{
      exampleUndo={opts:{...opts},chosen:new Map(chosen),units:new Map(units),address:$("address").value,viewCount};
      chosen.clear();units.clear();$("address").value="";Object.assign(opts,{age:"7",area:"adler",kind:"show",showAll:false,demoTravel:true});viewCount=6;
      for(const id of ["anim-sonic","bubbles","magic"])chosen.set(id,current(services.get(id)));
      $("load-example").textContent="Вернуть мой набор";
    }
    sync();$("estimate").scrollIntoView({behavior:reduced()?"instant":"smooth"});
  });
  $("copy").addEventListener("click",async()=>{
    if(!chosen.size)return;
    const {area,fee,calc}=getQuote();
    const lines=["Праздник «Нафнафики» — предварительный расчёт"];
    if(opts.age)lines.push("Возраст: "+labelAge(Number(opts.age)));
    if(area)lines.push("Район: "+area.name);
    if($("address").value.trim())lines.push("Площадка: "+$("address").value.trim());
    lines.push(...[...chosen.values()].map(row=>"• "+row.name+(row.units?" ("+row.units+" артист.)":"")+" — "+displayPrice(row)));
    lines.push("По отдельности: "+$("base").textContent,
      (calc.isPackage?"Выгода по пакету":("Примерная скидка "+calc.percent+"%"))+": "+rub(calc.saving),
      "Выезд: "+(fee===null?"уточняется":rub(fee)+" (пример)"),
      "Известная часть: "+$("total").value,
      "Не является окончательной стоимостью. Доступность, окончательную цену и выезд нужно подтвердить."
    );
    const value=lines.join("\n");
    try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(value);$("copy-note").textContent="Расчёт скопирован. Ничего не отправлено.";}
    catch{$("copy-fallback").value=value;$("copy-fallback").hidden=false;$("copy-fallback").focus();$("copy-fallback").select();$("copy-note").textContent="Расчёт выделен. Скопируйте его вручную.";}
  });
  sync();
})();
