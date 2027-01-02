/* Local-only shortlist. No personal data, tracking, cookies, or HTTP calls. */
(()=>{
'use strict';
const catalog=window.NafProgramCatalog;if(!catalog)return;
const valid=id=>Object.hasOwn(catalog.programs,id), favoritesKey='naf.favorites.v1', draftKey='naf.selection-draft.v1';
const isDemo=document.body.hasAttribute('data-fav-demo'), els=new Map();
const canSend=()=>!isDemo&&window.NAF_SELECTION_TRANSPORT_VERSION===1&&!!window.NAF_INTAKE_CONFIG&&!!document.querySelector('script[src*="naf-intake/transport.js"],script[src*="silver-landing/transport.js"],script[src*="bubble-landing/hub-transport.js"]');
const heart=window.NafHeartMotion.icon;window.NafHeartMotion.install();const estimateAPI=window.NafFavoriteEstimate;
const compact=v=>String(v||'').replace(/\s+/gu,' ').trim();
const safeText=(v,n)=>compact(v).slice(0,n);
const el=(tag,cls='',txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
const button=(label,cls,act)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',act);return b};
let mem=new Map();
function read(k){
 try{const raw=(k===draftKey?sessionStorage:localStorage).getItem(k);const arr=JSON.parse(raw||'[]');if(!Array.isArray(arr))return new Map();
 return new Map(arr.filter(x=>x&&valid(x.id)).map(x=>[x.id,{id:x.id,price:safeText(x.price,125),area:safeText(x.area,120),district:safeText(x.district,64),includesTravel:typeof x.includesTravel==='boolean'?x.includesTravel:undefined,qty:Number.isFinite(x.qty)?x.qty:undefined}]))}
 catch{return mem.get(k)||new Map()}
}
function save(k,m){mem.set(k,new Map(m));try{(k===draftKey?sessionStorage:localStorage).setItem(k,JSON.stringify([...m.values()]));return true}catch{return false}}
let fav=read(favoritesKey),draft=read(draftKey);
const title=id=>catalog.programs[id].title;
function priceOf(node){let p=node?.cloneNode(true);if(!p)return '';p.querySelectorAll('[hidden]').forEach(x=>x.remove());return safeText(p.textContent.replace(/\s*↗\s*$/u,''),125)}
function districtFromPath(path=location.pathname){
 const m=path.match(/^\/(?:shou|quests|masters|uslugi|decor|semka|adults)\/[^/.]+\/([^/.]+)\.html$/)||path.match(/^\/(?:animatory|ded-moroz)\/([^/.]+)\.html$/);
 if(m&&catalog.areas?.[m[1]])return m[1];
 if(path==='/ded-moroz-dagomyse.html')return 'dagomys';
 if(path==='/newyear-adler.html')return 'adler';
 return ''
}
function ctx(card,id,price,area,options={}){
 const district=options.district||card.dataset.favDistrict||districtFromPath()||Object.keys(catalog.areas||{}).find(k=>catalog.areas[k]===card.dataset.favArea)||'';
 const label=area||card.dataset.favArea||catalog.areas?.[district]||'';
 const includesTravel=options.includesTravel??/уже с уч[её]том выезда|с выездом|с уч[её]том выезда/i.test(price||'');
 return {id,price:safeText(price,125),area:safeText(label,120),district,includesTravel,qty:catalog.programs[id]?.rate?.min||1}
}
function mark(photo,item){
 if(!photo||!valid(item.id)||photo.querySelector(':scope > [data-fav-toggle]'))return;
 const b=button('', 'naf-heart',e=>{e.preventDefault();e.stopPropagation();toggle(item,b)});
 b.dataset.favToggle=item.id;b.innerHTML=heart;photo.classList.add('naf-fav-art');photo.append(b);els.set(b,item)
}
function scan(){
 // Private service homepage: heart is a sibling, never an interactive child of an anchor.
 if(catalog.previewPaths){
  for(const a of document.querySelectorAll('a[data-service-page].service')){
   const id=catalog.previewPaths[a.dataset.servicePage];if(!valid(id))continue;
   const box=el('div','naf-fav-service-wrap');a.before(box);box.append(a);mark(box,ctx(a,id,priceOf(a.querySelector('.tile-copy p'))))
  }
  const route=location.pathname.match(/^\/(quests|masters|uslugi|decor|semka|adults)\/([^/.]+)(?:\/([^/.]+))?\.html$/);
  if(route){const id=catalog.previewPaths['/'+route[1]+'/'+route[2]+'.html'];const art=document.querySelector('.service-hero .sh-art');if(valid(id)&&art){const price=[priceOf(document.querySelector('.sh-price-value')),priceOf(document.querySelector('.sh-price-included'))].filter(Boolean).join(' · ');mark(art,ctx(art,id,price,catalog.areas?.[route[3]]||'',{district:route[3]||''}))}}
 }
 for(const c of document.querySelectorAll('article.quest-card,.character-card,article.program')){
  const imgNode=c.querySelector('.quest-card-img img,.character-art img,.act-scene img,.program-photo img,.program img');
  if(!imgNode)continue;let img;try{img=new URL(imgNode.getAttribute('src'),document.baseURI).pathname}catch{continue}
  const pg=location.pathname.split('/').pop().replace(/\.html$/,'');
  const ny=c.matches('article.program')&&c.querySelector('.program-photo')&&valid('newyear:'+c.id)?'newyear:'+c.id:null;
  let id=c.dataset.favId||ny||catalog.aliases[pg+'#'+c.id]||(c.matches('.character-card')&&catalog.aliases['animators#'+c.id])||catalog.images[img];
  if(!valid(id))continue;
  const price=priceOf(c.querySelector('.quest-card-meta strong,.catalog-card-price,.prog-copy strong,.program-prices'))||c.dataset.price;
  const isRegion=!!districtFromPath(),travelCaption=c.querySelector('.card-rate-travel')?.textContent||'';
  const includesTravel=ny?isRegion:c.matches('.character-card')?isRegion&&/с уч[её]том выезда/i.test(travelCaption):isRegion&&id.startsWith('show:');
  mark(c.querySelector('.quest-card-img,.character-art,.act-scene,.program-photo')||(c.matches('article.program')?imgNode.parentElement:null),ctx(c,id,price,c.dataset.favArea,{includesTravel:c.dataset.favIncludes==='false'?false:c.dataset.favArea?true:includesTravel}))
 }
 for(const c of document.querySelectorAll('article.pack[aria-labelledby]')){
  const id='package:'+c.getAttribute('aria-labelledby').replace(/^pack-/,'');
  const top=c.querySelector('.pack-top');if(valid(id)&&top){top.classList.add('naf-fav-inline');mark(top,ctx(c,id,priceOf(c.querySelector('.pack-amounts .sum'))))}
 }
 for(const c of document.querySelectorAll('.related .show-option')){
  const a=c.querySelector('a[href]');if(!a)continue;const path=new URL(a.href,document.baseURI).pathname;const m=path.match(/^\/shou\/([^/.]+)(?:\/([^/.]+))?\.html$/);
  if(!m)continue;const id='show:'+m[1],district=m[2]||'',price=priceOf(a.querySelector('span'));
  mark(c,ctx(c,id,price,catalog.areas?.[district]||'',{district,includesTravel:!!district&&/с выездом/i.test(price)}))
 }
 const model=document.body.dataset.showTheme||location.pathname.match(/^\/shou\/([^/.]+)(?:\/[^/.]+)?\.html$/)?.[1];
 if(model){const hero=document.querySelector('.hero .nf-show-art,.hero .nf-bubble-hero-art,.match-hero .match-photo');if(hero){const price=priceOf(document.querySelector('.hero > div > strong,.hero .price-section > strong,.match-hero .price,.match-hero .hero-actions strong'));mark(hero,ctx(hero,'show:'+model,price,undefined,{includesTravel:!!districtFromPath()&&!!price}))}}
 // Add-on-only positions, including photographer and mobile shoot, stay separate from the existing + calculator.
 if(catalog.extraNames)for(const option of document.querySelectorAll('#bubble-extras .ex-option')){
  const source=option.querySelector('button[data-low]'),name=source?.querySelector('b')?.textContent.trim(),id=catalog.extraNames[name];
  if(!source||!valid(id))continue;option.classList.add('naf-fav-extra-row');
  mark(option,ctx(option,id,priceOf(source.querySelector('em')),undefined,{includesTravel:false}))
 }
}
let dialog,heading,mid,foot,mode,focusReturn,form,formWrap,orderItems,extra,status;const live=el('div','naf-fav-sr');live.setAttribute('role','status');live.setAttribute('aria-live','polite');document.body.append(live);let timer;
function say(t){clearTimeout(timer);live.textContent='';timer=setTimeout(()=>live.textContent=t,20)}
function refresh(){
 for(const [b,item] of els){const active=fav.has(item.id);b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',(active?'Убрать из избранного: ':'Добавить в избранное: ')+title(item.id));b.title=b.getAttribute('aria-label')}
 document.querySelectorAll('[data-fav-count]').forEach(n=>n.textContent=fav.size);
 document.querySelectorAll('[data-fav-open]').forEach(b=>{b.setAttribute('aria-label','Избранное, программ: '+fav.size);b.classList.toggle('naf-fav-filled',fav.size>0)});
 if(dialog?.open&&mode==='fav')showFav()
}
function toggle(item,origin){const select=document.querySelector('#catalog-area');if(origin?.closest('.naf-fav-service-wrap')&&select?.value){item={...item,district:select.value,area:select.selectedOptions[0].textContent,price:item.price+' (цена в каталоге)',includesTravel:false}}fav=read(favoritesKey);const active=fav.has(item.id);if(active)fav.delete(item.id);else fav.set(item.id,item);const ok=save(favoritesKey,fav);refresh();if(!active&&origin)window.NafHeartMotion.fly(origin);say((active?'Удалено: ':'Добавлено: ')+title(item.id)+(ok?'':'. Хранение недоступно: выбор действует на этой странице.'))}
function row(item,remove,changeQuantity){
 const d=el('div','naf-frow'),text=el('div'),b=el('b','',title(item.id));text.append(b);
 if(item.price||item.area)text.append(el('small','',[item.area,item.price].filter(Boolean).join(' · ')));
 const rate=catalog.programs[item.id]?.rate,unit={hour:'часов',piece:'шаров',meter:'метров'}[rate?.unit];
 if(unit&&changeQuantity){
  const label=el('label','naf-fqty');label.append(el('span','',rate.min>1?'Количество '+unit+' (от '+rate.min+')':'Количество '+unit));
  const input=el('input');input.type='number';input.inputMode='numeric';input.step='1';input.min=String(rate.min||1);input.max='9999';input.value=String(item.qty||rate.min||1);
  input.setAttribute('aria-label','Количество '+unit+': '+title(item.id));input.addEventListener('change',()=>{const qty=Math.min(9999,Math.max(rate.min||1,Math.floor(Number(input.value)||rate.min||1)));input.value=String(qty);changeQuantity({...item,qty})});label.append(input);text.append(label)
 }
 const x=button('×','naf-remove',remove);x.setAttribute('aria-label','Убрать: '+title(item.id));d.append(text,x);return d
}
function quoteBlock(values){
 const q=estimateAPI.estimate([...values],catalog),box=el('section','naf-fquote');box.setAttribute('aria-label','Предварительный расчёт');box.append(el('h3','','Предварительная стоимость'));
 const f=estimateAPI.rangeText,cost=(label,value,cls='',strike=false)=>{const line=el('div','naf-fquote-line '+cls),k=el('span','',label),v=el(strike?'s':'strong','',value);line.append(k,v);box.append(line)};
 const known=q.regular,net=q.joint?.net,save=q.joint?.saving;
 const exact=!!known&&known.lo===known.hi&&!!net&&net.lo===net.hi&&!!save&&save.lo===save.hi&&save.lo>0&&q.joint.primary&&known.lo-net.lo===save.lo;
 cost(q.pending.length?'Известная стоимость услуг':'По отдельности · услуги',known?f(known):'По запросу','naf-fquote-base',exact);
 if(q.cardSubtotal&&(q.pending.length||q.travelSum>0)){
  cost('Известные цены с карточек',f(q.cardSubtotal)+(q.cardPending?' + по запросу':''));
 }
 if(q.travelSum>0)cost('Выезды в указанных ценах',estimateAPI.format(q.travelSum));
 if(q.pending.length){const names=q.pending.map(r=>r.name).join(', ');box.append(el('p','naf-fquote-warning','Нужно уточнить: '+names+'.'))}
 cost('При заказе вместе · услуги',net?f(net):'Уточним','naf-fquote-net');
 if(save&&save.lo>0&&q.joint.primary){
  const pct=q.joint.pctMin===q.joint.pctMax?q.joint.pctMin+'%':q.joint.pctMin+'–'+q.joint.pctMax+'%';
  cost('Экономия на услугах · '+pct,f(save),'naf-fquote-saving');
  box.append(el('p','naf-fquote-note','Основная услуга: '+q.joint.primary.name+'. Скидка определяется суммой дополнений.'));
 }else if(save&&save.lo===0&&q.joint.primary){cost('Экономия на услугах',save.hi===0?estimateAPI.format(0):'Уточним')}
 else if(values.length>1)cost('Скидка / экономия','По согласованию');
 if(q.mainFee&&net){const fee=q.mainFee;const t={lo:net.lo+fee.amount,hi:net.hi===null||fee.min?null:net.hi+fee.amount};
  cost('Выезд основной команды', (fee.min?'от ':'')+estimateAPI.format(fee.amount));
  cost('С основным выездом',f(t),'naf-fquote-net')
 }
 box.append(el('p','naf-fquote-note',q.reason+' '+(q.mainFee?'Выезд дополнительных специалистов и доставка — отдельно.':'Выезд, доставка и дополнительные расходы не включены, если не указано иначе.')+' Итог подтвердит менеджер.'));
 for(const caveat of [...new Set(q.rows.map(r=>r.meta.caveat).filter(Boolean))])box.append(el('p','naf-fquote-note',caveat));
 return {box,q}
}
function shell(){if(dialog)return;
 dialog=el('dialog','naf-fdlg');dialog.id='naf-fav-dialog';dialog.setAttribute('aria-labelledby','naf-fav-heading');const sect=el('section','naf-fpanel'),top=el('header','naf-fhead');heading=el('h2');heading.id='naf-fav-heading';heading.tabIndex=-1;
 const x=button('×','naf-fclose',()=>dialog.close());x.setAttribute('aria-label','Закрыть');top.append(heading,x);mid=el('div','naf-fbody');foot=el('footer','naf-ffoot');sect.append(top,mid,foot);dialog.append(sect);document.body.append(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{document.documentElement.classList.remove('naf-fav-open');focusReturn?.focus({preventScroll:true})})
}
function open(m,trigger){shell();mode=m;const other=trigger?.closest('dialog');if(other?.open&&other!==dialog){other.close();trigger=document.querySelector('button[data-preview-menu],button#open-menu,button[data-menu],button.menu-button,button.menu-toggle,[data-nf-menu-toggle]')||trigger}
 if(!dialog.open){focusReturn=trigger||document.activeElement;dialog.showModal();document.documentElement.classList.add('naf-fav-open')}
 if(m==='fav')showFav();else showOrder();mid.scrollTop=0;heading.focus({preventScroll:true})
}
function showFav(){
 heading.textContent='Избранное';mid.replaceChildren();foot.replaceChildren();
 if(!fav.size){mid.append(el('p','naf-fempty','Нажмите сердечко на фото программы, чтобы сохранить её здесь.'));foot.append(button('Вернуться к программам','naf-fprimary',()=>dialog.close()))}
 else{
 mid.append(el('p','naf-fintro','Сохранено программ: '+fav.size+'. Выберите всё для одной заявки или уберите лишнее.'));
 for(const item of fav.values())mid.append(row(item,()=>{toggle(item);heading.focus({preventScroll:true})},it=>{fav.set(it.id,it);save(favoritesKey,fav);showFav()}));
 mid.append(quoteBlock([...fav.values()]).box);
 mid.append(button('Очистить избранное','naf-ftext',()=>{fav=new Map();save(favoritesKey,fav);refresh();heading.focus();say('Избранное очищено')}));
 if(draft.size)mid.append(el('p','naf-fquote-note','Перенос обновит список программ в черновике. Заполненные поля формы сохранятся.'));
 foot.append(button('Перенести всё в заявку','naf-fprimary',()=>{draft=new Map(fav);save(draftKey,draft);open('draft')}));
 }
 if(draft.size)foot.append(button('Открыть черновик ('+draft.size+')','naf-ftext',()=>open('draft')))
}
function makeForm(){if(form)return;
 formWrap=el('div');orderItems=el('div');form=el('form','naf-finputs');form.method='post';form.action='/naf-intake-unavailable';form.setAttribute('autocomplete','off');
 if(canSend()){form.dataset.nafIntake='booking';form.dataset.nafConsentVersion='2026-12-14-yc-v2';form.dataset.sourceProgram='Подборка из избранного'}
 form.innerHTML='<input type="hidden" name="program" value="Подборка из избранного"><input type="hidden" name="program_selection"><input type="hidden" name="estimated_total"><input type="hidden" name="extra"><label>Желаемая дата <small>необязательно</small><input type="date" name="date"></label><label>Ваше имя<input name="name" maxlength="100" required autocomplete="given-name"></label><label>Телефон<input type="tel" name="phone" maxlength="30" required autocomplete="tel"></label><label>Район и адрес праздника<input name="location" maxlength="150" placeholder="Например, Дагомыс, отель"></label><label>Пожелания <small>необязательно</small><textarea name="comment" rows="2" maxlength="700"></textarea></label><label class="naf-fconsent"><input type="checkbox" name="consent" value="yes" required><span>Даю <a href="https://nafnafiki.ru/soglasie.html" rel="noopener noreferrer" target="_blank">согласие на обработку персональных данных</a>.</span></label>';
 form.addEventListener('reset',()=>{delete form.dataset.nafIntake;form.elements.namedItem('name').setCustomValidity('Чтобы оформить следующую заявку, выберите программы заново.');draft=new Map();save(draftKey,draft);orderItems.replaceChildren(el('p','naf-fintro','Подборка отправлена. Избранное осталось сохранённым.'));});if(/^\/(ded-moroz|newyear)/.test(location.pathname))form.elements.location.required=true;extra=form.elements.namedItem('program_selection');status=el('p','naf-fnotice');status.setAttribute('role','status');form.append(status);const submit=el('button','naf-fprimary',isDemo?'Демонстрация · отправка отключена':'Отправить заявку');submit.type='submit';submit.disabled=isDemo;form.append(submit);
 form.addEventListener('submit',e=>{if(!canSend()||!draft.size||!withinLimit()){e.preventDefault();e.stopImmediatePropagation()}},true);formWrap.append(orderItems,form)
}
function withinLimit(){return draft.size<=96&&new TextEncoder().encode(extra.value).length<=122880}
function showOrder(){
 heading.textContent='Ваша заявка';mid.replaceChildren();foot.replaceChildren();makeForm();
 orderItems.replaceChildren(el('p','naf-fintro','Выбранные программы: '+draft.size+'. Дату, район и состав праздника можно уточнить с менеджером.'));
 for(const it of draft.values())orderItems.append(row(it,()=>{draft.delete(it.id);save(draftKey,draft);showOrder();heading.focus({preventScroll:true})},v=>{draft.set(v.id,v);save(draftKey,draft);showOrder()}));
 if(!draft.size){mid.append(el('p','naf-fempty','В заявке пока нет программ.'));foot.append(button('К избранному','naf-fprimary',()=>open('fav')));return}
 const calculation=quoteBlock([...draft.values()]);orderItems.append(calculation.box);
 extra.value=JSON.stringify([...draft.values()].map(it=>{const rate=catalog.programs[it.id]?.rate,unit={hour:'ч',piece:'шт',meter:'м'}[rate?.unit],q=it.qty||rate?.min||1;return {id:it.id,name:safeText(title(it.id),160),area:it.area,price:safeText((unit?'Количество: '+q+' '+unit+' · ':'')+it.price,125)}}));
 const estimate=calculation.q,f=estimateAPI.rangeText,net=estimate.joint?.net,saveAmount=estimate.joint?.saving;
 form.elements.estimated_total.value=net?safeText(f(net)+' · услуги',40):'';
 form.elements.extra.value=safeText('Предварительная оценка избранного: '+(estimate.regular?'известная стоимость услуг '+f(estimate.regular):'стоимость по запросу')+'; '+(net?'совместно '+f(net)+' за услуги':'совместный итог уточним')+(saveAmount&&saveAmount.lo>0?'; экономия на услугах '+f(saveAmount):'')+(estimate.mainFee?'; выезд основной команды '+(estimate.mainFee.min?'от ':'')+estimateAPI.format(estimate.mainFee.amount):'')+'. '+estimate.reason+' Выезд и дополнительные расходы подтвердим.',700);

 const tooLong=!withinLimit();status.textContent=isDemo?'Это черновик. Персональные данные не сохраняются и заявка не отправляется.':(!canSend()?'На этой странице отправка недоступна. Выбранные программы сохранены.':tooLong?'Подборка не помещается в одну заявку. Программы сохранены. Уберите часть из черновика или уточните состав у менеджера.':'');form.elements.namedItem('name').setCustomValidity('');const ready=canSend()&&!tooLong&&draft.size>0;if(ready)form.dataset.nafIntake='booking';else delete form.dataset.nafIntake;form.querySelector('[type=submit]').disabled=!ready;
 if(tooLong){const copy=button('Скопировать полный список','naf-ftext',async()=>{try{await navigator.clipboard.writeText([...draft.values()].map(it=>[title(it.id)+' ['+it.id+']',it.area,it.price].filter(Boolean).join(' · ')).join('\n'));say('Список скопирован')}catch{say('Не удалось скопировать. Список сохранён в черновике.')}});mid.append(copy)}mid.append(formWrap);foot.append(button('Вернуться в избранное','naf-ftext',()=>open('fav')))
}
function entry(cls){
 const b=button('',cls,()=>{});b.dataset.favOpen='';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','naf-fav-dialog');
 b.innerHTML=heart+'<span class="naf-fav-label">Избранное</span><b data-fav-count>0</b>';return b
}
function mount(){
 if(document.querySelector('[data-fav-open]'))return;
 const top=document.querySelector('.nfq-entry'),search=document.querySelector('button.nfq-open.nfq-mobile');
 if(top){const b=entry('naf-fav-entry');top.append(b)}
 for(const area of document.querySelectorAll('#site-menu .nf-nav-scroll,#menu .menu-links,#show-menu .menu-links'))area.prepend(entry('naf-fav-entry naf-fav-menu'));
 if(!top&&!search){const main=document.querySelector('main')||document.body;main.prepend(entry('naf-fav-entry'))}
 if(!search)return;
 const b=entry('naf-fav-float');b.hidden=true;document.body.append(b);
 let frame=0;
 const sync=()=>{frame=0;let visible=!search.hidden&&search.getClientRects().length&&getComputedStyle(search).display!=='none'&&matchMedia('(max-width:720px)').matches;if(!visible){b.hidden=true;return}
 const r=search.getBoundingClientRect(),style=getComputedStyle(search);if(r.width<1||r.height<1||r.bottom+7+r.height>innerHeight-65){b.hidden=true;return}
 b.style.setProperty('--fav-x',r.left+'px');b.style.setProperty('--fav-y',(r.bottom+7)+'px');b.style.setProperty('--fav-w',r.width+'px');b.style.setProperty('--fav-h',r.height+'px');
 b.style.setProperty('--fav-bg',style.backgroundColor);b.style.setProperty('--fav-color',style.color);b.style.setProperty('--fav-radius',style.borderRadius);b.hidden=false
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
 new MutationObserver(schedule).observe(search,{attributes:true,attributeFilter:['hidden','class','style']});addEventListener('resize',schedule,{passive:true});addEventListener('scroll',schedule,{passive:true});sync()
}
function boot(){scan();mount();refresh();document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-fav-open],[data-fav-single]');if(!b)return;e.preventDefault();
 if(b.matches('[data-fav-open]')){fav=read(favoritesKey);draft=read(draftKey);open('fav',b);return}
 const id=b.dataset.favSingle,it=[...els.values()].find(x=>x.id===id);if(!it)return;draft=read(draftKey);draft.set(id,it);save(draftKey,draft);open('draft',b)
 });window.addEventListener('storage',e=>{if(e.key===favoritesKey||e.key===null){fav=read(favoritesKey);refresh()}});window.addEventListener('pageshow',()=>{fav=read(favoritesKey);draft=read(draftKey);refresh()})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot()
})();
