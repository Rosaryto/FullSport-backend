# FullSport · Backend

Backend del e-commerce FullSport (proyecto final de RollingCode).

## Tecnologías
- Node.js
- Express
- MongoDB Atlas y Mongoose
- pnpm

## Instalación
1. Clonar el repositorio.
2. Ejecutar `pnpm install`.
3. Crear un archivo `.env` con las variables de `.env.example`.
4. Ejecutar `pnpm run dev`.

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| GET | /api/prueba | Comprueba que el backend funciona |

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

Con `pnpm run seed:productos` podés cargar 18 productos de ejemplo en la base configurada en `MONGO_URI`. El comando conserva los productos de ejemplo que ya existen y sus modificaciones.
