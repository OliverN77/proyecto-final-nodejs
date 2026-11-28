const { validarCorreo, validarTexto } = require('../utils/validators');

class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #verificada;
  #creadaEn;

  constructor({
    id = null,
    correo,
    nombre,
    passwordHash = null,
    verificada = false,
    creadaEn = null,
  }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.correo = correo;
    this.nombre = nombre;
    this.#passwordHash = passwordHash || null;
    this.#verificada = Boolean(verificada);
    this.#creadaEn = creadaEn;
  }

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = validarCorreo(valor, 'correo');
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = validarTexto(valor, 'nombre', 100);
  }

  get verificada() {
    return this.#verificada;
  }

  set verificada(valor) {
    this.#verificada = Boolean(valor);
  }

  get creadaEn() {
    return this.#creadaEn;
  }

  tienePassword() {
    return Boolean(this.#passwordHash);
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      verificada: fila.verificada,
      creadaEn: fila.creada_en,
    });
  }

  toPublic() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
    };
  }

  toJSON() {
    return this.toPublic();
  }
}

module.exports = Cuenta;
