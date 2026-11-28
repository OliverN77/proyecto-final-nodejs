const dotenv = require('dotenv');

dotenv.config();

const env = Object.freeze({
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',

  JWT_SECRET: process.env.JWT_SECRET || '',

  DB_HOST: process.env.DB_HOST || '',
  DB_PORT: Number(process.env.DB_PORT) || 5432,
  DB_USER: process.env.DB_USER || '',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'postgres',
  DB_SSL: process.env.DB_SSL !== 'false',
});

module.exports = env;
