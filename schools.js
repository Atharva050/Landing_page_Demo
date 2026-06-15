(function () {
  'use strict';

  const MOBILE_BP = 640;

  const slider   = document.querySelector('#school-slider');
  const track    = document.querySelector('#school-track');
  const cards    = track ? track.querySelectorAll('.school-card') : [];
  const dotsWrap = document.querySelector('.choose-school__pagination');
  const dots     = dotsWrap ? dotsWrap.querySelectorAll('.choose-school__dot') : [];

  if (!slider || !track || !cards.length) return;

  let currentIndex = 0;
  let startX = 0;
  let isDragging = false;
  let isMobile = window.innerWidth <= MOBILE_BP;

  function goTo(index) {
    if (!isMobile) return;
    const total = cards.length;
    currentIndex = Math.max(0, Math.min(index, total - 1));

    const cardWidth = cards[0].offsetWidth + parseInt(getComputedStyle(cards[0]).marginRight || 16);
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

    // Update dots
    dots.forEach((dot, i) => {
      const active = i === currentIndex;
      dot.classList.toggle('choose-school__dot--active', active);
      dot.setAttribute('aria-label', `Card ${i + 1} of ${total}${active ? ', current' : ''}`);
    });

    // Update card aria visibility
    cards.forEach((card, i) => {
      card.setAttribute('aria-hidden', String(i !== currentIndex));
    });
  }

  // ── Activate mobile mode ─────────────────────────────────
  function activateMobile() {
    isMobile = true;
    dotsWrap.removeAttribute('aria-hidden');
    dots.forEach((dot) => { dot.removeAttribute('tabindex'); });
    cards.forEach((card) => { card.removeAttribute('aria-hidden'); });
    track.style.transition = 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)';
    goTo(currentIndex);
  }

  // ── Deactivate mobile mode ───────────────────────────────
  function deactivateMobile() {
    isMobile = false;
    track.style.transform = '';
    track.style.transition = '';
    dotsWrap.setAttribute('aria-hidden', 'true');
    dots.forEach((dot) => { dot.setAttribute('tabindex', '-1'); });
    cards.forEach((card) => { card.removeAttribute('aria-hidden'); });
  }

  // ── Dot click ────────────────────────────────────────────
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); }
    });
  });

  // ── Touch swipe ──────────────────────────────────────────
  slider.addEventListener('touchstart', (e) => {
    if (!isMobile) return;
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    if (!isDragging || !isMobile) return;
    isDragging = false;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) goTo(currentIndex + 1);
      else        goTo(currentIndex - 1);
    }
  }, { passive: true });

  // Mouse drag on mobile
  slider.addEventListener('mousedown', (e) => {
    if (!isMobile) return;
    startX = e.clientX;
    isDragging = true;
    slider.style.cursor = 'grabbing';
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging || !isMobile) return;
    isDragging = false;
    slider.style.cursor = '';
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) goTo(currentIndex + 1);
      else        goTo(currentIndex - 1);
    }
  });

  // ── Keyboard on cards ────────────────────────────────────
  slider.addEventListener('keydown', (e) => {
    if (!isMobile) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex + 1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(currentIndex - 1); }
  });

  // ── Resize handler ───────────────────────────────────────
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowMobile = window.innerWidth <= MOBILE_BP;
      if (nowMobile && !isMobile) activateMobile();
      if (!nowMobile && isMobile) deactivateMobile();
      if (isMobile) goTo(currentIndex);
    }, 120);
  });

  // ── Init ─────────────────────────────────────────────────
  if (isMobile) activateMobile();
  else deactivateMobile();

})();
