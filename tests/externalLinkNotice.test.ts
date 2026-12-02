import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExternalLinkNotice } from "../components/ExternalLinkNotice";

test("warns about leaving for a non-HDSB site and personal information", () => {
  for (const compact of [false, true]) {
    const html = renderToStaticMarkup(createElement(ExternalLinkNotice, { compact }));
    assert.match(html, /external/i);
    assert.match(html, /HDSB/);
    assert.match(html, /personal information/i);
  }
});

test("every file that renders an Apply link also renders the warning", () => {
  const files = ["app", "components"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => join(dir, file))
  );
  const missing = files.filter((file) => {
    const source = readFileSync(file, "utf8");
    return source.includes("<ApplyLink") && !source.includes("<ExternalLinkNotice");
  });
  assert.deepEqual(missing, []);
});
