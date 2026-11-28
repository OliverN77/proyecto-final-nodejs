const perfilSocialService = require('../services/PerfilSocialService');

class PerfilSocialController {
  async listar(req, res, next) {
    try {
      const perfiles = await perfilSocialService.listar();
      res.status(200).json(perfiles);
    } catch (err) {
      next(err);
    }
  }

  async listarPorUsuario(req, res, next) {
    try {
      const perfiles = await perfilSocialService.listarPorUsuario(req.paramsValidados.usuarioId);
      res.status(200).json(perfiles);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorClave(req, res, next) {
    try {
      const perfil = await perfilSocialService.obtenerPorClave(
        req.paramsValidados.redSocialId,
        req.paramsValidados.usuarioId
      );
      res.status(200).json(perfil);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await perfilSocialService.crear(req.datosValidados);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await perfilSocialService.actualizar(
        req.paramsValidados.redSocialId,
        req.paramsValidados.usuarioId,
        req.datosValidados
      );
      res.status(200).json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const resultado = await perfilSocialService.eliminar(
        req.paramsValidados.redSocialId,
        req.paramsValidados.usuarioId
      );
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new PerfilSocialController();
