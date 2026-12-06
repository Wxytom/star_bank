import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // .kiro/ e aidlc/ são do framework AI-DLC, não do código da aplicação.
  { ignores: ["dist/", "node_modules/", ".kiro/", "aidlc/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // U4: interface web (navegador) e seus testes (Node); só declara os globais usados.
  {
    files: ["public/**/*.js", "tests/web/**/*.js"],
    languageOptions: {
      globals: {
        AbortController: "readonly",
        clearTimeout: "readonly",
        crypto: "readonly",
        document: "readonly",
        fetch: "readonly",
        Option: "readonly",
        setTimeout: "readonly",
      },
    },
  },
);
