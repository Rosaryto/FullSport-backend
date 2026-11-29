import { describe, it, expect, beforeAll } from "vitest";
import { crearApp, get, crearUsuarioBD, iniciarSesion } from "./helpers.js";

const EMAIL = "perfil-test@test.com";
const PASSWORD = "clave12345";

let app;
let cookie;

beforeAll(async () => {
  app = crearApp();
  await crearUsuarioBD({ email: EMAIL, password: PASSWORD });
  ({ cookie } = await iniciarSesion(app, EMAIL, PASSWORD));
});

describe("Perfil del usuario", () => {
  it("9. responde 401 sin cookie de sesión", async () => {
    const respuesta = await get(app, "/api/usuarios/perfil");

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.mensaje).toBeDefined();
  });

  it("10. devuelve el perfil con sesión activa", async () => {
    const respuesta = await get(app, "/api/usuarios/perfil", { cookie });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.email).toBe(EMAIL);
    expect(respuesta.body.usuario.nombre).toBe("Usuario");
    expect(respuesta.body.usuario.rol).toBe("cliente");
  });

  it("11. no expone campos internos de seguridad", async () => {
    const respuesta = await get(app, "/api/usuarios/perfil", { cookie });
    const usuario = respuesta.body.usuario;

    const camposProhibidos = [
      "password",
      "codigoVerificacion",
      "codigoVerificacionExpira",
      "codigoRecuperacion",
      "codigoRecuperacionExpira",
      "tokenRecuperacion",
      "tokenRecuperacionExpira",
    ];

    for (const campo of camposProhibidos) {
      expect(usuario).not.toHaveProperty(campo);
    }

    expect(usuario).toHaveProperty("email");
    expect(usuario).toHaveProperty("rol");
  });
});
