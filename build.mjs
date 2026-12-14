// Bundles src/convert.js + LibreDWG into converter.js and copies the .wasm beside it, so the page is plain
// static files (GitHub Pages serves the repository root). Run: npm run build
import { build } from "esbuild";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

await build({ entryPoints: ["src/convert.js"], bundle: true, format: "esm", outfile: "converter.js", minify: true, legalComments: "inline", target: ["es2022"], platform: "browser", external: ["node:*"] });
copyFileSync("node_modules/@mlightcad/libredwg-web/wasm/libredwg-web.wasm", "libredwg-web.wasm");
const pkg = JSON.parse(readFileSync("node_modules/@mlightcad/libredwg-web/package.json", "utf8"));
writeFileSync("THIRD-PARTY.txt", `libredwg-web.wasm and part of converter.js are GNU LibreDWG (https://www.gnu.org/software/libredwg/)\ncompiled to WebAssembly by @mlightcad/libredwg-web ${pkg.version} (https://github.com/mlightcad/libredwg-web),\nboth GPL-3.0-or-later. The exact source: npm package @mlightcad/libredwg-web@${pkg.version} and the\nLibreDWG release it was built from (see that project's README).\n`);
console.log("built converter.js, libredwg-web.wasm, THIRD-PARTY.txt");
