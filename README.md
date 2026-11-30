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
