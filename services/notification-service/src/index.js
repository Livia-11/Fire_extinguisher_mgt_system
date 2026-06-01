require('dotenv').config();
const express = require('express');
const cors = require('cors');
const migrate = require('./db/migrate');
const notificationsRouter = require('./routes/notifications');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'notification-service' }));
app.use('/notifications', notificationsRouter);

const PORT = process.env.PORT || 3004;

migrate()
  .then(() => app.listen(PORT, () => console.log(`[notification-service] Running on port ${PORT}`)))
  .catch((err) => { console.error('[notification-service] Startup failed:', err); process.exit(1); });
