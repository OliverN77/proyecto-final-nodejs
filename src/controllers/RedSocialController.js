const redSocialService = require('../services/RedSocialService');

class RedSocialController {
  async listar(req, res, next) {
    try {
      const redes = await redSocialService.listar();
      res.status(200).json(redes);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorId(req, res, next) {
    try {
      const red = await redSocialService.obtenerPorId(req.paramsValidados.id);
      res.status(200).json(red);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creada = await redSocialService.crear(req.datosValidados);
      res.status(201).json(creada);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizada = await redSocialService.actualizar(
        req.paramsValidados.id,
        req.datosValidados
      );
      res.status(200).json(actualizada);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const resultado = await redSocialService.eliminar(req.paramsValidados.id);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RedSocialController();
