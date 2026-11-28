/**
 * Patron Strategy (interfaz base): define el contrato comun para los distintos
 * mecanismos de autenticacion soportados por el microservicio.
 */
class AuthStrategy {
  async autenticar(_credenciales) {
    throw new Error('El metodo autenticar() debe ser implementado por la estrategia concreta');
  }
}

module.exports = AuthStrategy;
