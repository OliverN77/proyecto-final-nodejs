const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { getDb } = require('./config/db');
const usuariosRoutes = require('./routes/usuarios.routes');
const telefonosRoutes = require('./routes/telefonos.routes');
const redesSocialesRoutes = require('./routes/redesSociales.routes');
const perfilesSocialesRoutes = require('./routes/perfilesSociales.routes');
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

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/telefonos', telefonosRoutes);
app.use('/api/redes-sociales', redesSocialesRoutes);
app.use('/api/perfiles-sociales', perfilesSocialesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
