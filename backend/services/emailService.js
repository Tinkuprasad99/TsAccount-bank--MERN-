const nodemailer = require('nodemailer');

function getSmtpConfig() {
  const config = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM,
  };

  if (
    !config.host ||
    !Number.isInteger(config.port) ||
    !config.user ||
    !config.password ||
    !config.from
  ) {
    return null;
  }

  return config;
}

async function sendEmail({ to, subject, text }) {
  const config = getSmtpConfig();
  if (!config) {
    throw new Error('SMTP email settings are incomplete. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM.');
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: config.user, pass: config.password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  await transporter.sendMail({ from: config.from, to, subject, text });
}

module.exports = { sendEmail, isEmailConfigured: () => getSmtpConfig() !== null };
