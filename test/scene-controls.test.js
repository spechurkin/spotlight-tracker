import assert from "node:assert/strict";
import test from "node:test";
import { addSpotlightSceneControl } from "../scripts/scene-controls.js";

test("Foundry 12 adds a button to the token controls", () => {
  const existing = { name: "select" };
  const controls = [{ name: "token", tools: [existing] }];
  let opens = 0;
  const tool = addSpotlightSceneControl(controls, { title: "Open", visible: true, open: () => opens++ });
  assert.deepEqual(controls[0].tools, [existing, tool]);
  assert.equal(tool.button, true);
  tool.onClick();
  assert.equal(opens, 1);
});

test("hidden, duplicate and incompatible controls are ignored", () => {
  const controls = [{ name: "token", tools: [] }];
  const options = { title: "Open", visible: true, open: () => {} };
  assert.equal(addSpotlightSceneControl(controls, { ...options, visible: false }), null);
  addSpotlightSceneControl(controls, options);
  assert.equal(addSpotlightSceneControl(controls, options), null);
  assert.equal(controls[0].tools.length, 1);
  assert.equal(addSpotlightSceneControl({}, options), null);
});
