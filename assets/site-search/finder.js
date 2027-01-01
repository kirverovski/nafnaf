/* Contact channels: report channel separately; use one aggregate ad goal to avoid stacked contact charges. */
(() => {
  const cnt = 109547647;
  const telephone = '79654745262';
  const maxPath = '/u/f9LHodD0cOL0OJUZMmoUbL_nn3hX7E8AfjA9xqHTZ54bXV3me0yTwdmjR6M';
  const channelGoals = {
    tel: 'CONTACT_TEL', telegram: 'CONTACT_TELEGRAM', whatsapp: 'CONTACT_WHATSAPP', max: 'CONTACT_MAX'
  };
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.button !== 0 || typeof window.ym !== 'function') return;
    const link = event.target?.closest?.('a[href]');
    const href = link?.getAttribute('href')?.trim();
    if (!href) return;
    let channel;
    if (/^tel:/i.test(href)) {
      if (href.slice(4).replace(/\D/g,'') !== telephone) return;
      channel = 'tel';
    } else {
      let url;
      try { url = new URL(href, window.location.href); } catch { return; }
      if (url.protocol !== 'https:') return;
      const path = url.pathname.replace(/\/$/,'');
      if (url.hostname === 't.me' && path.toLowerCase() === '/nafsochi') channel = 'telegram';
      else if (url.hostname === 'wa.me' && path === '/' + telephone) channel = 'whatsapp';
      else if (url.hostname === 'max.ru' && path === maxPath) channel = 'max';
    }
    if (!channel) return;
    const params = { channel };
    window.ym(cnt, 'reachGoal', channelGoals[channel], params);
    window.ym(cnt, 'reachGoal', 'naf_ad_contact_button', params);
  }, {capture: true, passive: true});
})();


