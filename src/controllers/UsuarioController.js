const usuarioService = require('../services/UsuarioService');

class UsuarioController {
  async listar(req, res, next) {
    try {
      const usuarios = await usuarioService.listar();
      res.status(200).json(usuarios);
    } catch (err) {
      next(err);
    }
  }

  async listarCompleto(req, res, next) {
    try {
      const usuarios = await usuarioService.listarCompleto();
      res.status(200).json(usuarios);
    } catch (err) {
      next(err);
    }
  }

  async obtenerPorId(req, res, next) {
    try {
      const detalle = await usuarioService.obtenerDetalle(req.paramsValidados.id);
      res.status(200).json(detalle);
    } catch (err) {
      next(err);
    }
  }

  async crear(req, res, next) {
    try {
      const creado = await usuarioService.crear(req.datosValidados);
      res.status(201).json(creado);
    } catch (err) {
      next(err);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await usuarioService.actualizar(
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
      const resultado = await usuarioService.eliminar(req.paramsValidados.id);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UsuarioController();
