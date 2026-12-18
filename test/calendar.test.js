import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: class {}, HandlebarsApplicationMixin: (base) => base } } };
const { SpotlightTrackerApplication } = await import("../scripts/apps/tracker-app.js");
test("calendar formatting uses the Foundry 12 Simple Calendar API and falls back safely", () => {
  const app = new SpotlightTrackerApplication();
  globalThis.SimpleCalendar = { api: { formatTimestamp: (value) => ({ date: `Day ${value}`, time: "12:00" }) } };
  assert.equal(app.formatWorldDate(0), "Day 0 12:00");
  globalThis.SimpleCalendar.api.formatTimestamp = () => "  Custom calendar date  ";
  assert.equal(app.formatWorldDate(456), "Custom calendar date");
  delete globalThis.SimpleCalendar;
  assert.equal(app.formatWorldDate(123), "");
  assert.equal(app.formatWorldDate(null), "");
});
