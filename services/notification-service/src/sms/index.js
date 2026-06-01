const twilio = require('twilio');

let _client;
function getClient() {
  if (!_client) _client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  return _client;
}

const SMS_BODIES = {
  '30_day_warning': (name, days) =>
    `Hi ${name}, your fire extinguisher expires in ${days} days. Please renew to stay compliant. - Fire Safety System`,
  '7_day_warning': (name, days) =>
    `URGENT ${name}: your fire extinguisher expires in only ${days} days. Act immediately! - Fire Safety System`,
  expired: (name) =>
    `CRITICAL ${name}: your fire extinguisher has EXPIRED. Renew immediately or authorities will be notified. - Fire Safety System`,
};

async function sendSMS({ to, clientName, type, daysLeft }) {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_FROM_NUMBER) return;
  const body = SMS_BODIES[type]?.(clientName, daysLeft) ?? 'Your fire extinguisher requires attention. - Fire Safety System';
  await getClient().messages.create({ body, from: process.env.TWILIO_FROM_NUMBER, to });
}

async function sendPoliceSMS({ client, escalationId }) {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.POLICE_PHONE || !process.env.TWILIO_FROM_NUMBER) return;
  const body =
    `FIRE SAFETY VIOLATION: ${client.full_name} (NID: ${client.national_id}, Phone: ${client.phone}, ` +
    `Address: ${client.address}) has an expired fire extinguisher. Escalation ID: ${escalationId}. ` +
    `Immediate action required. - Fire Safety System`;
  await getClient().messages.create({ body, from: process.env.TWILIO_FROM_NUMBER, to: process.env.POLICE_PHONE });
}

module.exports = { sendSMS, sendPoliceSMS };
