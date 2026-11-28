/**
 * Patron Adapter: transforma la estructura del endpoint OIDC userinfo de Google
 * al formato uniforme de perfil que consume el dominio de autenticacion.
 */
class GoogleProfileAdapter {
  static adaptar(raw) {
    if (!raw || typeof raw !== 'object') {
      return { proveedor: 'google', proveedorId: '', correo: null, nombre: '' };
    }

    const proveedorId = raw.sub ? String(raw.sub).trim() : raw.id ? String(raw.id).trim() : '';
    const correo =
      typeof raw.email === 'string' && raw.email.trim()
        ? raw.email.trim().toLowerCase()
        : null;
    const baseNombre =
      raw.name ||
      raw.given_name ||
      (correo ? correo.split('@')[0] : 'Usuario Google');

    return {
      proveedor: 'google',
      proveedorId,
      correo,
      nombre: String(baseNombre).trim().slice(0, 100),
    };
  }
}

module.exports = GoogleProfileAdapter;
