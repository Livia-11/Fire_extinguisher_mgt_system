const router = require('express').Router();
const axios = require('axios');
const pool = require('../db');

const CLIENT_SERVICE_URL = process.env.CLIENT_SERVICE_URL || 'http://localhost:3002';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

// GET /escalations
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM escalations ORDER BY reported_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /escalations/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM escalations WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Escalation not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /escalations  — create a new escalation (also called internally)
router.post('/', async (req, res) => {
  const { client_id, asset_id, notification_id, reason } = req.body;
  if (!client_id || !asset_id || !reason) {
    return res.status(400).json({ error: 'client_id, asset_id and reason are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO escalations (client_id, asset_id, notification_id, reason)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [client_id, asset_id, notification_id || null, reason]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /escalations/:id/resolve
router.patch('/:id/resolve', async (req, res) => {
  const { notes } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE escalations
       SET status = 'resolved', resolved_at = NOW(), notes = COALESCE($1, notes)
       WHERE id = $2
       RETURNING *`,
      [notes || null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Escalation not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /escalations/:id/report  — mark as reported to police + fire police notification
router.patch('/:id/report', async (req, res) => {
  const { notes } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE escalations
       SET status = 'reported', notes = COALESCE($1, notes)
       WHERE id = $2
       RETURNING *`,
      [notes || null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Escalation not found' });

    const escalation = rows[0];
    axios.post(`${NOTIFICATION_SERVICE_URL}/notifications/notify-police`, {
      client_id: escalation.client_id,
      escalation_id: escalation.id,
      asset_id: escalation.asset_id,
    }).catch((err) => console.error('[escalation-service] Police notify failed:', err.message));

    res.json(escalation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /escalations/report/:id  — full report with client details for police submission
router.get('/report/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM escalations WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Escalation not found' });

    const escalation = rows[0];
    const { data: client } = await axios.get(`${CLIENT_SERVICE_URL}/clients/${escalation.client_id}`);

    res.json({
      report: {
        escalation_id: escalation.id,
        reported_at: escalation.reported_at,
        status: escalation.status,
        reason: escalation.reason,
        notes: escalation.notes,
        client: {
          full_name: client.full_name,
          national_id: client.national_id,
          phone: client.phone,
          email: client.email,
          address: client.address,
        },
        asset_id: escalation.asset_id,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
