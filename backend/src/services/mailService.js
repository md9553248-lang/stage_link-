const nodemailer = require("nodemailer");
const env = require("../config/env");

const transport = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.password } : undefined,
    })
  : null;

// Ne lève jamais d'erreur : un e-mail en panne ne doit pas bloquer une inscription.
async function sendMail({ to, subject, text }) {
  try {
    if (!transport) {
      if (env.isProduction) console.warn("E-mail non envoyé : SMTP_HOST n'est pas configuré.");
      else console.log(`\n--- E-MAIL (mode développement) ---\nÀ : ${to}\nObjet : ${subject}\n${text}\n---\n`);
      return false;
    }
    await transport.sendMail({ from: env.smtp.from, to, subject, text });
    return true;
  } catch (err) {
    console.error("Échec de l'envoi d'e-mail :", err.message);
    return false;
  }
}

module.exports = { sendMail, isMailConfigured: !!transport };
