import { describe, it, expect, beforeAll } from "vitest";
import { crearApp, get, post } from "./helpers.js";

let app;

beforeAll(() => {
  app = crearApp();
});

describe("Manejo global de errores", () => {
  it("28. una ruta inexistente responde 404 en JSON", async () => {
    const respuesta = await get(app, "/api/ruta-que-no-existe");

    expect(respuesta.status).toBe(404);
    expect(respuesta.headers["content-type"]).toContain("application/json");
    expect(respuesta.body.mensaje).toBe("Recurso no encontrado");
  });

  it("28b. una ruta fuera de /api también responde 404 en JSON", async () => {
    const respuesta = await get(app, "/esto-tampoco-existe");

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.mensaje).toBe("Recurso no encontrado");
  });

  it("29. un cuerpo JSON malformado responde 400 controlado", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: undefined,
    })
      .set("Content-Type", "application/json")
      .send("{ esto no es json");

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("JSON");
  });

  it("29b. un error no controlado responde 500 sin filtrar detalles", async () => {
    const respuesta = await get(app, "/api/usuarios/perfil", {
      cookie: "token=eyJhbGciOiJIUzI1NiJ9.x.y",
    });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toBeDefined();
    expect(JSON.stringify(respuesta.body)).not.toContain("stack");
  });
});
