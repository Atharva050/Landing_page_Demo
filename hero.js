(function () {
  'use strict';

  const section   = document.querySelector('.hero');
  if (!section) return;

  const slides      = section.querySelectorAll('.hero__slide');
  const dots        = section.querySelectorAll('.hero__dot');
  const prevBtn     = section.querySelector('#hero-prev');
  const nextBtn     = section.querySelector('#hero-next');
  const ppBtn       = section.querySelector('#hero-playpause');
  const progressBar = section.querySelector('#hero-progress-bar');
  const pauseIcon   = ppBtn && ppBtn.querySelector('.hero__icon-pause');
  const playIcon    = ppBtn && ppBtn.querySelector('.hero__icon-play');

  const TOTAL        = slides.length;
  const AUTOPLAY_MS  = 5500;
  let currentIndex   = 0;
  let autoplayTimer  = null;
  let progressTimer  = null;
  let isPlaying      = true;
  let isDragging     = false;
  let dragStartX     = 0;
  let dragStartY     = 0;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) isPlaying = false;

  function goTo(index, direction = 'next') {
    if (index === currentIndex) return;

    const leaving = slides[currentIndex];
    leaving.classList.remove('hero__slide--active');
    leaving.classList.add('hero__slide--exit');

    const onEnd = () => {
      leaving.classList.remove('hero__slide--exit');
      leaving.removeEventListener('transitionend', onEnd);
    };
    leaving.addEventListener('transitionend', onEnd);

    currentIndex = (index + TOTAL) % TOTAL;
    const entering = slides[currentIndex];
    entering.classList.add('hero__slide--active');

    dots.forEach((d, i) => {
      const active = i === currentIndex;
      d.classList.toggle('hero__dot--active', active);
      d.setAttribute('aria-selected', String(active));
    });

    updateProgressBar();
  }

  function next() { goTo(currentIndex + 1, 'next'); }
  function prev() { goTo(currentIndex - 1, 'prev'); }

  function updateProgressBar() {
    if (!progressBar) return;
    const pct = ((currentIndex + 1) / TOTAL) * 100;
    progressBar.style.height = pct + '%';
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isPlaying || prefersReduced) return;
    autoplayTimer = setInterval(next, AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function togglePlayPause() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      startAutoplay();
      ppBtn.setAttribute('aria-label', 'Pause autoplay');
      ppBtn.setAttribute('aria-pressed', 'false');
      if (pauseIcon) pauseIcon.style.display = '';
      if (playIcon)  playIcon.style.display  = 'none';
    } else {
      stopAutoplay();
      ppBtn.setAttribute('aria-label', 'Resume autoplay');
      ppBtn.setAttribute('aria-pressed', 'true');
      if (pauseIcon) pauseIcon.style.display = 'none';
      if (playIcon)  playIcon.style.display  = '';
    }
  }

  section.addEventListener('mouseenter', stopAutoplay);
  section.addEventListener('mouseleave', () => { if (isPlaying) startAutoplay(); });
  section.addEventListener('focusin',    stopAutoplay);
  section.addEventListener('focusout',   (e) => {
    if (!section.contains(e.relatedTarget) && isPlaying) startAutoplay();
  });

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); if (isPlaying) startAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); if (isPlaying) startAutoplay(); });
  if (ppBtn)   ppBtn.addEventListener('click', togglePlayPause);

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); if (isPlaying) startAutoplay(); });
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goTo(i);
        if (isPlaying) startAutoplay();
      }
    });
  });

  section.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        prev();
        if (isPlaying) startAutoplay();
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        next();
        if (isPlaying) startAutoplay();
        break;
    }
  });

  const SWIPE_THRESHOLD = 50;

  section.addEventListener('touchstart', (e) => {
    dragStartX = e.touches[0].clientX;
    dragStartY = e.touches[0].clientY;
    isDragging = true;
  }, { passive: true });

  section.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.changedTouches[0].clientX - dragStartX;
    const dy = e.changedTouches[0].clientY - dragStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
      if (dx < 0) next(); else prev();
      if (isPlaying) startAutoplay();
    }
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > SWIPE_THRESHOLD) {
      if (dy < 0) next(); else prev();
      if (isPlaying) startAutoplay();
    }
  }, { passive: true });

  section.addEventListener('mousedown', (e) => {
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    isDragging = true;
  });

  section.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(); else prev();
      if (isPlaying) startAutoplay();
    }
  });

  section.addEventListener('mouseleave', () => { isDragging = false; });

  updateProgressBar();
  startAutoplay();

})();
