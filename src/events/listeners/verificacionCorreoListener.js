const authEventBus = require('../AuthEventBus');
const mailer = require('../../utils/mailer');
const logger = require('../../utils/logger');

let registrado = false;

function registrarListeners() {
  if (registrado) return;
  registrado = true;

  authEventBus.suscribir('cuenta.codigo_verificacion', async ({ cuenta, codigo }) => {
    try {
      await mailer.enviarCodigo({
        para: cuenta.correo,
        nombre: cuenta.nombre,
        codigo,
      });
      return { enviado: true };
    } catch (err) {
      logger.error(`Fallo al enviar correo EmailJS a ${cuenta.correo}`, err.message || err);
      return {
        enviado: false,
        aviso:
          'La cuenta fue procesada, pero ocurrió un problema temporal enviando el correo. Use /api/auth/reenviar-verificacion.',
      };
    }
  });
}

module.exports = { registrarListeners };
