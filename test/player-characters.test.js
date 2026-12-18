import assert from "node:assert/strict";
import test from "node:test";

import {
  getPlayerCharacterActors,
  getPlayerCharacterAssignments
} from "../scripts/player-characters.js";

const users = [
  { name: "GM", isGM: true, character: { id: "gm-actor" } },
  { name: "Player Two", isGM: false, character: { id: "pc-b" } },
  { name: "Player One", isGM: false, character: { id: "pc-a" } },
  { name: "Co-player", isGM: false, character: { id: "pc-a" } },
  { name: "Unassigned", isGM: false, character: null }
];

test("only non-GM character assignments qualify for the roster", () => {
  const assignments = getPlayerCharacterAssignments(users);
  assert.deepEqual([...assignments.keys()], ["pc-b", "pc-a"]);
  assert.deepEqual(assignments.get("pc-a"), ["Player One", "Co-player"]);
  assert.equal(assignments.has("gm-actor"), false);
});

test("includes assigned and player-owned actors regardless of shared actor type", () => {
  const owner = users[1];
  const actor = (id, name, owners = []) => ({
    id, name, type: "character",
    testUserPermission: (user, level) => level === "OWNER" && owners.includes(user)
  });
  const actors = [
    actor("gm-only", "GM NPC", [users[0]]),
    actor("owned", "Owned character", [owner]),
    actor("pc-b", "Zulu", [owner]),
    actor("pc-a", "Alpha"),
    actor("npc", "Unowned NPC")
  ];
  const result = getPlayerCharacterActors(actors, users, "en");
  assert.deepEqual(result.map(({ actor }) => actor.id), ["pc-a", "owned", "pc-b"]);
  assert.deepEqual(result[1].playerNames, ["Player Two"]);
  assert.deepEqual(result[2].playerNames, ["Player Two"]);
});
