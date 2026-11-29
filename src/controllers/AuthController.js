const authService = require('../services/AuthService');
const oauthService = require('../services/OAuthService');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function esPeticionIgnorableOAuth(req) {
  if (req.method !== 'GET') return { ignorar: true, status: 200 };
  const ua = String(req.headers['user-agent'] || '');
  const purpose = String(req.headers.purpose || req.headers['sec-purpose'] || '').toLowerCase();
  if (/facebookexternalhit|Facebot/i.test(ua) || purpose.includes('prefetch')) {
    return { ignorar: true, status: 204 };
  }
  return { ignorar: false };
}

function escapeHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

class AuthController {
  async registro(req, res, next) {
    try {
      const resultado = await authService.registrar(req.datosValidados);
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async verificar(req, res, next) {
    try {
      const resultado = await authService.verificarCorreo(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async reenviarVerificacion(req, res, next) {
    try {
      const resultado = await authService.reenviarVerificacion(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const resultado = await authService.loginCorreo(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async perfil(req, res, next) {
    try {
      const cuenta = await authService.obtenerPerfil(req.usuario.id);
      res.status(200).json(cuenta);
    } catch (err) {
      next(err);
    }
  }

  iniciarOAuth(proveedor) {
    return async (req, res, next) => {
      try {
        const filtro = esPeticionIgnorableOAuth(req);
        if (filtro.ignorar) {
          return res.status(filtro.status).end();
        }
        const url = await oauthService.iniciarFlujo(proveedor);
        return res.redirect(302, url);
      } catch (err) {
        return next(err);
      }
    };
  }

  callbackOAuth(proveedor) {
    return async (req, res, next) => {
      try {
        const filtro = esPeticionIgnorableOAuth(req);
        if (filtro.ignorar) {
          return res.status(filtro.status).end();
        }
        const redirectUrl = await oauthService.procesarCallback(proveedor, req.query);
        return res.redirect(302, redirectUrl);
      } catch (err) {
        const ua = String(req.headers['user-agent'] || '').slice(0, 120);
        logger.warn(
          `Callback OAuth ${proveedor} rechazado (${err.status || 500}): ${err.message} [method=${req.method}, ua=${ua}]`
        );
        // Si APP_REDIRECT_URL es un deep link movil (ej. miapp://auth) y el usuario cancelo,
        // redirigimos a la app movil con ?error=...; en flujos HTTP estandar respondemos JSON limpio.
        const esDeepLink =
          env.APP_REDIRECT_URL && !/^https?:\/\//i.test(env.APP_REDIRECT_URL);
        if (esDeepLink && req.query && req.query.error) {
          const sep = env.APP_REDIRECT_URL.includes('?') ? '&' : '?';
          return res.redirect(302, `${env.APP_REDIRECT_URL}${sep}error=acceso_cancelado`);
        }
        return next(err);
      }
    };
  }

  resultadoOAuth(req, res, next) {
    try {
      if (req.query.error) {
        throw new AppError(400, `Error de autenticación OAuth: ${String(req.query.error)}`);
      }

      const codigo = typeof req.query.codigo === 'string' ? req.query.codigo.trim() : '';
      if (!codigo) {
        throw new AppError(400, 'No se recibió un código de autorización válido');
      }

      const prefiereHtml =
        typeof req.headers.accept === 'string' &&
        req.headers.accept.includes('text/html') &&
        !req.headers.accept.includes('application/json');

      if (prefiereHtml) {
        const codigoSeguro = escapeHtml(codigo);
        res.status(200).type('html').send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Autenticación OAuth completada</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 20px; color: #1e293b; }
    code { display: block; padding: 12px; background: #f1f5f9; border-radius: 6px; word-break: break-all; margin: 12px 0; }
  </style>
</head>
<body>
  <h2>Autorización OAuth 2.0 completada</h2>
  <p>Utilice este código de <strong>un solo uso</strong> (válido por 5 minutos) en <code>POST /api/auth/oauth/token</code>:</p>
  <code>${codigoSeguro}</code>
</body>
</html>`);
        return;
      }

      res.status(200).json({
        mensaje:
          'Autorización completada. Canjee este código de un solo uso en POST /api/auth/oauth/token',
        codigo,
      });
    } catch (err) {
      next(err);
    }
  }

  async canjearOAuthToken(req, res, next) {
    try {
      const resultado = await oauthService.canjearCodigoPorToken(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
