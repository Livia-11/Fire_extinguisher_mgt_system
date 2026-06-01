const pool = require('./index');

async function migrate() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS assets (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id     UUID         NOT NULL,
      serial_number VARCHAR(100),
      quantity      INTEGER      NOT NULL DEFAULT 1,
      purchase_date DATE         NOT NULL,
      expiry_date   DATE         NOT NULL,
      status        VARCHAR(50)  NOT NULL DEFAULT 'active',
      -- active | expiring_soon | expired | renewed
      created_at    TIMESTAMP DEFAULT NOW(),
      updated_at    TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_assets_client_id  ON assets(client_id);
    CREATE INDEX IF NOT EXISTS idx_assets_expiry_date ON assets(expiry_date);
  `);
  console.log('[asset-service] Migrations complete');
}

module.exports = migrate;
