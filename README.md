# Kredelys — Plattform für Kreditvermittlung

Professionelle Website für den deutschen Kreditvermittler **Kredelys**, gebaut mit
Node.js, Express und Vanilla JavaScript (MVC-Architektur).

## Setup

```bash
npm install
cp .env.example .env
# .env mit echten SMTP-Zugangsdaten und Werten befüllen
npm start
# Entwicklung mit Auto-Reload:
npm run dev
```

Der Server läuft standardmäßig auf `http://localhost:3000`.

## Struktur

```
kredelys/
├── server.js              # Einstiegspunkt, Middleware, Routing
├── config/mail.js         # Nodemailer-Transporter (SMTP)
├── routes/contact.js      # API-Route für das Kreditformular
├── controllers/           # Geschäftslogik (E-Mail-Versand)
├── middleware/             # Validierung & Sicherheit
├── public/                # CSS, JS, Bilder (statisch ausgeliefert)
└── views/                 # HTML-Seiten
```

## E-Mail-Versand konfigurieren

Der Versand erfolgt über **Nodemailer** und einen SMTP-Server Ihrer Wahl
(z. B. Ihr Hosting-Provider, SendGrid, Mailgun, Amazon SES ...). Tragen Sie die
Zugangsdaten in `.env` ein (siehe `.env.example`). Nach jeder Formularübermittlung
werden zwei E-Mails versendet:

1. Eine Bestätigung an den Kunden
2. Eine detaillierte Benachrichtigung mit allen Antragsdaten an `kontakt@kredelys.com`

## CSS &amp; JS: deux façons d'ouvrir le site

Les fichiers `css/` et `js/` existent à **deux endroits** :

- `public/css/`, `public/js/` — utilisés par le serveur Express (`server.js`) lorsque le site tourne via `npm start`
- `views/css/`, `views/js/` — copies identiques, nécessaires pour que les pages s'affichent correctement même en ouvrant un fichier `.html` **directement en double-clic** dans le navigateur (sans passer par le serveur)

⚠️ Si vous modifiez le CSS ou le JS, pensez à répercuter le changement dans les **deux** dossiers (ou supprimez `views/css` et `views/js` si vous n'ouvrez le site que via `npm start`).

## Sicherheit

- **Helmet** für sichere HTTP-Header und eine Content-Security-Policy
- **express-rate-limit** gegen Spam und Brute-Force
- **express-validator** für serverseitige Validierung aller Formularfelder
- **CSRF-Schutz** (csurf) für das Kontaktformular
- **xss-clean** zur Bereinigung von Nutzereingaben
- Honeypot-Feld als zusätzlicher Spam-Schutz

## Wichtiger Hinweis zu Impressum, Datenschutz &amp; AGB

Die Rechtstexte unter `views/impressum.html`, `views/datenschutz.html` und
`views/agb.html` sind **Vorlagen** mit Platzhaltern (Handelsregisternummer,
Geschäftsführung, Aufsichtsbehörde etc.). Bitte lassen Sie diese vor dem
Live-Gang durch eine Rechtsanwältin bzw. einen Rechtsanwalt prüfen und mit den
tatsächlichen Unternehmensdaten von Kredelys vervollständigen — insbesondere
die Erlaubnis nach § 34c GewO für die gewerbsmäßige Darlehensvermittlung.

## Deployment

1. `npm install --production`
2. Umgebungsvariablen setzen (`.env` oder Hosting-Panel)
3. `npm start` (z. B. hinter einem Reverse-Proxy wie nginx, mit TLS-Zertifikat)
4. `BASE_URL` in `.env` auf die produktive Domain setzen (wichtig für CORS,
   Sitemap und robots.txt)
