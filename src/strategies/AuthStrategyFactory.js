const CorreoStrategy = require('./CorreoStrategy');
const GoogleStrategy = require('./GoogleStrategy');
const FacebookStrategy = require('./FacebookStrategy');
const AppError = require('../utils/AppError');

/**
 * Patron Factory Method: centraliza la instanciacion de estrategias de autenticacion
 * evitando condicionales dispersos en controladores o servicios.
 */
class AuthStrategyFactory {
  static crear(metodo) {
    const clave = typeof metodo === 'string' ? metodo.trim().toLowerCase() : '';

    switch (clave) {
      case 'correo':
        return new CorreoStrategy();
      case 'google':
        return new GoogleStrategy();
      case 'facebook':
        return new FacebookStrategy();
      default:
        throw new AppError(400, `Proveedor o método de autenticación no soportado: ${metodo}`);
    }
  }
}

module.exports = AuthStrategyFactory;
