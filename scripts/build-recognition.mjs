// Emit the standalone `recognition` engine as its own bundle entry.
//
// `ph build` only treats document-models/ editors/ subgraphs/ processors/ +
// index.ts as entry points, so it does not produce a dedicated bundle for the
// framework-free engine in `recognition/`. This step builds that single entry
// into dist/{browser,node}/recognition so the `./recognition` package export
// resolves to a lean, dependency-free, tree-shakeable module. Types are already
// emitted to dist/types/recognition by `ph build`'s tsc pass.
//
// Runs after `ph build` (see the "build" npm script) and on publish (via
// "prepublishOnly"). `emptyOutDir: false` so it appends to the existing dist.

import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = path.join(root, "recognition/index.ts");

for (const [outDir, ext] of [
  ["dist/browser/recognition", "js"],
  ["dist/node/recognition", "mjs"],
]) {
  await build({
    configFile: false,
    logLevel: "warn",
    build: {
      outDir: path.join(root, outDir),
      emptyOutDir: false,
      sourcemap: true,
      minify: false,
      lib: {
        entry,
        formats: ["es"],
        fileName: () => `index.${ext}`,
      },
    },
  });
}
