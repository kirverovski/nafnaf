(() => {
  const button = document.querySelector('#bubble-extras .extras-request-action button[data-extras-booking]');
  if (!button || !('IntersectionObserver' in window) || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver(([entry]) => {
    button.classList.toggle('nf-cta-in-view', entry.intersectionRatio >= 0.6);
  }, {threshold: 0.6});
  observer.observe(button);
})();
