const AppError = require('../utils/AppError');

const MAX_INTENTOS = 5;

class VerificacionCorreo {
  #id;
  #cuentaId;
  #codigoHash;
  #expiraEn;
  #usado;
  #intentos;

  constructor({ id = null, cuentaId, codigoHash, expiraEn, usado = false, intentos = 0 }) {
    if (!cuentaId || Number(cuentaId) <= 0) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'cuenta_id', mensaje: 'Identificador de cuenta inválido' },
      ]);
    }
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.#cuentaId = Number(cuentaId);
    this.#codigoHash = String(codigoHash);
    this.#expiraEn = expiraEn instanceof Date ? expiraEn : new Date(expiraEn);
    this.#usado = Boolean(usado);
    this.#intentos = Number(intentos) || 0;
  }

  get id() {
    return this.#id;
  }

  get cuentaId() {
    return this.#cuentaId;
  }

  get codigoHash() {
    return this.#codigoHash;
  }

  get expiraEn() {
    return this.#expiraEn;
  }

  get usado() {
    return this.#usado;
  }

  get intentos() {
    return this.#intentos;
  }

  estaVencido(ahora = new Date()) {
    return this.#expiraEn.getTime() <= ahora.getTime();
  }

  bloqueadoPorIntentos() {
    return this.#intentos >= MAX_INTENTOS;
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new VerificacionCorreo({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      codigoHash: fila.codigo_hash,
      expiraEn: fila.expira_en,
      usado: fila.usado,
      intentos: fila.intentos,
    });
  }

  toJSON() {
    return {
      id: this.#id,
      cuenta_id: this.#cuentaId,
      expira_en: this.#expiraEn.toISOString(),
      usado: this.#usado,
      intentos: this.#intentos,
    };
  }
}

VerificacionCorreo.MAX_INTENTOS = MAX_INTENTOS;

module.exports = VerificacionCorreo;
