import assert from "node:assert/strict";
import test from "node:test";

import {
  createState,
  formatDuration,
  getEntryElapsed,
  getTimerRemaining,
  transition
} from "../scripts/model.js";

const participants = [
  { actorId: "a", name: "Alpha", img: "alpha.webp" },
  { actorId: "b", name: "Beta", img: "beta.webp" }
];

test("focus, pause, and resume preserve elapsed and remaining time", () => {
  let state = createState(1_000, "session");
  state = transition(state, { type: "SET_ROSTER", payload: { participants } }, 1_000);
  state = transition(state, { type: "SET_TIMER_DURATION", payload: { durationMs: 10_000 } }, 1_000);
  state = transition(state, { type: "FOCUS", payload: { actorId: "a" } }, 2_000);

  assert.equal(getEntryElapsed(state.session, "a", 5_000), 3_000);
  assert.equal(getTimerRemaining(state, 5_000), 7_000);

  state = transition(state, { type: "PAUSE" }, 5_000);
  assert.equal(state.session.entries.a.elapsedMs, 3_000);
  assert.equal(state.session.slotRemainingMs, 7_000);

  state = transition(state, { type: "START" }, 8_000);
  assert.equal(getEntryElapsed(state.session, "a", 10_000), 5_000);
  assert.equal(getTimerRemaining(state, 10_000), 5_000);
});

test("next follows the custom roster order", () => {
  let state = createState(1_000, "session");
  state = transition(state, { type: "SET_ROSTER", payload: { participants } }, 1_000);
  state = transition(state, { type: "FOCUS", payload: { actorId: "a" } }, 2_000);
  state = transition(state, { type: "NEXT" }, 3_000);
  assert.equal(state.session.activeActorId, "b");
  assert.equal(state.session.entries.a.elapsedMs, 1_000);
  assert.equal(state.session.entries.b.turns, 1);
});

test("removing the active character pauses safely without deleting statistics", () => {
  let state = createState(1_000, "session");
  state = transition(state, { type: "SET_ROSTER", payload: { participants } }, 1_000);
  state = transition(state, { type: "FOCUS", payload: { actorId: "a" } }, 2_000);
  state = transition(state, {
    type: "SET_ROSTER",
    payload: { participants: [participants[1]] }
  }, 5_000);

  assert.equal(state.session.running, false);
  assert.equal(state.session.activeActorId, null);
  assert.equal(state.session.entries.a.elapsedMs, 3_000);
});

test("duration formatting remains suitable for short and long sessions", () => {
  assert.equal(formatDuration(65_999), "01:05");
  assert.equal(formatDuration(3_661_000), "1:01:01");
});
