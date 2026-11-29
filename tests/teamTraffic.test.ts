import { test } from "node:test";
import assert from "node:assert/strict";
import { createTeamCookie, isTeamCookie, TEAM_COOKIE_MAX_AGE } from "../lib/teamTraffic";

const now = 1_800_000_000_000;
const cookie = createTeamCookie("secret-a", now);

test("accepts a fresh cookie", () => {
  assert.equal(isTeamCookie(cookie, "secret-a", now), true);
});

test("rejects bad, expired and old-secret cookies", () => {
  const [version, expires, signature] = cookie.split(".");
  const extended = `${version}.${Number(expires) + 1}.${signature}`;
  for (const value of [undefined, "", "garbage", "v1.abc.def", extended]) {
    assert.equal(isTeamCookie(value, "secret-a", now), false);
  }
  assert.equal(isTeamCookie(cookie, "secret-b", now), false);
  assert.equal(isTeamCookie(cookie, "secret-a", now + TEAM_COOKIE_MAX_AGE * 1000 + 1), false);
});

test("a missing secret excludes nobody", () => {
  assert.equal(isTeamCookie(cookie, undefined, now), false);
  assert.equal(isTeamCookie(cookie, "", now), false);
});
