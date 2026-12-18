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

test("eligible actors are sorted without admitting owner-only NPCs", () => {
  const actors = [
    { id: "npc", name: "Owned NPC", ownership: { default: 3 } },
    { id: "pc-b", name: "Zulu" },
    { id: "pc-a", name: "Alpha" },
    { id: "gm-actor", name: "GM Character" }
  ];

  const result = getPlayerCharacterActors(actors, users, "en");
  assert.deepEqual(result.map(({ actor }) => actor.id), ["pc-a", "pc-b"]);
});
