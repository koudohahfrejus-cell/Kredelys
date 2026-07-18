/**
 * form.js — Kredelys
 * Mehrstufiges Kreditantragsformular: Navigation zwischen Schritten,
 * Fortschrittsbalken, Live-Validierung und Übermittlung an die API.
 */
(function () {
  'use strict';

  const form = document.getElementById('kredit-form');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.form-step'));
  const progressFill = document.querySelector('.form-progress-fill');
  const progressLabel = document.querySelector('.form-progress-label');
  const stepNavItems = Array.from(document.querySelectorAll('.form-steps-nav .step-nav-item'));
  const submitBtn = document.getElementById('form-submit-btn');
  const formFeedback = document.getElementById('form-feedback');

  let currentStep = 0;

  function updateProgress() {
    const pct = ((currentStep + 1) / steps.length) * 100;
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressLabel) {
      progressLabel.textContent = `Schritt ${currentStep + 1} von ${steps.length}`;
    }
    stepNavItems.forEach((item, i) => {
      item.classList.toggle('is-active', i === currentStep);
      item.classList.toggle('is-done', i < currentStep);
    });
  }

  function showStep(index) {
    steps.forEach((step, i) => {
      step.style.display = i === index ? 'grid' : 'none';
      if (i === index) {
        step.setAttribute('data-reveal', 'up');
        requestAnimationFrame(() => step.classList.add('is-visible'));
      }
    });
    currentStep = index;
    updateProgress();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function validateStep(index) {
    const step = steps[index];
    const fields = step.querySelectorAll('input, select, textarea');
    let valid = true;

    fields.forEach((field) => {
      clearFieldError(field);
      if (!field.checkValidity()) {
        valid = false;
        showFieldError(field, field.validationMessage || 'Bitte überprüfen Sie dieses Feld.');
      }
    });

    return valid;
  }

  function showFieldError(field, message) {
    field.classList.add('is-invalid');
    const wrapper = field.closest('.form-field');
    if (!wrapper) return;
    let errorEl = wrapper.querySelector('.field-error');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'field-error';
      wrapper.appendChild(errorEl);
    }
    errorEl.textContent = message;
  }

  function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const wrapper = field.closest('.form-field');
    const errorEl = wrapper && wrapper.querySelector('.field-error');
    if (errorEl) errorEl.remove();
  }

  // ---------- Navigation zwischen Schritten ----------
  form.querySelectorAll('[data-step-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      if (currentStep < steps.length - 1) showStep(currentStep + 1);
    });
  });

  form.querySelectorAll('[data-step-prev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (currentStep > 0) showStep(currentStep - 1);
    });
  });

  // ---------- Live-Validierung bei Eingabe ----------
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('blur', () => {
      if (field.checkValidity()) {
        clearFieldError(field);
      } else {
        showFieldError(field, field.validationMessage || 'Bitte überprüfen Sie dieses Feld.');
      }
    });
  });

  // ---------- Vorausfüllen aus URL-Parametern (vom Kreditrechner) ----------
  const urlParams = new URLSearchParams(window.location.search);
  const betragField = form.querySelector('[name="kreditbetrag"]');
  const laufzeitField = form.querySelector('[name="laufzeit"]');
  if (betragField && urlParams.get('betrag')) betragField.value = urlParams.get('betrag');
  if (laufzeitField && urlParams.get('laufzeit')) laufzeitField.value = urlParams.get('laufzeit');

  // ---------- Formular absenden ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span> Wird gesendet...';
    if (formFeedback) formFeedback.textContent = '';

    try {
      const csrfRes = await fetch('/api/kontakt/csrf-token');
      const { csrfToken } = await csrfRes.json();

      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());

      const response = await fetch('/api/kontakt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CSRF-Token': csrfToken,
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        window.location.href = result.redirect || 'success.html';
      } else {
        if (formFeedback) {
          formFeedback.textContent = result.message || 'Es ist ein Fehler aufgetreten.';
          formFeedback.classList.add('is-error');
        }
        if (Array.isArray(result.errors)) {
          result.errors.forEach((err) => {
            const field = form.querySelector(`[name="${err.field}"]`);
            if (field) showFieldError(field, err.message);
          });
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    } catch (err) {
      console.error('[Formular] Übermittlungsfehler:', err);
      if (formFeedback) {
        formFeedback.textContent =
          'Verbindungsfehler. Bitte überprüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.';
        formFeedback.classList.add('is-error');
      }
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  showStep(0);
})();
