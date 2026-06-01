const pool = require('./index');

async function migrate() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS escalations (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id       UUID        NOT NULL,
      asset_id        UUID        NOT NULL,
      notification_id UUID,
      reason          TEXT        NOT NULL,
      status          VARCHAR(50) NOT NULL DEFAULT 'pending',
      -- pending | reported | resolved
      reported_at     TIMESTAMP DEFAULT NOW(),
      resolved_at     TIMESTAMP,
      notes           TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_escalations_client_id ON escalations(client_id);
    CREATE INDEX IF NOT EXISTS idx_escalations_status    ON escalations(status);
  `);
  console.log('[escalation-service] Migrations complete');
}

module.exports = migrate;
