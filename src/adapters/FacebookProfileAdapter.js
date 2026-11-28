/**
 * Patron Adapter: transforma la respuesta de la Graph API de Meta/Facebook
 * al contrato interno uniforme { proveedor, proveedorId, correo, nombre }.
 */
class FacebookProfileAdapter {
  static adaptar(raw) {
    if (!raw || typeof raw !== 'object') {
      return { proveedor: 'facebook', proveedorId: '', correo: null, nombre: '' };
    }

    const proveedorId = raw.id ? String(raw.id).trim() : '';
    const correo =
      typeof raw.email === 'string' && raw.email.trim()
        ? raw.email.trim().toLowerCase()
        : null;
    const baseNombre =
      raw.name || (correo ? correo.split('@')[0] : 'Usuario Facebook');

    return {
      proveedor: 'facebook',
      proveedorId,
      correo,
      nombre: String(baseNombre).trim().slice(0, 100),
    };
  }
}

module.exports = FacebookProfileAdapter;
