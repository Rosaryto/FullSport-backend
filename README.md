# FullSport · Backend

Backend del e-commerce FullSport (proyecto final de RollingCode).

## Tecnologías
- Node.js
- Express 5
- MongoDB Atlas y Mongoose
- JWT (cookies HttpOnly)
- pnpm

## Instalación
1. Clonar el repositorio.
2. Ejecutar `pnpm install`.
3. Crear un archivo `.env` con las variables de `.env.example`.
4. Ejecutar `pnpm run dev`.

Las variables se cargan con el flag nativo `--env-file` de Node.js (los scripts
`start` y `dev` lo incluyen). En producción debe definirse `NODE_ENV=production`.

## Scripts

| Script | Descripción |
|---|---|
| `pnpm start` | Arranca el servidor cargando `.env` |
| `pnpm dev` | Arranque con recarga automática |
| `pnpm test` | Suite automatizada (Vitest + MongoDB Memory Server) |
| `pnpm test:watch` | Suite en modo observador |
| `pnpm lint` | Análisis estático con ESLint |

No existe script `build`: el proyecto usa JavaScript sin transpilación.

## Endpoints

### Autenticación (`/api/auth`)

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/auth/register` | Registra un usuario y envía el código de verificación por correo | Público |
| POST | `/api/auth/verificar-correo` | Verifica la cuenta con el código de 6 dígitos (vigencia 15 min) | Público |
| POST | `/api/auth/reenviar-codigo` | Reenvía el código de verificación | Público |
| POST | `/api/auth/login` | Inicia sesión y devuelve la cookie HttpOnly con el JWT | Público |
| POST | `/api/auth/logout` | Elimina la cookie de sesión | Público |
| GET | `/api/auth/sesion` | Devuelve la sesión activa (`autenticado` + usuario) | Público |
| POST | `/api/auth/solicitar-recuperacion` | Solicita un código de recuperación (vigencia 5 min) | Público |
| POST | `/api/auth/verificar-recuperacion` | Valida el código y devuelve el token de restablecimiento (vigencia 5 min, uso único) | Público |
| POST | `/api/auth/restablecer-password` | Restablece la contraseña con el token | Público |

### Usuarios (`/api/usuarios`)

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/usuarios/perfil` | Devuelve el perfil del usuario autenticado | Autenticado |
| GET | `/api/usuarios/admin` | Acceso al panel de administración | Rol `admin` |

### Utilidad

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/prueba` | Comprueba que el backend funciona |

**Formato de error:** todas las respuestas de error usan JSON con la forma
`{ "mensaje": "Descripción del error" }` (incluidos 400, 401, 403, 404, 409,
413, 429 y 500).

**Límites de intentos:** los endpoints de login, registro, verificación y
recuperación tienen límite de peticiones por IP (`express-rate-limit`) y
responden 429 al excederse.

## Pruebas

```bash
pnpm install
pnpm test
```

- La suite usa **Vitest + Supertest + MongoDB Memory Server**: nunca se conecta
  a MongoDB Atlas ni modifica datos reales.
- Los correos están **mockeados**: no se envía ningún correo real.
- La expiración de 5 minutos se verifica controlando la fecha almacenada en la
  base de pruebas (no se esperan 5 minutos reales).

### Checklist manual (no cubierto por la suite)

- [ ] Recepción del correo de verificación tras registrarse.
- [ ] Recepción del correo de recuperación.
- [ ] El correo de recuperación informa que el código vence en **5 minutos**.
- [ ] La cookie `token` aparece como `HttpOnly` en las herramientas del navegador.
- [ ] Login y logout reales desde el navegador.
- [ ] Integración completa con el frontend (registro → verificación → login →
      perfil → logout → recuperación de contraseña).

## Limitaciones conocidas

- **No hay revocación real de JWT.** El logout elimina la cookie en el
  navegador, pero el token sigue siendo válido hasta su expiración (1 día).
  Si la cookie fuera robada, seguiría funcionando hasta que venza. Lo mismo
  aplica después de restablecer la contraseña. Una mejora posterior
  (`tokenVersion`) está prevista para invalidar sesiones desde el servidor.
- `CSRF_ALLOW_NO_ORIGIN=true` solo debe usarse en desarrollo; en producción
  debe definirse `NODE_ENV=production`.

## Integrantes
- Rosario Pierrestegui (Scrum Master)
- Nora Andrea Reyes
- José Taboada
- Ricardo Vosahlo
- Victoria Micaela Ponce
- Eliana Gatti

## Catálogo de productos

La grilla consume `GET /api/productos`. La API acepta `pagina`, `limite` y `termino` y devuelve `productos`, `total` y `totalPaginas`. El detalle se consulta con `GET /api/productos/:id`.

Configurá `MONGO_URI` y `PRODUCTOS_ADMIN_TOKEN` en el `.env` del backend. Para crear, editar y eliminar, enviá `Authorization: Bearer <PRODUCTOS_ADMIN_TOKEN>` en la solicitud. Usá un token aleatorio y mantenelo fuera del frontend.

| Operación | Método y ruta |
| --- | --- |
| Alta | `POST /api/productos` |
| Modificación parcial | `PATCH /api/productos/:id` |
| Baja | `DELETE /api/productos/:id` |

Para un alta, enviá un objeto JSON con `nombre`, `categoria`, `precio` y `stock`. Podés incluir `descripcion` e `imagen` con una URL HTTP o HTTPS. Para editar, enviá solo los campos que querés modificar.
