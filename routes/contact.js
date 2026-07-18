/**
 * routes/contact.js
 * ------------------------------------------------------------
 * Route für die Übermittlung des Kreditantragsformulars.
 * ------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const { submitContactForm } = require('../controllers/contactController');
const { contactFormRules, handleValidationErrors } = require('../middleware/validation');
const { formLimiter, honeypotCheck, csrfProtection } = require('../middleware/security');

// GET: liefert ein frisches CSRF-Token für das Formular
router.get('/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// POST: verarbeitet die Formulardaten
router.post(
  '/',
  formLimiter,
  csrfProtection,
  honeypotCheck,
  contactFormRules,
  handleValidationErrors,
  submitContactForm
);

module.exports = router;
