(function () {
  'use strict';

  const belts = document.querySelectorAll('.logo-belt__track-wrapper');
  if (!belts.length) return;

  belts.forEach((wrapper) => {
    const track = wrapper.querySelector('.logo-belt__track');
    if (!track) return;

    const logos = wrapper.querySelectorAll('.logo-belt__logo');
    logos.forEach((logo, i) => {
      const group = logo.closest('.logo-belt__group');
      if (group && group.getAttribute('aria-hidden') === 'true') return;

      logo.setAttribute('tabindex', '0');
      logo.setAttribute('role', 'img');
      const name = logo.querySelector('span')?.textContent || '';
      logo.setAttribute('aria-label', name + ' — participating school');
    });

    wrapper.addEventListener('focusin', () => {
      track.style.animationPlayState = 'paused';
    });
    wrapper.addEventListener('focusout', (e) => {
      if (!wrapper.contains(e.relatedTarget)) {
        track.style.animationPlayState = '';
      }
    });
  });

})();
