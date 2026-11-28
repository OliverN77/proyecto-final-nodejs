const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { getDb } = require('./config/db');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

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
  res.json({ servicio: 'gestion-personal', estado: 'activo' });
});

app.get('/health', async (req, res, next) => {
  try {
    const sql = getDb();
    await sql`SELECT 1 AS ok`;
    res.json({ servicio: 'gestion-personal', estado: 'activo', bd: 'conectada' });
  } catch (err) {
    next(err);
  }
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
