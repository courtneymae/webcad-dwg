// SteelOps DWG converter: AutoCAD .dwg → .dxf, in the browser, with GNU LibreDWG compiled to WebAssembly.
// Copyright (C) 2026 Torsion Labs and SteelOps contributors. Licensed under the GNU GPL v3 or later (see LICENSE).
import { LibreDwg } from "@mlightcad/libredwg-web";

let lib = null;

/** Loads LibreDWG once. `wasmDir` is where libredwg-web.wasm is served from (default: next to the page). */
export async function load(wasmDir) {
  lib ??= LibreDwg.create(wasmDir);
  return lib;
}

/** LibreDWG prints its own status lines; keep them off the console unless something fails. */
function quiet(fn) {
  const log = console.log;
  console.log = () => {};
  try {
    return fn();
  } finally {
    console.log = log;
  }
}

/** What AutoCAD release wrote the file, e.g. "AutoCAD Release 2018", or null if LibreDWG can't tell. */
export async function dwgVersion(buffer, wasmDir) {
  const l = await load(wasmDir);
  const ptr = quiet(() => l.dwg_read_data(buffer.slice(0), 0));
  if (!ptr) return null;
  try {
    return l.dwg_get_version_type(ptr)?.description ?? null;
  } finally {
    l.dwg_free(ptr);
  }
}

/** DWG bytes → DXF text (R14 through the current release). Throws a plain-words error when it can't. */
export async function dwgToDxf(buffer, wasmDir) {
  const head = new TextDecoder("latin1").decode(new Uint8Array(buffer.slice(0, 6)));
  if (!/^AC1\d{3}/.test(head)) {
    if (/^\s*0\s*$/m.test(new TextDecoder().decode(new Uint8Array(buffer.slice(0, 64))))) throw new Error("This is already a DXF file saved with a .dwg name: rename it .dxf and open it in SteelOps directly.");
    throw new Error("Not an AutoCAD DWG file (it doesn't start with the AC10xx version tag).");
  }
  const l = await load(wasmDir);
  const out = quiet(() => l.dwg_write_dxf(buffer.slice(0)));
  if (!out || !out.length) {
    const tag = head.slice(0, 6);
    throw new Error(tag < "AC1014" ? `This DWG is older than Release 14 (${tag}). Save it as R14 or later, or as DXF, in AutoCAD.` : `LibreDWG couldn't convert this DWG (${tag}). Save it as DXF from AutoCAD and open that in SteelOps instead.`);
  }
  return new TextDecoder().decode(out);
}
