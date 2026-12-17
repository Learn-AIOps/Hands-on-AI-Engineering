import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parseCourse, search, series } from "./src/course.js";

const files = Object.fromEntries(
  readdirSync("content")
    .filter((f) => f.endsWith(".md"))
    .map((f) => [f, readFileSync("content/" + f, "utf8")]),
);
const items = parseCourse(files);
test("every entry has a stable ID and a menu group", () => {
  assert.equal(Object.keys(files).length, series.length);
  const ids = items.map((t) => t.id);
  assert.equal(ids.length, new Set(ids).size);
  for (let n = 1; n <= 40; n++)
    assert.ok(ids.includes(String(n).padStart(2, "0")));
  for (let n = 1; n <= 12; n++)
    assert.ok(ids.includes("A" + String(n).padStart(2, "0")));
  for (const t of items) {
    assert.ok(t.body && t.title && series[t.group]);
    for (const [, link] of t.body.matchAll(/\]\(([^)]+)\)/g)) {
      assert.ok(
        link.startsWith("https://") || ids.some((id) => link === "#/" + id),
        link,
      );
    }
  }
});
test("search ranks titles and also finds content in lesson bodies", () => {
  assert.equal(search(items, "bedrock")[0].id, "34");
  assert.ok(search(items, "bedrock").some((t) => t.id === "14"));
  assert.equal(search(items, "KV caching")[0].id, "30");
  assert.equal(search(items, "quantization")[0].id, "26");
  assert.equal(search(items, "A12")[0].id, "A12");
  assert.equal(search(items, "").length, items.length);
  assert.deepEqual(search(items, "zzzzzzz"), []);
});
test("Python comments do not create tutorials", () => {
  const sample = "# 01 Example\n\n```python\n# 50 examples\n```";
  assert.equal(parseCourse({ one: sample }).length, 1);
});
