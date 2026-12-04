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

### Órdenes (`/api/ordenes`)

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/ordenes` | Crea la orden local y la orden de pago en Mercado Pago | Autenticado |
| GET | `/api/ordenes/:id` | Devuelve el detalle de una orden del usuario autenticado | Autenticado |
| POST | `/api/ordenes/webhook` | Procesa las notificaciones de Mercado Pago | Público |

### Utilidad

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/prueba` | Comprueba que el backend funciona |

**Formato de error:** todas las respuestas de error usan JSON con la forma
`{ "mensaje": "Descripción del error" }` (incluidos 400, 401, 403, 404, 409,
413 y 500).

## Verificación manual

Las pruebas se realizan con **Postman** contra el backend conectado a
**MongoDB Atlas**, usando cuentas y correos de prueba en **Mailtrap**.

### Checklist de verificación

- [ ] Recepción del correo de verificación tras registrarse.
- [ ] Recepción del correo de recuperación.
- [ ] El correo de recuperación informa que el código vence en **5 minutos**.
- [ ] La cookie `token` aparece como `HttpOnly` en las herramientas del navegador.
- [ ] Login y logout reales desde el navegador.
- [ ] Integración completa con el frontend (registro → verificación → login →
      perfil → logout → recuperación de contraseña).

## Limitaciones conocidas

- **No hay revocación real de JWT.** El logout elimina la cookie en el
  navegador, pero el token sigue siendo válido hasta su expiración (1 hora).
  Si la cookie fuera robada, seguiría funcionando hasta que venza. Lo mismo
  aplica después de restablecer la contraseña. Una mejora posterior
  (`tokenVersion`) está prevista para invalidar sesiones desde el servidor.

## Integrantes
- Rosario Pierrestegui (Scrum Master)
- Nora Andrea Reyes
- José Taboada
- Ricardo Vosahlo
- Victoria Micaela Ponce
- Eliana Gatti

## Catálogo de productos

La grilla consume `GET /api/productos`. La API acepta `pagina`, `limite` y `termino` y devuelve `productos`, `total` y `totalPaginas`. El detalle se consulta con `GET /api/productos/:id`.

Configurá `MONGO_URI` en el `.env` del backend. Las rutas de escritura devuelven `503` hasta integrar el login y los permisos de administrador.

| Operación | Método y ruta |
| --- | --- |
| Alta | `POST /api/productos` |
| Modificación parcial | `PATCH /api/productos/:id` |
| Baja | `DELETE /api/productos/:id` |

Consultá `GET /api/categorias` para obtener los IDs de las categorías.

Para un alta, enviá un objeto JSON con `nombre`, `categoria` (el ID de una categoría existente), `precio` y `stock`. Podés incluir `descripcion`, `imagen` (URL HTTP o HTTPS) y `destacado` (booleano, por defecto `false`). Para editar, enviá solo los campos que querés modificar. Las respuestas de productos incluyen `categoria: { _id, nombre }`.

El listado también acepta `categoria=<id>` y `destacado=true|false`. `termino` busca por nombre de producto o de categoría.

Importá `postman/FullSport-productos.postman_collection.json` en Postman para verificar las lecturas, las validaciones de consulta y el bloqueo temporal de escritura.
