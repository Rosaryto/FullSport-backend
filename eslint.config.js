import js from "@eslint/js";
import globals from "globals";

// La revisión se concentra en los archivos nuevos y modificados del
// módulo de autenticación; no se aplica limpieza general al código
// preexistente.
const ARCHIVOS = [
  "index.js",
  "eslint.config.js",
  "vitest.config.js",
  "src/**/*.js",
  "tests/**/*.js",
];

export default [
  {
    ignores: ["node_modules/**", "public/**"],
  },
  {
    files: ARCHIVOS,
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          caughtErrors: "none",
        },
      ],
      "no-console": "off",
    },
  },
];
