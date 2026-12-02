import assert from "node:assert/strict";
import { test } from "node:test";

import { parseNotes } from "../lib/parser.ts";

test("IDPA time parsing skips the license number in official notes", () => {
  assert.deepEqual(parseNotes("HU1001966/87,55"), {
    rawNotes: "HU1001966/87,55",
    competitionLicenseId: "HU1001966",
    timeSeconds: 87.55,
  });

  assert.deepEqual(parseNotes("F00003/316,79"), {
    rawNotes: "F00003/316,79",
    competitionLicenseId: "F00003",
    timeSeconds: 316.79,
  });

  assert.deepEqual(parseNotes("000000000 / 115,11"), {
    rawNotes: "000000000 / 115,11",
    timeSeconds: 115.11,
  });

  assert.deepEqual(parseNotes("106,37 / -"), {
    rawNotes: "106,37 / -",
    timeSeconds: 106.37,
  });

  assert.deepEqual(parseNotes("169.96 / HU 0001"), {
    rawNotes: "169.96 / HU 0001",
    timeSeconds: 169.96,
  });

  assert.deepEqual(parseNotes("HU1001966/DNF 3.pálya"), {
    rawNotes: "HU1001966/DNF 3.pálya",
    competitionLicenseId: "HU1001966",
  });

  assert.deepEqual(parseNotes("HU1001966/-1,50"), {
    rawNotes: "HU1001966/-1,50",
    competitionLicenseId: "HU1001966",
  });
});

test("IDPA time parsing keeps numeric-only notes and ignores license-only notes", () => {
  assert.deepEqual(parseNotes("166.46"), {
    rawNotes: "166.46",
    timeSeconds: 166.46,
  });
  assert.deepEqual(parseNotes("HU1001966"), {
    rawNotes: "HU1001966",
    competitionLicenseId: "HU1001966",
  });
  assert.deepEqual(parseNotes("0"), {
    rawNotes: "0",
    parseError: true,
  });
});
