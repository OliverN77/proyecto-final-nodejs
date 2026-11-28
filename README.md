# srv-autenticacion

Microservicio de autenticación (puerto local `3001`, esquema PostgreSQL `authentication`).

## Responsabilidades
- Registro por correo electrónico y verificación de código de 6 dígitos mediante `@emailjs/nodejs`.
- Inicio de sesión con `crypto.scrypt` y emisión de JWT (`HS256`).
- OAuth 2.0 Authorization Code con **Google** y **Facebook** (`state` en base de datos, vinculación única por correo y canje atómico de código de un solo uso en `POST /api/auth/oauth/token`).
- Patrones implementados: **Strategy**, **Factory Method**, **Adapter**, **Observer**, **Repository** y **Singleton**.

## Ejecución local
```bash
cp .env.example .env
npm install
npm start
```

> La documentación integral de arquitectura, contratos, OAuth y despliegue se encuentra en la rama `main`.
