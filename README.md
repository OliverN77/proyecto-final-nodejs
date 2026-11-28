# Sistema Backend por Microservicios con OAuth 2.0, JWT y Reportes PDF

**Fichas 3406204 y 3406211 · SENA · Desarrollo Backend en Node.js**

Arquitectura backend desacoplada en **tres microservicios independientes**, desplegados desde ramas separadas sin fusionar, con aislamiento estricto de esquemas en PostgreSQL (**Supabase**), autenticación multifactor/multicanal (correo + verificación por **EmailJS**, **Google OAuth 2.0** y **Facebook OAuth 2.0**), emisión y verificación autónoma de **JWT (`HS256`)**, gestión integral de personal y generación de reportes descargables en **PDF (`pdfkit`)**.

---

## 1. Arquitectura del Sistema

```mermaid
flowchart LR
  Cliente["Cliente (Postman / Navegador / React Native)"]

  subgraph Nube["Plataforma Cloud (Render - 1 Web Service por rama)"]
    Auth["srv-autenticacion<br/>Puerto local: 3001<br/>Rama: srv-autenticacion"]
    Gestion["srv-gestion<br/>Puerto local: 3000<br/>Rama: srv-gestion"]
    Reportes["srv-reportes<br/>Puerto local: 3002<br/>Rama: srv-reportes"]
  end

  subgraph Externos["Proveedores Externos"]
    EmailJS["EmailJS API"]
    Google["Google OAuth 2.0"]
    Facebook["Meta / Facebook OAuth 2.0"]
  end

  subgraph Supabase["PostgreSQL en Supabase (Pooler SSL)"]
    SchemaAuth[("Esquema:<br/>authentication")]
    SchemaPersonal[("Esquema:<br/>personal_management")]
  end

  Cliente -->|"Registro, Login, OAuth"| Auth
  Cliente -->|"CRUD + Bearer JWT"| Gestion
  Cliente -->|"GET /api/reportes/personas + Bearer JWT"| Reportes

  Auth -->|"Envío código 6 dígitos"| EmailJS
  Auth -->|"Authorization Code + state"| Google
  Auth -->|"Authorization Code + state"| Facebook

  Auth -->|"SQL parametrizado"| SchemaAuth
  Gestion -->|"SQL parametrizado"| SchemaPersonal
  Reportes -->|"HTTPS GET /api/usuarios/completo<br/>(Reenvía Bearer JWT + Reintentos)"| Gestion
```

### Principios arquitectónicos aplicados
1. **Aislamiento de datos**:
   - `srv-autenticacion` consulta únicamente el esquema `authentication`.
   - `srv-gestion` consulta únicamente el esquema `personal_management`.
   - `srv-reportes` **no posee conexión ni credenciales de base de datos**; obtiene la información invocando por HTTP/HTTPS a `srv-gestion` y reenviando el token JWT del solicitante.
2. **Verificación JWT autónoma**: los tres servicios comparten únicamente la variable secreta `JWT_SECRET` y validan localmente la firma `HS256` mediante su propio middleware `authJwt`.
3. **Arquitectura por capas estricta** en cada servicio:
   `routes → middleware → controllers → services → models (+ repositories / strategies / adapters / facade)`.
4. **Contrato uniforme de errores** en los tres microservicios:
   ```json
   {
     "error": "Descripción clara del problema",
     "detalles": [
       { "campo": "correo", "mensaje": "Formato de correo electrónico inválido" }
     ]
   }
   ```

---

## 2. Microservicios, Ramas y URLs de Despliegue

> **Importante**: Cada rama es huérfana e independiente (`main`, `srv-autenticacion`, `srv-gestion`, `srv-reportes`). No existen fusiones (`merge`) entre ramas.

| Microservicio | Rama Git | Puerto Local | Esquema BD | Plataforma | URL Pública Desplegada |
|---|---|---:|---|---|---|
| **Autenticación** | `srv-autenticacion` | `3001` | `authentication` | Render | `https://srv-autenticacion-XXXX.onrender.com` *(actualizar al desplegar)* |
| **Gestión de Personal** | `srv-gestion` | `3000` | `personal_management` | Render | `https://srv-gestion-XXXX.onrender.com` *(actualizar al desplegar)* |
| **Reportes PDF** | `srv-reportes` | `3002` | *(ninguno)* | Render | `https://srv-reportes-XXXX.onrender.com` *(actualizar al desplegar)* |

