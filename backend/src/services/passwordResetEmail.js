import nodemailer from 'nodemailer';

const smtpSettings = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, FRONTEND_URL } = process.env;
  const port = Number(SMTP_PORT || 587);
  if (
    !SMTP_HOST ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !SMTP_FROM ||
    !FRONTEND_URL
  ) {
    return null;
  }
  return { host: SMTP_HOST, port, user: SMTP_USER, pass: SMTP_PASS, from: SMTP_FROM, frontendUrl: FRONTEND_URL };
};

export const isPasswordResetEmailConfigured = () => smtpSettings() !== null;

export const sendPasswordResetEmail = async (email, token) => {
  const settings = smtpSettings();
  if (!settings) {
    throw new Error('Password reset SMTP settings are incomplete');
  }

  const resetUrl = new URL('/reset-password', settings.frontendUrl);
  resetUrl.searchParams.set('token', token);

  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.port === 465,
    auth: { user: settings.user, pass: settings.pass }
  });

  await transporter.sendMail({
    from: settings.from,
    to: email,
    subject: 'Reset your SkyCast password',
    text: `Use this link within one hour to reset your SkyCast password: ${resetUrl.href}`,
    html: `<p>Use this link within one hour to reset your SkyCast password:</p><p><a href="${resetUrl.href}">Reset password</a></p>`
  });
};
