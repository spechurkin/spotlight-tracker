import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readText = (relativePath) => readFile(path.join(root, relativePath), "utf8");
const readJson = async (relativePath) => JSON.parse(await readText(relativePath));

const manifest = await readJson("module.json");
const packageJson = await readJson("package.json");

assert.equal(manifest.id, "spotlight-tracker");
assert.ok(manifest.version === "[version]" || manifest.version === packageJson.version, "module and package versions must match after release substitution");
assert.equal(manifest.compatibility.minimum, "12");
assert.equal(manifest.compatibility.verified, "12");
assert.equal(manifest.compatibility.maximum, "12");
assert.equal(manifest.socket, true, "the module socket namespace must be enabled");

const declaredFiles = [
  ...manifest.esmodules,
  ...manifest.styles,
  ...manifest.languages.map(({ path: languagePath }) => languagePath)
];
await Promise.all(declaredFiles.map((relativePath) => access(path.join(root, relativePath))));

const languageEntries = await Promise.all(
  manifest.languages.map(async ({ lang, path: languagePath }) => [lang, await readJson(languagePath)])
);
const localizationKeys = languageEntries.map(([lang, data]) => [lang, flattenKeys(data)]);
const referenceKeys = localizationKeys[0][1];
for (const [lang, keys] of localizationKeys.slice(1)) {
  assert.deepEqual(keys, referenceKeys, `localization keys differ for ${lang}`);
}

for (const templatePath of ["templates/tracker.hbs", "templates/roster.hbs"]) {
  const template = await readText(templatePath);
  assert.doesNotMatch(template, /<\/?form\b/i, `${templatePath} must not nest a form inside ApplicationV2`);
}

const applicationSources = await Promise.all([
  readText("scripts/apps/tracker-app.js"),
  readText("scripts/apps/roster-app.js")
]);
for (const source of applicationSources) {
  assert.match(source, /HandlebarsApplicationMixin\(ApplicationV2\)/);
  assert.match(source, /static DEFAULT_OPTIONS/);
  assert.match(source, /static PARTS/);
  assert.doesNotMatch(source, /\bFormApplication\b|activateListeners\s*\(|static get defaultOptions/);
}

const mainSource = await readText("scripts/main.js");
assert.match(mainSource, /getSceneControlButtons/);
assert.doesNotMatch(mainSource, /renderSceneControls|\.main-controls/);

const sceneControlsSource = await readText("scripts/scene-controls.js");
assert.match(sceneControlsSource, /Array\.isArray\(controls\)/, "Foundry 12 scene controls must use an array");
assert.match(sceneControlsSource, /onClick:\s*open/, "the tool must use the Foundry 12 onClick callback");

console.log(`Validated ${manifest.id} ${manifest.version} for Foundry VTT 12.`);

function flattenKeys(value, prefix = "") {
  const keys = [];
  for (const [key, child] of Object.entries(value)) {
    const childPath = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object" && !Array.isArray(child)) {
      keys.push(...flattenKeys(child, childPath));
    } else {
      keys.push(childPath);
    }
  }
  return keys.sort();
}
