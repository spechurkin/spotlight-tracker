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

test("Simple Timekeeping dates use its one-based display year", async () => {
  const formatCalls = [];
  const componentCalls = [];
  globalThis.foundry = {
    applications: {
      api: {
        ApplicationV2: class {},
        DialogV2: {},
        HandlebarsApplicationMixin: (Base) => Base
      }
    }
  };
  globalThis.game = {
    modules: new Map([["simple-timekeeping", { active: true }]]),
    time: {
      calendar: {
        format: (time, formatter) => {
          formatCalls.push([time, formatter]);
          return "1984-01-13 00:00:00";
        },
        timeToComponents: (time) => {
          componentCalls.push(time);
          return { year: 1984 };
        }
      }
    },
    i18n: {
      lang: "ru",
      localize: (key) => key,
      format: (_key, { date }) => `Сессия ${date}`
    }
  };

  const { SpotlightTrackerApplication } = await import("../scripts/apps/tracker-app.js");
  const application = new SpotlightTrackerApplication();

  assert.equal(application.formatWorldDate(123_456_789), "1985-01-13 00:00:00");
  assert.deepEqual(formatCalls, [[123_456_789, "timestamp"]]);
  assert.deepEqual(componentCalls, [123_456_789]);
  assert.equal(application.formatWorldDate(null), "");
});

test("other Foundry calendars keep their own formatted year", async () => {
  game.modules = new Map();
  game.time.calendar.format = () => "1984-01-13 00:00:00";
  const { SpotlightTrackerApplication } = await import("../scripts/apps/tracker-app.js");
  const application = new SpotlightTrackerApplication();

  assert.equal(application.formatWorldDate(123_456_789), "1984-01-13 00:00:00");
});
