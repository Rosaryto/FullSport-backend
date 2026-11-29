import { describe, it, expect, beforeAll, vi } from "vitest";
import { crearApp, post, crearUsuarioBD } from "./helpers.js";
import User from "../src/models/User.js";

// Sin correos reales: el mock captura el código de recuperación
const codigos = vi.hoisted(() => ({
  recuperacion: new Map(),
}));

vi.mock("../src/config/mailer.js", () => ({
  enviarCodigoVerificacion: vi.fn(async () => {}),
  enviarCodigoRecuperacion: vi.fn(async (email, codigo) => {
    codigos.recuperacion.set(email, codigo);
  }),
  verificarConexionCorreo: vi.fn(async () => {}),
  default: {},
}));

const EMAIL = "recuperacion-test@test.com";
const PASSWORD = "clave12345";
const PASSWORD_NUEVA = "claveNueva123";
const CINCO_MINUTOS_MS = 5 * 60 * 1000;

let app;

beforeAll(async () => {
  app = crearApp();
  await crearUsuarioBD({ email: EMAIL, password: PASSWORD });
});

describe("Recuperación de contraseña (vigencia de 5 minutos)", () => {
  let tokenRecuperacion;

  it("16. solicita la recuperación y responde de forma genérica", async () => {
    const respuesta = await post(app, "/api/auth/solicitar-recuperacion", {
      body: { email: EMAIL },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.mensaje).toContain("recibirás un código");
    expect(codigos.recuperacion.has(EMAIL)).toBe(true);

    // El código se genera con 5 minutos de vigencia
    const usuario = await User.findOne({ email: EMAIL });
    const restante = usuario.codigoRecuperacionExpira.getTime() - Date.now();
    expect(restante).toBeGreaterThan(CINCO_MINUTOS_MS - 5000);
    expect(restante).toBeLessThanOrEqual(CINCO_MINUTOS_MS);
    // El código nunca se guarda en claro
    expect(usuario.codigoRecuperacion).not.toBe(codigos.recuperacion.get(EMAIL));
  });

  it("17. verifica el código válido y emite el token con 5 minutos", async () => {
    const respuesta = await post(app, "/api/auth/verificar-recuperacion", {
      body: { email: EMAIL, codigo: codigos.recuperacion.get(EMAIL) },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.tokenRecuperacion).toBeDefined();
    tokenRecuperacion = respuesta.body.tokenRecuperacion;

    const usuario = await User.findOne({ email: EMAIL });
    const restante = usuario.tokenRecuperacionExpira.getTime() - Date.now();
    expect(restante).toBeGreaterThan(CINCO_MINUTOS_MS - 5000);
    expect(restante).toBeLessThanOrEqual(CINCO_MINUTOS_MS);
    // Uso único: el código queda anulado
    expect(usuario.codigoRecuperacion).toBeNull();
  });

  it("22. restablece la contraseña con el token válido", async () => {
    const respuesta = await post(app, "/api/auth/restablecer-password", {
      body: {
        email: EMAIL,
        tokenRecuperacion,
        nuevaPassword: PASSWORD_NUEVA,
      },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.mensaje).toContain("restablecida");
  });

  it("21. rechaza un token que ya fue utilizado", async () => {
    const respuesta = await post(app, "/api/auth/restablecer-password", {
      body: {
        email: EMAIL,
        tokenRecuperacion,
        nuevaPassword: "otraClave123",
      },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("inválido");
  });

  it("23. permite iniciar sesión con la contraseña nueva", async () => {
    const respuesta = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD_NUEVA },
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario.email).toBe(EMAIL);

    // Y la anterior ya no sirve
    const vieja = await post(app, "/api/auth/login", {
      body: { email: EMAIL, password: PASSWORD },
    });
    expect(vieja.status).toBe(401);
  });

  it("18. rechaza el código de recuperación vencido", async () => {
    await post(app, "/api/auth/solicitar-recuperacion", {
      body: { email: EMAIL },
    });

    await User.updateOne(
      { email: EMAIL },
      { codigoRecuperacionExpira: new Date(Date.now() - 1000) }
    );

    const respuesta = await post(app, "/api/auth/verificar-recuperacion", {
      body: { email: EMAIL, codigo: codigos.recuperacion.get(EMAIL) },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("expirado");
  });

  it("19/20. rechaza el token de recuperación vencido", async () => {
    // Nuevo ciclo para obtener un token fresco
    await post(app, "/api/auth/solicitar-recuperacion", {
      body: { email: EMAIL },
    });

    const verificacion = await post(
      app,
      "/api/auth/verificar-recuperacion",
      {
        body: { email: EMAIL, codigo: codigos.recuperacion.get(EMAIL) },
      }
    );
    expect(verificacion.status).toBe(200);

    // Se vence el token sin esperar los 5 minutos reales
    await User.updateOne(
      { email: EMAIL },
      { tokenRecuperacionExpira: new Date(Date.now() - 1000) }
    );

    const respuesta = await post(app, "/api/auth/restablecer-password", {
      body: {
        email: EMAIL,
        tokenRecuperacion: verificacion.body.tokenRecuperacion,
        nuevaPassword: "otraClave123",
      },
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.mensaje).toContain("expirado");
  });
});
