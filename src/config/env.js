const dotenv = require('dotenv');

dotenv.config();

const env = Object.freeze({
  PORT: Number(process.env.PORT) || 3002,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',

  JWT_SECRET: process.env.JWT_SECRET || '',

  GESTION_URL: (process.env.GESTION_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  GESTION_TIMEOUT_MS: Math.max(1000, Number(process.env.GESTION_TIMEOUT_MS) || 65000),
  GESTION_RETRIES: Math.max(0, Number(process.env.GESTION_RETRIES ?? 1)),
});

module.exports = env;
