import { describe, it, expect, beforeAll, vi } from "vitest";
import { crearApp, post } from "./helpers.js";

// Los correos se mockean: la suite nunca envía correos reales.
// El mock además captura el código en claro para poder usarlo.
const codigos = vi.hoisted(() => ({
  verificacion: new Map(),
}));

vi.mock("../src/config/mailer.js", () => ({
  enviarCodigoVerificacion: vi.fn(async (email, codigo) => {
    codigos.verificacion.set(email, codigo);
  }),
  enviarCodigoRecuperacion: vi.fn(async () => {}),
  verificarConexionCorreo: vi.fn(async () => {}),
  default: {},
}));

let app;

beforeAll(() => {
  app = crearApp();
});

const correoUnico = (etiqueta) =>
  `registro-${etiqueta}-${Date.now()}@test.com`;

describe("Registro de usuarios", () => {
  const emailValido = correoUnico("ok");

  it("1. registra un usuario correctamente (201)", async () => {
    const respuesta = await post(app, "/api/auth/register", {
      body: {
        nombre: "Ana",
        apellido: "Pérez",
        email: emailValido,
        password: "clave12345",
      },
    });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.usuario.email).toBe(emailValido);
    expect(respuesta.body.usuario.rol).toBe("cliente");
    expect(respuesta.body.usuario.password).toBeUndefined();
    expect(codigos.verificacion.has(emailValido)).toBe(true);
  });

  it("2. responde 400 con campos faltantes", async () => {
    const respuesta = await post(app, "/api/auth/register", {
      body: { nombre: "Ana", email: correoUnico("faltantes") },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toBeDefined();
  });

  it("3. responde 400 con email inválido", async () => {
    const respuesta = await post(app, "/api/auth/register", {
      body: {
        nombre: "Ana",
        apellido: "Pérez",
        email: "no-es-un-correo",
        password: "clave12345",
      },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("formato");
  });

  it("4. responde 400 con contraseña menor a 8 caracteres", async () => {
    const respuesta = await post(app, "/api/auth/register", {
      body: {
        nombre: "Ana",
        apellido: "Pérez",
        email: correoUnico("corta"),
        password: "corta12",
      },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("8 caracteres");
  });

  it("5. responde 400 ante un correo duplicado", async () => {
    const respuesta = await post(app, "/api/auth/register", {
      body: {
        nombre: "Ana",
        apellido: "Pérez",
        email: emailValido,
        password: "clave12345",
      },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("registrado");
  });
});
