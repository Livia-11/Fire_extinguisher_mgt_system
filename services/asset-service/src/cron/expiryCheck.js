const cron = require('node-cron');
const axios = require('axios');
const pool = require('../db');

const NOTIFICATION_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

async function checkExpiry() {
  console.log('[asset-service] Running expiry check...');
  try {
    // Find assets expiring in exactly 30 or 7 days, and already expired ones
    const { rows: expiring } = await pool.query(`
      SELECT * FROM assets
      WHERE status NOT IN ('expired', 'renewed')
        AND (
          expiry_date = CURRENT_DATE + INTERVAL '30 days'
          OR expiry_date = CURRENT_DATE + INTERVAL '7 days'
        )
    `);

    const { rows: expired } = await pool.query(`
      SELECT * FROM assets
      WHERE status NOT IN ('expired', 'renewed')
        AND expiry_date < CURRENT_DATE
    `);

    // Send warning notifications
    for (const asset of expiring) {
      const daysLeft = Math.round((new Date(asset.expiry_date) - new Date()) / 86400000);
      const type = daysLeft <= 7 ? '7_day_warning' : '30_day_warning';

      await axios.post(`${NOTIFICATION_URL}/notifications/send`, {
        client_id: asset.client_id,
        asset_id: asset.id,
        type,
        days_left: daysLeft,
      }).catch((err) => console.error(`[asset-service] Failed to notify for asset ${asset.id}:`, err.message));
    }

    // Mark expired assets and trigger escalation check
    for (const asset of expired) {
      await pool.query(
        "UPDATE assets SET status = 'expired', updated_at = NOW() WHERE id = $1",
        [asset.id]
      );

      await axios.post(`${NOTIFICATION_URL}/notifications/send`, {
        client_id: asset.client_id,
        asset_id: asset.id,
        type: 'expired',
        days_left: 0,
      }).catch((err) => console.error(`[asset-service] Failed to notify expired asset ${asset.id}:`, err.message));
    }

    console.log(`[asset-service] Checked — ${expiring.length} expiring, ${expired.length} expired`);
  } catch (err) {
    console.error('[asset-service] Expiry check error:', err.message);
  }
}

function startCron() {
  // Runs every day at 08:00
  cron.schedule('0 8 * * *', checkExpiry);
  console.log('[asset-service] Expiry cron scheduled (daily 08:00)');
}

module.exports = { startCron, checkExpiry };
