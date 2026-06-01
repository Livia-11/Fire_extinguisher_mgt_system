require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const axios = require('axios');

const app = express();

app.use(cors({ origin: '*' }));

const {
  AUTH_SERVICE_URL = 'http://localhost:3001',
  CLIENT_SERVICE_URL = 'http://localhost:3002',
  ASSET_SERVICE_URL = 'http://localhost:3003',
  NOTIFICATION_SERVICE_URL = 'http://localhost:3004',
  ESCALATION_SERVICE_URL = 'http://localhost:3005',
  PORT = 3000,
} = process.env;

// ─── Auth middleware (skip for /api/auth routes) ───────────────────
const authenticate = async (req, res, next) => {
  if (req.path.startsWith('/api/auth')) return next();

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or malformed' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data } = await axios.get(`${AUTH_SERVICE_URL}/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    req.headers['x-user-id'] = data.user.id;
    req.headers['x-user-role'] = data.user.role;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

app.use(authenticate);

// ─── Health check ──────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'api-gateway' }));

// ─── Proxy routes ─────────────────────────────────────────────────
const proxy = (target, pathRewrite) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    on: {
      error: (err, req, res) => {
        console.error(`[Gateway] Proxy error to ${target}:`, err.message);
        res.status(502).json({ error: 'Service temporarily unavailable' });
      },
    },
  });

app.use('/api/auth', proxy(AUTH_SERVICE_URL, { '^/': '/auth/' }));
app.use('/api/clients', proxy(CLIENT_SERVICE_URL, { '^/': '/clients/' }));
app.use('/api/assets', proxy(ASSET_SERVICE_URL, { '^/': '/assets/' }));
app.use('/api/notifications', proxy(NOTIFICATION_SERVICE_URL, { '^/': '/notifications/' }));
app.use('/api/escalations', proxy(ESCALATION_SERVICE_URL, { '^/': '/escalations/' }));

app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
