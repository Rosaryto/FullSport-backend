import request from "supertest";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import Server from "../src/server/config.js";
import router from "../src/routes/index.routes.js";

// Origen que el backend tiene permitido (coincide con FRONTEND_URL de pruebas)
export const ORIGEN_PERMITIDO = "http://localhost:5173";

// Crea la app replicando el arranque real de index.js:
// monta el router en /api y registra el 404 + manejo global de errores.
export function crearApp() {
  const server = new Server();
  server.app.use("/api", router);
  server.errores();
  return server.app;
}

// POST con Origin (el backend exige Origin/Referer en los métodos inseguros)
export function post(app, ruta, opciones = {}) {
  const { body, origen = ORIGEN_PERMITIDO, cookie } = opciones;

  let solicitud = request(app).post(ruta).set("Origin", origen);

  if (cookie) {
    solicitud = solicitud.set("Cookie", cookie);
  }

  if (body !== undefined) {
    solicitud = solicitud.send(body);
  }

  return solicitud;
}

export function get(app, ruta, opciones = {}) {
  const { cookie, origen } = opciones;

  let solicitud = request(app).get(ruta);

  if (origen) {
    solicitud = solicitud.set("Origin", origen);
  }

  if (cookie) {
    solicitud = solicitud.set("Cookie", cookie);
  }

  return solicitud;
}

// Devuelve la cookie completa (para inspeccionar HttpOnly / Path)
export function cookieCompleta(respuesta) {
  const cookies = respuesta.headers["set-cookie"];
  if (!cookies) return undefined;
  return Array.isArray(cookies) ? cookies[0] : cookies;
}

// Devuelve solo "token=..." para reutilizarla en otras peticiones
export function cookieDeSesion(respuesta) {
  const completa = cookieCompleta(respuesta);
  return completa ? completa.split(";")[0] : undefined;
}

// Crea usuarios directamente en la BD de pruebas (sin pasar por /register
// para no consumir el límite de intentos de esa ruta)
export async function crearUsuarioBD(opciones = {}) {
  const {
    email = "usuario@test.com",
    password = "clave12345",
    rol = "cliente",
    activo = true,
    emailVerificado = true,
  } = opciones;

  return User.create({
    nombre: "Usuario",
    apellido: "De Prueba",
    email,
    password: await bcrypt.hash(password, 10),
    rol,
    activo,
    emailVerificado,
  });
}

// Inicia sesión y devuelve la respuesta y la cookie de sesión
export async function iniciarSesion(app, email, password) {
  const respuesta = await post(app, "/api/auth/login", {
    body: { email, password },
  });

  return { respuesta, cookie: cookieDeSesion(respuesta) };
}
