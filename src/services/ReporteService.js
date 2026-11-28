const reporteFacade = require('../facade/ReporteFacade');
const AppError = require('../utils/AppError');

class ReporteService {
  async generarReportePersonas({ token, correo }) {
    if (!token || !correo) {
      throw new AppError(401, 'Credenciales de sesión incompletas para generar el reporte');
    }

    const buffer = await reporteFacade.generarReporte({ token, correo });
    const fechaArchivo = new Date().toISOString().slice(0, 10);

    return {
      buffer,
      nombreArchivo: `reporte_personas_${fechaArchivo}.pdf`,
    };
  }
}

module.exports = new ReporteService();
