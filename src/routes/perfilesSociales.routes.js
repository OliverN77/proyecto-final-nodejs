const express = require('express');
const authJwt = require('../middleware/authJwt');
const perfilSocialController = require('../controllers/PerfilSocialController');
const {
  validarUsuarioIdRuta,
  validarClavePerfilRuta,
  validarCrearPerfilSocial,
  validarActualizarPerfilSocial,
} = require('../middleware/validateGestion');

const router = express.Router();

router.use(authJwt);

router.get('/usuario/:usuarioId', validarUsuarioIdRuta, (req, res, next) =>
  perfilSocialController.listarPorUsuario(req, res, next)
);
router.get('/', (req, res, next) => perfilSocialController.listar(req, res, next));
router.get('/:redSocialId/:usuarioId', validarClavePerfilRuta, (req, res, next) =>
  perfilSocialController.obtenerPorClave(req, res, next)
);
router.post('/', validarCrearPerfilSocial, (req, res, next) =>
  perfilSocialController.crear(req, res, next)
);
router.put('/:redSocialId/:usuarioId', validarActualizarPerfilSocial, (req, res, next) =>
  perfilSocialController.actualizar(req, res, next)
);
router.delete('/:redSocialId/:usuarioId', validarClavePerfilRuta, (req, res, next) =>
  perfilSocialController.eliminar(req, res, next)
);

module.exports = router;
