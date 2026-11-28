const express = require('express');
const authController = require('../controllers/AuthController');
const authJwt = require('../middleware/authJwt');
const {
  validarRegistro,
  validarVerificacion,
  validarReenvio,
  validarLogin,
} = require('../middleware/validateAuth');

const router = express.Router();

router.post('/registro', validarRegistro, (req, res, next) =>
  authController.registro(req, res, next)
);
router.post('/verificar', validarVerificacion, (req, res, next) =>
  authController.verificar(req, res, next)
);
router.post('/reenviar-verificacion', validarReenvio, (req, res, next) =>
  authController.reenviarVerificacion(req, res, next)
);
router.post('/login', validarLogin, (req, res, next) => authController.login(req, res, next));
router.get('/perfil', authJwt, (req, res, next) => authController.perfil(req, res, next));

module.exports = router;
