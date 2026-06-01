const router = require('express').Router();
const pool = require('../db');

// GET /assets
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM assets ORDER BY expiry_date ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /assets/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM assets WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /assets/client/:clientId
router.get('/client/:clientId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM assets WHERE client_id = $1 ORDER BY expiry_date ASC',
      [req.params.clientId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /assets
router.post('/', async (req, res) => {
  const { client_id, serial_number, quantity = 1, purchase_date, expiry_date } = req.body;
  if (!client_id || !purchase_date || !expiry_date) {
    return res.status(400).json({ error: 'client_id, purchase_date and expiry_date are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO assets (client_id, serial_number, quantity, purchase_date, expiry_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [client_id, serial_number || null, quantity, purchase_date, expiry_date]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /assets/:id
router.put('/:id', async (req, res) => {
  const { serial_number, quantity, expiry_date, status } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE assets
       SET serial_number = COALESCE($1, serial_number),
           quantity      = COALESCE($2, quantity),
           expiry_date   = COALESCE($3, expiry_date),
           status        = COALESCE($4, status),
           updated_at    = NOW()
       WHERE id = $5
       RETURNING *`,
      [serial_number, quantity, expiry_date, status, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Asset not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /assets/:id
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM assets WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Asset not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
