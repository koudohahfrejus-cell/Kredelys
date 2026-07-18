/**
 * animations.js — Kredelys
 * Scroll-Reveal-Animationen, animierte Zähler, leichter Parallax-Effekt
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Scroll-Reveal via IntersectionObserver ----------
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el, index) => {
      // sanfter Stagger-Effekt innerhalb einer Sektion
      const staggerIndex = Number(el.dataset.staggerIndex) || (index % 4);
      el.style.setProperty('--delay', `${staggerIndex * 0.08}s`);
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Animierte Zähler (Statistiken) ----------
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.counter);
      const suffix = el.dataset.counterSuffix || '';
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
        const value = target * eased;
        el.textContent =
          (target % 1 === 0 ? Math.round(value) : value.toFixed(1)).toLocaleString('de-DE') + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  }

  // ---------- Leichter Parallax-Effekt im Hero ----------
  const parallaxEls = document.querySelectorAll('.parallax-el');
  if (parallaxEls.length && !prefersReducedMotion) {
    window.addEventListener(
      'scroll',
      () => {
        const scrolled = window.scrollY;
        parallaxEls.forEach((el) => {
          const speed = parseFloat(el.dataset.speed) || 0.15;
          el.style.transform = `translateY(${scrolled * speed}px)`;
        });
      },
      { passive: true }
    );
  }
})();
