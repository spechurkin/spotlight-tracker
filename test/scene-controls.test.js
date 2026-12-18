import assert from "node:assert/strict";
import test from "node:test";

import { addSpotlightSceneControl } from "../scripts/scene-controls.js";

test("scene controls register a dedicated group without touching Token tools", () => {
  const tokenTools = { select: { name: "select" } };
  const controls = { tokens: { tools: tokenTools } };
  let opens = 0;

  const control = addSpotlightSceneControl(controls, {
    title: "Open Spotlight Tracker",
    visible: true,
    open: () => opens++
  });

  assert.equal(controls["spotlight-tracker"], control);
  assert.deepEqual(controls.tokens.tools, tokenTools);
  assert.equal(control.visible, true);
  assert.equal(control.activeTool, "spotlight-tracker-root");

  control.onChange(null, false);
  assert.equal(opens, 0);
  control.onChange(null, true);
  assert.equal(opens, 1);
  control.tools["spotlight-tracker-open"].onChange();
  assert.equal(opens, 2);
});

test("scene controls do not overwrite an existing group", () => {
  const existing = { name: "existing" };
  const controls = { "spotlight-tracker": existing };
  const result = addSpotlightSceneControl(controls, {
    title: "Ignored",
    visible: true,
    open: () => assert.fail("must not bind an overwritten control")
  });

  assert.equal(result, null);
  assert.equal(controls["spotlight-tracker"], existing);
});
