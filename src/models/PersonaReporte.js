const AppError = require('../utils/AppError');

function calcularEdadFallback(fechaStr) {
  if (typeof fechaStr !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(fechaStr)) {
    return 0;
  }
  const [anio, mes, dia] = fechaStr.slice(0, 10).split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - anio;
  const mesActual = hoy.getUTCMonth() + 1;
  const diaActual = hoy.getUTCDate();
  if (mesActual < mes || (mesActual === mes && diaActual < dia)) {
    edad -= 1;
  }
  return Math.max(0, edad);
}

class PersonaReporte {
  #id;
  #nombreCompleto;
  #fechaNacimiento;
  #edad;
  #ciudad;
  #telefonos;
  #perfilesSociales;

  constructor(raw = {}) {
    if (!raw || typeof raw !== 'object') {
      throw new AppError(502, 'Formato inválido en los datos recibidos de gestión de personal');
    }

    const nombre = String(raw.nombre || '').trim();
    const apellido = String(raw.apellido || '').trim();
    const completo = `${nombre} ${apellido}`.trim();

    if (!completo) {
      throw new AppError(502, 'Registro de persona incompleto recibido desde gestión de personal');
    }

    this.#id = raw.id !== undefined ? Number(raw.id) : null;
    this.#nombreCompleto = completo;
    this.#fechaNacimiento = String(raw.fecha_nacimiento || raw.fechaNacimiento || '').slice(0, 10);
    this.#edad =
      typeof raw.edad === 'number' && Number.isFinite(raw.edad)
        ? raw.edad
        : calcularEdadFallback(this.#fechaNacimiento);
    this.#ciudad = String(raw.ciudad || 'No especificada').trim();

    const listaTel = Array.isArray(raw.telefonos) ? raw.telefonos : [];
    this.#telefonos = listaTel.map((t) => ({
      numero: String(t.numero || '').trim(),
      tipo: String(t.tipo || 'Otro').trim(),
      activo: t.activo !== undefined ? Boolean(t.activo) : true,
    }));

    const listaPerfiles = Array.isArray(raw.perfiles_sociales)
      ? raw.perfiles_sociales
      : Array.isArray(raw.perfiles)
      ? raw.perfiles
      : [];
    this.#perfilesSociales = listaPerfiles.map((p) => ({
      redSocial: String(p.red_social || p.nombre_red || `Red #${p.red_social_id || ''}`).trim(),
      urlPerfil: String(p.url_perfil || '').trim(),
    }));
  }

  get id() {
    return this.#id;
  }

  get nombreCompleto() {
    return this.#nombreCompleto;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  get edad() {
    return this.#edad;
  }

  get ciudad() {
    return this.#ciudad;
  }

  get telefonos() {
    return [...this.#telefonos];
  }

  get perfilesSociales() {
    return [...this.#perfilesSociales];
  }

  get tieneTelefonos() {
    return this.#telefonos.length > 0;
  }

  get tienePerfiles() {
    return this.#perfilesSociales.length > 0;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre_completo: this.#nombreCompleto,
      fecha_nacimiento: this.#fechaNacimiento,
      edad: this.#edad,
      ciudad: this.#ciudad,
      telefonos: this.telefonos,
      perfiles_sociales: this.perfilesSociales,
    };
  }
}

module.exports = PersonaReporte;
