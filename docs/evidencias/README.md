# Evidencias de Ejecución y Despliegue

Capturas verificadas de la ejecución completa en la nube (Render + Supabase + EmailJS + Google OAuth 2.0 + Facebook OAuth 2.0), sin contraseñas, tokens secretos ni archivos `.env` visibles:

- [x] `01_despliegue_ramas.png` — Servicios desplegados y activos en Render (`srv-autenticacion`, `srv-gestion`, `srv-reportes`).
- [x] `02_registro_y_emailjs.png` — Registro de cuenta y recepción real del correo de verificación enviado por EmailJS a otro destinatario.
- [x] `03_oauth_google.png` y `03_oauth_google-2.png` — Flujo OAuth 2.0 completado con Google y canje de código efímero por JWT.
- [x] `04_oauth_facebook.png` y `04_oauth_facebook-2.png` — Flujo OAuth 2.0 completado con Facebook y canje de código efímero por JWT.
- [x] `05_crud-1.png`, `05_crud-2.png`, `05_crud-3.png`, `05_crud-4.png` — Operaciones CRUD protegidas con JWT sobre los 4 recursos (`Personas`, `Teléfonos`, `Redes Sociales` y `Perfiles Sociales`).
- [x] `06_errores_controlados[400].png`, `06_errores_controlados[401].png`, `06_errores_controlados[404].png`, `06_errores_controlados[409].png`, `06_errores_facebook_sin_correo.png` y `rechazo_state.png` — Respuestas uniformes de errores controlados (`400`, `401`, `404`, `409`, cuenta de Facebook sin correo y rechazo de `state` usado/inválido).
- [x] `07_reporte_pdf.png` — Descarga y visualización del reporte PDF generado en la nube por `srv-reportes` (acompañado del archivo `../reporte_ejemplo.pdf`).
