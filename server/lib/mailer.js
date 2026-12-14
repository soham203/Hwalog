// Sends email through any SMTP account (see SMTP_* in .env.example).

const nodemailer = require("nodemailer");

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;

exports.isMailConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const port = Number(SMTP_PORT) || 465;
const transport =
  exports.isMailConfigured &&
  nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // other ports upgrade to TLS after connecting
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

exports.sendPasswordReset = (to, link) =>
  transport.sendMail({
    from: MAIL_FROM || `HwaLog <${SMTP_USER}>`,
    to,
    subject: "Reset your HwaLog password",
    text: [
      "Someone asked to reset the password for your HwaLog account.",
      "",
      "Choose a new password here. The link works once, for one hour:",
      link,
      "",
      "If this wasn't you, ignore this email. Your password stays the same.",
    ].join("\n"),
  });
