import { test } from "node:test";
import assert from "node:assert/strict";
import { applyWhere, blockedWhere, parseSince } from "../lib/metrics";

test("excludes internal IDs from apply events", () => {
  assert.deepEqual(applyWhere(["team-id-1"]), { anonymousId: { notIn: ["team-id-1"] } });
});

test("an empty list adds no date limit", () => {
  assert.deepEqual(applyWhere([]), { anonymousId: { notIn: [] } });
});

test("keeps blocked attempts that have no ID", () => {
  assert.deepEqual(blockedWhere(["team-id-1"]), {
    OR: [{ anonymousId: null }, { anonymousId: { notIn: ["team-id-1"] } }],
  });
});

test("applies the start date", () => {
  const since = parseSince("2026-12-01T00:00:00-05:00");
  assert.equal(since?.toISOString(), "2026-12-01T05:00:00.000Z");
  assert.deepEqual(applyWhere([], since).createdAt, { gte: since });
  assert.deepEqual(blockedWhere([], since).createdAt, { gte: since });
});

test("rejects a bad start date instead of counting everything", () => {
  assert.equal(parseSince(""), undefined);
  assert.throws(() => parseSince("next week"));
});
