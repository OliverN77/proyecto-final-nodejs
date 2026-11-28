const AppError = require('../../utils/AppError');
const { validarEnteroPositivo, acumularValidaciones } = require('../../utils/validators');

/**
 * Patron Chain of Responsibility: permite encadenar eslabones independientes de
 * validacion (parametros de ruta, estructura del body y reglas de dominio) antes
 * de delegar la peticion al controlador.
 */
class ValidationHandler {
  #siguiente = null;

  enlazar(handler) {
    this.#siguiente = handler;
    return handler;
  }

  ejecutar(req) {
    this.validar(req);
    if (this.#siguiente) {
      this.#siguiente.ejecutar(req);
    }
  }

  validar(_req) {
    throw new Error('validar() debe ser implementado por el eslabon concreto');
  }
}

class ParamIdsHandler extends ValidationHandler {
  #nombresParams;

  constructor(nombresParams = ['id']) {
    super();
    this.#nombresParams = nombresParams;
  }

  validar(req) {
    const validaciones = {};
    for (const nombre of this.#nombresParams) {
      validaciones[nombre] = () => validarEnteroPositivo(req.params[nombre], nombre);
    }
    req.paramsValidados = {
      ...(req.paramsValidados || {}),
      ...acumularValidaciones(validaciones),
    };
  }
}

class BodyObjetoHandler extends ValidationHandler {
  validar(req) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      throw new AppError(400, 'Datos inválidos', [
        { campo: 'body', mensaje: 'El cuerpo de la petición debe ser un objeto JSON válido' },
      ]);
    }
  }
}

class ReglasCamposHandler extends ValidationHandler {
  #constructorMapa;

  constructor(constructorMapa) {
    super();
    this.#constructorMapa = constructorMapa;
  }

  validar(req) {
    const mapa = this.#constructorMapa(req);
    req.datosValidados = acumularValidaciones(mapa);
  }
}

function construirMiddlewareCadena(...eslabones) {
  for (let i = 0; i < eslabones.length - 1; i += 1) {
    eslabones[i].enlazar(eslabones[i + 1]);
  }
  const cabeza = eslabones[0];

  return (req, res, next) => {
    try {
      if (cabeza) {
        cabeza.ejecutar(req);
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  ValidationHandler,
  ParamIdsHandler,
  BodyObjetoHandler,
  ReglasCamposHandler,
  construirMiddlewareCadena,
};
