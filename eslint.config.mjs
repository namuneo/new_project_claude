import js from "@eslint/js";
import html from "eslint-plugin-html";
import globals from "globals";

export default [
  { ignores: ["node_modules/", "dist/"] },
  {
    // index.html 안의 인라인 <script>를 eslint-plugin-html로 검사
    files: ["**/*.html"],
    plugins: { html },
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser }
    },
    rules: {
      ...js.configs.recommended.rules
    }
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.node }
    },
    rules: {
      ...js.configs.recommended.rules
    }
  }
];
