import js from "@eslint/js";
import globals from "globals";


const ARCHIVOS = [
  "index.js",
  "eslint.config.js",
  "src/**/*.js",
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
