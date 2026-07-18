/**
 * app.js — Kredelys
 * Grundlegende UI-Interaktionen: Navigation, Header, FAQ, Footer
 */
(function () {
  'use strict';

  // ---------- Mobile-Navigation ----------
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('is-open');
      navToggle.classList.toggle('is-active');
      navToggle.setAttribute(
        'aria-expanded',
        navLinks.classList.contains('is-open') ? 'true' : 'false'
      );
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('is-open'));
    });
  }

  // ---------- Header: Hintergrund beim Scrollen ----------
  const header = document.querySelector('.site-header');
  if (header) {
    const toggleHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    toggleHeaderState();
    window.addEventListener('scroll', toggleHeaderState, { passive: true });
  }

  // ---------- Scroll-Fortschrittsbalken ----------
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    window.addEventListener(
      'scroll',
      () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = pct + '%';
      },
      { passive: true }
    );
  }

  // ---------- FAQ-Akkordeon ----------
  document.querySelectorAll('.faq-item').forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      item.closest('.faq-list')
        .querySelectorAll('.faq-item')
        .forEach((el) => el.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
    });
  });

  // ---------- Erklärvideo: Play/Pause + Fallback ----------
  const videoShell = document.querySelector('.video-shell');
  const video = document.getElementById('explainer-video');
  const playBtn = document.getElementById('video-play-btn');

  if (videoShell && video && playBtn) {
    // Falls keine Videodatei hinterlegt ist, Video ausblenden und stattdessen
    // das Poster-Bild als Hintergrund anzeigen (kein toter Player-Rahmen)
    video.addEventListener('error', () => {
      video.style.display = 'none';
      const poster = video.getAttribute('poster');
      if (poster) {
        videoShell.style.backgroundImage = `url('${poster}')`;
        videoShell.style.backgroundSize = 'cover';
        videoShell.style.backgroundPosition = 'center';
      }
    });

    playBtn.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(() => {});
        videoShell.classList.add('is-playing');
      } else {
        video.pause();
        videoShell.classList.remove('is-playing');
      }
    });

    video.addEventListener('click', () => {
      if (!video.paused) {
        video.pause();
        videoShell.classList.remove('is-playing');
      }
    });

    video.addEventListener('ended', () => videoShell.classList.remove('is-playing'));
  }

  // ---------- Footer: aktuelles Jahr ----------
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
