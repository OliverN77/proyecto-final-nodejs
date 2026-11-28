const AppError = require('./AppError');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
const TELEFONO_REGEX = /^\+?\d{7,15}$/;
const FECHA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function formatearFechaDesdeInput(valor) {
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toISOString().slice(0, 10);
  }
  if (typeof valor === 'string') {
    return valor.trim().slice(0, 10);
  }
  return '';
}

function validarEnteroPositivo(valor, campo = 'id') {
  const texto = String(valor ?? '').trim();
  if (!/^\d+$/.test(texto)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El parámetro ${campo} debe ser un número entero positivo` },
    ]);
  }
  const numero = Number(texto);
  if (!Number.isSafeInteger(numero) || numero <= 0 || numero > 2147483647) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El parámetro ${campo} debe ser un entero positivo válido` },
    ]);
  }
  return numero;
}

function validarTexto(valor, campo, maxLen = 80, minLen = 1) {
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

function validarFechaNacimiento(valor, campo = 'fecha_nacimiento') {
  const fechaStr = formatearFechaDesdeInput(valor);
  if (!FECHA_ISO_REGEX.test(fechaStr)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento debe tener formato YYYY-MM-DD' },
    ]);
  }

  const [anioStr, mesStr, diaStr] = fechaStr.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);
  const dia = Number(diaStr);

  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  const esFechaReal =
    fechaUtc.getUTCFullYear() === anio &&
    fechaUtc.getUTCMonth() === mes - 1 &&
    fechaUtc.getUTCDate() === dia;

  if (!esFechaReal || anio < 1900) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento no corresponde a una fecha real válida' },
    ]);
  }

  const ahora = new Date();
  const hoyUtc = new Date(
    Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate())
  );

  if (fechaUtc.getTime() > hoyUtc.getTime()) {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La fecha de nacimiento no puede ser una fecha futura' },
    ]);
  }

  return fechaStr;
}

function calcularEdad(fechaIso) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - anio;
  const mesActual = hoy.getUTCMonth() + 1;
  const diaActual = hoy.getUTCDate();

  if (mesActual < mes || (mesActual === mes && diaActual < dia)) {
    edad -= 1;
  }
  return Math.max(0, edad);
}

function validarTelefonoNumero(valor, campo = 'numero') {
  if (typeof valor !== 'string') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'El número de teléfono es obligatorio y debe ser texto' },
    ]);
  }
  const limpio = valor.trim();
  if (limpio.length > 16 || !TELEFONO_REGEX.test(limpio)) {
    throw new AppError(400, 'Datos inválidos', [
      {
        campo,
        mensaje:
          'El teléfono debe contener entre 7 y 15 dígitos (con signo + inicial opcional, máximo 16 caracteres)',
      },
    ]);
  }
  return limpio;
}

function validarTelefonoTipo(valor, campo = 'tipo') {
  if (typeof valor !== 'string' || !TIPOS_TELEFONO.includes(valor.trim())) {
    throw new AppError(400, 'Datos inválidos', [
      {
        campo,
        mensaje: `El tipo de teléfono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`,
      },
    ]);
  }
  return valor.trim();
}

function validarBooleano(valor, campo = 'activo', porDefecto = true) {
  if (valor === undefined) return porDefecto;
  if (typeof valor !== 'boolean') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} debe ser booleano (true o false)` },
    ]);
  }
  return valor;
}

function validarUrlHttp(valor, campo = 'url_perfil') {
  if (typeof valor !== 'string') {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: `El campo ${campo} es obligatorio y debe ser una URL` },
    ]);
  }
  const limpio = valor.trim();
  if (!limpio || limpio.length > 255 || !/^https?:\/\//i.test(limpio)) {
    throw new AppError(400, 'Datos inválidos', [
      {
        campo,
        mensaje: 'La URL del perfil debe iniciar con http:// o https:// y no superar 255 caracteres',
      },
    ]);
  }

  try {
    const parsed = new URL(limpio);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      throw new Error('Hostname invalido');
    }
  } catch {
    throw new AppError(400, 'Datos inválidos', [
      { campo, mensaje: 'La URL del perfil no tiene un formato válido' },
    ]);
  }

  return limpio;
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
  TIPOS_TELEFONO,
  validarEnteroPositivo,
  validarTexto,
  validarFechaNacimiento,
  calcularEdad,
  validarTelefonoNumero,
  validarTelefonoTipo,
  validarBooleano,
  validarUrlHttp,
  acumularValidaciones,
};
