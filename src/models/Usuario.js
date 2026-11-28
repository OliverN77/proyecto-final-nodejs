const {
  validarTexto,
  validarFechaNacimiento,
  calcularEdad,
} = require('../utils/validators');

class Usuario {
  #id;
  #nombre;
  #apellido;
  #fechaNacimiento;
  #ciudad;
  #estado;

  constructor({ id = null, nombre, apellido, fecha_nacimiento, fechaNacimiento, ciudad, estado = 1 }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fecha_nacimiento !== undefined ? fecha_nacimiento : fechaNacimiento;
    this.ciudad = ciudad;
    this.#estado = Number(estado) === 0 ? 0 : 1;
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = validarTexto(valor, 'nombre', 80);
  }

  get apellido() {
    return this.#apellido;
  }

  set apellido(valor) {
    this.#apellido = validarTexto(valor, 'apellido', 80);
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  set fechaNacimiento(valor) {
    this.#fechaNacimiento = validarFechaNacimiento(valor, 'fecha_nacimiento');
  }

  get ciudad() {
    return this.#ciudad;
  }

  set ciudad(valor) {
    this.#ciudad = validarTexto(valor, 'ciudad', 80);
  }

  get estado() {
    return this.#estado;
  }

  get edad() {
    return calcularEdad(this.#fechaNacimiento);
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new Usuario({
      id: fila.id,
      nombre: fila.nombre,
      apellido: fila.apellido,
      fecha_nacimiento: fila.fecha_nacimiento,
      ciudad: fila.ciudad,
      estado: fila.estado ?? 1,
    });
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      fecha_nacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
    };
  }
}

module.exports = Usuario;
