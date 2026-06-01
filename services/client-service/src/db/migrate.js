const pool = require('./index');

async function migrate() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS clients (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name    VARCHAR(255) NOT NULL,
      national_id  VARCHAR(100) UNIQUE NOT NULL,
      phone        VARCHAR(50)  NOT NULL,
      email        VARCHAR(255),
      address      TEXT         NOT NULL,
      created_at   TIMESTAMP DEFAULT NOW(),
      updated_at   TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log('[client-service] Migrations complete');
}

module.exports = migrate;
