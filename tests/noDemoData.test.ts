import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const sources = ["app", "components", "lib"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => join(dir, file))
);

test("the build does not seed the database", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.doesNotMatch(scripts.build, /seed/);
});

test("the app never shows or creates demo listings", () => {
  const offenders = sources.filter((file) =>
    /DEMO_OPPORTUNITIES|seedOpportunities/.test(readFileSync(file, "utf8"))
  );
  assert.deepEqual(offenders, []);
});
