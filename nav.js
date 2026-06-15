(function () {
  'use strict';

  const toggle  = document.querySelector('.site-header__nav-toggle');
  const nav     = document.querySelector('#primary-nav');
  const header  = document.querySelector('.site-header');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('site-header__nav--open', !expanded);
      if (!expanded) {
        const firstLink = nav.querySelector('a, button');
        if (firstLink) firstLink.focus();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('site-header__nav--open');
        toggle.focus();
      }
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('site-header__nav--open');
      });
    });

    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('site-header__nav--open');
      }
    });
  }

  if (header) {
    const onScroll = () => {
      header.classList.toggle('site-header--scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offsetTop = target.getBoundingClientRect().top + window.scrollY;
      const headerH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
      window.scrollTo({ top: offsetTop - headerH - 16, behavior: 'smooth' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  const form = document.querySelector('.register-form');
  if (form) {
    const inputs = form.querySelectorAll('[required]');

    inputs.forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') validateField(input);
      });
    });

    function validateField(input) {
      const group = input.closest('.register-form__group');
      let error   = group ? group.querySelector('.register-form__error') : null;

      let message = '';
      if (!input.value.trim()) {
        message = 'This field is required.';
      } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        message = 'Please enter a valid email address.';
      }

      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (!error && group) {
          error = document.createElement('p');
          error.className = 'register-form__error';
          error.id = input.id + '-error';
          error.style.cssText = 'font-size:0.75rem;color:#c94e2f;margin-top:0.25rem;';
          group.appendChild(error);
          input.setAttribute('aria-describedby', error.id);
        }
        if (error) error.textContent = message;
      } else {
        input.removeAttribute('aria-invalid');
        if (error) error.remove();
        input.removeAttribute('aria-describedby');
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let hasErrors = false;
      inputs.forEach((input) => {
        validateField(input);
        if (input.getAttribute('aria-invalid') === 'true') hasErrors = true;
      });

      if (!hasErrors) {
        const submitBtn = form.querySelector('.register-form__submit');
        const original  = submitBtn.textContent;
        submitBtn.textContent = '✓ You\'re registered!';
        submitBtn.disabled = true;
        submitBtn.style.background = '#2E8B57';
        submitBtn.style.borderColor = '#2E8B57';

        setTimeout(() => {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
          submitBtn.style.background = '';
          submitBtn.style.borderColor = '';
          form.reset();
        }, 4000);
      }
    });
  }

})();
