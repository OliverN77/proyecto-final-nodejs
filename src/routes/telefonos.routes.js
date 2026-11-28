const express = require('express');
const authJwt = require('../middleware/authJwt');
const telefonoController = require('../controllers/TelefonoController');
const {
  validarIdRuta,
  validarUsuarioIdRuta,
  validarCrearTelefono,
  validarActualizarTelefono,
} = require('../middleware/validateGestion');

const router = express.Router();

router.use(authJwt);

router.get('/usuario/:usuarioId', validarUsuarioIdRuta, (req, res, next) =>
  telefonoController.listarPorUsuario(req, res, next)
);
router.get('/', (req, res, next) => telefonoController.listar(req, res, next));
router.get('/:id', validarIdRuta, (req, res, next) =>
  telefonoController.obtenerPorId(req, res, next)
);
router.post('/', validarCrearTelefono, (req, res, next) =>
  telefonoController.crear(req, res, next)
);
router.put('/:id', validarActualizarTelefono, (req, res, next) =>
  telefonoController.actualizar(req, res, next)
);
router.delete('/:id', validarIdRuta, (req, res, next) =>
  telefonoController.eliminar(req, res, next)
);

module.exports = router;
