/**
 * slider.js — Kredelys
 * Live-Kreditrechner: Range-Slider für Betrag & Laufzeit
 * mit sofortiger Berechnung der monatlichen Rate.
 */
(function () {
  'use strict';

  const amountSlider = document.getElementById('calc-amount');
  const durationSlider = document.getElementById('calc-duration');
  const amountValue = document.getElementById('calc-amount-value');
  const durationValue = document.getElementById('calc-duration-value');
  const monthlyValue = document.getElementById('calc-monthly-value');

  if (!amountSlider || !durationSlider) return;

  // Repräsentativer effektiver Jahreszins zur Veranschaulichung
  const ANNUAL_RATE = 0.0489;

  function formatEuro(value) {
    return value.toLocaleString('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    });
  }

  function calculateMonthlyRate(amount, months) {
    const monthlyRate = ANNUAL_RATE / 12;
    if (monthlyRate === 0) return amount / months;
    const rate =
      (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
    return rate;
  }

  function updateCalculator() {
    const amount = Number(amountSlider.value);
    const duration = Number(durationSlider.value);
    const monthly = calculateMonthlyRate(amount, duration);

    amountValue.textContent = formatEuro(amount);
    durationValue.textContent = `${duration} Monate`;
    monthlyValue.textContent = formatEuro(Math.round(monthly));

    // Slider-Füllstand visuell aktualisieren
    [amountSlider, durationSlider].forEach((slider) => {
      const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
      slider.style.background = `linear-gradient(90deg, var(--color-green-500) ${pct}%, var(--color-gray-100) ${pct}%)`;
    });
  }

  amountSlider.addEventListener('input', updateCalculator);
  durationSlider.addEventListener('input', updateCalculator);
  updateCalculator();

  // "Jetzt Kredit beantragen" mit vorausgefüllten Werten verlinken
  const calcCta = document.getElementById('calc-cta');
  if (calcCta) {
    calcCta.addEventListener('click', () => {
      const params = new URLSearchParams({
        betrag: amountSlider.value,
        laufzeit: durationSlider.value,
      });
      window.location.href = `formular.html?${params.toString()}`;
    });
  }
})();
