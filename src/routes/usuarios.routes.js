const express = require('express');
const authJwt = require('../middleware/authJwt');
const usuarioController = require('../controllers/UsuarioController');
const telefonoController = require('../controllers/TelefonoController');
const perfilSocialController = require('../controllers/PerfilSocialController');
const {
  validarIdRuta,
  validarUsuarioIdRuta,
  validarCrearUsuario,
  validarActualizarUsuario,
} = require('../middleware/validateGestion');

const router = express.Router();

router.use(authJwt);

// IMPORTANTE: declarar /completo ANTES de /:id (regla 2.5 y 12)
router.get('/completo', (req, res, next) => usuarioController.listarCompleto(req, res, next));

router.get('/', (req, res, next) => usuarioController.listar(req, res, next));
router.get('/:usuarioId/telefonos', validarUsuarioIdRuta, (req, res, next) =>
  telefonoController.listarPorUsuario(req, res, next)
);
router.get('/:usuarioId/perfiles-sociales', validarUsuarioIdRuta, (req, res, next) =>
  perfilSocialController.listarPorUsuario(req, res, next)
);
router.get('/:id', validarIdRuta, (req, res, next) =>
  usuarioController.obtenerPorId(req, res, next)
);
router.post('/', validarCrearUsuario, (req, res, next) =>
  usuarioController.crear(req, res, next)
);
router.put('/:id', validarActualizarUsuario, (req, res, next) =>
  usuarioController.actualizar(req, res, next)
);
router.delete('/:id', validarIdRuta, (req, res, next) =>
  usuarioController.eliminar(req, res, next)
);

module.exports = router;
