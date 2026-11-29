const AuthStrategy = require('./AuthStrategy');
const FacebookProfileAdapter = require('../adapters/FacebookProfileAdapter');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

class FacebookStrategy extends AuthStrategy {
  static #fetchImpl = global.fetch;

  static setFetchForTesting(fn) {
    FacebookStrategy.#fetchImpl = fn || global.fetch;
  }

  get redirectUri() {
    return `${env.PUBLIC_BASE_URL}/api/auth/facebook/callback`;
  }

  construirUrlAutorizacion(state) {
    if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) {
      logger.error('Credenciales FACEBOOK_APP_ID / FACEBOOK_APP_SECRET faltantes');
      throw new AppError(500, 'Proveedor Facebook OAuth no configurado en el servidor');
    }

    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      auth_type: 'rerequest',
      state,
    });

    return `https://www.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
  }

  async autenticar({ code }) {
    if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) {
      throw new AppError(500, 'Proveedor Facebook OAuth no configurado en el servidor');
    }

    try {
      const tokenParams = new URLSearchParams({
        client_id: env.FACEBOOK_APP_ID,
        client_secret: env.FACEBOOK_APP_SECRET,
        redirect_uri: this.redirectUri,
        code,
      });

      const tokenUrl = `https://graph.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/oauth/access_token?${tokenParams.toString()}`;
      const tokenResp = await FacebookStrategy.#fetchImpl(tokenUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(15000),
      });

      if (!tokenResp.ok) {
        const bodyErr = await tokenResp.text().catch(() => '');
        logger.warn('Facebook rechazo el intercambio de authorization code', bodyErr);
        throw new AppError(401, 'No fue posible validar el código de autorización con Facebook');
      }

      const tokenData = await tokenResp.json();
      if (!tokenData.access_token) {
        throw new AppError(502, 'Facebook no devolvió un token de acceso válido');
      }

      const perfilUrl = `https://graph.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/me?fields=id,name,email`;
      const perfilResp = await FacebookStrategy.#fetchImpl(perfilUrl, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(15000),
      });

      if (!perfilResp.ok) {
        throw new AppError(502, 'No fue posible consultar el perfil del usuario en Facebook');
      }

      const rawPerfil = await perfilResp.json();
      if (!rawPerfil || !rawPerfil.email) {
        logger.warn('Facebook /me no incluyo email. Campos recibidos:', Object.keys(rawPerfil || {}));
      }
      return FacebookProfileAdapter.adaptar(rawPerfil);
    } catch (err) {
      if (err instanceof AppError) throw err;
      logger.error('Error comunicandose con Facebook OAuth', err);
      throw new AppError(503, 'El servicio de autenticación de Facebook no está disponible');
    }
  }
}

module.exports = FacebookStrategy;