/* Replace only the old sitemap popup trigger; preserve other footer controls. */
(() => {
  function linkSitemap(){
    for(const old of document.querySelectorAll('footer button[data-footer-panel="foot-map"]')){
      const link=document.createElement('a');
      link.className=old.className;
      link.href='/sitemap.html';
      link.textContent=old.textContent.trim() || 'Карта сайта';
      old.replaceWith(link);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',linkSitemap,{once:true});
  else linkSitemap();
})();
(()=>{
'use strict';
const [raw,areas]=window.NafFinderData;
const aliases={
spiderman:'Человека паука человекпаук спайдермен спайдермэн spiderman spider man марвел', wednesday:'уэнсдей венсдей уэнздей венсдэй wednesday уэнсдэй аддамс', 'baba-yaga':'бабу ягу бабаяга бабаёжка','mylnye-puzyri':'волшебное мыльные пузыри пузырь мыльный пузырями bubbles', 'neonovye-puzyri':'космическое неоновые пузыри', 'barbie-ken':'барби barbie кена', 'rainbow-friends':'rainbow friends радужных друзей','kuromi-melody':'курами куроми мелоди мелодия kuromi melody', 'huggy-kissy':'хагги вагги кисси мисси huggy wuggy','digital-circus':'кейн помни', 'harry-hermione':'гарри поттера гермиону harry potter', 'garri-potter':'харри поттера harry potter', 'fort-boyard':'форт бояр форд боярд фортбоярд fort boyard', sonic:'соника sonic', minions:'миньонов миньон minions', superheroes:'железный человек марвел супергероя', clowns:'клоуна клоунесса', pirates:'пирата пиратка', 'hedgehog-squirrel':'ежика белочку', 'squid-game':'кальмар squid game', 'krio-shou':'фантастическое криошоу азот химическое научные опыты', 'halk':'супергеройская халк халка', 'vlad-a4':'мега челлендж влад а4', 'beast-show':'бист шоу мистер бист mrbeast', 'rich-girl':'рич герл инстасамка', 'mini-fokusy':'интерактивная программа фокусник фокусы магия', bamblbi:'бамблби бамбл би робот трансформер', 'pennaya-vecherinka':'пенное шоу пена', 'bumazhnoe-shou':'эпическое бумага', 'neonovoe-shou':'космическое неон', 'serebryanoe-shou':'мега серебро', 'porolonovoe-shou':'яркое интерактивное поролон поролоновое кубики', chellendzh:'мега хит праздников', 'modern-hosts':'ведущий ведущая', 'masters-1':'слаймы слаймов', 'services-5':'dj', 'services-11':'кенди бар', 'decor-1':'фотозона фотозону', 'decor-2':'шарики воздушные шары', people:'персонажи костюмы аниматор аниматора аниматоров герои героя', holiday:'новый год новогодние дедушка мороза снегурочку снегурочки дедушку', matinee:'утренник елка',express:'экспресс поздравление', classes:'мастер класс мастерская мк', programmes:'шоу show',areas:'район районы выезд',games:'квест',bonus:'скидка акции акция бонус',contacts:'телефон связь звонок',young:'малыши малышам',older:'подростки подросткам',science:'химическое опыты наука научная программа'
};
const localForms={
'krasnaya-polyana':'красной поляне|красную поляну|поляна|поляне|поляну','roza-khutor':'роза хуторе|роза хутор|розе хутор|розе хуторе|розу хутор|розахутор','esto-sadok':'эсто садке|эстосадок|эстосадке|эсто садок','sochi-center':'центр|центре|центре сочи','malyy-akhun':'малом ахуне|ахун|ахуне','novyy-sochi':'новом сочи','golubye-dali':'голубых далях','kurortnyy-gorodok':'курортном городке','zavokzalnyy':'завокзальном','chkalovskiy':'чкаловском','adlerskiy-rayon':'адлерском районе|адлерский|адлерском','tsentralnyy-rayon':'центральном районе|центральный|центральном','khostinskiy-rayon':'хостинском районе|хостинский|хостинском',adler:'адлере|адлера|adler', dagomys:'дагомысе|дагомыса',khosta:'хосте|хосту',matsesta:'мацесте|мацесту',kudepsta:'кудепсте|кудепсту',bytkha:'бытхе|бытху',mamayka:'мамайке|мамайку',donskaya:'донской|донскую',svetlana:'светлане|светлану',loo:'loo',vardane:'варданэ'
};
const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim();
const places=areas.flatMap(a=>[a[1],...(localForms[a[0]]||'').split('|')].filter(Boolean).map(t=>[clean(t),a])).sort((a,b)=>b[0].length-a[0].length);
const words=s=>clean(s).split(' ').filter(x=>x&&!['на','в','во','по','для','и','заказать','с','из','мне','к','у','день','рождения','праздник'].includes(x));
const indexed=raw.map(([t,c,h,im,k,type])=>{
const fields=[t,aliases[k]||'',c+' '+({person:'аниматор аниматоры аниматора персонажи герои герой костюм',newyear:'новогодний новогодние дед мороз снегурочка',masters:'мастер классы мк',shows:'шоу программы',quests:'квесты',decor:'декор',services:'услуги'}[type]||'')];
return {t,c,h,im,k,type,keys:fields.map(s=>[...words(s),clean(s).replace(/ /g,'')].filter(Boolean))}});
function closeWord(a,b){
 if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
}
function score(row,terms){
 let sum=0;
 for(const q of terms){
 let best=0;
 row.keys.forEach((set,n)=>{for(const t of set){
 const points=t===q?24:t.startsWith(q)?17:q.length>=4&&t.includes(q)?12:closeWord(q,t)?9:0;
 if(points)best=Math.max(best,points-n*3);
 }});
 if(!best)return 0;sum+=best;
 }
 return sum+(clean(row.t)===terms.join(' ')?22:0)+(row.type==='group'&&terms.length===1?2:0);
}
function localized(row,a,strict=false){
 if(!a)return row;
 const [slug,label,ny]=a;let h=row.h;
 if(row.type==='person')h='/animatory/'+slug+'.html#'+h.split('#')[1];
 else if(row.type==='shows')return {...row,c:row.c+' · общий каталог'};
 else if(row.type==='newyear')h=ny+'#'+h.split('#')[1];
 else if(row.type==='group'&&['people','areas','holiday','all-ny','programmes','all-shows'].includes(row.k))return null;
 else return strict?null:{...row,c:row.c+' · общий каталог'};
 return {...row,c:row.c+' · '+label,h};
}
function queryArea(value){
 const txt=' '+clean(value)+' ';
 return places.find(([term])=>txt.includes(' '+term+' '))||places.find(([term])=>!term.includes(' ')&&term.length>=5&&txt.trim().split(' ').some(w=>closeWord(term,w)));
}
function search(value, selected=''){
 const normalized=clean(value);
 let txt=' '+normalized+' ',area=areas.find(a=>a[0]===selected)||null;
 const strict=!!area, found=queryArea(value);
 if(strict&&found&&found[1]!==area)return [];
 if(found){
 const [match,a]=found;area=a;
 if(txt.includes(' '+match+' '))txt=txt.replace(' '+match+' ',' ');
 else txt=txt.split(' ').filter(w=>!closeWord(match,w)).join(' ');
 }
 let terms=words(txt).filter(w=>w!=='сочи'&&w!=='sochi'&&(!area||!['район','районе','района'].includes(w)));
 if(!terms.length&&!area&&/сочи|sochi/.test(txt))terms=['район'];
 const out=[];
 if(area){
 const [slug,label,ny]=area;
 for(const [t,h,match,k] of [['Аниматоры','/animatory/'+slug+'.html','аниматоры аниматор персонажи герои костюмы','spiderman'],['Шоу-программы','/shows.html','шоу программы','mylnye-puzyri'],['Дед Мороз и Снегурочка',ny,'новый год новогодние программы дед мороз мороза снегурочка снегурочки','express']]){
 if(!terms.length||terms.every(w=>match.split(' ').some(q=>q.startsWith(w))))out.push({t,h,c:k==='mylnye-puzyri'?'Общий каталог':label,im:indexed.find(x=>x.k===k).im,k,type:'district'});
 }
 }
 if(terms.length){
 let list=indexed.map(row=>({row,points:score(row,terms)})).filter(x=>x.points).sort((a,b)=>b.points-a.points);
 if(!area&&terms.join(' ')==='район')list=[];
 for(const item of list){const row=localized(item.row,area,strict);if(row)out.push(row)}
 if(!area){
 const q=terms.filter(t=>!['районы','район','районе'].includes(t)).join(' ');
 for(const [slug,label] of areas)if(!q||clean(label).split(' ').some(x=>x.startsWith(q))||clean(label).startsWith(q))out.push({t:label,c:'Район',choose:slug});
 }
 }
 if(!terms.length&&!area&&!normalized)return ['mylnye-puzyri','spiderman','fort-boyard','express'].map(k=>indexed.find(r=>r.k===k));
 return out;
}
if(typeof document==='undefined'){module.exports=search;return;}
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="10.6" cy="10.6" r="7.2"/><path d="m16 16 5 5"/></svg>';
function node(tag,cls,txt){let e=document.createElement(tag);e.className='nfq-'+cls;if(txt)e.textContent=txt;return e}
function init(){
const panel=node('dialog','panel');panel.id='nfq-panel';panel.setAttribute('aria-labelledby','nfq-title');
panel.innerHTML='<div class="nfq-inner"><div class="nfq-top"><div class="nfq-head"><h2 id="nfq-title" tabindex="-1">Поиск по сайту</h2><button class="nfq-x" type="button" aria-label="Закрыть поиск">×</button></div><div class="nfq-area-row"><label for="nfq-area">Район</label><select id="nfq-area" aria-controls="nfq-items"><option value="">Все районы</option></select><button class="nfq-filter-clear" type="button" aria-label="Сбросить район" hidden>Сбросить</button></div><div class="nfq-line">'+icon+'<input type="search" maxlength="90" aria-label="Программа, персонаж или район" placeholder="Например, Соник в Адлере" autocomplete="off" enterkeyhint="search" spellcheck="false" aria-controls="nfq-items"><button class="nfq-clear" type="button" aria-label="Очистить запрос" hidden>×</button></div></div><div class="nfq-scroller"><div class="nfq-chips"></div><p class="nfq-label" role="status" aria-live="polite"></p><div id="nfq-items"></div></div></div>';
document.body.append(panel);
const $=q=>panel.querySelector(q),inp=$('input'),status=$('.nfq-label'),list=$('#nfq-items'),chips=$('.nfq-chips'),clear=$('.nfq-clear'),scroll=$('.nfq-scroller');
const heading=$('#nfq-title'),district=$('#nfq-area'),resetArea=$('.nfq-filter-clear'),memory='naf-search-district-v2';
for(const [slug,label] of areas){ const option=document.createElement('option');option.value=slug;option.textContent=label;district.append(option); }
function restoreArea(){try {district.value=areas.some(a=>a[0]===sessionStorage.getItem(memory))?sessionStorage.getItem(memory):''} catch {}}
function changeArea(value){district.value=value;try {sessionStorage.setItem(memory,value)} catch {} render()}
const fill=v=>{inp.value=v;render();inp.focus({preventScroll:true})};
function render(){
 const val=inp.value.trim(),selected=district.value,rows=search(val,selected);
 const mentioned=selected&&queryArea(val)?.[1], conflict=mentioned&&mentioned[0]!==selected;
 resetArea.hidden=!selected;inp.placeholder=selected?'Например, Соник или мыльные пузыри':'Например, Соник в Адлере';
 clear.hidden=!val;list.replaceChildren();chips.replaceChildren();scroll.scrollTop=0;chips.hidden=!!(val&&rows.length);
 if(!chips.hidden)for(let txt of (selected?['Шоу','Аниматоры','Новый год']:['Шоу','Аниматоры','Квесты'])){const chip=node('button','chip',txt);chip.type='button';chip.onclick=()=>fill(txt);chips.append(chip)}
 status.textContent=!val?(selected?'Подборка по району':'Идеи для праздника'):rows.length?'Найдено: '+rows.length:'Ничего не нашли';
 if(!rows.length)list.append(node('p','empty',conflict?'В запросе другой район: «'+mentioned[1]+'». Чтобы искать в нём, смените район в списке.':selected?'Для этого района программа не указана. Попробуйте другое название или сбросьте фильтр.':'Попробуйте другое название. Можно указать район в запросе: «пузыри в Лоо».'));
 for(const r of rows){
 const a=node(r.choose?'button':'a','hit');
 if(r.choose){a.type='button';a.onclick=()=>{inp.value='';changeArea(r.choose);heading.focus({preventScroll:true})}}else{
 a.href=r.h;
 a.addEventListener('click',ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
 panel.close();const next=new URL(a.href);
 if(next.pathname===location.pathname&&next.search===location.search&&next.hash){
 ev.preventDefault();const el=document.getElementById(next.hash.slice(1));if(!el){location.href=a.href;return}
 if(el.hidden){const form=document.querySelector('form.pick');if(form)form.reset();const filter=document.querySelector('#catalog-search');if(filter){filter.value='';filter.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-genre-filter="all"]')?.click()}}
 history.pushState(null,'',next.hash);requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
 }
 });
 }
 const pic=node('span','pic');if(r.im){const image=node('img','img');image.src=r.im;image.alt='';image.loading='lazy';pic.append(image);if(r.im.includes('/animators/')||r.im.includes('/costumes/'))pic.classList.add('nfq-cut')}else pic.innerHTML=icon;
 const text=node('span','copy');text.append(node('small','kind',r.c),node('strong','title',r.t));a.append(pic,text);list.append(a);
 }
}
function resize(){panel.style.setProperty('--nfq-vh',(window.visualViewport?.height||innerHeight)+'px');panel.style.setProperty('--nfq-origin',(window.visualViewport?.offsetTop||0)+'px')}
let previous,invoker;
function open(b){
 invoker=b;
 const other=b.closest('dialog');if(other?.open){other.close();invoker=document.querySelector('[data-preview-menu],#open-menu,.menu-toggle')||b;}
 previous=document.documentElement.style.overflow;
 restoreArea();inp.value='';render();resize();
 // iOS may open a native picker if a select receives focus in the opening tap.
 const initial=mobileQuery.matches?heading:inp;
 heading.toggleAttribute('autofocus',initial===heading);inp.toggleAttribute('autofocus',initial===inp);
 panel.showModal();document.documentElement.style.overflow='hidden';
 if(document.activeElement!==initial)initial.focus({preventScroll:true});
}
function trigger(){
 const b=node('button','open');b.type='button';b.setAttribute('aria-label','Поиск по сайту');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls',panel.id);b.innerHTML=icon+'<span>Программа, персонаж или район</span>';b.onclick=()=>open(b);return b
}
const top=node('div','entry');top.append(trigger());const head=document.querySelector('header.naf-unified-head,header.header,header.mast,header.match-head,header:not(dialog header)');
if(head)head.after(top);else document.body.prepend(top);
for(const menu of document.querySelectorAll('#site-menu .nf-nav-scroll,#menu .menu-links,#show-menu .menu-links')){const b=trigger();b.classList.add('nfq-menu');menu.prepend(b)}
const mobileQuery=matchMedia('(max-width: 720px)'),mobile=trigger();
mobile.classList.add('nfq-mobile');mobile.hidden=true;document.body.append(mobile);
const menus=[...document.querySelectorAll('button[data-preview-menu],button#open-menu,button[data-menu],button.menu-button,.mobile-menu>summary,button.menu-toggle,[data-nf-menu-toggle]')];
let frame=0,mounted=false;
function syncMobile(){
 frame=0;if(!mobileQuery.matches){mobile.hidden=true;return}
 const burger=menus.find(x=>!x.closest('dialog,nav,[data-nf-bottom-nav]')&&x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');
 const box=burger?.getBoundingClientRect();const visible=!!box&&box.width>0&&box.height>0&&box.top>=-1&&box.top<150;
 if(box){mounted=true;document.documentElement.classList.add('nfq-mobile-ready')}
 if(!box&&!mounted){mobile.hidden=true;return}
 mobile.hidden=!visible;
 if(!visible)return;
 const style=getComputedStyle(burger);
 mobile.style.setProperty('--nfq-btn-x',box.left+'px');
 mobile.style.setProperty('--nfq-btn-y',(box.bottom+7)+'px');
 mobile.style.setProperty('--nfq-btn-w',box.width+'px');
 mobile.style.setProperty('--nfq-btn-h',box.height+'px');
 mobile.style.setProperty('--nfq-btn-radius',style.borderRadius);
 mobile.style.setProperty('--nfq-btn-bg',style.backgroundColor);
 mobile.style.setProperty('--nfq-btn-ink',style.color);
}
function schedule(){if(!frame)frame=requestAnimationFrame(syncMobile)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});mobileQuery.addEventListener('change',schedule);
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(schedule);for(const candidate of menus)observer.observe(candidate)}
for(const candidate of menus){new MutationObserver(schedule).observe(candidate,{attributes:true,attributeFilter:['hidden','class','style']})}
syncMobile();addEventListener('load',schedule,{once:true});
district.addEventListener('change',()=>changeArea(district.value));
resetArea.onclick=()=>{changeArea('');heading.focus({preventScroll:true})};
inp.addEventListener('input',render);clear.onclick=()=>fill('');$('.nfq-x').onclick=()=>panel.close();
panel.addEventListener('close',()=>{document.documentElement.style.overflow=previous||'';invoker?.focus({preventScroll:true})});
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
panel.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();panel.close();return}
 const items=[...list.querySelectorAll('.nfq-hit')];const idx=items.indexOf(e.target);
 if(e.key==='Enter'&&e.target===inp&&items[0]){e.preventDefault();items[0].click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)&&(e.target===inp||idx>=0)){e.preventDefault();const i=idx+(e.key==='ArrowDown'?1:-1);if(i<0)inp.focus();else items[Math.min(items.length-1,i)]?.focus()}
});
document.addEventListener('keydown',e=>{if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();open(mobile.hidden?top.firstChild:mobile)}});
window.visualViewport?.addEventListener('resize',()=>{if(panel.open)resize()});window.visualViewport?.addEventListener('scroll',()=>{if(panel.open)resize()});
window.addEventListener('pageshow',e=>{restoreArea();if(e.persisted&&panel.open)panel.close();schedule()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Editorial gallery invitation: only on commercial pages, outside of the menu. */
(() => {
  function addGalleryInvitation(){
    if (document.getElementById('naf-gallery-invitation')) return;
    const path=location.pathname;
    const home=path==='/'||path==='/index.html';
    const animator=path==='/animators.html'||/^\/animatory\//.test(path);
    const showHub=path==='/shows.html';
    const show= /^\/shou\//.test(path);
    const holiday=path==='/newyear.html'||path==='/newyear-adler.html'||path==='/ded-moroz-dagomyse.html'||/^\/ded-moroz\//.test(path);
    if(!(home||animator||showHub||show||holiday)) return;
    const candidates = home||animator ? ['#heroes','#reviews'] : showHub ? ['#programs','#reviews'] : show ? ['#show-gallery','#reviews'] : ['#gallery','#reviews'];
    const target=candidates.map(selector=>document.querySelector(selector)).find(node=>node&&node.tagName==='SECTION'&&!node.closest('dialog,nav,footer'));
    if(!target) return;
    const section=document.createElement('aside');
    section.id='naf-gallery-invitation';
    section.className='naf-gallery-invitation';
    section.setAttribute('aria-label','Виртуальная фотогалерея Нафнафиков');
    section.innerHTML='<a class="naf-gallery-card" href="/gallery/"><div class="naf-gallery-card-copy"><span class="naf-gallery-card-kicker">НАШИ ПРАЗДНИКИ · 3D</span><strong>Загляните в фотогалерею</strong><span class="naf-gallery-card-description">Прогуляйтесь по виртуальным залам и посмотрите фотографии наших праздников.</span><span class="naf-gallery-card-action">Открыть галерею <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg></span></div><div class="naf-gallery-card-photos" aria-hidden="true"><img src="/gallery/photos/42.webp" alt="" loading="lazy" decoding="async" class="naf-gallery-card-shot back"><img src="/gallery/photos/02.webp" alt="" loading="lazy" decoding="async" class="naf-gallery-card-shot front"><img src="/gallery/photos/01.webp" alt="" loading="lazy" decoding="async" class="naf-gallery-card-shot small"></div></a>';
    if((show||holiday)&&target.id!=='reviews') target.after(section);
    else target.before(section);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addGalleryInvitation,{once:true});
  else addGalleryInvitation();
})();
