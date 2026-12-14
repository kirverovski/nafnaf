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
