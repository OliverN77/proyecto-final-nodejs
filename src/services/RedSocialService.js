const RedSocial = require('../models/RedSocial');
const redSocialRepository = require('../repositories/RedSocialRepository');
const AppError = require('../utils/AppError');

class RedSocialService {
  async listar() {
    const redes = await redSocialRepository.listarTodas();
    return redes.map((r) => r.toJSON());
  }

  async obtenerPorId(id) {
    const red = await redSocialRepository.buscarPorId(id);
    if (!red) {
      throw new AppError(404, 'Red social no encontrada');
    }
    return red.toJSON();
  }

  async crear(datos) {
    const borrador = new RedSocial(datos);
    try {
      const creada = await redSocialRepository.crear({ nombre: borrador.nombre });
      return creada.toJSON();
    } catch (err) {
      if (err && err.code === '23505') {
        throw new AppError(409, 'Ya existe una red social con ese nombre');
      }
      throw err;
    }
  }

  async actualizar(id, datos) {
    const borrador = new RedSocial({ id, ...datos });
    try {
      const actualizada = await redSocialRepository.actualizar(id, {
        nombre: borrador.nombre,
      });
      if (!actualizada) {
        throw new AppError(404, 'Red social no encontrada');
      }
      return actualizada.toJSON();
    } catch (err) {
      if (err && err.code === '23505') {
        throw new AppError(409, 'Ya existe una red social con ese nombre');
      }
      throw err;
    }
  }

  async eliminar(id) {
    try {
      const eliminada = await redSocialRepository.eliminar(id);
      if (!eliminada) {
        throw new AppError(404, 'Red social no encontrada');
      }
      return { mensaje: 'Red social eliminada correctamente' };
    } catch (err) {
      if (err && err.code === '23503') {
        throw new AppError(
          409,
          'No se puede eliminar la red social porque tiene perfiles sociales asociados'
        );
      }
      throw err;
    }
  }
}

module.exports = new RedSocialService();
