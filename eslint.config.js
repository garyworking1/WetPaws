
import globals from "globals";
import pluginJs from "@eslint/js";
import pluginReactConfig from "eslint-plugin-react/configs/recommended.js";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  {
    files: ["**/*.{js,mjs,cjs,jsx}"],
    plugins: {
      "react-refresh": reactRefresh,
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        }
      },
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      "react-refresh/only-export-components": "warn",
    }
  },
  {
    ignores: ["dist", "android", "ios", ".idx", "node_modules", "firebase.json", "capacitor.config.json"]
  },
  pluginJs.configs.recommended,
  pluginReactConfig,
];
