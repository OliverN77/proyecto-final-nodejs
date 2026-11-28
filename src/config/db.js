const postgres = require('postgres');
const env = require('./env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

/**
 * Patron Singleton: garantiza una unica instancia compartida del pool de conexiones
 * hacia PostgreSQL (Supabase) durante todo el ciclo de vida del proceso.
 */
class DatabasePoolSingleton {
  static #instancia = null;

  constructor() {
    throw new Error('Use DatabasePoolSingleton.getInstance() o getDb()');
  }

  static getInstance() {
    if (!DatabasePoolSingleton.#instancia) {
      if (!env.DB_HOST || !env.DB_USER || !env.DB_NAME) {
        logger.error('Variables DB_HOST, DB_USER o DB_NAME no configuradas');
        throw new AppError(500, 'Configuración de base de datos incompleta en el servidor');
      }

      DatabasePoolSingleton.#instancia = postgres({
        host: env.DB_HOST,
        port: Number(env.DB_PORT),
        username: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        ssl: env.DB_SSL ? 'require' : false,
        max: 5,
        idle_timeout: 20,
        connect_timeout: 30,
        prepare: false,
      });
    }
    return DatabasePoolSingleton.#instancia;
  }

  static setInstanceForTesting(mockSql) {
    DatabasePoolSingleton.#instancia = mockSql;
  }
}

function getDb() {
  return DatabasePoolSingleton.getInstance();
}

module.exports = { getDb, DatabasePoolSingleton };
