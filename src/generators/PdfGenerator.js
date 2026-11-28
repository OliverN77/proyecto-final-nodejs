const PDFDocument = require('pdfkit');

const COLOR_PRIMARIO = '#0f172a';
const COLOR_ACENTO = '#1d4ed8';
const COLOR_TEXTO = '#1e293b';
const COLOR_SECUNDARIO = '#475569';
const COLOR_BORDE = '#cbd5e1';
const COLOR_FONDO_CAJA = '#f8fafc';

function formatearFechaHora(fecha = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const anio = fecha.getFullYear();
  const mes = pad(fecha.getMonth() + 1);
  const dia = pad(fecha.getDate());
  const horas = pad(fecha.getHours());
  const minutos = pad(fecha.getMinutes());
  const segundos = pad(fecha.getSeconds());
  return `${anio}-${mes}-${dia} ${horas}:${minutos}:${segundos}`;
}

class PdfGenerator {
  generar(personas, { correo, fecha = new Date() }) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 55, left: 50, right: 50 },
          bufferPages: true,
          info: {
            Title: 'Reporte General de Personal',
            Author: `Solicitado por ${correo}`,
          },
        });

        const partes = [];
        doc.on('data', (chunk) => partes.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(partes)));
        doc.on('error', reject);

        const anchoUtil = doc.page.width - doc.page.margins.left - doc.page.margins.right;
        const limiteInferior = () => doc.page.height - doc.page.margins.bottom - 18;

        const asegurarEspacio = (altoRequerido) => {
          if (doc.y + altoRequerido > limiteInferior()) {
            doc.addPage();
          }
        };

        // Encabezado principal
        doc
          .fillColor(COLOR_PRIMARIO)
          .font('Helvetica-Bold')
          .fontSize(19)
          .text('Reporte General de Personal', { align: 'center' });

        doc.moveDown(0.5);

        const fechaTexto =
          typeof fecha === 'string' ? fecha : formatearFechaHora(fecha);

        const metaTop = doc.y;
        doc
          .roundedRect(doc.page.margins.left, metaTop, anchoUtil, 54, 5)
          .fillAndStroke(COLOR_FONDO_CAJA, COLOR_BORDE);

        doc
          .fillColor(COLOR_TEXTO)
          .font('Helvetica')
          .fontSize(9.5)
          .text(`Fecha y hora de generación: ${fechaTexto}`, doc.page.margins.left + 12, metaTop + 9, {
            width: anchoUtil - 24,
          })
          .text(`Solicitado por: ${correo}`, doc.page.margins.left + 12, metaTop + 23, {
            width: anchoUtil - 24,
          })
          .font('Helvetica-Bold')
          .text(
            `Total de personas activas: ${personas.length}`,
            doc.page.margins.left + 12,
            metaTop + 37,
            { width: anchoUtil - 24 }
          );

        doc.y = metaTop + 68;

        if (personas.length === 0) {
          const cajaVaciaY = doc.y;
          doc
            .roundedRect(doc.page.margins.left, cajaVaciaY, anchoUtil, 56, 5)
            .stroke(COLOR_BORDE);

          doc
            .fillColor(COLOR_SECUNDARIO)
            .font('Helvetica-Oblique')
            .fontSize(11)
            .text(
              'Sin personas registradas: actualmente no existen personas activas en el sistema.',
              doc.page.margins.left + 16,
              cajaVaciaY + 20,
              { width: anchoUtil - 32, align: 'center' }
            );
        } else {
          personas.forEach((persona, indice) => {
            const lineasTel = persona.tieneTelefonos ? persona.telefonos.length : 1;
            const lineasPerfiles = persona.tienePerfiles ? persona.perfilesSociales.length : 1;
            const estimadoBloque = Math.min(
              260,
              78 + lineasTel * 15 + lineasPerfiles * 15
            );

            asegurarEspacio(estimadoBloque);

            // Cabecera de la persona
            const headerY = doc.y;
            doc
              .rect(doc.page.margins.left, headerY, anchoUtil, 24)
              .fillAndStroke('#eff6ff', COLOR_BORDE);

            doc
              .fillColor(COLOR_ACENTO)
              .font('Helvetica-Bold')
              .fontSize(11.5)
              .text(
                `${indice + 1}. ${persona.nombreCompleto}`,
                doc.page.margins.left + 10,
                headerY + 6,
                { width: anchoUtil - 20 }
              );

            doc.y = headerY + 30;

            // Datos demograficos basicos
            doc
              .fillColor(COLOR_TEXTO)
              .font('Helvetica')
              .fontSize(9.5)
              .text(
                `Fecha de nacimiento: ${persona.fechaNacimiento}   |   Edad: ${persona.edad} años   |   Ciudad: ${persona.ciudad}`,
                doc.page.margins.left + 6,
                doc.y,
                { width: anchoUtil - 12 }
              );

            doc.moveDown(0.45);

            // Subseccion Telefonos
            asegurarEspacio(32);
            doc
              .fillColor(COLOR_PRIMARIO)
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .text('Teléfonos:', doc.page.margins.left + 6, doc.y);

            if (!persona.tieneTelefonos) {
              doc
                .fillColor(COLOR_SECUNDARIO)
                .font('Helvetica-Oblique')
                .fontSize(9)
                .text('Sin registros', doc.page.margins.left + 18, doc.y + 1);
            } else {
              for (const tel of persona.telefonos) {
                asegurarEspacio(16);
                const estadoTexto = tel.activo ? 'Activo' : 'Inactivo';
                doc
                  .fillColor(COLOR_TEXTO)
                  .font('Helvetica')
                  .fontSize(9)
                  .text(
                    `• ${tel.numero} — ${tel.tipo} (${estadoTexto})`,
                    doc.page.margins.left + 18,
                    doc.y + 1,
                    { width: anchoUtil - 24 }
                  );
              }
            }

            doc.moveDown(0.4);

            // Subseccion Perfiles sociales
            asegurarEspacio(32);
            doc
              .fillColor(COLOR_PRIMARIO)
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .text('Perfiles en redes sociales:', doc.page.margins.left + 6, doc.y);

            if (!persona.tienePerfiles) {
              doc
                .fillColor(COLOR_SECUNDARIO)
                .font('Helvetica-Oblique')
                .fontSize(9)
                .text('Sin registros', doc.page.margins.left + 18, doc.y + 1);
            } else {
              for (const perfil of persona.perfilesSociales) {
                asegurarEspacio(18);
                doc
                  .fillColor(COLOR_TEXTO)
                  .font('Helvetica')
                  .fontSize(9)
                  .text(
                    `• ${perfil.redSocial}: ${perfil.urlPerfil}`,
                    doc.page.margins.left + 18,
                    doc.y + 1,
                    { width: anchoUtil - 24 }
                  );
              }
            }

            doc.moveDown(0.7);
            doc
              .moveTo(doc.page.margins.left, doc.y)
              .lineTo(doc.page.margins.left + anchoUtil, doc.y)
              .strokeColor('#e2e8f0')
              .stroke();
            doc.moveDown(0.7);
          });
        }

        // Paginacion "Pagina X de Y" en todas las hojas
        // Se pone temporalmente margins.bottom = 0 para que PDFKit no dispare un addPage() extra
        const rango = doc.bufferedPageRange();
        for (let i = 0; i < rango.count; i += 1) {
          doc.switchToPage(rango.start + i);
          const margenInferiorOriginal = doc.page.margins.bottom;
          doc.page.margins.bottom = 0;

          const pieY = doc.page.height - 34;
          doc
            .moveTo(doc.page.margins.left, pieY - 6)
            .lineTo(doc.page.margins.left + anchoUtil, pieY - 6)
            .strokeColor(COLOR_BORDE)
            .stroke();

          doc
            .fillColor(COLOR_SECUNDARIO)
            .font('Helvetica')
            .fontSize(8.5)
            .text(
              `Página ${i + 1} de ${rango.count}`,
              doc.page.margins.left,
              pieY,
              {
                width: anchoUtil,
                align: 'center',
                lineBreak: false,
              }
            );

          doc.page.margins.bottom = margenInferiorOriginal;
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new PdfGenerator();
