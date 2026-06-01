require('dotenv').config();
const express = require('express');
const cors = require('cors');
const migrate = require('./db/migrate');
const assetsRouter = require('./routes/assets');
const { startCron } = require('./cron/expiryCheck');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'asset-service' }));
app.use('/assets', assetsRouter);

const PORT = process.env.PORT || 3003;

migrate()
  .then(() => {
    startCron();
    app.listen(PORT, () => console.log(`[asset-service] Running on port ${PORT}`));
  })
  .catch((err) => { console.error('[asset-service] Startup failed:', err); process.exit(1); });
