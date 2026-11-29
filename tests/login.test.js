import { describe, it, expect, beforeAll } from "vitest";
import {
  crearApp,
  post,
  cookieCompleta,
  crearUsuarioBD,
} from "./helpers.js";

const EMAIL = "login-test@test.com";
const PASSWORD = "clave12345";

let app;

beforeAll(async () => {
  app = crearApp();
  await crearUsuarioBD({ email: EMAIL, password: PASSWORD });
});

describe("Inicio de sesión", () => {
  it("6. inicia sesión correctamente con credenciales válidas", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.email).toBe(EMAIL);
    expect(respuesta.body.usuario.password).toBeUndefined();
    expect(respuesta.headers["set-cookie"]).toBeDefined();
  });

  it("7. responde 401 con contraseña incorrecta (mensaje genérico)", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: "otra-clave-mala" },
    });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toBe(
      "Correo electrónico o contraseña incorrectos"
    );
  });

  it("8. la cookie de sesión es HttpOnly con Path=/", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD },
    });

    const cookie = cookieCompleta(respuesta);

    expect(cookie).toBeDefined();
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Path=/");
    // En pruebas NODE_ENV no es production: la cookie no es Secure
    expect(cookie.toLowerCase()).not.toContain("secure");
  });
});
