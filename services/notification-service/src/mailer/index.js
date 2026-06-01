const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const SUBJECTS = {
  '30_day_warning': '⚠️ Fire Extinguisher Expiring in 30 Days',
  '7_day_warning':  '🚨 URGENT: Fire Extinguisher Expiring in 7 Days',
  expired:          '🔴 CRITICAL: Fire Extinguisher Has Expired',
};

const BODIES = {
  '30_day_warning': (name, days) =>
    `Dear ${name},\n\nYour fire extinguisher is due for renewal in ${days} days.\nPlease contact us to schedule a service or replacement to maintain compliance.\n\nFire Safety Management System`,
  '7_day_warning': (name, days) =>
    `Dear ${name},\n\nURGENT: Your fire extinguisher expires in ${days} days.\nImmediate action is required. Please contact us now.\n\nFire Safety Management System`,
  expired: (name) =>
    `Dear ${name},\n\nCRITICAL NOTICE: Your fire extinguisher has expired.\nThis is a safety violation. Please renew immediately.\nFailure to act may result in a report to the relevant authorities.\n\nFire Safety Management System`,
};

async function sendEmail({ to, clientName, type, daysLeft }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return;
  const subject = SUBJECTS[type] || 'Fire Safety Notice';
  const text = BODIES[type]?.(clientName, daysLeft) ?? 'Your fire extinguisher requires attention.';
  await transporter.sendMail({ from: process.env.EMAIL_FROM || 'Fire Safety System <noreply@example.com>', to, subject, text });
}

async function sendPoliceEmail({ client, escalationId, assetId }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.POLICE_EMAIL) return;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Fire Safety System <noreply@example.com>',
    to: process.env.POLICE_EMAIL,
    subject: '🚨 Fire Safety Violation Report — Authority Notification',
    text:
      `FIRE SAFETY VIOLATION REPORT\n` +
      `==============================\n\n` +
      `Escalation ID : ${escalationId}\n` +
      `Asset ID      : ${assetId}\n\n` +
      `Client Details:\n` +
      `  Name        : ${client.full_name}\n` +
      `  National ID : ${client.national_id}\n` +
      `  Phone       : ${client.phone}\n` +
      `  Email       : ${client.email || 'N/A'}\n` +
      `  Address     : ${client.address}\n\n` +
      `Violation: Fire extinguisher expired without renewal.\n\n` +
      `This is an automated report from the Fire Safety Management System.\n` +
      `Immediate action may be required.`,
  });
}

module.exports = { sendEmail, sendPoliceEmail };
