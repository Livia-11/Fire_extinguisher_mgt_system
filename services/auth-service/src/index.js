require('dotenv').config();
const express = require('express');
const cors = require('cors');
const migrate = require('./db/migrate');
const authRouter = require('./routes/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'auth-service' }));
app.use('/auth', authRouter);

const PORT = process.env.PORT || 3001;

migrate()
  .then(() => app.listen(PORT, () => console.log(`[auth-service] Running on port ${PORT}`)))
  .catch((err) => { console.error('[auth-service] Startup failed:', err); process.exit(1); });
