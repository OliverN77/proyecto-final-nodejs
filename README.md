# srv-gestion

Microservicio de gestión de personal (puerto local `3000`, esquema PostgreSQL `personal_management`).

## Responsabilidades
- CRUD protegido con JWT (`HS256`) para **personas** (`borrado lógico` con `estado = 0` y edad calculada en el servidor), **teléfonos**, **redes sociales** y **perfiles sociales** (clave compuesta `red_social_id + usuario_id`).
- Endpoint consolidado `GET /api/usuarios/completo` consumido por `srv-reportes`.
- Patrones implementados: **Repository**, **Singleton** y **Chain of Responsibility**.

## Ejecución local
```bash
cp .env.example .env
npm install
npm start
```

> La documentación integral de arquitectura, contratos y despliegue se encuentra en la rama `main`.
