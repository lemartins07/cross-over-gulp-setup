/* eslint-env node */
module.exports = {
  root: true,

  // não linta a saída
  ignorePatterns: ["../build/**"],

  // Por padrão, arquivos dentro de /tools são Node (gulp, configs)
  env: { node: true, es2020: true },
  parserOptions: { ecmaVersion: 2022, sourceType: "script" },
  extends: ["eslint:recommended"],
  rules: {
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }]
  },

  // App (browser + jQuery) fica em override separado
  overrides: [
    {
      files: ["../app/**/*.js"],
      env: { browser: true, es2020: true, jquery: true },
      plugins: ["compat"],
      extends: ["eslint:recommended", "plugin:compat/recommended"],
      parserOptions: { ecmaVersion: 2022, sourceType: "script" },
      rules: {
        "compat/compat": "error",
        "prefer-const": "warn",
        "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
        "no-var": "off"
      },
      globals: {
        oInfra: "readonly"
      }
    }
  ]
};
