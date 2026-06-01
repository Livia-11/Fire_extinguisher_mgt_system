const pool = require('./index');

async function migrate() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS notifications (
      id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id  UUID        NOT NULL,
      asset_id   UUID        NOT NULL,
      type       VARCHAR(50) NOT NULL,
      -- 30_day_warning | 7_day_warning | expired
      channel    VARCHAR(50) NOT NULL DEFAULT 'email',
      status     VARCHAR(50) NOT NULL DEFAULT 'sent',
      -- sent | seen | escalated
      sent_at    TIMESTAMP DEFAULT NOW(),
      seen_at    TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_client_id ON notifications(client_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_asset_id  ON notifications(asset_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_status    ON notifications(status);
  `);
  console.log('[notification-service] Migrations complete');
}

module.exports = migrate;
