/**
 * server.js
 * ------------------------------------------------------------
 * Einstiegspunkt der Kredelys-Plattform.
 * Express-Server mit MVC-Architektur, Sicherheits-Middleware
 * und statischem Ausliefern der Webseiten.
 * ------------------------------------------------------------
 */

require('dotenv').config();

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const cors = require('cors');

const {
  helmetMiddleware,
  globalLimiter,
  xssClean,
} = require('./middleware/security');

const contactRoutes = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Grundlegende Middleware ---
app.use(compression()); // Gzip-Kompression für schnellere Ladezeiten
app.use(helmetMiddleware); // Sichere HTTP-Header + CSP
app.use(cors({ origin: process.env.BASE_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());
app.use(xssClean()); // Bereinigt Eingaben von potenziellem XSS-Code
app.use(globalLimiter); // Globales Rate Limiting

// --- Statische Dateien (CSS, JS, Bilder, HTML-Seiten) ---
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, 'views')));

// --- SEO: robots.txt & sitemap.xml ---
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nSitemap: ${process.env.BASE_URL || ''}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const base = process.env.BASE_URL || '';
  const pages = [
    '', 'kredite', 'privatkredit', 'autokredit', 'umschuldung',
    'versicherungen', 'formular', 'faq', 'kontakt',
    'impressum', 'datenschutz', 'agb',
  ];
  const urls = pages
    .map((p) => `<url><loc>${base}/${p === '' ? '' : p + '.html'}</loc></url>`)
    .join('\n');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
  );
});

// --- API-Routen ---
app.use('/api/kontakt', contactRoutes);

// --- Root: Startseite ---
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// --- 404-Fehlerseite ---
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', 'index.html'));
});

// --- Zentrale Fehlerbehandlung + Journalisierung ---
app.use((err, req, res, next) => {
  console.error(`[Error] ${new Date().toISOString()} –`, err.message);

  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({
      success: false,
      message: 'Sicherheitsprüfung fehlgeschlagen. Bitte laden Sie die Seite neu.',
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: 'Ein interner Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.',
  });
});

app.listen(PORT, () => {
  console.log(`[Kredelys] Server läuft auf Port ${PORT} (${process.env.NODE_ENV || 'development'})`);
});

module.exports = app;
