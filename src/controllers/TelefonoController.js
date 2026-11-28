const telefonoService = require('../services/TelefonoService');

class TelefonoController {
  async listar(req, res, next) {
    try {
      const telefonos = await telefonoService.listar();
      res.status(200).json(telefonos);
    } catch (err) {
      next(err);
    }
  }

  async listarPorUsuario(req, res, next) {
    try {
      const telefonos = await telefonoService.listarPorUsuario(req.paramsValidados.usuarioId);
      res.status(200).json(telefonos);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorId(req, res, next) {
    try {
      const telefono = await telefonoService.obtenerPorId(req.paramsValidados.id);
      res.status(200).json(telefono);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await telefonoService.crear(req.datosValidados);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await telefonoService.actualizar(
        req.paramsValidados.id,
        req.datosValidados
      );
      res.status(200).json(actualizado);
    } catch (err) {
      next(err);
    }
  }

  async eliminar(req, res, next) {
    try {
      const resultado = await telefonoService.eliminar(req.paramsValidados.id);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new TelefonoController();
