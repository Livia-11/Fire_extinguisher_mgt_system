const router = require('express').Router();
const axios = require('axios');
const pool = require('../db');
const { sendEmail, sendPoliceEmail } = require('../mailer');
const { sendSMS, sendPoliceSMS } = require('../sms');

const CLIENT_SERVICE_URL = process.env.CLIENT_SERVICE_URL || 'http://localhost:3002';
const ESCALATION_SERVICE_URL = process.env.ESCALATION_SERVICE_URL || 'http://localhost:3005';

// Fire-and-forget police alert (email + SMS)
function alertPolice(client, escalationId, assetId) {
  sendPoliceEmail({ client, escalationId, assetId })
    .catch((err) => console.error('[notification-service] Police email failed:', err.message));
  sendPoliceSMS({ client, escalationId })
    .catch((err) => console.error('[notification-service] Police SMS failed:', err.message));
}

// GET /notifications
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM notifications ORDER BY sent_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /notifications/unseen  — dashboard unacknowledged alerts
router.get('/unseen', async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM notifications WHERE status = 'sent' ORDER BY sent_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /notifications/client/:clientId
router.get('/client/:clientId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM notifications WHERE client_id = $1 ORDER BY sent_at DESC',
      [req.params.clientId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /notifications/send  — called by asset-service cron
router.post('/send', async (req, res) => {
  const { client_id, asset_id, type, days_left = 0 } = req.body;
  if (!client_id || !asset_id || !type) {
    return res.status(400).json({ error: 'client_id, asset_id and type are required' });
  }

  try {
    const { data: client } = await axios.get(`${CLIENT_SERVICE_URL}/clients/${client_id}`);

    // Persist notification record
    const { rows } = await pool.query(
      `INSERT INTO notifications (client_id, asset_id, type, channel) VALUES ($1, $2, $3, 'email') RETURNING *`,
      [client_id, asset_id, type]
    );
    const notification = rows[0];

    // Notify client — email + SMS, both non-blocking
    if (client.email) {
      sendEmail({ to: client.email, clientName: client.full_name, type, daysLeft: days_left })
        .catch((err) => console.error('[notification-service] Client email failed:', err.message));
    }
    if (client.phone) {
      sendSMS({ to: client.phone, clientName: client.full_name, type, daysLeft: days_left })
        .catch((err) => console.error('[notification-service] Client SMS failed:', err.message));
    }

    // Expired → escalate once, then notify police
    if (type === 'expired') {
      const { rows: existing } = await pool.query(
        "SELECT id FROM notifications WHERE asset_id = $1 AND status = 'escalated'",
        [asset_id]
      );

      if (existing.length === 0) {
        const escalResp = await axios.post(`${ESCALATION_SERVICE_URL}/escalations`, {
          client_id,
          asset_id,
          notification_id: notification.id,
          reason: 'Fire extinguisher expired without renewal — automatic escalation',
        }).catch((err) => { console.error('[notification-service] Escalation failed:', err.message); return null; });

        await pool.query("UPDATE notifications SET status = 'escalated' WHERE id = $1", [notification.id]);

        if (escalResp?.data?.id) {
          alertPolice(client, escalResp.data.id, asset_id);
        }
      }
    }

    res.status(201).json(notification);
  } catch (err) {
    console.error('[notification-service] Send error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /notifications/notify-police  — called by escalation-service on manual report
router.post('/notify-police', async (req, res) => {
  const { client_id, escalation_id, asset_id } = req.body;
  if (!client_id || !escalation_id) {
    return res.status(400).json({ error: 'client_id and escalation_id are required' });
  }
  try {
    const { data: client } = await axios.get(`${CLIENT_SERVICE_URL}/clients/${client_id}`);
    alertPolice(client, escalation_id, asset_id);
    res.json({ ok: true });
  } catch (err) {
    console.error('[notification-service] notify-police error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /notifications/:id/seen
router.patch('/:id/seen', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `UPDATE notifications SET status = 'seen', seen_at = NOW() WHERE id = $1 AND status = 'sent' RETURNING *`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Notification not found or already seen' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
