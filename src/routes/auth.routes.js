const express = require('express');
const authController = require('../controllers/AuthController');
const authJwt = require('../middleware/authJwt');
const {
  validarRegistro,
  validarVerificacion,
  validarReenvio,
  validarLogin,
  validarCanjeOAuth,
} = require('../middleware/validateAuth');

const router = express.Router();

// Autenticacion por correo y contrasena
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

// OAuth 2.0 Authorization Code (Google y Facebook)
router.get('/google', authController.iniciarOAuth('google'));
router.get('/google/callback', authController.callbackOAuth('google'));
router.get('/facebook', authController.iniciarOAuth('facebook'));
router.get('/facebook/callback', authController.callbackOAuth('facebook'));

// Recepcion de codigo efimero y canje por JWT (el JWT nunca viaja en la URL)
router.get('/oauth/resultado', (req, res, next) => authController.resultadoOAuth(req, res, next));
router.post('/oauth/token', validarCanjeOAuth, (req, res, next) =>
  authController.canjearOAuthToken(req, res, next)
);

module.exports = router;
