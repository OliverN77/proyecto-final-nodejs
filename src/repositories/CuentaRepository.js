const { getDb } = require('../config/db');
const Cuenta = require('../models/Cuenta');

class CuentaRepository {
  async buscarPorCorreo(correo, tx = null) {
    const sql = tx || getDb();
    const [fila] = await sql`
      SELECT id, correo, nombre, password_hash, verificada, creada_en
        FROM authentication.cuenta
       WHERE correo = ${correo}
       LIMIT 1
    `;
    return Cuenta.fromRow(fila);
  }

  async buscarPorId(id, tx = null) {
    const sql = tx || getDb();
    const [fila] = await sql`
      SELECT id, correo, nombre, password_hash, verificada, creada_en
        FROM authentication.cuenta
       WHERE id = ${id}
       LIMIT 1
    `;
    return Cuenta.fromRow(fila);
  }

  async crearConPassword({ correo, nombre, passwordHash }, tx = null) {
    const sql = tx || getDb();
    const [fila] = await sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${correo}, ${nombre}, ${passwordHash}, FALSE)
      RETURNING id, correo, nombre, password_hash, verificada, creada_en
    `;
    return Cuenta.fromRow(fila);
  }

  async crearVerificadaOAuth({ correo, nombre }, tx = null) {
    const sql = tx || getDb();
    const [fila] = await sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${correo}, ${nombre}, NULL, TRUE)
      RETURNING id, correo, nombre, password_hash, verificada, creada_en
    `;
    return Cuenta.fromRow(fila);
  }

  async asegurarVerificadaPorOAuth(cuenta, tx = null) {
    const sql = tx || getDb();
    if (cuenta.verificada) {
      return cuenta;
    }
    // Regla critica del enunciado (6.2.4): si existia una cuenta no verificada con ese correo,
    // se anula su password_hash para impedir apropiacion previa de correo ajeno y se verifica.
    const [fila] = await sql`
      UPDATE authentication.cuenta
         SET password_hash = NULL,
             verificada = TRUE
       WHERE id = ${cuenta.id}
      RETURNING id, correo, nombre, password_hash, verificada, creada_en
    `;
    return Cuenta.fromRow(fila);
  }
}

module.exports = new CuentaRepository();
