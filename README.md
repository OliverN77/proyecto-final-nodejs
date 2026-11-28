# srv-reportes

Microservicio de reportes PDF (puerto local `3002`, **sin conexión directa a base de datos**).

## Responsabilidades
- Verifica el JWT (`HS256`) emitido por `srv-autenticacion`.
- Consume `GET /api/usuarios/completo` de `srv-gestion` mediante `fetch` con timeout configurable y reintentos automáticos ante fallos transitorios (`502`/`503`).
- Genera el reporte PDF en memoria con el paquete oficial `pdfkit`, paginación `"Página X de Y"`, soporte de tildes/ñ y manejo de registros vacíos (`"Sin registros"`).
- Patrones implementados: **Facade** y **Decorator**.

## Instalación del paquete PDF y ejecución local
```bash
cp .env.example .env
npm install
npm start
```

> La documentación integral de arquitectura, contratos y despliegue se encuentra en la rama `main`.
