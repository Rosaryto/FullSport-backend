import { describe, it, expect, beforeAll } from "vitest";
import { crearApp, post } from "./helpers.js";

// Archivo aislado: los contadores de rate limit viven en el módulo de
// rutas y este archivo es el único que debe agotar el límite de login.
let app;

beforeAll(() => {
  app = crearApp();
});

describe("Límite de intentos (rate limit)", () => {
  it("27. responde 429 al superar el límite de login", async () => {
    const estados = [];

    // El límite de login es de 10 intentos cada 15 minutos
    for (let i = 0; i < 11; i++) {
      const respuesta = await post(app, "/api/auth/login", {
        body: { email: `fuerza-bruta-${i}@test.com`, password: "incorrecta" },
      });
      estados.push(respuesta.status);
    }

    expect(estados.slice(0, 10).every((estado) => estado === 401)).toBe(true);
    expect(estados[10]).toBe(429);
    expect(estados.filter((estado) => estado === 429)).toHaveLength(1);
  });

  it("27b. el 429 se devuelve en formato JSON con mensaje", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: "sigue-fuerza@test.com", password: "incorrecta" },
    });

    expect(respuesta.status).toBe(429);
    expect(typeof respuesta.body.mensaje).toBe("string");
    expect(respuesta.headers["content-type"]).toContain("application/json");
  });
});
