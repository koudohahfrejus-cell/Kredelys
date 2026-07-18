/**
 * config/mail.js
 * ------------------------------------------------------------
 * Zentrale Konfiguration für den E-Mail-Versand (Nodemailer).
 * Der Transporter wird einmal erstellt und in den Controllern
 * wiederverwendet, um bei jeder Anfrage neue SMTP-Verbindungen
 * zu vermeiden.
 * ------------------------------------------------------------
 */

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true für Port 465, false für 587/25
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verbindung beim Serverstart prüfen (nur Warnung, kein Absturz)
transporter.verify((error) => {
  if (error) {
    console.warn('[Mail] SMTP-Verbindung konnte nicht verifiziert werden:', error.message);
  } else {
    console.log('[Mail] SMTP-Server bereit für den E-Mail-Versand.');
  }
});

module.exports = transporter;
