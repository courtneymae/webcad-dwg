// Run with: npm test  (Node 20+). Converts the two example drawings and checks the DXF that comes out.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { dwgToDxf, dwgVersion } from "../src/convert.js";

const fixtures = path.join(import.meta.dirname, "fixtures");
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`✓ ${name}`); };

await test("converts AutoCAD 2018 and R14 files into DXF with the usual sections", async () => {
  for (const name of ["example_2018.dwg", "example_r14.dwg"]) {
    const bytes = fs.readFileSync(path.join(fixtures, name));
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const version = await dwgVersion(buffer);
    assert.ok(version && /AutoCAD/.test(version), `${name}: ${version}`);
    const t0 = Date.now();
    const dxf = await dwgToDxf(buffer);
    console.log(`   ${name}: ${version}, ${dxf.length} chars of DXF in ${Date.now() - t0} ms`);
    for (const section of ["HEADER", "TABLES", "ENTITIES"]) assert.ok(dxf.includes(section), `${name} has ${section}`);
    assert.ok(/\n(LINE|LWPOLYLINE|ARC|CIRCLE)\r?\n/.test(dxf), `${name} has entities`);
  }
});

await test("wrong files get a plain explanation", async () => {
  await assert.rejects(() => dwgToDxf(new TextEncoder().encode("  0\nSECTION\n  2\nHEADER\n").buffer), /already a DXF/);
  await assert.rejects(() => dwgToDxf(new TextEncoder().encode("hello there, not a drawing").buffer), /Not an AutoCAD DWG/);
  await assert.rejects(() => dwgToDxf(new TextEncoder().encode("AC1009" + "\0".repeat(200)).buffer), /older than Release 14|couldn't convert/);
});

console.log(`\n${passed} converter tests passed`);
