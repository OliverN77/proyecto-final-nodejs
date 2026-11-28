const Telefono = require('../models/Telefono');
const telefonoRepository = require('../repositories/TelefonoRepository');
const usuarioRepository = require('../repositories/UsuarioRepository');
const AppError = require('../utils/AppError');

class TelefonoService {
  async listar() {
    const telefonos = await telefonoRepository.listarTodosDeUsuariosActivos();
    return telefonos.map((t) => t.toJSON());
  }

  async listarPorUsuario(usuarioId) {
    const usuario = await usuarioRepository.buscarActivoPorId(usuarioId);
    if (!usuario) {
      throw new AppError(404, 'Persona no encontrada');
    }
    const telefonos = await telefonoRepository.listarPorUsuario(usuarioId);
    return telefonos.map((t) => t.toJSON());
  }

  async obtenerPorId(id) {
    const telefono = await telefonoRepository.buscarPorId(id);
    if (!telefono) {
      throw new AppError(404, 'Teléfono no encontrado');
    }
    return telefono.toJSON();
  }

  async crear(datos) {
    const borrador = new Telefono(datos);
    const usuario = await usuarioRepository.buscarActivoPorId(borrador.usuarioId);
    if (!usuario) {
      throw new AppError(400, 'La persona indicada no existe o está inactiva');
    }

    const creado = await telefonoRepository.crear({
      numero: borrador.numero,
      tipo: borrador.tipo,
      activo: borrador.activo,
      usuarioId: borrador.usuarioId,
    });

    return creado.toJSON();
  }

  async actualizar(id, datos) {
    const existente = await telefonoRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, 'Teléfono no encontrado');
    }

    const borrador = new Telefono({ id, ...datos });
    const usuario = await usuarioRepository.buscarActivoPorId(borrador.usuarioId);
    if (!usuario) {
      throw new AppError(400, 'La persona indicada no existe o está inactiva');
    }

    const actualizado = await telefonoRepository.actualizar(id, {
      numero: borrador.numero,
      tipo: borrador.tipo,
      activo: borrador.activo,
      usuarioId: borrador.usuarioId,
    });

    return actualizado.toJSON();
  }

  async eliminar(id) {
    const existente = await telefonoRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, 'Teléfono no encontrado');
    }

    await telefonoRepository.eliminar(id);
    return { mensaje: 'Teléfono eliminado correctamente' };
  }
}

module.exports = new TelefonoService();
