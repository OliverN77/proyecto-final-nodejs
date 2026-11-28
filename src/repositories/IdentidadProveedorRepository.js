const { getDb } = require('../config/db');
const IdentidadProveedor = require('../models/IdentidadProveedor');

class IdentidadProveedorRepository {
  async buscarPorProveedor(proveedor, proveedorId, tx = null) {
    const sql = tx || getDb();
    const [fila] = await sql`
      SELECT id, cuenta_id, proveedor, proveedor_id, creada_en
        FROM authentication.identidad_proveedor
       WHERE proveedor = ${proveedor}
         AND proveedor_id = ${proveedorId}
       LIMIT 1
    `;
    if (!fila) return null;
    return new IdentidadProveedor({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      proveedor: fila.proveedor,
      proveedorId: fila.proveedor_id,
    });
  }

  async vincular({ cuentaId, proveedor, proveedorId }, tx = null) {
    const sql = tx || getDb();
    const entidad = new IdentidadProveedor({ cuentaId, proveedor, proveedorId });
    const [fila] = await sql`
      INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_id)
      VALUES (${entidad.cuentaId}, ${entidad.proveedor}, ${entidad.proveedorId})
      ON CONFLICT (proveedor, proveedor_id)
      DO UPDATE SET cuenta_id = EXCLUDED.cuenta_id
      RETURNING id, cuenta_id, proveedor, proveedor_id
    `;
    return new IdentidadProveedor({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      proveedor: fila.proveedor,
      proveedorId: fila.proveedor_id,
    });
  }
}

module.exports = new IdentidadProveedorRepository();
