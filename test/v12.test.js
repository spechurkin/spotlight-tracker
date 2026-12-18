import assert from "node:assert/strict";
import test from "node:test";
import { createState, transition } from "../scripts/model.js";
import { addSpotlightSceneControl } from "../scripts/scene-controls.js";

test("world timestamps are stored independently from elapsed milliseconds", () => {
  let state = createState(1000, "first", 123);
  state = transition(state, { type: "SET_ROSTER", payload: { participants: [{ actorId: "a", name: "A" }] } }, 1000, 123);
  state = transition(state, { type: "FOCUS", payload: { actorId: "a" } }, 1000, 123);
  state = transition(state, { type: "ARCHIVE", payload: { sessionId: "second" } }, 6000, 456);
  assert.equal(state.history[0].createdWorldTime, 123);
  assert.equal(state.history[0].endedWorldTime, 456);
  assert.equal(state.history[0].totalMs, 5000);
  assert.equal(state.session.createdWorldTime, 456);
});

test("Foundry 12 scene controls add one working token tool", () => {
  const controls = [{ name: "token", tools: [] }];
  let opened = 0;
  const options = { title: "Open", visible: true, open: () => opened++ };
  const tool = addSpotlightSceneControl(controls, options);
  tool.onClick();
  addSpotlightSceneControl(controls, options);
  assert.equal(opened, 1);
  assert.equal(controls[0].tools.length, 1);
});
