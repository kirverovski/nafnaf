(() => {
  'use strict';
  if (window.NafVideoPlayer) return;
  const videoId = /^[a-zA-Z0-9_-]{6,80}$/;
  const localMedia = /\.(mp4|webm|ogv|mov|m4v)$/i;

  function sourceFor(value) {
    if (!value) return null;
    let u;
    try { u = new URL(value, document.baseURI); } catch { return null; }
    if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const p = u.pathname.split('/').filter(Boolean);
    let id, embed;
    if (['kinescope.io', 'kinescope.com', 'kinescope.ru'].includes(host)) {
      id = p[0] === 'embed' ? p[1] : p[0];
      if (!id || !videoId.test(id) || p.length !== (p[0] === 'embed' ? 2 : 1)) return null;
      embed = new URL('https://kinescope.io/embed/' + id);
      embed.searchParams.set('muted', '0');
      embed.searchParams.set('playsinline', '1');
      for (const key of ['seek','duration','language','quality','hls','t']) {
        if (u.searchParams.has(key)) embed.searchParams.set(key, u.searchParams.get(key));
      }
    } else if (['rutube.ru','m.rutube.ru'].includes(host)) {
      id = p[0] === 'play' && p[1] === 'embed' ? p[2] : p[0] === 'video' && p[1] === 'embed' ? p[2] : ['shorts','video'].includes(p[0]) ? p[1] : null;
      if (!id || !videoId.test(id)) return null;
      embed = new URL('https://rutube.ru/play/embed/' + id + '/');
      if (u.searchParams.has('p')) embed.searchParams.set('p', u.searchParams.get('p'));
    } else if (['youtube.com','m.youtube.com','youtube-nocookie.com','youtu.be'].includes(host)) {
      id = host === 'youtu.be' ? p[0] : p[0] === 'watch' ? u.searchParams.get('v') : ['embed','shorts','live'].includes(p[0]) ? p[1] : null;
      if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
      embed = new URL('https://www.youtube-nocookie.com/embed/' + id);
      embed.searchParams.set('playsinline', '1');
      const start = u.searchParams.get('start');
      if (/^\d+$/.test(start || '')) embed.searchParams.set('start', start);
    } else if (u.origin === location.origin && localMedia.test(u.pathname)) {
      return { kind:'video', url:u.href };
    } else {
      return null;
    }
    embed.searchParams.set('autoplay', '1');
    return { kind:'iframe', url:embed.href };
  }

  let dialog, screen, slot, closeButton, origin, media, native;
  function makeShell() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'naf-cinema';
    dialog.setAttribute('aria-label', 'Полноэкранное видео');
    screen = document.createElement('div');
    screen.className = 'naf-cinema__screen';
    slot = document.createElement('div');
    slot.className = 'naf-cinema__media';
    closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'naf-cinema__close';
    closeButton.setAttribute('aria-label', 'Закрыть видео');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', close);
    screen.append(slot, closeButton);
    dialog.append(screen);
    document.body.append(dialog);
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dialog.addEventListener('close', () => { if (!dialog.open && media) close(); });
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement === screen && !dialog.open) document.exitFullscreen().catch(() => {});
      else if (document.fullscreenElement === screen) native = true;
      else if (native && !document.fullscreenElement) close();
    });
  }

  function close() {
    if (!dialog || (!dialog.open && !media)) return;
    native = false;
    if (document.fullscreenElement === screen) document.exitFullscreen().catch(() => {});
    if (media?.tagName === 'VIDEO') {
      media.pause();
      media.removeAttribute('src');
      media.load();
    }
    if (media?.tagName === 'IFRAME') media.src = 'about:blank';
    slot.replaceChildren();
    media = null;
    if (dialog.open) dialog.close();
    document.documentElement.classList.remove('naf-cinema-open');
    const previous = origin;
    origin = null;
    if (previous?.isConnected && typeof previous.focus === 'function') previous.focus({preventScroll:true});
  }

  function open(value, options = {}) {
    const source = sourceFor(value);
    if (!source || !document.body || typeof HTMLDialogElement === 'undefined') return false;
    makeShell();
    if (dialog.open) return true;
    screen.classList.toggle('naf-cinema__screen--kinescope', source.url.startsWith('https://kinescope.io/embed/'));
    origin = options.trigger || document.activeElement;
    const label = (options.label || 'Видео «Нафнафиков»').trim().slice(0,120);
    if (source.kind === 'iframe') {
      media = document.createElement('iframe');
      media.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      media.allowFullscreen = true;
      media.title = label;
      media.referrerPolicy = 'strict-origin-when-cross-origin';
    } else {
      media = document.createElement('video');
      media.controls = true;
      media.autoplay = true;
      media.playsInline = true;
      media.setAttribute('aria-label', label);
    }
    media.className = 'naf-cinema__player';
    media.src = source.url;
    slot.replaceChildren(media);
    dialog.showModal();
    document.documentElement.classList.add('naf-cinema-open');
    closeButton.focus({preventScroll:true});
    if (media.tagName === 'VIDEO') media.play().catch(() => {});
    // Do this inside the tap: browsers can otherwise reject native fullscreen.
    // The full-window dialog remains visible in webviews that don't allow it.
    if (document.fullscreenEnabled && screen.requestFullscreen && !document.fullscreenElement) {
      try { screen.requestFullscreen().catch(() => {}); } catch { /* full-window fallback */ }
    }
    return true;
  }

  const triggerSelector = 'a[href],[data-video]';
  let pressed;
  document.addEventListener('pointerdown', event => {
    const trigger = event.target instanceof Element && event.target.closest(triggerSelector);
    pressed = trigger && {trigger, x:event.clientX, y:event.clientY};
  }, {capture:true, passive:true});
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = event.target instanceof Element && event.target.closest(triggerSelector);
    if (!target || target.hasAttribute('download')) return;
    const url = target.getAttribute('data-video') || target.getAttribute('href');
    if (!sourceFor(url)) return;
    if (event.detail && pressed?.trigger === target && Math.hypot(event.clientX-pressed.x,event.clientY-pressed.y)>12) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const label = target.getAttribute('aria-label') || target.getAttribute('title') || target.textContent.trim();
    if (!open(url, {trigger:target,label})) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  window.NafVideoPlayer = {open,close,sourceFor};
})();

