import { describe, it, expect, beforeAll } from "vitest";
import {
  crearApp,
  get,
  post,
  crearUsuarioBD,
  iniciarSesion,
} from "./helpers.js";
import User from "../src/models/User.js";

const PASSWORD = "clave12345";

let app;
let cookieCliente;
let cookieDesactivado;
let cookieAdmin;

beforeAll(async () => {
  app = crearApp();

  await crearUsuarioBD({
    email: "cliente-roles@test.com",
    password: PASSWORD,
  });
  await crearUsuarioBD({
    email: "desactivado-roles@test.com",
    password: PASSWORD,
  });
  await crearUsuarioBD({
    email: "admin-roles@test.com",
    password: PASSWORD,
    rol: "admin",
  });

  ({ cookie: cookieCliente } = await iniciarSesion(
    app,
    "cliente-roles@test.com",
    PASSWORD
  ));
  ({ cookie: cookieDesactivado } = await iniciarSesion(
    app,
    "desactivado-roles@test.com",
    PASSWORD
  ));
  ({ cookie: cookieAdmin } = await iniciarSesion(
    app,
    "admin-roles@test.com",
    PASSWORD
  ));
});

describe("Roles y autorización", () => {
  it("12. impide el acceso de un usuario desactivado", async () => {
    await User.updateOne(
      { email: "desactivado-roles@test.com" },
      { activo: false }
    );

    // La sesión se emitió antes de desactivar la cuenta
    const respuestaPerfil = await get(app, "/api/usuarios/perfil", {
      cookie: cookieDesactivado,
    });
    expect(respuestaPerfil.status).toBe(401);

    // Y tampoco puede iniciar una nueva sesión
    const loginDesactivado = await post(app, "/api/auth/login", {
      body: { email: "desactivado-roles@test.com", password: PASSWORD },
    });
    expect(loginDesactivado.status).toBe(403);
  });

  it("13. un cliente no puede acceder a rutas de administrador", async () => {
    const respuesta = await get(app, "/api/usuarios/admin", {
      cookie: cookieCliente,
    });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.mensaje).toContain("permisos");
  });

  it("14. un administrador accede correctamente", async () => {
    const respuesta = await get(app, "/api/usuarios/admin", {
      cookie: cookieAdmin,
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.mensaje).toBeDefined();
  });

  it("15. un administrador degradado pierde los permisos al instante", async () => {
    await User.updateOne(
      { email: "admin-roles@test.com" },
      { rol: "cliente" }
    );

    // La cookie sigue siendo la misma: el rol se revalida en la BD
    const respuesta = await get(app, "/api/usuarios/admin", {
      cookie: cookieAdmin,
    });

    expect(respuesta.status).toBe(403);
  });
});
