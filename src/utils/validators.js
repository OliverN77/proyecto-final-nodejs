const AppError = require('./AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_UPPER = /[A-Z]/;
const PASSWORD_LOWER = /[a-z]/;
const PASSWORD_DIGIT = /\d/;
const SIX_DIGITS_REGEX = /^\d{6}$/;

function validarCorreo(valor, campo = 'correo') {
  if (typeof valor !== 'string') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El correo electrónico es obligatorio y debe ser texto' },
    ]);
  }
  const limpio = valor.trim().toLowerCase();
  if (!limpio) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El correo electrónico es obligatorio' },
    ]);
  }
  if (limpio.length > 150 || !EMAIL_REGEX.test(limpio)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'Formato de correo electrónico inválido (máximo 150 caracteres)' },
    ]);
  }
  return limpio;
}

function validarPassword(valor, campo = 'password') {
  if (typeof valor !== 'string' || !valor) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La contraseña es obligatoria' },
    ]);
  }
  if (
    valor.length < 8 ||
    valor.length > 128 ||
    !PASSWORD_UPPER.test(valor) ||
    !PASSWORD_LOWER.test(valor) ||
    !PASSWORD_DIGIT.test(valor)
  ) {
    throw new AppError(400, 'Datos inválidos', [
      {
        campo,
        mensaje:
          'La contraseña debe tener entre 8 y 128 caracteres e incluir mayúscula, minúscula y número',
      },
    ]);
  }
  return valor;
}

function validarTexto(valor, campo, maxLen = 100, minLen = 1) {
  if (typeof valor !== 'string') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} es obligatorio y debe ser texto` },
    ]);
  }
  const limpio = valor.trim();
  if (limpio.length < minLen || limpio.length > maxLen) {
    throw new AppError(400, 'Datos inválidos', [
      {
        campo,
        mensaje: `El campo ${campo} debe tener entre ${minLen} y ${maxLen} caracteres`,
      },
    ]);
  }
  return limpio;
}

function validarCodigoSeisDigitos(valor, campo = 'codigo') {
  const texto = typeof valor === 'number' ? String(valor) : valor;
  if (typeof texto !== 'string' || !SIX_DIGITS_REGEX.test(texto.trim())) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El código de verificación debe tener exactamente 6 dígitos numéricos' },
    ]);
  }
  return texto.trim();
}

function acumularValidaciones(funcionesValidacion) {
  const detalles = [];
  const resultados = {};

  for (const [clave, fn] of Object.entries(funcionesValidacion)) {
    try {
      resultados[clave] = fn();
    } catch (err) {
      if (err instanceof AppError && err.detalles.length > 0) {
        detalles.push(...err.detalles);
      } else {
        detalles.push({ campo: clave, mensaje: err.message });
      }
    }
  }

  if (detalles.length > 0) {
    throw new AppError(400, 'Datos inválidos', detalles);
  }

  return resultados;
}

module.exports = {
  validarCorreo,
  validarPassword,
  validarTexto,
  validarCodigoSeisDigitos,
  acumularValidaciones,
};
