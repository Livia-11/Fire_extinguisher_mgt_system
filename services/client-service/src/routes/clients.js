const router = require('express').Router();
const pool = require('../db');

// GET /clients
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM clients ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /clients/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Client not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /clients
router.post('/', async (req, res) => {
  const { full_name, national_id, phone, email, address } = req.body;
  if (!full_name || !national_id || !phone || !address) {
    return res.status(400).json({ error: 'full_name, national_id, phone and address are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO clients (full_name, national_id, phone, email, address)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [full_name, national_id, phone, email || null, address]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'National ID already registered' });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /clients/:id
router.put('/:id', async (req, res) => {
  const { full_name, phone, email, address } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE clients
       SET full_name  = COALESCE($1, full_name),
           phone      = COALESCE($2, phone),
           email      = COALESCE($3, email),
           address    = COALESCE($4, address),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [full_name, phone, email, address, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Client not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /clients/:id
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM clients WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Client not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
