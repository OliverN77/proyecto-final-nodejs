const env = require('../config/env');
const GestionClient = require('../clients/GestionClient');
const ConReintentos = require('../clients/ConReintentos');
const PersonaReporte = require('../models/PersonaReporte');
const pdfGenerator = require('../generators/PdfGenerator');

/**
 * Patron Facade: ofrece una interfaz simplificada (generarReporte) al servicio y
 * controlador, encapsulando la comunicacion remota decorada con reintentos,
 * la transformacion a modelos de dominio y la construccion del buffer PDF.
 */
class ReporteFacade {
  #clienteGestion;

  constructor() {
    const clienteBase = new GestionClient();
    this.#clienteGestion = new ConReintentos(clienteBase, {
      maxReintentos: env.GESTION_RETRIES,
      esperaBaseMs: 800,
    });
  }

  setClienteParaPruebas(clienteCustom) {
    this.#clienteGestion = clienteCustom;
  }

  async generarReporte({ token, correo }) {
    const registrosCrudos = await this.#clienteGestion.obtenerPersonasCompletas(token);

    const personasOrdenadas = registrosCrudos
      .map((item) => new PersonaReporte(item))
      .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'));

    const buffer = await pdfGenerator.generar(personasOrdenadas, {
      correo,
      fecha: new Date(),
    });

    return buffer;
  }
}

module.exports = new ReporteFacade();
