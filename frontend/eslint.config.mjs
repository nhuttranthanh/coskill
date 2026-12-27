import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "react/no-unstable-nested-components": "error",
      "no-restricted-imports": [
        "error",
        {
          paths: ["redux", "react-redux", "@reduxjs/toolkit", "swr"],
          patterns: [{ group: ["../../*"], message: "Dùng alias @/ thay cho ../../" }],
        },
      ],
    },
  },
  globalIgnores([".next/**", "next-env.d.ts"]),
]);
