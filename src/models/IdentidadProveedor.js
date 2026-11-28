const AppError = require('../utils/AppError');
const { validarTexto } = require('../utils/validators');

const PROVEEDORES_VALIDOS = ['google', 'facebook'];

class IdentidadProveedor {
  #id;
  #cuentaId;
  #proveedor;
  #proveedorId;

  constructor({ id = null, cuentaId = null, proveedor, proveedorId }) {
    this.#id = id !== null && id !== undefined ? Number(id) : null;
    this.#cuentaId = cuentaId !== null && cuentaId !== undefined ? Number(cuentaId) : null;
    this.proveedor = proveedor;
    this.proveedorId = proveedorId;
  }

  get id() {
    return this.#id;
  }

  get cuentaId() {
    return this.#cuentaId;
  }

  get proveedor() {
    return this.#proveedor;
  }

  set proveedor(valor) {
    const limpio = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
    if (!PROVEEDORES_VALIDOS.includes(limpio)) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'proveedor', mensaje: 'Proveedor OAuth no soportado' },
      ]);
    }
    this.#proveedor = limpio;
  }

  get proveedorId() {
    return this.#proveedorId;
  }

  set proveedorId(valor) {
    this.#proveedorId = validarTexto(String(valor || ''), 'proveedor_id', 100);
  }

  toJSON() {
    return {
      id: this.#id,
      cuenta_id: this.#cuentaId,
      proveedor: this.#proveedor,
      proveedor_id: this.#proveedorId,
    };
  }
}

module.exports = IdentidadProveedor;