---

## 3. Decisiones Técnicas

| Aspecto | Elección | Justificación |
|---|---|---|
| Sistema de módulos | **CommonJS** (`require` / `module.exports`) | Uniformidad total en los tres servicios sin mezclar ESM y CJS |
| Entorno de ejecución | **Node.js `>=20.12.0`** | Incluye `fetch` y `AbortSignal.timeout` nativos |
| Servidor HTTP | **Express 4** + `cors` | Ruteo modular y cadena limpia de middlewares |
| Cliente PostgreSQL | **`postgres`** | Plantillas etiquetadas `` sql`...` `` con parametrización automática contra inyección SQL |
| Hash de contraseñas | **`crypto.scrypt`** nativo con sal aleatoria de 16 bytes + `timingSafeEqual` | Seguro, nativo de Node.js y resistente a ataques de temporización |
| Tokens de sesión | **`jsonwebtoken`** (`HS256`) | Estándar interoperable con clientes web y móviles (React Native) |
| Envío de correo | **`@emailjs/nodejs`** | Envío transaccional desde servidor con plantilla parametrizada |
| Generación de PDF | **`pdfkit`** (`npm install pdfkit`) | Generación programática en memoria (`Buffer`), soporte de tildes/ñ y numeración `"Página X de Y"` |
| Despliegue | **Render** (3 Web Services, 1 por rama) | Despliegue continuo directo por rama con `npm install` y `npm start` |

---

## 4. Paquete NPM para Reportes PDF

