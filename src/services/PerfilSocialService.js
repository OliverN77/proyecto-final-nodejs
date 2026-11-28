const PerfilSocial = require('../models/PerfilSocial');
const perfilSocialRepository = require('../repositories/PerfilSocialRepository');
const usuarioRepository = require('../repositories/UsuarioRepository');
const redSocialRepository = require('../repositories/RedSocialRepository');
const AppError = require('../utils/AppError');

class PerfilSocialService {
  async listar() {
    const perfiles = await perfilSocialRepository.listarTodosDeUsuariosActivos();
    return perfiles.map((p) => p.toJSON());
  }

  async listarPorUsuario(usuarioId) {
    const usuario = await usuarioRepository.buscarActivoPorId(usuarioId);
    if (!usuario) {
      throw new AppError(404, 'Persona no encontrada');
    }
    const perfiles = await perfilSocialRepository.listarPorUsuario(usuarioId);
    return perfiles.map((p) => p.toJSON());
  }

  async obtenerPorClave(redSocialId, usuarioId) {
    const perfil = await perfilSocialRepository.buscarPorClave(redSocialId, usuarioId);
    if (!perfil) {
      throw new AppError(404, 'Perfil social no encontrado');
    }
    return perfil.toJSON();
  }

  async crear(datos) {
    const borrador = new PerfilSocial(datos);

    const [usuario, redSocial] = await Promise.all([
      usuarioRepository.buscarActivoPorId(borrador.usuarioId),
      redSocialRepository.buscarPorId(borrador.redSocialId),
    ]);

    if (!usuario) {
      throw new AppError(400, 'La persona indicada no existe o está inactiva');
    }
    if (!redSocial) {
      throw new AppError(400, 'La red social indicada no existe');
    }

    try {
      const creado = await perfilSocialRepository.crear({
        redSocialId: borrador.redSocialId,
        usuarioId: borrador.usuarioId,
        urlPerfil: borrador.urlPerfil,
      });
      return creado.toJSON();
    } catch (err) {
      if (err && err.code === '23505') {
        throw new AppError(409, 'La persona ya tiene un perfil registrado en esta red social');
      }
      throw err;
    }
  }

  async actualizar(redSocialId, usuarioId, datos) {
    const existente = await perfilSocialRepository.buscarPorClave(redSocialId, usuarioId);
    if (!existente) {
      throw new AppError(404, 'Perfil social no encontrado');
    }

    const borrador = new PerfilSocial({
      red_social_id: redSocialId,
      usuario_id: usuarioId,
      url_perfil: datos.url_perfil,
    });

    const actualizado = await perfilSocialRepository.actualizar(redSocialId, usuarioId, {
      urlPerfil: borrador.urlPerfil,
    });

    return actualizado.toJSON();
  }

  async eliminar(redSocialId, usuarioId) {
    const existente = await perfilSocialRepository.buscarPorClave(redSocialId, usuarioId);
    if (!existente) {
      throw new AppError(404, 'Perfil social no encontrado');
    }

    await perfilSocialRepository.eliminar(redSocialId, usuarioId);
    return { mensaje: 'Perfil social eliminado correctamente' };
  }
}

module.exports = new PerfilSocialService();