(()=>{
'use strict';
const ages={'bamblbi':'4+','beast-show':'7–14 лет','bumazhnoe-shou':'0+','chellendzh':'7+','futbolnaya-vecherinka':'4+','halk':'0+','karaoke':'0+','krio-shou':'0+','mafiya':'7+','mini-fokusy':'5+','mylnye-puzyri':'0+','neigry':'10+','neonovoe-shou':'0+','neonovye-puzyri':'0+','pennaya-vecherinka':'0+','porolonovoe-shou':'0+','rich-girl':'7+','serebryanoe-shou':'0+','vlad-a4':'6+'};
const ids={'futbolnaya-vecherinka':'xdRntynziWjJJNFv2eTgjD','beast-show':'fxkH6jooHZGYyKkujFqp5T','rich-girl':'qBs225GWU31idihwYhwAy8','bumazhnoe-shou':'gB5B7besQyfgTCPYrffbC1'};
const titles={'«Футбольная вечеринка»':'futbolnaya-vecherinka','BEAST SHOW':'beast-show','Rich Girl: В гостях у Инстасамки':'rich-girl','Эпическое «Бумажное шоу»':'bumazhnoe-shou'};
const video=key=>ids[key]?'https://kinescope.io/'+ids[key]:'';
function badge(parent,age){if(!age||parent.querySelector(':scope > .naf-age-badge'))return;let b=document.createElement('span');b.className='naf-age-badge';b.textContent=age;parent.append(b)}
function slider(parent,url,title,old){
 if(!url||!window.NafVideoPlayer?.sourceFor(url))return;
 let b=old||parent.querySelector(':scope > button.costume-video');
 if(!b){b=document.createElement('button');b.type='button'}
 if(!b.matches('.costume-video'))b.classList.remove('film');
 b.classList.add('costume-video');b.dataset.video=url;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','Смотреть видео: '+title);
 if(!b.querySelector('.costume-video__knob'))b.innerHTML='<span class="costume-video__knob"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="costume-video__text">Смотреть видео</span>';
 if(b.parentElement!==parent)parent.append(b);
}
function catalog(){
 for(const card of document.querySelectorAll('article.quest-card[data-minage][data-maxage]')){
  let photo=card.querySelector('.quest-card-img'),copy=card.querySelector('.quest-card-copy');if(!photo||!copy)continue;
  const min=Number(card.dataset.minage),max=Number(card.dataset.maxage);
  if(card.dataset.minage!==''&&card.dataset.maxage!==''&&Number.isInteger(min)&&Number.isInteger(max)&&min>=0&&max>=min){
    badge(photo,max===99?min+'+':min===max?min+' лет':min+'–'+max+' лет');
    const cat=photo.querySelector(':scope > span:not(.naf-age-badge)');if(cat){cat.classList.add('naf-program-category');copy.prepend(cat)}
  }
  const old=card.querySelector('button.film[data-video],button.costume-video[data-video]');
  const url=old?.dataset.video||video(titles[card.dataset.title]);slider(photo,url,card.dataset.title||card.querySelector('h3')?.textContent||'Программа',old);
 }
 for(const option of document.querySelectorAll('.related .show-option')){
  const a=option.querySelector('a[href]');if(!a||!a.querySelector('img'))continue;
  const m=new URL(a.href,document.baseURI).pathname.match(/^\/shou\/([^/.]+)(?:\/[^/.]+)?\.html$/);if(!m)continue;
  const key=m[1],b=option.querySelector(':scope > button.costume-video[data-video]');
  badge(option,ages[key]);slider(option,b?.dataset.video||video(key),a.querySelector('b')?.textContent||'Шоу',b);
 }
 const key=document.body.dataset.showTheme||location.pathname.match(/^\/shou\/([^/.]+)\.html$/)?.[1];
 const photo=document.querySelector('.hero .nf-show-art')||(key==='bumazhnoe-shou'?document.querySelector('.match-hero .match-photo'):null);
 if(photo&&key){badge(photo,ages[key]);slider(photo,video(key),document.querySelector('h1')?.textContent||'Шоу')}
 (() => {
  'use strict';
  for (const button of document.querySelectorAll('button.costume-video[data-video]')) {
    const knob = button.querySelector('.costume-video__knob');
    if (!knob || button.dataset.nafSliderBound) continue;
    button.dataset.nafSliderBound='1';
    let drag;
    const reset = () => {
      drag = null;
      button.classList.remove('is-dragging', 'is-success');
      button.style.removeProperty('--video-drag');
    };
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      const travel = Math.max(0, button.clientWidth - knob.offsetWidth - 6);
      if (travel < 25) return; // A tap still opens the player on any width.
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel, engaged: false };
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = Math.abs(e.clientY - drag.y);
      if (!drag.engaged && dy > 9 && dy > Math.abs(dx)) { reset(); return; }
      if (!drag.engaged && dx > 8 && dx > dy * 1.35) {
        drag.engaged = true;
        button.classList.add('is-dragging');
      }
      if (drag.engaged) {
        button.style.setProperty('--video-drag', Math.min(drag.travel, Math.max(0, dx))+'px');
        button.classList.toggle('is-success', dx >= drag.travel * .76 && dx > dy * 1.35);
      }
    });
    button.addEventListener('pointerup', e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = Math.abs(e.clientY - drag.y);
      const completed = dx >= drag.travel * .76 && dx > dy * 1.35;
      reset();
      if (completed) {
        window.NafVideoPlayer?.open(button.dataset.video, {
          trigger:button, label:button.getAttribute('aria-label')
        });
      }
    });
    for (const name of ['pointercancel','lostpointercapture']) {
      button.addEventListener(name, e => { if (drag?.id === e.pointerId) reset(); });
    }
  }
})();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',catalog,{once:true});else catalog();
})();
