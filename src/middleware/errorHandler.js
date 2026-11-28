const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

module.exports = (err, req, res, next) => {
  let status = 500;
  let mensaje = 'Error interno del servidor';
  let detalles = [];

  if (err instanceof AppError) {
    status = err.status;
    mensaje = err.message;
    detalles = err.detalles;
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    mensaje = 'JSON mal formado';
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl}`, err);
  }

  res.status(status).json({ error: mensaje, detalles });
};
