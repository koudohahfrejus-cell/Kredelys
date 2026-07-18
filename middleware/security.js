/**
 * middleware/security.js
 * ------------------------------------------------------------
 * Bündelt alle sicherheitsrelevanten Middlewares:
 *  - Helmet (sichere HTTP-Header, CSP)
 *  - Rate Limiting (Schutz vor Spam / Brute-Force)
 *  - XSS-Bereinigung von Eingaben
 *  - CSRF-Schutz für das Kontaktformular
 * ------------------------------------------------------------
 */

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const xssClean = require('xss-clean');
const csurf = require('csurf');

// --- Helmet: sichere HTTP-Header + Content-Security-Policy ---
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
      fontSrc: ["'self'", 'fonts.gstatic.com'],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false,
});

// --- Rate Limiter: begrenzt Anfragen pro IP, schützt vor Spam ---
const formLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 Minuten
  max: Number(process.env.RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.',
  },
});

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

// --- CSRF-Schutz (Cookie-basiert) ---
const csrfProtection = csurf({
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
  },
});

// --- Honeypot-Feld gegen einfache Spam-Bots ---
function honeypotCheck(req, res, next) {
  if (req.body && req.body.website_url) {
    // Bots füllen versteckte Felder häufig automatisch aus
    console.warn('[Security] Honeypot ausgelöst – Anfrage blockiert.', req.ip);
    return res.status(400).json({ success: false, message: 'Ungültige Anfrage.' });
  }
  next();
}

module.exports = {
  helmetMiddleware,
  formLimiter,
  globalLimiter,
  xssClean,
  csrfProtection,
  honeypotCheck,
};
