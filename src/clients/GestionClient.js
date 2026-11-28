const env = require('../config/env');
const AppError = require('../utils/AppError');

class GestionClient {
  static #fetchImpl = global.fetch;

  static setFetchForTesting(fn) {
    GestionClient.#fetchImpl = fn || global.fetch;
  }

  async obtenerPersonasCompletas(token) {
    const url = `${env.GESTION_URL}/api/usuarios/completo`;

    try {
      const respuesta = await GestionClient.#fetchImpl(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(env.GESTION_TIMEOUT_MS),
      });

      if (respuesta.status === 401 || respuesta.status === 403) {
        throw new AppError(respuesta.status, 'Token rechazado por gestión de personal');
      }

      if (!respuesta.ok) {
        throw new AppError(502, 'Gestión de personal respondió con un estado de error');
      }

      const datos = await respuesta.json();
      if (!Array.isArray(datos)) {
        throw new AppError(502, 'Respuesta inesperada del servicio de gestión de personal');
      }

      return datos;
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }
      throw new AppError(503, 'El servicio de gestión de personal no está disponible');
    }
  }
}

module.exports = GestionClient;
