const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const env = require('../config/env');
const logger = require('../utils/logger');

module.exports = (req, res, next) => {
  try {
    if (!env.JWT_SECRET) {
      logger.error('JWT_SECRET no configurado en el entorno');
      throw new AppError(500, 'Configuración de seguridad incompleta en el servidor');
    }

    const authHeader = req.headers.authorization || '';
    const partes = authHeader.split(' ');
    const tipo = partes[0];
    const token = partes[1];

    if (partes.length !== 2 || tipo !== 'Bearer' || !token) {
      throw new AppError(401, 'Token requerido');
    }

    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!payload || !payload.sub || !payload.correo) {
      throw new AppError(401, 'Token inválido o expirado');
    }

    req.usuario = { id: payload.sub, correo: payload.correo };
    req.token = token;
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(401, 'Token inválido o expirado'));
  }
};
