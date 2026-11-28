const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const reportesRoutes = require('./routes/reportes.routes');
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
  res.json({ servicio: 'reportes', estado: 'activo' });
});

app.use('/api/reportes', reportesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
