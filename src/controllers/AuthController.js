const authService = require('../services/AuthService');

class AuthController {
  async registro(req, res, next) {
    try {
      const resultado = await authService.registrar(req.datosValidados);
      res.status(201).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async verificar(req, res, next) {
    try {
      const resultado = await authService.verificarCorreo(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async reenviarVerificacion(req, res, next) {
    try {
      const resultado = await authService.reenviarVerificacion(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const resultado = await authService.loginCorreo(req.datosValidados);
      res.status(200).json(resultado);
    } catch (err) {
      next(err);
    }
  }

  async perfil(req, res, next) {
    try {
      const cuenta = await authService.obtenerPerfil(req.usuario.id);
      res.status(200).json(cuenta);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
