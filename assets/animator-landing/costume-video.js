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
