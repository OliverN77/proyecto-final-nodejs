const AppError = require('../utils/AppError');
const {
  validarCorreo,
  validarPassword,
  validarTexto,
  validarCodigoSeisDigitos,
  acumularValidaciones,
} = require('../utils/validators');

function asegurarBodyObjeto(req) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new AppError(400, 'Datos inválidos', [
      { campo: 'body', mensaje: 'El cuerpo de la petición debe ser un objeto JSON válido' },
    ]);
  }
}

function validarRegistro(req, res, next) {
  try {
    asegurarBodyObjeto(req);
    // Nunca aceptar "verificada" del body (regla B1)
    req.datosValidados = acumularValidaciones({
      correo: () => validarCorreo(req.body.correo, 'correo'),
      password: () => validarPassword(req.body.password, 'password'),
      nombre: () => validarTexto(req.body.nombre, 'nombre', 100),
    });
    next();
  } catch (err) {
    next(err);
  }
}

function validarVerificacion(req, res, next) {
  try {
    asegurarBodyObjeto(req);
    req.datosValidados = acumularValidaciones({
      correo: () => validarCorreo(req.body.correo, 'correo'),
      codigo: () => validarCodigoSeisDigitos(req.body.codigo, 'codigo'),
    });
    next();
  } catch (err) {
    next(err);
  }
}

function validarReenvio(req, res, next) {
  try {
    asegurarBodyObjeto(req);
    req.datosValidados = acumularValidaciones({
      correo: () => validarCorreo(req.body.correo, 'correo'),
    });
    next();
  } catch (err) {
    next(err);
  }
}

function validarLogin(req, res, next) {
  try {
    asegurarBodyObjeto(req);
    req.datosValidados = acumularValidaciones({
      correo: () => validarCorreo(req.body.correo, 'correo'),
      password: () => {
        if (typeof req.body.password !== 'string' || !req.body.password) {
          throw new AppError(400, 'Datos inválidos', [
            { campo: 'password', mensaje: 'La contraseña es obligatoria' },
          ]);
        }
        return req.body.password;
      },
    });
    next();
  } catch (err) {
    next(err);
  }
}

function validarCanjeOAuth(req, res, next) {
  try {
    asegurarBodyObjeto(req);
    req.datosValidados = acumularValidaciones({
      codigo: () => validarTexto(req.body.codigo, 'codigo', 200, 10),
    });
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  validarRegistro,
  validarVerificacion,
  validarReenvio,
  validarLogin,
  validarCanjeOAuth,
};
