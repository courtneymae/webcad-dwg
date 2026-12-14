# SteelOps DWG converter

Turns AutoCAD **.dwg** drawings into **.dxf** files, in your browser, so that
[SteelOps](https://steelops.io) (or any other CAD program) can open them. Nothing is
uploaded: the conversion runs on your own computer with
[GNU LibreDWG](https://www.gnu.org/software/libredwg/) compiled to WebAssembly.

**Use it:** https://courtneymae.github.io/webcad-dwg/ — choose a .dwg, download the .dxf.
When SteelOps opens this page for you, the converted drawing is sent straight back to the SteelOps tab.

Reads Release 14 (1997) through the newest AutoCAD files. Older drawings (AutoCAD 12/13) need a
"save as R14 or DXF" in AutoCAD first.

## Why a separate program

LibreDWG is licensed under the GNU GPL v3. SteelOps's own code is not published under the GPL, so the DWG
reader lives here, as its own free program, and SteelOps only opens the DXF it produces.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `src/convert.js` | The conversion code (DWG bytes in, DXF text out) |
| `converter.js`, `libredwg-web.wasm` | Built from `src/convert.js` and the LibreDWG package by `npm run build` |
| `test/convert.test.mjs` | `npm test` converts two example drawings and checks the DXF |
| `LICENSE`, `THIRD-PARTY.txt` | GPL v3, and where LibreDWG's source is |

## Develop

```
npm install
npm run build     # rebuilds converter.js and copies the .wasm
npm test          # Node 20 or newer
npm run serve     # http://localhost:8080
```

To publish: GitHub Pages, branch `main`, folder `/ (root)`.

## Talking to SteelOps (formerly WebCAD)

SteelOps opens `index.html?return=<its origin>` in a new tab. After each conversion the page calls
`window.opener.postMessage({ type: "webcad-dxf", name, text }, origin)`; SteelOps checks the message
comes from this page's origin and opens the drawing.

## License

GNU General Public License v3.0 or later. See `LICENSE`.
