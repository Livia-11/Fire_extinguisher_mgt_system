require('dotenv').config();
const express = require('express');
const cors = require('cors');
const migrate = require('./db/migrate');
const escalationsRouter = require('./routes/escalations');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'escalation-service' }));
app.use('/escalations', escalationsRouter);

const PORT = process.env.PORT || 3005;

migrate()
  .then(() => app.listen(PORT, () => console.log(`[escalation-service] Running on port ${PORT}`)))
  .catch((err) => { console.error('[escalation-service] Startup failed:', err); process.exit(1); });
