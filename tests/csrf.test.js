import { describe, it, expect, beforeAll } from "vitest";
import { crearApp, post, ORIGEN_PERMITIDO } from "./helpers.js";

const EMAIL = "csrf-test@test.com";
const PASSWORD = "clave12345";

let app;

beforeAll(async () => {
  app = crearApp();
});

describe("Protección CSRF", () => {
  it("25. acepta un POST con origen permitido", async () => {
    const respuesta = await post(
      app,
      "/api/auth/login",
      {
        body: { email: EMAIL, password: PASSWORD },
        origen: ORIGEN_PERMITIDO,
      }
    );

    // Pasó el CSRF: responde con la lógica del endpoint (401 por credenciales)
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toContain("incorrectos");
  });

  it("26. rechaza un POST con origen no permitido", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD },
      origen: "https://ejemplo-malicioso.com",
    });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.mensaje).toContain("Origen no permitido");
  });

  it("26b. rechaza un POST sin Origin ni Referer", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD },
      origen: null,
    });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body.mensaje).toContain("origen");
  });
});
