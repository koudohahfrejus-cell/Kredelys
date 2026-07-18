/**
 * controllers/contactController.js
 * ------------------------------------------------------------
 * Verarbeitet die Übermittlung des Kreditantragsformulars:
 *  1. Bestätigungs-E-Mail an den Kunden
 *  2. Detaillierte Benachrichtigung an das Kredelys-Team
 * ------------------------------------------------------------
 */

const transporter = require('../config/mail');

function formatCurrency(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return num.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
}

function formatDate(value) {
  try {
    return new Date(value).toLocaleDateString('de-DE');
  } catch {
    return value;
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function submitContactForm(req, res) {
  const data = req.body;
  const now = new Date();
  const timestamp = now.toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' });

  try {
    // ---------- 1. Bestätigungs-E-Mail an den Kunden ----------
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: data.email,
      subject: 'Ihre Kreditanfrage wurde erfolgreich übermittelt',
      text:
        `Guten Tag ${data.vorname},\n\n` +
        `vielen Dank für Ihre Anfrage bei Kredelys.\n\n` +
        `Wir haben Ihre Kreditanfrage erfolgreich erhalten.\n` +
        `Unser Team wird Ihre Anfrage schnellstmöglich bearbeiten und sich mit Ihnen in Verbindung setzen.\n\n` +
        `Vielen Dank für Ihr Vertrauen.\n\n` +
        `Mit freundlichen Grüßen\nKredelys`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0B1F3A;">
          <div style="background:#0B1F3A; padding: 24px; text-align:center;">
            <span style="color:#ffffff; font-size:22px; font-weight:bold; letter-spacing:1px;">KREDELYS</span>
          </div>
          <div style="padding: 32px; background:#ffffff;">
            <h2 style="color:#0B1F3A;">Guten Tag ${escapeHtml(data.vorname)},</h2>
            <p>vielen Dank für Ihre Anfrage bei <strong>Kredelys</strong>.</p>
            <p>Wir haben Ihre Kreditanfrage erfolgreich erhalten. Unser Team wird Ihre Anfrage schnellstmöglich bearbeiten und sich mit Ihnen in Verbindung setzen.</p>
            <p>Vielen Dank für Ihr Vertrauen.</p>
            <p style="margin-top:32px;">Mit freundlichen Grüßen<br><strong>Ihr Kredelys-Team</strong></p>
          </div>
          <div style="background:#F4F6F8; padding:16px; text-align:center; font-size:12px; color:#667085;">
            Kredelys – Ihr Kreditvermittler in Deutschland
          </div>
        </div>
      `,
    });

    // ---------- 2. Interne Benachrichtigung mit allen Formulardaten ----------
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO_INTERNAL,
      replyTo: data.email,
      subject: `Neue Kreditanfrage – ${data.vorname} ${data.nachname}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin:0 auto;">
          <h2 style="color:#0B1F3A;">Neue Kreditanfrage über die Webseite</h2>
          <p style="color:#667085;">Eingegangen am ${timestamp}</p>

          <h3 style="color:#0B1F3A; border-bottom:2px solid #1FA97A; padding-bottom:4px;">Persönliche Angaben</h3>
          <table cellpadding="6" style="width:100%; border-collapse:collapse;">
            <tr><td><strong>Vorname:</strong></td><td>${escapeHtml(data.vorname)}</td></tr>
            <tr><td><strong>Nachname:</strong></td><td>${escapeHtml(data.nachname)}</td></tr>
            <tr><td><strong>Geburtsdatum:</strong></td><td>${formatDate(data.geburtsdatum)}</td></tr>
            <tr><td><strong>Telefon:</strong></td><td>${escapeHtml(data.telefon)}</td></tr>
            <tr><td><strong>E-Mail:</strong></td><td>${escapeHtml(data.email)}</td></tr>
            <tr><td><strong>Adresse:</strong></td><td>${escapeHtml(data.adresse)}</td></tr>
          </table>

          <h3 style="color:#0B1F3A; border-bottom:2px solid #1FA97A; padding-bottom:4px;">Berufliche Situation</h3>
          <table cellpadding="6" style="width:100%; border-collapse:collapse;">
            <tr><td><strong>Beruf:</strong></td><td>${escapeHtml(data.beruf)}</td></tr>
            <tr><td><strong>Arbeitgeber:</strong></td><td>${escapeHtml(data.arbeitgeber)}</td></tr>
            <tr><td><strong>Monatliches Einkommen:</strong></td><td>${formatCurrency(data.einkommen)}</td></tr>
            <tr><td><strong>Beschäftigungsdauer:</strong></td><td>${escapeHtml(data.beschaeftigungsdauer)}</td></tr>
          </table>

          <h3 style="color:#0B1F3A; border-bottom:2px solid #1FA97A; padding-bottom:4px;">Kreditinformationen</h3>
          <table cellpadding="6" style="width:100%; border-collapse:collapse;">
            <tr><td><strong>Kreditart:</strong></td><td>${escapeHtml(data.kreditart)}</td></tr>
            <tr><td><strong>Kreditbetrag:</strong></td><td>${formatCurrency(data.kreditbetrag)}</td></tr>
            <tr><td><strong>Laufzeit:</strong></td><td>${escapeHtml(String(data.laufzeit))} Monate</td></tr>
            <tr><td><strong>Verwendungszweck:</strong></td><td>${escapeHtml(data.verwendungszweck)}</td></tr>
          </table>

          <h3 style="color:#0B1F3A; border-bottom:2px solid #1FA97A; padding-bottom:4px;">Finanzielle Situation</h3>
          <table cellpadding="6" style="width:100%; border-collapse:collapse;">
            <tr><td><strong>Laufende Kredite:</strong></td><td>${formatCurrency(data.laufendeKredite || 0)}</td></tr>
            <tr><td><strong>Monatliche Ausgaben:</strong></td><td>${formatCurrency(data.monatlicheAusgaben)}</td></tr>
            <tr><td><strong>Bank:</strong></td><td>${escapeHtml(data.bank)}</td></tr>
          </table>

          <p style="margin-top:24px; color:#667085; font-size:12px;">
            Diese Anfrage wurde automatisch über das Kontaktformular auf kredelys.com generiert.
          </p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: 'Ihre Anfrage wurde erfolgreich übermittelt.',
      redirect: '/success.html',
    });
  } catch (error) {
    console.error('[Contact] Fehler beim E-Mail-Versand:', error.message);
    return res.status(500).json({
      success: false,
      message:
        'Beim Versenden Ihrer Anfrage ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder kontaktieren Sie uns telefonisch.',
    });
  }
}

module.exports = { submitContactForm };
