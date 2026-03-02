import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Generated artifacts.
    "**/.next*/**",
    "**/out/**",
    "**/build/**",
    "next-env.d.ts",

    // Local tooling outputs.
    ".claude/**",
    ".playwright-cli/**",
    "coverage/**",
    "output/**",
    "test-results/**",
    "tmp/**",
  ]),
]);

export default eslintConfig;
