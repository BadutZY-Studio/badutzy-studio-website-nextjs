import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "next-env.d.ts",
    ".claude/**",
    "src/components/ui/**",
    "src/hooks/**",
    "src/components/bklit/**",
    "src/components/cult/**",
    "src/components/skiper/**",
    "src/components/anatomy/iso/**",
    "src/registry/**",
  ]),
]);
