const express = require('express');
const authJwt = require('../middleware/authJwt');
const reporteController = require('../controllers/ReporteController');

const router = express.Router();

router.use(authJwt);

router.get('/personas', (req, res, next) =>
  reporteController.descargarReportePersonas(req, res, next)
);

module.exports = router;
