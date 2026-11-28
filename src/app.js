const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { getDb } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const { registrarListeners } = require('./events/listeners/verificacionCorreoListener');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

registrarListeners();

const app = express();

const corsOrigin =
  env.CORS_ORIGINS.trim() === '*'
    ? '*'
    : env.CORS_ORIGINS.split(',')
        .map((s) => s.trim())
        .filter(Boolean);

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ servicio: 'autenticacion', estado: 'activo' });
});

app.get('/health', async (req, res, next) => {
  try {
    const sql = getDb();
    await sql`SELECT 1 AS ok`;
    res.json({ servicio: 'autenticacion', estado: 'activo', bd: 'conectada' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
