require('dotenv').config();
const express = require('express');
const cors = require('cors');
const migrate = require('./db/migrate');
const clientsRouter = require('./routes/clients');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'client-service' }));
app.use('/clients', clientsRouter);

const PORT = process.env.PORT || 3002;

migrate()
  .then(() => app.listen(PORT, () => console.log(`[client-service] Running on port ${PORT}`)))
  .catch((err) => { console.error('[client-service] Startup failed:', err); process.exit(1); });
