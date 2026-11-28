const dotenv = require('dotenv');

dotenv.config();

const env = Object.freeze({
  PORT: Number(process.env.PORT) || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGINS: process.env.CORS_ORIGINS || '*',

  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '2h',

  DB_HOST: process.env.DB_HOST || '',
  DB_PORT: Number(process.env.DB_PORT) || 5432,
  DB_USER: process.env.DB_USER || '',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'postgres',
  DB_SSL: process.env.DB_SSL !== 'false',

  PUBLIC_BASE_URL: (process.env.PUBLIC_BASE_URL || 'http://localhost:3001').replace(/\/+$/, ''),
  APP_REDIRECT_URL:
    process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',

  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || '',
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET || '',
  FACEBOOK_GRAPH_VERSION: process.env.FACEBOOK_GRAPH_VERSION || 'v21.0',

  EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || '',
  EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID || '',
  EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY || '',
  EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY || '',

  VERIFY_CODE_TTL_MIN: Math.max(1, Number(process.env.VERIFY_CODE_TTL_MIN) || 15),
  OAUTH_CODE_TTL_MIN: Math.min(5, Math.max(1, Number(process.env.OAUTH_CODE_TTL_MIN) || 5)),
  OAUTH_STATE_TTL_MIN: Math.max(1, Number(process.env.OAUTH_STATE_TTL_MIN) || 10),
});

module.exports = env;
