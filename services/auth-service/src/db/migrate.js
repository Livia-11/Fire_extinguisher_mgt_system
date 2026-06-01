const pool = require('./index');

async function migrate() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS users (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email       VARCHAR(255) UNIQUE NOT NULL,
      password    VARCHAR(255) NOT NULL,
      full_name   VARCHAR(255) NOT NULL,
      role        VARCHAR(50)  NOT NULL DEFAULT 'admin',
      created_at  TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log('[auth-service] Migrations complete');
}

module.exports = migrate;
