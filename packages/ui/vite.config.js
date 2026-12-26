import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const external = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  build: {
    target: "es2022", minify: false, cssTarget: ["chrome123", "firefox120", "safari17.5"], cssMinify: true,
    lib: { entry: "src/index.ts", formats: ["es"], cssFileName: "styles" },
    rollupOptions: {
      external: (id) => external.some((x) => id === x || id.startsWith(`${x}/`)),
      // One file per component keeps unused ones out of your app. "use client" lines survive this way, so the bundler warning is noise.
      onwarn: (w, warn) => { if (w.code !== "MODULE_LEVEL_DIRECTIVE") warn(w); },
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
