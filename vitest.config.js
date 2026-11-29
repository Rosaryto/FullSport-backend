import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    // globalSetup: una única MongoDB Memory Server para toda la suite
    globalSetup: ["./tests/globalSetup.js"],
    // Se ejecuta antes de cada archivo de prueba, antes de importar la app
    setupFiles: ["./tests/setup.js"],
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
