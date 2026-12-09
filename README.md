<div align="center">

<img src="docs/banner-fullsport.svg" alt="FullSport" width="100%" />

# FullSport · Backend

**API del e-commerce FullSport: productos, usuarios, carrito, favoritos y pagos.**
Proyecto final del curso Full Stack Web de RollingCode School · Grupo 2 · 2026

<a href="https://fullsport.netlify.app"><img src="https://img.shields.io/badge/Ver%20la%20tienda-fullsport.netlify.app-D4FF3A?style=for-the-badge&labelColor=0B0B0C" alt="Ver la tienda" /></a>
<a href="https://fullsport-backend.onrender.com/api/prueba"><img src="https://img.shields.io/badge/API-Render-F4F4F1?style=for-the-badge&labelColor=0B0B0C" alt="API en Render" /></a>
<a href="https://github.com/Rosaryto/FullSport-frontend"><img src="https://img.shields.io/badge/Repositorio-Frontend-F4F4F1?style=for-the-badge&labelColor=0B0B0C" alt="Repositorio del frontend" /></a>

</div>

---

## Sobre el proyecto

Este repositorio es el servidor de FullSport, una tienda online de ropa deportiva y elementos de entrenamiento. Guarda los datos en MongoDB Atlas y le da al [frontend](https://github.com/Rosaryto/FullSport-frontend) todo lo que necesita: catálogo, sesión de usuarios, favoritos, carrito, órdenes de compra con Mercado Pago, subida de fotos y envío de correos.

> La API está publicada en Render con el plan gratuito: si estuvo un rato sin uso, el primer pedido puede tardar unos segundos en responder.

## Funcionalidades

- Registro con código de verificación por correo y recuperación de contraseña
- Inicio de sesión con JWT guardado en una cookie HttpOnly
- Roles de usuario y administrador, y alta o suspensión de usuarios desde el panel
- Productos y categorías con búsqueda, filtros y paginación
- Favoritos y carrito guardados por usuario
- Órdenes de pago con Mercado Pago y webhook que confirma el pago y descuenta el stock
- Subida de fotos de productos a Cloudinary
- Correos enviados con Brevo
- Búsquedas más populares

## Tecnologías

**Desarrollo**

![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB%20Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=flat-square&logo=mongoose&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![bcryptjs](https://img.shields.io/badge/bcryptjs-338033?style=flat-square)
![express-validator](https://img.shields.io/badge/express--validator-4B32C3?style=flat-square)
![Multer](https://img.shields.io/badge/Multer-FF6600?style=flat-square)
![Morgan](https://img.shields.io/badge/Morgan-555555?style=flat-square)

**Servicios**

![Render](https://img.shields.io/badge/Render-000000?style=flat-square&logo=render&logoColor=white)
![Mercado Pago](https://img.shields.io/badge/Mercado%20Pago-00B1EA?style=flat-square&logo=mercadopago&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Brevo](https://img.shields.io/badge/Brevo-0B996E?style=flat-square&logo=brevo&logoColor=white)

**Herramientas de trabajo**

![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=flat-square&logo=postman&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)
![VS Code](https://img.shields.io/badge/VS%20Code-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)
![Trello](https://img.shields.io/badge/Trello-0052CC?style=flat-square&logo=trello&logoColor=white)
![Slack](https://img.shields.io/badge/Slack-4A154B?style=flat-square&logo=slack&logoColor=white)

## Cómo correrlo en tu compu

Necesitás tener instalado [Node.js](https://nodejs.org) y [pnpm](https://pnpm.io), y una base de datos en MongoDB Atlas.

```bash
git clone https://github.com/Rosaryto/FullSport-backend.git
cd FullSport-backend
pnpm install
```

Creá un archivo `.env` con las variables de la tabla de abajo (podés partir de `.env.example`). Después:

```bash
pnpm dev
```

El servidor queda en `http://localhost:3000`. Para comprobar que anda, entrá a `http://localhost:3000/api/prueba`.

| Comando | Para qué sirve |
|---|---|
| `pnpm dev` | Levanta el servidor y se reinicia solo con cada cambio |
| `pnpm start` | Levanta el servidor (lo usa Render) |
| `pnpm lint` | Revisa el código con ESLint |

## Variables de entorno

Acá van solo los nombres: los valores reales nunca se suben al repositorio.

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto del servidor (3000 por defecto) |
| `MONGO_URI` | Conexión a MongoDB Atlas |
| `JWT_SECRET` | Clave para firmar las sesiones |
| `NODE_ENV` | `development` en local, `production` en Render |
| `FRONTEND_URL` | Dirección del frontend que puede usar la API |
| `MP_ACCESS_TOKEN` | Credencial de Mercado Pago |
| `MP_WEBHOOK_SECRET` | Firma para validar los avisos de Mercado Pago |
| `ENVIO_GRATIS_DESDE` | Monto desde el que el envío es gratis |
| `COSTO_ENVIO` | Costo del envío |
| `BREVO_API_KEY` | Credencial de Brevo para enviar correos |
| `BREVO_SENDER` | Correo que figura como remitente |
| `CLOUDINARY_CLOUD_NAME` | Cuenta de Cloudinary |
| `CLOUDINARY_API_KEY` | Credencial de Cloudinary |
| `CLOUDINARY_API_SECRET` | Credencial de Cloudinary |

Si falta `MONGO_URI`, `JWT_SECRET` o `FRONTEND_URL`, el servidor avisa cuál falta y no arranca.

## Rutas de la API

Todas empiezan con `/api`. Los errores siempre vuelven en JSON con la forma `{ "mensaje": "..." }`.

**Acceso:** 🌐 público · 🔒 con sesión iniciada · 🛡️ solo administrador

### Autenticación · `/api/auth`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| POST | `/register` | Registra un usuario y le manda el código por correo | 🌐 |
| POST | `/verificar-correo` | Verifica la cuenta con el código | 🌐 |
| POST | `/reenviar-codigo` | Vuelve a mandar el código | 🌐 |
| POST | `/login` | Inicia sesión y guarda la cookie | 🌐 |
| POST | `/logout` | Cierra la sesión | 🌐 |
| GET | `/sesion` | Devuelve si hay sesión y qué usuario es | 🌐 |
| POST | `/solicitar-recuperacion` | Manda un código para cambiar la contraseña | 🌐 |
| POST | `/verificar-recuperacion` | Valida ese código | 🌐 |
| POST | `/restablecer-password` | Guarda la contraseña nueva | 🌐 |

### Usuarios · `/api/usuarios`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| GET | `/perfil` | Perfil del usuario con sesión | 🔒 |
| GET | `/` | Lista de usuarios | 🛡️ |
| POST | `/admin` | Crea un administrador | 🛡️ |
| PUT | `/:id` | Activa o suspende un usuario | 🛡️ |

### Productos · `/api/productos`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| GET | `/` | Lista con `pagina`, `limite`, `termino`, `categoria` y `destacado` | 🌐 |
| GET | `/:id` | Detalle de un producto | 🌐 |
| POST | `/` | Crea un producto | 🛡️ |
| PATCH | `/:id` | Modifica un producto | 🛡️ |
| DELETE | `/:id` | Borra un producto | 🛡️ |

### Categorías · `/api/categorias`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| GET | `/` | Lista de categorías | 🌐 |
| GET | `/:id` | Una categoría | 🌐 |
| POST | `/` | Crea una categoría | 🛡️ |
| PUT | `/:id` | Edita una categoría | 🛡️ |
| DELETE | `/:id` | Borra una categoría | 🛡️ |

### Favoritos · `/api/favoritos`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| GET | `/` | Favoritos del usuario | 🔒 |
| POST | `/:id` | Agrega un producto a favoritos | 🔒 |
| DELETE | `/:id` | Quita un producto de favoritos | 🔒 |

### Carrito · `/api/carrito`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| GET | `/` | Carrito del usuario | 🔒 |
| POST | `/` | Agrega un producto | 🔒 |
| DELETE | `/` | Vacía el carrito | 🔒 |
| PATCH | `/productos/:productoId/restar` | Resta una unidad | 🔒 |
| DELETE | `/productos/:productoId` | Quita un producto | 🔒 |

### Órdenes · `/api/ordenes`

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| POST | `/` | Crea la orden y el pago en Mercado Pago (controla el stock) | 🔒 |
| GET | `/` | Compras del usuario | 🔒 |
| GET | `/:id` | Detalle de una compra | 🔒 |
| POST | `/webhook` | Recibe el aviso de Mercado Pago y descuenta el stock | 🌐 |

### Otras

| Método | Ruta | Qué hace | Acceso |
|---|---|---|---|
| POST | `/api/imagenes` | Sube una foto a Cloudinary (JPG, PNG o WEBP, hasta 2 MB) | 🛡️ |
| GET | `/api/busquedas/populares` | Búsquedas más hechas | 🌐 |
| GET | `/api/prueba` | Comprueba que el servidor anda | 🌐 |

En la carpeta `postman/` hay una colección para probar las rutas de productos.

## Estructura de carpetas

```
index.js             arranca el servidor y monta las rutas en /api
src/
├── config/          envío de correos
├── controllers/     la lógica de cada tema
├── database/        conexión a MongoDB
├── helpers/         configuración de Cloudinary
├── middlewares/     sesión, permisos, subida de fotos y errores
├── models/          modelos de Mongoose (Producto, Categoria, User, Carrito, Orden...)
├── routes/          un archivo de rutas por tema, repartidas desde index.routes.js
├── server/          clase Server: CORS, cookies, JSON y manejo de errores
└── validations/     validaciones con express-validator
```

## Forma de trabajo

Trabajamos con Scrum en tres sprints, con el tablero en Trello y la comunicación del equipo en Slack.

- `main`: la versión publicada en Render
- `dev`: donde se unen las tareas terminadas
- Cada tarea en su propia rama (`feat/...` o `fix/...`) que sale de `dev` y vuelve por Pull Request, revisado por otro integrante

## Equipo

| Integrante | GitHub | Qué hizo |
|---|---|---|
| **Rosario Pierrestegui** · Scrum Master | [@Rosaryto](https://github.com/Rosaryto) | Organización del equipo en Scrum, Trello y Slack. Base del servidor, favoritos y correos con Brevo. Creó las cuentas del proyecto (Gmail fullsport.dev, Brevo, Cloudinary e Instagram), publicó la API en Render y cargó los productos con sus fotos. En el frontend: marca, mockup, menú, inicio y panel de administración |
| **Ricardo Vosahlo** | [@ricardovosahlounsta-cloud](https://github.com/ricardovosahlounsta-cloud) | Categorías y subida de imágenes a Cloudinary |
| **José Taboada** | [@JosemT03](https://github.com/JosemT03) | Productos |
| **Victoria Micaela Ponce** | [@vimi08](https://github.com/vimi08) | Usuarios, sesión, correos de verificación y búsqueda |
| **Eliana Gatti** | [@elitagatti-ui](https://github.com/elitagatti-ui) | Carrito, órdenes de pago con Mercado Pago y webhook |

<div align="center">

---

Hecho por el Grupo 2 de RollingCode School · 2026

</div>
