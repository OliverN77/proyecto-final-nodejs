const Usuario = require('../models/Usuario');
const usuarioRepository = require('../repositories/UsuarioRepository');
const telefonoRepository = require('../repositories/TelefonoRepository');
const perfilSocialRepository = require('../repositories/PerfilSocialRepository');
const AppError = require('../utils/AppError');

class UsuarioService {
  async listar() {
    const usuarios = await usuarioRepository.listarActivos();
    return usuarios.map((u) => u.toJSON());
  }

  async listarCompleto() {
    const [usuarios, telefonos, perfiles] = await Promise.all([
      usuarioRepository.listarActivos(),
      telefonoRepository.listarTodosDeUsuariosActivos(),
      perfilSocialRepository.listarTodosDeUsuariosActivos(),
    ]);

    const telefonosPorUsuario = new Map();
    for (const tel of telefonos) {
      const json = tel.toJSON();
      if (!telefonosPorUsuario.has(json.usuario_id)) {
        telefonosPorUsuario.set(json.usuario_id, []);
      }
      telefonosPorUsuario.get(json.usuario_id).push(json);
    }

    const perfilesPorUsuario = new Map();
    for (const perfil of perfiles) {
      const json = perfil.toJSON();
      if (!perfilesPorUsuario.has(json.usuario_id)) {
        perfilesPorUsuario.set(json.usuario_id, []);
      }
      perfilesPorUsuario.get(json.usuario_id).push(json);
    }

    return usuarios.map((u) => {
      const base = u.toJSON();
      return {
        ...base,
        telefonos: telefonosPorUsuario.get(base.id) || [],
        perfiles_sociales: perfilesPorUsuario.get(base.id) || [],
      };
    });
  }

  async obtenerDetalle(id) {
    const usuario = await usuarioRepository.buscarActivoPorId(id);
    if (!usuario) {
      throw new AppError(404, 'Persona no encontrada');
    }

    const [telefonos, perfiles] = await Promise.all([
      telefonoRepository.listarPorUsuario(id),
      perfilSocialRepository.listarPorUsuario(id),
    ]);

    return {
      ...usuario.toJSON(),
      telefonos: telefonos.map((t) => t.toJSON()),
      perfiles_sociales: perfiles.map((p) => p.toJSON()),
    };
  }

  async crear(datos) {
    const borrador = new Usuario(datos);
    const creado = await usuarioRepository.crear({
      nombre: borrador.nombre,
      apellido: borrador.apellido,
      fechaNacimiento: borrador.fechaNacimiento,
      ciudad: borrador.ciudad,
    });
    return creado.toJSON();
  }

  async actualizar(id, datos) {
    const borrador = new Usuario({ id, ...datos });
    const actualizado = await usuarioRepository.actualizar(id, {
      nombre: borrador.nombre,
      apellido: borrador.apellido,
      fechaNacimiento: borrador.fechaNacimiento,
      ciudad: borrador.ciudad,
    });

    if (!actualizado) {
      throw new AppError(404, 'Persona no encontrada');
    }

    return actualizado.toJSON();
  }

  async eliminar(id) {
    const eliminado = await usuarioRepository.borradoLogico(id);
    if (!eliminado) {
      throw new AppError(404, 'Persona no encontrada');
    }
    return { mensaje: 'Persona eliminada correctamente' };
  }
}

module.exports = new UsuarioService();
