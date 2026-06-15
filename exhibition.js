
(function () {
  'use strict';

  const section  = document.querySelector('.exhibition');
  if (!section) return;

  const track    = section.querySelector('#exhibition-track');
  const wrapper  = section.querySelector('#exhibition-slider');
  const cards    = track ? track.querySelectorAll('.exhibit-card') : [];
  const prevBtn  = section.querySelector('#exhibition-prev');
  const nextBtn  = section.querySelector('#exhibition-next');
  const dotsWrap = section.querySelector('.exhibition__pagination');
  const dots     = dotsWrap ? dotsWrap.querySelectorAll('.exhibition__dot') : [];

  if (!track || !cards.length) return;

  const AUTOPLAY_MS = 4500;
  let currentPage = 0;
  let autoplayTimer = null;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getCardsPerView() {
    const w = window.innerWidth;
    if (w <= 640)  return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function getTotalPages() {
    return Math.ceil(cards.length / getCardsPerView());
  }

  function goTo(page) {
    const totalPages  = getTotalPages();
    currentPage = Math.max(0, Math.min(page, totalPages - 1));

    const perView   = getCardsPerView();
    const gap       = 20;
    const cardWidth = cards[0].offsetWidth;
    const offset    = currentPage * perView * (cardWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;

    dots.forEach((dot, i) => {
      const active = i === currentPage;
      dot.classList.toggle('exhibition__dot--active', active);
      dot.setAttribute('aria-pressed', String(active));
    });

    if (prevBtn) prevBtn.disabled = currentPage === 0;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages - 1;
  }

  function nextPage() { goTo(currentPage + 1); }
  function prevPage() { goTo(currentPage - 1); }

  function startAutoplay() {
    stopAutoplay();
    if (prefersReduced) return;
    autoplayTimer = setInterval(() => {
      if (currentPage >= getTotalPages() - 1) goTo(0);
      else nextPage();
    }, AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
  }

  section.addEventListener('mouseenter', stopAutoplay);
  section.addEventListener('mouseleave', () => startAutoplay());
  section.addEventListener('focusin',    stopAutoplay);
  section.addEventListener('focusout',   (e) => {
    if (!section.contains(e.relatedTarget)) startAutoplay();
  });

  if (prevBtn) prevBtn.addEventListener('click', () => { prevPage(); startAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { nextPage(); startAutoplay(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startAutoplay(); });
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); startAutoplay(); }
    });
  });

  section.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prevPage(); startAutoplay(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextPage(); startAutoplay(); }
  });

  let startX = 0, isDragging = false;

  wrapper.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  wrapper.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) nextPage(); else prevPage();
      startAutoplay();
    }
  }, { passive: true });

  function rebuildDots() {
    if (!dotsWrap) return;
    const pages = getTotalPages();
    dotsWrap.innerHTML = '';
    for (let i = 0; i < pages; i++) {
      const btn = document.createElement('button');
      btn.className = 'exhibition__dot' + (i === currentPage ? ' exhibition__dot--active' : '');
      btn.setAttribute('aria-pressed', String(i === currentPage));
      btn.setAttribute('aria-label', `Highlight group ${i + 1} of ${pages}`);
      btn.addEventListener('click', () => { goTo(i); startAutoplay(); });
      dotsWrap.appendChild(btn);
    }
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      rebuildDots();
      goTo(0);
    }, 150);
  });

  track.style.transition = 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)';
  rebuildDots();
  goTo(0);
  startAutoplay();

})();
