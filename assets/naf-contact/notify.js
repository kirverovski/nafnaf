/* Independent contact-click notifications; never changes navigation or Metrika. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || window.__nafContactNotifyV1) return;
  let endpoint;
  try { endpoint = new URL(script.dataset.endpoint); } catch { return; }
  if (endpoint.protocol !== 'https:' || !/^[a-z0-9.-]+\.apigw\.yandexcloud\.net$/.test(endpoint.hostname) || endpoint.pathname !== '/contact-events' || endpoint.search || endpoint.hash || endpoint.username || endpoint.password || endpoint.port) return;
  window.__nafContactNotifyV1 = true;
  const own = new Set(['nafnafiki.ru', 'www.nafnafiki.ru']);
  if (!own.has(location.hostname)) return;
  function channel(href) {
    try {
      const u = new URL(href, location.href), h = u.hostname.toLowerCase(), p = u.pathname.toLowerCase();
      if (u.protocol === 'tel:') return 'phone';
      if (u.protocol === 'sms:') return 'sms';
      if (u.protocol === 'tg:' && !/share/.test(h+p)) return 'telegram';
      if (u.protocol === 'whatsapp:') return 'whatsapp';
      if (u.protocol === 'viber:') return 'viber';
      if (u.protocol === 'mailto:') return 'email';
      if (!['https:', 'http:'].includes(u.protocol)) return null;
      if (['t.me','telegram.me','www.t.me'].includes(h) && !/^\/(?:share|iv)(?:\/|$)/.test(p) && p.length>1) return 'telegram';
      if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(h) && (h==='wa.me' ? p.length>1 : /^\/send(?:\/|$)/.test(p))) return 'whatsapp';
      if (['max.ru','www.max.ru'].includes(h) && /^\/(?:u|id|chat)\//.test(p)) return 'max';
      if (['instagram.com','www.instagram.com'].includes(h) && /^\/(?:direct\/|[a-z0-9_.]+\/?$)/i.test(p) && !/^\/(?:p|reels?|stories|explore|accounts)\/?$/.test(p)) return 'instagram';
      if (['vk.me','m.vk.com','vk.com','www.vk.com'].includes(h) && (h==='vk.me' || /^\/(?:im|write)/.test(p))) return 'vk';
    } catch { /* malformed link */ }
    return null;
  }
  function source() {
    try {
      const q = new URL(location.href).searchParams;
      const medium = (q.get('utm_medium') || '').toLowerCase();
      if (q.has('yclid')) return 'yandex_ad';
      if (['cpc','ppc','paid','cpm','paidsearch','paid_social'].includes(medium)) return 'paid';
      const r = document.referrer ? new URL(document.referrer) : null;
      if (r && own.has(r.hostname)) return 'internal';
      if (r && /^(?:www\.)?(?:yandex\.(?:ru|com|by|kz)|ya\.ru|google\.[a-z.]+|bing\.com|search\.mail\.ru)$/.test(r.hostname)) return 'search';
      if (r && /^(?:www\.)?(?:t\.me|vk\.com|instagram\.com|ok\.ru|dzen\.ru)$/.test(r.hostname)) return 'social';
      return r ? 'referral' : 'direct_or_unknown';
    } catch { return 'direct_or_unknown'; }
  }
  const last = new Map();
  function handle(event) {
    if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1) || (event.type === 'click' && event.button !== 0)) return;
    const el = event.target?.closest?.('a[href]');
    if (!el || el.hasAttribute('download')) return;
    const kind = channel(el.getAttribute('href'));
    if (!kind || typeof crypto?.randomUUID !== 'function') return;
    const now = Date.now();
    if (now - (last.get(kind) || 0) < 800) return;
    last.set(kind, now);
    const payload = JSON.stringify({event_id:crypto.randomUUID(), channel:kind, page:location.pathname, source:source()});
    try {
      // text/plain + keepalive avoids a preflight and survives navigation. No query, cookies, or referrer sent.
      void fetch(endpoint.href,{method:'POST',body:payload,headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{});
    } catch { /* Never block the actual customer interaction. */ }
  }
  document.addEventListener('click',handle,true);
  document.addEventListener('auxclick',handle,true);
})();
