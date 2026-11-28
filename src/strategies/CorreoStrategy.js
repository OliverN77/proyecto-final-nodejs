const AuthStrategy = require('./AuthStrategy');
const cuentaRepository = require('../repositories/CuentaRepository');
const passwordUtils = require('../utils/password');
const AppError = require('../utils/AppError');

const MENSAJE_CREDENCIALES_INCORRECTAS = 'Credenciales incorrectas';

/**
 * Estrategia concreta de autenticacion por correo y contrasena.
 * Garantiza respuesta uniforme 401 para correo inexistente, cuenta OAuth sin clave o clave errada,
 * y 403 cuando la clave coincide pero la cuenta aun no ha verificado su correo.
 */
class CorreoStrategy extends AuthStrategy {
  async autenticar({ correo, password }) {
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);

    if (!cuenta || !cuenta.tienePassword()) {
      throw new AppError(401, MENSAJE_CREDENCIALES_INCORRECTAS);
    }

    const coincide = await passwordUtils.verify(password, cuenta.passwordHash);
    if (!coincide) {
      throw new AppError(401, MENSAJE_CREDENCIALES_INCORRECTAS);
    }

    if (!cuenta.verificada) {
      throw new AppError(403, 'La cuenta aún no ha sido verificada. Revise su correo electrónico');
    }

    return cuenta;
  }
}

module.exports = CorreoStrategy;
