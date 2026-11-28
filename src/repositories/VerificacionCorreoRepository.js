const { getDb } = require('../config/db');
const VerificacionCorreo = require('../models/VerificacionCorreo');
const Cuenta = require('../models/Cuenta');

class VerificacionCorreoRepository {
  async invalidarAnteriores(cuentaId, tx = null) {
    const sql = tx || getDb();
    await sql`
      UPDATE authentication.verificacion_correo
         SET usado = TRUE
       WHERE cuenta_id = ${cuentaId}
         AND usado = FALSE
    `;
  }

  async crear({ cuentaId, codigoHash, ttlMinutos }, tx = null) {
    const sql = tx || getDb();
    const expiraEn = new Date(Date.now() + ttlMinutos * 60 * 1000);
    const [fila] = await sql`
      INSERT INTO authentication.verificacion_correo (cuenta_id, codigo_hash, expira_en, usado, intentos)
      VALUES (${cuentaId}, ${codigoHash}, ${expiraEn}, FALSE, 0)
      RETURNING id, cuenta_id, codigo_hash, expira_en, usado, intentos
    `;
    return VerificacionCorreo.fromRow(fila);
  }

  async obtenerUltimoNoUsado(cuentaId) {
    const sql = getDb();
    const [fila] = await sql`
      SELECT id, cuenta_id, codigo_hash, expira_en, usado, intentos
        FROM authentication.verificacion_correo
       WHERE cuenta_id = ${cuentaId}
         AND usado = FALSE
       ORDER BY creada_en DESC, id DESC
       LIMIT 1
    `;
    return VerificacionCorreo.fromRow(fila);
  }

  async registrarIntentoFallido(id, nuevoTotalIntentos) {
    const sql = getDb();
    const bloquear = nuevoTotalIntentos >= VerificacionCorreo.MAX_INTENTOS;
    await sql`
      UPDATE authentication.verificacion_correo
         SET intentos = ${nuevoTotalIntentos},
             usado = ${bloquear}
       WHERE id = ${id}
    `;
  }

  async confirmarCuentaYCodigo(verificacionId, cuentaId) {
    const sql = getDb();
    return sql.begin(async (tx) => {
      await tx`
        UPDATE authentication.verificacion_correo
           SET usado = TRUE
         WHERE id = ${verificacionId}
      `;
      const [filaCuenta] = await tx`
        UPDATE authentication.cuenta
           SET verificada = TRUE
         WHERE id = ${cuentaId}
        RETURNING id, correo, nombre, password_hash, verificada, creada_en
      `;
      return Cuenta.fromRow(filaCuenta);
    });
  }
}

module.exports = new VerificacionCorreoRepository();