En la rama `srv-reportes` se emplea el paquete oficial **[`pdfkit`](https://www.npmjs.com/package/pdfkit)** declarado en `dependencies` de `package.json`:

```bash
npm install pdfkit
```

- Construye el documento **completamente en memoria (`Buffer`)** con `bufferPages: true` antes de escribir encabezados HTTP.
- Si `srv-gestion` falla o responde `502`/`503`, `srv-reportes` devuelve un JSON de error limpio y **nunca** entrega un archivo PDF truncado o corrupto.
- Soporta caracteres en español (`á, é, í, ó, ú, ñ, ü`), muestra `"Sin registros"` cuando una persona no tiene teléfonos o perfiles sociales (como el caso semilla de *Marta Núñez*) e imprime pie de página `"Página X de Y"` con `lineBreak: false`.

---

## 5. Variables de Entorno

Ningún archivo `.env` se sube al repositorio. Cada rama de servicio incluye su `.env.example`.

| Variable | `srv-autenticacion` | `srv-gestion` | `srv-reportes` | Descripción |
|---|:-:|:-:|:-:|---|
| `PORT` | ✔ | ✔ | ✔ | Puerto HTTP (`3001`, `3000`, `3002` en local; inyectado por Render en la nube) |
| `NODE_ENV` | ✔ | ✔ | ✔ | `development` o `production` |
| `CORS_ORIGINS` | ✔ | ✔ | ✔ | `*` o lista de orígenes permitidos separados por coma |
| `JWT_SECRET` | ✔ | ✔ | ✔ | **Exactamente el mismo valor** en los tres servicios |
| `JWT_EXPIRES_IN` | ✔ | — | — | Duración del JWT emitido (ej. `2h`) |
| `DB_HOST` | ✔ | ✔ | — | Host del **Connection Pooler** de Supabase (`aws-0-<region>.pooler.supabase.com`) |
| `DB_PORT` | ✔ | ✔ | — | `5432` (modo Session en Render) o `6543` (modo Transaction) |
| `DB_USER` | ✔ | ✔ | — | Usuario del pooler: `postgres.<project-ref>` |
| `DB_PASSWORD` | ✔ | ✔ | — | Contraseña de la base de datos en Supabase |
| `DB_NAME` | ✔ | ✔ | — | `postgres` |
| `PUBLIC_BASE_URL` | ✔ | — | — | URL pública base de `srv-autenticacion` (sin `/` final) para armar los `redirect_uri` |
| `APP_REDIRECT_URL` | ✔ | — | — | En entrega web: `https://<url-auth>/api/auth/oauth/resultado`; en revisión móvil: `miapp://auth` |
| `GOOGLE_CLIENT_ID` | ✔ | — | — | Client ID de aplicación web en Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | ✔ | — | — | Client Secret de Google OAuth 2.0 |
| `FACEBOOK_APP_ID` | ✔ | — | — | App ID en Meta for Developers |
| `FACEBOOK_APP_SECRET` | ✔ | — | — | App Secret en Meta for Developers |
| `FACEBOOK_GRAPH_VERSION` | ✔ | — | — | Versión Graph API (por defecto `v21.0`) |
| `EMAILJS_SERVICE_ID` | ✔ | — | — | ID del servicio de correo conectado en EmailJS |
| `EMAILJS_TEMPLATE_ID` | ✔ | — | — | ID de la plantilla en EmailJS |
| `EMAILJS_PUBLIC_KEY` | ✔ | — | — | Public Key de la cuenta EmailJS |
| `EMAILJS_PRIVATE_KEY` | ✔ | — | — | Private Key de EmailJS (habilitando acceso API non-browser) |
| `VERIFY_CODE_TTL_MIN` | ✔ | — | — | Vigencia del código de verificación de correo (`15` min por defecto) |
| `OAUTH_CODE_TTL_MIN` | ✔ | — | — | Vigencia máxima del código OAuth de un solo uso (`5` min, tope estricto) |
| `OAUTH_STATE_TTL_MIN` | ✔ | — | — | Vigencia del parámetro `state` CSRF (`10` min por defecto) |
| `GESTION_URL` | — | — | ✔ | URL base de `srv-gestion` (local `http://localhost:3000` o `https://...` en Render) |
| `GESTION_TIMEOUT_MS` | — | — | ✔ | Tiempo máximo de espera HTTP (`65000` ms para tolerar arranque en frío en Render) |
| `GESTION_RETRIES` | — | — | ✔ | Reintentos automáticos ante fallos transitorios (`1` por defecto) |

---

## 6. Configuración de Proveedores Externos

### 6.1 Supabase (PostgreSQL)
1. Crear un proyecto en [Supabase](https://supabase.com/).
2. En **SQL Editor**, ejecutar en orden:
   - [`parametrization/authentication.sql`](parametrization/authentication.sql)
   - [`parametrization/personal_management.sql`](parametrization/personal_management.sql)
   *(Ninguna tabla se crea en el esquema `public`).*
3. Abrir **Connect → Connection Pooler** y copiar `Host`, `Port (5432 - Session)` y `User (postgres.<ref>)`. La conexión usa `ssl: 'require'` y `prepare: false`.

### 6.2 EmailJS
1. En [EmailJS](https://www.emailjs.com/), conectar un servicio de correo en **Email Services**.
2. Crear una plantilla en **Email Templates** configurando:
   - **To Email**: `{{to_email}}`
   - **Variables en el cuerpo**: `{{nombre}}` y `{{codigo}}`
3. En **Account → Security**, activar **"Allow EmailJS API for non-browser applications"**.
4. Configurar `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` y `EMAILJS_PRIVATE_KEY` en `srv-autenticacion`.

### 6.3 Google OAuth 2.0 (Google Cloud Console)
1. En *APIs y servicios → Pantalla de consentimiento OAuth*, configurar tipo **Externo** (modo Prueba) y añadir los correos de prueba necesarios.
2. En *Credenciales → Crear ID de cliente de OAuth 2.0 (Aplicación web)*, registrar exactamente en **URI de redireccionamiento autorizados**:
   - Producción: `https://<tu-srv-autenticacion>.onrender.com/api/auth/google/callback`
   - Local: `http://localhost:3001/api/auth/google/callback`
3. Copiar `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.

### 6.4 Facebook OAuth 2.0 (Meta for Developers)
1. Crear una app con el caso de uso **Inicio de sesión con Facebook** y añadir el producto **Facebook Login**.
2. En *Facebook Login → Configuración → URI de redireccionamiento de OAuth válidos*, registrar:
   - Producción: `https://<tu-srv-autenticacion>.onrender.com/api/auth/facebook/callback`
3. En modo Desarrollo, agregar en *Roles de la app* las cuentas que realizarán las pruebas.
4. Si una cuenta de Facebook fue creada solo con número telefónico y no entrega `email`, el backend rechaza limpiamente el ingreso con `400` (`"El proveedor no entregó un correo electrónico asociado a la cuenta"`) sin crear registros incompletos.

---

## 7. Contratos de la API (Tabla de Endpoints)

### 7.1 `srv-autenticacion` (`Puerto 3001`)

| Método | Ruta | Auth | Descripción | Códigos HTTP |
|---|---|---|---|---|
| `GET` | `/` | No | Estado activo del microservicio | `200` |
| `GET` | `/health` | No | Verificación de conexión `SELECT 1` a Supabase | `200`, `500` |
| `POST` | `/api/auth/registro` | No | Registra cuenta (`correo`, `password`, `nombre`), guarda hash `scrypt` y envía código de 6 dígitos por EmailJS | `201`, `400`, `409` |
| `POST` | `/api/auth/verificar` | No | Verifica código de 6 dígitos (`correo`, `codigo`), máx. 5 intentos y 15 min de vigencia | `200`, `400` |
| `POST` | `/api/auth/reenviar-verificacion` | No | Invalida códigos anteriores y emite uno nuevo (respuesta uniforme contra enumeración) | `200`, `400` |
| `POST` | `/api/auth/login` | No | Valida credenciales (`401` uniforme si falla, `403` si no verificada) y firma JWT `HS256` | `200`, `400`, `401`, `403` |
| `GET` | `/api/auth/perfil` | **JWT** | Devuelve perfil público `{ id, correo, nombre, verificada }` sin hashes ni secretos | `200`, `401`, `404` |
| `GET` | `/api/auth/google` | No | Genera `state` en BD y redirige a la pantalla de consentimiento de Google | `302` |
| `GET` | `/api/auth/google/callback` | No | Valida `state`, intercambia `code`, vincula cuenta por correo y redirige a `APP_REDIRECT_URL?codigo=...` | `302`, `400`, `401`, `502`, `503` |
| `GET` | `/api/auth/facebook` | No | Genera `state` en BD y redirige al diálogo OAuth de Facebook | `302` |
| `GET` | `/api/auth/facebook/callback` | No | Valida `state`, exige presencia de correo, vincula cuenta y redirige con código efímero | `302`, `400`, `401`, `502`, `503` |
| `GET` | `/api/auth/oauth/resultado` | No | Muestra en navegador/JSON el código efímero recibido tras el callback | `200`, `400` |
| `POST` | `/api/auth/oauth/token` | No | Canjea de forma **atómica y por única vez** `{ codigo }` (≤ 5 min) por `{ token, cuenta }` | `200`, `400`, `401` |

### 7.2 `srv-gestion` (`Puerto 3000` — Todas las rutas `/api/*` requieren `Bearer <JWT>`)

| Método | Ruta | Auth | Descripción | Códigos HTTP |
|---|---|---|---|---|
| `GET` | `/` | No | Estado activo del microservicio | `200` |
| `GET` | `/health` | No | Verificación `SELECT 1` a Supabase | `200`, `500` |
| `GET` | `/api/usuarios/completo` | **JWT** | Lista todas las personas activas con `edad`, `telefonos` y `perfiles_sociales` (usado por reportes) | `200`, `401` |
| `GET` | `/api/usuarios` | **JWT** | Lista personas activas (`estado = 1`) con `edad` calculada en servidor | `200`, `401` |
| `GET` | `/api/usuarios/:id` | **JWT** | Detalle de persona activa incluyendo sus teléfonos y perfiles sociales | `200`, `400`, `401`, `404` |
| `POST` | `/api/usuarios` | **JWT** | Crea persona (`nombre`, `apellido`, `fecha_nacimiento`, `ciudad`; ignora `estado` y `edad`) | `201`, `400`, `401` |
| `PUT` | `/api/usuarios/:id` | **JWT** | Actualiza datos de una persona activa | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/usuarios/:id` | **JWT** | **Borrado lógico** (`estado = 0`) | `200`, `400`, `401`, `404` |
| `GET` | `/api/telefonos` | **JWT** | Lista teléfonos de personas activas | `200`, `401` |
| `GET` | `/api/telefonos/usuario/:usuarioId` | **JWT** | Lista teléfonos de una persona específica (también en `/api/usuarios/:usuarioId/telefonos`) | `200`, `400`, `401`, `404` |
| `GET` | `/api/telefonos/:id` | **JWT** | Obtiene un teléfono por su ID | `200`, `400`, `401`, `404` |
| `POST` | `/api/telefonos` | **JWT** | Crea teléfono (`numero`, `tipo` ∈ `{Celular, Fijo, Trabajo, Otro}`, `usuario_id`, `activo`) | `201`, `400`, `401` |
| `PUT` | `/api/telefonos/:id` | **JWT** | Actualiza un teléfono existente | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/telefonos/:id` | **JWT** | Elimina un teléfono | `200`, `400`, `401`, `404` |
| `GET` | `/api/redes-sociales` | **JWT** | Lista el catálogo de redes sociales | `200`, `401` |
| `GET` | `/api/redes-sociales/:id` | **JWT** | Obtiene una red social por ID | `200`, `400`, `401`, `404` |
| `POST` | `/api/redes-sociales` | **JWT** | Crea una red social (`nombre` único) | `201`, `400`, `401`, `409` |
| `PUT` | `/api/redes-sociales/:id` | **JWT** | Actualiza el nombre de una red social | `200`, `400`, `401`, `404`, `409` |
| `DELETE` | `/api/redes-sociales/:id` | **JWT** | Elimina red social (`409` si posee perfiles asociados por `RESTRICT`) | `200`, `400`, `401`, `404`, `409` |
| `GET` | `/api/perfiles-sociales` | **JWT** | Lista perfiles sociales de personas activas con nombre de red | `200`, `401` |
| `GET` | `/api/perfiles-sociales/usuario/:usuarioId` | **JWT** | Lista perfiles sociales de una persona (también en `/api/usuarios/:usuarioId/perfiles-sociales`) | `200`, `400`, `401`, `404` |
| `GET` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | **JWT** | Obtiene perfil social por clave compuesta | `200`, `400`, `401`, `404` |
| `POST` | `/api/perfiles-sociales` | **JWT** | Asocia perfil (`red_social_id`, `usuario_id`, `url_perfil` `http(s)://`; `409` si duplicado) | `201`, `400`, `401`, `409` |
| `PUT` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | **JWT** | Actualiza `url_perfil` de la relación compuesta | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | **JWT** | Elimina el perfil social | `200`, `400`, `401`, `404` |

### 7.3 `srv-reportes` (`Puerto 3002`)

| Método | Ruta | Auth | Descripción | Códigos HTTP |
|---|---|---|---|---|
| `GET` | `/` | No | Estado activo del microservicio | `200` |
| `GET` | `/api/reportes/personas` | **JWT** | Consulta `srv-gestion` y descarga `application/pdf` con personas activas, teléfonos y perfiles | `200`, `401`, `502`, `503` |

---

## 8. Patrones de Diseño Implementados

Todos los patrones son propios, están integrados en el flujo real de ejecución y resuelven responsabilidades concretas del dominio:

| Patrón | Categoría | Microservicio | Archivo(s) | Problema que resuelve y justificación |
|---|---|---|---|---|
| **Strategy** | Comportamiento | `srv-autenticacion` | `src/strategies/AuthStrategy.js`, `CorreoStrategy.js`, `GoogleStrategy.js`, `FacebookStrategy.js` | Encapsula tres algoritmos distintos de autenticación detrás de un contrato común (`autenticar`), permitiendo agregar proveedores sin `if/else` monolíticos en los servicios. |
| **Factory Method** | Creacional | `srv-autenticacion` | `src/strategies/AuthStrategyFactory.js` | Centraliza la selección e instanciación de la estrategia (`correo`, `google` o `facebook`) a partir del identificador recibido en la ruta o servicio. |
| **Adapter** | Estructural | `srv-autenticacion` | `src/adapters/GoogleProfileAdapter.js`, `FacebookProfileAdapter.js` | Traduce estructuras heterogéneas externas (`sub`/`email` de Google OIDC vs `id`/`email` opcional de Meta Graph API) al modelo interno uniforme `{ proveedor, proveedorId, correo, nombre }`. |
| **Observer** | Comportamiento | `srv-autenticacion` | `src/events/AuthEventBus.js`, `src/events/listeners/verificacionCorreoListener.js` | Desacopla la creación/reenvío del código de verificación en base de datos del despacho externo vía EmailJS, aislando fallos del proveedor de correo sin derribar el registro. |
| **Repository** | Arquitectónico | `srv-autenticacion` y `srv-gestion` | `src/repositories/*.js` | Aísla el 100 % de las consultas SQL parametrizadas y códigos de error de PostgreSQL fuera de los servicios de negocio y controladores HTTP. |
| **Singleton** | Creacional | `srv-autenticacion` y `srv-gestion` | `src/config/db.js` (`DatabasePoolSingleton`) | Garantiza una única instancia compartida del pool de conexiones hacia el Pooler de Supabase (`max: 5`), evitando agotar las conexiones del plan gratuito. |
| **Chain of Responsibility** | Comportamiento | `srv-gestion` | `src/middleware/validation/ValidationChain.js`, `src/middleware/validateGestion.js` | Encadena validadores reutilizables (IDs enteros positivos en parámetros de ruta → objeto JSON válido → reglas específicas de dominio) antes de ejecutar el controlador. |
| **Facade** | Estructural | `srv-reportes` | `src/facade/ReporteFacade.js` | Expone `generarReporte({ token, correo })` ocultando la coordinación de red hacia `srv-gestion`, la normalización a `PersonaReporte`, el ordenamiento alfabético y el renderizado `pdfkit`. |
| **Decorator** | Estructural | `srv-reportes` | `src/clients/ConReintentos.js` | Envuelve `GestionClient` añadiendo política de reintentos con espera incremental ante fallos transitorios (`502`/`503` o suspensión en frío de Render), sin alterar el cliente HTTP base ni reintentar errores `401`/`403`. |

---

## 9. Instalación Local y Despliegue en Render

### 9.1 Ejecución en entorno local

El repositorio maneja una rama por carpeta mediante `git worktree` (o clonando por rama con `git clone -b <rama>`):

```bash
# 1. Autenticacion (puerto 3001)
cd srv-autenticacion
cp .env.example .env      # Completar credenciales de Supabase, JWT_SECRET, EmailJS y OAuth
npm install
npm start

# 2. Gestion de personal (puerto 3000)
cd ../srv-gestion
cp .env.example .env      # Completar credenciales de Supabase y el MISMO JWT_SECRET
npm install
npm start

# 3. Reportes PDF (puerto 3002)
cd ../srv-reportes
cp .env.example .env      # Configurar GESTION_URL=http://localhost:3000 y el MISMO JWT_SECRET
npm install
npm start
```

### 9.2 Despliegue en Render (3 Web Services)

Crear **tres servicios independientes** tipo *Web Service* en Render conectados al mismo repositorio de GitHub:

1. **`srv-autenticacion`**:
   - **Branch**: `srv-autenticacion`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: cargar las variables de la sección 5 (`PUBLIC_BASE_URL` = URL HTTPS asignada por Render; `APP_REDIRECT_URL` = `https://<auth>.onrender.com/api/auth/oauth/resultado`).
2. **`srv-gestion`**:
   - **Branch**: `srv-gestion`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: `JWT_SECRET` idéntico al de autenticación y credenciales del Pooler de Supabase (`5432`).
3. **`srv-reportes`**:
   - **Branch**: `srv-reportes`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: `JWT_SECRET` idéntico, `GESTION_URL=https://<gestion>.onrender.com`, `GESTION_TIMEOUT_MS=65000`, `GESTION_RETRIES=1`.

> **Nota para la sustentación con React Native**: Antes de la prueba con la app móvil, abrir `GET /` en los tres servicios para despertarlos en Render, verificar que el proyecto de Supabase esté activo y actualizar `APP_REDIRECT_URL=miapp://auth` en `srv-autenticacion`.

---

## 10.Estructura de la Rama `main`

```text
main
├── README.md                                           ← Documentación principal de arquitectura y despliegue
├── parametrization/
│   ├── authentication.sql                              ← Esquema y tablas exclusivas de srv-autenticacion
│   └── personal_management.sql                         ← Esquema, tablas y datos semilla de srv-gestion
├── postman/
│   ├── evaluacion_backend.postman_collection.json      ← Colección completa (éxito + casos de error)
│   └── evaluacion_backend.postman_environment.json     ← Variables url_auth, url_gestion, url_reportes y token
└── docs/
    ├── evidencias/
    │   └── README.md                                   ← Guía y lista de verificación de capturas sin secretos
    └── reporte_ejemplo.pdf                             ← Ejemplo generado con pdfkit (actualizar desde nube)
```
