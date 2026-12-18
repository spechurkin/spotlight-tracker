import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

class ApplicationV2 {
  constructor(options = {}) {
    this.options = options;
  }

  static DEFAULT_OPTIONS = {};
  static PARTS = {};
}

globalThis.foundry = {
  applications: {
    api: {
      ApplicationV2,
      DialogV2: class DialogV2 {},
      HandlebarsApplicationMixin: (Base) => class HandlebarsApplication extends Base {}
    },
    instances: new Map()
  }
};

const { SpotlightRosterApplication } = await import("../scripts/apps/roster-app.js");
const { SpotlightTrackerApplication } = await import("../scripts/apps/tracker-app.js");

test("both windows use ApplicationV2 forms and Handlebars parts", () => {
  for (const ApplicationClass of [SpotlightTrackerApplication, SpotlightRosterApplication]) {
    assert.equal(ApplicationClass.DEFAULT_OPTIONS.tag, "form");
    assert.equal(typeof ApplicationClass.DEFAULT_OPTIONS.form.handler, "function");
    assert.match(ApplicationClass.PARTS.main.template, /^modules\/spotlight-tracker\/templates\//);
    assert.ok(ApplicationClass.prototype instanceof ApplicationV2);
  }
});

test("tracker exposes every template action through ApplicationV2", async () => {
  const template = await readFile(new URL("../templates/tracker.hbs", import.meta.url), "utf8");
  const templateActions = new Set([...template.matchAll(/data-action="([^"]+)"/g)].map((match) => match[1]));
  assert.deepEqual(
    [...templateActions].sort(),
    Object.keys(SpotlightTrackerApplication.DEFAULT_OPTIONS.actions).sort()
  );
});

test("roster exposes its non-submit actions through ApplicationV2", async () => {
  const template = await readFile(new URL("../templates/roster.hbs", import.meta.url), "utf8");
  const templateActions = new Set([...template.matchAll(/data-action="([^"]+)"/g)].map((match) => match[1]));
  assert.deepEqual(
    [...templateActions].sort(),
    Object.keys(SpotlightRosterApplication.DEFAULT_OPTIONS.actions).sort()
  );
});

test("tracker form saves the title without treating timer edits as title submissions", async () => {
  const titles = [];
  const application = {
    store: {
      canEdit: () => true,
      dispatch: async (_type, payload) => titles.push(payload.title)
    }
  };
  const handler = SpotlightTrackerApplication.DEFAULT_OPTIONS.form.handler;
  const formData = { object: { sessionTitle: "Session 12" } };

  await handler.call(application, { type: "change", target: { name: "timerMinutes" } }, null, formData);
  await handler.call(application, { type: "change", target: { name: "sessionTitle" } }, null, formData);
  await handler.call(application, { type: "submit", target: {} }, null, formData);

  assert.deepEqual(titles, ["Session 12", "Session 12"]);
});
