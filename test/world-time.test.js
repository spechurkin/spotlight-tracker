import test from "node:test";
import assert from "node:assert/strict";

import { STATE_VERSION } from "../scripts/constants.js";
import { createState, normalizeState, transition } from "../scripts/model.js";

test("legacy state adopts the current Foundry world time without rewriting old history dates", () => {
  const state = normalizeState({
    version: 2,
    session: {
      id: "current",
      createdAt: 1_700_000_000_000,
      entries: {}
    },
    history: [{
      id: "legacy",
      title: "",
      createdAt: 1_699_000_000_000,
      endedAt: 1_699_000_100_000,
      entries: []
    }]
  }, 1_700_000_100_000, 4 * 86_400);

  assert.equal(state.version, STATE_VERSION);
  assert.equal(state.session.createdWorldTime, 4 * 86_400);
  assert.equal(state.history[0].createdWorldTime, null);
  assert.equal(state.history[0].endedWorldTime, null);
});

test("archive stores Foundry world time while elapsed timing remains in milliseconds", () => {
  let state = createState(1_000, "current", 4 * 86_400);
  state = transition(state, {
    type: "SET_ROSTER",
    payload: { participants: [{ actorId: "actor", name: "Player" }] }
  }, 1_000, 4 * 86_400);
  state = transition(state, {
    type: "FOCUS",
    payload: { actorId: "actor" }
  }, 2_000, 4 * 86_400);
  state = transition(state, {
    type: "ARCHIVE",
    payload: { sessionId: "next" }
  }, 5_000, 5 * 86_400);

  assert.equal(state.history[0].createdWorldTime, 4 * 86_400);
  assert.equal(state.history[0].endedWorldTime, 5 * 86_400);
  assert.equal(state.history[0].entries[0].elapsedMs, 3_000);
  assert.equal(state.session.createdWorldTime, 5 * 86_400);
});

