import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const module = JSON.parse(await readFile(new URL("../module.json", import.meta.url)));
const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url)));
assert.ok(module.version === "[version]" || module.version === pkg.version);
assert.deepEqual(module.compatibility, { minimum: "12", verified: "12", maximum: "12" });
for (const path of [...module.esmodules, ...module.styles, ...module.languages.map((x) => x.path)]) {
  await readFile(new URL(`../${path}`, import.meta.url));
}
console.log("Module manifest is valid for Foundry 12.");
