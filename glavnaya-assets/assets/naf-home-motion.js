(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const states = [];
  let frame = 0;
  let previous = 0;
  const registry = new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const rail = entry.target;
      const state = registry.get(rail);
      if (entry.isIntersecting) {
        visible.add(rail);
        state.holdUntil = Math.max(state.holdUntil, performance.now() + 210);
      } else {
        visible.delete(rail);
      }
    }
    wake();
  }, { threshold: 0.13 }) : null;

  function wake() {
    if (!frame && !document.hidden && !reduced.matches && visible.size) {
      previous = 0;
      frame = requestAnimationFrame(move);
    }
  }
  function move(now) {
    frame = 0;
    if (reduced.matches || document.hidden || !visible.size) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    const dialogOpen = Boolean(document.querySelector('dialog[open]'));
    for (const rail of visible) {
      const state = registry.get(rail);
      const position = rail.scrollLeft;
      if (Math.abs(position - state.lastWritten) > 1) {
        state.cursor = Math.max(0, position);
        state.lastWritten = position;
        state.holdUntil = now + 6500;
      }
      if (!state.distance || now < state.holdUntil || state.held.size || state.hovered ||
          state.manualPause || (document.activeElement !== rail && rail.contains(document.activeElement)) || dialogOpen) continue;
      state.cursor = (state.cursor + dt * state.speed) % state.distance;
      const left = Math.round(state.cursor);
      if (left !== position) {
        rail.scrollLeft = left;
        state.lastWritten = rail.scrollLeft;
      }
    }
    frame = requestAnimationFrame(move);
  }
  function pause(state, ms = 6500) {
    state.holdUntil = performance.now() + ms;
    state.cursor = Math.max(0, state.rail.scrollLeft);
    state.lastWritten = state.rail.scrollLeft;
  }
  function measure(state) {
    const { rail, cards, copies } = state;
    if (reduced.matches) {
      if (state.distance && rail.scrollLeft >= state.distance) rail.scrollLeft %= state.distance;
      state.distance = 0;
      delete rail.dataset.nafMovingReviews;
      return;
    }
    if (!copies.length) {
      const first = cards[0].getBoundingClientRect();
      const last = cards[cards.length - 1].getBoundingClientRect();
      if (last.right - first.left - rail.clientWidth <= 5) return;
      for (const card of cards) {
        const copy = card.cloneNode(true);
        copy.dataset.nafReviewCopy = '';
        copy.tabIndex = -1;
        copy.setAttribute('aria-hidden', 'true');
        copy.removeAttribute('id');
        copies.push(copy);
        rail.append(copy);
      }
    }
    rail.dataset.nafMovingReviews = '';
    const from = cards[0].getBoundingClientRect().left;
    const to = copies[0].getBoundingClientRect().left;
    state.distance = Math.max(0, to - from);
    state.cursor = Math.max(0, rail.scrollLeft);
    state.lastWritten = rail.scrollLeft;
    wake();
  }
  for (const [selector, speed] of [['#review-rail:not(.naf-review-rail)', 25], ['#video-rail', 22]]) {
    const rail = document.querySelector(selector);
    if (!rail) continue;
    const cards = [...rail.children];
    if (cards.length < 2) continue;
    const state = { rail, cards, copies: [], speed, distance: 0, cursor: 0,
      lastWritten: rail.scrollLeft, hovered: false, manualPause: false, held: new Set(), holdUntil: 0 };
    states.push(state);
    registry.set(rail, state);
    rail.setAttribute('aria-keyshortcuts', 'Space');
    rail.setAttribute('aria-description', 'Прокручивается автоматически. Пробел останавливает или возобновляет движение.');
    rail.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') state.hovered = true; });
    rail.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') state.hovered = false; });
    rail.addEventListener('pointerdown', e => { state.held.add(e.pointerId); pause(state); }, { passive: true });
    rail.addEventListener('wheel', () => pause(state), { passive: true });
    rail.addEventListener('keydown', e => {
      if (e.target === rail && e.code === 'Space') {
        e.preventDefault();
        state.manualPause = !state.manualPause;
        pause(state, 300);
      } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) pause(state);
    });
    rail.addEventListener('focusin', () => pause(state, 350));
    rail.addEventListener('focusout', () => pause(state, 400));
    const actions = document.querySelector('.rail-actions[data-for="' + rail.id + '"]');
    actions?.addEventListener('click', () => pause(state));
    if (observer) observer.observe(rail); else visible.add(rail);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => measure(state));
      ro.observe(rail);
    }
    measure(state);
  }
  for (const event of ['pointerup', 'pointercancel']) {
    window.addEventListener(event, e => {
      for (const state of states) if (state.held.delete(e.pointerId)) pause(state);
    }, { passive: true });
  }
  window.addEventListener('blur', () => { for (const state of states) state.held.clear(); });
  window.addEventListener('resize', () => { for (const state of states) measure(state); }, { passive: true });
  reduced.addEventListener?.('change', () => { for (const state of states) measure(state); wake(); });
  document.addEventListener('visibilitychange', wake);
  wake();
})();
