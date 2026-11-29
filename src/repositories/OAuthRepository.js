const { getDb } = require('../config/db');

class OAuthRepository {
  async crearState({ state, proveedor, ttlMinutos }) {
    const sql = getDb();
    const expiraEn = new Date(Date.now() + ttlMinutos * 60 * 1000);
    await sql`
      INSERT INTO authentication.oauth_state (state, proveedor, expira_en, usado)
      VALUES (${state}, ${proveedor}, ${expiraEn}, FALSE)
    `;
  }

  async verificarStateDisponible({ state, proveedor }) {
    const sql = getDb();
    const filas = await sql`
      SELECT state
        FROM authentication.oauth_state
       WHERE state = ${state}
         AND proveedor = ${proveedor}
         AND usado = FALSE
         AND expira_en > NOW()
       LIMIT 1
    `;
    return filas.length > 0;
  }

  async consumirStateAtomico({ state, proveedor }, tx = null) {
    const sql = tx || getDb();
    const filas = await sql`
      UPDATE authentication.oauth_state
         SET usado = TRUE
       WHERE state = ${state}
         AND proveedor = ${proveedor}
         AND usado = FALSE
         AND expira_en > NOW()
      RETURNING state
    `;
    return filas.length > 0;
  }

  async invalidarState(state) {
    if (!state || typeof state !== 'string') return;
    const sql = getDb();
    await sql`
      UPDATE authentication.oauth_state
         SET usado = TRUE
       WHERE state = ${state}
         AND usado = FALSE
    `;
  }

  async crearCodigoUnSoloUso({ codigoHash, cuentaId, ttlMinutos }) {
    const sql = getDb();
    const minutos = Math.min(5, Math.max(1, Number(ttlMinutos) || 5));
    const expiraEn = new Date(Date.now() + minutos * 60 * 1000);
    await sql`
      INSERT INTO authentication.oauth_codigo (codigo_hash, cuenta_id, expira_en, usado)
      VALUES (${codigoHash}, ${cuentaId}, ${expiraEn}, FALSE)
    `;
  }

  async canjearCodigoAtomico(codigoHash) {
    const sql = getDb();
    const [fila] = await sql`
      UPDATE authentication.oauth_codigo
         SET usado = TRUE
       WHERE codigo_hash = ${codigoHash}
         AND usado = FALSE
         AND expira_en > NOW()
      RETURNING cuenta_id
    `;
    return fila ? Number(fila.cuenta_id) : null;
  }
}

module.exports = new OAuthRepository();
