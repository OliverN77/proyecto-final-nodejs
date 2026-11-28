const AuthStrategy = require('./AuthStrategy');
const GoogleProfileAdapter = require('../adapters/GoogleProfileAdapter');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

class GoogleStrategy extends AuthStrategy {
  static #fetchImpl = global.fetch;

  static setFetchForTesting(fn) {
    GoogleStrategy.#fetchImpl = fn || global.fetch;
  }

  get redirectUri() {
    return `${env.PUBLIC_BASE_URL}/api/auth/google/callback`;
  }

  construirUrlAutorizacion(state) {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      logger.error('Credenciales GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET faltantes');
      throw new AppError(500, 'Proveedor Google OAuth no configurado en el servidor');
    }

    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account',
    });

    return `${GOOGLE_AUTH_URL}?${params.toString()}`;
  }

  async autenticar({ code }) {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      throw new AppError(500, 'Proveedor Google OAuth no configurado en el servidor');
    }

    try {
      const tokenResp = await GoogleStrategy.#fetchImpl(GOOGLE_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!tokenResp.ok) {
        const bodyErr = await tokenResp.text().catch(() => '');
        logger.warn('Google rechazo el intercambio de authorization code', bodyErr);
        throw new AppError(401, 'No fue posible validar el código de autorización con Google');
      }

      const tokenData = await tokenResp.json();
      if (!tokenData.access_token) {
        throw new AppError(502, 'Google no devolvió un token de acceso válido');
      }

      const perfilResp = await GoogleStrategy.#fetchImpl(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(15000),
      });

      if (!perfilResp.ok) {
        throw new AppError(502, 'No fue posible consultar el perfil del usuario en Google');
      }

      const rawPerfil = await perfilResp.json();
      return GoogleProfileAdapter.adaptar(rawPerfil);
    } catch (err) {
      if (err instanceof AppError) throw err;
      logger.error('Error comunicandose con Google OAuth', err);
      throw new AppError(503, 'El servicio de autenticación de Google no está disponible');
    }
  }
}

module.exports = GoogleStrategy;
