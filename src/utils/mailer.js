const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');

let customTransport = null;

function setCustomMailerForTesting(fn) {
  customTransport = fn;
}

async function enviarCodigo({ para, nombre, codigo }) {
  if (customTransport) {
    return customTransport({ para, nombre, codigo });
  }

  if (
    !env.EMAILJS_SERVICE_ID ||
    !env.EMAILJS_TEMPLATE_ID ||
    !env.EMAILJS_PUBLIC_KEY ||
    !env.EMAILJS_PRIVATE_KEY
  ) {
    throw new Error('Credenciales de EmailJS no configuradas en variables de entorno');
  }

  return emailjs.send(
    env.EMAILJS_SERVICE_ID,
    env.EMAILJS_TEMPLATE_ID,
    {
      to_email: para,
      nombre,
      codigo,
    },
    {
      publicKey: env.EMAILJS_PUBLIC_KEY,
      privateKey: env.EMAILJS_PRIVATE_KEY,
    }
  );
}

module.exports = { enviarCodigo, setCustomMailerForTesting };
