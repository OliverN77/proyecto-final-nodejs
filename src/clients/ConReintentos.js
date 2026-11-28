const logger = require('../utils/logger');

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Patron Decorator: envuelve el cliente HTTP hacia srv-gestion agregando politica
 * de reintentos ante fallos transitorios de red o arranque en frio (Render 502/503),
 * sin modificar la clase GestionClient ni reintentar errores de autorizacion (401/403).
 */
class ConReintentos {
  #clienteEnvuelto;
  #maxReintentos;
  #esperaBaseMs;

  constructor(clienteEnvuelto, { maxReintentos = 1, esperaBaseMs = 800 } = {}) {
    this.#clienteEnvuelto = clienteEnvuelto;
    this.#maxReintentos = Math.max(0, Number(maxReintentos) || 0);
    this.#esperaBaseMs = Math.max(50, Number(esperaBaseMs) || 800);
  }

  async obtenerPersonasCompletas(token) {
    let ultimoError;

    for (let intento = 0; intento <= this.#maxReintentos; intento += 1) {
      try {
        return await this.#clienteEnvuelto.obtenerPersonasCompletas(token);
      } catch (err) {
        ultimoError = err;
        const esTransitorio = !err.status || err.status === 502 || err.status === 503;

        if (!esTransitorio || intento === this.#maxReintentos) {
          throw err;
        }

        logger.warn(
          `Reintentando consulta a srv-gestion (intento ${intento + 1}/${this.#maxReintentos})`
        );
        await esperar(this.#esperaBaseMs * (intento + 1));
      }
    }

    throw ultimoError;
  }
}

module.exports = ConReintentos;
