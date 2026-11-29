// Se ejecuta antes de cada archivo de prueba y ANTES de importar la app,
// de modo que src/database/db.js y Server.validarEntorno() nunca vean
// el entorno real.

// 1) La base debe ser la de memoria (localhost). Si no, se aborta para
//    no arriesgarnos a tocar MongoDB Atlas ni datos reales.
if (!process.env.MONGO_URI) {
  throw new Error(
    "MONGO_URI no está definida: el globalSetup de Vitest no se ejecutó."
  );
}

if (!/localhost|127\.0\.0\.1/.test(process.env.MONGO_URI)) {
  throw new Error(
    "MONGO_URI no apunta a MongoDB Memory Server. Prueba abortada por seguridad."
  );
}

// 2) Entorno de prueba determinista (secretos de prueba, nunca reales)
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "secreto-solo-para-las-pruebas";
process.env.FRONTEND_URL = "http://localhost:5173";

// El bypass de CSRF queda apagado: las pruebas envían el Origin correcto
delete process.env.CSRF_ALLOW_NO_ORIGIN;
