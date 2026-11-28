const express = require('express');
const authJwt = require('../middleware/authJwt');
const redSocialController = require('../controllers/RedSocialController');
const {
  validarIdRuta,
  validarCrearRedSocial,
  validarActualizarRedSocial,
} = require('../middleware/validateGestion');

const router = express.Router();

router.use(authJwt);

router.get('/', (req, res, next) => redSocialController.listar(req, res, next));
router.get('/:id', validarIdRuta, (req, res, next) =>
  redSocialController.obtenerPorId(req, res, next)
);
router.post('/', validarCrearRedSocial, (req, res, next) =>
  redSocialController.crear(req, res, next)
);
router.put('/:id', validarActualizarRedSocial, (req, res, next) =>
  redSocialController.actualizar(req, res, next)
);
router.delete('/:id', validarIdRuta, (req, res, next) =>
  redSocialController.eliminar(req, res, next)
);

module.exports = router;
