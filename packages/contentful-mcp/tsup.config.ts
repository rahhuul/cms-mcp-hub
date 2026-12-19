import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  target: "node20",
  platform: "node",
  outDir: "dist",
  sourcemap: true,
  splitting: false,
  external: ["contentful-management"],
});
