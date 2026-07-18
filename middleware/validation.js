/**
 * middleware/validation.js
 * ------------------------------------------------------------
 * Serverseitige Validierung aller Formularfelder mit
 * express-validator. Ergänzt die clientseitige Validierung
 * (public/js/form.js) – niemals nur dem Client vertrauen.
 * ------------------------------------------------------------
 */

const { body, validationResult } = require('express-validator');

const germanPhoneRegex = /^(\+49|0)[1-9][0-9\s\-\/]{6,14}$/;

const contactFormRules = [
  // Persönliche Angaben
  body('vorname')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihren Vornamen an.')
    .isLength({ min: 2, max: 60 }).withMessage('Der Vorname muss zwischen 2 und 60 Zeichen lang sein.')
    .matches(/^[a-zA-ZäöüÄÖÜß\-\s]+$/).withMessage('Der Vorname enthält ungültige Zeichen.'),

  body('nachname')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihren Nachnamen an.')
    .isLength({ min: 2, max: 60 }).withMessage('Der Nachname muss zwischen 2 und 60 Zeichen lang sein.')
    .matches(/^[a-zA-ZäöüÄÖÜß\-\s]+$/).withMessage('Der Nachname enthält ungültige Zeichen.'),

  body('geburtsdatum')
    .notEmpty().withMessage('Bitte geben Sie Ihr Geburtsdatum an.')
    .isISO8601().withMessage('Bitte geben Sie ein gültiges Datum an.')
    .custom((value) => {
      const age = (Date.now() - new Date(value).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      if (age < 18) throw new Error('Sie müssen mindestens 18 Jahre alt sein.');
      if (age > 100) throw new Error('Bitte überprüfen Sie das eingegebene Geburtsdatum.');
      return true;
    }),

  body('telefon')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihre Telefonnummer an.')
    .matches(germanPhoneRegex).withMessage('Bitte geben Sie eine gültige deutsche Telefonnummer an.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihre E-Mail-Adresse an.')
    .isEmail().withMessage('Bitte geben Sie eine gültige E-Mail-Adresse an.')
    .normalizeEmail(),

  body('adresse')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihre Adresse an.')
    .isLength({ min: 5, max: 200 }).withMessage('Die Adresse ist zu kurz oder zu lang.'),

  // Berufliche Situation
  body('beruf')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihren Beruf an.')
    .isLength({ min: 2, max: 100 }),

  body('arbeitgeber')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihren Arbeitgeber an.')
    .isLength({ min: 2, max: 150 }),

  body('einkommen')
    .notEmpty().withMessage('Bitte geben Sie Ihr monatliches Einkommen an.')
    .isFloat({ min: 0, max: 1000000 }).withMessage('Bitte geben Sie ein gültiges Einkommen an.'),

  body('beschaeftigungsdauer')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihre Beschäftigungsdauer an.'),

  // Kreditinformationen
  body('kreditart')
    .trim()
    .notEmpty().withMessage('Bitte wählen Sie eine Kreditart aus.'),

  body('kreditbetrag')
    .notEmpty().withMessage('Bitte geben Sie den gewünschten Kreditbetrag an.')
    .isFloat({ min: 500, max: 500000 }).withMessage('Der Kreditbetrag muss zwischen 500 € und 500.000 € liegen.'),

  body('laufzeit')
    .notEmpty().withMessage('Bitte geben Sie die gewünschte Laufzeit an.')
    .isInt({ min: 6, max: 120 }).withMessage('Die Laufzeit muss zwischen 6 und 120 Monaten liegen.'),

  body('verwendungszweck')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie den Verwendungszweck an.')
    .isLength({ max: 500 }),

  // Finanzielle Situation
  body('laufendeKredite')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0, max: 1000000 }).withMessage('Bitte geben Sie einen gültigen Betrag an.'),

  body('monatlicheAusgaben')
    .notEmpty().withMessage('Bitte geben Sie Ihre monatlichen Ausgaben an.')
    .isFloat({ min: 0, max: 1000000 }).withMessage('Bitte geben Sie einen gültigen Betrag an.'),

  body('bank')
    .trim()
    .notEmpty().withMessage('Bitte geben Sie Ihre Bank an.'),

  // DSGVO-Einwilligung
  body('dsgvo')
    .custom((value) => value === 'on' || value === true || value === 'true')
    .withMessage('Bitte stimmen Sie der Datenschutzerklärung zu.'),
];

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Bitte überprüfen Sie Ihre Angaben.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = { contactFormRules, handleValidationErrors };
