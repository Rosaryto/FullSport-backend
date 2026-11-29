import { describe, it, expect, beforeAll } from "vitest";
import {
  crearApp,
  post,
  get,
  cookieCompleta,
  crearUsuarioBD,
  iniciarSesion,
} from "./helpers.js";

const EMAIL = "sesion-test@test.com";
const PASSWORD = "clave12345";

let app;
let cookie;

beforeAll(async () => {
  app = crearApp();
  await crearUsuarioBD({ email: EMAIL, password: PASSWORD });
  ({ cookie } = await iniciarSesion(app, EMAIL, PASSWORD));
});

describe("Cierre de sesión", () => {
  it("24. el logout limpia la cookie y la sesión sin cookie queda inválida", async () => {
    const respuesta = await post(app, "/api/auth/logout", { cookie });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.mensaje).toContain("cerrada");

    const cookieBorrada = cookieCompleta(respuesta);
    expect(cookieBorrada).toBeDefined();
    expect(cookieBorrada).toContain("token=;");
    expect(cookieBorrada.toLowerCase()).toContain("expires");

    // Sin cookie ya no hay sesión
    const sinCookie = await get(app, "/api/usuarios/perfil");
    expect(sinCookie.status).toBe(401);
  });

  it("24b. LIMITACIÓN CONOCIDA: la cookie vieja sigue autenticando", async () => {
    // Documentación de la limitación actual: NO existe revocación real
    // de JWT. Borrar la cookie no invalida el token emitido; sigue siendo
    // válido hasta su expiración (1 día). Esta prueba deja constancia del
    // comportamiento real y deberá revisarse cuando exista tokenVersion.
    const respuesta = await get(app, "/api/usuarios/perfil", { cookie });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.email).toBe(EMAIL);
  });
});
