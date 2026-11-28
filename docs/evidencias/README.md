# Evidencias de Ejecución y Despliegue

Guarda en esta carpeta las capturas finales **verificando que no aparezcan contraseñas, `JWT_SECRET`, claves de API ni valores de `.env`**:

- [ ] `01_despliegue_ramas.png` — Panel de Render mostrando cada uno de los 3 servicios desplegados desde su respectiva rama (`srv-autenticacion`, `srv-gestion`, `srv-reportes`).
- [ ] `02_registro_y_emailjs.png` — Petición `201` a `POST /api/auth/registro` y correo real recibido con el código de 6 dígitos en un destinatario externo.
- [ ] `03_oauth_google.png` — Flujo completado con Google OAuth (`/api/auth/google` → `/oauth/resultado?codigo=...` → canje `200` en `/api/auth/oauth/token`).
- [ ] `04_oauth_facebook.png` — Flujo completado con Facebook OAuth y canje por JWT.
- [ ] `05_crud_recursos.png` — Operaciones exitosas en Personas, Teléfonos, Redes Sociales y Perfiles Sociales con token JWT.
- [ ] `06_errores_controlados.png` — Respuestas JSON uniformes `{ "error": "...", "detalles": [] }` para `400`, `401`, `403`, `409` y `503`.
- [ ] `07_reporte_pdf.png` — Descarga y visualización del reporte PDF generado desde la URL pública de `srv-reportes` (guardar también el PDF descargado desde producción en `../reporte_ejemplo.pdf`).
