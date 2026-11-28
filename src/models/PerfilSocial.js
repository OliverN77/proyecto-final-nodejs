const { validarEnteroPositivo, validarUrlHttp } = require('../utils/validators');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocialNombre;

  constructor({
    red_social_id,
    redSocialId,
    usuario_id,
    usuarioId,
    url_perfil,
    urlPerfil,
    red_social = null,
  }) {
    this.redSocialId = red_social_id !== undefined ? red_social_id : redSocialId;
    this.usuarioId = usuario_id !== undefined ? usuario_id : usuarioId;
    this.urlPerfil = url_perfil !== undefined ? url_perfil : urlPerfil;
    this.#redSocialNombre = red_social ? String(red_social) : null;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  set redSocialId(valor) {
    this.#redSocialId = validarEnteroPositivo(valor, 'red_social_id');
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set usuarioId(valor) {
    this.#usuarioId = validarEnteroPositivo(valor, 'usuario_id');
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  set urlPerfil(valor) {
    this.#urlPerfil = validarUrlHttp(valor, 'url_perfil');
  }

  get redSocialNombre() {
    return this.#redSocialNombre;
  }

  static fromRow(fila) {
    if (!fila) return null;
    return new PerfilSocial({
      red_social_id: fila.red_social_id,
      usuario_id: fila.usuario_id,
      url_perfil: fila.url_perfil,
      red_social: fila.red_social || null,
    });
  }

  toJSON() {
    const salida = {
      red_social_id: this.#redSocialId,
      usuario_id: this.#usuarioId,
      url_perfil: this.#urlPerfil,
    };
    if (this.#redSocialNombre) {
      salida.red_social = this.#redSocialNombre;
    }
    return salida;
  }
}

module.exports = PerfilSocial;
